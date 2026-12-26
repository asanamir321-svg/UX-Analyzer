
import ipaddress
import socket
import uuid

from pathlib import Path
from urllib.parse import urlparse, urljoin, urldefrag

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from playwright.sync_api import sync_playwright


app = FastAPI(title="UX Analyzer API")

BASE_DIR = Path(__file__).resolve().parent
SCREENSHOT_DIR = BASE_DIR / "screenshots"
SCREENSHOT_DIR.mkdir(exist_ok=True)

app.mount(
    "/screenshots",
    StaticFiles(directory=str(SCREENSHOT_DIR)),
    name="screenshots"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def validate_public_url(url):
    parsed = urlparse(url)

    if parsed.scheme not in ("http", "https"):
        raise ValueError("Only HTTP and HTTPS websites are allowed.")

    if not parsed.hostname or parsed.username or parsed.password:
        raise ValueError("Invalid website URL.")

    hostname = parsed.hostname

    if hostname.lower() == "localhost":
        raise ValueError("Local websites cannot be scanned.")

    try:
        addresses = socket.getaddrinfo(
            hostname, None, type=socket.SOCK_STREAM
        )

        if not addresses:
            raise ValueError("Website address could not be resolved.")

        for address in addresses:
            ip = ipaddress.ip_address(address[4][0])

            if not ip.is_global:
                raise ValueError(
                    "Private or restricted addresses are blocked."
                )

    except socket.gaierror:
        raise ValueError("Website could not be reached.")

    return url


def normalize_url(url):
    url = url.strip()

    if not url:
        raise ValueError("Website URL is required.")

    if "://" not in url:
        url = "https://" + url

    validate_public_url(url)
    return url


def calculate_score(total, deductions):
    if total == 0:
        return 100

    score = 100 - deductions
    return max(0, min(100, round(score)))


def analyze_page(page):
    metrics = page.evaluate("""
    () => {
        const visible = (element) => {
            const style = window.getComputedStyle(element);
            return style.display !== 'none' &&
                   style.visibility !== 'hidden';
        };

        const images = Array.from(document.images);
        const buttons = Array.from(
            document.querySelectorAll('button, input[type="button"], input[type="submit"]')
        );
        const links = Array.from(document.querySelectorAll('a[href]'));
        const inputs = Array.from(
            document.querySelectorAll('input:not([type="hidden"]), textarea, select')
        );

        const headings = Array.from(
            document.querySelectorAll('h1,h2,h3,h4,h5,h6')
        );

        const getName = (element) => {
            return (
                element.getAttribute('aria-label') ||
                element.getAttribute('title') ||
                element.innerText ||
                element.value ||
                element.alt ||
                ''
            ).trim();
        };

        const missingAlt = images.filter(
            image => !image.hasAttribute('alt')
        ).length;

        const unnamedButtons = buttons.filter(
            button => !getName(button)
        ).length;

        const unnamedLinks = links.filter(
            link => !getName(link)
        ).length;

        const unlabelledInputs = inputs.filter(input => {
            const id = input.id;
            const hasLabel = id && document.querySelector(
                'label[for="' + CSS.escape(id) + '"]'
            );

            return !hasLabel &&
                   !input.getAttribute('aria-label') &&
                   !input.getAttribute('aria-labelledby');
        }).length;

        const headingCounts = {};
        headings.forEach(heading => {
            headingCounts[heading.tagName] =
                (headingCounts[heading.tagName] || 0) + 1;
        });

        let skippedHeadingLevels = 0;
        let previousLevel = 0;

        headings.forEach(heading => {
            const level = Number(heading.tagName.substring(1));

            if (previousLevel && level > previousLevel + 1) {
                skippedHeadingLevels++;
            }

            previousLevel = level;
        });

        // WCAG colour contrast analysis
        function getRGB(color) {
            const match = color.match(/\d+(\.\d+)?/g);

            if (!match || match.length < 3) return null;

            return match.slice(0, 3).map(Number);
        }

        function luminance(rgb) {
            const values = rgb.map(value => {
                const channel = value / 255;

                return channel <= 0.04045
                    ? channel / 12.92
                    : Math.pow((channel + 0.055) / 1.055, 2.4);
            });

            return (
                0.2126 * values[0] +
                0.7152 * values[1] +
                0.0722 * values[2]
            );
        }

        function contrastRatio(color1, color2) {
            const first = luminance(color1);
            const second = luminance(color2);

            const lighter = Math.max(first, second);
            const darker = Math.min(first, second);

            return (lighter + 0.05) / (darker + 0.05);
        }

        function getBackground(element) {
            let current = element;

            while (current && current !== document.documentElement) {
                const background = getComputedStyle(current).backgroundColor;

                if (
                    background &&
                    background !== 'transparent' &&
                    !background.includes('rgba(0, 0, 0, 0)')
                ) {
                    const rgb = getRGB(background);

                    if (rgb) return rgb;
                }

                current = current.parentElement;
            }

            return [255, 255, 255];
        }

        const textElements = Array.from(
            document.querySelectorAll(
                'p, span, a, button, label, li, h1, h2, h3, h4, h5, h6, small, strong'
            )
        );

        let contrastChecked = 0;
        let lowContrastCount = 0;
        const contrastExamples = [];

        textElements.forEach(element => {
           const text = Array.from(element.childNodes)
    .filter(node => node.nodeType === Node.TEXT_NODE)
    .map(node => node.textContent.trim())
    .filter(Boolean)
    .join(' ');



            if (!text || !visible(element)) return;

            const style = getComputedStyle(element);
            const foreground = getRGB(style.color);

            if (!foreground) return;

            const background = getBackground(element);
            const ratio = contrastRatio(foreground, background);

            const fontSize = parseFloat(style.fontSize);
            const isBold = parseInt(style.fontWeight) >= 700;

            const isLargeText =
                fontSize >= 24 ||
                (fontSize >= 18.67 && isBold);

            const requiredRatio = isLargeText ? 3 : 4.5;

            contrastChecked++;

            if (ratio < requiredRatio) {
                lowContrastCount++;

                if (contrastExamples.length < 5) {
                    contrastExamples.push({
                        text: text.slice(0, 60),
                        ratio: Number(ratio.toFixed(2)),
                        required: requiredRatio
                    });
                }
            }
        });


        const h1Count = headingCounts.H1 || 0;
        const title = document.title || '';
        const description = document.querySelector(
            'meta[name="description"]'
        )?.content || '';

        const viewport = document.querySelector(
            'meta[name="viewport"]'
        );

        return {
            title,
            description,
            language: document.documentElement.lang || '',
            viewport: !!viewport,
            imageCount: images.length,
            missingAlt,
            buttonCount: buttons.length,
            unnamedButtons,
            linkCount: links.length,
            unnamedLinks,
            inputCount: inputs.length,
            unlabelledInputs,
            headingCount: headings.length,
            h1Count,
            skippedHeadingLevels,
            contrastChecked,
lowContrastCount,
contrastExamples
        };
    }
    """)

    issues = []

    # Accessibility checks
    if metrics["missingAlt"] > 0:
        issues.append({
            "category": "Accessibility",
            "title": "Images missing alternative text",
            "severity": "High",
            "count": metrics["missingAlt"],
            "description": (
                f"{metrics['missingAlt']} image(s) do not have an alt attribute."
            ),
            "recommendation": (
                "Add meaningful alt text to informative images. "
                "Use alt='' for decorative images."
            )
        })

    if metrics["unnamedButtons"] > 0:
        issues.append({
            "category": "Accessibility",
            "title": "Buttons without accessible names",
            "severity": "High",
            "count": metrics["unnamedButtons"],
            "description": (
                f"{metrics['unnamedButtons']} button(s) have no detectable accessible name."
            ),
            "recommendation": (
                "Add descriptive button text or an appropriate aria-label."
            )
        })

    if metrics["unnamedLinks"] > 0:
        issues.append({
            "category": "Accessibility",
            "title": "Links without accessible names",
            "severity": "Medium",
            "count": metrics["unnamedLinks"],
            "description": (
                f"{metrics['unnamedLinks']} link(s) have no detectable accessible name."
            ),
            "recommendation": (
                "Provide descriptive link text or an appropriate aria-label."
            )
        })

    if metrics["unlabelledInputs"] > 0:
        issues.append({
            "category": "Accessibility",
            "title": "Form fields without labels",
            "severity": "High",
            "count": metrics["unlabelledInputs"],
            "description": (
                f"{metrics['unlabelledInputs']} form field(s) have no detectable label."
            ),
            "recommendation": (
                "Connect each form field to a label or provide an accessible name."
            )
        })

    # Content and structure checks
    if not metrics["title"]:
        issues.append({
            "category": "Content Structure",
            "title": "Missing page title",
            "severity": "High",
            "count": 1,
            "description": "The page does not have a document title.",
            "recommendation": "Add a clear and descriptive page title."
        })

    if not metrics["description"]:
        issues.append({
            "category": "Content Structure",
            "title": "Missing meta description",
            "severity": "Low",
            "count": 1,
            "description": "The page does not have a meta description.",
            "recommendation": "Add a short description explaining the page content."
        })

    if not metrics["language"]:
        issues.append({
            "category": "Accessibility",
            "title": "Missing page language",
            "severity": "Medium",
            "count": 1,
            "description": "The HTML document does not declare its language.",
            "recommendation": "Add an appropriate lang attribute to the HTML element."
        })

    if not metrics["viewport"]:
        issues.append({
            "category": "Content Structure",
            "title": "Missing viewport configuration",
            "severity": "Medium",
            "count": 1,
            "description": "The page does not declare a viewport meta tag.",
            "recommendation": (
                "Add a responsive viewport meta tag for mobile devices."
            )
        })

    if metrics["h1Count"] == 0:
        issues.append({
            "category": "Content Structure",
            "title": "Missing main heading",
            "severity": "Medium",
            "count": 1,
            "description": "No H1 heading was detected.",
            "recommendation": "Add a clear main heading to describe the page."
        })

    if metrics["h1Count"] > 1:
        issues.append({
            "category": "Content Structure",
            "title": "Multiple main headings",
            "severity": "Low",
            "count": metrics["h1Count"],
            "description": "More than one H1 heading was detected.",
            "recommendation": (
                "Review the heading structure and use a clear primary heading."
            )
        })

    if metrics["skippedHeadingLevels"] > 0:
        issues.append({
            "category": "Content Structure",
            "title": "Inconsistent heading order",
            "severity": "Medium",
            "count": metrics["skippedHeadingLevels"],
            "description": "Some heading levels are skipped.",
            "recommendation": (
                "Organize headings in a logical order without skipping levels."
            )
        })

    if metrics["lowContrastCount"] > 0:
        issues.append({
            "category": "Accessibility",
            "title": "Poor colour contrast",
            "severity": "High",
            "count": metrics["lowContrastCount"],
            "description": (
                f"{metrics['lowContrastCount']} text element(s) "
                "failed the WCAG contrast requirements."
            ),
            "recommendation": (
                "Improve text and background colour combinations "
                "to meet WCAG contrast requirements."
            )
        })


    # Calculate scores from detected issues
    accessibility_deductions = (
        metrics["missingAlt"] * 5
        + metrics["unnamedButtons"] * 8
        + metrics["unnamedLinks"] * 4
        + metrics["unlabelledInputs"] * 8
        + round(
    (metrics["lowContrastCount"] /
     max(metrics["contrastChecked"], 1)) * 30
)
        + (10 if not metrics["language"] else 0)
    )

    structure_deductions = (
        (15 if not metrics["title"] else 0)
        + (8 if not metrics["description"] else 0)
        + (10 if not metrics["viewport"] else 0)
        + (12 if metrics["h1Count"] == 0 else 0)
        + (5 if metrics["h1Count"] > 1 else 0)
        + metrics["skippedHeadingLevels"] * 5
    )

    accessibility_score = calculate_score(
        metrics["imageCount"]
        + metrics["buttonCount"]
        + metrics["linkCount"]
        + metrics["inputCount"]
        + 1,
        accessibility_deductions
    )

    structure_score = calculate_score(
        1,
        structure_deductions
    )

    overall_score = round(
        (accessibility_score + structure_score) / 2
    )

    recommendations = [
        issue["recommendation"] for issue in issues
    ]

    return {
        "scores": {
            "overall": overall_score,
            "accessibility": accessibility_score,
            "content_structure": structure_score
        },
        "metrics": metrics,
        "issues": issues,
        "recommendations": recommendations
    }


@app.get("/")
def home():
    return {"message": "UX Analyzer Backend is running!"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/scan")
def scan_website(data: dict):

    try:
        url = normalize_url(data.get("url", ""))
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    parsed_home = urlparse(url)
    base_domain = parsed_home.hostname.lower()

    pages = []
    visited = set()
    errors = []

    try:
        with sync_playwright() as playwright:

            browser = playwright.chromium.launch(headless=True)

            try:
                page = browser.new_page(
                    viewport={"width": 1440, "height": 900}
                )

                response = page.goto(
                    url,
                    wait_until="domcontentloaded",
                    timeout=30000
                )

                if response is None:
                    raise Exception("Homepage did not return a response.")

                homepage_url = urldefrag(page.url)[0]
                visited.add(homepage_url)

                filename = f"{uuid.uuid4().hex}.png"
                screenshot_path = SCREENSHOT_DIR / filename

                page.screenshot(
                    path=str(screenshot_path),
                    full_page=True,
                    timeout=20000
                )

                pages.append({
                    "title": page.title() or "Homepage",
                    "url": homepage_url,
                    "screenshot": (
                        f"http://127.0.0.1:8000/screenshots/{filename}"
                    )
                })

                links = page.locator("a[href]").evaluate_all(
                    "elements => elements.map(a => a.href)"
                )

                discovered = []

                for link in links:
                    try:
                        candidate = urldefrag(link)[0]
                        parsed = urlparse(candidate)

                        if parsed.scheme not in ("http", "https"):
                            continue

                        if parsed.hostname != base_domain:
                            continue

                        if candidate in visited:
                            continue

                        if candidate not in discovered:
                            discovered.append(candidate)

                    except Exception:
                        continue

                for candidate in discovered:

                    if len(pages) >= 4:
                        break

                    try:
                        validate_public_url(candidate)

                        response = page.goto(
                            candidate,
                            wait_until="domcontentloaded",
                            timeout=20000
                        )

                        if response is None:
                            continue

                        final_url = urldefrag(page.url)[0]

                        if urlparse(final_url).hostname != base_domain:
                            continue

                        if final_url in visited:
                            continue

                        visited.add(final_url)

                        filename = f"{uuid.uuid4().hex}.png"
                        screenshot_path = SCREENSHOT_DIR / filename

                        page.screenshot(
                            path=str(screenshot_path),
                            full_page=True,
                            timeout=20000
                        )

                        pages.append({
                            "title": page.title() or "Untitled Page",
                            "url": final_url,
                            "screenshot": (
                                f"http://127.0.0.1:8000/"
                                f"screenshots/{filename}"
                            )
                        })

                    except Exception as error:
                        errors.append({
                            "url": candidate,
                            "error": str(error)
                        })

            finally:
                browser.close()

        return {
            "status": "success",
            "total_pages": len(pages),
            "pages": pages,
            "skipped_pages": len(errors)
        }

    except Exception as error:
        print("SCANNING ERROR:", type(error).__name__, repr(error))

        raise HTTPException(
            status_code=500,
            detail=f"Website scanning failed: {type(error).__name__}"
        )


@app.post("/analyze")
def analyze_website(data: dict):

    try:
        url = normalize_url(data.get("url", ""))
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    try:
        with sync_playwright() as playwright:

            browser = playwright.chromium.launch(headless=True)

            try:
                page = browser.new_page(
                    viewport={"width": 1440, "height": 900}
                )

                response = page.goto(
                    url,
                    wait_until="domcontentloaded",
                    timeout=30000
                )

                if response is None:
                    raise Exception("Website did not return a response.")

                
                # Desktop UX analysis
                result = analyze_page(page)

                # Mobile responsive analysis
                page.set_viewport_size({
                    "width": 390,
                    "height": 844
                })

                responsive = page.evaluate("""
                () => {
                    const viewportWidth = window.innerWidth;

                    const images = Array.from(document.images)
                        .filter(img => {
                            const rect = img.getBoundingClientRect();
                            return rect.width > viewportWidth + 2;
                        });

                    const overflowingElements = Array.from(
                        document.querySelectorAll('body *')
                    ).filter(element => {
                        const style = getComputedStyle(element);

                        if (
                            style.display === 'none' ||
                            style.visibility === 'hidden'
                        ) return false;

                        const rect = element.getBoundingClientRect();

                        return (
                            rect.width > 0 &&
                            (
                                rect.right > viewportWidth + 2 ||
                                rect.left < -2
                            )
                        );
                    });

                    return {
                        viewportWidth,
                        documentWidth: document.documentElement.scrollWidth,
                        horizontalOverflow:
                            document.documentElement.scrollWidth > viewportWidth + 2,
                        oversizedImages: images.length,
                        overflowingElements: overflowingElements.length
                    };
                }
                """)

                result["metrics"]["responsive"] = responsive

                if responsive["horizontalOverflow"]:
                    result["issues"].append({
                        "category": "Responsive Design",
                        "title": "Horizontal overflow on mobile",
                        "severity": "High",
                        "count": 1,
                        "description": (
                            "The page content extends beyond the mobile viewport."
                        ),
                        "recommendation": (
                            "Adjust the layout to fit smaller screen widths."
                        )
                    })

                if responsive["oversizedImages"] > 0:
                    result["issues"].append({
                        "category": "Responsive Design",
                        "title": "Images exceed mobile viewport",
                        "severity": "Medium",
                        "count": responsive["oversizedImages"],
                        "description": (
                            f"{responsive['oversizedImages']} image(s) "
                            "are wider than the mobile viewport."
                        ),
                        "recommendation": (
                            "Use responsive image sizing such as max-width: 100%."
                        )
                    })

                result["recommendations"] = [
                    issue["recommendation"]
                    for issue in result["issues"]
                ]


                return {
                    "status": "success",
                    "url": page.url,
                    "title": page.title(),
                    "analysis_type": "rule_based",
                    **result
                }

            finally:
                browser.close()

    except Exception as error:
        print("ANALYSIS ERROR:", type(error).__name__, repr(error))

        raise HTTPException(
            status_code=500,
            detail=f"Website analysis failed: {type(error).__name__}"
        )

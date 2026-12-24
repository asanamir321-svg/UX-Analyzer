
import ipaddress
import socket
import uuid

from pathlib import Path
from urllib.parse import urlparse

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
                raise ValueError("Private or restricted addresses are blocked.")

    except socket.gaierror:
        raise ValueError("Website could not be reached.")

    return url


@app.get("/")
def home():
    return {"message": "UX Analyzer Backend is running!"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/scan")
def scan_website(data: dict):

    url = data.get("url", "").strip()

    if not url:
        raise HTTPException(
            status_code=400,
            detail="Website URL is required."
        )

    if "://" not in url:
        url = "https://" + url

    try:
        validate_public_url(url)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    filename = f"{uuid.uuid4().hex}.png"
    screenshot_path = SCREENSHOT_DIR / filename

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
                    timeout=20000
                )

                if response is None:
                    raise Exception("Website did not return a response.")

                page.screenshot(
                    path=str(screenshot_path),
                    full_page=True,
                    timeout=15000
                )

                title = page.title()
                final_url = page.url

            finally:
                browser.close()

        return {
            "status": "success",
            "title": title,
            "url": final_url,
            "screenshot": (
                f"http://127.0.0.1:8000/screenshots/{filename}"
            )
        }

    except Exception as error:

        screenshot_path.unlink(missing_ok=True)

        print(
            "SCANNING ERROR:",
            type(error).__name__,
            repr(error)
        )

        raise HTTPException(
            status_code=500,
            detail=(
                f"Website scanning failed: "
                f"{type(error).__name__}: {repr(error)}"
            )
        )

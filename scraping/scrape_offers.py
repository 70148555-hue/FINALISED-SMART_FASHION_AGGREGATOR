"""Collect PKR offers for one manually matched product variant."""

import argparse
from datetime import datetime, timezone
from decimal import Decimal
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.error import HTTPError
from urllib.parse import urlparse
from urllib.request import HTTPRedirectHandler, Request, build_opener
from urllib.robotparser import RobotFileParser

USER_AGENT = "StyleHubPhase1Bot/1.0"
MAX_PAGE_BYTES = 5_000_000


class StructuredData(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts = []
        self.parts = None

    def handle_starttag(self, tag, attrs):
        if tag == "script" and dict(attrs).get("type") == "application/ld+json":
            self.parts = []

    def handle_data(self, data):
        if self.parts is not None:
            self.parts.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self.parts is not None:
            self.scripts.append("".join(self.parts))
            self.parts = None


def nodes(value):
    if isinstance(value, dict):
        yield value
        for child in value.values():
            yield from nodes(child)
    elif isinstance(value, list):
        for child in value:
            yield from nodes(child)


def has_type(node, target):
    kinds = node.get("@type", [])
    if isinstance(kinds, str):
        kinds = [kinds]
    if not isinstance(kinds, list):
        return False
    return any(isinstance(kind, str) and kind.rsplit("/", 1)[-1] == target
               for kind in kinds)


def pkr_price(value):
    text = str(value).strip()
    if not re.fullmatch(r"[0-9]{1,16}(?:\.[0-9]{1,2})?", text):
        raise ValueError("Expected a numeric listing price with up to two decimals.")
    price = Decimal(text)
    if price <= 0:
        raise ValueError("The listing price must be positive.")
    return price


def product_image(value):
    images = value if isinstance(value, list) else [value]
    for image in images:
        if isinstance(image, dict):
            image = image.get("contentUrl") or image.get("url")
        if isinstance(image, str):
            url = image.strip()
            if url.startswith("//"):
                url = "https:" + url
            try:
                parts = urlparse(url)
                if parts.scheme == "https" and parts.hostname and not parts.username:
                    return url
            except ValueError:
                continue
    return None


def extract_offer(html, sku=None):
    parser = StructuredData()
    parser.feed(html)
    candidates = {}
    for script in parser.scripts:
        try:
            data = json.loads(script, parse_float=Decimal)
        except json.JSONDecodeError:
            continue
        for product in nodes(data):
            if not has_type(product, "Product"):
                continue
            offers = product.get("offers", [])
            if isinstance(offers, dict):
                offers = [offers]
            if not isinstance(offers, list):
                continue
            for offer in offers:
                if not isinstance(offer, dict) or not has_type(offer, "Offer"):
                    continue
                if sku is not None and str(offer.get("sku", product.get("sku"))) != sku:
                    continue
                if str(offer.get("priceCurrency", "")).upper() != "PKR":
                    continue
                try:
                    price = pkr_price(offer.get("price"))
                except ValueError:
                    continue
                stock = str(offer.get("availability", "")).rstrip("/").rsplit("/", 1)[-1]
                availability = {
                    "InStock": "in-stock",
                    "OutOfStock": "out-of-stock",
                    "SoldOut": "out-of-stock",
                    "Discontinued": "out-of-stock",
                }.get(stock, "unknown")
                sku_value = str(offer.get("sku", product.get("sku", "")))
                key = (price, availability, sku_value)
                image_url = product_image(product.get("image"))
                if key not in candidates or (not candidates[key] and image_url):
                    candidates[key] = image_url
    if len(candidates) != 1:
        raise ValueError(
            f"Found {len(candidates)} usable PKR offers. Verify the SKU and variant. "
            "If the page does not expose a PKR offer in JSON-LD, use another permitted listing "
            "or write an adapter for that source."
        )
    (price, availability, _), image_url = next(iter(candidates.items()))
    offer = {"price": format(price, ".2f"), "availability": availability}
    if image_url:
        offer["imageUrl"] = image_url
    return offer


class ListingRedirectHandler(HTTPRedirectHandler):
    def redirect_request(self, request, file_pointer, code, message, headers, new_url):
        raise ValueError("The URL redirects. Verify and use the final product or robots.txt URL.")


def fetch_listing(url):
    parts = urlparse(url)
    robots = RobotFileParser(f"{parts.scheme}://{parts.netloc}/robots.txt")
    opener = build_opener(ListingRedirectHandler())
    headers = {"User-Agent": USER_AGENT}
    try:
        with opener.open(Request(robots.url, headers=headers), timeout=15) as response:
            rules = response.read(MAX_PAGE_BYTES).decode("utf-8", errors="replace")
            robots.parse(rules.splitlines())
    except HTTPError as exc:
        if exc.code not in (404, 410):
            raise
        robots.parse([])
    if not robots.can_fetch(USER_AGENT, url):
        raise ValueError("The website's robots.txt disallows this listing.")
    with opener.open(Request(url, headers=headers), timeout=15) as response:
        data = response.read(MAX_PAGE_BYTES + 1)
        if len(data) > MAX_PAGE_BYTES:
            raise ValueError("The listing exceeds the scraper page limit.")
        return data.decode(response.headers.get_content_charset() or "utf-8", errors="replace")


def collect(config, fetch=fetch_listing):
    batch = {key: config[key].strip() for key in ("productName", "brand", "category")}
    if not all(batch.values()):
        raise ValueError("Supply a product name, brand, and category.")
    observations = []
    sellers = set()
    for source in config["sources"]:
        name = source["sellerName"].strip()
        url = source["sourceUrl"].strip()
        parts = urlparse(url)
        if not name or name.casefold() in sellers or parts.scheme != "https" or not parts.hostname:
            raise ValueError("Supply a unique seller name and an HTTPS product URL for each source.")
        sellers.add(name.casefold())
        try:
            offer = extract_offer(fetch(url), source.get("sku") or None)
        except (OSError, ValueError) as exc:
            raise ValueError(f"{name}: {exc}") from exc
        observations.append({
            "sellerName": name,
            **offer,
            "currency": "PKR",
            "sourceUrl": url,
            "recordedAt": datetime.now(timezone.utc).isoformat(),
        })
    if not observations:
        raise ValueError("Supply at least one listing.")
    return {**batch, "offers": observations}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    try:
        config = json.loads(args.config.read_text(encoding="utf-8-sig"))
        batch = collect(config)
        args.out.write_text(json.dumps(batch, indent=2) + "\n", encoding="utf-8")
    except (OSError, TypeError, KeyError, ValueError) as exc:
        parser.exit(1, f"Scrape failed: {exc}\n")
    print(f"Collected {len(batch['offers'])} offers in {args.out}.")


if __name__ == "__main__":
    main()

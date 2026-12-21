"""Notify IndexNow of changes to published canonical pages after a Pages deployment."""
import argparse
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import subprocess
import time
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET

HOST = "mypgmgolf.com"
ROOT = "https://" + HOST + "/"
ENDPOINT = "https://www.bing.com/indexnow"


def run(*args, data=None):
    return subprocess.run(args, input=data, stdout=subprocess.PIPE, check=True).stdout


def routes(xml):
    result = {}
    for node in ET.fromstring(xml).findall("./{*}url/{*}loc"):
        url = (node.text or "").strip()
        if not re.fullmatch(re.escape(ROOT) + r"(?:[a-zA-Z0-9_-]+/)*(?:[a-zA-Z0-9_-]+\.html)?", url):
            raise ValueError("Unexpected sitemap address")
        path = urlsplit(url).path[1:]
        filename = path + "index.html" if url.endswith("/") else path
        if filename in result or url.endswith("/index.html"):
            raise ValueError("Duplicate or noncanonical sitemap entry")
        result[filename] = url
    if not result:
        raise ValueError("Empty sitemap")
    return result


def changes(previous, current, files):
    added = {url for path, url in current.items() if path in files or path not in previous}
    removed = set(previous.values()) - set(current.values())
    return sorted(added), sorted(removed)


class Page(HTMLParser):
    def __init__(self, body):
        super().__init__()
        self.canonical = []
        self.noindex = False
        self.words = []
        self.main = False
        self.skip = False
        self.feed(body.decode("utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and "canonical" in a.get("rel", "").lower().split():
            self.canonical.append(a.get("href"))
        if tag == "meta" and a.get("name", "").lower() in ("robots", "bingbot"):
            self.noindex |= bool(re.search(r"\b(noindex|none)\b", a.get("content", ""), re.I))
        if tag in ("title", "main"):
            self.main = True
        if tag in ("script", "style"):
            self.skip = True

    def handle_endtag(self, tag):
        if tag in ("title", "main"):
            self.main = False
        if tag in ("script", "style"):
            self.skip = False

    def handle_data(self, data):
        if self.main and not self.skip:
            self.words.extend(data.split())


def get(url):
    raw = run("curl", "-sS", "--compressed", "--max-time", "20", "-D", "-", url)
    while True:
        header, sep, raw = raw.partition(b"\r\n\r\n")
        if not sep:
            raise ValueError("Missing response headers")
        if b"connection established" not in header.splitlines()[0].lower() and not header.startswith(b"HTTP/1.1 100 "):
            break
    return int(header.split()[1]), header, raw


def verify(url, path):
    status, headers, body = get(url)
    if path is None:
        return status in (301, 308, 404, 410)
    if status != 200 or re.search(br"^x-robots-tag:.*\b(noindex|none)\b", headers, re.I | re.M):
        return False
    live, source = Page(body), Page(Path(path).read_bytes())
    return (not live.noindex and live.canonical == [url] and live.words == source.words
            and bool(live.words))


def publish(added, removed, paths):
    key = Path("indexnow-key.txt").read_text(encoding="utf-8").strip()
    if not re.fullmatch("[a-zA-Z0-9-]{8,128}", key):
        raise ValueError("Invalid IndexNow key")
    key_url = ROOT + "indexnow-key.txt"
    pending = dict.fromkeys(removed)
    pending.update({furl: file for file, furl in paths.items() if furl in added})
    for delay in (0, 10, 25, 50):
        if delay:
            time.sleep(delay)
        try:
            code, _, value = get(key_url)
            if code != 200 or value.strip() != key.encode():
                continue
            for url, filename in list(pending.items()):
                if verify(url, filename):
                    del pending[url]
            if not pending:
                break
        except (subprocess.CalledProcessError, ValueError):
            continue
    else:
        raise RuntimeError("Live verification incomplete: " + ", ".join(pending))
    payload = dict(host=HOST, key=key, keyLocation=key_url, urlList=added+removed)
    code = run("curl", "-sS", "--max-time", "35", "-H", "Content-Type: application/json; charset=utf-8",
               "--data-binary", "@-", "-o", os.devnull, "-w", "%{http_code}", ENDPOINT,
               data=json.dumps(payload).encode()).decode()
    print("IndexNow HTTP", code, "URL count", len(added+removed))
    if code == "202":
        print("::warning::IndexNow key validation pending")
    elif code != "200":
        raise RuntimeError("IndexNow request failed")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("base")
    parser.add_argument("--submit", action="store_true")
    args = parser.parse_args()
    if not re.fullmatch("[0-9a-f]{40}", args.base):
        raise ValueError("Expected a deployment commit")
    previous = routes(run("git", "show", args.base + ":sitemap.xml"))
    current = routes(Path("sitemap.xml").read_bytes())
    files = run("git", "diff", "--name-only", "--no-renames", args.base, "HEAD", "--", "*.html").decode().splitlines()
    added, removed = changes(previous, current, files)
    print(json.dumps(dict(updated=added, removed=removed), indent=2), flush=True)
    if args.submit and (added or removed):
        publish(added, removed, current)


if __name__ == "__main__":
    main()

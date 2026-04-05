#!/usr/bin/env python3
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path


DATA_FILE = Path(__file__).with_name("programmes.json")
HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; LinkValidator/1.0)"}


def check_url(url: str) -> tuple[bool, str]:
    methods = ["HEAD", "GET"]
    last_error = "unknown error"

    for method in methods:
      try:
        request = urllib.request.Request(url, method=method, headers=HEADERS)
        with urllib.request.urlopen(request, timeout=20) as response:
            return True, f"{response.status} via {method}"
      except urllib.error.HTTPError as exc:
        if exc.code < 400:
            return True, f"{exc.code} via {method}"
        last_error = f"HTTP {exc.code} via {method}"
      except Exception as exc:  # noqa: BLE001
        last_error = f"{type(exc).__name__} via {method}: {exc}"

    return False, last_error


def main() -> int:
    items = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    failed = []

    for item in items:
        ok, detail = check_url(item["url"])
        status = "OK" if ok else "BAD"
        print(f"{status}\t{item['id']}\t{detail}\t{item['url']}")
        if not ok:
            failed.append(item["id"])

    if failed:
        print("\nBroken or suspicious links:", ", ".join(failed), file=sys.stderr)
        return 1

    return 0


if __name__ == "__main__":
    raise SystemExit(main())

#!/usr/bin/env python3
"""
bundle-offline.py — Bundle a Cinematic WebGL PPT source HTML + local CSS/JS/Three.js/images
into a single 100% standalone offline HTML file.

Usage:
  python3 bundle-offline.py <input.html> -o <output.offline.html>
"""
import argparse
import base64
import mimetypes
import os
import re
import sys


def resolve_local(base_dir: str, ref: str) -> str | None:
    if not ref or re.match(r"^(https?:|data:|blob:|//)", ref):
        return None
    clean = ref.split("?")[0].split("#")[0]
    p = clean if os.path.isabs(clean) else os.path.normpath(os.path.join(base_dir, clean))
    return p if os.path.isfile(p) else None


def bundle_html(input_path: str) -> str:
    base_dir = os.path.dirname(os.path.abspath(input_path))
    with open(input_path, "r", encoding="utf-8") as f:
        html = f.read()

    # 1. Inline <link rel="stylesheet" href="...">
    def repl_css(match: re.Match) -> str:
        tag = match.group(0)
        href_m = re.search(r'href=["\']([^"\']+)["\']', tag)
        if not href_m:
            return tag
        local_p = resolve_local(base_dir, href_m.group(1))
        if not local_p:
            return tag
        with open(local_p, "r", encoding="utf-8") as cf:
            css = cf.read()
        return f"<style>\n{css}\n</style>"

    html = re.sub(r'<link\b[^>]*rel=["\']stylesheet["\'][^>]*>', repl_css, html, flags=re.I)

    # 2. Inline <script src="..."></script> safely (escape </script> inside JS strings if any)
    def repl_js(match: re.Match) -> str:
        src = match.group(1)
        local_p = resolve_local(base_dir, src)
        if not local_p:
            return match.group(0)
        with open(local_p, "r", encoding="utf-8") as jf:
            js = jf.read()
        # Prevent premature </script> closing inside string literals
        js_safe = re.sub(r"</(script)", r"<\\/\1", js, flags=re.I)
        return f"<script>\n{js_safe}\n</script>"

    html = re.sub(r'<script\b[^>]*\bsrc=["\']([^"\']+)["\'][^>]*>\s*</script>', repl_js, html, flags=re.I)

    # 3. Inline local <img src="..."> as base64 data URIs
    def repl_img(match: re.Match) -> str:
        prefix, src, suffix = match.group(1), match.group(2), match.group(3)
        local_p = resolve_local(base_dir, src)
        if not local_p:
            return match.group(0)
        mime, _ = mimetypes.guess_type(local_p)
        mime = mime or "application/octet-stream"
        with open(local_p, "rb") as bf:
            b64 = base64.b64encode(bf.read()).decode("ascii")
        return f'{prefix}data:{mime};base64,{b64}{suffix}'

    html = re.sub(r'(<img\b[^>]*\bsrc=["\'])([^"\']+)(["\'])', repl_img, html, flags=re.I)
    return html


def main() -> None:
    ap = argparse.ArgumentParser(description="Bundle WebGL deck into a single offline HTML file.")
    ap.add_argument("input", help="Source HTML path")
    ap.add_argument("-o", "--output", required=True, help="Output standalone HTML path")
    args = ap.parse_args()

    out_html = bundle_html(args.input)
    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    with open(args.output, "w", encoding="utf-8") as f:
        f.write(out_html)

    sz_kb = os.path.getsize(args.output) / 1024
    print(f"[bundle-offline] Wrote {args.output} ({sz_kb:.1f} KB)")


if __name__ == "__main__":
    main()

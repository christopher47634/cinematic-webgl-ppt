#!/usr/bin/env python3
"""
bundle-offline.py — Bundle a Cinematic WebGL PPT source HTML + local CSS/JS/Three.js/images
into a single 100% standalone offline HTML file.

Three.js is not shipped with this skill. The template loads Three.js r160 from jsDelivr
(pinned `three@0.160.0` + SRI hash). To bundle offline, install the same pinned version
locally first, then run the bundler — it swaps the CDN <script> tag for the local copy
after checking it against the tag's `integrity` hash:

  npm install three@0.160.0          # in your deck folder (or any parent folder)

Usage:
  python3 bundle-offline.py <input.html> -o <output.offline.html>
      [--three path/to/three.min.js]   # default: node_modules/three/build/three.min.js,
                                       # searched upward from the input file and the cwd
      [--allow-cdn]                    # write the file anyway if Three.js stays on the CDN
                                       # (the output then needs internet to run)
"""
import argparse
import base64
import hashlib
import mimetypes
import os
import re
import sys

THREE_CDN_RE = re.compile(r"^https://cdn\.jsdelivr\.net/npm/three@([0-9.]+)/build/three\.min\.js$")
NPM_THREE_REL = os.path.join("node_modules", "three", "build", "three.min.js")


def resolve_local(base_dir: str, ref: str) -> str | None:
    if not ref or re.match(r"^(https?:|data:|blob:|//)", ref):
        return None
    clean = ref.split("?")[0].split("#")[0]
    p = clean if os.path.isabs(clean) else os.path.normpath(os.path.join(base_dir, clean))
    return p if os.path.isfile(p) else None


def find_npm_three(start_dirs: list[str]) -> str | None:
    for start in start_dirs:
        d = os.path.abspath(start)
        while True:
            p = os.path.join(d, NPM_THREE_REL)
            if os.path.isfile(p):
                return p
            parent = os.path.dirname(d)
            if parent == d:
                break
            d = parent
    return None


def sri_matches(data: bytes, integrity: str) -> bool:
    for token in integrity.split():
        algo, _, expected = token.partition("-")
        if algo in ("sha256", "sha384", "sha512"):
            digest = base64.b64encode(hashlib.new(algo, data).digest()).decode("ascii")
            if digest == expected:
                return True
    return False


def bundle_html(input_path: str, three_path: str | None) -> tuple[str, list[str]]:
    base_dir = os.path.dirname(os.path.abspath(input_path))
    with open(input_path, "r", encoding="utf-8") as f:
        html = f.read()
    cdn_left: list[str] = []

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

    # 2. Inline <script src="..."></script> safely (escape </script> inside JS strings if any).
    #    The pinned Three.js CDN tag is swapped for the local npm copy (SRI-checked).
    def repl_js(match: re.Match) -> str:
        tag, src = match.group(0), match.group(1)
        cdn_m = THREE_CDN_RE.match(src)
        if cdn_m:
            version = cdn_m.group(1)
            local_p = three_path or find_npm_three([base_dir, os.getcwd()])
            if not local_p:
                cdn_left.append(src)
                return tag
            with open(local_p, "rb") as tf:
                data = tf.read()
            integ_m = re.search(r'integrity=["\']([^"\']+)["\']', tag)
            if integ_m and not sri_matches(data, integ_m.group(1)):
                sys.exit(f"[bundle-offline] ERROR: {local_p} does not match the integrity hash of {src}.\n"
                         f"  Install the pinned version: npm install three@{version}")
            js = data.decode("utf-8")
            print(f"[bundle-offline] Inlined Three.js {version} from {local_p}")
        else:
            local_p = resolve_local(base_dir, src)
            if not local_p:
                if re.match(r"^(https?:)?//", src):
                    cdn_left.append(src)
                return tag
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
    return html, cdn_left


def main() -> None:
    ap = argparse.ArgumentParser(description="Bundle WebGL deck into a single offline HTML file.")
    ap.add_argument("input", help="Source HTML path")
    ap.add_argument("-o", "--output", required=True, help="Output standalone HTML path")
    ap.add_argument("--three", help="Local three.min.js to inline (default: node_modules/three/build/three.min.js)")
    ap.add_argument("--allow-cdn", action="store_true",
                    help="Write the output even if scripts still load from a CDN (output then needs internet)")
    args = ap.parse_args()

    if args.three and not os.path.isfile(args.three):
        sys.exit(f"[bundle-offline] ERROR: --three file not found: {args.three}")

    out_html, cdn_left = bundle_html(args.input, args.three)
    if cdn_left and not args.allow_cdn:
        sys.exit("[bundle-offline] ERROR: output would still load scripts from the network:\n  "
                 + "\n  ".join(cdn_left)
                 + "\n  For Three.js run `npm install three@0.160.0` next to the deck (or pass --three PATH)."
                 + "\n  Pass --allow-cdn to write an online-only file anyway.")
    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    with open(args.output, "w", encoding="utf-8") as f:
        f.write(out_html)

    sz_kb = os.path.getsize(args.output) / 1024
    mode = "NEEDS INTERNET (CDN scripts kept)" if cdn_left else "fully offline"
    print(f"[bundle-offline] Wrote {args.output} ({sz_kb:.1f} KB) — {mode}")


if __name__ == "__main__":
    main()

"""Builds one self-contained HTML file from web/ for the copy of the app on Claude.

Usage: python3 scripts/claude_page.py OUTPUT.html
The Claude copy has no offline cache or install button, and loads fonts from Google Fonts.
"""
import re
import sys
from pathlib import Path

WEB = Path(__file__).resolve().parent.parent / 'web'
s = (WEB / 'index.html').read_text()
s = s.replace('<link rel="stylesheet" href="styles.css?v=__BUILD__">', '<style>\n' + (WEB / 'styles.css').read_text() + '</style>')
for src in re.findall(r'<script src="([^"?]+)\?v=__BUILD__"></script>', s):
    tag = f'<script src="{src}?v=__BUILD__"></script>'
    s = s.replace(tag, '' if src == 'pwa.js' else '<script>\n' + (WEB / src).read_text() + '</script>')
s = re.sub(r'<link rel="(manifest|icon|apple-touch-icon|preload)"[^>]*>\n', '', s)
s = re.sub(r"@font-face\{[^}]*\}\n?", '', s)
s = s.replace('<style>', '<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;500;600&family=Prompt:wght@500;600&display=swap" rel="stylesheet">\n<style>', 1)
s = re.sub(r'<button class="pill" id="installBtn"[^>]*>[^<]*</button>\n', '', s)
s = re.sub(r'<meta name="build"[^>]*>\n', '', s)
s = re.sub(r'<button class="pill" id="updateBtn"[^>]*>[^<]*</button>\n ?', '', s)
assert '__BUILD__' not in s, 'a file was not inlined'
Path(sys.argv[1]).write_text(s)
print('wrote', sys.argv[1], len(s), 'bytes')

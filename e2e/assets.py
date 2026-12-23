"""Draws every brand image from the website's logo mark. Run: python3 e2e/assets.py"""
from playwright.sync_api import sync_playwright
import pathlib
A = pathlib.Path(__file__).parent.parent / 'assets'; S = pathlib.Path(__file__).parent.parent / 'store'
def mark(color, w, size, extra=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="3 3 26 26" style="{extra}"><path d="M16 4 28 16 16 28 4 16Z M10 10 22 22 M22 10 10 22" fill="none" stroke="{color}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/></svg>'
import math
def ring(r, n, op):
    return ''.join(f'<line x1="{512+math.cos(a)*r:.1f}" y1="{512+math.sin(a)*r:.1f}" x2="{512+math.cos(a)*(r+(26 if i%3==0 else 13)):.1f}" y2="{512+math.sin(a)*(r+(26 if i%3==0 else 13)):.1f}" stroke="#dcc189" stroke-opacity="{op}" stroke-width="4"/>' for i in range(n) for a in [i/n*2*math.pi])
dial = f'<svg width="1024" height="1024" style="position:absolute;inset:0"><circle cx="512" cy="512" r="404" fill="none" stroke="#dcc189" stroke-opacity=".5" stroke-width="4"/>{ring(404,36,.7)}</svg>'
center = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)'
jobs = [
 (A/'icon.png', 1024, 1024, f'<body style="background:radial-gradient(circle at 50% 42%,#3a2690,#14143a 52%,#0a0e24 82%)">{dial}{mark("#e7cd92",1.5,560,center)}', False),
 (A/'adaptive-foreground.png', 1024, 1024, f'<body>{mark("#e7cd92",1.5,440,center)}', True),
 (A/'adaptive-monochrome.png', 1024, 1024, f'<body>{mark("#fff",1.7,440,center)}', True),
 (A/'splash.png', 512, 512, f'<body>{mark("#dcc189",1.3,480,center)}', True),
 (A/'notification.png', 96, 96, f'<body>{mark("#fff",2.4,84,center)}', True),
 (S/'play-icon-512.png', 512, 512, f'<body style="background:radial-gradient(circle at 50% 42%,#3a2690,#14143a 52%,#0a0e24 82%)"><div style="zoom:.5;position:relative;width:1024px;height:1024px">{dial}{mark("#e7cd92",1.5,560,center)}</div>', False),
]
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch()
        for path, w, h, html, clear in jobs:
            pg = b.new_page(viewport={'width': w, 'height': h}); pg.set_content('<!doctype html><style>*{margin:0}body{width:100vw;height:100vh;position:relative;overflow:hidden}</style>' + html)
            pg.screenshot(path=str(path), omit_background=clear); pg.close()
        b.close()

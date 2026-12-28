"""Builds the home-page wall from the nav in mkdocs.yml, and the drawing area on every course page.

Add a lesson to the nav and its course's count updates by itself.
To add a course: put it in the nav, add it below, give it colours in assets/extra.css
and an icon in assets/oi-icons.js.
"""
from html import escape
from pathlib import Path
import re

# folder: (name, Arabic description)
COURSES = {
    "linux": ("Linux I", "إدارة RHEL من الصفر: الـ command line والصلاحيات والـ services والشبكات."),
    "linux2": ("Linux II", "النص التاني من الـ RHCSA: scripts و SELinux و LVM والـ boot و Podman."),
    "terraform": ("Terraform", "تكتب الـ infrastructure كـ code، لحد امتحان Associate 004."),
    "kubernetes": ("Kubernetes", "من الـ Pod لحد الـ production، للـ CKA والـ CKS."),
    "azure": ("Azure", "أساسيات الـ cloud على Azure، لامتحان AZ-900."),
    "numpy": ("NumPy", "الـ arrays والـ broadcasting اللي تحت كل مكتبات الـ ML."),
    "pandas": ("pandas", "تقرا الداتا وتنضفها وتجمعها وتطلع منها features."),
    "ml-course": ("Machine learning", "الـ ML من الأول، ماشي مع ML Zoomcamp درس بدرس."),
    "mlops": ("MLOps", "الـ model من laptop لـ production ويفضل صح. ومعاه lab كامل."),
    "vector-db": ("Vector databases", "الـ embeddings والـ similarity search، وإزاي تبني RAG."),
}


def leaves(node):
    """Every page path below a nav node."""
    if isinstance(node, str):
        return [node]
    return [p for item in (node.values() if isinstance(node, dict) else node) for p in leaves(item)]


def lesson_counts(nav):
    """folder -> number of lessons (its index page is not one)."""
    out = {}
    for tab in nav:
        for body in tab.values():
            if isinstance(body, list):
                pages = leaves(body)
                out[pages[0].split("/")[0]] = sum(not p.endswith("/index.md") or p.count("/") > 1 for p in pages)
    return out


def lessons(n):
    return f"{n} دروس" if 3 <= n <= 10 else f"{n} درس"


def wordmark():
    """The animated logo, from the same partial the header uses."""
    svg = (Path(__file__).parent.parent / "overrides/partials/logo.html").read_text(encoding="utf-8")
    return re.sub(r"\{#.*?#\}|\s*\n\s*", "", svg, flags=re.S)


def draw_wall(nav):
    counts = lesson_counts(nav)
    cells = "".join(
        f'<a class="oi-cell" href="{folder}/" data-c="{folder}" data-section="{folder}"><span class="n">{escape(name)}</span>'
        f'<span class="d">{lessons(counts[folder])}. {desc}</span></a>'
        for folder, (name, desc) in COURSES.items())
    return f'<div class="oi-cell oi-title">{wordmark()}<h1>كورسات DevOps و ML بالعربي، من الأول لحد الـ production.</h1></div>{cells}'


def on_page_markdown(markdown, page, config, files):
    if page.file.src_uri == "index.md":
        return markdown.replace("<!-- course-wall -->", draw_wall(config["nav"]))
    here = page.file.src_uri.split("/")[0]
    if here not in COURSES:
        return markdown
    up = "../" * page.url.count("/")
    strip = "".join(f'<a href="{up}{f}/" data-section="{f}" aria-label="{escape(n)}"{" aria-current=page" if f == here else ""}></a>'
                    for f, (n, _) in COURSES.items())
    return f'<nav class="oi-strip" aria-label="Courses">{strip}</nav><div class="oi-pan"></div>\n\n{markdown}'

"""Draws the home page (map + course list) from the nav in mkdocs.yml.

Add a lesson to the nav and it shows up as a new station; nothing to edit by hand.
To add a course: put it in the nav, then give it a route and a description below.
"""
from html import escape
from math import hypot

# folder: (sign text, Arabic description, route on the 1120x500 map, sign position)
COURSES = {
    "linux": ("Linux", "إدارة RHEL من الصفر: الـ command line والـ users والصلاحيات والـ services والشبكات. على منهج RH124.",
              [(50, 100), (400, 100), (490, 190)], (50, 72)),
    "terraform": ("Terraform", "تكتب الـ infrastructure كـ code: providers و state و modules، لحد امتحان Associate 004.",
                  [(50, 280), (400, 280), (490, 190)], (50, 252)),
    "kubernetes": ("Kubernetes", "من الـ Pod لحد الـ production: الشبكات والتخزين والـ security و EKS والـ GPUs. للـ CKA والـ CKS.",
                   [(490, 190), (580, 100), (1070, 100)], (592, 72)),
    "azure": ("Azure", "أساسيات الـ cloud على Azure: compute و networking و identity والتكلفة. لامتحان AZ-900.",
              [(490, 190), (580, 280), (1070, 280)], (592, 252)),
    "numpy": ("NumPy", "الـ arrays والـ broadcasting والـ linear algebra اللي تحت كل مكتبات الـ ML.",
              [(50, 440), (340, 440)], (50, 478)),
    "pandas": ("pandas", "تقرا الداتا وتنضفها وتجمعها وتطلع منها features.",
               [(340, 440), (620, 440)], (352, 478)),
    "ml-course": ("Machine learning", "الـ ML من الأول، ماشي مع ML Zoomcamp درس بدرس.",
                  [(620, 440), (800, 440)], (632, 478)),
    "vector-db": ("Vector databases", "الـ embeddings والـ similarity search والـ indexing، وإزاي تبني RAG.",
                  [(800, 440), (1070, 440)], (812, 478)),
}
HUBS = [(490, 190), (340, 440), (620, 440), (800, 440)]


def leaves(node):
    """(title, path) for every page below a nav node."""
    if isinstance(node, str):
        return [(None, node)]
    if isinstance(node, dict):
        return [(t if isinstance(v, str) else lt, p) for t, v in node.items() for lt, p in leaves(v)]
    return [x for item in node for x in leaves(item)]


def courses(nav):
    """folder -> {title, index, groups: [(name, [(title, path)])]}, in nav order."""
    out = {}
    for tab in nav:
        for value in tab.values():
            for course in value if isinstance(value, list) else []:
                (title, body), = course.items()
                folder = leaves(body)[0][1].split("/")[0]
                groups = [(n, leaves(v)) for item in body if isinstance(item, dict) for n, v in item.items()]
                out[folder] = {"title": title, "groups": groups}
    return out


def url(path):
    return path.replace("index.md", "").replace(".md", "/")


def along(points, n):
    """n evenly spaced positions on a polyline, clear of both ends."""
    seg = [hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(points, points[1:])]
    total, res = sum(seg), []
    for i in range(n):
        d = total * (i + 1) / (n + 1)
        for (a, b), s in zip(zip(points, points[1:]), seg):
            if d <= s:
                res.append((a[0] + (b[0] - a[0]) * d / s, a[1] + (b[1] - a[1]) * d / s))
                break
            d -= s
    return res


def draw_map(data):
    lines, stations, names = [], [], []
    for folder, (sign, _, route, at) in COURSES.items():
        pages = [p for _, g in data[folder]["groups"] for p in g]
        pts = " ".join(f"{x},{y}" for x, y in route)
        lines.append(f'<polyline class="ln" style="stroke:var(--tool-{alias(folder)})" points="{pts}"/>')
        names.append(f'<a href="{folder}/" style="color:var(--tool-{alias(folder)})"><text class="nm" x="{at[0]}" y="{at[1]}">{escape(sign)}</text></a>')
        for (title, path), (x, y) in zip(pages, along(route, len(pages))):
            label = escape(title, quote=True)
            stations.append(
                f'<a href="{url(path)}" tabindex="-1" data-line="{escape(sign)}" data-stop="{label}" '
                f'style="color:var(--tool-{alias(folder)})"><circle class="hit" cx="{x:.1f}" cy="{y:.1f}" r="11"/>'
                f'<circle class="st" stroke="currentColor" cx="{x:.1f}" cy="{y:.1f}" r="5.500"/></a>')
    hubs = "".join(f'<circle class="hub" cx="{x}" cy="{y}" r="11"/>' for x, y in HUBS)
    later = ('<polyline class="ln later" points="800,440 800,360 880,280"/>'
             '<text class="later-t" x="862" y="350">MLOps, not open yet</text>')
    return ('<div class="oi-map"><svg viewBox="30 40 1060 460" role="img" aria-label="Map of the courses: Linux and Terraform '
            'lead to Kubernetes and Azure; NumPy leads to pandas, machine learning and vector databases">'
            f'{later}{"".join(lines)}{hubs}{"".join(stations)}{"".join(names)}</svg>'
            '<p class="oi-now" aria-hidden="true"></p></div>')


def alias(folder):
    return {"ml-course": "ml", "vector-db": "vdb"}.get(folder, folder)


def draw_list(data):
    rows = []
    for folder, course in data.items():
        links = "".join(f'<a dir="ltr" href="{url(pages[0][1])}">{escape(name)}</a>' for name, pages in course["groups"])
        title, desc = (COURSES[folder][0], COURSES[folder][1]) if folder in COURSES else (course["title"], "")
        rows.append(f'<div class="oi-line" data-section="{folder}"><a class="n" href="{folder}/">{escape(title)}</a>'
                    f'<div><p>{desc}</p><div class="g">{links}</div></div></div>')
    return f'<div class="oi-lines">{"".join(rows)}</div>'


def on_page_markdown(markdown, page, config, files):
    if page.file.src_uri != "index.md":
        return markdown
    data = courses(config["nav"])
    return markdown.replace("<!-- course-map -->", draw_map(data)).replace("<!-- course-list -->", draw_list(data))

"""Draws the home page (map + course list) from the nav in mkdocs.yml.

Add a lesson to the nav and it shows up as a new station; nothing to edit by hand.
To add a course: put it in the nav, then give it a route and a description below.
"""
from html import escape
from math import hypot

# folder: (sign text, Arabic description, route on the 1120x540 map, sign position)
COURSES = {
    "linux": ("Linux I", "إدارة RHEL من الصفر: الـ command line والـ users والصلاحيات والـ services والشبكات. على منهج RH124.",
              [(400, 20), (80, 20), (50, 50), (50, 100)], (80, -8)),
    "linux2": ("Linux II", "النص التاني من الـ RHCSA: scripts و cron و SELinux و LVM و boot و firewall و Podman. على منهج RH134.",
               [(50, 100), (400, 100), (490, 190)], (74, 72)),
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
    "mlops": ("MLOps", "الـ model من laptop لـ production ويفضل صح: MLflow و pipelines و serving و monitoring و CI/CD. ومعاه lab كامل.",
              [(490, 190), (490, 330), (520, 360), (1070, 360)], (532, 338)),
    "vector-db": ("Vector databases", "الـ embeddings والـ similarity search والـ indexing، وإزاي تبني RAG.",
                  [(800, 440), (1070, 440)], (812, 478)),
}
HUBS = [(50, 100), (490, 190), (340, 440), (620, 440), (800, 440)]


# (delay, route) of the little trains that ride across connected lines
TRAINS = [(2, "400,20 80,20 50,50 50,100 400,100 490,190 580,280 1070,280"), (9, "50,280 400,280 490,190 580,100 1070,100"), (5, "50,440 1070,440")]


def leaves(node):
    """(title, path) for every page below a nav node."""
    if isinstance(node, str):
        return [(None, node)]
    if isinstance(node, dict):
        return [(t if isinstance(v, str) else lt, p) for t, v in node.items() for lt, p in leaves(v)]
    return [x for item in node for x in leaves(item)]


def courses(nav):
    """folder -> {title, groups: [(name, [(title, path)])]}, in nav order."""
    out = {}
    for tab in nav:
        (title, body), = tab.items()
        if isinstance(body, list):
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


VIEW = (30, -40, 1060, 540)      # x, y, width, height of the drawing


def at(x, y):
    """Drawing coordinates as CSS percentages."""
    return f"left:{(x - VIEW[0]) / VIEW[2] * 100:.2f}%;top:{(y - VIEW[1]) / VIEW[3] * 100:.2f}%"


def draw_map(data):
    # The links are HTML laid over the drawing, never <a> inside the SVG: Material's instant
    # navigation assigns link.href on every link of the new page, which throws for SVG links
    # and leaves the reader on the old page.
    lines, stations, names = [], [], []
    for folder, (sign, _, route, sign_at) in COURSES.items():
        pages = [p for _, g in data[folder]["groups"] for p in g]
        colour = f"--c:var(--tool-{alias(folder)})"
        pts = " ".join(f"{x},{y}" for x, y in route)
        lines.append(f'<polyline class="ln draw" pathLength="1" style="{colour}" points="{pts}"/>')
        names.append(f'<a class="nm" href="{folder}/" style="{colour};{at(*sign_at)}">{escape(sign)}</a>')
        for (title, path), (x, y) in zip(pages, along(route, len(pages))):
            label = escape(title, quote=True)
            stations.append(f'<a class="st" href="{url(path)}" tabindex="-1" aria-label="{escape(sign)}: {label}" '
                            f'data-line="{escape(sign)}" data-stop="{label}" style="{colour};{at(x, y)}"></a>')
    hubs = "".join(f'<circle class="hub" cx="{x}" cy="{y}" r="11"/>' for x, y in HUBS)
    trains = "".join(f'<polyline class="train" pathLength="1" style="animation-delay:{delay}s" points="{pts}"/>' for delay, pts in TRAINS)
    # the change between the ML line and MLOps
    later = '<polyline class="ln later" points="803,440 803,360"/>'
    return ('<div class="oi-map"><div class="oi-plan">'
            f'<svg viewBox="{" ".join(map(str, VIEW))}" role="img" aria-label="Map of the courses: Linux I leads to Linux II; Linux and Terraform '
            'lead to Kubernetes, Azure and MLOps; NumPy leads to pandas, machine learning and vector databases">'
            f'{later}{"".join(lines)}{trains}{hubs}</svg>{"".join(stations)}{"".join(names)}</div>'
            '</div>')


def alias(folder):
    return {"ml-course": "ml", "vector-db": "vdb"}.get(folder, folder)


def draw_list(data):
    tiles = []
    for folder, course in data.items():
        links = "".join(f'<a dir="ltr" href="{url(pages[0][1])}">{escape(name)}</a>' for name, pages in course["groups"])
        title, desc = (COURSES[folder][0], COURSES[folder][1]) if folder in COURSES else (course["title"], "")
        tiles.append(f'<div class="oi-tile" data-section="{folder}"><a class="n" href="{folder}/">{escape(title)}</a>'
                     f'<p>{desc}</p><div class="g">{links}</div></div>')
    return f'<div class="oi-tiles">{"".join(tiles)}</div>'


def on_page_markdown(markdown, page, config, files):
    if page.file.src_uri != "index.md":
        return markdown
    data = courses(config["nav"])
    return markdown.replace("<!-- course-map -->", draw_map(data)).replace("<!-- course-list -->", draw_list(data))

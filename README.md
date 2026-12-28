# OopsIT

Personal revision website for DevOps and MLOps tools, built with [MkDocs Material](https://squidfunk.github.io/mkdocs-material/) and published automatically to GitHub Pages.

## Run locally

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
mkdocs serve          # open http://127.0.0.1:8000
```

## Publish

Every push to `main` triggers `.github/workflows/deploy.yml`, which builds the site and deploys it to GitHub Pages.
One-time setup: **Repo → Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Add a new tool

1. Create a folder: `docs/<tool>/` with an `index.md` (overview) and one Markdown file per topic.
2. Add the tool to the `nav:` section of `mkdocs.yml` (copy the Terraform block as a template).
3. Add it to `COURSES` in `hooks/course_map.py` (home-page panel), give it colours in `docs/assets/extra.css`, and an icon plus lesson icons in `docs/assets/oi-icons.js`.
4. Commit and push — the site rebuilds automatically.

## Structure

```text
docs/
├── index.md              # Home page (the wall is built by hooks/course_map.py)
├── assets/extra.css      # Colours and layout
├── assets/oi-icons.js    # Course and lesson icons (solid shapes with the logo's eyes)
├── assets/mld-viz.*      # Animated terminals, step diagrams, quizzes
└── terraform/            # One folder per tool
    ├── index.md
    └── 01-...md … 18-...md
```

## Checking code examples

Every ```python block in the NumPy, pandas, ML course and vector DB pages is executed and its `# -> expected` comments are verified:

```bash
pip install -r scripts/requirements-docs-check.txt
python scripts/check_docs.py docs/numpy/*.md docs/pandas/*.md docs/ml-course/*.md docs/vector-db/*.md
```

Mark a block `# no-run` to skip it (e.g. it downloads a model or needs a server). The same check runs in GitHub Actions (`.github/workflows/docs-check.yml`).

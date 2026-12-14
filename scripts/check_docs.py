"""Execute ```python blocks in Markdown files; verify `# -> expected` annotations.

Blocks containing '# no-run' are skipped. Each block runs in a fresh namespace,
statement by statement. Warnings are treated as errors.
Usage: python scripts/check_docs.py docs/numpy/*.md ...  (run from the repo root)
"""
import ast, re, sys, warnings, textwrap, io
import pandas as pd

LOCAL = {}  # optional: map remote URLs to local copies to run offline
_orig = pd.read_csv
def _cached(path, *a, **k):
    return _orig(LOCAL.get(path, path), *a, **k)
pd.read_csv = _cached

def blocks(text):
    lines = text.split("\n"); i = 0
    while i < len(lines):
        m = re.match(r"^(\s*)```python\s*$", lines[i])
        if m:
            ind = m.group(1); body = []; start = i + 1; i += 1
            while not re.match(r"^\s*```\s*$", lines[i]):
                body.append(lines[i][len(ind):] if lines[i].startswith(ind) else lines[i].lstrip()); i += 1
            yield start, "\n".join(body)
        i += 1

def norm(s):
    return re.split(r"\s{3,}", s.strip())[0].strip()

def run(path):
    probs = checked = nb = 0
    for start, code in blocks(open(path).read()):
        if "# no-run" in code: continue
        nb += 1
        tree = ast.parse(code); src = code.split("\n"); ns = {}
        for node in tree.body:
            seg = "\n".join(src[node.lineno-1:node.end_lineno])
            last = src[node.end_lineno-1]
            m = re.search(r"#\s*->\s*(.*)$", last)
            with warnings.catch_warnings():
                warnings.simplefilter("error")
                try:
                    if m and isinstance(node, ast.Expr):
                        val = eval(compile(ast.Expression(node.value), path, "eval"), ns)
                        sq = lambda s: re.sub(r"\s+", " ", s).replace("[ ", "[").replace(" ]", "]").strip()
                        want = sq(m.group(1)); checked += 1
                        ok = lambda s: want == sq(s) or want.startswith(sq(s) + " ")
                        if not (ok(repr(val)) or ok(str(val))):
                            probs += 1
                            print(f"{path}:{start+node.lineno-1}: MISMATCH\n   code: {seg.strip()}\n   want: {m.group(1)}\n   got : {val!r}")
                    else:
                        exec(compile(ast.Module([node], []), path, "exec"), ns)
                except Exception as e:
                    if "# raises" in last or "# warns" in last: continue
                    probs += 1
                    print(f"{path}:{start+node.lineno-1}: ERROR {type(e).__name__}: {e}\n   code: {seg.strip()}")
    return nb, checked, probs

# Run examples in a throwaway directory so files they write (CSV, Parquet, PNG…) don't land in the repo.
# A `docs` symlink keeps repo-relative paths like docs/vector-db/lab/*.json working.
import os, tempfile
files = [os.path.abspath(f) for f in sys.argv[1:]]
repo_docs = os.path.abspath("docs")
workdir = tempfile.mkdtemp(prefix="docs-check-")
if os.path.isdir(repo_docs):
    os.symlink(repo_docs, os.path.join(workdir, "docs"))
os.chdir(workdir)

tot = [0, 0, 0]
for f in files:
    r = run(f); tot = [a+b for a, b in zip(tot, r)]
print(f"blocks: {tot[0]}  annotations checked: {tot[1]}  problems: {tot[2]}")

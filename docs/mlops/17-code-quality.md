---
tags:
  - MLOps
---

# Code Quality, Hooks & Make

<span class="exam-tag">Zoomcamp 6.4 – 6.6</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Ruff** بدل black + isort + أغلب pylint. أداة واحدة، وأسرع بكتير.
    - **pre-commit** بيمسك الغلط قبل الـ commit.
    - **Makefile**: `make test` بدل ما تفتكر 5 أوامر.
    - الـ hooks راحة. الـ **CI** هو اللي بيمنع.

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 210" role="img" aria-label="Where each check runs">
<marker id="m171" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="30" y="70" width="140" height="60" rx="3"/><text class="vz-label" x="100" y="96.5" text-anchor="middle">you save</text><text class="vz-sub" x="100" y="114.5" text-anchor="middle">editor</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="210" y="70" width="140" height="60" rx="3"/><text class="vz-label" x="280" y="96.5" text-anchor="middle">git commit</text><text class="vz-sub" x="280" y="114.5" text-anchor="middle">pre-commit</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,100 207,100" marker-end="url(#m171)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="390" y="70" width="140" height="60" rx="3"/><text class="vz-label" x="460" y="96.5" text-anchor="middle">pull request</text><text class="vz-sub" x="460" y="114.5" text-anchor="middle">CI</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="350,100 387,100" marker-end="url(#m171)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="570" y="70" width="120" height="60" rx="3"/><text class="vz-label" x="630" y="105" text-anchor="middle">main</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="530,100 567,100" marker-end="url(#m171)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="175" text-anchor="middle">the same commands everywhere</text></g>
</svg>
<ol class="mld-captions">
<li>الـ editor بينسّق وإنت بتكتب.</li>
<li>الـ hook بيفحص الملفات المتغيرة، ثواني.</li>
<li>الـ CI بيعيد كله على جهاز نضيف. محدش يقدر يعديه بـ <code>--no-verify</code>.</li>
<li>فـ main دايماً سليم.</li>
</ol>
</div>

## 1. Ruff

الفيديو بيستخدم `black` و `isort` و `pylint`. دلوقتي Ruff بيغطي أغلبهم:

```toml title="pyproject.toml"
[tool.ruff]
line-length = 100

[tool.ruff.lint]
select = ["E", "F", "I", "B", "UP"]

[tool.pytest.ini_options]
pythonpath = ["."]
testpaths = ["tests"]
```

<div class="mld-term" data-title="ruff" data-prompt="(.venv) $">
<pre class="cmd">ruff check .</pre>
<pre class="out">RUF059 Unpacked variable `run_id` is never used
  --&gt; pipeline.py:35:5</pre>
<pre class="cmd">ruff check --fix .</pre>
<pre class="cmd">ruff format .</pre>
<pre class="cmd">ruff check .</pre>
<pre class="out">All checks passed!</pre>
</div>

(ده طلع فعلاً وإحنا بنكتب `pipeline.py`، بالقواعد الافتراضية: متغير مالوش لازمة.)

حروف القواعد: `E` و `F` أخطاء · `I` ترتيب imports · `B` bugs مشهورة · `UP` كود قديم.

عايز type checking؟ `mypy` أو `pyright`، وابدأ بـ `features.py` بس.

## 2. pre-commit

```yaml
repos:
  - repo: https://github.com/astral-sh/ruff-pre-commit
    rev: v0.17.8
    hooks:
      - id: ruff-check
        args: [--fix]
      - id: ruff-format
  - repo: https://github.com/pre-commit/pre-commit-hooks
    rev: v6.0.0
    hooks:
      - id: check-yaml
      - id: check-added-large-files      # stops model.pkl from entering Git
      - id: detect-private-key
```

```bash
pre-commit install
pre-commit run --all-files
```

`check-added-large-files` لوحده يستاهل: ملف 400 MB دخل Git مرة، هيفضل في الـ history للأبد.

<div class="mld-quiz" data-answer="1">
<p class="q">تحط pytest كله في الـ pre-commit؟</p>
<button>أيوه، كل حاجة</button>
<button>السريع بس، والباقي في الـ CI</button>
<button>لأ خالص</button>
<p class="why">commit بياخد 3 دقايق = الناس هتكتب <code>--no-verify</code>.</p>
</div>

## 3. Makefile

```makefile title="Makefile"
.PHONY: check test data train

check:
	ruff check .
	ruff format --check .

test: check
	pytest -q

data:
	python make_data.py

train: data
	python pipeline.py
```

`make test` بيشغّل `check` الأول لوحده. وميزته الأكبر: أي حد جديد يفتح الملف يعرف المشروع بيتشغل إزاي.

!!! tip "`missing separator`"
    السطور لازم تبدأ بـ **Tab** مش مسافات.

<div class="mld-quiz" data-answer="1">
<p class="q">فايدة إن الـ CI ينادي <code>make test</code> مش الأوامر نفسها؟</p>
<button>أسرع</button>
<button>نفس اللي بيشتغل عندك بيشتغل في الـ CI</button>
<button>أشيك</button>
<p class="why">"شغال عندي" بتختفي لما الأمر واحد.</p>
</div>

## Exercises

??? question "1. زوّد target اسمه `serve`."
    ```makefile
    serve:
    	MLFLOW_TRACKING_URI=http://127.0.0.1:5000 uvicorn --factory service:load_app --port 9696
    ```

??? question "2. مشروع قديم، و Ruff طلّع 900 غلطة."
    `ruff check --add-noqa .` يسكّت القديم، والجديد يتفحص. وصلّح في PRs لوحدها.

## Quick recap

- [x] ruff check و ruff format.
- [x] pre-commit للسريع.
- [x] make: اسم واحد لكل حاجة.
- [x] CI هو الحكم.

## Resources

- الفيديوهات: [6.4 Linting](https://www.youtube.com/watch?v=uImvWE-iSDQ&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [6.5 pre-commit](https://www.youtube.com/watch?v=lmMZ7Axk2T8&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [6.6 Make](https://www.youtube.com/watch?v=F6DZdvbRZQQ&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK)
- [Ruff](https://docs.astral.sh/ruff/) · [pre-commit](https://pre-commit.com/)

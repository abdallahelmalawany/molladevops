---
tags:
  - MLOps
---

# Experiment Tracking with MLflow

<span class="exam-tag">Zoomcamp 2.1 – 2.3</span>

!!! abstract "الدرس ده في 30 ثانية"
    - كل تجربة = **run**: parameters + metrics + model + مين وامتى.
    - `mlflow.log_params` · `mlflow.log_metric` · `mlflow.sklearn.log_model`.
    - سجّل **الداتا** كمان، مش الأرقام بس.
    - MLflow 3: اكتب `name=` مش `artifact_path=`، وحمّل بـ `models:/...`.

## 1. ليه؟

Excel فيه `final_v2_REAL`. مين فاكر الـ alpha كان كام؟ والداتا أنهي شهر؟

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 260" role="img" aria-label="What a run records">
<marker id="m041" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="270" y="20" width="180" height="50" rx="3"/><text class="vz-label" x="360" y="41.5" text-anchor="middle">experiment</text><text class="vz-sub" x="360" y="59.5" text-anchor="middle">taxi-duration</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="60" y="110" width="170" height="50" rx="3"/><text class="vz-label" x="145" y="140" text-anchor="middle">run ridge-1</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="275" y="110" width="170" height="50" rx="3"/><text class="vz-label" x="360" y="140" text-anchor="middle">run forest-10</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="490" y="110" width="170" height="50" rx="3"/><text class="vz-label" x="575" y="140" text-anchor="middle">run forest-20</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="310,70 150,107" marker-end="url(#m041)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="360,70 360,107" marker-end="url(#m041)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="410,70 570,107" marker-end="url(#m041)"/></g>
<g data-step="3" class="keep"><text class="vz-sub" x="145" y="185" text-anchor="middle">rmse 3.61</text></g>
<g data-step="3" class="keep"><text class="vz-sub" x="360" y="185" text-anchor="middle">rmse 3.38</text></g>
<g data-step="3" class="keep"><text class="vz-sub" x="575" y="185" text-anchor="middle">rmse 3.53</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="232" text-anchor="middle">params, metrics, data path, model, environment</text></g>
</svg>
<ol class="mld-captions">
<li><b>Experiment</b>: المشكلة اللي بتحلها.</li>
<li><b>Run</b>: محاولة واحدة.</li>
<li>كل run بنتيجته.</li>
<li>ومعاه كل اللي تحتاجه علشان تعيده بعد سنة.</li>
</ol>
</div>

## 2. شغّل السيرفر

```bash
mlflow server --backend-store-uri sqlite:///mlflow.db \
  --artifacts-destination ./artifacts --port 5000
```

افتح `http://127.0.0.1:5000`. حاجتين بيتخزنوا في مكانين:

- **Backend store** (database): الأرقام والأسماء.
- **Artifact store** (ملفات): الـ models نفسها.

## 3. سجّل

```python title="train.py"
import argparse

import mlflow
from sklearn.ensemble import RandomForestRegressor
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import Ridge
from sklearn.metrics import root_mean_squared_error
from sklearn.pipeline import make_pipeline

from features import TARGET, read_data, to_dicts

MODELS = {
    "ridge": lambda p: Ridge(alpha=p),
    "forest": lambda p: RandomForestRegressor(
        max_depth=int(p), n_estimators=50, n_jobs=-1, random_state=42
    ),
}


def train(train_path, val_path, kind, param):
    train_df, val_df = read_data(train_path), read_data(val_path)
    with mlflow.start_run(run_name=f"{kind}-{param}") as run:
        mlflow.log_params(
            {"kind": kind, "param": param, "train_data": train_path, "val_data": val_path}
        )
        model = make_pipeline(DictVectorizer(), MODELS[kind](param))
        model.fit(to_dicts(train_df), train_df[TARGET])
        rmse = root_mean_squared_error(val_df[TARGET], model.predict(to_dicts(val_df)))
        mlflow.log_metric("rmse", rmse)
        info = mlflow.sklearn.log_model(
            model, name="model", skops_trusted_types=["sklearn.tree._tree.Tree"]
        )
    return run.info.run_id, info.model_uri, rmse


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--train", default="data/green_2026-01.parquet")
    parser.add_argument("--val", default="data/green_2026-02.parquet")
    parser.add_argument("--kind", choices=MODELS, default="ridge")
    parser.add_argument("--param", type=float, default=1.0)
    args = parser.parse_args()

    mlflow.set_tracking_uri("http://127.0.0.1:5000")
    mlflow.set_experiment("taxi-duration")
    run_id, uri, rmse = train(args.train, args.val, args.kind, args.param)
    print(f"run {run_id[:8]}  rmse {rmse:.2f}  {uri}")
```

5 محاولات:

<div class="mld-term" data-title="five runs" data-prompt="(.venv) $">
<pre class="cmd">python train.py --kind ridge --param 1</pre>
<pre class="out">run 6223eaea  rmse 3.61  models:/m-0ccb91d1...</pre>
<pre class="cmd">python train.py --kind ridge --param 100</pre>
<pre class="out">run d9699d26  rmse 3.61  models:/m-721b29c6...</pre>
<pre class="cmd">python train.py --kind forest --param 5</pre>
<pre class="out">run b882ea75  rmse 3.65  models:/m-373b2d00...</pre>
<pre class="cmd">python train.py --kind forest --param 10</pre>
<pre class="out">run 99211f87  rmse 3.38  models:/m-e26885c6...</pre>
<pre class="cmd">python train.py --kind forest --param 20</pre>
<pre class="out">run 930cbf56  rmse 3.53  models:/m-d222dc9f...</pre>
</div>

شوف الـ forest: عمق 5 قليل، **10 أحسن**، و 20 بدأ يحفظ (overfitting) فالغلط زاد. من غير tracking كنت هتقول "أكبر = أحسن".

<div class="mld-quiz" data-answer="1">
<p class="q">ليه بنسجل <code>train_data</code> و <code>val_data</code> كـ params؟</p>
<button>شكلها أحلى في الـ UI</button>
<button>RMSE على شهرين مختلفين مايتقارنش</button>
<button>MLflow بيطلبها</button>
<p class="why">3.38 على فبراير مش أحسن من 3.50 على ديسمبر. لازم نفس الامتحان.</p>
</div>

## 4. الأحسن مين؟

من الـ UI: علّم على الـ runs واضغط **Compare**. ومن الكود:

```python
runs = mlflow.search_runs(experiment_names=["taxi-duration"],
                          order_by=["metrics.rmse ASC"], max_results=3)
```

## 5. Autolog و tuning

`mlflow.autolog()` سطر واحد بيسجل أغلب الحاجات لوحده. مريح، بس **بص على اللي اتسجل**: مش هيعرف مسار الداتا بتاعك ولا قرارات التنضيف.

تجرب 100 تركيبة؟ **Optuna** (أو Hyperopt اللي في الفيديو) بيختار الجاية بذكاء. وكل trial = run.

!!! warning "الفيديوهات على MLflow قديم"
    | في الفيديو | دلوقتي (3.x) |
    |---|---|
    | `log_model(m, artifact_path="model")` | `log_model(m, name="model")` |
    | `runs:/<run_id>/model` | `info.model_uri` ← `models:/m-...` |
    | `mlflow ui` | `mlflow server` |
    | sklearn بيتحفظ pickle | بيتحفظ **skops** (أأمن) |

    الـ skops بيرفض الأنواع اللي مش واثق فيها. الـ random forest محتاج `skops_trusted_types=["sklearn.tree._tree.Tree"]`. من غيرها التدريب بيقع عند الحفظ (جربناها).

<div class="mld-quiz" data-answer="1">
<p class="q">الـ run اتقفل بـ FAILED، بس الـ rmse متسجل. إيه السبب الأغلب؟</p>
<button>الـ database وقعت</button>
<button>الـ exception حصلت بعد <code>log_metric</code>، غالباً عند حفظ الـ model</button>
<button>الـ metric غلط</button>
<p class="why">MLflow بيسجل أول بأول. FAILED معناها مفيش model جاهز تحمّله.</p>
</div>

## Exercises

??? question "1. جرّب forest بعمق 8 و 12. فيه أحسن من 3.38؟"
    `for d in 8 12; do python train.py --kind forest --param $d; done` وقارن في الـ UI.

??? question "2. زوّد metric للوقت بتاع التدريب."
    ```python
    start = time.perf_counter()
    model.fit(...)
    mlflow.log_metric("fit_seconds", time.perf_counter() - start)
    ```
    model أحسن 1% وأبطأ 20 مرة؟ محتاج تشوف الرقمين جنب بعض.

## Quick recap

- [x] experiment ← runs.
- [x] params و metrics و model **والداتا**.
- [x] backend store + artifact store.
- [x] `name=` و `models:/`.

## Resources

- الفيديوهات: [2.1](https://www.youtube.com/watch?v=MiA7LQin9c8&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [2.2](https://www.youtube.com/watch?v=cESCQE9J3ZE&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [2.3](https://www.youtube.com/watch?v=iaJz-T7VWec&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK)
- [MLflow docs](https://mlflow.org/docs/latest/) · [MLflow 3 migration](https://mlflow.org/docs/latest/ml/mlflow-3/) · [Optuna](https://optuna.org/)

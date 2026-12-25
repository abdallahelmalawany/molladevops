---
tags:
  - MLOps
---

# Model Registry

<span class="exam-tag">Zoomcamp 2.4 – 2.5</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Tracking** = كل المحاولات. **Registry** = اللي يستاهل يتنشر بس.
    - زي الـ image registry: اسم، versions، و tags.
    - **Alias** زي `champion` بيشاور على version. النشر = حرّك الـ alias. الـ rollback = رجّعه.
    - Stages (`Staging` / `Production`) **deprecated**. ماتستخدمهمش.

## 1. الفكرة

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 290" role="img" aria-label="Aliases point at versions">
<marker id="m051" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="40" y="60" width="150" height="60" rx="3"/><text class="vz-label" x="115" y="86.5" text-anchor="middle">50 runs</text><text class="vz-sub" x="115" y="104.5" text-anchor="middle">tracking</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="290" y="40" width="150" height="50" rx="3"/><text class="vz-label" x="365" y="61.5" text-anchor="middle">v1</text><text class="vz-sub" x="365" y="79.5" text-anchor="middle">rmse 3.38</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="190,85 287,65" marker-end="url(#m051)"/></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="290" y="110" width="150" height="50" rx="3"/><text class="vz-label" x="365" y="131.5" text-anchor="middle">v2</text><text class="vz-sub" x="365" y="149.5" text-anchor="middle">trained on June</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="190,100 287,135" marker-end="url(#m051)"/></g>
<g data-only="3"><rect class="vz-box vz-kernel" x="540" y="40" width="140" height="50" rx="3"/><text class="vz-label" x="610" y="70" text-anchor="middle">@champion</text></g>
<g data-only="3"><polyline class="vz-arrow" points="540,65 443,65" marker-end="url(#m051)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="225" text-anchor="middle">the service asks for champion, never for a number</text></g>
<g data-only="4"><rect class="vz-box vz-kernel" x="540" y="110" width="140" height="50" rx="3"/><text class="vz-label" x="610" y="140" text-anchor="middle">@champion</text></g>
<g data-only="4"><polyline class="vz-arrow" points="540,135 443,135" marker-end="url(#m051)"/></g>
<g data-only="4"><rect class="vz-box vz-shell" x="540" y="40" width="140" height="50" rx="3"/><text class="vz-label" x="610" y="70" text-anchor="middle">@previous</text></g>
<g data-only="4"><polyline class="vz-arrow" points="540,65 443,65" marker-end="url(#m051)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="225" text-anchor="middle">new version: only the pointer moves</text></g>
<g data-only="5"><rect class="vz-box vz-kernel" x="540" y="40" width="140" height="50" rx="3"/><text class="vz-label" x="610" y="70" text-anchor="middle">@champion</text></g>
<g data-only="5"><polyline class="vz-arrow" points="540,65 443,65" marker-end="url(#m051)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="225" text-anchor="middle">rollback: move it back</text></g>
</svg>
<ol class="mld-captions">
<li>50 تجربة في الـ tracking.</li>
<li>اتنين بس استاهلوا يدخلوا الـ <b>registry</b>.</li>
<li><b>champion</b> بيشاور على اللي شغال.</li>
<li>نسخة أحسن؟ المؤشر اتحرك، والقديم بقى <code>previous</code>.</li>
<li>طلعت وحشة؟ رجّعه. ثانيتين، من غير build.</li>
</ol>
</div>

## 2. سجّل الأحسن

```python title="registry.py"
import mlflow
from mlflow import MlflowClient

mlflow.set_tracking_uri("http://127.0.0.1:5000")
client = MlflowClient()

runs = mlflow.search_runs(
    experiment_names=["taxi-duration"], order_by=["metrics.rmse ASC"], max_results=3
)
print(runs[["run_id", "params.kind", "params.param", "metrics.rmse"]].to_string(index=False))

best_model = client.search_logged_models(
    experiment_ids=[runs.experiment_id[0]], filter_string=f"source_run_id = '{runs.run_id[0]}'"
)[0]
version = mlflow.register_model(best_model.model_uri, "taxi-duration")
client.set_registered_model_alias("taxi-duration", "champion", version.version)
client.set_model_version_tag("taxi-duration", version.version, "validated_by", "abdallah")

champion = client.get_model_version_by_alias("taxi-duration", "champion")
print("champion is version", champion.version)

model = mlflow.sklearn.load_model("models:/taxi-duration@champion")
ride = {"PULocationID": "74", "DOLocationID": "166", "trip_distance": 3.2, "hour": 17}
print("predicted minutes:", round(float(model.predict([ride])[0]), 1))
```

<div class="mld-term" data-title="registry" data-prompt="(.venv) $">
<pre class="cmd">python registry.py</pre>
<pre class="out">run_id params.kind params.param  metrics.rmse
99211f87...      forest         10.0      3.375555
930cbf56...      forest         20.0      3.534220
d9699d26...       ridge        100.0      3.613672
Created version '1' of model 'taxi-duration'.
champion is version 1
predicted minutes: 20.0</pre>
</div>

أهم سطر: `models:/taxi-duration@champion`. الـ service مش عارف ولا مهتم أنهي version.

!!! warning "Stages في الفيديو"
    `transition_model_version_stage(..., "Production")` deprecated من MLflow 2.9. الجديد: `set_registered_model_alias` و tags. الـ alias أحسن: تسميه زي ما تحب، وممكن يبقى عندك `champion` و `challenger` و `previous` مع بعض.

<div class="mld-quiz" data-answer="1">
<p class="q">حركت <code>champion</code> لـ v2. الـ API اللي شغال هيستخدم v2 على طول؟</p>
<button>أيوه</button>
<button>لأ، غالباً حمّل الـ model مرة وقت ما بدأ</button>
<p class="why">محتاج restart أو reload. على Kubernetes: <code>kubectl rollout restart</code>. وده اللي بيخلي ناس كتير تثبّت رقم الـ version في الـ manifest (الدرس 12).</p>
</div>

## 3. إيه اللي يتكتب جنب كل version؟

- **run** بتاعه (بيتربط لوحده): الكود والداتا والأرقام.
- **tags**: `validated_by`, `approved`, `data_until=2026-01`.
- **description**: ليه اخترناه.

كده حد من الـ ops يقدر ياخد قرار من غير ما يكلم الـ data scientist.

<div class="mld-quiz" data-answer="1">
<p class="q">registry بينشر الـ model؟</p>
<button>أيوه</button>
<button>لأ، ده سجل. النشر شغلة CI/CD أو الـ service</button>
<p class="why">زي Docker registry بالظبط: وجود image مش معناه إنها شغالة.</p>
</div>

## Exercises

??? question "1. اعمل rollback من الكود."
    ```python
    from mlflow import MlflowClient

    client = MlflowClient()
    old = client.get_model_version_by_alias("taxi-duration", "previous").version
    client.set_registered_model_alias("taxi-duration", "champion", old)
    ```

??? question "2. المدير: 'التوقع ده طلع من أنهي داتا؟' إزاي تجاوب؟"
    الـ service بيرجّع اسم الـ model ← version ← run ← `train_data`. لو أي حلقة ناقصة مش هتعرف.

## Quick recap

- [x] registry للمرشحين بس.
- [x] aliases مش stages.
- [x] rollback = حرّك المؤشر.
- [x] version ← run ← داتا وكود.

## Resources

- الفيديوهات: [2.4 Model management](https://www.youtube.com/watch?v=OVUPIX88q88&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [2.5 Model registry](https://www.youtube.com/watch?v=TKHU7HAvGH8&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK)
- [MLflow: Model Registry](https://mlflow.org/docs/latest/ml/model-registry/)

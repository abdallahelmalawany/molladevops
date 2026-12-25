---
tags:
  - MLOps
---

# Online: a Model API

<span class="exam-tag">Zoomcamp 4.2 – 4.3</span>

!!! abstract "الدرس ده في 30 ثانية"
    - حمّل الـ model **مرة** عند البداية، مش مع كل request.
    - الـ input يتفحص: مسافة سالبة ← **422**، مش توقع غريب.
    - الرد يقول **أنهي model** رد.
    - `/health` و `/metrics` من أول يوم.
    - الـ model جوه الـ image ولا من الـ registry؟ الاتنين ينفعوا، ولكل واحد تمن.

## 1. الـ service

الفيديو بـ Flask. هنا **FastAPI**: نفس الفكرة، بس بيفحص الـ input ويعمل docs لوحده.

```python title="service.py"
import os
import time

import mlflow
from fastapi import FastAPI, Response
from prometheus_client import CONTENT_TYPE_LATEST, Counter, Histogram, generate_latest
from pydantic import BaseModel, Field

MODEL_URI = os.getenv("MODEL_URI", "models:/taxi-duration@champion")
PREDICTIONS = Counter("predictions_total", "Predictions served", ["model"])
LATENCY = Histogram("prediction_seconds", "Time spent in the model")
MINUTES = Histogram(
    "predicted_minutes", "Predicted trip duration", buckets=[5, 10, 15, 20, 30, 45, 60]
)


class Ride(BaseModel):
    PULocationID: int
    DOLocationID: int
    trip_distance: float = Field(gt=0, lt=200)
    hour: int = Field(ge=0, le=23)


def prepare(ride: Ride) -> dict:
    return {
        "PULocationID": str(ride.PULocationID),
        "DOLocationID": str(ride.DOLocationID),
        "trip_distance": ride.trip_distance,
        "hour": ride.hour,
    }


def create_app(model, model_uri=MODEL_URI):
    app = FastAPI()

    @app.get("/health")
    def health():
        return {"status": "ok", "model": model_uri}

    @app.post("/predict")
    def predict(ride: Ride):
        start = time.perf_counter()
        minutes = float(model.predict([prepare(ride)])[0])
        LATENCY.observe(time.perf_counter() - start)
        MINUTES.observe(minutes)
        PREDICTIONS.labels(model=model_uri).inc()
        return {"duration": round(minutes, 1), "model": model_uri}

    @app.get("/metrics")
    def metrics():
        return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)

    return app


def load_app():
    # MLFLOW_TRACKING_URI comes from the environment
    return create_app(mlflow.sklearn.load_model(MODEL_URI))
```

3 حاجات مقصودة:

- `create_app(model)` بياخد الـ model **من بره**. ده اللي هيخلينا نختبره من غير MLflow ([الدرس 16](16-testing.md)).
- `prepare` بيحوّل المناطق لنص، زي `features.py` **بالظبط**.
- 3 metrics هنحتاجهم في الـ monitoring.

## 2. جرّبه

<div class="mld-term" data-title="the service" data-prompt="(.venv) $">
<pre class="cmd">export MLFLOW_TRACKING_URI=http://127.0.0.1:5000</pre>
<pre class="cmd">uvicorn --factory service:load_app --port 9696 &amp;</pre>
<pre class="cmd">curl -s -X POST localhost:9696/predict -H 'content-type: application/json' -d '{"PULocationID":74,"DOLocationID":166,"trip_distance":3.2,"hour":17}'</pre>
<pre class="out">{"duration":20.0,"model":"models:/taxi-duration@champion"}</pre>
<pre class="note">now a wrong distance</pre>
<pre class="cmd">curl -s -X POST localhost:9696/predict -H 'content-type: application/json' -d '{"PULocationID":74,"DOLocationID":166,"trip_distance":-5,"hour":17}'</pre>
<pre class="out">{"detail":[{"type":"greater_than","loc":["body","trip_distance"],"msg":"Input should be greater than 0", ...}]}</pre>
</div>

و `http://localhost:9696/docs` فيها صفحة تجرب منها.

<div class="mld-quiz" data-answer="1">
<p class="q">من غير الـ validation، مسافة −5 كانت هترجّع إيه؟</p>
<button>500</button>
<button>رقم شكله طبيعي</button>
<button>422</button>
<p class="why">الـ model بيرد على **أي** حاجة. ده أخطر من الـ error، لأن محدش هياخد باله.</p>
</div>

## 3. الـ image

```dockerfile title="Dockerfile"
FROM python:3.13-slim

WORKDIR /app
COPY requirements-serving.txt .
RUN pip install --no-cache-dir -r requirements-serving.txt

COPY service.py .
RUN useradd --uid 10001 app
USER 10001

EXPOSE 9696
CMD ["uvicorn", "--factory", "service:load_app", "--host", "0.0.0.0", "--port", "9696"]
```

```text title="requirements-serving.txt"
mlflow==3.19.0
scikit-learn==1.10.0
pandas==3.1.2
fastapi==0.165.2
uvicorn
prometheus-client
```

`scikit-learn` **نفس الـ version بتاعة التدريب بالظبط**. و user مش root. والـ image دي مافيهاش Prefect ولا pytest.

*(الـ Dockerfile ده ماتعملوش build عندي، مفيش Docker daemon في البيئة اللي جربت فيها. الـ service نفسها شغالة ومتجربة.)*

## 4. الـ model فين؟

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 280" role="img" aria-label="Bake the model in, or load it at start">
<marker id="m101" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-only="1"><rect class="vz-box vz-app" x="40" y="60" width="270" height="60" rx="3"/><text class="vz-label" x="175" y="86.5" text-anchor="middle">image</text><text class="vz-sub" x="175" y="104.5" text-anchor="middle">service + model v7</text></g>
<g data-only="1"><rect class="vz-box vz-shell" x="430" y="60" width="240" height="60" rx="3"/><text class="vz-label" x="550" y="95" text-anchor="middle">pod starts, no network</text></g>
<g data-only="1"><polyline class="vz-arrow" points="310,90 427,90" marker-end="url(#m101)"/></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="180" text-anchor="middle">baked in: rollback = old image tag</text></g>
<g data-only="1"><text class="vz-sub" x="360" y="205" text-anchor="middle">a new model needs a new build</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="40" y="60" width="270" height="60" rx="3"/><text class="vz-label" x="175" y="86.5" text-anchor="middle">image</text><text class="vz-sub" x="175" y="104.5" text-anchor="middle">service only</text></g>
<g data-only="2"><rect class="vz-box vz-shell" x="430" y="60" width="240" height="60" rx="3"/><text class="vz-label" x="550" y="95" text-anchor="middle">pod starts</text></g>
<g data-only="2"><rect class="vz-box vz-kernel" x="430" y="170" width="240" height="60" rx="3"/><text class="vz-label" x="550" y="205" text-anchor="middle">MLflow registry</text></g>
<g data-only="2"><polyline class="vz-arrow" points="310,90 427,90" marker-end="url(#m101)"/></g>
<g data-only="2"><polyline class="vz-arrow" points="550,170 550,123" marker-end="url(#m101)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="200" y="180" text-anchor="middle">loaded at start</text></g>
<g data-only="2"><text class="vz-sub" x="200" y="205" text-anchor="middle">registry down = no new pods</text></g>
</svg>
<ol class="mld-captions">
<li><b>جوه الـ image</b>: كل حاجة ثابتة، وسريعة، و rollback سهل.</li>
<li><b>من الـ registry</b>: model جديد من غير build. بس لو MLflow واقع، الـ pods الجديدة مش هتقوم، والـ autoscaling يقف.</li>
</ol>
</div>

الأغلب في الـ production: **ثبّت رقم الـ version** (`models:/taxi-duration/7`) مش `@champion`. كده كل الـ pods نفس الـ model، والـ Git يقولك إيه اللي شغال.

<div class="mld-quiz" data-answer="1">
<p class="q">6 pods بـ <code>@champion</code>. حد حرّك الـ alias، وبعدها pod واحد اتعمله restart.</p>
<button>كلهم بقوا الجديد</button>
<button>5 على القديم وواحد على الجديد</button>
<button>الـ pod وقع</button>
<p class="why">كل واحد حمّل وقت ما قام. نفس الراكب ممكن ياخد إجابتين. ثبّت الـ version.</p>
</div>

## 5. الفخاخ

- **أول request بطيء**: الـ readiness probe ماتنجحش غير بعد ما الـ model يتحمّل. هنا مضمونة، لأن `load_app` بيحمّل قبل ما السيرفر يفتح.
- **CPU limits**: NumPy بيفتح thread لكل core في الـ node. حط `OMP_NUM_THREADS` على قد الـ limit.
- **Features محتاجة database** ("متوسط آخر 10 مشاوير")؟ هنا بييجي دور الـ **feature store** زي Feast: نفس القيمة للتدريب وللـ API.

## Exercises

??? question "1. زوّد `POST /predict_many`."
    استقبل `list[Ride]`، ونادي `model.predict([prepare(r) for r in rides])` **مرة واحدة**. أسرع بكتير من loop.

??? question "2. اكتب test يضمن إن `prepare` زي `features.py`."
    ```python
    # no-run
    def test_same_features_as_training():
        df = read_data("data/green_2026-01.parquet").head(1)
        row = df.iloc[0]
        ride = Ride(PULocationID=row.PULocationID, DOLocationID=row.DOLocationID,
                    trip_distance=row.trip_distance, hour=row.hour)
        assert prepare(ride) == to_dicts(df)[0]
    ```
    ده أهم test في المشروع: بيمسك training–serving skew.

## Quick recap

- [x] حمّل مرة، وافحص الـ input.
- [x] رجّع اسم الـ model.
- [x] versions متطابقة.
- [x] version مثبتة في الـ production.

## Resources

- الفيديوهات: [4.2 Flask and Docker](https://www.youtube.com/watch?v=D7wfMAdgdF8&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [4.3 Model from the registry](https://www.youtube.com/watch?v=aewOpHSCkqI&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK)
- [FastAPI](https://fastapi.tiangolo.com/) · [Feast](https://docs.feast.dev/)

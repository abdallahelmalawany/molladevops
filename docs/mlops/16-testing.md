---
tags:
  - MLOps
---

# Testing ML Code

<span class="exam-tag">Zoomcamp 6.1 – 6.3</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Unit**: اللوجيك لوحده، بـ model مزيف. ثانية واحدة.
    - **Integration**: الـ container الحقيقي بيرد صح؟
    - **Cloud** من غير cloud: **LocalStack** أو **moto**.
    - للـ ML بنزوّد: tests على **الداتا** وعلى **الـ model**.
    - السر: افصل اللوجيك عن الـ AWS و MLflow.

<div class="mld-stepper" data-interval="2800">
<svg viewBox="0 0 720 290" role="img" aria-label="The testing pyramid for ML">
<marker id="m161" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="90" y="215" width="540" height="50" rx="3"/><text class="vz-label" x="360" y="236.5" text-anchor="middle">unit: features, input checks</text><text class="vz-sub" x="360" y="254.5" text-anchor="middle">seconds, on every save</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="160" y="150" width="400" height="50" rx="3"/><text class="vz-label" x="360" y="180" text-anchor="middle">integration: the real container</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="230" y="85" width="260" height="50" rx="3"/><text class="vz-label" x="360" y="115" text-anchor="middle">data and model checks</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="290" y="20" width="140" height="50" rx="3"/><text class="vz-label" x="360" y="50" text-anchor="middle">end to end</text></g>
</svg>
<ol class="mld-captions">
<li>كتير وسريع: <code>prepare</code> و <code>decode</code> والـ validation.</li>
<li>أقل: شغّل الـ image وابعتلها request.</li>
<li>الداتا فيها الأعمدة؟ الـ model أحسن من المتوسط؟</li>
<li>واحد أو اتنين على staging حقيقي.</li>
</ol>
</div>

## 1. Unit tests بـ model مزيف

```python title="tests/test_service.py"
import pytest
from fastapi.testclient import TestClient

from service import Ride, create_app, prepare


class FakeModel:
    def predict(self, rows):
        return [10.0] * len(rows)


@pytest.fixture
def client():
    return TestClient(create_app(FakeModel(), "test-model"))


RIDE = {"PULocationID": 74, "DOLocationID": 166, "trip_distance": 3.2, "hour": 17}


def test_prepare_makes_zones_strings():
    assert prepare(Ride(**RIDE))["PULocationID"] == "74"


def test_predict(client):
    response = client.post("/predict", json=RIDE)
    assert response.status_code == 200
    assert response.json() == {"duration": 10.0, "model": "test-model"}


@pytest.mark.parametrize("bad", [{"trip_distance": -1}, {"hour": 25}, {"PULocationID": "abc"}])
def test_bad_input_is_rejected(client, bad):
    assert client.post("/predict", json=RIDE | bad).status_code == 422
```

`FakeModel` بيرجّع 10 دايماً. إحنا **مش** بنختبر الـ ML، بنختبر الكود اللي حواليه: التحويل، شكل الرد، ورفض الغلط. من غير MLflow ولا network.

ونفس الفكرة للـ streaming: رسالة كويسة وواحدة مكسورة:

```python title="tests/test_stream.py"
import base64
import json

from stream import Scorer


class FakeModel:
    def predict(self, rows):
        return [10.0] * len(rows)


def record(number, payload):
    data = base64.b64encode(json.dumps(payload).encode()).decode()
    return {"kinesis": {"sequenceNumber": str(number), "data": data}}


def test_one_bad_record_does_not_stop_the_rest():
    sent = []
    good = record(1, {"ride_id": "a1", "features": {"trip_distance": 3.2}})
    bad = record(2, {"ride_id": "b2"})

    result = Scorer(FakeModel(), "7", publish=sent.append).handle({"Records": [good, bad]})

    assert sent == [{"ride_id": "a1", "duration": 10.0, "version": "7"}]
    assert result == {"batchItemFailures": [{"itemIdentifier": "2"}]}
```

<div class="mld-term" data-title="pytest" data-prompt="(.venv) $">
<pre class="cmd">pytest -q</pre>
<pre class="out">......                                                        [100%]
6 passed in 1.24s</pre>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">إيه اللي خلّى الـ service سهل يتختبر؟</p>
<button>FastAPI</button>
<button>الـ model والـ <code>publish</code> داخلين كـ arguments</button>
<button>pytest</button>
<p class="why">لو <code>mlflow.load_model</code> في أول الملف، مجرد الـ import محتاج سيرفر شغال. دي أشهر غلطة في كود الـ ML.</p>
</div>

## 2. Integration

الـ unit test نجح، والـ image ناقصها package. علشان كده:

```bash
docker build -t taxi:test .
docker run -d --rm --name taxi --network host \
  -e MLFLOW_TRACKING_URI=http://127.0.0.1:5000 taxi:test
curl --retry 20 --retry-delay 2 --retry-all-errors -fsS localhost:9696/health
curl -fsS localhost:9696/predict -H 'content-type: application/json' \
  -d '{"PULocationID":74,"DOLocationID":166,"trip_distance":3.2,"hour":17}'
docker stop taxi
```

لاحظ `--retry`: ماتكتبش `sleep 10`. وفي CI استخدم model صغير محفوظ مع الـ tests.

## 3. AWS من غير AWS

**LocalStack**: container بيقلّد الـ APIs على `localhost:4566`:

```python
# no-run
kinesis = boto3.client("kinesis", endpoint_url=os.getenv("KINESIS_ENDPOINT_URL"))
```

المتغير فاضي ← AWS الحقيقي. مكتوب ← LocalStack. نفس الكود. (راجع شروط LocalStack الحالية قبل ما تعتمد عليه في الشغل. بديل خفيف للـ unit tests: **moto**.)

ده مابيختبرش الـ **IAM** ولا الـ quotas. سيب smoke test واحد على staging.

## 4. Tests مخصوص للـ ML

```python
# no-run
def test_data_has_what_we_need():
    df = read_data("data/green_2026-03.parquet")
    assert len(df) > 1_000
    assert df.trip_distance.between(0, 200).all()
    assert df[CATEGORICAL].notna().all().all()


def test_model_beats_the_mean():
    assert rmse(CANDIDATE, val) < 0.7 * val[TARGET].std()


def test_longer_trip_takes_longer():
    short, long = predict(distance=2), predict(distance=10)
    assert long > short
```

الأخير اسمه **behavioural test**: حاجة لازم تبقى صح مهما كان الـ model. مسافة أطول بنفس الظروف = وقت أطول.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>assert model.predict(ride) == 20.02188405</code>. رأيك؟</p>
<button>دقيق وكويس</button>
<button>هيقع مع كل تدريب أو تحديث library</button>
<button>لازم أرقام أكتر</button>
<p class="why">على model حقيقي اختبر **مدى** أو علاقة. الرقم المظبوط بس مع <code>FakeModel</code>.</p>
</div>

## Exercises

??? question "1. اكتب test إن التوقع عمره ما يبقى سالب."
    ```python
    # no-run
    @pytest.mark.parametrize("km", [0.1, 1, 50, 199])
    def test_never_negative(km):
        assert predict(distance=km) > 0
    ```

??? question "2. الـ tests بتاخد 9 دقايق فمحدش بيشغلها."
    افصلهم: `pytest -m "not slow"` محلي وعلى كل PR، والتقيل على main.

## Quick recap

- [x] ادخل الـ model كـ argument.
- [x] FakeModel للـ unit.
- [x] الـ container نفسه للـ integration.
- [x] داتا + model + سلوك.

*(الـ 6 unit tests اتشغلوا. أوامر Docker و LocalStack لأ.)*

## Resources

- الفيديوهات: [6.1 pytest](https://www.youtube.com/watch?v=CJp1eFQP5nk&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [6.2 Integration tests](https://www.youtube.com/watch?v=lBX0Gl7Z1ck&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [6.3 LocalStack](https://www.youtube.com/watch?v=9yMO86SYvuI&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK)
- [pytest](https://docs.pytest.org/) · [moto](https://docs.getmoto.org/) · [Google: The ML Test Score](https://research.google/pubs/the-ml-test-score-a-rubric-for-ml-production-readiness-and-technical-debt-reduction/)

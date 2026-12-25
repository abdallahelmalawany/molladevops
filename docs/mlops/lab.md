---
tags:
  - MLOps
---

# The Lab

<span class="exam-tag">Runs on a laptop, no cloud</span>

!!! abstract "الـ lab ده"
    - مشروع التاكسي كامل: داتا ← تدريب ← registry ← API ← monitoring ← retraining.
    - حوالي **ساعة**. محتاج Python 3.13 وبس.
    - النتايج اللي هتشوفها هنا طالعة من تشغيله فعلاً. الـ IDs هتختلف عندك.

## 1. نزّل

[:material-download: mlops-lab.zip](lab/mlops-lab.zip){ .md-button }

| الملف | بيعمل إيه | الدرس |
|---|---|---|
| `make_data.py` | يولّد الداتا | [03](03-baseline-model.md) |
| `features.py` | الـ features، للكل | [03](03-baseline-model.md) |
| `baseline.py` | أول model | [03](03-baseline-model.md) |
| `train.py` | تدريب + MLflow | [04](04-experiment-tracking.md) |
| `registry.py` | يختار الـ champion | [05](05-model-registry.md) |
| `pipeline.py` | نفس الشغل بـ Prefect | [08](08-orchestration.md) |
| `service.py` · `Dockerfile` | الـ API | [10](10-model-api.md) |
| `score.py` · `stream.py` | batch و streaming | [11](11-batch-and-streaming.md) |
| `drift.py` · `evidently_report.py` | monitoring | [13](13-monitoring-and-drift.md) · [14](14-evidently-and-grafana.md) |
| `promote.py` | champion ضد challenger | [15](15-retraining.md) |
| `tests/` · `Makefile` | الجودة | [16](16-testing.md) · [17](17-code-quality.md) |

## 2. جهّز

```bash
unzip mlops-lab.zip && cd mlops-lab
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
make test                                           # 6 passed
```

على Windows من غير `make`: `ruff check .` وبعدين `pytest -q`.

## 3. Terminal أول: MLflow

```bash
mlflow server --backend-store-uri sqlite:///mlflow.db \
  --artifacts-destination ./artifacts --port 5000
```

## 4. Terminal تاني: المشروع كله

```bash
export MLFLOW_TRACKING_URI=http://127.0.0.1:5000

python make_data.py
python baseline.py                      # 3.61 minutes

python train.py --kind ridge  --param 1
python train.py --kind forest --param 5
python train.py --kind forest --param 10
python train.py --kind forest --param 20

python registry.py                      # champion is version 1
python pipeline.py                      # the same training, orchestrated

python score.py 2026-02 2026-03 2026-06 # June: 8.13. Something is wrong
python drift.py                         # only duration moved: concept drift
python promote.py                       # 8.20 -> 4.51, champion v1 -> v2
```

## 5. الـ API

```bash
uvicorn --factory service:load_app --port 9696
```

وافتح `http://localhost:9696/docs`.

## 6. تحديات

- [ ] زوّد feature: يوم الأسبوع. الـ RMSE نزل؟
- [ ] خلي `promote.py` جزء من `pipeline.py`.
- [ ] زوّد `test_same_features_as_training` من [الدرس 10](10-model-api.md).
- [ ] اعمل يوليو بـ `slow=1.0` (الشوارع فتحت). الـ champion الجديد هيعمل إيه؟
- [ ] حط الكل على cluster: MLflow من [الدرس 06](06-mlflow-for-teams.md) والـ API من [الدرس 12](12-serving-on-kubernetes.md).

??? question "حل تحدي يوليو"
    الـ v2 اتدرب على زحمة يونيو، فهيتوقع أطول من الحقيقة. شغّل `promote_if_better("models:/taxi-duration@previous", july)`: القديم هيكسب. **rollback بالأرقام**.

## حاجة وقفت؟

| الرسالة | الحل |
|---|---|
| `Connection refused ... 5000` | MLflow مش شغال (Terminal أول) |
| `Port 5000 is in use` (Mac) | AirPlay واخده. `--port 5001`، وغيّره في الملفات |
| `Registered model alias champion not found` | شغّل `registry.py` الأول |
| `infer_dtype_from_object` | Evidently مع pandas 3. [environment لوحده](14-evidently-and-grafana.md) |
| `FileNotFoundError: predictions/...` | شغّل `score.py` قبل `drift.py` |

---
tags:
  - MLOps
---

# MLOps

إزاي تاخد model من laptop لـ production، ويفضل **صح** بعد سنة. معمول لحد عارف DevOps وعايز يدخل الـ ML من الباب بتاعه.

ماشي مع [**MLOps Zoomcamp**](https://www.youtube.com/playlist?list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) (DataTalks.Club)، بس مش نسخة منه:

- الفيديوهات على versions قديمة. هنا الكود على **MLflow 3 و Evidently 0.7 و Prefect 3**، ومكتوب إيه اللي اتغير.
- زوّدنا درسين مش في الـ playlist: [Kubernetes و KServe](12-serving-on-kubernetes.md) و [retraining](15-retraining.md).
- مشروع واحد من الأول للآخر، و[lab كامل](lab.md) بيشتغل على اللابتوب.

## الدروس

| # | الدرس | فيه إيه |
|---|---|---|
| 01 | [What is MLOps](01-what-is-mlops.md) | ليه الـ model بيبوظ لوحده |
| 02 | [Maturity model](02-maturity-model.md) | إنت في أنهي مستوى |
| 03 | [Baseline model](03-baseline-model.md) | المشروع، وأول رقم |
| 04 | [Experiment tracking](04-experiment-tracking.md) | MLflow |
| 05 | [Model registry](05-model-registry.md) | champion و rollback |
| 06 | [MLflow for teams](06-mlflow-for-teams.md) | Postgres و MinIO و Kubernetes |
| 07 | [Notebook to pipeline](07-notebook-to-pipeline.md) | scripts و DVC |
| 08 | [Orchestration](08-orchestration.md) | Prefect، وتختار أنهي أداة |
| 09 | [Deployment modes](09-deployment-modes.md) | batch و online و streaming |
| 10 | [Model API](10-model-api.md) | FastAPI و Docker |
| 11 | [Batch & streaming](11-batch-and-streaming.md) | Kinesis و Kafka |
| 12 | [Serving on Kubernetes](12-serving-on-kubernetes.md) | KServe و canary |
| 13 | [Monitoring & drift](13-monitoring-and-drift.md) | **أهم درس** |
| 14 | [Evidently & Grafana](14-evidently-and-grafana.md) | reports و alerts |
| 15 | [Retraining](15-retraining.md) | champion ضد challenger |
| 16 | [Testing](16-testing.md) | FakeModel و LocalStack |
| 17 | [Code quality](17-code-quality.md) | Ruff و pre-commit و Make |
| 18 | [CI/CD & IaC](18-cicd-and-iac.md) | مسارين للـ production |
| | [**The lab**](lab.md) | المشروع كامل |
| 19 | [Capstone](19-capstone.md) | مشروعك، وأسئلة interviews |
| 20 | [Cheat sheet](20-cheatsheet.md) | مراجعة سريعة |

مستعجل؟ **01 ← 04 ← 05 ← 10 ← 13 ← 15**، وبعدهم الـ [lab](lab.md).

## محتاج إيه قبلها؟

Python، و Docker أساسي، و[أول درسين في كورس الـ ML](../ml-course/index.md) (train / validation / test). الدرس 12 محتاج [Kubernetes](../kubernetes/index.md).

## Resources

- [MLOps Zoomcamp repo](https://github.com/DataTalksClub/mlops-zoomcamp) · [Google Cloud: MLOps](https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning) · [Made With ML](https://madewithml.com/)
- كتاب [Designing Machine Learning Systems](https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/) (Chip Huyen): أحسن كتاب في الموضوع

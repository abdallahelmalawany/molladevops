---
tags:
  - MLOps
---

# MLOps Cheat Sheet

!!! abstract "الكورس في 8 أسطر"
    1. baseline غبي الأول.
    2. كل run متسجل: params + metrics + **داتا** + model.
    3. الـ service بياخد **version** من الـ registry.
    4. كود features **واحد**.
    5. batch لو ينفع.
    6. راقب التوقعات مش الـ pods بس.
    7. model جديد لازم **يغلب** القديم.
    8. rollback = سطر في Git.

## MLflow

| عايز | الكود |
|---|---|
| server | `mlflow server --backend-store-uri sqlite:///mlflow.db --artifacts-destination ./artifacts` |
| اتصل | `mlflow.set_tracking_uri(url)` أو `MLFLOW_TRACKING_URI` |
| run | `with mlflow.start_run():` |
| سجّل | `log_params({})` · `log_metric("rmse", x)` · `log_artifact("plot.png")` |
| model | `mlflow.sklearn.log_model(m, name="model")` |
| الأحسن | `mlflow.search_runs(..., order_by=["metrics.rmse ASC"])` |
| registry | `mlflow.register_model(uri, "name")` |
| alias | `MlflowClient().set_registered_model_alias("name", "champion", 3)` |
| حمّل | `mlflow.sklearn.load_model("models:/name@champion")` أو `models:/name/3` |

## Prefect و DVC و Ruff

| عايز | الأمر |
|---|---|
| خطوة بـ retry | `@task(retries=3, retry_delay_seconds=10)` |
| pipeline | `@flow(log_prints=True)` |
| schedule | `my_flow.serve(name="x", cron="0 6 2 * *")` |
| UI | `prefect server start` |
| version للداتا | `dvc add f` ← `git commit` ← `dvc push` |
| ارجع لداتا قديمة | `git checkout <commit> -- f.dvc && dvc checkout` |
| lint و format | `ruff check --fix . && ruff format .` |

## قرارات سريعة

| السؤال | الإجابة |
|---|---|
| محتاج التوقع امتى؟ | ساعات: batch · فوراً: online · مع كل event: streaming |
| الـ model فين؟ | جوه الـ image: ثابت · registry: مرن. وفي الحالتين version برقم |
| أدرّب امتى؟ | ابدأ بميعاد + gate |
| canary ولا A/B؟ | canary: اتكسر؟ · A/B: أحسن؟ |
| KServe ولا Deployment؟ | واحد أو اتنين: Deployment · عشرات: KServe |

## الـ model وحش: دوّر فين؟

| العلامة | غالباً |
|---|---|
| ممتاز في الـ notebook، وحش من أول يوم | training–serving skew، أو leakage |
| كان كويس وبيقل بالراحة | drift |
| وقع فجأة | upstream اتغير: وحدة، عمود، nulls |
| وحش لشريحة واحدة | داتا قليلة عنها في التدريب |
| الـ inputs من غير drift والغلط زاد | **concept drift** |

## Errors

| الرسالة | الحل |
|---|---|
| `Invalid Host header` (MLflow) | `--allowed-hosts` |
| skops: untrusted types | `skops_trusted_types=["sklearn.tree._tree.Tree"]` |
| `infer_dtype_from_object` | Evidently 0.7.23 محتاج `pandas<3` |
| `InconsistentVersionWarning` | نفس version scikit-learn في التدريب والـ serving |
| الـ pod بيعيد restart وهو بيحمّل | `startupProbe` أو memory |
| API بطيء تحت CPU limit | `OMP_NUM_THREADS` |

## كلمات هتسمعها

| الكلمة | يعني |
|---|---|
| **CT** | continuous training |
| **Champion / challenger** | اللي شغال / اللي بينافسه |
| **Skew** | التدريب والـ serving بيحسبوا بطريقتين |
| **Ground truth / label** | الإجابة الحقيقية |
| **Lineage** | من التوقع للـ model للداتا للكود |
| **Feature store** | مكان واحد للـ features، للتدريب والـ API |
| **Backfill** | تشغيل الـ pipeline على فترات فاتت |
| **Shadow** | الجديد بيشتغل ومحدش شايف ردّه |

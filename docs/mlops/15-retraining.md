---
tags:
  - MLOps
---

# Closing the Loop: Retraining

<span class="exam-tag">Extra: not in the Zoomcamp</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Champion** = اللي شغال. **Challenger** = الجديد. لازم يغلبه على **نفس الداتا، ومن آخر فترة**.
    - داتا جديدة مش معناها model أحسن. الـ gate هو اللي يقول.
    - التدريب ممكن يبدأ: بميعاد، بداتا جديدة، أو بـ alert.
    - القديم يفضل جاهز: rollback في ثواني.

## 1. الفكرة

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 300" role="img" aria-label="Champion versus challenger">
<marker id="m151" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="30" y="60" width="150" height="60" rx="3"/><text class="vz-label" x="105" y="86.5" text-anchor="middle">champion v1</text><text class="vz-sub" x="105" y="104.5" text-anchor="middle">in production</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="30" y="180" width="150" height="60" rx="3"/><text class="vz-label" x="105" y="206.5" text-anchor="middle">challenger</text><text class="vz-sub" x="105" y="224.5" text-anchor="middle">trained on new data</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="280" y="120" width="160" height="60" rx="3"/><text class="vz-label" x="360" y="146.5" text-anchor="middle">same test set</text><text class="vz-sub" x="360" y="164.5" text-anchor="middle">last 10 days</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="180,90 277,138" marker-end="url(#m151)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="180,210 277,165" marker-end="url(#m151)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="530" y="120" width="160" height="60" rx="3"/><text class="vz-label" x="610" y="146.5" text-anchor="middle">gate</text><text class="vz-sub" x="610" y="164.5" text-anchor="middle">2% better?</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="440,150 527,150" marker-end="url(#m151)"/></g>
<g data-only="5"><polyline class="vz-arrow-accent vz-dash" points="610,120 610,35 105,35 105,57" marker-end="url(#m151)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="275" text-anchor="middle">yes: the challenger becomes champion</text></g>
<g data-only="6"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="275" text-anchor="middle">no: nothing changes, and that is fine</text></g>
</svg>
<ol class="mld-captions">
<li>اللي شغال.</li>
<li>واحد جديد.</li>
<li>نفس الامتحان للاتنين، على داتا <b>محدش فيهم شافها</b>، وحديثة.</li>
<li>أحسن بفرق يستاهل؟</li>
<li><b>أيوه</b>: يبقى champion، والقديم <code>previous</code>.</li>
<li><b>لأ</b>: ارمي الجديد. الـ gate عمل شغله.</li>
</ol>
</div>

## 2. الكود

```python title="promote.py"
import mlflow
import pandas as pd
from mlflow import MlflowClient
from sklearn.metrics import root_mean_squared_error

from features import TARGET, read_data, to_dicts
from train import train

NAME = "taxi-duration"
mlflow.set_tracking_uri("http://127.0.0.1:5000")
mlflow.set_experiment(NAME)
client = MlflowClient()


def rmse(model_uri, df):
    return root_mean_squared_error(
        df[TARGET], mlflow.sklearn.load_model(model_uri).predict(to_dicts(df))
    )


def promote_if_better(challenger_uri, test_df, min_gain=0.02):
    old, new = rmse(f"models:/{NAME}@champion", test_df), rmse(challenger_uri, test_df)
    gain = (old - new) / old
    print(f"champion {old:.2f}  challenger {new:.2f}  gain {gain:.1%}")
    if gain < min_gain:
        print("keep the champion")
        return
    version = mlflow.register_model(challenger_uri, NAME).version
    previous = client.get_model_version_by_alias(NAME, "champion").version
    client.set_registered_model_alias(NAME, "previous", previous)
    client.set_registered_model_alias(NAME, "champion", version)
    print(f"champion: v{previous} -> v{version}")


if __name__ == "__main__":
    raw = pd.read_parquet("data/green_2026-06.parquet")
    first_20_days = raw.lpep_pickup_datetime < "2026-06-21"
    raw[first_20_days].to_parquet("data/june_train.parquet", index=False)
    raw[~first_20_days].to_parquet("data/june_test.parquet", index=False)
    test = read_data("data/june_test.parquet")

    for train_path in ("data/green_2026-02.parquet", "data/june_train.parquet"):
        print("challenger trained on", train_path)
        _, uri, _ = train(train_path, "data/june_test.parquet", "forest", 10)
        promote_if_better(uri, test)
```

رجعنا ليونيو (الشوارع المقفولة). جربنا challenger اتنين:

<div class="mld-term" data-title="the gate at work" data-prompt="(.venv) $">
<pre class="cmd">python promote.py</pre>
<pre class="out">challenger trained on data/green_2026-02.parquet
champion 8.20  challenger 8.22  gain -0.2%
keep the champion
challenger trained on data/june_train.parquet
champion 8.20  challenger 4.51  gain 45.0%
champion: v1 -&gt; v2</pre>
</div>

- الأول: داتا "أحدث" من يناير، بس لسه **قبل** المشكلة. مفيش فايدة. **اترفض**.
- التاني: أول 20 يوم من يونيو. الغلط نزل من 8.20 لـ **4.51**. **اترقّى**.

<div class="mld-quiz" data-answer="1">
<p class="q">ليه نختبر على آخر 10 أيام في يونيو، مش على فبراير زي الأول؟</p>
<button>أسرع</button>
<button>السؤال: مين أحسن في الدنيا **دلوقتي**؟</button>
<button>فبراير ضاع</button>
<p class="why">على فبراير الـ champion القديم هيكسب، وهتفضل بـ model غلطان.</p>
</div>

<div class="mld-quiz" data-answer="0">
<p class="q">ليه <code>min_gain=0.02</code> ومش أي تحسن؟</p>
<button>فرق 0.1% ممكن يكون صدفة، وكل نشر فيه مخاطرة</button>
<button>MLflow بيطلبه</button>
<button>علشان السرعة</button>
<p class="why"></p>
</div>

## 3. يبدأ امتى؟

| | كويس لـ | العيب |
|---|---|---|
| **بميعاد** (كل شهر) | البداية. بسيط ومتوقع | ممكن يتأخر على مشكلة مفاجئة |
| **داتا جديدة وصلت** | labels بتيجي دفعات | |
| **alert: الدقة نزلت** | labels بتيجي بسرعة | محتاج monitoring يعتمد عليه |
| **drift في الـ inputs** | labels بتتأخر | إنذارات كاذبة |

ابدأ بـ **ميعاد + gate**. وبعد ما تثق في الـ monitoring، زوّد الـ alert.

## 4. تدرّب على إيه؟

- **آخر N شهور** (sliding window): بيتأقلم بسرعة، وبينسى المواسم.
- **كل التاريخ**: ثابت، بس بطيء في التغيير.
- **الكل، والأحدث وزنه أكبر**: حل وسط (`sample_weight`).

الشوارع هتفتح تاني في سبتمبر؟ الـ model اللي اتدرب على يونيو هيبقى هو الغلطان. **اللفة مابتخلصش.**

!!! danger "Feedback loop"
    model بيقرر مين ياخد قرض. هتعرف نتيجة اللي **وافقت** عليهم بس. لو درّبت على دول، هتأكد لنفسك قراراتك القديمة. الحل: عينة صغيرة عشوائية بره قرار الـ model.

<div class="mld-quiz" data-answer="1">
<p class="q">التدريب الأوتوماتيك شغال، والـ upstream بعت أسبوع داتا كله أصفار. إيه اللي بيحميك؟</p>
<button>ولا حاجة</button>
<button><code>check_data</code> قبل التدريب، والـ gate بعده</button>
<button>الـ monitoring</button>
<p class="why">طبقتين: الداتا الغلط ماتتدربش، ولو عدّت، الـ model الوحش مايترقاش.</p>
</div>

## Exercises

??? question "1. الـ gate بيبص على الـ RMSE الكلي بس. إيه اللي ممكن يعدّي؟"
    أحسن في المتوسط، وأسوأ بكتير في منطقة واحدة. زوّد شرط: "مفيش منطقة تسوء أكتر من 10%".

??? question "2. اربط الدرس ده بـ Prefect."
    flow شهري: `check_data` ← `train` ← `promote_if_better` ← `kubectl rollout restart` (أو PR بيغيّر رقم الـ version). ده **Level 4** من [الدرس 02](02-maturity-model.md).

## Quick recap

- [x] challenger لازم يكسب.
- [x] نفس الـ test، وحديث.
- [x] ميعاد + gate الأول.
- [x] `previous` جاهز.

## Resources

- [Google Cloud: Continuous training](https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning) · [Chip Huyen: Real-time ML and continual learning](https://huyenchip.com/2022/01/02/real-time-machine-learning-challenges-and-solutions.html)

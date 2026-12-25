---
tags:
  - MLOps
---

# The Baseline Model

<span class="exam-tag">Zoomcamp 1.2 – 1.5</span>

!!! abstract "الدرس ده في 30 ثانية"
    - ابدأ بأغبى حاجة ممكنة: "قول المتوسط دايماً". الـ model لازم **يغلبها**.
    - تدريب على يناير، validation على فبراير. **الوقت بيمشي لقدام**.
    - كود الـ features في ملف واحد `features.py`، يستخدمه **الكل**.
    - حط الـ preprocessing والـ model في **pipeline واحد** يتحفظ مع بعضه.

## 1. جهّز المكان

نزّل [الـ lab](lab.md)، وبعدين:

```bash
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python make_data.py
```

عندك 4 ملفات Parquet في `data/`: يناير وفبراير ومارس، ويونيو (وده فيه مفاجأة).

!!! note "داتا متولّدة، مش الحقيقية"
    الكورس الأصلي بيستخدم داتا تاكسي نيويورك. هنا `make_data.py` بيولّد داتا **بنفس أسماء الأعمدة**، علشان الـ lab يشتغل من غير نت والأرقام تطلع عندك زي اللي هنا. عايز الحقيقية؟ [NYC TLC](https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page)، وحط الملف مكانه.

مش عايز تسطّب؟ **GitHub Codespaces** فيه Python و Docker جاهزين.

## 2. الـ features

```python title="features.py"
import pandas as pd

CATEGORICAL = ["PULocationID", "DOLocationID"]
NUMERICAL = ["trip_distance", "hour"]
TARGET = "duration"


def read_data(path):
    df = pd.read_parquet(path)
    df[TARGET] = (df.lpep_dropoff_datetime - df.lpep_pickup_datetime).dt.total_seconds() / 60
    df = df[df[TARGET].between(1, 60)].copy()
    df["hour"] = df.lpep_pickup_datetime.dt.hour
    df[CATEGORICAL] = df[CATEGORICAL].astype(str)
    return df


def to_dicts(df):
    return df[CATEGORICAL + NUMERICAL].to_dict(orient="records")
```

3 قرارات هنا:

- **الـ target مش موجود**. بنحسبه: وقت النزول − وقت الركوب.
- مشوار 1400 دقيقة؟ سواق نسي العدّاد. سيب **1–60 دقيقة** بس.
- أرقام المناطق **أسماء مش أرقام**. المنطقة 74 مش "ضعف" 37. فحوّلها نص علشان تبقى one-hot.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 230" role="img" aria-label="DictVectorizer turns rows into a matrix">
<marker id="m031" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="30" y="60" width="120" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="90" y="82" text-anchor="middle">PU 74</text><rect class="vz-box vz-hw" x="153" y="60" width="120" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="213" y="82" text-anchor="middle">km 3.2</text><rect class="vz-box vz-hw" x="30" y="97" width="120" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="90" y="119" text-anchor="middle">PU 41</text><rect class="vz-box vz-hw" x="153" y="97" width="120" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="213" y="119" text-anchor="middle">km 1.0</text></g>
<g data-step="1" class="keep"><text class="vz-sub" x="150" y="45" text-anchor="middle">rows as dicts</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="280,97 340,97" marker-end="url(#m031)"/></g>
<g data-step="2" class="keep"><text class="vz-label vz-mono" x="310" y="80" text-anchor="middle">fit</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="350" y="60" width="85" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="392.5" y="82" text-anchor="middle">PU=41</text><rect class="vz-box vz-shell" x="438" y="60" width="85" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="480.5" y="82" text-anchor="middle">PU=74</text><rect class="vz-box vz-shell" x="526" y="60" width="85" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="568.5" y="82" text-anchor="middle">km</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="350" y="98" width="85" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="392.5" y="120" text-anchor="middle">0</text><rect class="vz-box vz-app" x="438" y="98" width="85" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="480.5" y="120" text-anchor="middle">1</text><rect class="vz-box vz-app" x="526" y="98" width="85" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="568.5" y="120" text-anchor="middle">3.2</text><rect class="vz-box vz-app" x="350" y="135" width="85" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="392.5" y="157" text-anchor="middle">1</text><rect class="vz-box vz-app" x="438" y="135" width="85" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="480.5" y="157" text-anchor="middle">0</text><rect class="vz-box vz-app" x="526" y="135" width="85" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="568.5" y="157" text-anchor="middle">1.0</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="480" y="200" text-anchor="middle">one column per zone</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="480" y="200" text-anchor="middle">a new zone at predict time: all zeros, no crash</text></g>
</svg>
<ol class="mld-captions">
<li>كل مشوار dict.</li>
<li><code>DictVectorizer</code> بيتعلم المناطق الموجودة.</li>
<li>النص بقى أعمدة 0 و 1، والرقم فضل رقم.</li>
<li>منطقة ماشافهاش قبل كده؟ أصفار. مابيقعش، بس التوقع هيبقى أضعف.</li>
</ol>
</div>

## 3. درّب وقيس

```python title="baseline.py"
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LinearRegression
from sklearn.metrics import root_mean_squared_error
from sklearn.pipeline import make_pipeline

from features import TARGET, read_data, to_dicts

train = read_data("data/green_2026-01.parquet")
val = read_data("data/green_2026-02.parquet")

mean_only = root_mean_squared_error(val[TARGET], [train[TARGET].mean()] * len(val))

model = make_pipeline(DictVectorizer(), LinearRegression())
model.fit(to_dicts(train), train[TARGET])
rmse = root_mean_squared_error(val[TARGET], model.predict(to_dicts(val)))

print(f"rows: {len(train)} train, {len(val)} val")
print(f"always say the mean: {mean_only:.2f} min")
print(f"linear regression:   {rmse:.2f} min")
```

<div class="mld-term" data-title="baseline" data-prompt="(.venv) $">
<pre class="cmd">python baseline.py</pre>
<pre class="out">rows: 19772 train, 19745 val
always say the mean: 7.69 min
linear regression:   3.61 min</pre>
</div>

"قول المتوسط" بيغلط 7.69 دقيقة. الـ model بيغلط **3.61**. كده بيعمل حاجة مفيدة. لو كان طلع 7.5 مكنش يستاهل يتنشر.

**RMSE** = الغلط في التوقع بنفس الوحدة (دقايق)، والغلطات الكبيرة محسوبة أكتر.

<div class="mld-quiz" data-answer="1">
<p class="q">ليه يناير للتدريب وفبراير للـ validation، مش split عشوائي؟</p>
<button>أسرع</button>
<button>في الـ production هتتوقع المستقبل من الماضي</button>
<button>الداتا كبيرة</button>
<p class="why">العشوائي بيخلي الـ model يشوف أيام بعد اللي بيتوقعها.</p>
</div>

## 4. ليه pipeline واحد؟

`make_pipeline(DictVectorizer(), LinearRegression())` بيتحفظ **object واحد**. لو حفظت الـ vectorizer لوحده والـ model لوحده، يوم من الأيام هتنشر vectorizer قديم مع model جديد. **ومفيش error**: أعمدة متلخبطة وأرقام غلط.

<div class="mld-quiz" data-answer="1">
<p class="q">الـ API بيحسب <code>hour</code> بتوقيت UTC، والتدريب كان بتوقيت محلي. إيه ده؟</p>
<button>Data drift</button>
<button>Training–serving skew</button>
<button>Overfitting</button>
<p class="why">نفس الـ feature اتحسبت بطريقتين. الحل: <code>features.py</code> واحد للاتنين، و test يقارن.</p>
</div>

## Exercises

??? question "1. جرّب من غير `hour`. الـ RMSE اتغير؟"
    تقريباً لأ (3.62) مع الـ linear regression: الزحمة بتضرب المسافة، والـ linear مابيعرفش يضرب feature في feature. استنى الدرس الجاي مع الـ forest.

??? question "2. سيب المشاوير 1400 دقيقة. إيه اللي هيحصل؟"
    الـ RMSE هيطير. قيم قليلة جداً بتسيطر على مربع الغلط.

## Quick recap

- [x] baseline غبي الأول.
- [x] split بالوقت.
- [x] `features.py` واحد.
- [x] preprocessing + model = pipeline واحد.

السؤال الجاي: جربت 5 models. أنهي كان أحسن، وبأنهي أرقام؟

## Resources

- الفيديوهات: [1.2 Codespaces](https://www.youtube.com/watch?v=MzcmWXYxi2s&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [1.4 Parquet](https://www.youtube.com/watch?v=r94QjpX9vSE&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [1.5 Training the model](https://www.youtube.com/watch?v=iRunifGSHFc&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK)
- [scikit-learn: Pipelines](https://scikit-learn.org/stable/modules/compose.html) · [Google: Rules of ML](https://developers.google.com/machine-learning/guides/rules-of-ml) (Rule 1 و 4)

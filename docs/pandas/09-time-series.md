---
tags:
  - pandas
  - Python for ML
---

# Time Series

!!! abstract "الدرس ده في 30 ثانية"
    - أول حاجة: `pd.to_datetime(..., format=...)`. نص = مفيش أي حاجة هتشتغل.
    - `.dt.month` و `.dt.day_name()` بيطلعوا الأجزاء.
    - **`resample("ME")`** = groupby بالوقت. **`rolling(7)`** = شباك بيتحرك.
    - خزّن **UTC**، وحوّل للعرض بس.
    - `"H"` و `"M"` القدام بيطلعوا error ← `"h"` و `"ME"`.

## 1. التحويل

```python
import pandas as pd

s = pd.Series(["2026-01-15", "2026-02-01", "not a date"])
dates = pd.to_datetime(s, errors="coerce")          # invalid -> NaT
dates.isna().tolist()                               # -> [False, False, True]
str(dates.dtype)                                    # -> 'datetime64[us]'   pandas 3 default resolution

pd.to_datetime("15/01/2026", format="%d/%m/%Y")     # -> Timestamp('2026-01-15 00:00:00')
pd.to_datetime(["2026-01-15 08:30"], format="ISO8601")[0].hour   # -> 8
pd.to_datetime([1_767_225_600], unit="s")[0]        # -> Timestamp('2026-01-01 00:00:00')
pd.Timestamp("2026-11-05 14:00")                    # -> Timestamp('2026-11-05 14:00:00')
```

!!! warning "01/02/2026 يناير ولا فبراير؟"
    اكتب `format="%d/%m/%Y"` صراحةً. من غيرها ممكن يفهم اليوم شهر ومفيش error.

الدقة بقت **microseconds** في pandas 3. عايز epoch seconds؟ `.dt.as_unit("s").astype("int64")`.

## 2. `.dt`

```python
import pandas as pd

ts = pd.Series(pd.to_datetime(["2026-01-15 08:30", "2026-06-30 23:05"]))

ts.dt.year.tolist()                 # -> [2026, 2026]
ts.dt.month.tolist()                # -> [1, 6]
ts.dt.day_name().tolist()           # -> ['Thursday', 'Tuesday']
ts.dt.day_of_week.tolist()          # -> [3, 1]   Monday = 0
ts.dt.quarter.tolist()              # -> [1, 2]
ts.dt.hour.tolist()                 # -> [8, 23]
ts.dt.is_month_end.tolist()         # -> [False, True]
ts.dt.strftime("%Y-%m").tolist()    # -> ['2026-01', '2026-06']
ts.dt.floor("h").dt.minute.tolist() # -> [0, 0]
ts.dt.date.astype(str).tolist()     # -> ['2026-01-15', '2026-06-30']
ts.dt.to_period("M").astype(str).tolist()   # -> ['2026-01', '2026-06']
```

## 3. نطاقات

```python
import pandas as pd

pd.date_range("2026-01-01", periods=3, freq="D").strftime("%m-%d").tolist()   # -> ['01-01', '01-02', '01-03']
pd.date_range("2026-01-01", "2026-03-31", freq="ME").day.tolist()             # -> [31, 28, 31]   month ends
pd.date_range("2026-01-05", periods=3, freq="W-MON").day.tolist()             # -> [5, 12, 19]
pd.date_range("2026-01-01", periods=3, freq="h").hour.tolist()                # -> [0, 1, 2]
pd.bdate_range("2026-01-01", "2026-01-07").size                               # -> 5   business days
```

| Alias | Meaning | Alias | Meaning |
|---|---|---|---|
| `D` | Calendar day | `B` | Business day |
| `h` | Hour | `min` | Minute |
| `s` | Second | `ms` / `us` / `ns` | Milli/micro/nanosecond |
| `W` / `W-MON` | Weekly (anchored) | `MS` / `ME` | Month start / end |
| `QS` / `QE` | Quarter start / end | `YS` / `YE` | Year start / end |
| `BMS` / `BME` | Business month start/end | `SME` | Semi-month end |

`H T S L U N` و `M Q Y A` القدام اتشالوا: `ValueError`.

## 4. تختار بالتاريخ

```python
import pandas as pd
import numpy as np

idx = pd.date_range("2026-01-01", periods=90, freq="D")
s = pd.Series(np.arange(90), index=idx)

s.loc["2026-02"].size                       # -> 28      partial string indexing (whole month)
s.loc["2026-01-10":"2026-01-12"].tolist()   # -> [9, 10, 11]   inclusive
s[s.index.day_of_week >= 5].size              # -> 26      weekends
s.first_valid_index()                       # -> Timestamp('2026-01-01 00:00:00')
s.loc[s.index.month == 3].iloc[0]           # -> np.int64(59)
```

`s.loc["2026-02"]` = فبراير كله. ده بيشتغل لما التاريخ يبقى **index**.

## 5. Resample

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 250" role="img" aria-label="resample groups by time">
<marker id="m091" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="40" y="50" width="92" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="86" y="72" text-anchor="middle">Thu 00</text><rect class="vz-box vz-app" x="135" y="50" width="92" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="181" y="72" text-anchor="middle">Thu 12</text><rect class="vz-box vz-app" x="230" y="50" width="92" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="276" y="72" text-anchor="middle">Fri 00</text><rect class="vz-box vz-app" x="325" y="50" width="92" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="371" y="72" text-anchor="middle">Fri 12</text><rect class="vz-box vz-app" x="420" y="50" width="92" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="466" y="72" text-anchor="middle">Sat 00</text><rect class="vz-box vz-app" x="515" y="50" width="92" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="561" y="72" text-anchor="middle">Sat 12</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="40" y="88" width="92" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="86" y="110" text-anchor="middle">1</text><rect class="vz-box vz-app" x="135" y="88" width="92" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="181" y="110" text-anchor="middle">2</text><rect class="vz-box vz-app" x="230" y="88" width="92" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="276" y="110" text-anchor="middle">3</text><rect class="vz-box vz-app" x="325" y="88" width="92" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="371" y="110" text-anchor="middle">4</text><rect class="vz-box vz-app" x="420" y="88" width="92" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="466" y="110" text-anchor="middle">5</text><rect class="vz-box vz-app" x="515" y="88" width="92" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="561" y="110" text-anchor="middle">6</text></g>
<g data-step="2" class="keep"><rect x="34" y="42" width="196" height="88" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="44" y="60"></text></g>
<g data-step="2" class="keep"><rect x="224" y="42" width="196" height="88" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="234" y="60"></text></g>
<g data-step="2" class="keep"><rect x="414" y="42" width="196" height="88" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="424" y="60"></text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="132,132 132,165" marker-end="url(#m091)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="322,132 322,165" marker-end="url(#m091)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="512,132 512,165" marker-end="url(#m091)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="86" y="170" width="92" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="132" y="192" text-anchor="middle">3</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="276" y="170" width="92" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="322" y="192" text-anchor="middle">7</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="466" y="170" width="92" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="512" y="192" text-anchor="middle">11</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="650" y="192" text-anchor="middle">sum</text></g>
</svg>
<ol class="mld-captions">
<li>قراية كل 12 ساعة.</li>
<li><code>resample("D")</code>: كل يوم group.</li>
<li>واحسب. نفس فكرة groupby، بس المفتاح وقت.</li>
</ol>
</div>

```python
import pandas as pd
import numpy as np

idx = pd.date_range("2026-01-01", periods=6, freq="12h")
s = pd.Series([1, 2, 3, 4, 5, 6], index=idx)

s.resample("D").sum().tolist()                  # -> [3, 7, 11]      downsample: aggregate
s.resample("D").agg(["min", "max"]).values.tolist()   # -> [[1, 2], [3, 4], [5, 6]]
s.resample("6h").ffill().size                   # -> 11              upsample: fill
s.resample("6h").interpolate().iloc[1]          # -> np.float64(1.5)

daily = pd.Series(np.arange(60), index=pd.date_range("2026-01-01", periods=60, freq="D"))
daily.resample("ME").mean().round(1).tolist()   # -> [15.0, 44.5, 59.0]   Jan, Feb, 1 day of Mar
daily.resample("W-MON").sum().iloc[0]           # -> np.int64(10)   Thu 1 Jan … Mon 5 Jan
```

<div class="mld-quiz" data-answer="1">
<p class="q">عندك مبيعات بالدقيقة وعايز إجمالي كل ساعة.</p>
<button><code>rolling("1h").sum()</code></button>
<button><code>resample("h").sum()</code></button>
<button><code>groupby("h")</code></button>
<p class="why">rolling بيدي قيمة لكل **دقيقة** (آخر ساعة). resample بيدي قيمة لكل **ساعة**.</p>
</div>

## 6. Rolling

<div class="mld-stepper" data-interval="2400">
<svg viewBox="0 0 720 230" role="img" aria-label="A rolling window of three">
<marker id="m092" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect class="vz-box vz-app" x="60" y="50" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="100" y="72" text-anchor="middle">10</text><rect class="vz-box vz-app" x="143" y="50" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="183" y="72" text-anchor="middle">12</text><rect class="vz-box vz-app" x="226" y="50" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="266" y="72" text-anchor="middle">11</text><rect class="vz-box vz-app" x="309" y="50" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="349" y="72" text-anchor="middle">15</text><rect class="vz-box vz-app" x="392" y="50" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="432" y="72" text-anchor="middle">14</text><rect class="vz-box vz-app" x="475" y="50" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="515" y="72" text-anchor="middle">18</text></g>
<g data-only="1"><rect x="54" y="42" width="257" height="50" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="64" y="60"></text></g>
<g data-only="1"><rect class="vz-box vz-shell" x="226" y="130" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="266" y="152" text-anchor="middle">11</text></g>
<g data-only="2"><rect x="137" y="42" width="257" height="50" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="147" y="60"></text></g>
<g data-only="2"><rect class="vz-box vz-hw" x="226" y="130" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="266" y="152" text-anchor="middle">11</text><rect class="vz-box vz-hw" x="309" y="130" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="349" y="152" text-anchor="middle">12.7</text></g>
<g data-only="3"><rect x="220" y="42" width="257" height="50" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="230" y="60"></text></g>
<g data-only="3"><rect class="vz-box vz-hw" x="226" y="130" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="266" y="152" text-anchor="middle">11</text><rect class="vz-box vz-hw" x="309" y="130" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="349" y="152" text-anchor="middle">12.7</text><rect class="vz-box vz-hw" x="392" y="130" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="432" y="152" text-anchor="middle">13.3</text></g>
<g data-only="4"><rect x="303" y="42" width="257" height="50" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="313" y="60"></text></g>
<g data-only="4"><rect class="vz-box vz-hw" x="226" y="130" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="266" y="152" text-anchor="middle">11</text><rect class="vz-box vz-hw" x="309" y="130" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="349" y="152" text-anchor="middle">12.7</text><rect class="vz-box vz-hw" x="392" y="130" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="432" y="152" text-anchor="middle">13.3</text><rect class="vz-box vz-hw" x="475" y="130" width="80" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="515" y="152" text-anchor="middle">15.7</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="205" text-anchor="middle">smooth line, less noise</text></g>
</svg>
<ol class="mld-captions">
<li>متوسط أول 3. (أول صفين NaN: لسه مفيش 3 قيم.)</li>
<li>الشباك اتحرك خطوة.</li>
<li>وكمان واحدة.</li>
<li>النتيجة: خط ناعم يوريك الاتجاه.</li>
</ol>
</div>

```python
import pandas as pd

s = pd.Series([10, 12, 11, 15, 14, 18])

s.rolling(3).mean().round(2).tolist()       # -> [nan, nan, 11.0, 12.67, 13.33, 15.67]
s.rolling(3, min_periods=1).max().tolist()  # -> [10.0, 12.0, 12.0, 15.0, 15.0, 18.0]
s.rolling(3, center=True).mean().round(1).tolist()   # -> [nan, 11.0, 12.7, 13.3, 15.7, nan]
s.expanding().mean().round(2).tolist()      # -> [10.0, 11.0, 11.0, 12.0, 12.4, 13.33]
s.ewm(span=3).mean().round(2).iloc[-1]      # -> np.float64(15.84)   exponentially weighted

ts = pd.Series([1, 2, 3, 4], index=pd.to_datetime(["2026-01-01", "2026-01-02", "2026-01-05", "2026-01-06"]))
ts.rolling("3D").sum().tolist()             # -> [1.0, 3.0, 3.0, 7.0]   time-based window
```

## 7. Lags

```python
import pandas as pd

price = pd.Series([100.0, 102.0, 99.0, 105.0], index=pd.date_range("2026-01-01", periods=4, freq="D"))

price.shift(1).tolist()                 # -> [nan, 100.0, 102.0, 99.0]   lag feature
price.pct_change().round(4).tolist()    # -> [nan, 0.02, -0.0294, 0.0606]
price.diff().tolist()                   # -> [nan, 2.0, -3.0, 6.0]
price.shift(1, freq="D").index[0]       # -> Timestamp('2026-01-02 00:00:00')   shift the index instead
```

!!! danger "Leakage"
    بتتوقع بكرة؟ الـ feature لازم تبقى من **قبل** كده: `s.shift(1).rolling(7).mean()`. من غير الـ shift إنت مدخل إجابة اليوم نفسه.

## 8. Time zones

```python
import pandas as pd

t = pd.Series(pd.to_datetime(["2026-07-01 12:00", "2026-12-01 12:00"]))
utc = t.dt.tz_localize("UTC")                       # attach a zone to naive times
cairo = utc.dt.tz_convert("Africa/Cairo")           # convert to another zone
cairo.dt.hour.tolist()                              # -> [15, 14]   (Cairo summer/winter offset)
str(cairo.dtype)                                    # -> 'datetime64[us, Africa/Cairo]'
pd.Timestamp("2026-11-05 09:00", tz="UTC").tz_convert("Asia/Dubai").hour   # -> 13
```

- `tz_localize` = "الوقت ده **أصلاً** UTC" (بيحط لزقة).
- `tz_convert` = "وريهولي بتوقيت القاهرة" (بيغيّر العرض).

<div class="mld-quiz" data-answer="1">
<p class="q">وقت من غير timezone، وإنت عارف إنه القاهرة. عايزه UTC.</p>
<button><code>tz_convert("UTC")</code></button>
<button><code>tz_localize("Africa/Cairo").tz_convert("UTC")</code></button>
<button><code>tz_localize("UTC")</code></button>
<p class="why">الأول قول هو إيه، وبعدين حوّل. التالتة هتغلّط الوقت 2–3 ساعات.</p>
</div>

## 9. فرق وقت

```python
import pandas as pd

start = pd.to_datetime(pd.Series(["2026-01-01 08:00", "2026-01-01 09:30"]))
end = pd.to_datetime(pd.Series(["2026-01-01 10:15", "2026-01-01 09:45"]))
dur = end - start
dur.dt.total_seconds().div(60).tolist()           # -> [135.0, 15.0]
(start + pd.Timedelta(days=1, hours=2)).dt.day.tolist()   # -> [2, 2]
pd.Timestamp("2026-01-31") + pd.DateOffset(months=1)      # -> Timestamp('2026-02-28 00:00:00')

p = pd.Period("2026-03", freq="M")
(p + 1).strftime("%Y-%m")                         # -> '2026-04'
p.start_time                                      # -> Timestamp('2026-03-01 00:00:00')
```

## Exercises

??? question "1. متوسط المبيعات لكل يوم من أيام الأسبوع."
    `df.groupby(df["date"].dt.day_name())["sales"].mean()`

??? question "2. كام دقيقة بين كل event واللي قبله لنفس الـ user؟"
    `df.sort_values("ts").groupby("user")["ts"].diff().dt.total_seconds() / 60`

## Quick recap

- [x] `to_datetime` بـ `format`.
- [x] resample يغيّر التكرار، rolling يمشي.
- [x] `shift` للـ lags ومنع الـ leakage.
- [x] localize ثم convert.
- [x] `h` `min` `ME` `QE` `YE`.

## Resources

- [Time series](https://pandas.pydata.org/docs/user_guide/timeseries.html) · [Windowing](https://pandas.pydata.org/docs/user_guide/window.html)

---
tags:
  - pandas
  - Python for ML
---

# Merging, Joining & Reshaping

!!! abstract "الدرس ده في 30 ثانية"
    - **`concat`** = تحت بعض. **`merge`** = JOIN بمفتاح.
    - `how="left"` = كل اللي على الشمال، والناقص NaN. ده اللي هتستخدمه أغلب الوقت.
    - الصفوف زادت بعد الـ merge؟ المفتاح **مكرر**. `validate="many_to_one"` بيمسكها.
    - `melt` = عريض ← طويل. `pivot` = طويل ← عريض.

## 1. `concat`

```python
import pandas as pd

jan = pd.DataFrame({"id": [1, 2], "amount": [10, 20]})
feb = pd.DataFrame({"id": [3], "amount": [30]})

pd.concat([jan, feb], ignore_index=True)["id"].tolist()           # -> [1, 2, 3]    rows (axis=0)
pd.concat([jan, feb], keys=["jan", "feb"]).index.tolist()         # -> [('jan', 0), ('jan', 1), ('feb', 0)]
pd.concat([jan, pd.DataFrame({"note": ["x", "y"]})], axis=1).columns.tolist()   # -> ['id', 'amount', 'note']
pd.concat([jan, pd.DataFrame({"id": [9], "extra": [1]})], ignore_index=True).columns.tolist()   # -> ['id', 'amount', 'extra']
```

!!! warning "مش جوه loop"
    `df.append` اتشالت. اجمع في list واعمل `pd.concat(list)` **مرة واحدة** في الآخر.

## 2. `merge`

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 300" role="img" aria-label="Inner, left and outer joins">
<marker id="m081" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><text class="vz-sub" x="90" y="30" text-anchor="middle">customers</text></g>
<g><rect class="vz-box vz-app" x="30" y="40" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="60" y="62" text-anchor="middle">1</text><rect class="vz-box vz-app" x="93" y="40" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="123" y="62" text-anchor="middle">Ana</text><rect class="vz-box vz-app" x="30" y="77" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="60" y="99" text-anchor="middle">2</text><rect class="vz-box vz-app" x="93" y="77" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="123" y="99" text-anchor="middle">Ben</text><rect class="vz-box vz-app" x="30" y="114" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="60" y="136" text-anchor="middle">3</text><rect class="vz-box vz-app" x="93" y="114" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="123" y="136" text-anchor="middle">Cy</text></g>
<g><text class="vz-sub" x="270" y="30" text-anchor="middle">orders</text></g>
<g><rect class="vz-box vz-shell" x="210" y="40" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="240" y="62" text-anchor="middle">1</text><rect class="vz-box vz-shell" x="273" y="40" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="303" y="62" text-anchor="middle">50</text><rect class="vz-box vz-shell" x="210" y="77" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="240" y="99" text-anchor="middle">1</text><rect class="vz-box vz-shell" x="273" y="77" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="303" y="99" text-anchor="middle">20</text><rect class="vz-box vz-shell" x="210" y="114" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="240" y="136" text-anchor="middle">2</text><rect class="vz-box vz-shell" x="273" y="114" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="303" y="136" text-anchor="middle">70</text><rect class="vz-box vz-shell" x="210" y="151" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="240" y="173" text-anchor="middle">4</text><rect class="vz-box vz-shell" x="273" y="151" width="60" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="303" y="173" text-anchor="middle">30</text></g>
<g data-only="1"><rect class="vz-box vz-hw" x="440" y="60" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="472.5" y="82" text-anchor="middle">1</text><rect class="vz-box vz-hw" x="508" y="60" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540.5" y="82" text-anchor="middle">Ana</text><rect class="vz-box vz-hw" x="576" y="60" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608.5" y="82" text-anchor="middle">50</text><rect class="vz-box vz-hw" x="440" y="97" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="472.5" y="119" text-anchor="middle">1</text><rect class="vz-box vz-hw" x="508" y="97" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540.5" y="119" text-anchor="middle">Ana</text><rect class="vz-box vz-hw" x="576" y="97" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608.5" y="119" text-anchor="middle">20</text><rect class="vz-box vz-hw" x="440" y="134" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="472.5" y="156" text-anchor="middle">2</text><rect class="vz-box vz-hw" x="508" y="134" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540.5" y="156" text-anchor="middle">Ben</text><rect class="vz-box vz-hw" x="576" y="134" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608.5" y="156" text-anchor="middle">70</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="540" y="40" text-anchor="middle">inner: in both</text></g>
<g data-only="2"><rect class="vz-box vz-hw" x="440" y="60" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="472.5" y="82" text-anchor="middle">1</text><rect class="vz-box vz-hw" x="508" y="60" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540.5" y="82" text-anchor="middle">Ana</text><rect class="vz-box vz-hw" x="576" y="60" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608.5" y="82" text-anchor="middle">50</text><rect class="vz-box vz-hw" x="440" y="97" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="472.5" y="119" text-anchor="middle">1</text><rect class="vz-box vz-hw" x="508" y="97" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540.5" y="119" text-anchor="middle">Ana</text><rect class="vz-box vz-hw" x="576" y="97" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608.5" y="119" text-anchor="middle">20</text><rect class="vz-box vz-hw" x="440" y="134" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="472.5" y="156" text-anchor="middle">2</text><rect class="vz-box vz-hw" x="508" y="134" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540.5" y="156" text-anchor="middle">Ben</text><rect class="vz-box vz-hw" x="576" y="134" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608.5" y="156" text-anchor="middle">70</text><rect class="vz-box vz-kernel" x="440" y="171" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="472.5" y="193" text-anchor="middle">3</text><rect class="vz-box vz-kernel" x="508" y="171" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540.5" y="193" text-anchor="middle">Cy</text><rect class="vz-box vz-kernel" x="576" y="171" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608.5" y="193" text-anchor="middle">NaN</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="540" y="40" text-anchor="middle">left: every customer</text></g>
<g data-only="3"><rect class="vz-box vz-hw" x="440" y="60" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="472.5" y="82" text-anchor="middle">1</text><rect class="vz-box vz-hw" x="508" y="60" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540.5" y="82" text-anchor="middle">Ana</text><rect class="vz-box vz-hw" x="576" y="60" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608.5" y="82" text-anchor="middle">50</text><rect class="vz-box vz-hw" x="440" y="97" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="472.5" y="119" text-anchor="middle">1</text><rect class="vz-box vz-hw" x="508" y="97" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540.5" y="119" text-anchor="middle">Ana</text><rect class="vz-box vz-hw" x="576" y="97" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608.5" y="119" text-anchor="middle">20</text><rect class="vz-box vz-hw" x="440" y="134" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="472.5" y="156" text-anchor="middle">2</text><rect class="vz-box vz-hw" x="508" y="134" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540.5" y="156" text-anchor="middle">Ben</text><rect class="vz-box vz-hw" x="576" y="134" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608.5" y="156" text-anchor="middle">70</text><rect class="vz-box vz-kernel" x="440" y="171" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="472.5" y="193" text-anchor="middle">3</text><rect class="vz-box vz-kernel" x="508" y="171" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540.5" y="193" text-anchor="middle">Cy</text><rect class="vz-box vz-kernel" x="576" y="171" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608.5" y="193" text-anchor="middle">NaN</text><rect class="vz-box vz-kernel" x="440" y="208" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="472.5" y="230" text-anchor="middle">4</text><rect class="vz-box vz-kernel" x="508" y="208" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540.5" y="230" text-anchor="middle">NaN</text><rect class="vz-box vz-kernel" x="576" y="208" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608.5" y="230" text-anchor="middle">30</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="540" y="40" text-anchor="middle">outer: everything</text></g>
<g data-only="4"><rect class="vz-box vz-kernel" x="440" y="60" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="472.5" y="82" text-anchor="middle">1</text><rect class="vz-box vz-kernel" x="508" y="60" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540.5" y="82" text-anchor="middle">Ana</text><rect class="vz-box vz-kernel" x="576" y="60" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608.5" y="82" text-anchor="middle">50</text><rect class="vz-box vz-kernel" x="440" y="97" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="472.5" y="119" text-anchor="middle">1</text><rect class="vz-box vz-kernel" x="508" y="97" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540.5" y="119" text-anchor="middle">Ana</text><rect class="vz-box vz-kernel" x="576" y="97" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608.5" y="119" text-anchor="middle">20</text><rect class="vz-box vz-hw" x="440" y="134" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="472.5" y="156" text-anchor="middle">2</text><rect class="vz-box vz-hw" x="508" y="134" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="540.5" y="156" text-anchor="middle">Ben</text><rect class="vz-box vz-hw" x="576" y="134" width="65" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="608.5" y="156" text-anchor="middle">70</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="540" y="40" text-anchor="middle">Ana appears twice</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="220" y="230" text-anchor="middle">2 orders = 2 rows</text></g>
</svg>
<ol class="mld-captions">
<li><b>inner</b>: اللي موجود في الاتنين. Cy راح (مفيش orders)، والـ order بتاع 4 راح.</li>
<li><b>left</b>: كل العملاء. Cy موجود بـ NaN.</li>
<li><b>outer</b>: الكل.</li>
<li>لاحظ: Ana ليها 2 orders ← صفين. ده طبيعي، بس لو جمعت عمود من جدول العملاء بعدها هيتحسب <b>مرتين</b>.</li>
</ol>
</div>

```python
import pandas as pd

customers = pd.DataFrame({"cust_id": [1, 2, 3], "name": ["Ana", "Ben", "Cy"]})
orders = pd.DataFrame({"order_id": [10, 11, 12, 13], "cust_id": [1, 1, 2, 4], "total": [50, 20, 70, 30]})

inner = customers.merge(orders, on="cust_id", how="inner")
inner["name"].tolist()                       # -> ['Ana', 'Ana', 'Ben']

left = customers.merge(orders, on="cust_id", how="left")
left["order_id"].tolist()                    # -> [10.0, 11.0, 12.0, nan]   Cy has no orders

right = customers.merge(orders, on="cust_id", how="right")
right["name"].isna().tolist()                # -> [False, False, False, True]   customer 4 unknown

outer = customers.merge(orders, on="cust_id", how="outer", indicator=True)
outer["_merge"].astype(str).tolist()         # -> ['both', 'both', 'both', 'left_only', 'right_only']

len(customers.merge(orders, how="cross"))    # -> 12   every combination
```

| `how` | Keeps | SQL |
|---|---|---|
| `inner` (default) | Keys in both | `INNER JOIN` |
| `left` | All left rows | `LEFT JOIN` |
| `right` | All right rows | `RIGHT JOIN` |
| `outer` | All keys from both | `FULL OUTER JOIN` |
| `cross` | Cartesian product | `CROSS JOIN` |

### حماية

```python
import pandas as pd

a = pd.DataFrame({"key": [1, 2], "value": ["a1", "a2"]})
b = pd.DataFrame({"id": [1, 2], "value": ["b1", "b2"]})

m = a.merge(b, left_on="key", right_on="id", suffixes=("_a", "_b"))
m.columns.tolist()          # -> ['key', 'value_a', 'id', 'value_b']

dup = pd.DataFrame({"id": [1, 1], "v": [0, 0]})
try:
    a.merge(dup, left_on="key", right_on="id", validate="one_to_one")
except pd.errors.MergeError as e:
    print("caught:", type(e).__name__)      # validate catches unexpected duplicate keys
```

- `validate="one_to_one"` / `"many_to_one"`: error لو المفتاح اتكرر.
- `indicator=True`: كل صف جه منين.
- **اطبع عدد الصفوف قبل وبعد.** دايماً.

<div class="mld-quiz" data-answer="1">
<p class="q">orders فيها 1000 صف. بعد left merge مع customers بقوا 1040. السبب؟</p>
<button>طبيعي في left</button>
<button>customers فيها <code>cust_id</code> مكرر</button>
<button>فيه NaN</button>
<p class="why">كل order لقى أكتر من عميل. <code>drop_duplicates("cust_id")</code> أو <code>validate="many_to_one"</code>.</p>
</div>

### `join` و `merge_asof`

```python
import pandas as pd

prices = pd.DataFrame({"price": [10.0, 20.0]}, index=["a", "b"])
stock = pd.DataFrame({"qty": [5, 7]}, index=["a", "c"])
prices.join(stock, how="left")["qty"].tolist()          # -> [5.0, nan]

trades = pd.DataFrame({"time": pd.to_datetime(["2026-01-05 10:00:03", "2026-01-05 10:00:07"]), "qty": [100, 50]})
quotes = pd.DataFrame({"time": pd.to_datetime(["2026-01-05 10:00:00", "2026-01-05 10:00:05"]), "bid": [99.5, 99.7]})
pd.merge_asof(trades, quotes, on="time")["bid"].tolist()   # -> [99.5, 99.7]   last quote at or before each trade
```

`merge_asof`: لكل صفقة هات **آخر سعر قبلها**. مفيد جداً في الـ logs والأسعار.

## 3. عريض ولا طويل؟

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 260" role="img" aria-label="melt and pivot">
<marker id="m082" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><text class="vz-sub" x="130" y="40" text-anchor="middle">wide</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="30" y="55" width="66" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="63" y="77" text-anchor="middle">store</text><rect class="vz-box vz-app" x="99" y="55" width="66" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="132" y="77" text-anchor="middle">jan</text><rect class="vz-box vz-app" x="168" y="55" width="66" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="201" y="77" text-anchor="middle">feb</text><rect class="vz-box vz-app" x="30" y="92" width="66" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="63" y="114" text-anchor="middle">A</text><rect class="vz-box vz-app" x="99" y="92" width="66" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="132" y="114" text-anchor="middle">100</text><rect class="vz-box vz-app" x="168" y="92" width="66" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="201" y="114" text-anchor="middle">120</text><rect class="vz-box vz-app" x="30" y="129" width="66" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="63" y="151" text-anchor="middle">B</text><rect class="vz-box vz-app" x="99" y="129" width="66" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="132" y="151" text-anchor="middle">80</text><rect class="vz-box vz-app" x="168" y="129" width="66" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="201" y="151" text-anchor="middle">90</text></g>
<g data-step="2" class="keep"><text class="vz-sub" x="540" y="30" text-anchor="middle">long</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="430" y="45" width="72" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="466" y="67" text-anchor="middle">store</text><rect class="vz-box vz-shell" x="505" y="45" width="72" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="541" y="67" text-anchor="middle">month</text><rect class="vz-box vz-shell" x="580" y="45" width="72" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="616" y="67" text-anchor="middle">sales</text><rect class="vz-box vz-shell" x="430" y="82" width="72" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="466" y="104" text-anchor="middle">A</text><rect class="vz-box vz-shell" x="505" y="82" width="72" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="541" y="104" text-anchor="middle">jan</text><rect class="vz-box vz-shell" x="580" y="82" width="72" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="616" y="104" text-anchor="middle">100</text><rect class="vz-box vz-shell" x="430" y="119" width="72" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="466" y="141" text-anchor="middle">B</text><rect class="vz-box vz-shell" x="505" y="119" width="72" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="541" y="141" text-anchor="middle">jan</text><rect class="vz-box vz-shell" x="580" y="119" width="72" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="616" y="141" text-anchor="middle">80</text><rect class="vz-box vz-shell" x="430" y="156" width="72" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="466" y="178" text-anchor="middle">A</text><rect class="vz-box vz-shell" x="505" y="156" width="72" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="541" y="178" text-anchor="middle">feb</text><rect class="vz-box vz-shell" x="580" y="156" width="72" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="616" y="178" text-anchor="middle">120</text><rect class="vz-box vz-shell" x="430" y="193" width="72" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="466" y="215" text-anchor="middle">B</text><rect class="vz-box vz-shell" x="505" y="193" width="72" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="541" y="215" text-anchor="middle">feb</text><rect class="vz-box vz-shell" x="580" y="193" width="72" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="616" y="215" text-anchor="middle">90</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="245,90 425,90" marker-end="url(#m082)"/></g>
<g data-step="2" class="keep"><text class="vz-label vz-mono" x="335" y="80" text-anchor="middle">melt</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="425,150 245,150" marker-end="url(#m082)"/></g>
<g data-step="3" class="keep"><text class="vz-label vz-mono" x="335" y="172" text-anchor="middle">pivot</text></g>
</svg>
<ol class="mld-captions">
<li><b>عريض</b>: عمود لكل شهر. حلو للعين.</li>
<li><b>طويل</b>: صف لكل رقم. حلو للـ groupby والرسم.</li>
<li>وترجع بـ pivot.</li>
</ol>
</div>

```python
import pandas as pd

wide = pd.DataFrame({"store": ["A", "B"], "jan": [100, 80], "feb": [120, 90]})

long = wide.melt(id_vars="store", var_name="month", value_name="sales")
long.values.tolist()
# -> [['A', 'jan', 100], ['B', 'jan', 80], ['A', 'feb', 120], ['B', 'feb', 90]]

back = long.pivot(index="store", columns="month", values="sales")
back.loc["A"].to_dict()          # -> {'feb': 120, 'jan': 100}
```

`pivot` بتقع لو فيه تكرار ← `pivot_table`.

### `stack` / `unstack`

```python
import pandas as pd

df = pd.DataFrame({"jan": [1, 2], "feb": [3, 4]}, index=["A", "B"])

stacked = df.stack()                     # columns -> inner index level (Series)
stacked.index.tolist()                   # -> [('A', 'jan'), ('A', 'feb'), ('B', 'jan'), ('B', 'feb')]
stacked.unstack().equals(df)             # -> True
df.T.loc["feb"].tolist()                 # -> [3, 4]   transpose
```

### `explode` و dummies

```python
import pandas as pd

posts = pd.DataFrame({"id": [1, 2], "tags": [["ml", "ops"], ["ml"]]})
posts.explode("tags")["tags"].tolist()               # -> ['ml', 'ops', 'ml']   one row per list item

colors = pd.Series(["red", "blue", "red"])
pd.get_dummies(colors, dtype=int).values.tolist()    # -> [[0, 1], [1, 0], [0, 1]]   columns: blue, red
pd.from_dummies(pd.get_dummies(colors)).iloc[:, 0].tolist()   # -> ['red', 'blue', 'red']
```

## 4. إيه اللي اتغير؟

```python
import pandas as pd

old = pd.DataFrame({"price": [10, 20, 30]})
new = pd.DataFrame({"price": [10, 25, 30]})
old.equals(new)                          # -> False
old.compare(new).index.tolist()          # -> [1]   only differing rows
```

<div class="mld-quiz" data-answer="0">
<p class="q">عمود لكل سنة: 2020, 2021, 2022… وعايز ترسم خط عبر السنين.</p>
<button><code>melt</code> الأول</button>
<button><code>pivot</code></button>
<button><code>concat</code></button>
<p class="why">السنة لازم تبقى **قيمة** في عمود، مش اسم عمود.</p>
</div>

## Exercises

??? question "1. العملاء اللي عمرهم ما طلبوا."
    `m = customers.merge(orders, on="cust_id", how="left", indicator=True)` وبعدين `m[m["_merge"] == "left_only"]`. أو أسرع: `customers[~customers["cust_id"].isin(orders["cust_id"])]`.

??? question "2. إجمالي كل عميل جنب اسمه، من غير ما الصفوف تتكرر."
    جمّع الأول، وبعدين merge:
    ```python
    import pandas as pd
    c = pd.DataFrame({"id": [1, 2], "name": ["Ana", "Ben"]})
    o = pd.DataFrame({"id": [1, 1, 2], "total": [50, 20, 70]})
    t = o.groupby("id", as_index=False)["total"].sum()
    c.merge(t, on="id", how="left", validate="one_to_one")["total"].tolist()   # -> [70, 70]
    ```

## Quick recap

- [x] concat مرة واحدة.
- [x] merge مع `how` و `validate` و `indicator`.
- [x] عدّ الصفوف.
- [x] melt / pivot / explode.

## Resources

- [Merge, join, concatenate](https://pandas.pydata.org/docs/user_guide/merging.html)

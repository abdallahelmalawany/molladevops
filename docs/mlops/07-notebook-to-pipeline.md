---
tags:
  - MLOps
---

# From Notebook to Pipeline

<span class="exam-tag">Zoomcamp 3.1 – 3.2</span>

!!! abstract "الدرس ده في 30 ثانية"
    - الـ notebook للاستكشاف. الـ production محتاج **script بـ parameters**.
    - كل خطوة = function بـ input و output واضحين.
    - الشهر **argument**، مش مكتوب جوه الكود.
    - الداتا محتاجة version هي كمان: **DVC** أو مسار فيه التاريخ.

## 1. الـ notebook ماله؟

- خلية 7 اتشغلت قبل 3. شغال عندك، وعند غيرك لأ.
- متغير من خلية اتمسحت لسه عايش في الـ memory.
- `git diff` عليه = JSON مش مقروء.
- مفيش حد يقدر يشغّله الساعة 3 الفجر.

<div class="mld-stepper" data-interval="2800">
<svg viewBox="0 0 720 230" role="img" aria-label="A notebook becomes a pipeline">
<marker id="m071" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="30" y="40" width="140" height="130" rx="3"/><text class="vz-label" x="100" y="93" text-anchor="middle">notebook</text><text class="vz-sub" x="100" y="111" text-anchor="middle">40 cells</text><text class="vz-sub" x="100" y="129" text-anchor="middle">any order</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="230" y="75" width="95" height="60" rx="3"/><text class="vz-label" x="277.5" y="110" text-anchor="middle">download</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,105 227,105" marker-end="url(#m071)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="350" y="75" width="95" height="60" rx="3"/><text class="vz-label" x="397.5" y="110" text-anchor="middle">prepare</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="325,105 347,105" marker-end="url(#m071)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-shell" x="470" y="75" width="95" height="60" rx="3"/><text class="vz-label" x="517.5" y="110" text-anchor="middle">train</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="445,105 467,105" marker-end="url(#m071)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="590" y="75" width="100" height="60" rx="3"/><text class="vz-label" x="640" y="110" text-anchor="middle">log</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="565,105 587,105" marker-end="url(#m071)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="460" y="190" text-anchor="middle">one command, one month, same result</text></g>
</svg>
<ol class="mld-captions">
<li>40 خلية والترتيب في دماغك.</li>
<li>قسّمها: تجيب الداتا.</li>
<li>تجهّز الـ features.</li>
<li>تدرّب.</li>
<li>تسجّل. كل واحدة function لوحدها، تعيدها وتختبرها لوحدها.</li>
</ol>
</div>

## 2. الوصفة

1. كل مسؤولية في function.
2. مفيش globals. اللي محتاجه يدخل كـ argument.
3. اللي بيتغير كل مرة (الشهر) = **CLI argument**.
4. النتيجة تتسجل في MLflow، مش `print`.

ده بالظبط `train.py` من [الدرس 04](04-experiment-tracking.md):

```python title="train.py"
    parser = argparse.ArgumentParser()
    parser.add_argument("--train", default="data/green_2026-01.parquet")
    parser.add_argument("--val", default="data/green_2026-02.parquet")
    parser.add_argument("--kind", choices=MODELS, default="ridge")
    parser.add_argument("--param", type=float, default=1.0)
    args = parser.parse_args()

    mlflow.set_tracking_uri("http://127.0.0.1:5000")
    mlflow.set_experiment("taxi-duration")
    run_id, uri, rmse = train(args.train, args.val, args.kind, args.param)
    print(f"run {run_id[:8]}  rmse {rmse:.2f}  {uri}")
```

```bash
python train.py --train data/green_2026-01.parquet --val data/green_2026-02.parquet
python train.py --train data/green_2026-02.parquet --val data/green_2026-03.parquet
```

شهر جديد؟ أمر جديد. مش كود جديد.

<div class="mld-quiz" data-answer="1">
<p class="q">الـ script فيه <code>month = datetime.now().month</code>. إيه المشكلة؟</p>
<button>مفيش</button>
<button>مش هتعرف تعيد تشغيل شهر فات</button>
<button>بطيء</button>
<p class="why">الـ run اللي فشل في مارس هتعيده في أبريل، فيتدرب على شهر غلط. مرّر التاريخ من بره.</p>
</div>

## 3. الداتا كمان ليها version

الـ Git مش معمول لملف 5 GB. **DVC** بيحط في Git ملف صغير فيه hash، والداتا نفسها في S3 أو MinIO:

<div class="mld-term" data-title="data versioning" data-prompt="$">
<pre class="cmd">dvc init</pre>
<pre class="cmd">dvc add data/train.parquet</pre>
<pre class="note">this small file goes to Git instead of the data</pre>
<pre class="cmd">cat data/train.parquet.dvc</pre>
<pre class="out">outs:
- md5: bb14568ef3c4460c68c1c4947c90ed75
  size: 359740
  hash: md5
  path: train.parquet</pre>
<pre class="cmd">dvc push</pre>
<pre class="out">1 file pushed</pre>
<pre class="note">go back to the old data</pre>
<pre class="cmd">git checkout HEAD~1 -- data/train.parquet.dvc</pre>
<pre class="cmd">dvc checkout</pre>
<pre class="out">M       data/train.parquet</pre>
</div>

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 230" role="img" aria-label="DVC keeps the pointer in Git">
<marker id="m072" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="40" y="50" width="180" height="60" rx="3"/><text class="vz-label" x="130" y="76.5" text-anchor="middle">Git commit</text><text class="vz-sub" x="130" y="94.5" text-anchor="middle">train.parquet.dvc</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="290" y="50" width="160" height="60" rx="3"/><text class="vz-label" x="370" y="76.5" text-anchor="middle">hash</text><text class="vz-sub" x="370" y="94.5" text-anchor="middle">bb14568e...</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="220,80 287,80" marker-end="url(#m072)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="520" y="50" width="170" height="60" rx="3"/><text class="vz-label" x="605" y="76.5" text-anchor="middle">S3 / MinIO</text><text class="vz-sub" x="605" y="94.5" text-anchor="middle">the real 5 GB</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="450,80 517,80" marker-end="url(#m072)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="175" text-anchor="middle">one commit = code + the exact data</text></g>
</svg>
<ol class="mld-captions">
<li>في Git: ملف 5 سطور.</li>
<li>فيه بصمة الداتا.</li>
<li>والداتا نفسها في الـ bucket.</li>
<li>رجعت لـ commit قديم؟ <code>dvc checkout</code> بيرجّع داتا اليوم ده.</li>
</ol>
</div>

عندك جداول كبيرة بتتغير كل يوم؟ **Delta Lake** أو **Iceberg** فيهم time travel جاهز. وأبسط حل خالص: ملف لكل شهر، و**مايتعدلش أبداً** (زي ما بنعمل هنا).

<div class="mld-quiz" data-answer="1">
<p class="q">حد "صلّح" ملف يناير في نفس المكان. إيه اللي اتكسر؟</p>
<button>ولا حاجة</button>
<button>مابقاش ينفع تعيد أي model اتدرب عليه</button>
<button>MLflow</button>
<p class="why">MLflow مسجل المسار، والمسار بقى فيه حاجة تانية. اكتب ملف جديد: <code>green_2026-01.v2.parquet</code>.</p>
</div>

## Exercises

??? question "1. الـ script وقع في نص التحميل، وشغّلته تاني فقرا ملف ناقص."
    اكتب في ملف مؤقت، وبعدين `rename` في الآخر. الملف يا كامل يا مش موجود. الخطوة لازم تبقى **idempotent**.

??? question "2. الـ function دي مالها؟ `def train(): df = pd.read_parquet('data.parquet')`"
    الـ input مستخبي. خليها `train(df, params)` علشان تعرف تختبرها بـ 10 صفوف.

## Quick recap

- [x] functions + CLI.
- [x] التاريخ من بره.
- [x] idempotent.
- [x] الداتا: ملفات ثابتة، DVC، أو Iceberg/Delta.

## Resources

- الفيديوهات: [3.1 ML pipelines](https://www.youtube.com/watch?v=uAR4BhVCNbI&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [3.2 Notebook to script](https://www.youtube.com/watch?v=3_Uu0rInxWI&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK)
- [DVC](https://dvc.org/doc) · [Apache Iceberg](https://iceberg.apache.org/) · [The Twelve-Factor App](https://12factor.net/)

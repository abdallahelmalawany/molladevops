---
tags:
  - MLOps
---

# Batch & Streaming

<span class="exam-tag">Zoomcamp 4.4 – 4.5</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Batch** = script: اقرا ← توقّع ← اكتب. ومعاه اسم الـ model.
    - ملف output لكل شهر، تعيده براحتك.
    - **Streaming** = consumer: رسالة غلط واحدة **ماتوقفش** الباقي.
    - نفس الفكرة على Kinesis + Lambda أو **Kafka**.

## 1. Batch

```python title="score.py"
import argparse
from pathlib import Path

import mlflow

from features import TARGET, read_data, to_dicts


def score(month, model_uri):
    df = read_data(f"data/green_{month}.parquet")
    model = mlflow.sklearn.load_model(model_uri)
    df["prediction"] = model.predict(to_dicts(df))
    df["model"] = model_uri
    out = Path("predictions") / f"{month}.parquet"  # one file per month: safe to re-run
    out.parent.mkdir(exist_ok=True)
    df.to_parquet(out, index=False)
    return out, len(df), (df.prediction - df[TARGET]).pow(2).mean() ** 0.5


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("months", nargs="+")
    parser.add_argument("--model", default="models:/taxi-duration@champion")
    args = parser.parse_args()
    for month in args.months:
        out, n, rmse = score(month, args.model)
        print(f"{out}  {n} rows  rmse {rmse:.2f}")
```

<div class="mld-term" data-title="batch scoring" data-prompt="(.venv) $">
<pre class="cmd">export MLFLOW_TRACKING_URI=http://127.0.0.1:5000</pre>
<pre class="cmd">python score.py 2026-02 2026-03 2026-06</pre>
<pre class="out">predictions/2026-02.parquet  19745 rows  rmse 3.38
predictions/2026-03.parquet  19798 rows  rmse 3.39
predictions/2026-06.parquet  19580 rows  rmse 8.13</pre>
</div>

**بص على يونيو.** الـ script شغال، ومفيش error، والغلط زاد من 3.4 لـ **8.1**. دي بداية [الموديول الجاي](13-monitoring-and-drift.md).

3 قواعد:

- **اسم الـ model في الـ output.** علشان تعرف مين قال إيه.
- **ملف لكل فترة، ويتكتب فوقه.** تشغّله مرتين = نفس النتيجة.
- الفترة argument، علشان الـ backfill.

على Kubernetes ده `CronJob` ([الدرس بتاعه](../kubernetes/09-jobs-cronjobs.md)).

<div class="mld-quiz" data-answer="1">
<p class="q">الـ job بيعمل <code>append</code> في جدول. الـ retry اشتغل بعد نص الشغل. النتيجة؟</p>
<button>عادي</button>
<button>صفوف متكررة، وأي مجموع بعدها غلط</button>
<button>error</button>
<p class="why">امسح الـ partition واكتبها من جديد، في transaction واحدة.</p>
</div>

## 2. Streaming

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 290" role="img" aria-label="One bad record must not stop the stream">
<marker id="m111" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="30" y="90" width="120" height="60" rx="3"/><text class="vz-label" x="90" y="125" text-anchor="middle">ride events</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="220" y="90" width="140" height="60" rx="3"/><text class="vz-label" x="290" y="116.5" text-anchor="middle">input stream</text><text class="vz-sub" x="290" y="134.5" text-anchor="middle">Kinesis / Kafka</text></g>
<g data-step="1" class="keep"><polyline class="vz-arrow" points="150,120 217,120" marker-end="url(#m111)"/></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="420" y="90" width="120" height="60" rx="3"/><text class="vz-label" x="480" y="116.5" text-anchor="middle">consumer</text><text class="vz-sub" x="480" y="134.5" text-anchor="middle">+ model</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="360,120 417,120" marker-end="url(#m111)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="590" y="90" width="110" height="60" rx="3"/><text class="vz-label" x="645" y="125" text-anchor="middle">output stream</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="540,120 587,120" marker-end="url(#m111)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="420" y="200" width="120" height="50" rx="3"/><text class="vz-label" x="480" y="221.5" text-anchor="middle">bad records</text><text class="vz-sub" x="480" y="239.5" text-anchor="middle">DLQ</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="480,150 480,197" marker-end="url(#m111)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="200" y="230" text-anchor="middle">the rest keeps flowing</text></g>
</svg>
<ol class="mld-captions">
<li>مشاوير بتوصل.</li>
<li>الـ consumer بياخد مجموعة ويحسب.</li>
<li>ويبعت التوقعات في stream تاني.</li>
<li>رسالة مكسورة؟ على جنب في <b>dead-letter queue</b>، وكمّل.</li>
</ol>
</div>

الكورس بيعملها بـ **Kinesis + Lambda**. الفكرة كلها في class صغير مايعرفش حاجة عن AWS:

```python title="stream.py"
import base64
import json


def decode(record):
    return json.loads(base64.b64decode(record["kinesis"]["data"]))


class Scorer:
    def __init__(self, model, version, publish):
        self.model, self.version, self.publish = model, version, publish

    def handle(self, event, context=None):
        failed = []
        for record in event["Records"]:
            try:
                ride = decode(record)
                minutes = float(self.model.predict([ride["features"]])[0])
                self.publish(
                    {"ride_id": ride["ride_id"], "duration": minutes, "version": self.version}
                )
            except (KeyError, ValueError) as error:
                failed.append({"itemIdentifier": record["kinesis"]["sequenceNumber"]})
                print("bad record", record["kinesis"]["sequenceNumber"], repr(error))
        return {"batchItemFailures": failed}
```

- الداتا في Kinesis بتوصل **base64**.
- `publish` function جاية من بره: في الـ production بتبعت لـ Kinesis أو Kafka، وفي الـ test بتحط في list.
- `batchItemFailures` بيقول لـ Lambda أنهي رسالة وقعت (لازم تفعّل `ReportBatchItemFailures`).

!!! warning "رسالة بتقع للأبد"
    في الـ streams، Lambda بيعيد من عند أول رسالة وقعت. لو هي مكسورة أصلاً، هيفضل يعيد والـ shard واقف. حط **حد للـ retries** و **on-failure destination**.

### نفسها على Kafka

```python
# no-run
for message in consumer:
    try:
        ride = json.loads(message.value)
        minutes = float(model.predict([ride["features"]])[0])
        producer.send("predictions", {"ride_id": ride["ride_id"], "duration": minutes})
    except (KeyError, ValueError):
        producer.send("rides.dlq", message.value)
    consumer.commit()
```

راقب **consumer lag**. لو بيزيد: consumers أكتر (لحد عدد الـ partitions)، أو وقّع على مجموعات بدل واحدة واحدة.

<div class="mld-quiz" data-answer="1">
<p class="q">الـ consumer وقع بعد ما بعت التوقع وقبل الـ commit. لما يقوم؟</p>
<button>الرسالة ضاعت</button>
<button>هيبعت نفس التوقع مرتين</button>
<button>error</button>
<p class="why">**at-least-once**. اللي بعدك لازم يستحمل التكرار: استخدم <code>ride_id</code> كمفتاح.</p>
</div>

## Exercises

??? question "1. الـ batch على 200 مليون صف والـ RAM خلصت."
    اقرا على أجزاء (`pyarrow.parquet.ParquetFile.iter_batches`) واكتب أول بأول. أو Spark / Polars. الـ model أصلاً بيتوقع صف صف.

??? question "2. Kinesis ولا Kafka؟"
    كله AWS وفريق صغير ← Kinesis. عندك Kafka شغال ← Kafka. الـ consumer هو هو.

## Quick recap

- [x] batch: فترة، استبدال، اسم الـ model.
- [x] streaming: at-least-once، DLQ، lag.
- [x] اللوجيك منفصل عن الـ cloud.

## Resources

- الفيديوهات: [4.4 Kinesis and Lambda](https://www.youtube.com/watch?v=TCqr9HNcrsI&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [4.5 Batch scoring](https://www.youtube.com/watch?v=18Lbaaeigek&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK)
- [AWS: Lambda with Kinesis](https://docs.aws.amazon.com/lambda/latest/dg/with-kinesis.html) · [Kafka docs](https://kafka.apache.org/documentation/)

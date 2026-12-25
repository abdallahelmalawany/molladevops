---
tags:
  - MLOps
---

# MLflow for a Team, on Kubernetes

<span class="exam-tag">Zoomcamp 2.6 – 2.7</span>

!!! abstract "الدرس ده في 30 ثانية"
    - لوحدك؟ SQLite وفولدر كفاية. فريق؟ **server واحد** + **PostgreSQL** + **S3 أو MinIO**.
    - الـ server نفسه **stateless**. الـ state كله في الـ database والـ bucket.
    - MLflow الجديد بيرفض أي hostname مايعرفوش: **`--allowed-hosts`**.
    - من غير login افتراضياً. ماتحطوش على النت مكشوف.

## 1. ثلاث أشكال

| | مين | Backend | Artifacts |
|---|---|---|---|
| 1 | واحد بيتعلم | SQLite | فولدر |
| 2 | واحد وكذا model | SQLite + registry | فولدر |
| 3 | **فريق** | PostgreSQL | S3 / MinIO |

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 270" role="img" aria-label="A shared MLflow server">
<marker id="m061" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="30" y="60" width="150" height="50" rx="3"/><text class="vz-label" x="105" y="90" text-anchor="middle">data scientist</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="30" y="150" width="150" height="50" rx="3"/><text class="vz-label" x="105" y="180" text-anchor="middle">training job</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="270" y="100" width="170" height="70" rx="3"/><text class="vz-label" x="355" y="131.5" text-anchor="middle">MLflow server</text><text class="vz-sub" x="355" y="149.5" text-anchor="middle">stateless pods</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="180,85 267,122" marker-end="url(#m061)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="180,175 267,148" marker-end="url(#m061)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="530" y="50" width="160" height="60" rx="3"/><text class="vz-label" x="610" y="76.5" text-anchor="middle">PostgreSQL</text><text class="vz-sub" x="610" y="94.5" text-anchor="middle">runs, registry</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="440,122 527,82" marker-end="url(#m061)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="530" y="160" width="160" height="60" rx="3"/><text class="vz-label" x="610" y="186.5" text-anchor="middle">MinIO / S3</text><text class="vz-sub" x="610" y="204.5" text-anchor="middle">model files</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="440,148 527,188" marker-end="url(#m061)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="355" y="235" text-anchor="middle">clients never need the bucket keys</text></g>
</svg>
<ol class="mld-captions">
<li>الناس والـ jobs.</li>
<li>كلهم بيكلموا server واحد.</li>
<li>الأرقام والأسماء في Postgres. اعملها <b>backup</b>.</li>
<li>الملفات في الـ bucket. والـ server هو اللي بيكلمه (proxied artifacts)، فمحدش غيره شايل الـ credentials.</li>
</ol>
</div>

الكورس الأصلي بيعملها على EC2 و RDS و S3. لو عندك cluster و MinIO، نفس الفكرة:

## 2. على Kubernetes

الـ image الرسمية ممكن ماتبقاش فيها drivers بتاعة Postgres و S3، فاعمل واحدة:

```dockerfile
FROM python:3.13-slim
RUN pip install --no-cache-dir mlflow==3.19.0 psycopg2-binary boto3
RUN useradd --uid 10001 mlflow
USER 10001
```

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mlflow
  namespace: mlops
spec:
  replicas: 2
  selector:
    matchLabels: {app: mlflow}
  template:
    metadata:
      labels: {app: mlflow}
    spec:
      containers:
        - name: mlflow
          image: registry.example.com/mlflow:3.19.0
          command: ["mlflow", "server"]
          args:
            - --host=0.0.0.0
            - --port=5000
            - --backend-store-uri=$(DB_URI)
            - --artifacts-destination=s3://mlflow
            - --allowed-hosts=mlflow.example.com,mlflow.mlops.svc:5000
          env:
            - name: DB_URI
              valueFrom:
                secretKeyRef: {name: mlflow, key: db-uri}
            - name: MLFLOW_S3_ENDPOINT_URL
              value: http://minio.minio.svc:9000
          envFrom:
            - secretRef: {name: mlflow-s3}      # AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY
          ports:
            - containerPort: 5000
          readinessProbe:
            httpGet: {path: /health, port: 5000}
          resources:
            requests: {cpu: 250m, memory: 1Gi}
            limits: {memory: 2Gi}
---
apiVersion: v1
kind: Service
metadata:
  name: mlflow
  namespace: mlops
spec:
  selector: {app: mlflow}
  ports:
    - port: 5000
```

والـ client:

```bash
export MLFLOW_TRACKING_URI=http://mlflow.mlops.svc:5000
python train.py
```

!!! danger "`Invalid Host header`"
    أول ما تحطه ورا Ingress ممكن تشوف: `Invalid Host header - possible DNS rebinding attack detected`. ده مش الـ Ingress، ده حماية MLflow نفسه. زوّد الاسم في `--allowed-hosts`. وخد بالك: `/health` بيرد OK عادي، فالـ pod هيبان Ready والـ UI مش شغال (جربناها).

<div class="mld-quiz" data-answer="1">
<p class="q">الـ pod بتاع MLflow اتمسح. ضاع إيه؟</p>
<button>كل التجارب</button>
<button>ولا حاجة</button>
<button>الـ models بس</button>
<p class="why">الـ state في Postgres و MinIO. وده برضه معناه إن الـ **backup** بتاع الاتنين دول هو اللي مهم.</p>
</div>

## 3. الأمان

- الافتراضي: أي حد يوصله يقدر يمسح كل حاجة. حط **OAuth2 proxy** قدامه، أو `--app-name basic-auth`.
- NetworkPolicy: مين يكلمه.
- **model من مصدر غريب = كود غريب**. الـ pickle بيشغّل كود وهو بيتفتح.

## 4. وغير MLflow؟

| الأداة | تختارها لما |
|---|---|
| **MLflow** | open source، وعندك infra تشغّله عليها |
| **Weights & Biases** | عايز UI قوي و SaaS، وفيه ميزانية |
| **Comet** | SaaS زيها، قارن الأسعار |
| **SageMaker / Vertex / Azure ML** | إنت كلك على cloud واحد |

<div class="mld-quiz" data-answer="0">
<p class="q">شغلك on-prem والداتا ممنوع تخرج. تختار؟</p>
<button>MLflow على الـ cluster</button>
<button>SaaS</button>
<button>Excel</button>
<p class="why"></p>
</div>

## Exercises

??? question "1. حوّل من SQLite لـ Postgres من غير ما تخسر التجارب."
    الأسهل: ابدأ جديد، وسيب القديم شغال للقراية. لو لازم: export و import للـ runs. ابدأ بـ Postgres من أول ما بقيتوا اتنين.

??? question "2. الـ bucket وصل 2 TB."
    ماتسجلش model لكل trial، بس الأحسن. وامسح الـ runs القديمة وبعدها `mlflow gc` (المسح في الـ UI بيعلّم بس).

## Quick recap

- [x] server + Postgres + S3/MinIO.
- [x] stateless pods، و backup للـ state.
- [x] `--allowed-hosts`.
- [x] auth قدامه.

*(الـ manifests هنا متراجعة على schema بتاعة Kubernetes 1.37، بس ماتشغلتش على cluster.)*

## Resources

- الفيديوهات: [2.6 MLflow in practice](https://www.youtube.com/watch?v=1ykg4YmbFVA&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [2.7 Alternatives](https://www.youtube.com/watch?v=Lugy1JPsBRY&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK)
- [MLflow: Self-hosting](https://mlflow.org/docs/latest/self-hosting/) · [MLflow on AWS (Zoomcamp)](https://github.com/DataTalksClub/mlops-zoomcamp/blob/main/02-experiment-tracking/docs/mlflow_on_aws.md)

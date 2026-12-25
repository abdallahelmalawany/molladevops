---
tags:
  - MLOps
---

# Serving on Kubernetes

<span class="exam-tag">Extra: not in the Zoomcamp</span>

!!! abstract "الدرس ده في 30 ثانية"
    - model واحد؟ **Deployment** عادي كفاية جداً.
    - models كتير وفرق كتير؟ **KServe**: تديله مكان الـ model، وهو يعمل الباقي.
    - model جديد ← **shadow** أو **canary** الأول. مش 100% مرة واحدة.
    - الـ Git هو اللي بيقول أنهي version شغالة.

الـ playlist بتقف عند Docker و Lambda. لو شغلك Kubernetes، ده الجزء اللي ناقص.

## 1. Deployment عادي

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: taxi-duration
  namespace: mlops
spec:
  replicas: 3
  selector:
    matchLabels: {app: taxi-duration}
  template:
    metadata:
      labels: {app: taxi-duration}
    spec:
      containers:
        - name: api
          image: registry.example.com/taxi-duration:1.4.0
          env:
            - name: MODEL_URI
              value: models:/taxi-duration/7          # a number, not an alias
            - name: MLFLOW_TRACKING_URI
              value: http://mlflow.mlops.svc:5000
            - name: OMP_NUM_THREADS
              value: "1"
          ports:
            - {name: http, containerPort: 9696}
          startupProbe:                               # loading a model takes time
            httpGet: {path: /health, port: http}
            periodSeconds: 5
            failureThreshold: 30
          readinessProbe:
            httpGet: {path: /health, port: http}
          resources:
            requests: {cpu: 500m, memory: 1Gi}
            limits: {memory: 1Gi}
          securityContext:
            runAsNonRoot: true
            allowPrivilegeEscalation: false
```

نشر model جديد = PR بيغيّر `7` لـ `8`. وArgo CD يكمّل. والـ rollback = `git revert`.

<div class="mld-quiz" data-answer="1">
<p class="q">الـ pod بيتعمله restart كل دقيقة وهو بيحمّل model حجمه 4 GB.</p>
<button>زوّد الـ replicas</button>
<button><code>startupProbe</code>، والـ memory limit</button>
<button>شيل الـ probes</button>
<p class="why"><code>kubectl describe pod</code>: لو <code>OOMKilled</code> يبقى memory. لو liveness بتقتله قبل ما يخلص تحميل، <code>startupProbe</code> بيديله وقته.</p>
</div>

## 2. KServe

```yaml
apiVersion: serving.kserve.io/v1beta1
kind: InferenceService
metadata:
  name: taxi-duration
  namespace: mlops
spec:
  predictor:
    serviceAccountName: models-reader        # has the MinIO secret
    canaryTrafficPercent: 10
    model:
      modelFormat:
        name: mlflow
      protocolVersion: v2
      storageUri: s3://mlflow/1/models/m-e26885c6/artifacts
```

من غير Dockerfile ولا كود. بينزّل الـ model ويفتح API على `/v2/models/taxi-duration/infer`.

الـ credentials بتاعة MinIO في Secret عليه annotations:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: minio-models
  namespace: mlops
  annotations:
    serving.kserve.io/s3-endpoint: minio.minio.svc:9000
    serving.kserve.io/s3-usehttps: "0"
type: Opaque
stringData:
  AWS_ACCESS_KEY_ID: CHANGE_ME
  AWS_SECRET_ACCESS_KEY: CHANGE_ME
```

| Mode | تحته إيه | تختاره لما |
|---|---|---|
| **Knative** | Knative + revisions | scale to zero، و `canaryTrafficPercent` |
| **Standard** | Deployment + HPA + Gateway API | الشغل العادي، وحاجات أقل تتصان |

(الـ Standard ليها طريقة canary تانية، راجع الـ docs. ولحد 0.21 مفيهاش scale from zero للـ HTTP.)

!!! warning "جرّب الـ model نفسه قبل ما تعتمد"
    الـ runtime بتاع KServe فيه versions معينة من MLflow و scikit-learn. MLflow الجديد بيحفظ sklearn بـ **skops**، فاتأكد إن الـ runtime بيفتحه. لو لأ: `serialization_format="cloudpickle"` وقت الحفظ، أو الـ FastAPI بتاعك.

<div class="mld-quiz" data-answer="1">
<p class="q">عندكم 40 model من 6 فرق، وكل فريق كاتب Dockerfile بطريقته.</p>
<button>كمّلوا كده</button>
<button>KServe</button>
<button>VM لكل model</button>
<p class="why">قيمته الحقيقية هنا: شكل واحد و autoscaling و canary و metrics للكل.</p>
</div>

## 3. تنزّل model جديد من غير خوف

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 300" role="img" aria-label="Shadow, canary, then full rollout">
<marker id="m121" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-only="1"><rect class="vz-box vz-hw" x="30" y="110" width="120" height="60" rx="3"/><text class="vz-label" x="90" y="145" text-anchor="middle">users</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="300" y="60" width="170" height="60" rx="3"/><text class="vz-label" x="385" y="86.5" text-anchor="middle">v7</text><text class="vz-sub" x="385" y="104.5" text-anchor="middle">answers</text></g>
<g data-only="1"><rect class="vz-box vz-kernel" x="300" y="170" width="170" height="60" rx="3"/><text class="vz-label" x="385" y="196.5" text-anchor="middle">v8</text><text class="vz-sub" x="385" y="214.5" text-anchor="middle">nobody sees it</text></g>
<g data-only="1"><polyline class="vz-arrow" points="150,130 297,92" marker-end="url(#m121)"/></g>
<g data-only="1"><polyline class="vz-arrow-accent vz-dash" points="150,150 297,198" marker-end="url(#m121)"/></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="580" y="150" text-anchor="middle">shadow: compare quietly</text></g>
<g data-only="2"><rect class="vz-box vz-hw" x="30" y="110" width="120" height="60" rx="3"/><text class="vz-label" x="90" y="145" text-anchor="middle">users</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="300" y="60" width="170" height="60" rx="3"/><text class="vz-label" x="385" y="86.5" text-anchor="middle">v7</text><text class="vz-sub" x="385" y="104.5" text-anchor="middle">90%</text></g>
<g data-only="2"><rect class="vz-box vz-kernel" x="300" y="170" width="170" height="60" rx="3"/><text class="vz-label" x="385" y="196.5" text-anchor="middle">v8</text><text class="vz-sub" x="385" y="214.5" text-anchor="middle">10%</text></g>
<g data-only="2"><polyline class="vz-arrow" points="150,130 297,92" marker-end="url(#m121)"/></g>
<g data-only="2"><polyline class="vz-arrow" points="150,150 297,198" marker-end="url(#m121)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="580" y="150" text-anchor="middle">canary: a few real users</text></g>
<g data-only="3"><rect class="vz-box vz-hw" x="30" y="110" width="120" height="60" rx="3"/><text class="vz-label" x="90" y="145" text-anchor="middle">users</text></g>
<g data-only="3"><rect class="vz-box vz-hw" x="300" y="60" width="170" height="60" rx="3"/><text class="vz-label" x="385" y="86.5" text-anchor="middle">v7</text><text class="vz-sub" x="385" y="104.5" text-anchor="middle">ready for rollback</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="300" y="170" width="170" height="60" rx="3"/><text class="vz-label" x="385" y="196.5" text-anchor="middle">v8</text><text class="vz-sub" x="385" y="214.5" text-anchor="middle">100%</text></g>
<g data-only="3"><polyline class="vz-arrow" points="150,150 297,198" marker-end="url(#m121)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="580" y="150" text-anchor="middle">full rollout</text></g>
</svg>
<ol class="mld-captions">
<li><b>Shadow</b>: v8 بياخد نسخة من نفس الطلبات، وردّه بيتسجل بس. صفر مخاطرة.</li>
<li><b>Canary</b>: 10% من الناس. راقب الـ errors والـ latency <b>وتوزيع التوقعات</b>.</li>
<li>تمام؟ 100%، والقديم جاهز.</li>
</ol>
</div>

| | بيجاوب على | العيب |
|---|---|---|
| **Shadow** | بيقع؟ بطيء؟ بيختلف قد إيه؟ | مش هتعرف تأثيره على الناس، وبيضاعف الحمل |
| **Canary** | فيه حاجة اتكسرت؟ | الـ 10% بيتأذوا لو وحش |
| **A/B test** | أنهي **أحسن للـ business**؟ | محتاج وقت وعدد كبير |

<div class="mld-quiz" data-answer="1">
<p class="q">الـ canary: الـ errors صفر والـ latency نفسها. تكمّل 100%؟</p>
<button>أيوه</button>
<button>بص على توزيع التوقعات الأول</button>
<button>ارجع</button>
<p class="why">model بيقول "5 دقايق" لكل الناس هينجح في كل الـ infra metrics.</p>
</div>

## Exercises

??? question "1. LLM محتاج GPU. نفس الكلام؟"
    الفكرة أيوه، والأدوات لأ: vLLM، وGPU scheduling، و metrics زي tokens/s. شوف [AI & GPU on Kubernetes](../kubernetes/19-ai-gpu.md).

??? question "2. اكتب alert يوقف الـ canary."
    قارن الاتنين: لو `avg(predicted_minutes)` بتاع v8 مختلف عن v7 بأكتر من 20% لمدة 15 دقيقة ← وقّف. (الـ PromQL في الدرس 14.)

## Quick recap

- [x] Deployment الأول، KServe لما تكتر.
- [x] version برقم في Git.
- [x] startupProbe و memory.
- [x] shadow ← canary ← 100%.

*(الـ Deployment والـ Secret متراجعين على schema بتاعة 1.37، والـ InferenceService مكتوب من docs بتاعة KServe 0.21. ماتشغلوش على cluster.)*

## Resources

- [KServe: MLflow models](https://kserve.github.io/website/docs/model-serving/predictive-inference/frameworks/mlflow) · [Canary rollout](https://kserve.github.io/website/docs/model-serving/predictive-inference/rollout-strategies/canary-example) · [S3 credentials](https://kserve.github.io/website/docs/model-serving/storage/providers/s3)
- [Argo Rollouts](https://argo-rollouts.readthedocs.io/) (canary للـ Deployment العادي) · [GitOps في كورس Kubernetes](../kubernetes/18-production-gitops.md)

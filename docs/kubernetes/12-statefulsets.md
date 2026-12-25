---
tags:
  - Kubernetes
  - CKA
---

# StatefulSets

<span class="exam-tag">CKA</span>

!!! abstract "الدرس ده في 30 ثانية"
    - Deployment: الـ Pods أرقام عشوائية وأي واحد زي التاني.
    - **StatefulSet**: كل Pod ليه **اسم ثابت** (`db-0`) و **disk بتاعه** بيرجعله.
    - محتاج **headless Service**.
    - مسحت الـ StatefulSet؟ الـ **PVCs بتفضل**.

## 1. الفرق

الـ Pods في Deployment زي **عربيات أوبر**: أي واحدة تمشي. في StatefulSet زي **موظفين**: أحمد ليه مكتب وملفات باسمه، ولو غاب وجه تاني يوم بيرجع لنفس المكتب.

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 300" role="img" aria-label="Stable identity and storage">
<marker id="m121" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><text class="vz-label" x="30" y="30" text-anchor="start">StatefulSet db</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="40" y="50" width="130" height="56" rx="3"/><text class="vz-label" x="105" y="74.5" text-anchor="middle">db-0</text><text class="vz-sub" x="105" y="92.5" text-anchor="middle">primary</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="40" y="190" width="130" height="50" rx="3"/><text class="vz-label" x="105" y="220" text-anchor="middle">data-db-0</text></g>
<g data-step="1" class="keep"><polyline class="vz-arrow" points="105,106 105,187" marker-end="url(#m121)"/></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="220" y="50" width="130" height="56" rx="3"/><text class="vz-label" x="285" y="74.5" text-anchor="middle">db-1</text><text class="vz-sub" x="285" y="92.5" text-anchor="middle">replica</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="220" y="190" width="130" height="50" rx="3"/><text class="vz-label" x="285" y="220" text-anchor="middle">data-db-1</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="285,106 285,187" marker-end="url(#m121)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="400" y="50" width="130" height="56" rx="3"/><text class="vz-label" x="465" y="74.5" text-anchor="middle">db-2</text><text class="vz-sub" x="465" y="92.5" text-anchor="middle">replica</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="400" y="190" width="130" height="50" rx="3"/><text class="vz-label" x="465" y="220" text-anchor="middle">data-db-2</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="465,106 465,187" marker-end="url(#m121)"/></g>
<g data-only="4"><path d="M271 64L299 92M299 64L271 92" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="620" y="80" text-anchor="middle">db-1 died</text></g>
<g data-only="5"><rect class="vz-box vz-shell" x="220" y="50" width="130" height="56" rx="3"/><text class="vz-label" x="285" y="74.5" text-anchor="middle">db-1</text><text class="vz-sub" x="285" y="92.5" text-anchor="middle">on another node</text></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="620" y="80" text-anchor="middle">same name,</text></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="620" y="100" text-anchor="middle">same disk</text></g>
</svg>
<ol class="mld-captions">
<li>db-0 يقوم <b>الأول</b> ويبقى Ready، ومعاه PVC باسمه.</li>
<li>وبعدين db-1. واحد واحد بالترتيب.</li>
<li>وبعدين db-2.</li>
<li>db-1 وقع.</li>
<li>رجع <b>بنفس الاسم</b> ومسك <b>نفس الـ PVC</b>، حتى لو على node تانية. الـ cluster بتاع الـ DB عارفه.</li>
</ol>
</div>

```yaml
apiVersion: v1
kind: Service
metadata: { name: db-headless }
spec:
  clusterIP: None              # headless
  selector: { app: db }
  ports:
    - { name: pg, port: 5432 }
---
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: db }
spec:
  serviceName: db-headless     # governing headless Service
  replicas: 3
  selector:
    matchLabels: { app: db }
  template:
    metadata:
      labels: { app: db }
    spec:
      containers:
        - name: db
          image: postgres:17
          env:
            - name: POSTGRES_PASSWORD
              valueFrom: { secretKeyRef: { name: pg-secret, key: password } }
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          ports: [{ containerPort: 5432, name: pg }]
          volumeMounts:
            - { name: data, mountPath: /var/lib/postgresql/data }
  volumeClaimTemplates:
    - metadata: { name: data }
      spec:
        accessModes: [ReadWriteOnce]
        storageClassName: gp3
        resources:
          requests: { storage: 20Gi }
```

الـ PVCs اللي بتطلع: `data-db-0`, `data-db-1`, `data-db-2`. **مابتتمسحش** مع scale down أو مسح الـ StatefulSet، إلا لو ظبطت `persistentVolumeClaimRetentionPolicy`.

## 2. Headless Service

`clusterIP: None` ← مفيش load balancing، وكل Pod ليه DNS ثابت:

```text
db-0.db-headless.default.svc.cluster.local
└pod └service    └namespace
```

الكتابة لازم تروح للـ primary (`db-0`). والقراية من أي واحد؟ زوّد Service عادي.

<div class="mld-quiz" data-answer="1">
<p class="q">ليه Service عادي مش كفاية لـ PostgreSQL primary/replica؟</p>
<button>بطيء</button>
<button>بيوزّع عشوائي، والكتابة لازم تروح للـ primary بس</button>
<button>مابيدعمش port 5432</button>
<p class="why">مع headless تقدر تنادي <code>db-0.db-headless</code> بالاسم.</p>
</div>

## 3. الترتيب والتحديث

| Setting | |
|---|---|
| `podManagementPolicy: OrderedReady` (الافتراضي) | يقوموا 0→N واحد واحد، ويتمسحوا N→0 |
| `podManagementPolicy: Parallel` | كلهم مع بعض |
| `updateStrategy: RollingUpdate` | من **الأكبر للأصغر**. و `partition: N` يحدّث اللي رقمه ≥ N بس |
| `updateStrategy: OnDelete` | يتحدث لما إنت تمسحه |

| | Deployment | StatefulSet |
|---|---|---|
| الاسم | عشوائي | `db-0`, `db-1` |
| Storage | مشترك أو مفيش | PVC لكل Pod |
| الترتيب | أي ترتيب | بالدور |
| DNS | للـ Service | لكل Pod |
| لـ | web, API, workers | databases, Kafka, etcd |

!!! tip "database في production؟ Operator"
    StatefulSet بيديك اسم و disk، مش failover ولا backup. استخدم CloudNativePG أو Percona أو Strimzi (Kafka)، أو managed زي RDS.

<div class="mld-quiz" data-answer="0">
<p class="q">StatefulSet من 3، و db-1 مش Ready. db-2 اتعمل؟</p>
<button>لأ، مستني db-1</button>
<button>أيوه، بالتوازي</button>
<button>أيوه، بس من غير PVC</button>
<p class="why"><code>OrderedReady</code>: كل واحد يستنى اللي قبله يبقى Ready.</p>
</div>

## Exercises

??? question "1. عندك 5 replicas وعايز تجرّب الـ image الجديدة على db-4 بس."
    ```bash
    kubectl patch sts db -p '{"spec":{"updateStrategy":{"rollingUpdate":{"partition":4}}}}'
    kubectl set image sts/db db=postgres:17.2
    ```
    تمام؟ نزّل الـ partition لـ 0.

??? question "2. عملت scale من 3 لـ 1 وبعدين رجّعت 3. db-2 داتاه موجودة؟"
    أيوه، الـ PVC فضل مستنيه. (وده ممكن يبقى مشكلة لو الـ DB مش متوقعة داتا قديمة.)

## Quick recap

- [x] اسم ثابت + PVC ثابت + ترتيب.
- [x] `serviceName` ← headless Service.
- [x] الـ PVCs بتعيش بعده.
- [x] `partition` = canary.

## Resources

- [StatefulSets](https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/) · [StatefulSet basics tutorial](https://kubernetes.io/docs/tutorials/stateful-application/basic-stateful-set/)

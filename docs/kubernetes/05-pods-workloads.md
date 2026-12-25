---
tags:
  - Kubernetes
  - CKA
---

# Pods & Workloads

<span class="exam-tag">CKA</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Pod** = container أو أكتر بنفس الـ IP. أصغر حاجة بتشغّلها.
    - ماتعملش Pod لوحده في production. **Deployment ← ReplicaSet ← Pods**.
    - Rolling update = ReplicaSet جديد بيكبر والقديم بيصغر.
    - **liveness** بيعمل restart. **readiness** بيشيله من الـ traffic بس.
    - المسح: preStop ← **SIGTERM** ← 30 ثانية ← **SIGKILL**.

## 1. Pod

زي **شقة**: الـ containers سكان فيها. نفس العنوان (IP)، وبينادوا بعض من جوه (`localhost`)، وممكن يشاركوا دولاب (volume).

الـ Pod **مؤقت ومابيصلّحش نفسه**. دايماً ورا controller: Deployment أو StatefulSet أو DaemonSet أو Job.

| Phase | يعني |
|---|---|
| `Pending` | اتقبل، بس لسه: بيدوّر على node أو بينزّل image |
| `Running` | على node، وفيه container واحد على الأقل شغال |
| `Succeeded` | كلهم خلصوا بـ 0 |
| `Failed` | كلهم وقفوا وفيه واحد فشل |
| `Unknown` | الـ node مش بترد |

وحالة الـ **container** نفسه: `Waiting` (زي `ImagePullBackOff`)، `Running`، `Terminated` (زي `OOMKilled`). و **restartPolicy**: `Always` (الافتراضي) · `OnFailure` · `Never`.

### Init containers و sidecars

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 230" role="img" aria-label="Init containers and native sidecars over time">
<marker id="m051" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><polyline class="vz-arrow" points="30,200 700,200" marker-end="url(#m051)"/></g>
<g><text class="vz-sub" x="690" y="222" text-anchor="end">time</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="40" y="30" width="120" height="44" rx="3"/><text class="vz-label" x="100" y="57" text-anchor="middle">init: wait-for-db</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="175" y="85" width="515" height="44" rx="3"/><text class="vz-label" x="432.5" y="112" text-anchor="middle">sidecar: log-shipper  (restartPolicy: Always)</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="250" y="140" width="380" height="44" rx="3"/><text class="vz-label" x="440" y="167" text-anchor="middle">app</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="440" y="22" text-anchor="middle">stops after the app does</text></g>
</svg>
<ol class="mld-captions">
<li>الـ <b>init container</b> بيشتغل الأول <b>ويخلص</b>. فشل؟ يتعاد. الـ app مابيبدأش قبله.</li>
<li>الـ <b>native sidecar</b> بيبدأ قبل الـ app <b>ويفضل شغال</b> معاه.</li>
<li>بعدهم الـ app.</li>
<li>الـ app خلص؟ الـ sidecar بيقف <b>بعده</b>، فآخر logs بتتبعت.</li>
</ol>
</div>

| Init container | Sidecar |
|---|---|
| يخلص قبل الـ app، وبالترتيب | يعيش مع الـ app |
| migrations، استنى الـ DB، ولّد config | logs، mesh proxy، metrics |
| `initContainers` | `initContainers` + **`restartPolicy: Always`** (GA في 1.33) |

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: app-with-init
spec:
  initContainers:
    - name: wait-for-db
      image: busybox:1.36
      command: ["sh", "-c", "until nc -z db 5432; do sleep 2; done"]
    - name: log-shipper                 # native sidecar
      image: fluent/fluent-bit:3.2
      restartPolicy: Always
      volumeMounts:
        - { name: logs, mountPath: /var/log/app }
  containers:
    - name: app
      image: myapp:1.4
      ports: [{ containerPort: 8080 }]
      volumeMounts:
        - { name: logs, mountPath: /var/log/app }
  volumes:
    - name: logs
      emptyDir: {}
```

### Static Pods

ملف في `/etc/kubernetes/manifests/` والـ **kubelet** بيشغّله بنفسه من غير API server. اللي بتشوفه في kubectl مجرد **mirror**. علشان تمسحه: امسح **الملف**.

<div class="mld-quiz" data-answer="1">
<p class="q">مسحت <code>kube-apiserver-cp-1</code> بـ <code>kubectl delete pod</code>. إيه اللي حصل؟</p>
<button>الـ API server وقف</button>
<button>رجع على طول، لأنه static Pod</button>
<button>محتاج kubeadm تاني</button>
<p class="why">الـ kubelet شايف الملف لسه موجود. اللي اتمسح الـ mirror بس.</p>
</div>

## 2. Labels و namespaces

الـ **labels** هي اللي بتوصّل كل حاجة ببعض: الـ Service بيلاقي الـ Pods بيها، والـ Deployment بيعرف بتوعه بيها. والـ **annotations** معلومات بس، مابتتستخدمش في الاختيار.

```bash
kubectl label pod web tier=frontend env=prod
kubectl get pods -l tier=frontend
kubectl get pods -l 'env in (prod,staging)'
kubectl get pods --show-labels
kubectl delete pods -l tier=cache
```

الـ **namespace** زي فولدر: بيقسّم الأسماء والـ quotas والصلاحيات. **مش عزل شبكة** — أي Pod يقدر يكلم أي Pod في أي namespace إلا لو فيه NetworkPolicy.

```bash
kubectl create namespace staging
kubectl get pods -n staging
kubectl config set-context --current --namespace=staging
kubectl get pods -A
kubectl api-resources --namespaced=false      # list cluster-scoped kinds
kubectl delete namespace staging              # deletes EVERYTHING inside
```

- حاجات **مالهاش** namespace: Nodes و PVs و StorageClasses و ClusterRoles.
- موجودين من الأول: `default`, `kube-system`, `kube-public`, `kube-node-lease`.

## 3. ReplicaSet و Deployment

الـ **ReplicaSet** شغلته يعدّ: لازم N Pods عليهم الـ label ده. الـ **Deployment** فوقه وبيزوّد الـ versions والـ rollouts. **ماتعملش ReplicaSet بإيدك.** (و ReplicationController قديم، انساه.)

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 270" role="img" aria-label="Rolling update">
<marker id="m052" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><text class="vz-label" x="20" y="30" text-anchor="start">Deployment web: replicas 4, maxSurge 1, maxUnavailable 1</text></g>
<g><text class="vz-sub" x="20" y="80" text-anchor="start">ReplicaSet v1</text></g>
<g><text class="vz-sub" x="20" y="190" text-anchor="start">ReplicaSet v2</text></g>
<g data-only="1"><rect class="vz-box vz-shell" x="130" y="55" width="110" height="44" rx="3"/><text class="vz-label" x="185" y="82" text-anchor="middle">v1</text></g>
<g data-only="1"><rect class="vz-box vz-shell" x="260" y="55" width="110" height="44" rx="3"/><text class="vz-label" x="315" y="82" text-anchor="middle">v1</text></g>
<g data-only="1"><rect class="vz-box vz-shell" x="390" y="55" width="110" height="44" rx="3"/><text class="vz-label" x="445" y="82" text-anchor="middle">v1</text></g>
<g data-only="1"><rect class="vz-box vz-shell" x="520" y="55" width="110" height="44" rx="3"/><text class="vz-label" x="575" y="82" text-anchor="middle">v1</text></g>
<g data-only="2"><rect class="vz-box vz-shell" x="130" y="55" width="110" height="44" rx="3"/><text class="vz-label" x="185" y="82" text-anchor="middle">v1</text></g>
<g data-only="2"><rect class="vz-box vz-shell" x="260" y="55" width="110" height="44" rx="3"/><text class="vz-label" x="315" y="82" text-anchor="middle">v1</text></g>
<g data-only="2"><rect class="vz-box vz-shell" x="390" y="55" width="110" height="44" rx="3"/><text class="vz-label" x="445" y="82" text-anchor="middle">v1</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="130" y="165" width="110" height="44" rx="3"/><text class="vz-label" x="185" y="192" text-anchor="middle">v2</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="260" y="165" width="110" height="44" rx="3"/><text class="vz-label" x="315" y="192" text-anchor="middle">v2</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="250" text-anchor="middle">3 old + 2 new starting</text></g>
<g data-only="3"><rect class="vz-box vz-shell" x="130" y="55" width="110" height="44" rx="3"/><text class="vz-label" x="185" y="82" text-anchor="middle">v1</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="130" y="165" width="110" height="44" rx="3"/><text class="vz-label" x="185" y="192" text-anchor="middle">v2</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="260" y="165" width="110" height="44" rx="3"/><text class="vz-label" x="315" y="192" text-anchor="middle">v2</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="390" y="165" width="110" height="44" rx="3"/><text class="vz-label" x="445" y="192" text-anchor="middle">v2</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="520" y="165" width="110" height="44" rx="3"/><text class="vz-label" x="575" y="192" text-anchor="middle">v2</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="250" text-anchor="middle">a new Pod counts only when it is Ready</text></g>
<g data-only="4"><rect class="vz-box vz-app" x="130" y="165" width="110" height="44" rx="3"/><text class="vz-label" x="185" y="192" text-anchor="middle">v2</text></g>
<g data-only="4"><rect class="vz-box vz-app" x="260" y="165" width="110" height="44" rx="3"/><text class="vz-label" x="315" y="192" text-anchor="middle">v2</text></g>
<g data-only="4"><rect class="vz-box vz-app" x="390" y="165" width="110" height="44" rx="3"/><text class="vz-label" x="445" y="192" text-anchor="middle">v2</text></g>
<g data-only="4"><rect class="vz-box vz-app" x="520" y="165" width="110" height="44" rx="3"/><text class="vz-label" x="575" y="192" text-anchor="middle">v2</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="250" text-anchor="middle">v1 ReplicaSet stays with 0 Pods: that is your rollback</text></g>
</svg>
<ol class="mld-captions">
<li>4 نسخ من v1 شغالين.</li>
<li>غيّرت الـ image. اتعمل <b>ReplicaSet جديد</b>. مسموح يقل واحد ويزيد واحد: يعني 3 على الأقل شغالين و 5 بالكتير موجودين.</li>
<li>كل ما v2 يبقى <b>Ready</b>، واحد v1 يمشي. من غير readiness probe، Kubernetes هيفتكر إنه جاهز أول ما يقوم!</li>
<li>خلص. الـ ReplicaSet القديم فاضي بس <b>موجود</b>، علشان <code>rollout undo</code>.</li>
</ol>
</div>

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  revisionHistoryLimit: 10
  selector:
    matchLabels: { app: web }
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 1     # Pods that may be down during update (number or %)
      maxSurge: 1           # extra Pods allowed above replicas
  template:
    metadata:
      labels: { app: web }
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports: [{ containerPort: 80 }]
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
```

```bash
kubectl scale deployment web --replicas=5
kubectl set image deployment/web web=nginx:1.28
kubectl rollout status deployment/web
kubectl rollout history deployment/web
kubectl annotate deployment/web kubernetes.io/change-cause="bump to 1.28"   # shown in history
kubectl rollout undo deployment/web
kubectl rollout undo deployment/web --to-revision=2
kubectl rollout pause|resume deployment/web
kubectl rollout restart deployment/web     # re-create Pods (e.g. to reload config)
```

`--record` بقى deprecated. استخدم annotation اسمها `kubernetes.io/change-cause`.

| Strategy | بتعمل إيه |
|---|---|
| **RollingUpdate** (الافتراضي) | بالتدريج، من غير توقف |
| **Recreate** | يموّت القديم كله وبعدين الجديد. لو مينفعش نسختين مع بعض |
| **Blue-Green** | بيئتين كاملتين، وتقلب الـ Service selector |
| **Canary** | نسبة صغيرة للجديد الأول |

آخر اتنين **مش built-in** في الـ Deployment: Gateway API weights أو Argo Rollouts أو Flagger.

<div class="mld-quiz" data-answer="1">
<p class="q">الـ rollout واقف في النص: 2 جداد NotReady والقدام شغالين. الـ users حاسين بحاجة؟</p>
<button>أيوه، النص بيقع</button>
<button>لأ، الـ NotReady مابياخدش traffic والقديم مكمّل</button>
<button>كله وقف</button>
<p class="why">دي فايدة الـ readiness. الـ rollout بيقف لوحده قبل ما يبوّظ الدنيا. اعمل <code>rollout undo</code>.</p>
</div>

## 4. Probes

| Probe | بيسأل | لو فشل |
|---|---|---|
| **Startup** | خلّصت بداية؟ | يأجّل الاتنين التانيين. بعد `failureThreshold × periodSeconds` يقتله |
| **Liveness** | لسه عايش؟ | **restart** |
| **Readiness** | تقدر تستقبل شغل؟ | يتشال من الـ Service. **مفيش restart** |

بـ `httpGet` أو `tcpSocket` أو `exec` أو `grpc`.

```yaml
containers:
  - name: web
    image: myapp:2.0
    startupProbe:
      httpGet: { path: /healthz, port: 8080 }
      failureThreshold: 30
      periodSeconds: 10        # up to 300s to start
    livenessProbe:
      httpGet: { path: /healthz, port: 8080 }
      periodSeconds: 10
      failureThreshold: 3
    readinessProbe:
      httpGet: { path: /ready, port: 8080 }
      periodSeconds: 5
      failureThreshold: 2
```

!!! danger "ماتخليش الـ liveness يشيّك على الـ database"
    الـ DB بطّأت 30 ثانية → **كل** الـ Pods فشلت في الـ liveness → **كلها** عملت restart مع بعض → مشكلة صغيرة بقت outage. الـ dependency مكانها الـ **readiness**.

## 5. المسح بأدب

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 220" role="img" aria-label="Graceful termination">
<marker id="m053" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><polyline class="vz-arrow" points="30,150 700,150" marker-end="url(#m053)"/></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="30" y="70" width="140" height="50" rx="3"/><text class="vz-label" x="100" y="91.5" text-anchor="middle">Terminating</text><text class="vz-sub" x="100" y="109.5" text-anchor="middle">out of Service</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="190" y="70" width="130" height="50" rx="3"/><text class="vz-label" x="255" y="91.5" text-anchor="middle">preStop</text><text class="vz-sub" x="255" y="109.5" text-anchor="middle">sleep 10</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="340" y="70" width="140" height="50" rx="3"/><text class="vz-label" x="410" y="91.5" text-anchor="middle">SIGTERM</text><text class="vz-sub" x="410" y="109.5" text-anchor="middle">finish requests</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="545" y="70" width="140" height="50" rx="3"/><text class="vz-label" x="615" y="100" text-anchor="middle">SIGKILL</text></g>
<g><text class="vz-sub" x="100" y="175" text-anchor="middle">0s</text></g>
<g><text class="vz-sub" x="615" y="175" text-anchor="middle">30s (default)</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="205" text-anchor="middle">grace period includes preStop</text></g>
</svg>
<ol class="mld-captions">
<li>الـ Pod بقى Terminating، و<b>في نفس الوقت</b> بيتشال من الـ endpoints.</li>
<li><b>preStop</b>: ثواني تستنى فيهم لحد ما كل الـ nodes تعرف إنه مشي. من غيرها ممكن تشوف 502.</li>
<li><b>SIGTERM</b>: الـ app المفروض يخلّص اللي في إيده ويقفل.</li>
<li>لسه عايش بعد الـ grace period؟ <b>SIGKILL</b>.</li>
</ol>
</div>

```yaml
spec:
  terminationGracePeriodSeconds: 60
  containers:
    - name: web
      image: myapp:2.0
      lifecycle:
        preStop:
          exec: { command: ["sh", "-c", "sleep 10"] }   # let LB stop sending traffic
```

`postStart` بيشتغل بعد ما الـ container يبدأ، بس **مش مضمون** إنه قبل الـ entrypoint.

## 6. مشاكل هتقابلك {#troubleshooting}

| الحالة | شوف | غالباً | الحل |
|---|---|---|---|
| `Pending` | `describe pod` | مفيش resources، taint، PVC مش bound | capacity أو toleration أو PVC |
| `CrashLoopBackOff` | `logs --previous` | الـ app بيقع، env ناقصة | صلّح الـ app أو الـ config |
| `ImagePullBackOff` | `describe pod` | tag غلط، registry private | الـ tag أو `imagePullSecrets` |
| `OOMKilled` | `describe` ← Last State | الـ memory limit قليل أو leak | ارفعه أو صلّح الـ leak |
| `CreateContainerConfigError` | `describe` | ConfigMap أو Secret ناقص | اعمله |
| Rollout واقف | `rollout status` | readiness بيفشل | `rollout undo` |

<div class="mld-term" data-title="تتبّع CrashLoopBackOff" data-prompt="$">
<pre class="cmd">kubectl get pods</pre>
<pre class="out">NAME                   READY   STATUS             RESTARTS      AGE
api-6d4f9c7b8-2xkqz    0/1     CrashLoopBackOff   4 (32s ago)   2m</pre>
<pre class="cmd">kubectl logs api-6d4f9c7b8-2xkqz --previous</pre>
<pre class="out">Error: DATABASE_URL is not set</pre>
<pre class="cmd">kubectl describe pod api-6d4f9c7b8-2xkqz | grep -A4 "Last State"</pre>
<pre class="out">    Last State:     Terminated
      Reason:       Error
      Exit Code:    1</pre>
<pre class="cmd">kubectl set env deployment/api DATABASE_URL=postgres://db:5432/app</pre>
<pre class="cmd">kubectl rollout status deployment/api</pre>
<pre class="out">deployment "api" successfully rolled out</pre>
</div>

Exit codes مفيدة: `137` = SIGKILL (غالباً OOM)، `143` = SIGTERM، `127` = command مش موجود.

## Exercises

??? question "1. Deployment بـ 10 replicas و maxSurge 25% و maxUnavailable 25%. أقل وأكتر عدد Pods وقت التحديث؟"
    maxSurge بتتقرّب **لفوق**: 3 → بالكتير **13**. maxUnavailable بتتقرّب **لتحت**: 2 → على الأقل **8** شغالين.

??? question "2. الـ app بياخد دقيقتين يقوم، والـ liveness بيقتله قبل ما يكمّل. الحل؟"
    `startupProbe` بـ `failureThreshold: 30` و `periodSeconds: 5` (150 ثانية). مش `initialDelaySeconds: 120` في الـ liveness، لأن دي هتأخر اكتشاف أي مشكلة بعدين.

??? question "3. غيّرت ConfigMap بيتقري كـ env والـ Pods لسه على القديم."
    `kubectl rollout restart deployment/<name>` — الـ env بتتقري وقت البداية بس.

## Quick recap

- [x] Pod = IP و volumes مشتركة، ودايماً ورا controller.
- [x] Native sidecar = init container بـ `restartPolicy: Always`.
- [x] Deployment ← ReplicaSet ← Pods. و `rollout undo`.
- [x] startup / liveness (restart) / readiness (traffic).
- [x] preStop ← SIGTERM ← grace ← SIGKILL.

## Resources

- [Pod lifecycle](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/) · [Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) · [Sidecar containers](https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/)

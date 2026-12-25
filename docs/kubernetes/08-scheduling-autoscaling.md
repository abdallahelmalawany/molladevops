---
tags:
  - Kubernetes
  - CKA
---

# Scheduling & Autoscaling

<span class="exam-tag">CKA</span>

!!! abstract "الدرس ده في 30 ثانية"
    - الـ scheduler: **filter** (مين ينفع) ← **score** (مين أحسن) ← **bind**.
    - **taint** = الـ node بتطرد. **toleration** = تصريح دخول. **affinity** = الـ Pod بيختار.
    - **requests** للـ scheduling، و **limits** للـ runtime. CPU زيادة = بطء، memory زيادة = **OOMKilled**.
    - **HPA** بيزوّد Pods، و **Karpenter / Cluster Autoscaler** بيزوّد nodes.

## 1. الـ scheduler بيختار إزاي؟

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 300" role="img" aria-label="Filter, score, bind">
<marker id="m081" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect class="vz-box vz-shell" x="15" y="115" width="120" height="60" rx="3"/><text class="vz-label" x="75" y="133" text-anchor="middle">Pod</text><text class="vz-sub" x="75" y="151" text-anchor="middle">needs 2 CPU</text><text class="vz-sub" x="75" y="169" text-anchor="middle">disktype=ssd</text></g>
<g data-only="1"><rect class="vz-box vz-hw" x="220" y="15" width="170" height="50" rx="3"/><text class="vz-label" x="305" y="36.5" text-anchor="middle">node-1</text><text class="vz-sub" x="305" y="54.5" text-anchor="middle">1 CPU free, ssd</text></g>
<g data-only="1"><rect class="vz-box vz-hw" x="220" y="85" width="170" height="50" rx="3"/><text class="vz-label" x="305" y="106.5" text-anchor="middle">node-2</text><text class="vz-sub" x="305" y="124.5" text-anchor="middle">4 CPU free, ssd</text></g>
<g data-only="1"><rect class="vz-box vz-hw" x="220" y="155" width="170" height="50" rx="3"/><text class="vz-label" x="305" y="176.5" text-anchor="middle">node-3</text><text class="vz-sub" x="305" y="194.5" text-anchor="middle">8 CPU free, hdd</text></g>
<g data-only="1"><rect class="vz-box vz-hw" x="220" y="225" width="170" height="50" rx="3"/><text class="vz-label" x="305" y="246.5" text-anchor="middle">node-4</text><text class="vz-sub" x="305" y="264.5" text-anchor="middle">6 CPU free, ssd</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="220" y="15" width="170" height="50" rx="3"/><text class="vz-label" x="305" y="36.5" text-anchor="middle">node-1</text><text class="vz-sub" x="305" y="54.5" text-anchor="middle">not enough CPU</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="220" y="155" width="170" height="50" rx="3"/><text class="vz-label" x="305" y="176.5" text-anchor="middle">node-3</text><text class="vz-sub" x="305" y="194.5" text-anchor="middle">wrong disk</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="220" y="85" width="170" height="50" rx="3"/><text class="vz-label" x="305" y="106.5" text-anchor="middle">node-2</text><text class="vz-sub" x="305" y="124.5" text-anchor="middle">fits</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="220" y="225" width="170" height="50" rx="3"/><text class="vz-label" x="305" y="246.5" text-anchor="middle">node-4</text><text class="vz-sub" x="305" y="264.5" text-anchor="middle">fits</text></g>
<g data-step="3" class="keep"><text class="vz-label" style="fill:var(--vz-accent)" x="470" y="115" text-anchor="start">score 55</text></g>
<g data-step="3" class="keep"><text class="vz-label" style="fill:var(--vz-accent)" x="470" y="255" text-anchor="start">score 80</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow-accent vz-dash" points="135,145 180,145 180,250 217,250" marker-end="url(#m081)"/></g>
<g data-step="4" class="keep"><text class="vz-label" style="fill:var(--vz-accent)" x="545" y="255" text-anchor="start">bind to node-4</text></g>
</svg>
<ol class="mld-captions">
<li>Pod جديد محتاج 2 CPU و node عليها SSD، وعندك 4 nodes.</li>
<li><b>Filter</b>: شيل اللي ماينفعش. node-1 مافيهاش CPU، و node-3 مش SSD.</li>
<li><b>Score</b>: رتّب الباقي: توزيع، affinity، الـ image موجودة عليها ولا لأ.</li>
<li><b>Bind</b>: الأعلى يكسب. لو <b>محدش</b> عدّى الـ filter → <code>Pending</code> و event اسمه <code>FailedScheduling</code>.</li>
</ol>
</div>

"CPU فاضي" هنا معناه اللي مش **محجوز بالـ requests**، مش الاستخدام الفعلي. الـ node ممكن تكون نايمة والـ Pod Pending.

كتابة `spec.nodeName` بإيدك بتعدّي من فوق الـ scheduler خالص.

## 2. توجّه الـ Pod لـ node

### nodeSelector (الأبسط)

```bash
kubectl label nodes worker-1 disktype=ssd
```

```yaml
apiVersion: v1
kind: Pod
metadata: { name: fast-storage-pod }
spec:
  nodeSelector:
    disktype: ssd
  containers:
    - { name: app, image: myapp:1.0 }
```

Labels جاهزة: `kubernetes.io/hostname`, `kubernetes.io/arch`, `topology.kubernetes.io/zone`, `node.kubernetes.io/instance-type`.

### Taints و tolerations

زي قاعة **VIP**: الـ taint هو البودي جارد على الباب، والـ toleration هي الدعوة. بس الدعوة بتسمحلك تدخل، **مش بتجبرك**.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 250" role="img" aria-label="A toleration allows, it does not attract">
<marker id="m082" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="400" y="25" width="180" height="70" rx="3"/><text class="vz-label" x="490" y="56.5" text-anchor="middle">gpu-node</text><text class="vz-sub" x="490" y="74.5" text-anchor="middle">taint: workload=gpu</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="400" y="155" width="180" height="70" rx="3"/><text class="vz-label" x="490" y="195" text-anchor="middle">normal-node</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="60" y="25" width="180" height="60" rx="3"/><text class="vz-label" x="150" y="51.5" text-anchor="middle">web Pod</text><text class="vz-sub" x="150" y="69.5" text-anchor="middle">no toleration</text></g>
<g data-only="2"><polyline class="vz-arrow-accent vz-dash" points="240,55 397,60" marker-end="url(#m082)"/></g>
<g data-only="2"><path d="M306 43L334 71M334 43L306 71" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="320" y="110" text-anchor="middle">refused</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="60" y="155" width="180" height="60" rx="3"/><text class="vz-label" x="150" y="181.5" text-anchor="middle">training Pod</text><text class="vz-sub" x="150" y="199.5" text-anchor="middle">tolerates gpu</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow-accent vz-dash" points="240,175 397,75" marker-end="url(#m082)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow-accent vz-dash" points="240,190 397,190" marker-end="url(#m082)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="320" y="240" text-anchor="middle">may land on EITHER node</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="320" y="240" text-anchor="middle">+ node affinity: only gpu-node</text></g>
<g data-only="4"><path d="M326 176L354 204M354 176L326 204" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
</svg>
<ol class="mld-captions">
<li>الـ GPU node عليها <b>taint</b>.</li>
<li>web Pod من غير toleration: ممنوع.</li>
<li>الـ training Pod معاه toleration. بس الـ scheduler ممكن يحطه على <b>أي واحدة</b> فيهم!</li>
<li>علشان يروح للـ GPU بس: toleration <b>+</b> node affinity (أو nodeSelector).</li>
</ol>
</div>

```bash
kubectl taint nodes gpu-node-1 workload=gpu:NoSchedule
kubectl taint nodes gpu-node-1 workload=gpu:NoSchedule-     # remove (trailing -)
kubectl describe node gpu-node-1 | grep -i taint
```

```yaml
spec:
  tolerations:
    - key: workload
      operator: Equal          # or Exists (no value)
      value: gpu
      effect: NoSchedule
```

| Effect | |
|---|---|
| `NoSchedule` | مفيش Pods جديدة |
| `PreferNoSchedule` | لو تقدر، بلاش |
| `NoExecute` | وكمان **يطرد** اللي شغالين (`tolerationSeconds` للتأجيل) |

الـ control-plane عليها `node-role.kubernetes.io/control-plane:NoSchedule` من الأول.

### Affinity

الاسم طويل بس مفهوم: **required** = لازم. **preferred** = ياريت. و **IgnoredDuringExecution** = لو الـ labels اتغيرت بعدين، اللي شغال مايتطردش.

```yaml
spec:
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
          - matchExpressions:
              - { key: disktype, operator: In, values: [ssd] }
      preferredDuringSchedulingIgnoredDuringExecution:
        - weight: 50
          preference:
            matchExpressions:
              - { key: topology.kubernetes.io/zone, operator: In, values: [us-east-1a] }
    podAntiAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        - labelSelector:
            matchLabels: { app: web }
          topologyKey: kubernetes.io/hostname    # never two web Pods on one node
  containers:
    - { name: web, image: nginx:1.27 }
```

### توزيع النسخ

```yaml
spec:
  topologySpreadConstraints:
    - maxSkew: 1
      topologyKey: topology.kubernetes.io/zone
      whenUnsatisfiable: DoNotSchedule      # or ScheduleAnyway
      labelSelector:
        matchLabels: { app: web }
```

| عايز | استخدم |
|---|---|
| تبعد الناس عن node معينة | taint |
| الـ Pod يروح لنوع node معين | affinity / nodeSelector |
| node لحاجة واحدة بس | **الاتنين** |
| النسخ على zones مختلفة | topology spread |

<div class="mld-quiz" data-answer="1">
<p class="q">حطيت taint على الـ GPU nodes و toleration على الـ training Pods. بعضهم راح لـ nodes عادية. ليه؟</p>
<button>الـ taint غلط</button>
<button>الـ toleration مش بتجذب، محتاج affinity كمان</button>
<button>لازم <code>NoExecute</code></button>
<p class="why">toleration = مسموح. affinity = مطلوب.</p>
</div>

## 3. DaemonSet

Pod **واحد على كل node**، والجديدة بتاخد واحد لوحدها. للـ log agents والـ monitoring والـ CNI و kube-proxy.

```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata: { name: node-log-agent, namespace: logging }
spec:
  selector:
    matchLabels: { app: log-agent }
  template:
    metadata:
      labels: { app: log-agent }
    spec:
      tolerations:
        - operator: Exists          # run on tainted nodes too
      containers:
        - name: agent
          image: fluent/fluent-bit:3.2
```

## 4. Requests و limits

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 240" role="img" aria-label="What happens above requests and limits">
<marker id="m083" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect class="vz-box vz-hw" x="60" y="60" width="260" height="40" rx="3"/><text class="vz-label" x="190" y="85" text-anchor="middle"></text></g>
<g><rect class="vz-box vz-hw" x="400" y="60" width="260" height="40" rx="3"/><text class="vz-label" x="530" y="85" text-anchor="middle"></text></g>
<g><text class="vz-label" x="60" y="45" text-anchor="start">CPU</text></g>
<g><text class="vz-label" x="400" y="45" text-anchor="start">Memory</text></g>
<g><text class="vz-sub" x="160" y="125" text-anchor="middle">request</text></g>
<g><text class="vz-sub" x="260" y="125" text-anchor="middle">limit</text></g>
<g><text class="vz-sub" x="500" y="125" text-anchor="middle">request</text></g>
<g><text class="vz-sub" x="600" y="125" text-anchor="middle">limit</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="60" y="60" width="100" height="40" rx="3"/><text class="vz-label" x="110" y="85" text-anchor="middle">used</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="400" y="60" width="100" height="40" rx="3"/><text class="vz-label" x="450" y="85" text-anchor="middle">used</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="170" text-anchor="middle">below request: guaranteed</text></g>
<g data-only="2"><rect class="vz-box vz-shell" x="60" y="60" width="160" height="40" rx="3"/><text class="vz-label" x="140" y="85" text-anchor="middle">used</text></g>
<g data-only="2"><rect class="vz-box vz-shell" x="400" y="60" width="160" height="40" rx="3"/><text class="vz-label" x="480" y="85" text-anchor="middle">used</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="170" text-anchor="middle">between: fine while the node has spare</text></g>
<g data-only="3"><rect class="vz-box vz-kernel" x="60" y="60" width="200" height="40" rx="3"/><text class="vz-label" x="160" y="85" text-anchor="middle">THROTTLED</text></g>
<g data-only="3"><rect class="vz-box vz-kernel" x="400" y="60" width="200" height="40" rx="3"/><text class="vz-label" x="500" y="85" text-anchor="middle">OOMKilled</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="170" text-anchor="middle">at the limit: CPU slows down, memory gets killed</text></g>
</svg>
<ol class="mld-captions">
<li>تحت الـ <b>request</b>: مضمون ليك. ده اللي الـ scheduler بيحجزه.</li>
<li>بينهم: شغال طول ما الـ node فيها فاضي.</li>
<li>وصلت للـ <b>limit</b>: الـ CPU بيتخنق ويبطّأ بس مابيموتش. الـ memory <b>بيموت</b> (exit code 137).</li>
</ol>
</div>

```yaml
resources:
  requests:
    cpu: "250m"       # 0.25 vCPU
    memory: "256Mi"
  limits:
    cpu: "500m"
    memory: "512Mi"
```

`1` CPU = `1000m`. و `Mi` / `Gi` (binary) غير `M` / `G` (decimal).

### QoS: مين يتطرد الأول لو الـ node اتزنقت؟

| Class | الشرط | يتطرد |
|---|---|---|
| **BestEffort** | مفيش requests ولا limits | **الأول** |
| **Burstable** | فيه بعضها | النص |
| **Guaranteed** | requests = limits في CPU و memory لكل container | الآخر |

من **1.35** تقدر تغيّر CPU / memory لـ Pod شغال من غير ما يتعاد: `kubectl patch pod ... --subresource resize`.

<div class="mld-quiz" data-answer="1">
<p class="q">limit للـ memory بس من غير request. الـ request هيبقى كام؟</p>
<button>صفر</button>
<button>نفس الـ limit</button>
<button>128Mi</button>
<p class="why">لو كتبت limit من غير request، الـ request بياخد نفس القيمة. فممكن تحجز أكتر من اللي محتاجه من غير ما تحس.</p>
</div>

### حدود الـ namespace

```yaml
apiVersion: v1
kind: ResourceQuota
metadata: { name: team-a-quota, namespace: team-a }
spec:
  hard:
    requests.cpu: "10"
    requests.memory: 20Gi
    limits.memory: 40Gi
    pods: "50"
    persistentvolumeclaims: "10"
    requests.nvidia.com/gpu: "2"
---
apiVersion: v1
kind: LimitRange
metadata: { name: defaults, namespace: team-a }
spec:
  limits:
    - type: Container
      defaultRequest: { cpu: 100m, memory: 128Mi }
      default: { cpu: 500m, memory: 512Mi }      # default limits
      max: { cpu: "2", memory: 2Gi }
```

- **ResourceQuota**: إجمالي الـ namespace.
- **LimitRange**: defaults وحدود لكل container.
- فيه quota على CPU / memory؟ أي Pod من غير requests **بيترفض**، إلا لو LimitRange بيديله default.

## 5. Priority

```yaml
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata: { name: critical }
value: 100000
globalDefault: false
preemptionPolicy: PreemptLowerPriority
description: "Business-critical services"
---
spec:
  priorityClassName: critical
```

الـ cluster مليان وجه Pod أهم؟ بيطرد الأقل أهمية. الجاهزين: `system-cluster-critical` و `system-node-critical`.

## 6. Autoscaling

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 260" role="img" aria-label="HPA and node autoscaling together">
<marker id="m084" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="100" width="130" height="60" rx="3"/><text class="vz-label" x="85" y="126.5" text-anchor="middle">Traffic x3</text><text class="vz-sub" x="85" y="144.5" text-anchor="middle">CPU at 95%</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="205" y="100" width="150" height="60" rx="3"/><text class="vz-label" x="280" y="126.5" text-anchor="middle">HPA</text><text class="vz-sub" x="280" y="144.5" text-anchor="middle">target 70%</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="150,130 202,130" marker-end="url(#m084)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="410" y="100" width="130" height="60" rx="3"/><text class="vz-label" x="475" y="126.5" text-anchor="middle">3 to 5 Pods</text><text class="vz-sub" x="475" y="144.5" text-anchor="middle">2 are Pending</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="355,130 407,130" marker-end="url(#m084)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="595" y="100" width="115" height="60" rx="3"/><text class="vz-label" x="652.5" y="126.5" text-anchor="middle">Karpenter</text><text class="vz-sub" x="652.5" y="144.5" text-anchor="middle">adds a node</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="540,130 592,130" marker-end="url(#m084)"/></g>
<g data-step="5" class="keep"><text class="vz-label" style="fill:var(--vz-accent)" x="475" y="200" text-anchor="middle">all 5 Running</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow-accent vz-dash" points="652,160 652,220 475,220 475,163" marker-end="url(#m084)"/></g>
</svg>
<ol class="mld-captions">
<li>زحمة. الـ CPU وصل 95%.</li>
<li>الـ <b>HPA</b> هدفه 70%.</li>
<li>الحساب: ceil(3 × 95/70) = <b>5</b>. بس الـ nodes مليانة فـ 2 فضلوا Pending.</li>
<li><b>Karpenter</b> (أو Cluster Autoscaler) شاف Pending فجاب node.</li>
<li>الكل شغال. ولما الزحمة تروح، كله بيرجع بالتدريج.</li>
</ol>
</div>

| Tool | بيكبّر | على أساس |
|---|---|---|
| **HPA** | عدد الـ Pods | CPU, memory, custom metrics |
| **VPA** | حجم الـ Pod | الاستخدام القديم |
| **Cluster Autoscaler** | الـ nodes (node groups) | Pods Pending |
| **Karpenter** | الـ nodes (الحجم المناسب) | Pods Pending |
| **KEDA** | الـ Pods، ومن وإلى صفر | queues, Kafka lag, Prometheus |

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: web-hpa }
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: web }
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 70 }   # % of requests
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: web-pdb }
spec:
  minAvailable: 2          # or maxUnavailable: 1
  selector:
    matchLabels: { app: web }
```

```bash
kubectl autoscale deployment web --cpu-percent=70 --min=3 --max=10
kubectl get hpa -w
```

- الـ HPA محتاج **metrics-server** و **requests** (النسبة بتتحسب منها).
- **PDB** بيحمي من التوقف **المقصود** (drain و upgrade)، مش من node وقعت.
- `autoscaling/v2beta*` اتشالت. استخدم **`autoscaling/v2`**.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>kubectl get hpa</code> بيقول <code>&lt;unknown&gt;/70%</code>. ليه؟</p>
<button>الـ app مفيش عليه ضغط</button>
<button>metrics-server مش موجود، أو الـ Pods من غير CPU requests</button>
<button>minReplicas غلط</button>
<p class="why">من غير metrics أو من غير request مفيش حاجة يحسب منها النسبة.</p>
</div>

## Exercises

??? question "1. عندك 3 nodes و Deployment بـ 4 replicas بـ required podAntiAffinity على hostname. النتيجة؟"
    3 شغالين و**واحد Pending** للأبد. استخدم `preferred` أو topology spread بـ `ScheduleAnyway`.

??? question "2. الـ rolling update بيقف بنفس الإعدادات دي مع 3 replicas. ليه؟"
    `maxSurge: 1` عايز Pod رابع ومفيش node فاضية. خلي `maxSurge: 0` و `maxUnavailable: 1`.

??? question "3. `kubectl drain` واقف وبيقول Cannot evict pod as it would violate the pod's disruption budget."
    `minAvailable` = عدد الـ replicas، فمفيش واحد مسموح يقع. زوّد replicas أو قلل `minAvailable`.

## Quick recap

- [x] filter ← score ← bind، وبالـ **requests** مش الاستخدام.
- [x] taint يطرد، toleration يسمح، affinity يجذب، spread يوزّع.
- [x] CPU throttle، و memory OOMKill. و QoS بيحدد مين يتطرد.
- [x] Quota للإجمالي، LimitRange للـ defaults.
- [x] HPA للـ Pods، Karpenter للـ nodes، PDB للـ drains.

## Resources

- [Assigning Pods to nodes](https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/) · [Resource management](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/) · [HPA](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/)

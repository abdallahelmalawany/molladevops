---
tags:
  - Kubernetes
  - CKA
---

# AI Infrastructure & GPUs on Kubernetes

!!! abstract "الدرس ده في 30 ثانية"
    - الـ GPU بيتطلب في **`limits: nvidia.com/gpu: 1`**. رقم صحيح، ومن غيره مفيش GPU.
    - **GPU Operator** بيسطّب كل حاجة: driver و toolkit و device plugin و metrics.
    - مشاركة: **time-slicing** من غير عزل (dev)، و **MIG** بعزل حقيقي (production).
    - Training موزّع = **Kueue** (كله أو ولا حاجة).
    - scale الـ inference على **طول الطابور**، مش CPU.

## 1. الـ Pod بيوصل للـ GPU إزاي؟

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 290" role="img" aria-label="How a Pod gets a GPU">
<marker id="m191" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="40" width="160" height="60" rx="3"/><text class="vz-label" x="100" y="66.5" text-anchor="middle">Device plugin</text><text class="vz-sub" x="100" y="84.5" text-anchor="middle">node has 4 GPUs</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="270" y="40" width="160" height="60" rx="3"/><text class="vz-label" x="350" y="66.5" text-anchor="middle">API server</text><text class="vz-sub" x="350" y="84.5" text-anchor="middle">nvidia.com/gpu: 4</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="180,70 267,70" marker-end="url(#m191)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="270" y="180" width="160" height="60" rx="3"/><text class="vz-label" x="350" y="206.5" text-anchor="middle">Your Pod</text><text class="vz-sub" x="350" y="224.5" text-anchor="middle">limits: gpu 1</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="350,180 350,103" marker-end="url(#m191)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="520" y="40" width="180" height="60" rx="3"/><text class="vz-label" x="610" y="66.5" text-anchor="middle">Scheduler</text><text class="vz-sub" x="610" y="84.5" text-anchor="middle">picks the GPU node</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="430,70 517,70" marker-end="url(#m191)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="520" y="180" width="180" height="60" rx="3"/><text class="vz-label" x="610" y="206.5" text-anchor="middle">Container</text><text class="vz-sub" x="610" y="224.5" text-anchor="middle">sees /dev/nvidia0</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="610,100 610,177" marker-end="url(#m191)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="580" y="270" text-anchor="middle">Container Toolkit injects the driver</text></g>
</svg>
<ol class="mld-captions">
<li>على كل GPU node فيه <b>device plugin</b> بيعدّ الكروت.</li>
<li>وبيبلّغ: "عندي 4 من نوع <code>nvidia.com/gpu</code>". بقت resource زي الـ CPU.</li>
<li>الـ Pod بيطلب واحد في الـ limits.</li>
<li>الـ scheduler يختار node فيها واحد فاضي.</li>
<li>الـ <b>Container Toolkit</b> بيدخّل الـ driver والـ device جوه الـ container.</li>
</ol>
</div>

```yaml
apiVersion: v1
kind: Pod
metadata: { name: gpu-training }
spec:
  restartPolicy: Never
  tolerations:
    - { key: nvidia.com/gpu, operator: Exists, effect: NoSchedule }
  nodeSelector:
    nvidia.com/gpu.product: NVIDIA-A100-SXM4-40GB     # label from GPU Feature Discovery
  containers:
    - name: train
      image: nvcr.io/nvidia/pytorch:<tag>              # pin a tested NGC tag
      command: ["python", "train.py"]
      resources:
        limits:
          nvidia.com/gpu: 2          # whole GPUs; requests default to limits
```

- في `limits` بس (الـ request بياخد نفس القيمة)، وأرقام صحيحة: **مفيش نص GPU**.
- حط taint على الـ GPU nodes علشان الـ Pods العادية ماتقعدش عليها. الـ node دي غالية.

<div class="mld-quiz" data-answer="1">
<p class="q">Pod شغال بس <code>torch.cuda.is_available()</code> بترجع False. أول حاجة تشوفها؟</p>
<button>الـ PyTorch version</button>
<button><code>resources.limits</code> فيه <code>nvidia.com/gpu</code>؟</button>
<button>الـ CPU</button>
<p class="why">من غير limit مفيش device بيتحط جوه الـ container، حتى لو الـ node عليها GPU.</p>
</div>

## 2. GPU Operator

بدل ما تسطّب driver على كل node بإيدك:

| Component | شغلته |
|---|---|
| **Driver** | الـ kernel driver كـ container |
| **Container Toolkit** | يوصّل الـ GPU للـ containers |
| **Device plugin** | يعلن `nvidia.com/gpu` |
| **GPU Feature Discovery** | labels: نوع الكارت والـ memory |
| **DCGM Exporter** | metrics لـ Prometheus |
| **MIG Manager** | يقسّم الكروت |

```bash
helm repo add nvidia https://helm.ngc.nvidia.com/nvidia && helm repo update
helm install gpu-operator nvidia/gpu-operator -n gpu-operator --create-namespace
kubectl get pods -n gpu-operator
kubectl describe node <gpu-node> | grep -A5 Allocatable
kubectl run gpu-test --rm -it --restart=Never \
  --image=nvcr.io/nvidia/cuda:12.4.1-base-ubuntu22.04 \
  --overrides='{"spec":{"containers":[{"name":"gpu-test","image":"nvcr.io/nvidia/cuda:12.4.1-base-ubuntu22.04","command":["nvidia-smi"],"resources":{"limits":{"nvidia.com/gpu":1}}}]}}'
```

على EKS الـ GPU AMIs فيها الـ driver: `driver.enabled=false`، أو الـ device plugin لوحده.

## 3. تشارك GPU واحد

<div class="mld-stepper" data-interval="3800">
<svg viewBox="0 0 720 270" role="img" aria-label="Time-slicing versus MIG">
<marker id="m192" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><text class="vz-label" x="30" y="30" text-anchor="start">Time-slicing</text></g>
<g><text class="vz-label" x="400" y="30" text-anchor="start">MIG</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="30" y="50" width="290" height="70" rx="3"/><text class="vz-label" x="175" y="90" text-anchor="middle">one GPU, one shared memory</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="30" y="150" width="65" height="46" rx="3"/><text class="vz-label" x="62.5" y="178" text-anchor="middle">A</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="105" y="150" width="65" height="46" rx="3"/><text class="vz-label" x="137.5" y="178" text-anchor="middle">B</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="180" y="150" width="65" height="46" rx="3"/><text class="vz-label" x="212.5" y="178" text-anchor="middle">C</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="255" y="150" width="65" height="46" rx="3"/><text class="vz-label" x="287.5" y="178" text-anchor="middle">D</text></g>
<g data-only="3"><path d="M123 159L151 187M151 159L123 187" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="3"><path d="M198 159L226 187M226 159L198 187" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="3"><path d="M273 159L301 187M301 159L273 187" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="175" y="235" text-anchor="middle">A filled the memory: all of them crash</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="400" y="50" width="90" height="70" rx="3"/><text class="vz-label" x="445" y="81.5" text-anchor="middle">slice 1</text><text class="vz-sub" x="445" y="99.5" text-anchor="middle">own memory</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="500" y="50" width="90" height="70" rx="3"/><text class="vz-label" x="545" y="81.5" text-anchor="middle">slice 2</text><text class="vz-sub" x="545" y="99.5" text-anchor="middle">own memory</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="600" y="50" width="90" height="70" rx="3"/><text class="vz-label" x="645" y="81.5" text-anchor="middle">slice 3</text><text class="vz-sub" x="645" y="99.5" text-anchor="middle">own memory</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-shell" x="400" y="150" width="90" height="46" rx="3"/><text class="vz-label" x="445" y="178" text-anchor="middle">A</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-shell" x="500" y="150" width="90" height="46" rx="3"/><text class="vz-label" x="545" y="178" text-anchor="middle">B</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-shell" x="600" y="150" width="90" height="46" rx="3"/><text class="vz-label" x="645" y="178" text-anchor="middle">C</text></g>
<g data-only="5"><path d="M431 159L459 187M459 159L431 187" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="545" y="235" text-anchor="middle">A crashes alone</text></g>
</svg>
<ol class="mld-captions">
<li>في الـ <b>time-slicing</b> الكارت زي ما هو، memory واحدة.</li>
<li>4 Pods بيستخدموه بالدور، وكل واحد فاكر إن الكارت بتاعه.</li>
<li>واحد ملا الـ memory؟ الباقي يقع معاه. مفيش أي عزل.</li>
<li>الـ <b>MIG</b> بيقسم الكارت <b>في الـ hardware</b> لحد 7 أجزاء، كل واحد بالـ memory والـ compute بتوعه.</li>
<li>واحد وقع؟ لوحده.</li>
</ol>
</div>

| | Time-slicing | MIG |
|---|---|---|
| عزل الـ memory | مفيش | كامل |
| أداء مضمون | لأ | أيوه |
| أقصى تقسيم | زي ما تحدد | 7 |
| الكروت | أي NVIDIA | A100, A30, H100, H200, B200… |
| لـ | notebooks, dev, CI | production inference |

وفيه **MPS**: أسرع من time-slicing وعزله محدود.

=== "Time-slicing"

    ```yaml
    apiVersion: v1
    kind: ConfigMap
    metadata: { name: time-slicing-config, namespace: gpu-operator }
    data:
      any: |-
        version: v1
        flags:
          migStrategy: none
        sharing:
          timeSlicing:
            resources:
              - name: nvidia.com/gpu
                replicas: 4
    ```

    ```bash
    kubectl patch clusterpolicies.nvidia.com/cluster-policy -n gpu-operator --type merge \
      -p '{"spec":{"devicePlugin":{"config":{"name":"time-slicing-config","default":"any"}}}}'
    kubectl describe node gpu-node-1 | grep nvidia.com/gpu      # allocatable 1 → 4
    ```

=== "MIG"

    ```bash
    # Let MIG Manager apply a layout
    kubectl label node gpu-node nvidia.com/mig.config=all-1g.5gb --overwrite
    kubectl describe node gpu-node | grep mig
    #   nvidia.com/mig-1g.5gb: 7
    ```

    ```yaml
    # GPU Operator values
    mig:
      strategy: mixed     # exposes nvidia.com/mig-<profile>; "single" exposes them as nvidia.com/gpu
    migManager:
      enabled: true
    ---
    apiVersion: v1
    kind: Pod
    metadata: { name: mig-inference }
    spec:
      containers:
        - name: triton
          image: nvcr.io/nvidia/tritonserver:<tag>
          resources:
            limits:
              nvidia.com/mig-1g.5gb: 1
    ```

تقسيمات A100 40GB: `1g.5gb` ×7 · `2g.10gb` ×3 · `3g.20gb` ×2 · `4g.20gb` ×1 · `7g.40gb` ×1.

<div class="mld-quiz" data-answer="1">
<p class="q">model بيخدم عملاء بـ SLA ومحتاج 8 GB على A100. تختار؟</p>
<button>time-slicing بـ replicas 4</button>
<button>MIG <code>2g.10gb</code></button>
<button>GPU كامل لكل نسخة</button>
<p class="why">10 GB مضمونة ومعزولة، و 3 نسخ على نفس الكارت. time-slicing ممكن جار يقعه.</p>
</div>

## 4. DRA: الطلب بالمواصفات

الـ device plugin بيقول "عايز **1**". طب عايز "كارت فيه 40 GB على الأقل"؟ **Dynamic Resource Allocation** (GA من **1.34**): الـ driver بينشر مواصفات كل كارت في **ResourceSlices**، وإنت بتختار بـ **CEL**.

```yaml
apiVersion: resource.k8s.io/v1
kind: ResourceClaimTemplate
metadata: { name: big-gpu }
spec:
  spec:
    devices:
      requests:
        - name: gpu
          exactly:
            deviceClassName: gpu.nvidia.com
            selectors:
              - cel:
                  expression: device.capacity["gpu.nvidia.com"].memory.compareTo(quantity("40Gi")) >= 0
---
apiVersion: v1
kind: Pod
metadata: { name: dra-pod }
spec:
  resourceClaims:
    - name: gpu
      resourceClaimTemplateName: big-gpu
  containers:
    - name: app
      image: nvcr.io/nvidia/cuda:12.4.1-base-ubuntu22.04
      command: ["nvidia-smi"]
      resources:
        claims:
          - name: gpu
```

## 5. Kueue: طابور الـ training

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 260" role="img" aria-label="Gang scheduling with Kueue">
<marker id="m193" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><text class="vz-label" x="30" y="30" text-anchor="start">8 GPUs in the cluster. Two jobs, 6 GPUs each</text></g>
<g data-only="1"><rect class="vz-box vz-shell" x="40" y="60" width="150" height="50" rx="3"/><text class="vz-label" x="115" y="81.5" text-anchor="middle">Job A</text><text class="vz-sub" x="115" y="99.5" text-anchor="middle">got 4 of 6</text></g>
<g data-only="1"><rect class="vz-box vz-shell" x="40" y="140" width="150" height="50" rx="3"/><text class="vz-label" x="115" y="161.5" text-anchor="middle">Job B</text><text class="vz-sub" x="115" y="179.5" text-anchor="middle">got 4 of 6</text></g>
<g data-only="1"><path d="M246 111L274 139M274 111L246 139" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="500" y="125" text-anchor="middle">deadlock: 8 busy GPUs, zero training</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="40" y="60" width="150" height="50" rx="3"/><text class="vz-label" x="115" y="81.5" text-anchor="middle">Job A</text><text class="vz-sub" x="115" y="99.5" text-anchor="middle">all 6: running</text></g>
<g data-only="2"><rect class="vz-box vz-hw" x="40" y="140" width="150" height="50" rx="3"/><text class="vz-label" x="115" y="161.5" text-anchor="middle">Job B</text><text class="vz-sub" x="115" y="179.5" text-anchor="middle">waiting in queue</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="500" y="125" text-anchor="middle">all or nothing</text></g>
<g data-only="3"><rect class="vz-box vz-hw" x="40" y="60" width="150" height="50" rx="3"/><text class="vz-label" x="115" y="81.5" text-anchor="middle">Job A</text><text class="vz-sub" x="115" y="99.5" text-anchor="middle">done</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="40" y="140" width="150" height="50" rx="3"/><text class="vz-label" x="115" y="161.5" text-anchor="middle">Job B</text><text class="vz-sub" x="115" y="179.5" text-anchor="middle">all 6: running</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="500" y="125" text-anchor="middle">admitted when 6 are free</text></g>
</svg>
<ol class="mld-captions">
<li>من غير طابور: كل job خد نص اللي محتاجه وماسك فيه. ولا واحد هيبدأ أبداً، والفاتورة شغالة.</li>
<li><b>Kueue</b>: يا كل الـ workers يا ولا واحد. التاني يستنى.</li>
<li>الأول خلص، التاني دخل.</li>
</ol>
</div>

- **ClusterQueue** = الـ quota (8 GPUs لـ team A). **LocalQueue** لكل namespace.
- الـ Job عليه label `kueue.x-k8s.io/queue-name` و `suspend: true`.
- فيه استلاف quota و priorities. البدايل: Volcano و YuniKorn.

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: train-llm
  labels:
    kueue.x-k8s.io/queue-name: team-a
spec:
  parallelism: 4
  completions: 4
  suspend: true          # Kueue unsuspends when admitted
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: worker
          image: myorg/trainer:1.0
          resources:
            limits: { nvidia.com/gpu: 1 }
```

## 6. تشغّل LLM: vLLM

```yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: llm-server }
spec:
  replicas: 1
  selector:
    matchLabels: { app: llm }
  template:
    metadata:
      labels: { app: llm }
    spec:
      tolerations:
        - { key: nvidia.com/gpu, operator: Exists, effect: NoSchedule }
      containers:
        - name: vllm
          image: vllm/vllm-openai:<tested-version>
          args: ["--model", "Qwen/Qwen2.5-1.5B-Instruct", "--max-model-len", "4096"]
          ports: [{ containerPort: 8000 }]          # OpenAI-compatible API
          resources:
            limits: { nvidia.com/gpu: 1 }
          readinessProbe:
            httpGet: { path: /health, port: 8000 }
            initialDelaySeconds: 60
          volumeMounts:
            - { name: cache, mountPath: /root/.cache/huggingface }
      volumes:
        - name: cache
          emptyDir: {}            # use a PVC to avoid re-downloading models
```

- **scale على `vllm:num_requests_waiting`** أو الـ latency بـ KEDA، مش CPU (الـ CPU فاضي والـ GPU مخنوق).
- الـ model كبير: PVC بدل `emptyDir` علشان ماينزّلوش كل مرة.
- الـ GPU nodes بطيئة وهي بتقوم. scale-down بطيء، وسيب واحدة دافية.
- **KServe**: canary و scale-to-zero · **Triton**: frameworks كتير · **KubeRay**: Ray.

## 7. راقب الفلوس

```promql
# GPU utilisation per node/GPU
avg by (Hostname, gpu) (DCGM_FI_DEV_GPU_UTIL)

# Framebuffer memory used (MiB) — key OOM signal with time-slicing
DCGM_FI_DEV_FB_USED

# Utilisation per workload
sum by (namespace, pod) (DCGM_FI_DEV_GPU_UTIL)

# Allocated but idle for 30 min = wasted money
avg_over_time(DCGM_FI_DEV_GPU_UTIL[30m]) < 5

# Hardware errors
DCGM_FI_DEV_XID_ERRORS > 0
```

الـ labels ممكن تطلع `exported_pod` حسب إعدادات الـ scrape.

```mermaid
flowchart LR
    D[Data<br/>Kafka / S3] --> F[Features<br/>Spark / RAPIDS]
    F --> T[Training<br/>PyTorch + Kueue]
    T --> R[Registry<br/>MLflow]
    R --> S[Serving<br/>vLLM / Triton / KServe]
    S --> M[Monitoring<br/>DCGM + Prometheus]
    M -.-> D
```

القاعدة: **MIG** للـ inference، **time-slicing** للـ dev، **كروت كاملة** للـ training.

## 8. مشاكل هتقابلك

| الحالة | السبب | الحل |
|---|---|---|
| `Insufficient nvidia.com/gpu` | plugin واقع، الكروت محجوزة، toleration ناقص | `describe node`، و Pods الـ gpu-operator |
| الـ node بتعلن 0 GPUs | الـ driver فشل (kernel مش متوافق) | logs الـ driver Pod |
| `no CUDA-capable device` | من غير GPU limit أو toolkit | زوّد الـ limit |
| CUDA out of memory على كارت مشترك | جيران time-slicing | MIG أو replicas أقل |

## Exercises

??? question "1. اتأكد إن الـ GPU شغال بأقصر طريقة."
    Pod فيه `nvidia.com/gpu: 1` بيشغّل `nvidia-smi` (الأمر الكامل فوق في GPU Operator). شاف جدول فيه اسم الكارت؟ تمام.

??? question "2. الفاتورة عالية. إزاي تلاقي GPUs محجوزة ومحدش بيستخدمها؟"
    `avg_over_time(DCGM_FI_DEV_GPU_UTIL[30m]) < 5` — وبعدها كلّم صاحب الـ Pod، أو حوّل الـ notebooks لـ time-slicing.

??? question "3. team واحد ياخد 2 GPUs بالكتير."
    `ResourceQuota` فيه `requests.nvidia.com/gpu: "2"` في الـ namespace بتاعه.

## Quick recap

- [x] `limits: nvidia.com/gpu`، أرقام صحيحة.
- [x] GPU Operator = driver + toolkit + plugin + GFD + DCGM + MIG.
- [x] time-slicing من غير عزل، MIG بعزل.
- [x] DRA للمواصفات، Kueue للطابور.
- [x] LLM: scale على الطابور.

## Resources

- [NVIDIA GPU Operator](https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/index.html) · [Dynamic Resource Allocation](https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/) · [Kueue](https://kueue.sigs.k8s.io/) · [vLLM on Kubernetes](https://docs.vllm.ai/)

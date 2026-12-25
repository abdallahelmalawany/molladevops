---
tags:
  - Kubernetes
  - CKA
---

# kubectl & YAML

<span class="exam-tag">CKA</span>

!!! abstract "الدرس ده في 30 ثانية"
    - kubectl مجرد client بيبعت HTTPS للـ API server.
    - أي manifest: `apiVersion` · `kind` · `metadata` · `spec`. والـ `status` بيكتبها Kubernetes.
    - ماتكتبش YAML من دماغك: **`--dry-run=client -o yaml`**.
    - أي مشكلة: **`describe`** ثم **`logs`** ثم **`get events`**.
    - نسيت field؟ `kubectl explain`.

## 1. الأساسيات

الإعدادات في **kubeconfig**: `~/.kube/config` أو `$KUBECONFIG`.

```bash
alias k=kubectl
source <(kubectl completion bash)
complete -o default -F __start_kubectl k
```

اختصارات: `po` · `svc` · `deploy` · `rs` · `ns` · `cm` · `sa` · `pv` · `pvc` · `ds` · `sts` · `ing` · `netpol`.

```bash
kubectl get pods                         # list Pods in current namespace
kubectl get pods -o wide                 # + node and IP
kubectl get all -A                       # common objects, all namespaces
kubectl get pod web -o yaml              # full live object
kubectl describe pod web                 # details + recent Events
kubectl logs web [-c container]          # container logs
kubectl logs -f web                      # stream
kubectl logs web --previous              # crashed container's logs
kubectl exec -it web -- sh               # shell inside
kubectl apply -f deploy.yaml             # declarative create/update
kubectl delete -f deploy.yaml
kubectl get events --sort-by=.lastTimestamp
kubectl explain pod.spec.containers      # built-in API docs
kubectl explain deploy.spec --recursive | less
kubectl api-resources                    # every resource type + short name + scope
```

## 2. شكل أي manifest

<div class="mld-stepper" data-interval="2800">
<svg viewBox="0 0 720 260" role="img" aria-label="Anatomy of a manifest">
<marker id="m041" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><text class="vz-label vz-mono" x="40" y="45" text-anchor="start">apiVersion: apps/v1</text></g>
<g><text class="vz-label vz-mono" x="40" y="75" text-anchor="start">kind: Deployment</text></g>
<g><text class="vz-label vz-mono" x="40" y="105" text-anchor="start">metadata:</text></g>
<g><text class="vz-label vz-mono" x="60" y="130" text-anchor="start">name: web</text></g>
<g><text class="vz-label vz-mono" x="40" y="160" text-anchor="start">spec:</text></g>
<g><text class="vz-label vz-mono" x="60" y="185" text-anchor="start">replicas: 3</text></g>
<g><text class="vz-label vz-mono" x="40" y="215" text-anchor="start">status:</text></g>
<g><text class="vz-label vz-mono" x="60" y="240" text-anchor="start">readyReplicas: 3</text></g>
<g data-only="1"><rect x="28" y="26" width="250" height="60" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="38" y="44"></text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="320" y="60" text-anchor="start">which API type is this?</text></g>
<g data-only="2"><rect x="28" y="88" width="250" height="52" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="38" y="106"></text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="320" y="120" text-anchor="start">identity: name, namespace, labels</text></g>
<g data-only="3"><rect x="28" y="143" width="250" height="52" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="38" y="161"></text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="320" y="175" text-anchor="start">DESIRED: you write this</text></g>
<g data-only="4"><rect x="28" y="198" width="250" height="52" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="38" y="216"></text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="320" y="230" text-anchor="start">ACTUAL: Kubernetes writes this</text></g>
</svg>
<ol class="mld-captions">
<li><b>النوع</b>: الـ API group والـ version والـ kind. مش متأكد؟ <code>kubectl api-resources</code>.</li>
<li><b>الهوية</b>: الاسم unique جوه الـ namespace لنفس الـ kind.</li>
<li><b>spec</b>: اللي عايزه. ده شغلك.</li>
<li><b>status</b>: الواقع. ماتكتبهاش أبداً. الـ controllers شغلتهم يخلوها زي الـ spec.</li>
</ol>
</div>

```yaml
apiVersion: v1            # API group/version (apps/v1, batch/v1, networking.k8s.io/v1 …)
kind: Pod                 # object type
metadata:
  name: web-pod           # unique within namespace + kind
  namespace: default
  labels:
    app: web              # key/value tags used by selectors
  annotations:
    team: platform        # non-identifying metadata
spec:                     # DESIRED state — you write this
  containers:
    - name: nginx
      image: nginx:1.27
      ports:
        - containerPort: 80
status:                   # OBSERVED state — written by Kubernetes, never edit
  phase: Running
```

الـ YAML: **مسافات بس** مش tabs، والـ list بـ `-`، و `---` بين كل document والتاني.

## 3. Imperative ولا declarative؟

| | Imperative | Declarative |
|---|---|---|
| مثال | `kubectl create deployment web --image=nginx` | `kubectl apply -f deploy.yaml` |
| مصدر الحقيقة | آخر أمر كتبته | الملف في Git |
| تكرره؟ | error: already exists | آمن |
| استخدمه في | الامتحان والتجربة | production |

### الخدعة اللي بتكسّبك وقت الـ CKA

خليه يكتب الـ YAML، وعدّل إنت:

```bash
export do="--dry-run=client -o yaml"

kubectl run web --image=nginx:1.27 --port=80 $do > pod.yaml
kubectl create deployment web --image=nginx:1.27 --replicas=3 $do > deploy.yaml
kubectl expose deployment web --port=80 --target-port=8080 $do > svc.yaml
kubectl create configmap app --from-literal=LOG_LEVEL=info $do
kubectl create secret generic db --from-literal=PASSWORD=s3cr3t $do
kubectl create job once --image=busybox $do -- echo hi
kubectl create cronjob nightly --image=busybox --schedule="0 2 * * *" $do -- date
kubectl create role pod-reader --verb=get,list --resource=pods $do
kubectl create ingress web --rule="shop.example.com/*=web:80" $do
```

<div class="mld-quiz" data-answer="1">
<p class="q">محتاج Pod فيه 2 containers في الامتحان. أسرع طريقة؟</p>
<button>تكتب YAML من الأول</button>
<button><code>kubectl run web --image=nginx --dry-run=client -o yaml &gt; pod.yaml</code> وتزوّد التاني</button>
<button><code>kubectl run</code> مرتين</button>
<p class="why"><code>run</code> بيعمل container واحد. ولّد الهيكل، وانسخ جزء الـ container، وغيّر الاسم.</p>
</div>

## 4. جرّب قبل ما تطبّق

```bash
kubectl apply -f deploy.yaml --dry-run=client -o yaml   # render locally only
kubectl apply -f deploy.yaml --dry-run=server           # full validation + admission, not persisted
kubectl diff -f deploy.yaml                              # what would change on the live cluster
kubectl apply --server-side -f deploy.yaml               # server-side apply with field ownership
```

| | بيروح للـ API server؟ | بيمسك |
|---|---|---|
| `--dry-run=client` | لأ | أخطاء الشكل |
| `--dry-run=server` | أيوه، من غير تخزين | كل حاجة: validation و admission و quotas |
| `diff` | أيوه | إيه اللي هيتغير بالظبط |

## 5. تطلّع اللي عايزه بس

```bash
kubectl get pods -o name
kubectl get pods --show-labels
kubectl get pods -l app=web
kubectl get pods --field-selector status.phase=Running
kubectl get pods --sort-by=.metadata.creationTimestamp
kubectl get nodes -o jsonpath='{.items[*].status.addresses[?(@.type=="InternalIP")].address}'
kubectl get pods -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName,IMAGE:.spec.containers[0].image
kubectl get pods -w                       # watch
```

<div class="mld-term" data-title="custom-columns و jsonpath" data-prompt="$">
<pre class="cmd">kubectl get pods -o custom-columns=NAME:.metadata.name,NODE:.spec.nodeName</pre>
<pre class="out">NAME                   NODE
web-7c5ddbdf54-4kq2p   worker-1
web-7c5ddbdf54-x9l8m   worker-2</pre>
<pre class="cmd">kubectl get pod web-7c5ddbdf54-4kq2p -o jsonpath='{.status.podIP}'</pre>
<pre class="out">10.244.1.17</pre>
<pre class="cmd">kubectl explain pod.spec.containers.resources.limits</pre>
<pre class="out">FIELD: limits &lt;map[string]Quantity&gt;</pre>
</div>

## 6. تعدّل على الشغال

```bash
kubectl edit deployment web               # opens $EDITOR
kubectl patch deployment web -p '{"spec":{"replicas":5}}'
kubectl set image deployment/web nginx=nginx:1.28
kubectl label pod web tier=frontend --overwrite
kubectl annotate pod web owner=abdallah
kubectl replace --force -f pod.yaml       # delete + recreate (for immutable fields)
```

في production عدّل الملف في Git مش الـ live. `edit` معناها إن Git بقى كدّاب، و Argo CD هيرجّعها.

## Exercises

??? question "1. اعرض كل الـ Pods في كل الـ namespaces مترتبة بعدد الـ restarts."
    ```bash
    kubectl get pods -A --sort-by='.status.containerStatuses[0].restartCount'
    ```

??? question "2. Pod بيعمل CrashLoop و logs فاضية. تعمل إيه؟"
    `kubectl logs <pod> --previous` — الـ container الحالي لسه بادئ، والسبب عند اللي مات. وبعدين `describe` وبص على `Last State` و `Exit Code`.

??? question "3. عدّلت image في Pod والـ API رفض تعديل field تاني (immutable)."
    `kubectl replace --force -f pod.yaml` بيمسح ويعمل من جديد.

## Quick recap

- [x] kubectl ← HTTPS ← API server، والعنوان من الـ kubeconfig.
- [x] `apiVersion`, `kind`, `metadata`, `spec`.
- [x] ولّد بـ `--dry-run=client -o yaml`، وراجع بـ `diff` و `--dry-run=server`.
- [x] `explain` · `describe` · `logs --previous` · `get events`.

## Resources

- [kubectl quick reference](https://kubernetes.io/docs/reference/kubectl/quick-reference/) · [JSONPath](https://kubernetes.io/docs/reference/kubectl/jsonpath/)

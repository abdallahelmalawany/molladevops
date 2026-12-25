---
tags:
  - Kubernetes
  - CKA
  - CKS
  - Security
---

# Security & RBAC

<span class="exam-tag">CKA</span><span class="exam-tag">CKS</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **401** = مش عارفك. **403** = عارفك ومش مسموح.
    - **Role** = إيه المسموح. **RoleBinding** = لمين. ومفيش deny.
    - Pod آمن: non-root · من غير escalation · root filesystem للقراية بس · drop ALL · seccomp.
    - الشبكة مفتوحة افتراضياً. ابدأ بـ **default-deny** وافتح الـ DNS.
    - أهم أمر: **`kubectl auth can-i`**.

## 1. إنت مين؟ ومسموح لك بإيه؟

| | Authentication | Authorization |
|---|---|---|
| السؤال | مين؟ | مسموح؟ |
| بإيه | certificates, tokens, OIDC, webhook (AWS IAM) | **RBAC**, Node, Webhook |
| الفشل | `401` | `403` |

- مفيش object اسمه **User**. الـ API server بيصدّق الـ **CN** (الاسم) والـ **O** (الـ groups) اللي في الـ certificate، أو الـ claims بتاعة الـ token.
- الـ **ServiceAccount** object حقيقي: هوية للـ Pods.

### Certificate لـ user جديد

```bash
openssl genrsa -out alice.key 2048
openssl req -new -key alice.key -out alice.csr -subj "/CN=alice/O=developers"

cat <<EOF | kubectl apply -f -
apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata: { name: alice }
spec:
  request: $(base64 -w0 < alice.csr)
  signerName: kubernetes.io/kube-apiserver-client
  expirationSeconds: 86400
  usages: [client auth]
EOF

kubectl certificate approve alice
kubectl get csr alice -o jsonpath='{.status.certificate}' | base64 -d > alice.crt

kubectl config set-credentials alice --client-certificate=alice.crt --client-key=alice.key --embed-certs
kubectl config set-context alice@lab --cluster=kubernetes --user=alice --namespace=team-a
```

### kubeconfig

**clusters** (العنوان + CA) + **users** (الـ credentials) = **contexts** (cluster + user + namespace)، و `current-context` هو الشغال.

```bash
kubectl config get-contexts
kubectl config use-context staging
kubectl config set-context --current --namespace=team-a
kubectl config view --minify
```

## 2. RBAC {#rbac}

زي كروت الدخول في شركة: الـ **Role** هو نوع الكارت ("يفتح الدور التالت")، والـ **Binding** هو إنك تدي الكارت لأحمد.

<div class="mld-stepper" data-interval="3800">
<svg viewBox="0 0 720 300" role="img" aria-label="RBAC: who, what, where">
<marker id="m141" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect x="380" y="20" width="320" height="260" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="390" y="38">namespace team-a</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="60" width="130" height="60" rx="3"/><text class="vz-label" x="85" y="86.5" text-anchor="middle">alice</text><text class="vz-sub" x="85" y="104.5" text-anchor="middle">User</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="170" width="130" height="60" rx="3"/><text class="vz-label" x="85" y="196.5" text-anchor="middle">ci-bot</text><text class="vz-sub" x="85" y="214.5" text-anchor="middle">ServiceAccount</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="520" y="60" width="160" height="70" rx="3"/><text class="vz-label" x="600" y="83" text-anchor="middle">Role pod-reader</text><text class="vz-sub" x="600" y="101" text-anchor="middle">pods:</text><text class="vz-sub" x="600" y="119" text-anchor="middle">get, list, watch</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="395" y="180" width="160" height="60" rx="3"/><text class="vz-label" x="475" y="206.5" text-anchor="middle">RoleBinding</text><text class="vz-sub" x="475" y="224.5" text-anchor="middle">read-pods</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="150,90 392,195" marker-end="url(#m141)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="150,200 392,212" marker-end="url(#m141)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="520,180 590,133" marker-end="url(#m141)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="190" y="285" text-anchor="middle">alice: get pods -n team-a   yes</text></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="190" y="285" text-anchor="middle">alice: get pods -n team-b   403</text></g>
</svg>
<ol class="mld-captions">
<li>عندك ناس و ServiceAccounts.</li>
<li>الـ <b>Role</b>: مسموح get و list و watch على pods. لسه محدش معاه.</li>
<li>الـ <b>RoleBinding</b> بيربط الاتنين بالـ Role.</li>
<li>alice تقدر تشوف الـ Pods في team-a.</li>
<li>في أي namespace تاني؟ لأ. ومفيش حاجة اسمها deny، المنع هو الطبيعي.</li>
</ol>
</div>

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: { namespace: team-a, name: pod-reader }
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: { name: read-pods, namespace: team-a }
subjects:
  - { kind: User, name: alice, apiGroup: rbac.authorization.k8s.io }
  - { kind: ServiceAccount, name: ci-bot, namespace: team-a }
roleRef:
  { kind: Role, name: pod-reader, apiGroup: rbac.authorization.k8s.io }
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata: { name: node-viewer }
rules:
  - apiGroups: [""]
    resources: ["nodes"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata: { name: view-nodes-global }
subjects:
  - { kind: Group, name: sre-team, apiGroup: rbac.authorization.k8s.io }
roleRef:
  { kind: ClusterRole, name: node-viewer, apiGroup: rbac.authorization.k8s.io }
```

```bash
kubectl create role pod-reader --verb=get,list,watch --resource=pods -n team-a
kubectl create rolebinding alice-read --role=pod-reader --user=alice -n team-a
kubectl create clusterrole node-viewer --verb=get,list,watch --resource=nodes
kubectl create rolebinding alice-view --clusterrole=view --user=alice -n team-a
kubectl auth can-i list pods --as=alice -n team-a
kubectl auth can-i '*' '*' --as=system:serviceaccount:team-a:ci-bot
kubectl auth can-i --list --as=alice -n team-a
```

| | namespace واحد | الـ cluster كله |
|---|---|---|
| الصلاحيات | **Role** | **ClusterRole** |
| لمين | **RoleBinding** | **ClusterRoleBinding** |

- **ClusterRole + RoleBinding** = تعرّفها مرة وتستخدمها في كل namespace لوحده. الجاهزين: `view`, `edit`, `admin`. و `cluster-admin` = كل حاجة.
- Nodes و PVs و namespaces محتاجين ClusterRole + **ClusterRoleBinding**.
- الـ verbs: `get list watch create update patch delete deletecollection` + `use bind escalate impersonate`. الـ core group = `""`.

<div class="mld-term" data-title="auth can-i" data-prompt="$">
<pre class="cmd">kubectl auth can-i list pods --as=alice -n team-a</pre>
<pre class="out">yes</pre>
<pre class="cmd">kubectl auth can-i list pods --as=alice -n team-b</pre>
<pre class="out">no</pre>
<pre class="cmd">kubectl auth can-i get secrets --as=system:serviceaccount:team-a:ci-bot -n team-a</pre>
<pre class="out">no</pre>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">ClusterRole اسمه <code>view</code> مربوط بـ **RoleBinding** في namespace <code>dev</code>. الـ user يشوف إيه؟</p>
<button>الـ cluster كله</button>
<button><code>dev</code> بس</button>
<button>ولا حاجة، لازم ClusterRoleBinding</button>
<p class="why">الـ **binding** هو اللي بيحدد النطاق مش الـ role.</p>
</div>

### غلطات بتخرب البيت

- `cluster-admin` لحد محتاج يقرا namespace واحد.
- `"*"` في verbs أو resources.
- `list` على Secrets (بيرجّع القيم).
- **`create pods`**: يعمل Pod يـ mount أي Secret أو يستخدم أي ServiceAccount في الـ namespace. دي تصعيد صلاحيات.
- ServiceAccount واحد للكل.

## 3. ServiceAccounts

كل Pod شغال بهوية. ماحددتش؟ بياخد `default`. من 1.24 الـ tokens **قصيرة العمر** والـ kubelet بيجددها، مش Secret أبدي.

```yaml
apiVersion: v1
kind: ServiceAccount
metadata: { name: app-reader, namespace: team-a }
automountServiceAccountToken: false     # opt in only where needed
---
apiVersion: v1
kind: Pod
metadata: { name: app, namespace: team-a }
spec:
  serviceAccountName: app-reader
  automountServiceAccountToken: true    # this Pod needs API access
  containers:
    - { name: app, image: myapp:1.0 }
```

```bash
kubectl create token app-reader -n team-a --duration=1h   # mint a short-lived token
```

!!! warning "tokens الـ Secret القديمة"
    قبل 1.24 كل SA كان ليه token مابينتهيش. لو لسه عندك منهم، امسح اللي مش مستخدم. ده finding كلاسيكي في الـ CKS.

الـ Pod مش بيكلم الـ API؟ **`automountServiceAccountToken: false`**.

## 4. SecurityContext

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 280" role="img" aria-label="Hardening a container layer by layer">
<marker id="m142" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect class="vz-box vz-hw" x="250" y="70" width="220" height="140" rx="3"/><text class="vz-label" x="360" y="145" text-anchor="middle">container</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="50" text-anchor="middle">root + writable + all capabilities</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="245" text-anchor="middle">one exploit = maybe the whole node</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="40" y="40" width="180" height="40" rx="3"/><text class="vz-label" x="130" y="65" text-anchor="middle">runAsNonRoot: true</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="40" y="95" width="180" height="40" rx="3"/><text class="vz-label" x="130" y="120" text-anchor="middle">no escalation</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="40" y="150" width="180" height="40" rx="3"/><text class="vz-label" x="130" y="175" text-anchor="middle">read-only root FS</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="500" y="60" width="190" height="40" rx="3"/><text class="vz-label" x="595" y="85" text-anchor="middle">drop: ALL</text></g>
<g data-step="6" class="keep"><rect class="vz-box vz-app" x="500" y="130" width="190" height="40" rx="3"/><text class="vz-label" x="595" y="155" text-anchor="middle">seccomp RuntimeDefault</text></g>
<g data-only="6"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="245" text-anchor="middle">passes the restricted profile</text></g>
</svg>
<ol class="mld-captions">
<li>الافتراضي مش آمن: container شغال root.</li>
<li>مش <b>root</b>. لو حد خرج من الـ container مش هيبقى root على الـ node.</li>
<li><code>allowPrivilegeEscalation: false</code>: مفيش setuid ولا sudo.</li>
<li>الـ filesystem <b>للقراية بس</b>: المهاجم مش هيعرف ينزّل أدواته. اللي محتاج يكتب ياخد emptyDir.</li>
<li>شيل كل الـ Linux <b>capabilities</b>، ورجّع اللي محتاجه بس.</li>
<li><b>seccomp</b>: يمنع syscalls مالهاش لازمة.</li>
</ol>
</div>

```yaml
spec:
  securityContext:                  # Pod level
    runAsNonRoot: true
    runAsUser: 1000
    runAsGroup: 3000
    fsGroup: 2000
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: app
      image: myapp:1.0
      securityContext:              # container level
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        privileged: false
        capabilities:
          drop: ["ALL"]
          # add: ["NET_BIND_SERVICE"]
        appArmorProfile:
          type: RuntimeDefault      # field GA in 1.30 (replaces the old annotation)
      volumeMounts:
        - { name: tmp, mountPath: /tmp }   # writable scratch when root FS is read-only
  volumes:
    - name: tmp
      emptyDir: {}
```

الـ container-level بيغلب الـ Pod-level.

## 5. Pod Security Admission

3 مستويات: **Privileged** (أي حاجة) · **Baseline** (يمنع الخطر الواضح) · **Restricted** (متشدد). تحط label على الـ namespace وخلاص:

```bash
kubectl label namespace team-a \
  pod-security.kubernetes.io/enforce=restricted \
  pod-security.kubernetes.io/enforce-version=latest \
  pod-security.kubernetes.io/audit=restricted \
  pod-security.kubernetes.io/warn=restricted
```

`enforce` يرفض · `audit` يسجّل · `warn` يحذّر. ابدأ بـ `warn` وشوف مين هيقع قبل ما تعمل enforce.

PodSecurityPolicy **اتشالت من 1.25**.

<div class="mld-term" data-title="namespace عليه restricted" data-prompt="$">
<pre class="cmd">kubectl -n team-a run web --image=nginx</pre>
<pre class="out">Error from server (Forbidden): pods "web" is forbidden: violates PodSecurity
"restricted:latest": allowPrivilegeEscalation != false, unrestricted
capabilities, runAsNonRoot != true, seccompProfile</pre>
</div>

### قواعد من عندك

- **ValidatingAdmissionPolicy** (GA 1.30): CEL جوه الـ API server، من غير webhook.
- **Kyverno** / **Gatekeeper**: أقوى: mutate و generate.

```yaml
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata: { name: max-replicas }
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: ["apps"]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["deployments"]
  validations:
    - expression: "object.spec.replicas <= 10"
      message: "replicas must be <= 10"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata: { name: max-replicas-binding }
spec:
  policyName: max-replicas
  validationActions: [Deny]
  matchResources:
    namespaceSelector:
      matchLabels: { env: prod }
```

## 6. NetworkPolicies {#networkpolicies}

الافتراضي: **أي Pod يكلم أي Pod**. Pod واحد اتخرق = الكل قدامه.

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 290" role="img" aria-label="Default deny, then open what you need">
<marker id="m143" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect class="vz-box vz-hw" x="290" y="20" width="140" height="50" rx="3"/><text class="vz-label" x="360" y="50" text-anchor="middle">CoreDNS</text></g>
<g><rect class="vz-box vz-shell" x="40" y="130" width="130" height="50" rx="3"/><text class="vz-label" x="105" y="160" text-anchor="middle">web</text></g>
<g><rect class="vz-box vz-app" x="290" y="130" width="140" height="50" rx="3"/><text class="vz-label" x="360" y="160" text-anchor="middle">api</text></g>
<g><rect class="vz-box vz-kernel" x="540" y="130" width="130" height="50" rx="3"/><text class="vz-label" x="605" y="160" text-anchor="middle">attacker Pod</text></g>
<g data-only="1"><polyline class="vz-arrow" points="170,155 287,155" marker-end="url(#m143)"/></g>
<g data-only="1"><polyline class="vz-arrow" points="540,155 433,155" marker-end="url(#m143)"/></g>
<g data-only="1"><polyline class="vz-arrow" points="360,130 360,73" marker-end="url(#m143)"/></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="240" text-anchor="middle">no policy: everything is allowed</text></g>
<g data-only="2"><path d="M216 141L244 169M244 141L216 169" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="2"><path d="M471 141L499 169M499 141L471 169" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="2"><path d="M346 86L374 114M374 86L346 114" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="240" text-anchor="middle">default-deny-all: even DNS is blocked!</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow-accent vz-dash" points="360,130 360,73" marker-end="url(#m143)"/></g>
<g data-only="3"><path d="M216 141L244 169M244 141L216 169" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="3"><path d="M471 141L499 169M499 141L471 169" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="240" text-anchor="middle">allow-dns</text></g>
<g data-only="4"><polyline class="vz-arrow-accent vz-dash" points="170,155 287,155" marker-end="url(#m143)"/></g>
<g data-only="4"><path d="M471 141L499 169M499 141L471 169" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="240" text-anchor="middle">allow web to api on 8080</text></g>
</svg>
<ol class="mld-captions">
<li>من غير policies كله مفتوح.</li>
<li><b>default-deny</b>: كله اتقفل. والـ DNS كمان، فكل حاجة "مش شغالة".</li>
<li>افتح الـ <b>DNS</b> الأول.</li>
<li>افتح المطلوب بس: web لـ api. الباقي مقفول.</li>
</ol>
</div>

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: default-deny-all, namespace: team-a }
spec:
  podSelector: {}                 # all Pods in the namespace
  policyTypes: [Ingress, Egress]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: allow-dns, namespace: team-a }
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector: {}
          podSelector:
            matchLabels: { k8s-app: kube-dns }
      ports:
        - { protocol: UDP, port: 53 }
        - { protocol: TCP, port: 53 }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: allow-web-to-api, namespace: team-a }
spec:
  podSelector:
    matchLabels: { app: api }
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels: { app: web }
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: monitoring }
      ports:
        - { protocol: TCP, port: 8080 }
```

!!! tip "AND ولا OR؟ شَرطة واحدة بتفرق"
    `namespaceSelector` و `podSelector` تحت **نفس الـ `-`** = الاتنين لازم (AND). كل واحد بـ `-` لوحده = أي واحد فيهم (OR). غلطة هنا ممكن تفتح الـ namespace كله.

محتاج CNI بينفذها: Calico أو Cilium. **مش Flannel.**

<div class="mld-quiz" data-answer="0">
<p class="q">عملت default-deny للـ egress، والـ app بيقول "could not resolve host". ليه؟</p>
<button>قفلت الـ DNS (port 53)</button>
<button>الـ Service اتمسح</button>
<button>CoreDNS وقع</button>
<p class="why">لازم policy تسمح بـ UDP و TCP 53 لـ <code>k8s-app: kube-dns</code>.</p>
</div>

## 7. Supply chain و runtime {#supply-chain}

<span class="exam-tag">CKS</span>

| المرحلة | الأداة |
|---|---|
| Image scanning | **Trivy**, Grype. وقّع الـ pipeline على HIGH / CRITICAL |
| Image صغيرة | distroless، digest ثابت، من غير `:latest` |
| توقيع | **cosign** + Kyverno يتأكد |
| SBOM | Syft, Trivy |
| Admission | registries مسموحة بس، ومفيش privileged |
| Audit | `--audit-policy-file` + `--audit-log-path` |
| Runtime | **Falco**: حد فتح shell جوه container؟ |
| Node | seccomp, AppArmor, **kube-bench** (CIS) |
| Sandbox | RuntimeClass: gVisor أو Kata |

```bash
trivy image --severity HIGH,CRITICAL --exit-code 1 myapp:1.4
kube-bench run --targets master,node
```

```yaml
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata: { name: disallow-latest-tag }
spec:
  rules:
    - name: require-pinned-tag
      match:
        any:
          - resources: { kinds: [Pod] }
      validate:
        failureAction: Enforce
        message: "Images must use a pinned tag, not :latest"
        pattern:
          spec:
            containers:
              - image: "!*:latest"
```

الـ audit policy (المستويات: `None`, `Metadata`, `Request`, `RequestResponse`):

```yaml
apiVersion: audit.k8s.io/v1
kind: Policy
rules:
  - level: Metadata
    resources:
      - group: ""
        resources: ["secrets", "configmaps"]
  - level: RequestResponse
    verbs: ["delete"]
  - level: None
    users: ["system:kube-proxy"]
```

القواعد بتتقري **بالترتيب وأول match بيكسب**. و `Metadata` للـ Secrets علشان القيم ماتتكتبش في الـ log.

## 8. مشاكل هتقابلك

| الحالة | شوف | الحل |
|---|---|---|
| `Forbidden` | `auth can-i ... --as=` | Role صغير في الـ namespace الصح |
| Pod مش واصل لغيره | `get netpol -n <ns>` | allow rule، وماتنساش DNS |
| الـ SA من غير token | `automountServiceAccountToken` | فعّله للـ Pod ده بس |
| Pod اترفض | رسالة الـ apply أو `get events` | صلّح الـ securityContext |

الـ Deployment اتقبل بس مفيش Pods؟ الرفض بيبان في events الـ **ReplicaSet** مش في الـ apply.

## Exercises

??? question "1. ServiceAccount اسمه deployer يقدر يعمل update للـ Deployments في prod بس."
    ```bash
    kubectl -n prod create sa deployer
    kubectl -n prod create role deployer --verb=get,list,update,patch --resource=deployments
    kubectl -n prod create rolebinding deployer --role=deployer --serviceaccount=prod:deployer
    kubectl auth can-i update deployments -n prod --as=system:serviceaccount:prod:deployer
    ```

??? question "2. خلي nginx يشتغل في namespace عليه restricted."
    الـ `nginx` العادي بيبدأ root وعلى port 80. استخدم `nginxinc/nginx-unprivileged` (8080) + الـ securityContext اللي فوق + `emptyDir` على `/tmp`.

??? question "3. NetworkPolicy: كل الـ namespace مقفول إلا من monitoring على port 9090."
    ```yaml
    apiVersion: networking.k8s.io/v1
    kind: NetworkPolicy
    metadata: { name: only-monitoring }
    spec:
      podSelector: {}
      policyTypes: [Ingress]
      ingress:
        - from:
            - namespaceSelector:
                matchLabels: { kubernetes.io/metadata.name: monitoring }
          ports: [{ protocol: TCP, port: 9090 }]
    ```

## Quick recap

- [x] AuthN 401 ← RBAC 403 ← Admission.
- [x] CN = user، O = group. الـ Pods بـ ServiceAccount و token قصير.
- [x] الـ binding بيحدد النطاق. و `auth can-i`.
- [x] non-root · no escalation · RO root FS · drop ALL · seccomp.
- [x] PSA labels بدل PSP.
- [x] default-deny + DNS + المطلوب.
- [x] Trivy · cosign · Kyverno · Falco · kube-bench.

## Resources

- [RBAC](https://kubernetes.io/docs/reference/access-authn-authz/rbac/) · [Pod security standards](https://kubernetes.io/docs/concepts/security/pod-security-standards/) · [Network policies](https://kubernetes.io/docs/concepts/services-networking/network-policies/) · [Network policy editor](https://editor.networkpolicy.io/)

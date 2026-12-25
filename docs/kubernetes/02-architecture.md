---
tags:
  - Kubernetes
  - CKA
---

# Kubernetes Architecture

<span class="exam-tag">CKA</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Control plane** = المخ. **Worker nodes** = الإيدين.
    - كل حاجة بتعدّي على **API server**. وهو **الوحيد** اللي بيكلم **etcd**.
    - Scheduler يختار الـ node، والـ controllers يصلّحوا، والـ **kubelet** ينفذ.
    - أي request بيعدّي: **AuthN ← AuthZ ← Admission ← etcd**.
    - الـ control plane وقع؟ الـ Pods **بتفضل شغالة**، بس مفيش حاجة جديدة بتحصل.

## 1. مين موجود فين؟

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 330" role="img" aria-label="Cluster components">
<marker id="m021" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect x="15" y="15" width="330" height="300" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="25" y="33">control plane</text></g>
<g><rect x="385" y="15" width="320" height="300" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="395" y="33">worker node</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="35" y="130" width="130" height="60" rx="3"/><text class="vz-label" x="100" y="156.5" text-anchor="middle">API server</text><text class="vz-sub" x="100" y="174.5" text-anchor="middle">:6443</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="195" y="45" width="130" height="50" rx="3"/><text class="vz-label" x="260" y="66.5" text-anchor="middle">etcd</text><text class="vz-sub" x="260" y="84.5" text-anchor="middle">:2379</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="125,130 192,75" marker-end="url(#m021)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="195" y="130" width="130" height="60" rx="3"/><text class="vz-label" x="260" y="156.5" text-anchor="middle">Scheduler</text><text class="vz-sub" x="260" y="174.5" text-anchor="middle">which node?</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="195,160 168,160" marker-end="url(#m021)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-shell" x="195" y="225" width="130" height="60" rx="3"/><text class="vz-label" x="260" y="251.5" text-anchor="middle">Controllers</text><text class="vz-sub" x="260" y="269.5" text-anchor="middle">fix differences</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="195,250 130,193" marker-end="url(#m021)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-hw" x="410" y="130" width="120" height="60" rx="3"/><text class="vz-label" x="470" y="156.5" text-anchor="middle">kubelet</text><text class="vz-sub" x="470" y="174.5" text-anchor="middle">node agent</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-hw" x="565" y="45" width="120" height="60" rx="3"/><text class="vz-label" x="625" y="71.5" text-anchor="middle">kube-proxy</text><text class="vz-sub" x="625" y="89.5" text-anchor="middle">Service rules</text></g>
<g data-step="6" class="keep"><rect class="vz-box vz-hw" x="565" y="130" width="120" height="60" rx="3"/><text class="vz-label" x="625" y="156.5" text-anchor="middle">containerd</text><text class="vz-sub" x="625" y="174.5" text-anchor="middle">runtime</text></g>
<g data-step="6" class="keep"><rect class="vz-box vz-app" x="565" y="225" width="120" height="60" rx="3"/><text class="vz-label" x="625" y="260" text-anchor="middle">Pods</text></g>
<g data-step="6" class="keep"><polyline class="vz-arrow" points="530,160 562,160" marker-end="url(#m021)"/></g>
<g data-step="6" class="keep"><polyline class="vz-arrow" points="625,190 625,222" marker-end="url(#m021)"/></g>
<g data-step="5" class="keep"><polyline class="vz-arrow-accent vz-dash" points="410,172 372,172 372,305 100,305 100,193" marker-end="url(#m021)"/></g>
</svg>
<ol class="mld-captions">
<li>الـ <b>API server</b> هو الباب. kubectl والـ controllers والـ kubelets، كلهم بيكلموه هو بس.</li>
<li><b>etcd</b> هو الذاكرة: كل object في الـ cluster متخزن هناك. محدش بيكلمه غير الـ API server.</li>
<li>الـ <b>scheduler</b> بيدوّر على Pods لسه مالهاش node، ويختار لكل واحد أحسن مكان.</li>
<li>الـ <b>controller-manager</b> جواه عشرات الـ loops: Node و ReplicaSet و Deployment و Job و EndpointSlice…</li>
<li>على كل node فيه <b>kubelet</b> بيسأل الـ API server: "إيه المطلوب مني؟". و <b>kube-proxy</b> بيكتب قواعد الشبكة للـ Services.</li>
<li>الـ kubelet بيقول للـ <b>runtime</b> يشغّل الـ containers.</li>
</ol>
</div>

زي المطعم: الـ API server هو **الجرسون** (كله بيعدّي عليه)، و etcd هو **دفتر الطلبات**، والـ scheduler بيوزّع الطلبات على **الطباخين**، والـ kubelet هو **الطباخ**.

### Control plane

| Component | الدور |
|---|---|
| **kube-apiserver** | الباب الوحيد. stateless، فينفع تشغّل منه كذا نسخة |
| **etcd** | key-value store موزّع، مصدر الحقيقة الوحيد |
| **kube-scheduler** | filter ثم score ثم bind — [الدرس 08](08-scheduling-autoscaling.md) |
| **kube-controller-manager** | الـ loops الأساسية |
| **cloud-controller-manager** | الجزء الخاص بالـ cloud: routes و node lifecycle و load balancers |

على kubeadm دول **static Pods** في `/etc/kubernetes/manifests/`.

### Worker node

| Component | الدور |
|---|---|
| **kubelet** | يسجّل الـ node، ويشغّل الـ Pods المطلوبة، ويبلّغ حالتها. **systemd service** مش Pod |
| **kube-proxy** | قواعد iptables / IPVS / nftables علشان الـ Services. Cilium ممكن يستغنى عنه بـ eBPF |
| **runtime** | containerd أو CRI-O، بينزّل الـ images ويشغّلها عن طريق **CRI** (gRPC) |

الـ kubelet بيتكلم 3 "لغات" قياسية: **CRI** للـ runtime، و **CNI** للشبكة، و **CSI** للـ storage.

!!! warning "Docker اتشال من 1.24 (dockershim)"
    الـ kubelet مابقاش بيكلم Docker Engine. الـ images اللي مبنية بـ Docker لسه شغالة عادي لأنها OCI. على الـ node استخدم `crictl ps` و `crictl logs` بدل `docker`.

<div class="mld-quiz" data-answer="2">
<p class="q">مين بيكلم etcd مباشرةً؟</p>
<button>كل الـ control plane components</button>
<button>الـ kubelet</button>
<button>الـ API server بس</button>
<p class="why">علشان كل تعديل يعدّي على authentication و authorization و admission. لو حد وصل لـ etcd مباشرةً، ده معاه الـ cluster كله.</p>
</div>

## 2. إيه اللي بيحصل لما تكتب `kubectl apply`؟

<div class="mld-stepper" data-interval="3800">
<svg viewBox="0 0 720 280" role="img" aria-label="What happens after kubectl apply">
<marker id="m022" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="10" y="30" width="120" height="56" rx="3"/><text class="vz-label" x="70" y="54.5" text-anchor="middle">kubectl</text><text class="vz-sub" x="70" y="72.5" text-anchor="middle">apply deploy.yaml</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="180" y="30" width="130" height="56" rx="3"/><text class="vz-label" x="245" y="54.5" text-anchor="middle">API server</text><text class="vz-sub" x="245" y="72.5" text-anchor="middle">check, then store</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="130,58 177,58" marker-end="url(#m022)"/></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="180" y="140" width="130" height="50" rx="3"/><text class="vz-label" x="245" y="170" text-anchor="middle">etcd</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="245,86 245,137" marker-end="url(#m022)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="370" y="30" width="150" height="56" rx="3"/><text class="vz-label" x="445" y="46" text-anchor="middle">Controllers</text><text class="vz-sub" x="445" y="64" text-anchor="middle">Deployment, RS,</text><text class="vz-sub" x="445" y="82" text-anchor="middle">then 3 Pods</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="310,58 367,58" marker-end="url(#m022)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="570" y="30" width="135" height="56" rx="3"/><text class="vz-label" x="637.5" y="54.5" text-anchor="middle">Scheduler</text><text class="vz-sub" x="637.5" y="72.5" text-anchor="middle">Pod to node-2</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="520,58 567,58" marker-end="url(#m022)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-shell" x="570" y="140" width="135" height="56" rx="3"/><text class="vz-label" x="637.5" y="164.5" text-anchor="middle">kubelet</text><text class="vz-sub" x="637.5" y="182.5" text-anchor="middle">on node-2</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="637,86 637,137" marker-end="url(#m022)"/></g>
<g data-step="6" class="keep"><rect class="vz-box vz-app" x="370" y="140" width="150" height="56" rx="3"/><text class="vz-label" x="445" y="173" text-anchor="middle">Running</text></g>
<g data-step="6" class="keep"><polyline class="vz-arrow" points="570,168 523,168" marker-end="url(#m022)"/></g>
<g data-only="6"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="250" text-anchor="middle">each step only talks to the API server</text></g>
</svg>
<ol class="mld-captions">
<li>الـ YAML بيتحول لـ HTTPS request.</li>
<li>الـ API server بيتأكد إنت مين ومسموح لك، وبعدين يخزّن الـ Deployment في etcd. <b>كده الأمر بتاعك خلص</b>.</li>
<li>الـ Deployment controller شاف object جديد فعمل ReplicaSet، والـ ReplicaSet controller عمل 3 Pods. لسه مجرد سطور في etcd.</li>
<li>الـ scheduler شاف Pods من غير node، واختار لكل واحد.</li>
<li>الـ kubelet على node-2 شاف إن فيه Pod بقى بتاعه.</li>
<li>نزّل الـ image وشغّلها وبلّغ إنها Running. ولا واحد كلم التاني مباشرةً.</li>
</ol>
</div>

علشان كده `apply` بيرد في ثانية، والـ Pods لسه بتقوم بعدها.

### الـ request جوه الـ API server

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 170" role="img" aria-label="API server request flow">
<marker id="m023" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="15" y="50" width="140" height="66" rx="3"/><text class="vz-label" x="85" y="71" text-anchor="middle">Authentication</text><text class="vz-sub" x="85" y="89" text-anchor="middle">who are you?</text><text class="vz-sub" x="85" y="107" text-anchor="middle">else 401</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="200" y="50" width="140" height="66" rx="3"/><text class="vz-label" x="270" y="71" text-anchor="middle">Authorization</text><text class="vz-sub" x="270" y="89" text-anchor="middle">allowed? RBAC</text><text class="vz-sub" x="270" y="107" text-anchor="middle">else 403</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="155,83 197,83" marker-end="url(#m023)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="385" y="50" width="150" height="66" rx="3"/><text class="vz-label" x="460" y="71" text-anchor="middle">Admission</text><text class="vz-sub" x="460" y="89" text-anchor="middle">mutate, then</text><text class="vz-sub" x="460" y="107" text-anchor="middle">validate</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="340,83 382,83" marker-end="url(#m023)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="580" y="50" width="120" height="66" rx="3"/><text class="vz-label" x="640" y="79.5" text-anchor="middle">etcd</text><text class="vz-sub" x="640" y="97.5" text-anchor="middle">saved</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="535,83 577,83" marker-end="url(#m023)"/></g>
</svg>
<ol class="mld-captions">
<li><b>مين؟</b> client certificate أو token أو OIDC. مش عارفينك → <code>401 Unauthorized</code>.</li>
<li><b>مسموح لك؟</b> غالباً RBAC. لأ → <code>403 Forbidden</code>.</li>
<li><b>الطلب نفسه مقبول؟</b> الأول mutating (بيعدّل، زي حقن sidecar) وبعدين validating (بيرفض): Pod Security و ResourceQuota و Kyverno.</li>
<li>عدّى؟ اتخزن.</li>
</ol>
</div>

## 3. etcd

- Consistent key-value store بـ **Raft**. الـ ports: **2379** للـ clients و **2380** بين الـ members.
- عددهم **فردي**: 3 أو 5. الأغلبية (quorum) = ⌊n/2⌋+1.

| Members | Quorum | يستحمل وقوع |
|---|---|---|
| 1 | 1 | 0 |
| 3 | 2 | **1** |
| 4 | 3 | 1 (زي الـ 3 بالظبط!) |
| 5 | 3 | **2** |

اعمل له backup بانتظام — [الدرس 17](17-maintenance.md).

<div class="mld-quiz" data-answer="0">
<p class="q">الـ control plane كله وقع. الـ website بتاعك اللي على الـ worker nodes؟</p>
<button>لسه شغال</button>
<button>وقع معاه</button>
<button>هيقف بعد 5 دقايق</button>
<p class="why">الـ kubelet والـ containers وقواعد kube-proxy موجودين على الـ node. بس لو Pod على node وقعت محدش هينقله، ومش هتعرف تعمل deploy.</p>
</div>

## 4. Ports تحفظها للـ CKA

| Port | مين |
|---|---|
| 6443 | kube-apiserver |
| 2379-2380 | etcd |
| 10250 | kubelet |
| 10257 | controller-manager |
| 10259 | scheduler |
| 30000-32767 | NodePort |

## Exercises

??? question "1. Pod فضل Pending ومفيش أي Events عليه خالص. تشك في مين؟"
    الـ **scheduler** نفسه واقع. لو كان شغال ومش لاقي مكان، كان هيكتب `FailedScheduling`. شوف `kubectl -n kube-system get pods` و `/etc/kubernetes/manifests/kube-scheduler.yaml`.

??? question "2. عملت Deployment والـ Deployment ظهر، بس مفيش ReplicaSet ولا Pods. مين واقع؟"
    الـ **kube-controller-manager**. هو اللي بيحوّل Deployment لـ ReplicaSet لـ Pods.

??? question "3. الـ kubectl نفسه مش راد (connection refused على 6443). تعمل إيه من على الـ node؟"
    `crictl ps -a | grep apiserver` وبعدين `crictl logs <id>`، و `journalctl -u kubelet`. غالباً غلطة في `/etc/kubernetes/manifests/kube-apiserver.yaml`.

## Quick recap

- [x] API server (الباب) · etcd (الذاكرة) · scheduler (المكان) · controllers (التصليح).
- [x] الـ node: kubelet · kube-proxy · runtime.
- [x] AuthN (401) ← AuthZ (403) ← Admission ← etcd.
- [x] etcd فردي. 3 يستحمل 1، و 5 يستحمل 2.
- [x] dockershim اتشال في 1.24 → `crictl`.

## Resources

- [Cluster components](https://kubernetes.io/docs/concepts/overview/components/) · [Ports and protocols](https://kubernetes.io/docs/reference/networking/ports-and-protocols/)

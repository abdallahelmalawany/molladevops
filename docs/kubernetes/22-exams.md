---
tags:
  - Kubernetes
  - CKA
  - CKS
  - Exam guide
---

# CKA / CKS Exam Guide

!!! abstract "الامتحان في سطرين"
    ساعتين، عملي 100% على terminal حقيقي، حوالي 15–20 task. الـ CKA بـ **66%** والـ CKS بـ **67%**، والـ CKS محتاج CKA سارية.

!!! warning "راجع قبل ما تحجز"
    الأسعار والنسب بتتغير: [CKA](https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/) · [CKS](https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist/) · [المنهج الرسمي](https://github.com/cncf/curriculum).

## 1. المعلومات

| | CKA | CKS |
|---|---|---|
| الشكل | عملي، online proctored | نفسه |
| المدة | ساعتين | ساعتين |
| Tasks | ~15–20 | ~15–20 |
| النجاح | **66%** | **67%** |
| السعر | حوالي 445$ ومعاه إعادة مجانية و 2 killer.sh | نفسه |
| الصلاحية | سنتين | سنتين |
| شرط | مفيش | **CKA سارية** |
| المسموح تفتحه | kubernetes.io/docs و /blog | + docs الأدوات (Falco, Trivy, AppArmor…) |

## 2. CKA: المنهج فين؟

| Domain | % | الدروس |
|---|---|---|
| **Troubleshooting** | 30 | [16](16-observability-troubleshooting.md) · [Pods](05-pods-workloads.md#troubleshooting) · [Services](07-services-ingress-gateway.md#troubleshooting) |
| **Architecture, Installation & Configuration** | 25 | [02](02-architecture.md) · [03](03-cluster-setup.md) · [17](17-maintenance.md) · [RBAC](14-security.md#rbac) · [13](13-helm-kustomize-crds.md) |
| **Services & Networking** | 20 | [06](06-networking.md) · [07](07-services-ingress-gateway.md) · [NetworkPolicy](14-security.md#networkpolicies) |
| **Workloads & Scheduling** | 15 | [05](05-pods-workloads.md) · [08](08-scheduling-autoscaling.md) · [09](09-jobs-cronjobs.md) · [10](10-configuration.md) |
| **Storage** | 10 | [11](11-storage.md) · [12](12-statefulsets.md) |

## 3. CKS: المنهج فين؟

| Domain | % | إيه |
|---|---|---|
| **Cluster Setup** | 15 | NetworkPolicies، kube-bench، Ingress TLS، node metadata، verify binaries — [14](14-security.md) |
| **Cluster Hardening** | 15 | RBAC، ServiceAccounts، API access، upgrades — [14](14-security.md) · [17](17-maintenance.md) |
| **System Hardening** | 10 | host صغير، IAM، seccomp، AppArmor |
| **Microservice Vulnerabilities** | 20 | SecurityContext، PSA، [encryption at rest](10-configuration.md)، RuntimeClass، mTLS |
| **Supply Chain** | 20 | images صغيرة، SBOM، Trivy، cosign، admission — [14](14-security.md#supply-chain) |
| **Monitoring & Runtime** | 20 | audit logs، Falco، immutable containers |

## 4. يوم الامتحان

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 210" role="img" aria-label="How to spend two hours">
<marker id="m221" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="20" y="60" width="150" height="60" rx="3"/><text class="vz-label" x="95" y="86.5" text-anchor="middle">0 to 70 min</text><text class="vz-sub" x="95" y="104.5" text-anchor="middle">easy tasks first</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="200" y="60" width="150" height="60" rx="3"/><text class="vz-label" x="275" y="86.5" text-anchor="middle">70 to 105 min</text><text class="vz-sub" x="275" y="104.5" text-anchor="middle">the flagged ones</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,90 197,90" marker-end="url(#m221)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="380" y="60" width="150" height="60" rx="3"/><text class="vz-label" x="455" y="86.5" text-anchor="middle">105 to 120</text><text class="vz-sub" x="455" y="104.5" text-anchor="middle">verify everything</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="350,90 377,90" marker-end="url(#m221)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="175" text-anchor="middle">stuck for 6 minutes? flag it and move on</text></g>
</svg>
<ol class="mld-captions">
<li>أول لفة: السهل كله. نقط مضمونة.</li>
<li>تاني لفة: اللي علّمت عليه.</li>
<li>الآخر: راجع كل task بـ get و describe.</li>
<li>فيه <b>partial credit</b>، والوقت هو العدو. 6 دقايق ومفيش؟ علّم وكمّل.</li>
</ol>
</div>

- **الـ context الأول.** كل سؤال بيقولك أنهي cluster. غلط فيه = صفر.
- **الـ namespace** في كل سؤال.
- `--dry-run=client -o yaml`، ماتكتبش من الصفر.
- عملت `ssh` لـ node؟ اعمل **`exit`** قبل اللي بعده.
- في `~/.vimrc`: `set expandtab tabstop=2 shiftwidth=2`. و `:set paste` قبل ما تلزق.
- Bookmarks: kubeadm upgrade، etcd backup، NetworkPolicy، PV/PVC، Gateway API، RBAC، audit policy.

## 5. اتمرّن على دول

**CKA**

- [ ] etcd save و restore
- [ ] kubeadm upgrade: control plane و worker
- [ ] node NotReady (kubelet, containerd, certificates)
- [ ] static Pod manifest مكسور
- [ ] RBAC لـ user و ServiceAccount
- [ ] NetworkPolicy بـ pod و namespace selectors
- [ ] Service، Ingress، HTTPRoute
- [ ] PV / PVC / StorageClass
- [ ] nodeSelector، affinity، taints
- [ ] sidecar / init، resources، probes
- [ ] HPA، PDB، PriorityClass
- [ ] Helm، Kustomize، CRDs

**CKS**

- [ ] PSA + Pod يعدّي `restricted`
- [ ] SecurityContext، seccomp، AppArmor
- [ ] encryption at rest
- [ ] audit policy + تفعيلها
- [ ] Falco: مين الـ Pod اللي عمل كده؟
- [ ] Trivy: امسح اللي عليه CRITICAL
- [ ] ImagePolicyWebhook / admission
- [ ] RuntimeClass (gVisor)
- [ ] kube-bench وتصليح الـ findings
- [ ] SA token automount و RBAC أصغر

## 6. اختبر نفسك

<div class="mld-quiz" data-answer="1">
<p class="q">1. API server وقع بعد ما عدّلت الـ manifest. kubectl مش شغال. أول أمر؟</p>
<button><code>kubectl describe</code></button>
<button><code>crictl ps -a | grep apiserver</code> وبعدين <code>crictl logs</code></button>
<button><code>kubeadm reset</code></button>
<p class="why">ولو الـ container ماظهرش أصلاً، يبقى الـ YAML نفسه غلط: <code>journalctl -u kubelet</code>.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">2. drain بيقول cannot delete DaemonSet-managed Pods. تزوّد إيه؟</p>
<button><code>--force</code></button>
<button><code>--ignore-daemonsets</code></button>
<button><code>--grace-period=0</code></button>
<p class="why">الـ DaemonSet هيرجّعهم على طول، فالـ drain بيتجاهلهم.</p>
</div>

<div class="mld-quiz" data-answer="2">
<p class="q">3. عايز Pod على node معينة عليها taint <code>gpu=true:NoSchedule</code>. محتاج إيه؟</p>
<button>toleration بس</button>
<button>nodeSelector بس</button>
<button>الاتنين</button>
<p class="why">toleration يسمح، و nodeSelector أو affinity يوجّه.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">4. (CKS) Secret متخزن في etcd من قبل ما تشغّل encryption. دلوقتي؟</p>
<button>اتشفّر لوحده</button>
<button>لسه plain text لحد ما تعيد كتابته</button>
<button>اتمسح</button>
<p class="why"><code>kubectl get secrets -A -o json | kubectl replace -f -</code></p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">5. PVC من غير <code>storageClassName</code> ومفيش default class. الحالة؟</p>
<button>Bound لأي PV</button>
<button>Pending، إلا لو فيه PV من غير class مناسب</button>
<button>Error</button>
<p class="why">من غير class مفيش dynamic provisioning، وبيستنى PV يدوي.</p>
</div>

## مصادر التدريب

- **killer.sh**: جلستين مع التذكرة، وأصعب من الامتحان. خد الأولى قبل الامتحان بأسبوعين والتانية بيومين.
- **Killercoda**: سيناريوهات مجانية.
- [الـ labs هنا](20-labs.md) و [Cheat sheet](21-cheatsheet.md).

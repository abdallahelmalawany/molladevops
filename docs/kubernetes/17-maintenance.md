---
tags:
  - Kubernetes
  - CKA
---

# Cluster Maintenance

<span class="exam-tag">CKA</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **cordon** = مفيش جديد. **drain** = فضّيها. **uncordon** = رجّعها.
    - etcd backup: `etcdctl snapshot save`. والـ restore: **`etcdutl`** في فولدر **جديد**.
    - Upgrade: **minor واحد**، control plane الأول، وبعدين worker worker.
    - certificates بتاعة kubeadm **سنة واحدة**.

## 1. صيانة node

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 250" role="img" aria-label="cordon, drain, uncordon">
<marker id="m171" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect x="30" y="40" width="300" height="140" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="40" y="58">node-1</text></g>
<g><rect x="390" y="40" width="300" height="140" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="400" y="58">node-2</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="60" y="80" width="110" height="50" rx="3"/><text class="vz-label" x="115" y="110" text-anchor="middle">web-1</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="190" y="80" width="110" height="50" rx="3"/><text class="vz-label" x="245" y="110" text-anchor="middle">web-2</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="420" y="80" width="110" height="50" rx="3"/><text class="vz-label" x="475" y="110" text-anchor="middle">web-3</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="60" y="80" width="110" height="50" rx="3"/><text class="vz-label" x="115" y="110" text-anchor="middle">web-1</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="190" y="80" width="110" height="50" rx="3"/><text class="vz-label" x="245" y="110" text-anchor="middle">web-2</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="420" y="80" width="110" height="50" rx="3"/><text class="vz-label" x="475" y="110" text-anchor="middle">web-3</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="180" y="205" text-anchor="middle">cordoned: no new Pods</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="420" y="80" width="80" height="50" rx="3"/><text class="vz-label" x="460" y="110" text-anchor="middle">web-3</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="510" y="80" width="80" height="50" rx="3"/><text class="vz-label" x="550" y="110" text-anchor="middle">web-1b</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="600" y="80" width="80" height="50" rx="3"/><text class="vz-label" x="640" y="110" text-anchor="middle">web-2b</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="180" y="205" text-anchor="middle">drained: safe to reboot</text></g>
<g data-only="4"><rect class="vz-box vz-app" x="420" y="80" width="80" height="50" rx="3"/><text class="vz-label" x="460" y="110" text-anchor="middle">web-3</text></g>
<g data-only="4"><rect class="vz-box vz-app" x="510" y="80" width="80" height="50" rx="3"/><text class="vz-label" x="550" y="110" text-anchor="middle">web-1b</text></g>
<g data-only="4"><rect class="vz-box vz-app" x="600" y="80" width="80" height="50" rx="3"/><text class="vz-label" x="640" y="110" text-anchor="middle">web-2b</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="180" y="205" text-anchor="middle">uncordoned, but still empty</text></g>
</svg>
<ol class="mld-captions">
<li>شغال عادي.</li>
<li><b>cordon</b>: اللي عليها يفضل، ومفيش جديد ييجي.</li>
<li><b>drain</b> = cordon + طرد بأدب (بيحترم الـ PDB). الـ controllers عملت بدالهم على node تانية.</li>
<li><b>uncordon</b>: رجعت، بس الـ Pods <b>مابترجعش لوحدها</b>. الجديد بس اللي ممكن ييجي عليها.</li>
</ol>
</div>

| Command | |
|---|---|
| `kubectl cordon <node>` | مفيش scheduling |
| `kubectl drain <node> --ignore-daemonsets --delete-emptydir-data` | cordon + طرد |
| `kubectl uncordon <node>` | رجّعها |

- Pod من غير controller بيوقّف الـ drain. `--force` بيمسحه **نهائي**.
- الـ drain واقف؟ غالباً **PDB** مش سامح.

## 2. etcd backup و restore

ده الجزء الوحيد في الـ control plane اللي فيه داتا. ضاع = الـ cluster ضاع. ومضمون تقريباً في الـ CKA.

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 250" role="img" aria-label="etcd snapshot and restore">
<marker id="m172" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="20" y="40" width="160" height="60" rx="3"/><text class="vz-label" x="100" y="66.5" text-anchor="middle">etcd</text><text class="vz-sub" x="100" y="84.5" text-anchor="middle">/var/lib/etcd</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="270" y="40" width="170" height="60" rx="3"/><text class="vz-label" x="355" y="66.5" text-anchor="middle">snapshot file</text><text class="vz-sub" x="355" y="84.5" text-anchor="middle">etcd-snap.db</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="180,70 267,70" marker-end="url(#m172)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="355" y="130" text-anchor="middle">etcdctl snapshot save</text></g>
<g data-only="3"><path d="M86 56L114 84M114 56L86 84" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="355" y="130" text-anchor="middle">someone deleted a namespace</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="520" y="40" width="180" height="60" rx="3"/><text class="vz-label" x="610" y="66.5" text-anchor="middle">/var/lib/etcd-restore</text><text class="vz-sub" x="610" y="84.5" text-anchor="middle">NEW directory</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="440,70 517,70" marker-end="url(#m172)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="355" y="130" text-anchor="middle">etcdutl snapshot restore</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-shell" x="270" y="165" width="260" height="56" rx="3"/><text class="vz-label" x="400" y="189.5" text-anchor="middle">manifests/etcd.yaml</text><text class="vz-sub" x="400" y="207.5" text-anchor="middle">hostPath: /var/lib/etcd-restore</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="610,100 533,180" marker-end="url(#m172)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="120" y="200" text-anchor="middle">kubelet restarts etcd</text></g>
</svg>
<ol class="mld-captions">
<li>etcd فيه كل حاجة عن الـ cluster.</li>
<li><b>save</b>: نسخة في ملف. احفظها بره السيرفر.</li>
<li>كارثة.</li>
<li><b>restore</b> في فولدر <b>جديد</b>، مش فوق القديم.</li>
<li>وتقول لـ etcd يستخدم الفولدر الجديد. الـ kubelet هيعيد تشغيله لوحده.</li>
</ol>
</div>

الأول هات مسارات الـ certificates (في الامتحان ممكن تختلف):

```bash
kubectl -n kube-system describe pod etcd-<node> | grep -E 'cert|key|trusted|listen-client'
# or: cat /etc/kubernetes/manifests/etcd.yaml
```

```bash
# Save
ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 \
  --cacert=/etc/kubernetes/pki/etcd/ca.crt \
  --cert=/etc/kubernetes/pki/etcd/server.crt \
  --key=/etc/kubernetes/pki/etcd/server.key \
  snapshot save /backup/etcd-snap.db

# Verify
etcdutl snapshot status /backup/etcd-snap.db -w table

# Restore into a NEW directory
etcdutl snapshot restore /backup/etcd-snap.db --data-dir /var/lib/etcd-restore

# Point etcd at it: edit /etc/kubernetes/manifests/etcd.yaml
#   volumes -> hostPath path: /var/lib/etcd  ->  /var/lib/etcd-restore
# kubelet recreates the static Pod; wait, then:
kubectl get pods -A
```

`etcdctl snapshot restore` و `status` بقوا deprecated ← **`etcdutl`**.

على **EKS** مفيش وصول لـ etcd. استخدم **Velero** للـ objects والـ volumes.

<div class="mld-quiz" data-answer="1">
<p class="q">عملت restore والـ cluster لسه بالداتا الجديدة مش القديمة. نسيت إيه؟</p>
<button><code>kubeadm init</code></button>
<button>تغيّر الـ <code>hostPath</code> في <code>/etc/kubernetes/manifests/etcd.yaml</code></button>
<button>تمسح الـ snapshot</button>
<p class="why">الـ restore عمل فولدر جديد. etcd لسه بيقرا من <code>/var/lib/etcd</code> لحد ما تغيّر الـ manifest.</p>
</div>

## 3. Upgrade بـ kubeadm

- **minor واحد كل مرة**: 1.34 ← 1.35 ← 1.36.
- **control plane الأول**.
- الـ kubelet ممكن يبقى أقدم من الـ API server لحد **3 minors**، و**عمره ما يبقى أحدث**.
- راجع الـ APIs اللي اتشالت الأول.

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 220" role="img" aria-label="Upgrade order">
<marker id="m173" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="20" y="60" width="150" height="70" rx="3"/><text class="vz-label" x="95" y="83" text-anchor="middle">cp-1</text><text class="vz-sub" x="95" y="101" text-anchor="middle">kubeadm upgrade</text><text class="vz-sub" x="95" y="119" text-anchor="middle">apply</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="200" y="60" width="150" height="70" rx="3"/><text class="vz-label" x="275" y="83" text-anchor="middle">cp-2, cp-3</text><text class="vz-sub" x="275" y="101" text-anchor="middle">kubeadm upgrade</text><text class="vz-sub" x="275" y="119" text-anchor="middle">node</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,95 197,95" marker-end="url(#m173)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="380" y="60" width="150" height="70" rx="3"/><text class="vz-label" x="455" y="83" text-anchor="middle">worker-1</text><text class="vz-sub" x="455" y="101" text-anchor="middle">drain, upgrade,</text><text class="vz-sub" x="455" y="119" text-anchor="middle">uncordon</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="350,95 377,95" marker-end="url(#m173)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="560" y="60" width="150" height="70" rx="3"/><text class="vz-label" x="635" y="83" text-anchor="middle">worker-2</text><text class="vz-sub" x="635" y="101" text-anchor="middle">same, after</text><text class="vz-sub" x="635" y="119" text-anchor="middle">worker-1 is Ready</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="530,95 557,95" marker-end="url(#m173)"/></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="180" text-anchor="middle">kubeadm first, then kubelet and kubectl</text></g>
</svg>
<ol class="mld-captions">
<li>أول control plane: <code>kubeadm upgrade apply</code>، وبعدين الـ kubelet.</li>
<li>باقي الـ control planes: <code>kubeadm upgrade node</code>.</li>
<li>الـ workers <b>واحد واحد</b>: drain ثم upgrade ثم uncordon.</li>
<li>استنى الأول يبقى Ready قبل التاني.</li>
</ol>
</div>

```bash
# --- Control plane node ---
# 1. Switch the pkgs.k8s.io repo to the target minor (edit /etc/apt/sources.list.d/kubernetes.list)
sudo apt-get update
sudo apt-mark unhold kubeadm && sudo apt-get install -y kubeadm='1.35.*' && sudo apt-mark hold kubeadm
sudo kubeadm upgrade plan
sudo kubeadm upgrade apply v1.35.x          # additional control-plane nodes: sudo kubeadm upgrade node

kubectl drain cp-1 --ignore-daemonsets
sudo apt-mark unhold kubelet kubectl && sudo apt-get install -y kubelet='1.35.*' kubectl='1.35.*' && sudo apt-mark hold kubelet kubectl
sudo systemctl daemon-reload && sudo systemctl restart kubelet
kubectl uncordon cp-1

# --- Each worker, one at a time ---
kubectl drain worker-1 --ignore-daemonsets --delete-emptydir-data
# on worker-1:
sudo apt-get install -y kubeadm='1.35.*' && sudo kubeadm upgrade node
sudo apt-get install -y kubelet='1.35.*' && sudo systemctl daemon-reload && sudo systemctl restart kubelet
# back on the control plane:
kubectl uncordon worker-1
kubectl get nodes
```

على الـ worker كمان اعمل `apt-mark unhold` قبل الـ install و `hold` بعده. وعلى EKS نفس الترتيب: control plane ← node groups ← add-ons.

## 4. Certificates

سنة واحدة (والـ CA عشر سنين). `kubeadm upgrade apply` بيجددهم. cluster ماتعملهوش upgrade من سنة؟ هتصحى تلاقي `x509: certificate has expired`.

```bash
sudo kubeadm certs check-expiration
sudo kubeadm certs renew all
# then restart control-plane static Pods (move manifests out and back, or restart kubelet)
openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -text | grep -A2 Validity
```

## Exercises

??? question "1. خد snapshot وتأكد إنه سليم."
    ```bash
    etcdctl --endpoints=https://127.0.0.1:2379 \
      --cacert=/etc/kubernetes/pki/etcd/ca.crt \
      --cert=/etc/kubernetes/pki/etcd/server.crt \
      --key=/etc/kubernetes/pki/etcd/server.key \
      snapshot save /backup/snap.db
    etcdutl snapshot status /backup/snap.db -w table
    ```

??? question "2. الـ cluster على 1.33 وعايز 1.36."
    3 upgrades كاملة: 1.34 ثم 1.35 ثم 1.36. كل مرة غيّر الـ repo في `pkgs.k8s.io` للـ minor الجديد.

<div class="mld-quiz" data-answer="1">
<p class="q">الـ API server 1.36. أنهي kubelet مسموح؟</p>
<button>1.37</button>
<button>1.34</button>
<button>1.31</button>
<p class="why">لحد 3 minors أقدم (1.33) وعمره ما يبقى أحدث.</p>
</div>

## Quick recap

- [x] cordon / drain / uncordon. والـ Pods مابترجعش لوحدها.
- [x] `etcdctl save` ← `etcdutl restore --data-dir <new>` ← عدّل الـ manifest.
- [x] minor واحد، control plane الأول.
- [x] `kubeadm certs check-expiration` و `renew all`.

## Resources

- [Upgrading kubeadm clusters](https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/) · [Operating etcd](https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/) · [Version skew policy](https://kubernetes.io/releases/version-skew-policy/)

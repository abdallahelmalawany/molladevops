---
tags:
  - Kubernetes
  - CKA
---

# Environment & Cluster Setup

<span class="exam-tag">CKA</span>

!!! abstract "الدرس ده في 30 ثانية"
    - بتذاكر على جهازك؟ **kind**. في دقيقة عندك 3 nodes.
    - بتبني cluster على VMs؟ **kubeadm**، وده اللي في الـ CKA.
    - الترتيب: prerequisites ← `kubeadm init` ← kubeconfig ← **CNI** ← `kubeadm join`.
    - الـ nodes بتفضل **NotReady** لحد ما تسطّب CNI.

## 1. تختار إيه؟

| Method | لمين |
|---|---|
| **kind** | تجربة سريعة، multi-node، و CI |
| **Minikube** | تعلّم على node واحدة مع add-ons |
| **k3s / k3d / RKE2** | خفيف أو hardened: edge و on-prem |
| **kubeadm** | cluster بتاعك على VMs — **الـ CKA** |
| **EKS / GKE / AKS** | production من غير ما تشيل هم الـ control plane |

=== "kind"

    ```bash
    # Install: https://kind.sigs.k8s.io
    cat <<EOF > kind.yaml
    kind: Cluster
    apiVersion: kind.x-k8s.io/v1alpha4
    nodes:
      - role: control-plane
      - role: worker
      - role: worker
    EOF
    kind create cluster --name lab --config kind.yaml
    kubectl get nodes
    kind delete cluster --name lab
    ```

=== "Minikube"

    ```bash
    curl -LO https://storage.googleapis.com/minikube/releases/latest/minikube-linux-amd64
    sudo install minikube-linux-amd64 /usr/local/bin/minikube
    minikube start --driver=docker
    minikube status
    minikube addons enable metrics-server
    minikube dashboard
    ```

## 2. kubeadm

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 260" role="img" aria-label="kubeadm cluster creation">
<marker id="m031" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="15" y="40" width="200" height="70" rx="3"/><text class="vz-label" x="115" y="63" text-anchor="middle">Every node</text><text class="vz-sub" x="115" y="81" text-anchor="middle">swap off, sysctl</text><text class="vz-sub" x="115" y="99" text-anchor="middle">containerd, kubelet</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="260" y="40" width="200" height="70" rx="3"/><text class="vz-label" x="360" y="71.5" text-anchor="middle">control plane</text><text class="vz-sub" x="360" y="89.5" text-anchor="middle">kubeadm init</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="215,75 257,75" marker-end="url(#m031)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="505" y="40" width="200" height="70" rx="3"/><text class="vz-label" x="605" y="71.5" text-anchor="middle">Install a CNI</text><text class="vz-sub" x="605" y="89.5" text-anchor="middle">Calico / Cilium</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="460,75 502,75" marker-end="url(#m031)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="260" y="160" width="200" height="70" rx="3"/><text class="vz-label" x="360" y="191.5" text-anchor="middle">worker nodes</text><text class="vz-sub" x="360" y="209.5" text-anchor="middle">kubeadm join</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="360,110 360,157" marker-end="url(#m031)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="140" text-anchor="middle">NotReady</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="605" y="140" text-anchor="middle">now Ready</text></g>
</svg>
<ol class="mld-captions">
<li>على <b>كل</b> node: اقفل الـ swap، وشغّل الـ kernel modules، وسطّب containerd و kubelet و kubeadm.</li>
<li>على node واحدة: <code>kubeadm init</code>. بيعمل الـ certificates والـ static Pods. الحالة <b>NotReady</b>، وده طبيعي.</li>
<li>سطّب <b>CNI</b> علشان الـ Pods يبقى ليها شبكة. دلوقتي Ready.</li>
<li>على كل worker: أمر الـ <code>join</code> اللي طبعه init.</li>
</ol>
</div>

### الـ prerequisites (كل node)

```bash
# 1. Disable swap (or configure kubelet to tolerate it)
sudo swapoff -a && sudo sed -i '/ swap / s/^/#/' /etc/fstab

# 2. Kernel modules & sysctl
cat <<EOF | sudo tee /etc/modules-load.d/k8s.conf
overlay
br_netfilter
EOF
sudo modprobe overlay && sudo modprobe br_netfilter
cat <<EOF | sudo tee /etc/sysctl.d/k8s.conf
net.bridge.bridge-nf-call-iptables  = 1
net.bridge.bridge-nf-call-ip6tables = 1
net.ipv4.ip_forward                 = 1
EOF
sudo sysctl --system

# 3. containerd with systemd cgroup driver
sudo apt-get install -y containerd
sudo mkdir -p /etc/containerd
containerd config default | sudo tee /etc/containerd/config.toml
sudo sed -i 's/SystemdCgroup = false/SystemdCgroup = true/' /etc/containerd/config.toml
sudo systemctl restart containerd

# 4. kubeadm, kubelet, kubectl from pkgs.k8s.io (same minor version)
K8S=v1.35
curl -fsSL https://pkgs.k8s.io/core:/stable:/$K8S/deb/Release.key | \
  sudo gpg --dearmor -o /etc/apt/keyrings/kubernetes-apt-keyring.gpg
echo "deb [signed-by=/etc/apt/keyrings/kubernetes-apt-keyring.gpg] https://pkgs.k8s.io/core:/stable:/$K8S/deb/ /" | \
  sudo tee /etc/apt/sources.list.d/kubernetes.list
sudo apt-get update && sudo apt-get install -y kubelet kubeadm kubectl
sudo apt-mark hold kubelet kubeadm kubectl
```

ليه كل دي؟

- **swap off**: الـ kubelet محتاج يحسب الـ memory صح. (النسخ الجديدة بتدعمه بإعدادات، بس القفل لسه الطريقة العادية.)
- **`br_netfilter` و `ip_forward`**: علشان iptables تشوف traffic الـ Pods والـ node توصّله.
- **`SystemdCgroup = true`**: الـ kubelet والـ runtime لازم يستخدموا نفس الـ cgroup driver. الفرق بينهم بيعمل restarts غريبة.

!!! warning "الـ repo القديم مات"
    `apt.kubernetes.io` و `yum.kubernetes.io` اتقفلوا. استخدم **`pkgs.k8s.io`**، وكل minor ليه repo لوحده.

### الـ control plane

```bash
sudo kubeadm init --pod-network-cidr=192.168.0.0/16   # match your CNI's default

mkdir -p $HOME/.kube
sudo cp /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config

# Install a CNI (nodes stay NotReady until you do)
kubectl apply -f https://raw.githubusercontent.com/projectcalico/calico/v3.30.0/manifests/calico.yaml
```

### الـ workers

```bash
# Printed by kubeadm init; regenerate any time:
kubeadm token create --print-join-command

# On each worker:
sudo kubeadm join <control-plane-ip>:6443 --token <token> \
  --discovery-token-ca-cert-hash sha256:<hash>
```

<div class="mld-term" data-title="بعد init وقبل وبعد الـ CNI" data-prompt="$">
<pre class="cmd">kubectl get nodes</pre>
<pre class="out">NAME     STATUS     ROLES           AGE   VERSION
cp-1     NotReady   control-plane   40s   v1.35.0</pre>
<pre class="note">مفيش CNI لسه</pre>
<pre class="cmd">kubectl apply -f calico.yaml</pre>
<pre class="cmd">kubectl get nodes</pre>
<pre class="out">NAME     STATUS   ROLES           AGE     VERSION
cp-1     Ready    control-plane   2m10s   v1.35.0</pre>
</div>

### kubeadm بيعمل إيه في السيرفر؟

| Path | فيه إيه |
|---|---|
| `/etc/kubernetes/manifests/` | الـ static Pods: apiserver, controller-manager, scheduler, etcd |
| `/etc/kubernetes/pki/` | الـ CA والـ certificates |
| `/etc/kubernetes/admin.conf` | الـ admin kubeconfig |
| `/var/lib/kubelet/config.yaml` | إعدادات الـ kubelet |

مع kubeadm **إنت** مسؤول عن الـ VMs والـ patching والـ certificates والـ etcd backups والـ upgrades.

<div class="mld-quiz" data-answer="1">
<p class="q">عملت <code>kubeadm init</code> والـ node فضلت NotReady. أول حاجة تشك فيها؟</p>
<button>الـ firewall</button>
<button>مفيش CNI متسطّب</button>
<button>محتاج restart</button>
<p class="why"><code>kubectl describe node</code> هيقول <code>cni plugin not initialized</code>. سطّب Calico أو Cilium.</p>
</div>

## 3. High availability

- 3 control-plane nodes ورا load balancer:
  `kubeadm init --control-plane-endpoint "lb:6443" --upload-certs`
- الباقي: `kubeadm join ... --control-plane --certificate-key <key>`
- etcd يا **stacked** (على نفس الـ nodes، أسهل) يا **external** (لوحده، أأمن وأغلى).

## Exercises

??? question "1. ضاع منك أمر الـ join."
    `kubeadm token create --print-join-command` على الـ control plane. الـ token بيعيش 24 ساعة.

??? question "2. اعمل kind cluster فيه 3 control planes و 2 workers."
    ```yaml
    kind: Cluster
    apiVersion: kind.x-k8s.io/v1alpha4
    nodes:
      - role: control-plane
      - role: control-plane
      - role: control-plane
      - role: worker
      - role: worker
    ```
    `kind create cluster --name ha --config kind.yaml` — وبيعمل load balancer قدامهم لوحده.

## Quick recap

- [x] kind للتجربة، kubeadm للـ CKA، managed للـ production.
- [x] swap off · `br_netfilter` · `ip_forward=1` · `SystemdCgroup = true` · `pkgs.k8s.io`.
- [x] init ← kubeconfig ← CNI ← join.
- [x] الـ control plane = static Pods في `/etc/kubernetes/manifests/`.

## Resources

- [Creating a cluster with kubeadm](https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/) · [kind quick start](https://kind.sigs.k8s.io/docs/user/quick-start/)

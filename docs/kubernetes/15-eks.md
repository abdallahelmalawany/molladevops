---
tags:
  - Kubernetes
  - CKA
---

# Amazon EKS

!!! abstract "الدرس ده في 30 ثانية"
    - EKS = AWS بتشيل هم الـ **control plane**. الـ nodes والـ apps عليك.
    - الـ Pods بتاخد **IPs حقيقية من الـ VPC**. راقب مساحة الـ subnets.
    - دخول الناس: **access entries** (مش `aws-auth`).
    - صلاحيات الـ Pods على AWS: **Pod Identity** (أو IRSA). مش الـ node role.

## 1. مين مسؤول عن إيه؟

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 290" role="img" aria-label="EKS shared responsibility">
<marker id="m151" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect x="15" y="20" width="300" height="180" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="25" y="38">AWS-managed VPC</text></g>
<g><rect x="385" y="20" width="320" height="180" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="395" y="38">your VPC</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="40" y="60" width="250" height="50" rx="3"/><text class="vz-label" x="165" y="81.5" text-anchor="middle">API server + etcd</text><text class="vz-sub" x="165" y="99.5" text-anchor="middle">multi-AZ, patched, backed up</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="410" y="60" width="270" height="50" rx="3"/><text class="vz-label" x="545" y="81.5" text-anchor="middle">Nodes</text><text class="vz-sub" x="545" y="99.5" text-anchor="middle">node groups / Karpenter / Fargate</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="385,85 293,85" marker-end="url(#m151)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="350" y="220" text-anchor="middle">through ENIs in your subnets</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="410" y="130" width="270" height="50" rx="3"/><text class="vz-label" x="545" y="151.5" text-anchor="middle">Your Pods</text><text class="vz-sub" x="545" y="169.5" text-anchor="middle">with real VPC IPs</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="350" y="250" text-anchor="middle">you: versions, add-ons, IAM, network, workloads</text></g>
</svg>
<ol class="mld-captions">
<li>الـ control plane في VPC بتاعة AWS: API server و etcd على كذا AZ. مابتشوفهمش أصلاً.</li>
<li>الـ nodes عندك إنت، وبيتوصلوا عن طريق ENIs.</li>
<li>الـ Pods بتاخد IPs من الـ subnets بتاعتك (VPC CNI).</li>
<li>الباقي شغلك: الـ upgrades إنت اللي بتبدأها، والـ add-ons والـ IAM.</li>
</ol>
</div>

| Compute | إنت بتدير | ملاحظة |
|---|---|---|
| **Managed node groups** | الأنواع والـ scaling | AWS بتعمل drain في التحديث |
| **Self-managed** | كل حاجة | أقصى تحكم |
| **Fargate** | ولا حاجة | من غير DaemonSets ولا GPUs ولا privileged |
| **Karpenter** | NodePools | سريع، ومقاس مناسب، وبيفهم spot |
| **Auto Mode** | شبه مفيش | AWS بتدير compute و network و storage |

!!! warning "IPs بتخلص"
    كل Pod بياخد IP من الـ subnet. subnet بـ `/24` = حوالي 250 IP للكل. خطط من الأول، أو استخدم **prefix delegation**.

## 2. اعمل cluster

```bash
eksctl create cluster \
  --name demo \
  --region us-east-1 \
  --version 1.35 \
  --nodegroup-name standard \
  --node-type t3.medium \
  --nodes 3 --nodes-min 2 --nodes-max 5 \
  --managed

aws eks update-kubeconfig --name demo --region us-east-1
kubectl get nodes
eksctl delete cluster --name demo --region us-east-1
```

## 3. مين يدخل؟ Access entries

```bash
aws eks create-access-entry --cluster-name demo \
  --principal-arn arn:aws:iam::123456789012:role/DevOps
aws eks associate-access-policy --cluster-name demo \
  --principal-arn arn:aws:iam::123456789012:role/DevOps \
  --policy-arn arn:aws:eks::aws:cluster-access-policy/AmazonEKSClusterAdminPolicy \
  --access-scope type=cluster
```

الـ `aws-auth` ConfigMap بقى قديم: غلطة مسافة في الـ YAML كانت ممكن تقفل الـ cluster على الكل.

## 4. الـ Pod يكلم AWS إزاي؟

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 260" role="img" aria-label="Pod Identity versus the node role">
<marker id="m152" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="30" y="40" width="160" height="56" rx="3"/><text class="vz-label" x="110" y="64.5" text-anchor="middle">shop Pod</text><text class="vz-sub" x="110" y="82.5" text-anchor="middle">needs S3 read</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="30" y="160" width="160" height="56" rx="3"/><text class="vz-label" x="110" y="193" text-anchor="middle">hacked Pod</text></g>
<g data-only="2"><rect class="vz-box vz-hw" x="290" y="95" width="150" height="60" rx="3"/><text class="vz-label" x="365" y="121.5" text-anchor="middle">Node role</text><text class="vz-sub" x="365" y="139.5" text-anchor="middle">S3, EBS, ECR...</text></g>
<g data-only="2"><polyline class="vz-arrow" points="190,68 287,115" marker-end="url(#m152)"/></g>
<g data-only="2"><polyline class="vz-arrow" points="190,188 287,140" marker-end="url(#m152)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="580" y="130" text-anchor="middle">both get everything</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="290" y="40" width="150" height="56" rx="3"/><text class="vz-label" x="365" y="64.5" text-anchor="middle">Role shop-s3-read</text><text class="vz-sub" x="365" y="82.5" text-anchor="middle">S3 read only</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="190,68 287,68" marker-end="url(#m152)"/></g>
<g data-step="3" class="keep"><path d="M236 174L264 202M264 174L236 202" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="580" y="70" text-anchor="middle">one role per Pod</text></g>
</svg>
<ol class="mld-captions">
<li>عندك Pod محتاج يقرا من S3، و Pod تاني حد اخترقه.</li>
<li>الاتنين على <b>node role</b> واحد: المخترق معاه كل اللي الـ node معاها.</li>
<li><b>Pod Identity</b>: كل ServiceAccount ليه role صغير بتاعه. المخترق مامعاهوش حاجة (واقفل الـ IMDS عليه).</li>
</ol>
</div>

| | **Pod Identity** (الأحسن) | **IRSA** |
|---|---|---|
| Setup | add-on + association | OIDC provider + trust policy لكل cluster |
| Trust | `pods.eks.amazonaws.com` عام | OIDC issuer بتاع الـ cluster ده |
| على clusters كتير | نفس الـ role | تعدّل الـ trust كل مرة |

```bash
aws eks create-pod-identity-association --cluster-name demo \
  --namespace shop --service-account s3-reader \
  --role-arn arn:aws:iam::123456789012:role/shop-s3-read
```

<div class="mld-quiz" data-answer="1">
<p class="q">الـ Pod بيقول AccessDenied على S3، والـ node role معاه S3 full access. الصح؟</p>
<button>تزوّد صلاحيات للـ node role</button>
<button>Pod Identity association للـ ServiceAccount بتاعه</button>
<button>access keys في Secret</button>
<p class="why">أول ما الـ Pod ياخد role بتاعه، بيستخدمه هو. واتأكد إن <code>serviceAccountName</code> في الـ Pod هو نفسه اللي في الـ association.</p>
</div>

## 5. Add-ons

| Add-on | لإيه |
|---|---|
| VPC CNI · CoreDNS · kube-proxy | الأساسيات |
| EBS / EFS CSI driver | الـ PVs — **مش متسطّب لوحده** |
| Pod Identity Agent | IAM للـ Pods |
| AWS Load Balancer Controller (Helm) | ALB للـ Ingress و NLB للـ Services |
| metrics-server | `kubectl top` والـ HPA |

```bash
aws eks list-addons --cluster-name demo
aws eks create-addon --cluster-name demo --addon-name aws-ebs-csi-driver
```

## 6. في production

- كل workload بيكلم AWS ليه **role لوحده**.
- nodes على أكتر من AZ، و PDBs.
- كل version ليها حوالي **14 شهر standard support**، وبعدين extended بفلوس زيادة. الترتيب: control plane ← nodes ← add-ons، و **minor واحد كل مرة**.
- control-plane logs (api, audit, authenticator) لـ CloudWatch.
- KMS للـ Secrets، و private endpoint لو تقدر.

## Exercises

??? question "1. PVC فضل Pending على EKS جديد مع إن فيه Pod بيستخدمه."
    الـ `aws-ebs-csi-driver` مش متسطّب، أو من غير IAM role. `kubectl get pods -n kube-system | grep ebs`.

??? question "2. Pods بتقول: failed to assign an IP address to container."
    الـ subnet خلصت IPs، أو الـ instance وصلت لأقصى ENIs. الحل: prefix delegation، أو subnets أكبر، أو instance أكبر.

<div class="mld-quiz" data-answer="0">
<p class="q">مين بيعمل backup لـ etcd على EKS؟</p>
<button>AWS</button>
<button>إنت بـ etcdctl</button>
<button>Velero</button>
<p class="why">مالكش وصول لـ etcd أصلاً. Velero للـ objects والـ volumes بتاعتك إنت.</p>
</div>

## Quick recap

- [x] AWS: control plane. إنت: الباقي.
- [x] managed node groups · Karpenter · Auto Mode · Fargate.
- [x] Access entries للناس، Pod Identity للـ Pods.
- [x] الـ CSI driver add-on لوحده.

## Resources

- [EKS user guide](https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html) · [EKS best practices](https://docs.aws.amazon.com/eks/latest/best-practices/introduction.html) · [eksctl](https://eksctl.io/)

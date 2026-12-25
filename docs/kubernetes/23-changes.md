---
tags:
  - Kubernetes
  - CKA
  - What's new
---

# What Changed vs. the Course

المصدر كان deck اسمه **Kubernetes Mastery** (208 slide). كان حديث أصلاً، فأغلبه اتنقل زي ما هو. دي الحاجات اللي اتصلحت أو اتشالت أو اتزوّدت.

## 1. اتصلح أو اتحدّث

| في الـ deck | دلوقتي |
|---|---|
| Sidecars "من 1.28" | GA من **1.33**، بـ `initContainers` + `restartPolicy: Always` |
| `fluent-bit:2.2` container عادي | `fluent/fluent-bit:3.2` native sidecar |
| `kubectl get endpoints` | **EndpointSlices** (الـ API القديم deprecated في 1.33) |
| أرقام تكلفة GPU (~35%, $2.5M…) | اتشالت، مش مثبتة |
| tags ثابتة لـ vLLM و NGC | placeholders: ثبّت اللي جربته |
| `etcdctl` لكل حاجة | `etcdctl save` + **`etcdutl`** للـ status والـ restore |
| rollout history من غير سبب | annotation `kubernetes.io/change-cause` |
| `aws-auth` | access entries هي الأساس |
| IRSA بس | **Pod Identity** الأول |
| `postgres:16` | `postgres:17` بـ `PGDATA` صح |

## 2. اتشال (موجود كتحذير بس)

PodSecurityPolicy · dockershim · kube-dns · in-tree EBS · ReplicationController · ingress-nginx (مارس 2026) · `kubernetes.io/ingress.class` · `apt.kubernetes.io` · Secret SA tokens · `batch/v1beta1` · `autoscaling/v2beta*` · `Recycle` · Helm 2 · Kustomize `commonLabels`.

## 3. زيادات

- **الأساس**: kind config، prerequisites كاملة، HA، static Pods، etcd quorum، JSONPath، exit codes.
- **الشبكة**: kube-proxy modes و nftables، CIDRs، DNS debugging، `externalTrafficPolicy`، Gateway API، ReferenceGrant.
- **Scheduling**: topology spread، preemption، in-place resize (1.35)، KEDA، Karpenter.
- **Jobs**: indexed، `podFailurePolicy`، `timeZone`، تشغيل يدوي.
- **Storage**: static PV، reclaim، expansion، snapshots، `partition`، PVC retention.
- **Packages**: OCI charts، generators، CRD صغير.
- **Security**: CSR API، `create token`، ValidatingAdmissionPolicy، AND/OR في NetworkPolicy، audit policy، RuntimeClass، cosign، SBOM.
- **التشغيل**: `kubectl debug`، `crictl`، certificates، version skew، pluto / kubent، Argo CD patterns.
- **EKS و AI**: Auto Mode، Pod Identity، DRA، Kueue، MPS.
- **التطبيق**: diagrams متحركة، terminals، quizzes، حلول لكل الـ labs، ودليل امتحانات.

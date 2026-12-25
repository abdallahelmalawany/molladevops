---
tags:
  - Kubernetes
  - CKA
---

# Kubernetes

من "يعني إيه Pod" لحد cluster production بـ GitOps و GPUs. الكورس ماشي على منهج الـ **CKA** والـ **CKS**.

الشرح **مصري + English**، وكل درس فيه ملخص 30 ثانية، و diagrams بتمشي خطوة خطوة، و terminal متحرك، و quizzes، وتمارين بحلول مخفية.

!!! tip "جهّز الـ lab في دقيقة"
    ```bash
    kind create cluster --name lab
    kubectl get nodes
    ```
    كل الدروس لحد 14 بتتجرب عليه. التفاصيل في [الدرس 03](03-cluster-setup.md).

## الدروس

| # | الدرس | فيه إيه | Exam |
|---|---|---|---|
| 01 | [Fundamentals](01-fundamentals.md) | الـ reconcile loop | |
| 02 | [Architecture](02-architecture.md) | مين بيكلم مين، وإيه اللي بيحصل بعد `apply` | CKA |
| 03 | [Cluster setup](03-cluster-setup.md) | kind و kubeadm | CKA |
| 04 | [kubectl & YAML](04-kubectl-yaml.md) | تولّد YAML بدل ما تكتبه | CKA |
| 05 | [Pods & workloads](05-pods-workloads.md) | rolling update بالصورة، probes، shutdown | CKA |
| 06 | [Networking & DNS](06-networking.md) | رحلة packet، kube-proxy | CKA |
| 07 | [Services & Gateway API](07-services-ingress-gateway.md) | ClusterIP لحد HTTPRoute | CKA |
| 08 | [Scheduling & autoscaling](08-scheduling-autoscaling.md) | taints، requests، HPA | CKA |
| 09 | [Jobs & CronJobs](09-jobs-cronjobs.md) | شغل بيخلص | CKA |
| 10 | [ConfigMaps & Secrets](10-configuration.md) | و encryption at rest | CKA · CKS |
| 11 | [Storage](11-storage.md) | PV / PVC / StorageClass | CKA |
| 12 | [StatefulSets](12-statefulsets.md) | اسم و disk ثابتين | CKA |
| 13 | [Helm, Kustomize & CRDs](13-helm-kustomize-crds.md) | templates ضد patches | CKA |
| 14 | [Security & RBAC](14-security.md) | RBAC، hardening، NetworkPolicy | CKA · CKS |
| 15 | [Amazon EKS](15-eks.md) | Pod Identity و access entries | |
| 16 | [Troubleshooting](16-observability-troubleshooting.md) | 30% من الـ CKA | CKA |
| 17 | [Maintenance](17-maintenance.md) | etcd و upgrades | CKA |
| 18 | [Production & GitOps](18-production-gitops.md) | Argo CD | |
| 19 | [AI & GPUs](19-ai-gpu.md) | MIG، Kueue، vLLM | |
| 20 | [Labs](20-labs.md) | 9 labs و 2 capstones | |
| 21 | [Cheat sheet](21-cheatsheet.md) | "عايز أعمل كذا" | |
| 22 | [Exam guide](22-exams.md) | CKA و CKS | |
| 23 | [What changed](23-changes.md) | الفرق عن الـ deck | |

مكتوب على **Kubernetes 1.35+** (الأحدث وقت المراجعة 1.37). القديم موجود كتحذير بس.

## Resources

- [kubernetes.io/docs](https://kubernetes.io/docs) (المسموح في الامتحان) · [API reference](https://kubernetes.io/docs/reference/kubernetes-api/) · [Deprecation guide](https://kubernetes.io/docs/reference/using-api/deprecation-guide/)

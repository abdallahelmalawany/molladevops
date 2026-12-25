---
tags:
  - Kubernetes
  - CKA
---

# Helm, Kustomize & CRDs

<span class="exam-tag">CKA</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Helm** = apt بتاع Kubernetes: package جاهز (chart) + قيمك (values) = release ليها تاريخ.
    - **Kustomize** = YAML عادي + تعديلات لكل environment. موجود جوه kubectl.
    - **CRD** بيزوّد نوع جديد للـ API، والـ **Operator** هو الـ controller اللي بيشغّله.
    - مسح CRD = مسح **كل** الـ objects من نوعه.

## 1. Helm ولا Kustomize؟

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 270" role="img" aria-label="Helm templates, Kustomize patches">
<marker id="m131" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="30" width="140" height="50" rx="3"/><text class="vz-label" x="90" y="51.5" text-anchor="middle">values.yaml</text><text class="vz-sub" x="90" y="69.5" text-anchor="middle">replicas: 5</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="95" width="140" height="50" rx="3"/><text class="vz-label" x="90" y="116.5" text-anchor="middle">templates/</text><text class="vz-sub" x="90" y="134.5" text-anchor="middle">{{ .Values.replicas }}</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="250" y="55" width="130" height="60" rx="3"/><text class="vz-label" x="315" y="81.5" text-anchor="middle">Helm</text><text class="vz-sub" x="315" y="99.5" text-anchor="middle">fills the blanks</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="160,55 247,75" marker-end="url(#m131)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="160,120 247,95" marker-end="url(#m131)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="20" y="185" width="140" height="50" rx="3"/><text class="vz-label" x="90" y="206.5" text-anchor="middle">base/</text><text class="vz-sub" x="90" y="224.5" text-anchor="middle">plain YAML</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="180" y="185" width="140" height="50" rx="3"/><text class="vz-label" x="250" y="206.5" text-anchor="middle">overlays/prod</text><text class="vz-sub" x="250" y="224.5" text-anchor="middle">replicas: 5</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="380" y="180" width="130" height="60" rx="3"/><text class="vz-label" x="445" y="206.5" text-anchor="middle">Kustomize</text><text class="vz-sub" x="445" y="224.5" text-anchor="middle">patches the base</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="320,210 377,210" marker-end="url(#m131)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-kernel" x="570" y="110" width="130" height="60" rx="3"/><text class="vz-label" x="635" y="145" text-anchor="middle">API server</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="380,85 567,130" marker-end="url(#m131)"/></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="510,205 567,155" marker-end="url(#m131)"/></g>
</svg>
<ol class="mld-captions">
<li>في <b>Helm</b>: قالب فيه فراغات، وملف قيم.</li>
<li>Helm يملا الفراغات ويطلع YAML.</li>
<li>في <b>Kustomize</b>: YAML سليم عادي، ومعاه "التعديلات بتاعة prod".</li>
<li>Kustomize يطبّق التعديلات. مفيش template language.</li>
<li>في الآخر الاتنين بيطلعوا YAML عادي.</li>
</ol>
</div>

| | Helm | Kustomize |
|---|---|---|
| الفكرة | templates + values | base + patches |
| Package و versions | أيوه (charts) | لأ |
| جوه kubectl | لأ | أيوه (`-k`) |
| Rollback | أيوه (history) | لأ، بـ Git |
| الأحسن لـ | حاجة جاهزة من بره (Prometheus) | الـ manifests بتاعتك |

وممكن الاتنين مع بعض: Argo CD بيفهم الاتنين.

## 2. Helm

**chart** = الـ package · **values** = إعداداتك · **release** = نسخة متسطّبة باسم · **repository** = HTTP أو OCI.

```bash
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update
helm search repo kube-prometheus-stack --versions | head
helm show values prometheus-community/kube-prometheus-stack > values.yaml

helm install mon prometheus-community/kube-prometheus-stack \
  -n monitoring --create-namespace -f values-prod.yaml --version <chart-version>   # pin it
helm upgrade --install mon prometheus-community/kube-prometheus-stack -n monitoring -f values-prod.yaml
helm list -A
helm status mon -n monitoring
helm get values mon -n monitoring
helm history mon -n monitoring
helm rollback mon 1 -n monitoring
helm uninstall mon -n monitoring

helm template mon ./mychart -f values.yaml     # render locally, no install
helm lint ./mychart
helm install app oci://registry.example.com/charts/app --version 1.2.0   # OCI registry
```

```text
mychart/
├── Chart.yaml          # name, version (chart), appVersion (app)
├── values.yaml         # defaults
├── templates/          # Go-templated manifests
│   ├── deployment.yaml
│   ├── service.yaml
│   └── _helpers.tpl
└── charts/             # dependencies
```

- `helm upgrade --install` بتشتغل أول مرة وكل مرة. دي بتاعة الـ CI.
- دايماً **`--version`** ثابتة.
- الـ releases متخزنة Secrets في نفس الـ namespace. (Tiller و Helm 2 ماتوا من زمان.)
- **Bitnami** نقلوا أغلب الـ images المجانية لـ legacy repo في 2025. شرح قديم بيستخدمها؟ راجع الـ image الأول.

<div class="mld-term" data-title="helm rollback" data-prompt="$">
<pre class="cmd">helm history mon -n monitoring</pre>
<pre class="out">REVISION  STATUS      CHART                         DESCRIPTION
1         superseded  kube-prometheus-stack-70.0.0  Install complete
2         failed      kube-prometheus-stack-71.0.0  Upgrade failed: timed out</pre>
<pre class="cmd">helm rollback mon 1 -n monitoring</pre>
<pre class="out">Rollback was a success! Happy Helming!</pre>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">عايز تشوف الـ YAML اللي chart هيطلعه من غير ما تسطّب.</p>
<button><code>helm get values</code></button>
<button><code>helm template</code></button>
<button><code>helm lint</code></button>
<p class="why"><code>template</code> بيـ render محلياً. و <code>get manifest</code> للي متسطّب فعلاً.</p>
</div>

## 3. Kustomize

```text
app/
├── base/
│   ├── deployment.yaml
│   ├── service.yaml
│   └── kustomization.yaml
└── overlays/
    ├── dev/kustomization.yaml
    └── production/kustomization.yaml
```

```yaml
# base/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - deployment.yaml
  - service.yaml
labels:
  - pairs: { app.kubernetes.io/name: web }
    includeSelectors: true
```

```yaml
# overlays/production/kustomization.yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: production
resources:
  - ../../base
images:
  - name: myapp
    newTag: "2.1.0"
patches:
  - target: { kind: Deployment, name: web }
    patch: |-
      - op: replace
        path: /spec/replicas
        value: 5
configMapGenerator:
  - name: app-config
    literals: [LOG_LEVEL=warn]       # hashed name → automatic rollout on change
```

```bash
kubectl kustomize overlays/production      # render
kubectl apply -k overlays/production       # apply
kubectl diff -k overlays/production
```

الحلو في **`configMapGenerator`**: بيحط hash في الاسم. غيّرت القيمة → اسم جديد → الـ Deployment اتغير → rollout **أوتوماتيك**.

`commonLabels` و `patchesStrategicMerge` و `patchesJson6902` بقوا deprecated. استخدم `labels` و `patches`.

## 4. CRDs و Operators

زي إنك تزوّد **كلمة جديدة** للغة Kubernetes. قبل cert-manager الـ API مايعرفش يعني إيه `Certificate`.

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 230" role="img" aria-label="CRD plus operator">
<marker id="m132" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="80" width="150" height="60" rx="3"/><text class="vz-label" x="95" y="106.5" text-anchor="middle">CRD</text><text class="vz-sub" x="95" y="124.5" text-anchor="middle">kind: Certificate</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="230" y="80" width="160" height="60" rx="3"/><text class="vz-label" x="310" y="106.5" text-anchor="middle">Your YAML</text><text class="vz-sub" x="310" y="124.5" text-anchor="middle">Certificate shop-tls</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,110 227,110" marker-end="url(#m132)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="460" y="80" width="220" height="60" rx="3"/><text class="vz-label" x="570" y="106.5" text-anchor="middle">Operator</text><text class="vz-sub" x="570" y="124.5" text-anchor="middle">cert-manager watches</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="390,110 457,110" marker-end="url(#m132)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="460" y="170" width="220" height="46" rx="3"/><text class="vz-label" x="570" y="198" text-anchor="middle">Secret shop-tls</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="570,140 570,167" marker-end="url(#m132)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="230" y="200" text-anchor="middle">and renews it before it expires</text></g>
</svg>
<ol class="mld-captions">
<li>الـ <b>CRD</b> بيعلّم الـ API نوع جديد. لوحده مجرد تخزين.</li>
<li>إنت تكتب object من النوع ده.</li>
<li>الـ <b>Operator</b> بيراقبه: observe ← compare ← act.</li>
<li>ويعمل الحاجة الحقيقية: طلب certificate من Let's Encrypt وحطها في Secret.</li>
</ol>
</div>

مشهورين: Argo CD، cert-manager، Prometheus Operator، External Secrets، CloudNativePG، Strimzi، NVIDIA GPU Operator.

```bash
kubectl get crds
kubectl api-resources --api-group=cert-manager.io
kubectl explain certificate.spec
kubectl get certificates -A
```

```yaml
apiVersion: cert-manager.io/v1
kind: Certificate
metadata: { name: shop-tls, namespace: shop }
spec:
  secretName: shop-tls
  dnsNames: [shop.example.com]
  issuerRef: { name: letsencrypt-prod, kind: ClusterIssuer }
```

!!! danger
    `kubectl delete crd certificates.cert-manager.io` بيمسح **كل** الـ Certificates في الـ cluster كله.

CRD صغير:

```yaml
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: backups.ops.example.com        # <plural>.<group>
spec:
  group: ops.example.com
  scope: Namespaced
  names: { plural: backups, singular: backup, kind: Backup, shortNames: [bk] }
  versions:
    - name: v1
      served: true
      storage: true
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              properties:
                schedule: { type: string }
                retentionDays: { type: integer, minimum: 1 }
```

<div class="mld-quiz" data-answer="1">
<p class="q">سطّبت الـ CRD بس من غير الـ operator، وعملت Certificate. إيه اللي هيحصل؟</p>
<button>error</button>
<button>هيتخزن ومفيش حاجة هتحصل</button>
<button>هيتعمل Secret فاضي</button>
<p class="why">الـ CRD = نوع بيانات. الشغل كله في الـ controller.</p>
</div>

## Exercises

??? question "1. عندك base بـ 2 replicas. اكتب overlay للـ staging: namespace staging و tag 2.2.0-rc1."
    ```yaml
    apiVersion: kustomize.config.k8s.io/v1beta1
    kind: Kustomization
    namespace: staging
    resources: [../../base]
    images:
      - { name: myapp, newTag: 2.2.0-rc1 }
    ```

??? question "2. chart بيسطّب 10 حاجات وعايز تعرف كل الـ values المتاحة."
    `helm show values <chart> > values.yaml`، وسيب في ملفك **اللي غيّرته بس**.

## Quick recap

- [x] Helm: chart + values = release. `upgrade --install`, `rollback`, `template`.
- [x] Kustomize: base + overlays بـ `-k`.
- [x] CRD نوع، Operator شغل. ومسح CRD بيمسح كل objects.

## Resources

- [Helm docs](https://helm.sh/docs/) · [Kustomize](https://kubectl.docs.kubernetes.io/references/kustomize/) · [Custom resources](https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/)

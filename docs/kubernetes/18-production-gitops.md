---
tags:
  - Kubernetes
  - CKA
---

# Production & GitOps

!!! abstract "الدرس ده في 30 ثانية"
    - **GitOps**: Git هو الحقيقة. Argo CD بيخلي الـ cluster زيه **طول الوقت**.
    - Rollback = **`git revert`**. مش `kubectl`.
    - `selfHeal` بيرجّع أي تعديل يدوي. و `prune` بيمسح اللي اتشال من Git.
    - قبل أي upgrade: دوّر على الـ deprecated APIs.

## 1. GitOps

نفس الـ reconcile loop بتاع Kubernetes، بس الـ desired state في **Git**.

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 300" role="img" aria-label="GitOps flow with Argo CD">
<marker id="m181" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="15" y="40" width="120" height="56" rx="3"/><text class="vz-label" x="75" y="64.5" text-anchor="middle">Developer</text><text class="vz-sub" x="75" y="82.5" text-anchor="middle">merge request</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="180" y="40" width="140" height="56" rx="3"/><text class="vz-label" x="250" y="64.5" text-anchor="middle">GitLab CI</text><text class="vz-sub" x="250" y="82.5" text-anchor="middle">test, scan, build</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="135,68 177,68" marker-end="url(#m181)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="370" y="40" width="140" height="56" rx="3"/><text class="vz-label" x="440" y="64.5" text-anchor="middle">Registry</text><text class="vz-sub" x="440" y="82.5" text-anchor="middle">myapp:2.1.0</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="320,68 367,68" marker-end="url(#m181)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-shell" x="180" y="170" width="140" height="56" rx="3"/><text class="vz-label" x="250" y="194.5" text-anchor="middle">Deploy repo</text><text class="vz-sub" x="250" y="212.5" text-anchor="middle">tag: 2.1.0</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="250,96 250,167" marker-end="url(#m181)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-kernel" x="370" y="170" width="140" height="56" rx="3"/><text class="vz-label" x="440" y="194.5" text-anchor="middle">Argo CD</text><text class="vz-sub" x="440" y="212.5" text-anchor="middle">compares</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="367,198 323,198" marker-end="url(#m181)"/></g>
<g data-step="6" class="keep"><rect class="vz-box vz-app" x="565" y="170" width="140" height="56" rx="3"/><text class="vz-label" x="635" y="203" text-anchor="middle">Cluster</text></g>
<g data-step="6" class="keep"><polyline class="vz-arrow-accent vz-dash" points="510,198 562,198" marker-end="url(#m181)"/></g>
<g data-only="7"><polyline class="vz-arrow-accent vz-dash" points="635,226 635,265 440,265 440,229" marker-end="url(#m181)"/></g>
<g data-only="7"><text class="vz-label" style="fill:var(--vz-accent)" x="540" y="282" text-anchor="middle">someone ran kubectl edit: reverted</text></g>
</svg>
<ol class="mld-captions">
<li>المطور يعمل merge للكود.</li>
<li>الـ CI يختبر ويعمل scan ويبني.</li>
<li>الـ image تترفع بـ tag ثابت.</li>
<li>الـ CI يغيّر <b>سطر واحد</b> في الـ deploy repo: الـ tag الجديد.</li>
<li>Argo CD بيراقب الـ repo. <b>هو اللي بيسحب</b>، فالـ CI مش محتاج credentials على الـ cluster.</li>
<li>ويطبّق الفرق.</li>
<li>حد غيّر بإيده؟ <b>selfHeal</b> بيرجّعها زي Git.</li>
</ol>
</div>

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata: { name: shop-prod, namespace: argocd }
spec:
  project: default
  source:
    repoURL: https://gitlab.example.com/platform/shop-deploy.git
    targetRevision: main
    path: overlays/production          # Kustomize overlay
  destination:
    server: https://kubernetes.default.svc
    namespace: shop
  syncPolicy:
    automated: { prune: true, selfHeal: true }
    syncOptions: [CreateNamespace=true]
```

```bash
argocd app list
argocd app get shop-prod
argocd app sync shop-prod
argocd app history shop-prod
argocd app diff shop-prod
```

- **ApplicationSet**: نفس الـ app لكل cluster أو environment.
- **App of Apps**: Application بيعمل Applications.
- **Sync waves / hooks**: ترتيب (الـ migration قبل الـ app).
- **Image Updater**: يغيّر الـ tag لوحده.

<div class="mld-quiz" data-answer="1">
<p class="q">الـ production وقع بعد deploy، و Argo CD عليه selfHeal. عملت <code>kubectl rollout undo</code>. إيه اللي هيحصل؟</p>
<button>رجع للقديم وخلاص</button>
<button>Argo CD هيرجّع الجديد اللي وقع، لأن Git لسه بيقول كده</button>
<button>هيطلع error</button>
<p class="why">الحل <code>git revert</code> (أو توقف الـ auto-sync الأول لو الوقت ضيق).</p>
</div>

## 2. جاهز لـ production؟

**التوفر**

- [ ] requests و limits لكل container، و Quota و LimitRange لكل namespace.
- [ ] 3 replicas على الأقل، topology spread، PDB، وأكتر من AZ.
- [ ] startup / liveness / readiness و graceful shutdown.
- [ ] HPA + Karpenter أو Cluster Autoscaler.

**التسليم**

- [ ] tag ثابت أو digest. **مفيش `:latest`**.
- [ ] كله من Git. مفيش `kubectl apply` من لابتوب.
- [ ] Canary للتغييرات الخطر (Argo Rollouts أو Gateway API weights).

**الأمان**

- [ ] RBAC صغير، و SA لكل workload.
- [ ] default-deny NetworkPolicies.
- [ ] Pod Security `restricted` لو ينفع.
- [ ] الأسرار من secret manager.
- [ ] image scanning + admission policies.

**التشغيل**

- [ ] etcd snapshots و **Velero**، و**جرّبت الـ restore فعلاً**.
- [ ] metrics و logs و alerts.
- [ ] خطة upgrade.

## 3. دورة حياة الـ cluster

- المدعوم: **آخر 3 minors** (حوالي 14 شهر لكل واحد).
- الـ APIs بتتشال: PSP و CronJob beta في 1.25، و HPA `v2beta2` في 1.26.
- دوّر عليها قبل الـ upgrade: **pluto**، **kubent**، أو الـ metric `apiserver_requested_deprecated_apis`.

<div class="mld-quiz" data-answer="1">
<p class="q">backup من غير restore test يبقى إيه؟</p>
<button>backup كويس</button>
<button>أمنية</button>
<button>كفاية للـ audit</button>
<p class="why">نص المشاكل بتبان وقت الـ restore: IAM ناقص، CSI snapshot مش شغال، namespace مش موجود. جرّبه كل ربع سنة.</p>
</div>

## Exercises

??? question "1. حوّل لـ Application: chart اسمه redis من OCI registry، والـ values في الـ repo بتاعك."
    استخدم **multiple sources**:
    ```yaml
    spec:
      sources:
        - repoURL: registry.example.com/charts
          chart: redis
          targetRevision: 1.4.2
          helm:
            valueFiles: [$values/redis/prod.yaml]
        - repoURL: https://gitlab.example.com/platform/values.git
          targetRevision: main
          ref: values
    ```

??? question "2. الـ app حالته OutOfSync طول الوقت بسبب الـ HPA بيغيّر replicas."
    امسح `replicas` من الـ manifest (الأحسن)، أو `ignoreDifferences` على `/spec/replicas`.

## Quick recap

- [x] Git ← Argo CD ← cluster. و rollback = `git revert`.
- [x] `prune` + `selfHeal`.
- [x] آخر 3 minors، و pluto / kubent قبل الـ upgrade.
- [x] restore متجرب.

## Resources

- [Argo CD](https://argo-cd.readthedocs.io/) · [Deprecated API guide](https://kubernetes.io/docs/reference/using-api/deprecation-guide/) · [Velero](https://velero.io/docs/)

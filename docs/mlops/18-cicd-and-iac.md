---
tags:
  - MLOps
---

# CI/CD & Infrastructure as Code

<span class="exam-tag">Zoomcamp 6.7 – 6.13</span>

!!! abstract "الدرس ده في 30 ثانية"
    - في الـ ML فيه **مسارين**: كود جديد، و **model جديد**. الاتنين يعدّوا من نفس البوابة.
    - PR ← tests. Merge ← image ← staging ← production.
    - الـ infra بـ **Terraform**. الـ image tag ورقم الـ model مش شغله.
    - مفاتيح AWS في الـ secrets؟ لأ: **OIDC**.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 300" role="img" aria-label="Two paths into production">
<marker id="m181" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="30" y="50" width="130" height="60" rx="3"/><text class="vz-label" x="95" y="76.5" text-anchor="middle">code change</text><text class="vz-sub" x="95" y="94.5" text-anchor="middle">pull request</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="210" y="50" width="130" height="60" rx="3"/><text class="vz-label" x="275" y="76.5" text-anchor="middle">CI</text><text class="vz-sub" x="275" y="94.5" text-anchor="middle">make test</text></g>
<g data-step="1" class="keep"><polyline class="vz-arrow" points="160,80 207,80" marker-end="url(#m181)"/></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="30" y="190" width="130" height="60" rx="3"/><text class="vz-label" x="95" y="216.5" text-anchor="middle">new model</text><text class="vz-sub" x="95" y="234.5" text-anchor="middle">retraining</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="210" y="190" width="130" height="60" rx="3"/><text class="vz-label" x="275" y="216.5" text-anchor="middle">gate</text><text class="vz-sub" x="275" y="234.5" text-anchor="middle">beats champion?</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="160,220 207,220" marker-end="url(#m181)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="390" y="120" width="130" height="60" rx="3"/><text class="vz-label" x="455" y="138" text-anchor="middle">Git</text><text class="vz-sub" x="455" y="156" text-anchor="middle">image 1.4.0</text><text class="vz-sub" x="455" y="174" text-anchor="middle">model 7</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="340,80 387,130" marker-end="url(#m181)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="340,220 387,170" marker-end="url(#m181)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="570" y="120" width="130" height="60" rx="3"/><text class="vz-label" x="635" y="146.5" text-anchor="middle">production</text><text class="vz-sub" x="635" y="164.5" text-anchor="middle">canary</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="520,150 567,150" marker-end="url(#m181)"/></g>
</svg>
<ol class="mld-captions">
<li><b>كود</b>: PR، و tests.</li>
<li><b>Model</b>: من غير ولا سطر كود. والـ gate بتاعه المقارنة.</li>
<li>الاتنين بيبقوا سطر في Git: الـ image tag، ورقم الـ model.</li>
<li>ومن هناك Argo CD أو الـ pipeline ينشر. الـ rollback = revert.</li>
</ol>
</div>

## 1. CI

=== "GitHub Actions"

    ```yaml
    name: ci
    on:
      pull_request:
      push:
        branches: [main]

    permissions:
      contents: read

    jobs:
      test:
        runs-on: ubuntu-latest
        steps:
          - uses: actions/checkout@v7
          - uses: actions/setup-python@v7
            with:
              python-version: "3.13"
              cache: pip
          - run: pip install -r requirements.txt
          - run: make test

      image:
        needs: test
        if: github.ref == 'refs/heads/main'
        runs-on: ubuntu-latest
        permissions:
          contents: read
          packages: write
        steps:
          - uses: actions/checkout@v7
          - uses: docker/login-action@v4
            with:
              registry: ghcr.io
              username: ${{ github.actor }}
              password: ${{ secrets.GITHUB_TOKEN }}
          - uses: docker/build-push-action@v7
            with:
              push: true
              tags: ghcr.io/${{ github.repository }}/taxi-duration:${{ github.sha }}
    ```

=== "GitLab CI"

    ```yaml
    stages: [test, build]

    test:
      stage: test
      image: python:3.13-slim
      before_script:
        - apt-get update && apt-get install -y make
        - pip install -r requirements.txt
      script:
        - make test

    build:
      stage: build
      image: docker:29
      services: ["docker:29-dind"]
      rules:
        - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      script:
        - echo "$CI_REGISTRY_PASSWORD" | docker login -u "$CI_REGISTRY_USER" --password-stdin "$CI_REGISTRY"
        - docker build -t "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA" .
        - docker push "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"
    ```

الـ tag هو الـ **commit SHA**، مش `latest`. من الـ pod للـ commit في ثانية.

<div class="mld-quiz" data-answer="1">
<p class="q">تدرّب الـ model جوه الـ CI على كل PR؟</p>
<button>أيوه، علشان نتأكد</button>
<button>على عينة صغيرة: هل الـ pipeline بيشتغل؟</button>
<button>لأ، ولا أي حاجة</button>
<p class="why">التدريب الكامل ساعات. في الـ CI: 500 صف، يتأكد إن الكود سليم. والتدريب الحقيقي شغلة الـ orchestrator.</p>
</div>

## 2. CD

- **GitOps** (Kubernetes): الـ pipeline بيغيّر الـ tag في repo الـ manifests، و Argo CD ينفذ. [التفاصيل](../kubernetes/18-production-gitops.md).
- **الكورس** (Lambda): build ← push لـ ECR ← `aws lambda update-function-code`.

وفي الحالتين: staging ← request حقيقي ← موافقة ← production.

## 3. الـ infra بـ Terraform

الكورس بيبني: Kinesis (دخول وخروج) + Lambda + S3 + ECR. كل واحد module:

```hcl
module "rides_in" {
  source      = "./modules/kinesis"
  stream_name = "rides-${var.env}"
}

module "predictor" {
  source           = "./modules/lambda"
  image_uri        = var.image_uri
  source_stream    = module.rides_in.stream_arn
  model_bucket     = module.models.bucket
  model_version_id = var.model_version_id
}
```

و `stg.tfvars` و `prod.tfvars` بنفس الكود. لو الـ modules والـ state جداد عليك: [كورس Terraform](../terraform/11-modules.md).

<div class="mld-quiz" data-answer="1">
<p class="q"><code>terraform apply</code> بيرجّع الـ image القديمة كل مرة بعد ما الـ CD ينشر الجديدة. ليه؟</p>
<button>bug</button>
<button>اتنين بيكتبوا نفس القيمة</button>
<button>الـ state ضاع</button>
<p class="why">يا Terraform ياخد الـ tag كـ variable من الـ CD، يا <code>lifecycle { ignore_changes = [image_uri] }</code>. اختار صاحب واحد لكل قيمة.</p>
</div>

## 4. الأمان

- **OIDC** بدل access keys: الـ job ياخد credentials مؤقتة. مفيش مفتاح يتسرق.
- الـ CI بتاع الـ PRs ياخد صلاحية قراية بس.
- ثبّت الـ actions والـ images (الأأمن: SHA).
- scan للـ image: Trivy. والـ models كمان: مابتحمّلش pickle من بره.

## Exercises

??? question "1. model 8 اتنشر والشكاوي زادت. ترجع إزاي، وفي قد إيه؟"
    `git revert` لسطر `models:/taxi-duration/8`. دقيقة أو اتنين. الكود مااتغيرش فمفيش build. **جرّبها قبل ما تحتاجها.**

??? question "2. الـ CI نجح والـ production وقع: `No module named 'pandas'`."
    الـ tests شغالة على `requirements.txt`، والـ image على `requirements-serving.txt`. الـ integration test لازم يشغّل **الـ image نفسها**.

## Quick recap

- [x] مسارين: كود و model.
- [x] SHA tags.
- [x] Terraform للـ infra، و CD للـ versions.
- [x] OIDC.

*(الـ YAML متراجع كـ syntax. الـ pipelines والـ Terraform ماتشغلوش.)*

## Resources

- الفيديوهات: [6.7 Terraform](https://www.youtube.com/watch?v=zRcLgT7Qnio&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [6.8 Modules](https://www.youtube.com/watch?v=-6scXrFcPNk&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [6.9 End to end](https://www.youtube.com/watch?v=JVydd1K6R7M&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [6.10 Testing it](https://www.youtube.com/watch?v=YWao0rnqVoI&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [6.11 CI/CD](https://www.youtube.com/watch?v=OMwwZ0Z_cdk&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [6.12 CI](https://www.youtube.com/watch?v=xkTWF9c33mU&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK) · [6.13 CD](https://www.youtube.com/watch?v=jCNxqXCKh2s&list=PL3MmuxUbc_hIUISrluw_A7wDSmfOhErJK)
- [GitHub: OIDC in AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws) · [Zoomcamp Terraform code](https://github.com/DataTalksClub/mlops-zoomcamp/tree/main/06-best-practices/code/infrastructure)

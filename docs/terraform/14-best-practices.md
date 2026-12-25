---
tags:
  - Terraform
  - Terraform Associate
  - Best Practices
---

# Team Workflow & Best Practices

!!! abstract "الدرس ده في 30 ثانية"
    - الكود في **Git**. الـ state في **remote backend بـ lock**. الاتنين دول عمرهم ما يتلخبطوا.
    - محدش يعمل apply من جهازه على prod. الـ **pipeline** هي اللي بتعمل.
    - الـ PR فيه الـ **plan**، واللي بيتنفذ هو **نفس الـ plan** اللي اتراجع.
    - commit لـ `.terraform.lock.hcl`، و ignore لـ `.terraform/` و `*.tfstate`.

## 1. رحلة أي تغيير

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 230" role="img" aria-label="A change going through the pipeline">
<marker id="m141" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="10" y="80" width="100" height="60" rx="3"/><text class="vz-label" x="60" y="106.5" text-anchor="middle">Branch</text><text class="vz-sub" x="60" y="124.5" text-anchor="middle">edit .tf</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="135" y="80" width="120" height="60" rx="3"/><text class="vz-label" x="195" y="98" text-anchor="middle">CI checks</text><text class="vz-sub" x="195" y="116" text-anchor="middle">fmt, validate</text><text class="vz-sub" x="195" y="134" text-anchor="middle">scan</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="110,110 132,110" marker-end="url(#m141)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="280" y="80" width="110" height="60" rx="3"/><text class="vz-label" x="335" y="106.5" text-anchor="middle">plan</text><text class="vz-sub" x="335" y="124.5" text-anchor="middle">tfplan file</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="255,110 277,110" marker-end="url(#m141)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-shell" x="415" y="80" width="130" height="60" rx="3"/><text class="vz-label" x="480" y="106.5" text-anchor="middle">Human review</text><text class="vz-sub" x="480" y="124.5" text-anchor="middle">reads the plan</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="390,110 412,110" marker-end="url(#m141)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-kernel" x="570" y="80" width="135" height="60" rx="3"/><text class="vz-label" x="637.5" y="106.5" text-anchor="middle">Merge, apply</text><text class="vz-sub" x="637.5" y="124.5" text-anchor="middle">same tfplan</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="545,110 567,110" marker-end="url(#m141)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="480" y="185" text-anchor="middle">Z to destroy? why?</text></g>
</svg>
<ol class="mld-captions">
<li>branch جديد وتعدّل.</li>
<li>الـ CI: <code>fmt -check</code>، <code>validate</code>، و scan بـ TFLint / Trivy / Checkov.</li>
<li><code>plan -out=tfplan</code>، والنتيجة تتحط في الـ PR.</li>
<li>حد تاني يراجع <b>الـ plan</b> مش الكود بس.</li>
<li>بعد الـ merge: <code>apply tfplan</code>. نفس اللي اتراجع بالظبط.</li>
</ol>
</div>

مثال GitLab CI:

```yaml
stages: [validate, plan, apply]

default:
  image: hashicorp/terraform:1.12
  before_script:
    - terraform init -input=false

validate:
  stage: validate
  script:
    - terraform fmt -check -recursive
    - terraform validate

plan:
  stage: plan
  script:
    - terraform plan -input=false -out=tfplan
  artifacts:
    paths: [tfplan]     # contains secrets — keep artifacts private & short-lived

apply:
  stage: apply
  script:
    - terraform apply -input=false tfplan
  when: manual
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
```

!!! warning "خد بالك"
    الـ `tfplan` artifact ممكن يكون فيه secrets. خليه private وعمره قصير. والمثال ده بيعمل plan تاني على الـ main بعد الـ merge، فراجعه قبل ما تدوس على الـ manual apply.

## 2. إيه يدخل Git وإيه لأ

| | commit؟ | ليه |
|---|---|---|
| `*.tf` | أيوه | الكود |
| `.terraform.lock.hcl` | **أيوه** | نفس الـ provider versions للكل |
| `dev.tfvars` من غير أسرار | أيوه | مقاسات وأسماء |
| `.terraform/` | لأ | كبير، و `init` بيرجّعه |
| `*.tfstate*` | **لأ أبداً** | فيه أسرار |
| `tfplan` | لأ | ممكن فيه أسرار |

```gitignore
# Local .terraform directories
**/.terraform/*

# State files
*.tfstate
*.tfstate.*

# Crash logs
crash.log
crash.*.log

# Variable files that may contain secrets
*.tfvars
*.tfvars.json

# Override files
override.tf
override.tf.json
*_override.tf
*_override.tf.json

# CLI config
.terraformrc
terraform.rc

# Saved plans
*.tfplan
tfplan
```

الـ template ده بيتجاهل `*.tfvars` كلها. لو عندك واحد من غير أسرار، استثنيه: `!dev.tfvars`.

<div class="mld-quiz" data-answer="1">
<p class="q">الـ <code>.terraform.lock.hcl</code> في الـ <code>.gitignore</code> عند زميلك. إيه المشكلة؟</p>
<button>ولا حاجة، <code>init</code> هيعمله تاني</button>
<button>كل واحد والـ CI ممكن ياخدوا provider version مختلفة</button>
<button>الـ state هيضيع</button>
<p class="why">من غيره كل <code>init</code> بياخد أحدث نسخة مسموحة. "شغال عندي" هتبقى جملة يومية.</p>
</div>

## 3. شكل الـ project

```text
infra/
├── modules/
│   ├── network/
│   └── app/
└── envs/
    ├── dev/          # root module: backend + provider + calls modules
    ├── staging/
    └── prod/
```

كل environment ليها فولدر و backend و credentials. غلطة في dev مستحيل تلمس prod.

## 4. Checklist

**الكود**

- [ ] `fmt` و `validate` أوتوماتيك (VS Code أو pre-commit).
- [ ] مفيش قيم hard-coded: variables و locals و data sources.
- [ ] الأسماء snake_case، ومن غير تكرار النوع: `aws_instance.web` مش `aws_instance.web_instance`.
- [ ] `main.tf`, `variables.tf`, `outputs.tf`, `providers.tf` / `versions.tf`.
- [ ] `description` و `type` لكل variable، و `description` لكل output.
- [ ] `for_each` بدل `count` للحاجات اللي ليها أسماء.
- [ ] functions و dynamic بالمعقول. القراية أهم.

**Modules و versions**

- [ ] كود متكرر = module، ومعاه README (`terraform-docs` بيولّده).
- [ ] pin للـ modules (`version` / `?ref=`) والـ providers (`~>`) و `required_version`.
- [ ] commit للـ lock file.

**State**

- [ ] remote و encrypted و versioned و بـ lock.
- [ ] state صغير لكل component و environment.
- [ ] ماتعدّلوش بإيدك: `moved`, `removed`, `import`, `terraform state`.

**Security**

- [ ] OIDC أو roles، و least privilege للي بيشغّل Terraform.
- [ ] `ephemeral` + write-only للأسرار، و `sensitive` لو مش متاح.
- [ ] scan (Trivy, Checkov) و policy (Sentinel / OPA).

**التشغيل**

- [ ] apply من الـ pipeline بالـ plan المتراجع.
- [ ] `-var-file` لكل environment.
- [ ] أي حاجة اتعملت بإيد تتعملها import.
- [ ] `prevent_destroy` على الـ databases والـ state bucket.
- [ ] `-target` للطوارئ بس.
- [ ] drift check كل يوم: `plan -detailed-exitcode`.

## Exercises

??? question "1. راجع: الـ team حاطط الـ state في Git \"علشان الكل يشوفه\". قول 3 مشاكل."
    1. أسرار plain text في الـ history للأبد.
    2. مفيش lock: اتنين يعملوا apply مع بعض.
    3. اللي نسي يعمل pull هيشتغل على state قديم وممكن يعمل نسخ مكررة.

??? question "2. اكتب pre-commit hook بسيط."
    ```bash
    #!/usr/bin/env bash
    # .git/hooks/pre-commit
    set -e
    terraform fmt -check -recursive
    terraform validate
    ```
    (لازم `init` يكون اتعمل قبله، و `chmod +x` على الملف.)

## Quick recap

- [x] الكود في Git، والـ state في remote backend.
- [x] PR → checks → plan → review → apply لنفس الـ plan.
- [x] lock file: commit. و `.terraform/` و state و plans: ignore.
- [x] فولدر و state لكل environment.

## Resources

- [Recommended practices](https://developer.hashicorp.com/terraform/cloud-docs/recommended-practices) · [Style guide](https://developer.hashicorp.com/terraform/language/style) · [GitHub's Terraform.gitignore](https://github.com/github/gitignore/blob/main/Terraform.gitignore)

Previous: [13 · HCP Terraform](13-hcp-terraform.md) · Next: [15 · Labs](15-labs.md)

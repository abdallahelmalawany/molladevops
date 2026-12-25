---
tags:
  - Terraform
  - Terraform Associate
  - Exam
---

# Terraform Associate (004) Exam Guide

!!! abstract "الامتحان في سطرين"
    ساعة واحدة، أونلاين، إنجليزي، multiple choice، على Terraform **1.12**. السعر **70.50$** + ضرايب ومن غير إعادة مجانية، والشهادة بتعيش سنتين.

## 1. معلومات الامتحان

| | |
|---|---|
| الاسم | HashiCorp Certified: Terraform Associate **(004)** — مكان 003 |
| بيتختبر على | Terraform **1.12** |
| المدة | ساعة |
| الشكل | Multiple choice، online proctored |
| عدد الأسئلة | مش معلن رسمياً (اللي امتحنوا بيقولوا حوالي 57–60) |
| السعر | 70.50 USD + ضرايب. الإعادة مش مجانية |
| الصلاحية | سنتين |

الأرقام من [صفحة الشهادة الرسمية](https://developer.hashicorp.com/certifications/terraform-associate) في ديسمبر 2026. راجعها قبل ما تحجز.

!!! info "الجديد عن 003"
    - **4f** `depends_on` و `create_before_destroy` · **4g** custom conditions · **4h** Vault و ephemeral و write-only · **8c** workspaces و projects.
    - الاسم بقى HCP Terraform بدل Terraform Cloud.

!!! warning "ماتذاكرش features أحدث من 1.12 على إنها إجابة صح"
    مثلاً variables في الـ module `source` بقت مسموحة من 1.15، لكن في الامتحان الإجابة "لازم قيمة ثابتة".

## 2. كل objective فين

| # | Objective | الدرس |
|---|---|---|
| **1** | **IaC with Terraform** | |
| 1a, 1b | يعني إيه IaC ومميزاتها | [01](01-introduction.md#benefits-of-iac) |
| 1c | Multi-cloud, hybrid, service-agnostic | [01](01-introduction.md#why-terraform) · [02](02-providers.md) |
| **2** | **Fundamentals** | |
| 2a, 2b | Install, version, use providers | [02](02-providers.md) |
| 2c | Multiple providers | [02 → alias](02-providers.md#alias) |
| 2d | State | [09](09-state-backends.md) |
| **3** | **Core workflow** | |
| 3a–3g | init, validate, plan, apply, destroy, fmt | [04](04-workflow-cli.md) |
| **4** | **Configuration** | |
| 4a | `resource` و `data` | [03](03-resources-data.md) |
| 4b | References | [03 → references](03-resources-data.md#references) |
| 4c | Variables و outputs | [05](05-variables-outputs.md) |
| 4d | Complex types | [05 → types](05-variables-outputs.md#types) |
| 4e | Expressions و functions | [06](06-expressions-functions.md) |
| 4f | Dependencies و lifecycle | [03 → dependencies](03-resources-data.md#dependencies) |
| 4g | Custom conditions | [07](07-validation-conditions.md) |
| 4h | Sensitive data و Vault | [12](12-secrets-security.md) |
| **5** | **Modules** (sources, scope, usage, versions) | [11](11-modules.md) |
| **6** | **State** (local, locking, remote, drift) | [09](09-state-backends.md) |
| **7** | **Maintain** | |
| 7a | Import | [10](10-import-refactor.md) |
| 7b | Inspect state | [09 → state commands](09-state-backends.md#state-commands) |
| 7c | Verbose logging | [04 → debugging](04-workflow-cli.md#debugging) |
| **8** | **HCP Terraform** | [13](13-hcp-terraform.md) |

## 3. احفظ دول ليلة الامتحان

**الأوامر**

- `init` أول أمر، وآمن يتكرر. `-upgrade` للتحديث.
- `validate` محتاج init ومابيكلمش API. `fmt` الفولدر الحالي بس إلا بـ `-recursive`.
- `apply tfplan` من غير prompt. `destroy` = `apply -destroy`.
- `taint` و `refresh` **deprecated** ← `-replace` و `-refresh-only`.
- `state rm` مابيمسحش الـ resource الحقيقي.
- `TF_LOG`: TRACE الأكتر، DEBUG، INFO، WARN، ERROR. و `TF_LOG_PATH` للملف.

**الـ versions**

- `~> 1.2.0` = `< 1.3.0`. و `~> 1.2` = `< 2.0`.
- الـ lock file: **providers بس**، و commit.
- `version` في الـ module: **registry بس**.

**اللغة**

- Precedence: `-var` / `-var-file` > `*.auto.tfvars` > `terraform.tfvars.json` > `terraform.tfvars` > `TF_VAR_` > default.
- `for_each`: map أو set. `count`: بالـ index. مش الاتنين مع بعض.
- implicit dependency أحسن من `depends_on`.
- **مفيش user-defined functions.**
- `sensitive` بيخبّي من الـ CLI بس. `ephemeral` مابيتخزنش.
- provisioner = آخر حل. فشله = **tainted**.

**الـ state**

- JSON و plain text.
- backend من غير variables ← `-backend-config`.
- مش كل backend بيدعم locking. `force-unlock` للـ lock بتاعك بس.
- workspaces: نفس الكود، state مختلف. `default` مابيتمسحش. local في `terraform.tfstate.d/`.

**Modules و HCP**

- `NAMESPACE/NAME/PROVIDER`، والـ private: `HOST/ORG/NAME/PROVIDER`. الـ repo: `terraform-<PROVIDER>-<NAME>`.
- Organization ← Project ← Workspace. و VCS / CLI / API.
- Policies **بعد plan وقبل apply**: advisory / soft / hard mandatory.
- Terraform Enterprise = self-hosted + air-gapped.

## 4. امتحان صغير

جاوب من غير ما ترجع للدروس.

<div class="mld-quiz" data-answer="1">
<p class="q">1. عايز الـ replacement EC2 يتعمل قبل ما القديم يتمسح.</p>
<button><code>depends_on</code></button>
<button><code>lifecycle { create_before_destroy = true }</code></button>
<button><code>replace_triggered_by</code></button>
<p class="why">الـ default هو destroy ثم create.</p>
</div>

<div class="mld-quiz" data-answer="2">
<p class="q">2. <code>TF_VAR_env=dev</code>، <code>terraform.tfvars</code>: <code>stage</code>، <code>prod.auto.tfvars</code>: <code>prod</code>. مفيش flags. قيمة <code>var.env</code>؟</p>
<button>dev</button>
<button>stage</button>
<button>prod</button>
<p class="why"><code>*.auto.tfvars</code> بيغلب <code>terraform.tfvars</code> اللي بيغلب الـ env.</p>
</div>

<div class="mld-quiz" data-answer="0">
<p class="q">3. أنهي block يحذّر لو الـ health endpoint وقع من غير ما يوقف الـ apply؟</p>
<button><code>check</code></button>
<button><code>postcondition</code></button>
<button><code>validation</code></button>
<p class="why"><code>check</code> + <code>assert</code> = warning بس.</p>
</div>

<div class="mld-quiz" data-answer="2">
<p class="q">4. apply زميلك وقع وساب lock على الـ S3 state. تفكه بإيه؟</p>
<button><code>terraform state rm</code></button>
<button><code>terraform apply -lock=false</code></button>
<button><code>terraform force-unlock LOCK_ID</code></button>
<p class="why">بعد ما تتأكد إن محدش شغال. <code>-lock=false</code> بتتجاهل الـ lock بس مابتشيلوش، وخطر.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">5. <code>sensitive = true</code> على output بيمنع القيمة من التخزين في الـ state.</p>
<button>True</button>
<button>False</button>
<p class="why">محتاج ephemeral أو write-only.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">6. تغيّر <code>aws_instance.web</code> لـ <code>aws_instance.app</code> من غير recreate؟</p>
<button><code>terraform apply -replace</code></button>
<button><code>moved { from = aws_instance.web to = aws_instance.app }</code></button>
<button><code>ignore_changes</code></button>
<p class="why">أو <code>terraform state mv</code> بالطريقة القديمة.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">7. أنهي Sentinel level حد معاه صلاحية يقدر يعمله override؟</p>
<button>Advisory</button>
<button>Soft mandatory</button>
<button>Hard mandatory</button>
<p class="why">hard مفيش منه مهرب، و advisory أصلاً مابيوقفش.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">8. module <code>vpc</code> لـ AWS نسخة 1.0.0 في الـ private registry بتاع org <code>acme</code>. الـ source؟</p>
<button><code>acme/vpc/aws</code></button>
<button><code>app.terraform.io/acme/vpc/aws</code></button>
<button><code>git::https://app.terraform.io/acme/vpc?ref=1.0.0</code></button>
<p class="why">الـ private registry بيبدأ بالـ hostname، والنسخة في <code>version = "1.0.0"</code>.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">9. تحدّث الـ providers لأحدث نسخة الـ constraints سامحة بيها.</p>
<button><code>terraform get -update</code></button>
<button><code>terraform init -upgrade</code></button>
<button><code>terraform providers lock</code></button>
<p class="why"><code>get -update</code> للـ modules بس، و <code>providers lock</code> بيسجل hashes.</p>
</div>

<div class="mld-quiz" data-answer="0">
<p class="q">10. أنهي workflow بيشغّل speculative plan لوحده لما يتفتح pull request؟</p>
<button>VCS-driven</button>
<button>CLI-driven</button>
<button>API-driven</button>
<p class="why">الـ workspace متوصل بالـ repo.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">11. <code>terraform plan</code> بيكتب في الـ state؟</p>
<button>أيوه دايماً</button>
<button>لأ، بيعمل refresh في الذاكرة بس</button>
<button>لو فيه drift بس</button>
<p class="why">اللي بيكتب هو apply، حتى <code>apply -refresh-only</code>.</p>
</div>

<div class="mld-quiz" data-answer="2">
<p class="q">12. فين الـ state بتاع workspace اسمه dev مع local backend؟</p>
<button><code>terraform.tfstate</code></button>
<button><code>.terraform/dev/terraform.tfstate</code></button>
<button><code>terraform.tfstate.d/dev/terraform.tfstate</code></button>
<p class="why">الـ <code>default</code> بس هو اللي في <code>terraform.tfstate</code>.</p>
</div>

## 5. خطة أسبوعين

| أيام | إيه |
|---|---|
| 1–3 | 01–04 + Lab 0 |
| 4–6 | 05–08 + Lab 1 و 2 |
| 7–9 | 09–11 + Lab 3 و 5 و 7 |
| 10–11 | 12–13، واعمل free account على HCP Terraform وجرّب الـ `cloud` block |
| 12 | Practice exam، وارجع للي غلطت فيه |
| 13 | الـ quizzes اللي في كل الدروس + [Cheat sheet](16-cheatsheet.md) |
| 14 | الجزء 3 من الصفحة دي، ونام بدري |

## Resources

- [Study path (004)](https://developer.hashicorp.com/terraform/tutorials/certification-004/associate-study-004) · [Review list (004)](https://developer.hashicorp.com/terraform/tutorials/certification-004/associate-review-004)

Previous: [16 · Cheat sheet](16-cheatsheet.md) · Next: [18 · What changed](18-changes.md)

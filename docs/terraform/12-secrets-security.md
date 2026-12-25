---
tags:
  - Terraform
  - Terraform Associate
  - Security
---

# Secrets & Sensitive Data

<span class="exam-tag">Obj 4h · جديد في 004</span>

!!! abstract "الدرس ده في 30 ثانية"
    - مفيش secret في الكود ولا في Git. نقطة.
    - `sensitive = true` = ستارة على الشاشة. الـ secret لسه **في الـ state**.
    - **`ephemeral`** (1.10) + **write-only arguments** `*_wo` (1.11) = مابيتخزنش **خالص**.
    - المكان الصح للأسرار: Vault أو AWS Secrets Manager أو Azure Key Vault.
    - في الـ CI: **OIDC** بدل access keys ثابتة.

## 1. الـ secret ممكن يتسرب منين؟

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 250" role="img" aria-label="Where a password can leak">
<marker id="m121" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="25" y="95" width="130" height="60" rx="3"/><text class="vz-label" x="90" y="130" text-anchor="middle">db_password</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="260" y="15" width="190" height="46" rx="3"/><text class="vz-label" x="355" y="43" text-anchor="middle">Git history</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="155,110 257,42" marker-end="url(#m121)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="260" y="75" width="190" height="46" rx="3"/><text class="vz-label" x="355" y="103" text-anchor="middle">CLI output / CI logs</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="155,120 257,98" marker-end="url(#m121)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="260" y="135" width="190" height="46" rx="3"/><text class="vz-label" x="355" y="163" text-anchor="middle">State file</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="155,130 257,158" marker-end="url(#m121)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-kernel" x="260" y="195" width="190" height="46" rx="3"/><text class="vz-label" x="355" y="223" text-anchor="middle">Saved plan, TF_LOG</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="155,140 257,214" marker-end="url(#m121)"/></g>
<g data-step="2" class="keep"><text class="vz-sub" x="470" y="42" text-anchor="start">use a secret manager</text></g>
<g data-step="3" class="keep"><text class="vz-sub" x="470" y="102" text-anchor="start">sensitive = true</text></g>
<g data-step="4" class="keep"><text class="vz-sub" x="470" y="162" text-anchor="start">ephemeral + write-only</text></g>
<g data-step="5" class="keep"><text class="vz-sub" x="470" y="222" text-anchor="start">treat both as secrets</text></g>
</svg>
<ol class="mld-captions">
<li>عندك password لازم يوصل للـ database.</li>
<li>لو في <code>.tf</code> أو <code>.tfvars</code> → بقى في Git <b>للأبد</b>، حتى لو مسحته في commit بعده.</li>
<li>الـ plan بيطبعه على الشاشة وفي الـ CI logs → <code>sensitive</code> بتخبيه.</li>
<li>الـ state بيحفظه plain text → الحل الحقيقي: ephemeral و write-only.</li>
<li>والـ plan المحفوظ والـ debug logs → عاملهم معاملة الـ secret.</li>
</ol>
</div>

سرّبت secret في Git؟ مسح الـ commit مش كفاية: **غيّر الـ secret نفسه (rotate)** الأول.

## 2. المستويات من الأضعف للأقوى

| الطريقة | بره الكود؟ | بره الشاشة؟ | بره الـ state؟ |
|---|---|---|---|
| مكتوب في `.tf` | لأ | لأ | لأ |
| `TF_VAR_...` لوحدها | أيوه | لأ | لأ |
| + `sensitive = true` | أيوه | أيوه | لأ |
| Vault بـ `data` source | أيوه | أيوه | **لأ!** |
| `ephemeral` + `*_wo` | أيوه | أيوه | **أيوه** |

### `sensitive`

```hcl
variable "db_password" {
  type      = string
  sensitive = true
}

output "db_password" {
  value     = var.db_password
  sensitive = true # required when an output contains a sensitive value
}
```

- بتظهر `(sensitive value)`.
- **بتنتشر**: أي expression فيها قيمة sensitive بتبقى sensitive.
- output فيه قيمة sensitive لازم يتعلّم `sensitive = true` هو كمان، وإلا error.
- `sensitive(x)` بتحط العلامة، و `nonsensitive(x)` بتشيلها.

### Environment variable

```bash
export TF_VAR_db_password="S3cr3t!"      # sets var.db_password
terraform apply
unset TF_VAR_db_password                 # remove afterwards
```

بره الكود، بس لو دخلت في argument عادي لسه في الـ **state**.

## 3. Ephemeral و write-only {#ephemeral}

الفكرة: زي رسالة بتختفي بعد ما تتقري. القيمة موجودة وقت الـ run، تتبعت للـ API، وماتتكتبش في أي ملف.

<div class="mld-stepper" data-interval="3800">
<svg viewBox="0 0 720 250" role="img" aria-label="A secret that never touches state">
<marker id="m122" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="20" y="30" width="170" height="66" rx="3"/><text class="vz-label" x="105" y="59.5" text-anchor="middle">Secrets Manager</text><text class="vz-sub" x="105" y="77.5" text-anchor="middle">prod/db/password</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="270" y="30" width="190" height="66" rx="3"/><text class="vz-label" x="365" y="59.5" text-anchor="middle">ephemeral block</text><text class="vz-sub" x="365" y="77.5" text-anchor="middle">only in memory</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow-accent vz-dash" points="190,63 267,63" marker-end="url(#m122)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="540" y="30" width="160" height="66" rx="3"/><text class="vz-label" x="620" y="59.5" text-anchor="middle">RDS database</text><text class="vz-sub" x="620" y="77.5" text-anchor="middle">password_wo</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow-accent vz-dash" points="460,63 537,63" marker-end="url(#m122)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="270" y="160" width="190" height="60" rx="3"/><text class="vz-label" x="365" y="186.5" text-anchor="middle">terraform.tfstate</text><text class="vz-sub" x="365" y="204.5" text-anchor="middle">password_wo_version = 1</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="365,96 365,157" marker-end="url(#m122)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="485" y="196" text-anchor="start">no password here</text></g>
</svg>
<ol class="mld-captions">
<li>الـ password متخزن في <b>Secrets Manager</b> (أو Vault).</li>
<li><code>ephemeral</code> block بيقراه وقت الـ run <b>في الذاكرة بس</b>.</li>
<li>بيتبعت لـ argument نوعه <b>write-only</b> (اسمه بينتهي بـ <code>_wo</code>).</li>
<li>الـ state فيه <b>رقم الـ version</b> بس. عايز تغيّر الـ password؟ غيّره في Secrets Manager وزوّد الرقم.</li>
</ol>
</div>

**Variable أو output** (1.10):

```hcl
variable "db_password" {
  type      = string
  sensitive = true
  ephemeral = true # available during the run, never persisted
}
```

**Resource** (1.10) — بيجيب قيمة مؤقتة. بتناديها `ephemeral.<TYPE>.<NAME>.<ATTR>`:

```hcl
ephemeral "aws_secretsmanager_secret_version" "db" {
  secret_id = "prod/db/password"
}
```

**Write-only argument** (1.11):

```hcl
resource "aws_db_instance" "main" {
  identifier          = "app-db"
  engine              = "postgres"
  instance_class      = "db.t4g.micro"
  allocated_storage   = 20
  username            = "app"
  password_wo         = ephemeral.aws_secretsmanager_secret_version.db.secret_string
  password_wo_version = 1 # increment to rotate
  skip_final_snapshot = true
}
```

ليه فيه `password_wo_version`؟ Terraform مش حافظ الـ password، فمايعرفش إنه اتغير. إنت اللي بتقوله لما تزوّد الرقم.

الـ ephemeral مسموح في: ephemeral variables و outputs (بتاعة child modules)، و locals، و ephemeral resources، و write-only arguments، وإعدادات الـ provider والـ provisioner. في أي مكان تاني:

<div class="mld-term" data-title="ephemeral في مكان غلط" data-prompt="$">
<pre class="cmd">terraform plan</pre>
<pre class="out">Error: Ephemeral value used in non-ephemeral context
   9: resource "terraform_data" "c" { input = var.tok }
Attribute ".input" is referencing an ephemeral value but ephemeral values can
be referenced only by other ephemeral attributes or by write-only ones.</pre>
</div>

ده كويس: Terraform **بيمنعك** تسرّبه للـ state بالغلط.

<div class="mld-quiz" data-answer="0">
<p class="q">الـ password جاي من <code>data "vault_kv_secret_v2"</code> ورايح لـ <code>password</code> العادي. موجود في الـ state؟</p>
<button>أيوه، plain text</button>
<button>لأ، لأنه جاي من Vault</button>
<button>أيوه بس متشفّر</button>
<p class="why">الـ data source نتيجته بتتخزن في الـ state، والـ argument العادي كمان. لازم <code>ephemeral</code> + <code>password_wo</code>.</p>
</div>

## 4. HashiCorp Vault

```hcl
provider "vault" {
  address = "https://vault.example.com:8200"
  # token from VAULT_TOKEN env var, or auth_login {} block
}

# Classic data source — value WILL be stored in state
data "vault_kv_secret_v2" "db" {
  mount = "secret"
  name  = "prod/db"
}

# Ephemeral resource (recent Vault provider releases) — NOT stored in state
ephemeral "vault_kv_secret_v2" "db" {
  mount = "secret"
  name  = "prod/db"
}

resource "aws_db_instance" "main" {
  # ...
  password_wo         = ephemeral.vault_kv_secret_v2.db.data["password"]
  password_wo_version = 1
}
```

ليه Vault: مكان واحد متشفّر، policies دقيقة، **audit log**، و **revoke**. وأحلى حاجة **dynamic secrets**: بيعمل لك AWS keys بتعيش ساعة وتموت لوحدها.

للتجربة: `vault server -dev`.

## 5. Credentials الـ cloud نفسها

- على جهازك: SSO أو profile.
- في الـ CI: **OIDC** (GitHub Actions / GitLab → IAM role).
- في HCP Terraform: **dynamic provider credentials**.

## 6. احمي الـ state

- encryption at rest (`encrypt = true` أو KMS) + TLS.
- أقل عدد ناس يقدر يقرا الـ bucket.
- versioning.
- `*.tfstate` في الـ `.gitignore`.

## 7. Scan قبل الـ apply

**Trivy** (كان tfsec)، **Checkov**، **TFLint**، **KICS** في الـ pipeline، و Sentinel / OPA في HCP Terraform.

## Exercises

??? question "1. زميلك قال: \"حطينا sensitive = true، يبقى الـ password أمان\". ترد إزاي؟"
    خليه يشغّل `terraform output db_password` أو يفتح الـ state. الـ `sensitive` بتأثر على عرض الـ plan والـ apply بس. محتاجين ephemeral + write-only، أو على الأقل remote backend مشفّر و access محدود.

??? question "2. غيّرت الـ password في Secrets Manager، والـ apply بيقول No changes. ليه؟"
    الـ write-only مش متخزن فمفيش حاجة يقارنها. زوّد `password_wo_version` من 1 لـ 2.

<div class="mld-quiz" data-answer="2">
<p class="q">أنهي طريقة بتخلي الـ secret مايوصلش للـ state؟</p>
<button><code>sensitive = true</code></button>
<button><code>TF_VAR_password</code></button>
<button>write-only argument بياخد من ephemeral resource</button>
<p class="why">الأولى والتانية بيخبّوا من الشاشة والكود. الـ state محتاج ephemeral / write-only.</p>
</div>

## Quick recap

- [x] مفيش secrets في Git. ولو اتسرب: rotate.
- [x] `sensitive` = عرض بس.
- [x] `ephemeral` + `*_wo` + `*_wo_version` = بره الـ state والـ plan.
- [x] Vault: الـ `data` بيتخزن، والـ `ephemeral` لأ.
- [x] OIDC في الـ CI.

## Resources

- [Manage sensitive data](https://developer.hashicorp.com/terraform/language/manage-sensitive-data) · [Ephemeral blocks](https://developer.hashicorp.com/terraform/language/block/ephemeral) · [Vault](https://developer.hashicorp.com/vault/docs)

Previous: [11 · Modules](11-modules.md) · Next: [13 · HCP Terraform](13-hcp-terraform.md)

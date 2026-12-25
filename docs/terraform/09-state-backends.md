---
tags:
  - Terraform
  - Terraform Associate
  - State
---

# State, Backends & Workspaces

<span class="exam-tag">Obj 2d</span><span class="exam-tag">Obj 6a–6d</span><span class="exam-tag">Obj 7b</span>

!!! abstract "الدرس ده في 30 ثانية"
    - الـ **state** = دفتر بيربط الاسم في الكود (`aws_instance.web`) بالـ ID الحقيقي (`i-0abc`).
    - فيه **كل القيم plain text**، حتى الـ passwords. **عمره ما يدخل Git.**
    - شغل لوحدك: local. مع team: **remote backend + locking**.
    - S3 دلوقتي بيعمل lock لوحده: `use_lockfile = true`. (DynamoDB بقى deprecated.)
    - **Drift** = حد غيّر من بره. `apply` ترجّعه، أو `apply -refresh-only` تقبله.
    - CLI workspaces = نفس الكود، state مختلف.

## 1. الـ state إيه وليه؟

زي **دفتر العهدة** في المخزن: الكود بيقول "عندي سيرفر اسمه web"، والدفتر بيقول "ده الجهاز رقم i-0abc". من غيره، Terraform مايعرفش أنهي سيرفر في الـ 200 اللي عندك بتاعه.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 230" role="img" aria-label="State maps code to real objects">
<marker id="m091" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="25" y="70" width="185" height="90" rx="3"/><text class="vz-label" x="117.5" y="103" text-anchor="middle">Code</text><text class="vz-sub" x="117.5" y="121" text-anchor="middle">aws_instance.web</text><text class="vz-sub" x="117.5" y="139" text-anchor="middle">aws_s3_bucket.logs</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="520" y="70" width="175" height="90" rx="3"/><text class="vz-label" x="607.5" y="103" text-anchor="middle">AWS</text><text class="vz-sub" x="607.5" y="121" text-anchor="middle">i-0abc123, i-0777...</text><text class="vz-sub" x="607.5" y="139" text-anchor="middle">myco-logs, other-bucket</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="265" y="55" width="200" height="120" rx="3"/><text class="vz-label" x="365" y="103" text-anchor="middle">terraform.tfstate</text><text class="vz-sub" x="365" y="121" text-anchor="middle">web  =  i-0abc123</text><text class="vz-sub" x="365" y="139" text-anchor="middle">logs  =  myco-logs</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="210,115 262,115" marker-end="url(#m091)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="465,115 517,115" marker-end="url(#m091)"/></g>
<g data-only="4"><path d="M451 41L479 69M479 41L451 69" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="212" text-anchor="middle">state lost: Terraform would create everything again</text></g>
</svg>
<ol class="mld-captions">
<li>الكود فيه <b>أسماء</b> من عندك.</li>
<li>الـ cloud فيه حاجات كتير بـ <b>IDs</b>. بعضها بتاعك، وبعضها مش بتاعك.</li>
<li>الـ state هو <b>الربط</b> بينهم، ومعاه نسخة من كل الـ attributes.</li>
<li>ضاع الـ state؟ Terraform هيفتكر إن مفيش حاجة موجودة ويعمل كله من الأول. لازم تعمل <code>import</code> لكل حاجة.</li>
</ol>
</div>

الـ state بيستخدمه في 4 حاجات: **الربط**، **metadata** (زي ترتيب المسح)، **performance** (cache للقيم)، و **collaboration** لما يبقى remote.

!!! danger "الـ state فيه أسرارك"
    كل القيم مكتوبة **plain text**، حتى اللي عليها `sensitive`. يبقى: remote backend مشفّر، access محدود، و **ماتعملوش commit**.

- **ماتعدّلش الملف بإيدك.** فيه أوامر `terraform state`.
- مع الـ local backend فيه نسخة احتياطية: `terraform.tfstate.backup`.

<div class="mld-quiz" data-answer="1">
<p class="q">عملت <code>sensitive = true</code> على الـ password. موجود فين دلوقتي؟</p>
<button>متشفّر في الـ state</button>
<button>plain text في الـ state، ومتخبّي من الشاشة بس</button>
<button>مش متخزن خالص</button>
<p class="why"><code>sensitive</code> للعرض بس. علشان مايتخزنش أصلاً: ephemeral و write-only في الدرس 12.</p>
</div>

## 2. Local backend

<span class="exam-tag">Obj 6a</span>

ده الافتراضي: `terraform.tfstate` في نفس الفولدر، والـ lock بتاعه من الـ OS.

```hcl
terraform {
  backend "local" {
    path = "relative/path/to/terraform.tfstate" # optional
  }
}
```

كويس للتعلّم. مش للـ team: مفيش مشاركة، بيضيع مع اللابتوب، والأسرار على كل جهاز.

## 3. Remote backend

<span class="exam-tag">Obj 6c</span>

الـ **backend** = الـ state متخزن فين. أشهرهم: `s3`, `azurerm`, `gcs`, `kubernetes`, `consul`, `http`, `pg`, `oss`, `cos`… و HCP Terraform (بالـ `cloud` block).

```hcl
terraform {
  backend "s3" {
    bucket       = "mycompany-tf-state"
    key          = "network/prod/terraform.tfstate" # path inside the bucket
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true # S3-native state locking (1.10+, GA in 1.11)
  }
}
```

- الـ IAM: `s3:ListBucket` على الـ bucket، و `s3:GetObject` + `s3:PutObject` على الـ key، وكمان الاتنين دول + `s3:DeleteObject` على ملف الـ `.tflock`.
- شغّل **versioning** على الـ bucket (ترجّع state قديم)، و encryption، واقفل الـ public access.

!!! warning "Deprecated: DynamoDB locking"
    الشروحات القديمة بتقولك اعمل `dynamodb_table` بـ partition key اسمه `LockID`. من **1.11** الـ S3 بيعمل lock لوحده بملف `.tflock`. في النقل ممكن تحط الاتنين مع بعض، وبعدين تشيل DynamoDB.

    وكمان: backends زي `etcd`, `etcdv3`, `artifactory`, `manta`, `swift` **اتشالت من 1.3**.

قواعد الـ block ده:

- **backend واحد** بس، جوه `terraform {}`.
- **مفيش variables ولا expressions** جواه.
- أي تغيير فيه = `terraform init` تاني.

### Partial configuration

طب لو عايز dev و prod في أماكن مختلفة والـ variables ممنوعة؟ سيبه ناقص وكمّله من بره:

```hcl
terraform {
  backend "s3" {} # empty / partial
}
```

```bash
terraform init -backend-config=backend-prod.hcl
terraform init -backend-config="bucket=mycompany-tf-state" -backend-config="key=app/prod.tfstate"
```

### تنقل من backend للتاني

```bash
terraform init -migrate-state    # copy state from old backend to new one
terraform init -reconfigure      # use new backend config without migrating
```

علشان ترجع local: امسح الـ backend block وشغّل `terraform init -migrate-state`.

<div class="mld-quiz" data-answer="1">
<p class="q">كتبت <code>bucket = var.state_bucket</code> جوه الـ backend block. النتيجة؟</p>
<button>هيسألك على القيمة</button>
<button>error، الـ backend مابيقبلش variables</button>
<button>هياخد الـ default</button>
<p class="why">الـ backend بيتجهّز في <code>init</code> قبل ما الـ variables تتقري أصلاً. الحل <code>-backend-config</code>.</p>
</div>

## 4. Locking

<span class="exam-tag">Obj 6b</span>

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 250" role="img" aria-label="State locking with two people">
<marker id="m092" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect class="vz-box vz-shell" x="25" y="25" width="150" height="55" rx="3"/><text class="vz-label" x="100" y="49" text-anchor="middle">Ali</text><text class="vz-sub" x="100" y="67" text-anchor="middle">terraform apply</text></g>
<g><rect class="vz-box vz-shell" x="25" y="165" width="150" height="55" rx="3"/><text class="vz-label" x="100" y="189" text-anchor="middle">Mona</text><text class="vz-sub" x="100" y="207" text-anchor="middle">terraform apply</text></g>
<g><rect class="vz-box vz-app" x="500" y="85" width="190" height="80" rx="3"/><text class="vz-label" x="595" y="121.5" text-anchor="middle">S3 bucket</text><text class="vz-sub" x="595" y="139.5" text-anchor="middle">terraform.tfstate</text></g>
<g data-only="1"><polyline class="vz-arrow-accent vz-dash" points="175,52 497,105" marker-end="url(#m092)"/></g>
<g data-only="2"><polyline class="vz-arrow-accent vz-dash" points="175,52 497,105" marker-end="url(#m092)"/></g>
<g data-only="3"><polyline class="vz-arrow-accent vz-dash" points="175,52 497,105" marker-end="url(#m092)"/></g>
<g data-only="1"><rect class="vz-box vz-kernel" x="505" y="25" width="180" height="36" rx="3"/><text class="vz-label" x="595" y="48" text-anchor="middle">.tflock  (Ali)</text></g>
<g data-only="2"><rect class="vz-box vz-kernel" x="505" y="25" width="180" height="36" rx="3"/><text class="vz-label" x="595" y="48" text-anchor="middle">.tflock  (Ali)</text></g>
<g data-only="4"><rect class="vz-box vz-kernel" x="505" y="25" width="180" height="36" rx="3"/><text class="vz-label" x="595" y="48" text-anchor="middle">.tflock  (Mona)</text></g>
<g data-only="2"><polyline class="vz-arrow" points="175,192 497,145" marker-end="url(#m092)"/></g>
<g data-only="4"><polyline class="vz-arrow-accent vz-dash" points="175,192 497,145" marker-end="url(#m092)"/></g>
<g data-only="2"><path d="M326 154L354 182M354 154L326 182" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="330" y="225" text-anchor="middle">Error acquiring the state lock</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="330" y="225" text-anchor="middle">Ali finished: lock removed, new state saved</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="330" y="225" text-anchor="middle">Mona runs again and sees Ali's changes</text></g>
</svg>
<ol class="mld-captions">
<li>علي بدأ apply. أول حاجة: حط <b>lock</b> على الـ state.</li>
<li>منى شغّلت apply في نفس اللحظة. الـ lock موجود → <b>بيترفض</b>. من غيره، الاتنين كانوا هيكتبوا فوق بعض والـ state يتبوظ.</li>
<li>علي خلّص: الـ state الجديد اتحفظ والـ lock اتشال.</li>
<li>منى تعيد، وتشوف اللي علي عمله. تمام.</li>
</ol>
</div>

- أوتوماتيك لأي عملية ممكن تكتب state، لو الـ backend بيدعمه. (Local, S3, azurerm, gcs, consul, kubernetes, pg, HCP Terraform بيدعموا. مش كل الـ backends.)

```bash
terraform plan -lock-timeout=120s      # wait for a lock instead of failing immediately
terraform force-unlock LOCK_ID         # manual unlock — only for YOUR stale lock
```

!!! danger "`force-unlock`"
    استخدمه بس لما الـ run بتاعك إنت يقع ويسيب الـ lock وراه. لو حد تاني **فعلاً شغال** وفكيت الـ lock، هيبقى فيه اتنين بيكتبوا.

## 5. أوامر `terraform state` {#state-commands}

<span class="exam-tag">Obj 7b</span>

| Command | بيعمل إيه |
|---|---|
| `state list` | كل العناوين |
| `state show ADDR` | تفاصيل واحد |
| `state mv SRC DST` | يغيّر الاسم من غير مسح. *الأحسن: `moved`* |
| `state rm ADDR` | **ينساه** — مابيمسحوش من الـ cloud. *الأحسن: `removed`* |
| `state pull` | يطبع الـ remote state كـ JSON |
| `state push FILE` | يرفع state بإيدك. خطر |
| `state replace-provider OLD NEW` | يغيّر مصدر الـ provider |

```bash
terraform state list
terraform state show 'aws_iam_user.users["alice"]'     # quote addresses with brackets
terraform state mv aws_instance.web aws_instance.app
terraform state rm aws_s3_bucket.legacy
```

الـ quotes الـ single مهمة لما يكون فيه `[" "]`، علشان الـ shell مايبوّظهاش.

## 6. Drift {#drift}

<span class="exam-tag">Obj 6d</span>

حد دخل الـ console وغيّر tag بإيده. الكود بيقول حاجة والواقع حاجة.

| عايز… | اعمل |
|---|---|
| **ترجّع** الواقع زي الكود | `terraform apply` |
| **تقبل** التغيير في الـ state | `terraform apply -refresh-only` (وبعدين عدّل الكود كمان) |
| الحاجة اتبوظت، ابنيها من جديد | `terraform apply -replace=ADDR` |
| الـ attribute ده دايماً بيتغير من بره | `lifecycle { ignore_changes = [...] }` |

!!! warning "Deprecated: `terraform refresh`"
    بيحدّث الـ state من غير ما يوريك ولا يسألك. لو الـ credentials غلط ممكن يفتكر إن كله اتمسح! استخدم `apply -refresh-only`.

HCP Terraform (Standard و Premium) عندها drift detection أوتوماتيك.

<div class="mld-quiz" data-answer="1">
<p class="q">حد زوّد tag من الـ console، وإنت عملت <code>apply -refresh-only</code> بس. الـ apply العادي الجاي هيعمل إيه؟</p>
<button>مفيش تغيير</button>
<button>هيشيل الـ tag، لأن الكود لسه مش فيه</button>
<button>هيزوّد الـ tag في الكود</button>
<p class="why"><code>-refresh-only</code> حدّثت الـ **state** بس. الكود لسه بيقول "مفيش tag"، والكود هو اللي بيكسب.</p>
</div>

## 7. State كبير وبطيء؟

- **قسّمه**: network لوحدها، data لوحدها، app لوحدها. كل واحدة فولدر و state. أسرع، ولو حاجة وقعت الضرر أصغر.
- `-refresh=false` · `-parallelism=N` · `-target` (طوارئ).
- HCP Terraform **Stacks** لإدارة أجزاء كتير مع بعض.

### والأجزاء تكلم بعض إزاي؟

`terraform_remote_state` بيقرا الـ **outputs** بتاعة project تاني:

```hcl
data "terraform_remote_state" "network" {
  backend = "s3"
  config = {
    bucket = "mycompany-tf-state"
    key    = "network/prod/terraform.tfstate"
    region = "us-east-1"
  }
}

resource "aws_instance" "app" {
  subnet_id     = data.terraform_remote_state.network.outputs.private_subnet_ids[0]
  ami           = data.aws_ami.al2023.id
  instance_type = "t3.micro"
}
```

بيوصل للـ outputs بس، لكن **اللي بيقراه محتاج صلاحية على الـ state كله** — يعني الأسرار كمان. بدايل أأمن: data sources عادية بالـ tags، أو SSM Parameter Store، أو `tfe_outputs` في HCP Terraform.

## 8. CLI workspaces {#workspaces}

نفس الفولدر ونفس الكود، بس **كل workspace ليه state لوحده**.

<div class="mld-term" data-title="terraform workspace" data-prompt="$">
<pre class="cmd">terraform workspace new dev</pre>
<pre class="out">Created and switched to workspace "dev"!</pre>
<pre class="cmd">terraform apply -auto-approve</pre>
<pre class="out">name = "app-dev"</pre>
<pre class="cmd">terraform workspace new prod</pre>
<pre class="cmd">terraform apply -auto-approve</pre>
<pre class="out">name = "app-prod"</pre>
<pre class="cmd">terraform workspace list</pre>
<pre class="out">  default
  dev
* prod</pre>
<pre class="cmd">find . -name "*.tfstate"</pre>
<pre class="out">./terraform.tfstate.d/dev/terraform.tfstate
./terraform.tfstate.d/prod/terraform.tfstate</pre>
<pre class="cmd">terraform workspace select dev; terraform workspace delete prod</pre>
<pre class="out">Error: Workspace is not empty</pre>
</div>

```bash
terraform workspace list            # * marks the current one
terraform workspace show
terraform workspace new dev
terraform workspace select prod     # -or-create flag available
terraform workspace delete dev      # must not be current; state must be empty (or -force)
```

- دايماً فيه **`default`** وماينفعش يتمسح.
- الاسم الحالي جوه الكود: `terraform.workspace`:

```hcl
locals {
  instance_type = {
    default = "t3.micro"
    dev     = "t3.micro"
    staging = "t3.medium"
    prod    = "t3.large"
  }
}

resource "aws_instance" "app" {
  ami           = data.aws_ami.al2023.id
  instance_type = local.instance_type[terraform.workspace]
  tags          = { Name = "app-${terraform.workspace}" }
}
```

!!! warning "workspaces مش عزل حقيقي بين dev و prod"
    نفس الكود ونفس الـ backend ونفس الـ credentials غالباً، وسهل تنسى إنت واقف فين وتعمل destroy للـ prod. للعزل الحقيقي: **فولدر منفصل (root module) لكل environment**، أو HCP Terraform workspaces.

!!! note "CLI workspace ≠ HCP Terraform workspace"
    في HCP الـ workspace وحدة كاملة: كود و variables و state وصلاحيات وتاريخ. [الدرس 13](13-hcp-terraform.md).

## Exercises

??? question "1. الـ state عندك local وعايز تنقله S3. الخطوات؟"
    1. اعمل الـ bucket (versioning + encryption) من project منفصل.
    2. زوّد `backend "s3" { ... use_lockfile = true }`.
    3. `terraform init -migrate-state` ووافق.
    4. اتأكد: `terraform state list`، وبعدها امسح الملف المحلي.

??? question "2. عملت `terraform state rm aws_s3_bucket.logs` والـ block لسه في الكود. الـ plan الجاي؟"
    `1 to add`. Terraform نسي الـ bucket والكود عايزه، فهيحاول يعمله — وهيقع لأن الاسم متاخد. لازم تمسح الـ block كمان، أو تستخدم `removed`.

??? question "3. الـ CI وقع في نص apply وكل الـ runs بعده بتقول state locked."
    اتأكد إن مفيش run شغال فعلاً، خد الـ Lock ID من رسالة الـ error، وشغّل `terraform force-unlock <LOCK_ID>`.

## Quick recap

- [x] state = الربط بين الكود والـ IDs، وفيه أسرار plain text.
- [x] Team = remote + lock. و S3: `use_lockfile = true`.
- [x] backend من غير variables: `-backend-config`. تغييره: `init -migrate-state`.
- [x] `state rm` بينسى، مابيمسحش.
- [x] Drift: `apply` يرجّع، `-refresh-only` يقبل.
- [x] workspaces = نفس الكود، state مختلف.

## Resources

- [State](https://developer.hashicorp.com/terraform/language/state) · [S3 backend](https://developer.hashicorp.com/terraform/language/backend/s3) · [Workspaces](https://developer.hashicorp.com/terraform/cli/workspaces)

Previous: [08 · Provisioners](08-provisioners.md) · Next: [10 · Import & refactoring](10-import-refactor.md)

---
tags:
  - Terraform
  - Terraform Associate
  - Providers
---

# Providers

<span class="exam-tag">Obj 2a</span><span class="exam-tag">Obj 2b</span><span class="exam-tag">Obj 2c</span>

!!! abstract "الدرس ده في 30 ثانية"
    - الـ **provider** = plugin بيعرّف Terraform إزاي يكلم API معين.
    - `required_providers` بتقول **أنهي provider وأنهي version**. و `provider {}` بتقول **إعداداته** (region، profile).
    - `~> 6.0` = أي 6.x. و `~> 6.2.1` = أي 6.2.x بس.
    - **`.terraform.lock.hcl`** بيثبّت الـ versions والـ checksums → **لازم** يتعمله commit.
    - نفس الـ provider بأكتر من region أو account → **`alias`**.

## 1. الـ provider إيه بالظبط؟

زي **driver الطابعة**: الـ Windows مايعرفش يكلم كل طابعة في الدنيا، فكل شركة بتعمل driver. كل provider بيضيف مجموعة **resource types** و **data sources**، وبينزل ويتحدّث **لوحده** بعيد عن Terraform نفسه.

أنواعهم: cloud (AWS, Azure, GCP)، و platform (Kubernetes, Helm)، و SaaS (GitHub, Datadog, Cloudflare)، و utility (`random`, `tls`, `local`, `http`). كلهم على [Terraform Registry](https://registry.terraform.io/browse/providers).

| Tier على الـ Registry | مين مسؤول عنه |
|---|---|
| **Official** | HashiCorp (الـ namespace `hashicorp/…`) |
| **Partner** | شركة تانية، و HashiCorp راجعته (كان اسمه *Verified*) |
| **Community** | أفراد أو مجموعات |
| **Archived** | مات، محدش بيصينه |

## 2. تعرّف provider إزاي؟

محتاج **block‑ين** بيكملوا بعض:

```hcl
terraform {
  required_version = ">= 1.12.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws" # <HOSTNAME>/<NAMESPACE>/<TYPE>; hostname defaults to registry.terraform.io
      version = "~> 6.0"        # any 6.x
    }
    random = {
      source  = "hashicorp/random"
      version = ">= 3.6"
    }
  }
}

provider "aws" {
  region = "us-east-1"

  default_tags { # tags added to every AWS resource
    tags = { ManagedBy = "terraform" }
  }
}
```

- `source` شكله `<HOSTNAME>/<NAMESPACE>/<TYPE>`، والـ hostname الافتراضي `registry.terraform.io`.
- `aws` اللي على الشمال اسمها **local name** — الاسم اللي هتنادي بيه الـ provider جوه الـ module.
- لو ماكتبتش `required_providers`، Terraform هيخمّن `hashicorp/<name>`. **اكتبه دايماً.**
- provider مالوش إعدادات (زي `random`) مش محتاج `provider` block أصلاً.

### الـ `terraform` block

ده إعدادات Terraform نفسه. في 1.12 (نسخة الامتحان) بيقبل **قيم ثابتة بس**، مفيش variables.

| Setting | بيعمل إيه |
|---|---|
| `required_version` | أنهي إصدارات من الـ CLI مسموح لها تشغّل الكود |
| `required_providers` | الـ source والـ version لكل provider |
| `backend "<type>" {}` | الـ state يتخزن فين — [الدرس 09](09-state-backends.md) |
| `cloud {}` | الربط بـ HCP Terraform / Enterprise |
| `experiments` | تفعيل features تجريبية |
| `provider_meta` | معلومات عن الـ module بتتبعت للـ provider |

## 3. Version constraints

| Operator | معناه | مثال |
|---|---|---|
| `=` أو من غير حاجة | دي بالظبط | `= 5.31.0` |
| `!=` | أي حاجة إلا دي | `!= 5.30.0` |
| `>` `>=` `<` `<=` | مقارنة | `>= 1.12, < 2.0` |
| `~>` | **آخر رقم على اليمين** بس اللي يزيد | `~> 6.0` = `>= 6.0, < 7.0`<br>`~> 6.2.1` = `>= 6.2.1, < 6.3.0` |

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 210" role="img" aria-label="The pessimistic constraint operator">
<marker id="m021" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><polyline class="vz-arrow" points="40,110 690,110" marker-end="url(#m021)"/></g>
<g><text class="vz-label vz-mono" x="70" y="145" text-anchor="middle">6.0</text></g>
<g><text class="vz-label vz-mono" x="200" y="145" text-anchor="middle">6.2.1</text></g>
<g><text class="vz-label vz-mono" x="330" y="145" text-anchor="middle">6.2.9</text></g>
<g><text class="vz-label vz-mono" x="440" y="145" text-anchor="middle">6.3.0</text></g>
<g><text class="vz-label vz-mono" x="550" y="145" text-anchor="middle">6.99</text></g>
<g><text class="vz-label vz-mono" x="650" y="145" text-anchor="middle">7.0</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="70" y="85" width="570" height="26" rx="3"/><text class="vz-label" x="355" y="103" text-anchor="middle">~&gt; 6.0</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="70" y="60" text-anchor="start">6.x yes,  7.0 no</text></g>
<g data-only="2"><rect class="vz-box vz-shell" x="200" y="85" width="235" height="26" rx="3"/><text class="vz-label" x="317.5" y="103" text-anchor="middle">~&gt; 6.2.1</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="200" y="60" text-anchor="start">6.2.x yes,  6.3.0 no</text></g>
<g data-only="3"><rect class="vz-box vz-kernel" x="190" y="85" width="20" height="26" rx="3"/><text class="vz-label" x="200" y="103" text-anchor="middle"></text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="200" y="60" text-anchor="middle">exactly one version</text></g>
</svg>
<ol class="mld-captions">
<li><code>~&gt; 6.0</code>: آخر رقم مكتوب هو الـ minor، فهو اللي يزيد. أي 6.x تمام، و 7.0 لأ — لأن الـ major ممكن يكسر كودك.</li>
<li><code>~&gt; 6.2.1</code>: آخر رقم هو الـ patch. يعني 6.2.2 و 6.2.9 تمام، لكن 6.3.0 لأ.</li>
<li><code>= 6.2.1</code>: نسخة واحدة بالظبط. آمن جداً، بس مش هتوصلك أي bug fixes.</li>
</ol>
</div>

!!! tip "تستخدم أنهي؟"
    - **Root module** (اللي بتشغّله): `~>` + commit للـ lock file.
    - **Module هيستخدمه غيرك**: حط **حد أدنى بس** (`>=`) علشان ماتخنقش اللي بيستخدمه.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>version = "~&gt; 1.2"</code>. أنهي نسخة مسموحة؟</p>
<button>2.0.0</button>
<button>1.9.4</button>
<button>1.1.9</button>
<p class="why">آخر رقم مكتوب هو الـ 2 (الـ minor) فهو اللي يزيد: <code>&gt;= 1.2, &lt; 2.0</code>. لو كانت <code>~&gt; 1.2.0</code> كانت هتبقى <code>&lt; 1.3.0</code>.</p>
</div>

## 4. الـ lock file: `.terraform.lock.hcl`

الـ constraint بيقول "مسموح إيه". الـ lock file بيقول "**اخترنا إيه بالظبط**". نفس فكرة `package-lock.json`.

<div class="mld-stepper" data-interval="4000">
<svg viewBox="0 0 720 250" role="img" aria-label="What terraform init does with the lock file">
<marker id="m022" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="90" width="150" height="70" rx="3"/><text class="vz-label" x="95" y="121.5" text-anchor="middle">Constraint</text><text class="vz-sub" x="95" y="139.5" text-anchor="middle">~&gt; 6.0</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="285" y="20" width="150" height="60" rx="3"/><text class="vz-label" x="360" y="55" text-anchor="middle">No lock file yet</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="540" y="20" width="160" height="60" rx="3"/><text class="vz-label" x="620" y="46.5" text-anchor="middle">Newest match</text><text class="vz-sub" x="620" y="64.5" text-anchor="middle">6.14.0, then lock it</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,110 282,55" marker-end="url(#m022)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="435,50 537,50" marker-end="url(#m022)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="285" y="95" width="150" height="60" rx="3"/><text class="vz-label" x="360" y="121.5" text-anchor="middle">Lock says 6.14.0</text><text class="vz-sub" x="360" y="139.5" text-anchor="middle">6.20.0 is out</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="540" y="95" width="160" height="60" rx="3"/><text class="vz-label" x="620" y="130" text-anchor="middle">Still 6.14.0</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="170,125 282,125" marker-end="url(#m022)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="435,125 537,125" marker-end="url(#m022)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="285" y="170" width="150" height="60" rx="3"/><text class="vz-label" x="360" y="205" text-anchor="middle">init -upgrade</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="540" y="170" width="160" height="60" rx="3"/><text class="vz-label" x="620" y="196.5" text-anchor="middle">6.20.0</text><text class="vz-sub" x="620" y="214.5" text-anchor="middle">lock file rewritten</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="170,140 282,195" marker-end="url(#m022)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="435,200 537,200" marker-end="url(#m022)"/></g>
</svg>
<ol class="mld-captions">
<li>إنت كاتب <code>~&gt; 6.0</code>.</li>
<li>أول <code>init</code> ومفيش lock file: بياخد <b>أحدث</b> نسخة مناسبة، ويسجّلها هي والـ checksums بتاعتها.</li>
<li>بعد شهر نزلت 6.20. زميلك عمل clone و <code>init</code>: هياخد <b>نفس 6.14.0</b> اللي عندك. ده المطلوب.</li>
<li>عايز تحدّث؟ <code>terraform init -upgrade</code>، وتراجع الـ diff في الـ PR.</li>
</ol>
</div>

- لو الـ checksum اللي نزل مش مطابق للمسجّل، الـ `init` بيقع. دي حماية من الـ supply-chain attacks.
- **بيغطي الـ providers بس، مش الـ modules.** الـ modules بتثبّتها بـ `version` أو `?ref=`.
- الـ CI على Linux وإنت على Mac؟ سجّل الـ hashes للاتنين:

```bash
terraform providers lock -platform=linux_amd64 -platform=darwin_arm64 -platform=windows_amd64
```

شكل اللي جواه:

```hcl
provider "registry.terraform.io/hashicorp/aws" {
  version     = "6.14.0"
  constraints = "~> 6.0"
  hashes = [
    "h1:abc...",
    "zh:123...",
  ]
}
```

| ملف / فولدر | commit؟ | ليه |
|---|---|---|
| `.terraform.lock.hcl` | **أيوه** | الكل ياخد نفس النسخ |
| `.terraform/` | **لأ** | الـ providers نفسها جواه، كبيرة، و `init` بيرجّعها |

لو عندك projects كتير وزهقت من تنزيل نفس الـ provider: `TF_PLUGIN_CACHE_DIR` بيعمل cache مشترك.

<div class="mld-quiz" data-answer="1">
<p class="q">زميلك عمل clone للـ repo وشغّل <code>init</code>، ونزلّه AWS provider أقدم من آخر نسخة. ليه؟</p>
<button>عنده مشكلة نت</button>
<button>الـ lock file مثبّت النسخة دي</button>
<button>لازم يمسح الـ state</button>
<p class="why">ده السلوك الصح. <code>init</code> بيحترم الـ lock file. التحديث بيبقى قرار مقصود بـ <code>init -upgrade</code>.</p>
</div>

## 5. الـ authentication (مثال AWS)

الـ provider بيدوّر على الـ credentials **بالترتيب**، وأول واحدة يلاقيها يستخدمها:

1. جوه الـ `provider` block (`access_key`…) — **ماتعملهاش**.
2. Environment variables: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`, `AWS_REGION`, `AWS_PROFILE`.
3. ملفات `~/.aws/credentials` و `~/.aws/config` مع **profile**.
4. الـ role بتاع الـ container أو الـ EC2 instance profile (IMDS).

وكمان بيدعم `assume_role`، و `assume_role_with_web_identity` (OIDC للـ CI)، و SSO profiles.

=== "Profile (الأحسن على جهازك)"

    ```hcl
    provider "aws" {
      region  = "us-east-1"
      profile = "dev_admin"
      # optional custom file locations
      shared_config_files      = ["~/.aws/config"]
      shared_credentials_files = ["~/.aws/credentials"]
    }
    ```

=== "Environment variables"

    ```bash
    export AWS_ACCESS_KEY_ID="AKIA..."
    export AWS_SECRET_ACCESS_KEY="..."
    export AWS_REGION="us-west-2"
    terraform plan
    ```

=== "Assume role"

    ```hcl
    provider "aws" {
      region = "us-east-1"
      assume_role {
        role_arn     = "arn:aws:iam::123456789012:role/terraform"
        session_name = "terraform"
      }
    }
    ```

=== "جوه الكود (لأ!)"

    ```hcl
    provider "aws" {
      region     = "us-west-2"
      access_key = "my-access-key" # ends up in Git — don't
      secret_key = "my-secret-key"
    }
    ```

!!! tip "في الـ CI/CD"
    استخدم credentials قصيرة العمر: **OIDC** (GitHub Actions / GitLab → IAM role)، أو **dynamic provider credentials** في HCP Terraform. مفيش key ثابت متخزن في أي حتة.

## 6. أكتر من region أو account: `alias` {#alias}

الـ block اللي **من غير** alias هو الـ **default**. أي واحد زيادة ياخد `alias`، وتناديه بـ `<provider>.<alias>`.

```hcl
provider "aws" { # default → referenced as aws
  region  = "us-east-1"
  profile = "dev_admin"
}

provider "aws" {
  alias   = "west" # referenced as aws.west
  region  = "us-west-2"
  profile = "dev_admin"
}

provider "aws" {
  alias   = "prod" # a different account / user
  region  = "eu-west-1"
  profile = "prod_admin"
}

resource "aws_instance" "east" {
  ami           = "ami-0abc..."
  instance_type = "t3.micro" # uses default provider
}

resource "aws_instance" "west" {
  provider      = aws.west # meta-argument selects the alias
  ami           = "ami-0def..."
  instance_type = "t3.micro"
}
```

ولو هتبعته لـ module:

```hcl
module "dr_site" {
  source = "./modules/site"
  providers = {
    aws = aws.west
  }
}
```

وطبعاً ممكن كذا provider **مختلف** في نفس الكود (AWS + Cloudflare + Kubernetes). كده Terraform بيعمل **multi-cloud و hybrid** <span class="exam-tag">Obj 1c / 2c</span>.

<div class="mld-quiz" data-answer="0">
<p class="q">عندك <code>provider "aws"</code> من غير alias، وواحد <code>alias = "west"</code>. الـ resource مافيهوش <code>provider</code>. هيستخدم مين؟</p>
<button>الـ default (اللي من غير alias)</button>
<button>الـ west</button>
<button>هيطلع error لأن فيه اتنين</button>
<p class="why">الـ default بيتاخد أوتوماتيك. علشان تستخدم التاني لازم تكتب <code>provider = aws.west</code> (من غير quotes).</p>
</div>

## 7. أوامر مفيدة

```bash
terraform providers                 # tree of providers required by config & state
terraform providers schema -json    # full schema of all providers
terraform version                   # CLI + provider versions
terraform init -upgrade             # upgrade providers within constraints
```

## Exercises

??? question "1. اكتب required_providers لـ Azure (azurerm) أي 4.x، و random أحدث من 3.6."
    ```hcl
    terraform {
      required_version = ">= 1.12.0"
      required_providers {
        azurerm = {
          source  = "hashicorp/azurerm"
          version = "~> 4.0"
        }
        random = {
          source  = "hashicorp/random"
          version = ">= 3.6"
        }
      }
    }
    ```

??? question "2. الـ pipeline (Linux) بيقع في init بـ checksum error، وعندك على الـ Mac شغال. الحل؟"
    الـ lock file فيه hashes الـ Mac بس. شغّل `terraform providers lock -platform=linux_amd64 -platform=darwin_arm64` واعمل commit.

??? question "3. عايز S3 bucket في us-east-1 والـ replica بتاعه في eu-west-1. إيه المطلوب؟"
    `provider "aws"` عادي لـ us-east-1، وتاني فيه `alias = "eu"` و `region = "eu-west-1"`، والـ bucket التاني يتكتب فيه `provider = aws.eu`.

## Quick recap

- [x] `required_providers` = source + version. و `provider {}` = settings.
- [x] `~>` بيسمح لآخر رقم مكتوب بس إنه يزيد.
- [x] الـ lock file: commit، providers بس، والتحديث بـ `init -upgrade`.
- [x] `alias` + `provider = aws.west` لأكتر من region أو account.
- [x] مفيش credentials في الكود. profile أو env vars أو role أو OIDC.

## Resources

- [Provider requirements](https://developer.hashicorp.com/terraform/language/providers/requirements) · [Dependency lock file](https://developer.hashicorp.com/terraform/language/files/dependency-lock)
- [AWS provider: authentication](https://registry.terraform.io/providers/hashicorp/aws/latest/docs#authentication-and-configuration)

Previous: [01 · Introduction](01-introduction.md) · Next: [03 · Resources & data sources](03-resources-data.md)

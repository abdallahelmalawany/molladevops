---
tags:
  - Terraform
  - Terraform Associate
  - Modules
---

# Modules & Registry

<span class="exam-tag">Obj 5a–5d</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **module** = أي فولدر فيه ملفات `.tf`. اللي بتشغّل منه = **root**، واللي بيتنادى = **child**.
    - الدخول بـ `variable`، والخروج بـ `output`: `module.NAME.OUTPUT`. مفيش أي طريق تاني.
    - `version` شغالة مع **registry modules بس**. الـ Git بـ `?ref=v1.2.0`.
    - أي تغيير في `source` = `terraform init` تاني.
    - الـ lock file **مابيغطيش** الـ modules.

## 1. الفكرة

زي **function** أو قالب كيك: بتكتب الـ VPC مرة واحدة صح، وتناديها لـ dev و staging و prod بمقاسات مختلفة.

```text
project1/                 ← root module
├── main.tf
└── ...
modules/
├── ec2/                  ← child module
│   ├── main.tf
│   ├── variables.tf
│   └── outputs.tf
└── sg/
```

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 270" role="img" aria-label="One module, three environments">
<marker id="m111" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="285" y="20" width="160" height="70" rx="3"/><text class="vz-label" x="365" y="43" text-anchor="middle">modules/server</text><text class="vz-sub" x="365" y="61" text-anchor="middle">variables.tf</text><text class="vz-sub" x="365" y="79" text-anchor="middle">main.tf, outputs.tf</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="40" y="170" width="170" height="70" rx="3"/><text class="vz-label" x="125" y="201.5" text-anchor="middle">dev</text><text class="vz-sub" x="125" y="219.5" text-anchor="middle">size = small</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="280" y="170" width="170" height="70" rx="3"/><text class="vz-label" x="365" y="201.5" text-anchor="middle">staging</text><text class="vz-sub" x="365" y="219.5" text-anchor="middle">size = medium</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="520" y="170" width="170" height="70" rx="3"/><text class="vz-label" x="605" y="201.5" text-anchor="middle">prod</text><text class="vz-sub" x="605" y="219.5" text-anchor="middle">size = large</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="125,170 320,93" marker-end="url(#m111)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="365,170 365,93" marker-end="url(#m111)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="605,170 410,93" marker-end="url(#m111)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="262" text-anchor="middle">fix a bug once, all three get it</text></g>
</svg>
<ol class="mld-captions">
<li>كتبت الـ module مرة واحدة: مدخلات، و resources، ومخرجات.</li>
<li>عندك 3 <b>root modules</b>، كل واحد environment.</li>
<li>كل واحد بينادي نفس الـ module بقيم مختلفة.</li>
<li>لقيت مشكلة؟ صلّحها في مكان واحد.</li>
</ol>
</div>

## 2. تنادي module

```hcl
module "web_server" {
  source = "../../modules/ec2" # required

  # input variables of the child module
  instance_type = "t3.large"
  subnet_id     = aws_subnet.public.id
}
```

| Argument | ملاحظة |
|---|---|
| `source` | **إجباري** |
| `version` | للـ **registry** بس |
| `<input> = value` | قيم الـ variables بتاعة الـ child |
| `count` / `for_each` | أكتر من نسخة |
| `providers` | تبعت aliased provider |
| `depends_on` | اعتماد صريح |

نسيت `init`؟ هيقولك:

<div class="mld-term" data-title="module جديد محتاج init" data-prompt="$">
<pre class="cmd">terraform plan</pre>
<pre class="out">Error: Module not installed
This module is not yet installed. Run "terraform init" to install all modules
required by this configuration.</pre>
<pre class="cmd">terraform init</pre>
<pre class="out">Initializing modules...
- web in modules/server</pre>
<pre class="cmd">terraform apply -auto-approve</pre>
<pre class="out">module.web.terraform_data.this: Creation complete after 0s</pre>
</div>

لاحظ العنوان: `module.web.terraform_data.this`.

## 3. الـ source بييجي منين؟

<span class="exam-tag">Obj 5a</span>

| Source | Example |
|---|---|
| **Local path** (must start with `./` or `../`) | `source = "./modules/vpc"` |
| **Terraform Registry** (`<NAMESPACE>/<NAME>/<PROVIDER>`) | `source = "terraform-aws-modules/vpc/aws"` |
| **Private registry** (`<HOST>/<ORG>/<NAME>/<PROVIDER>`) | `source = "app.terraform.io/my-org/vpc/aws"` |
| **GitHub** (HTTPS / SSH) | `source = "github.com/hashicorp/example"`<br>`source = "git@github.com:hashicorp/example.git"` |
| **Bitbucket** | `source = "bitbucket.org/hashicorp/terraform-consul-aws"` |
| **Generic Git** | `source = "git::https://example.com/vpc.git"`<br>`source = "git::ssh://username@example.com/storage.git"` |
| **Mercurial** | `source = "hg::http://example.com/vpc.hg"` |
| **HTTP URL** (archive) | `source = "https://example.com/vpc-module.zip"` |
| **S3 bucket** | `source = "s3::https://s3-eu-west-1.amazonaws.com/bucket/vpc.zip"` |
| **GCS bucket** | `source = "gcs::https://www.googleapis.com/storage/v1/modules/foomodule.zip"` |

```hcl
# Specific branch, tag or commit with ?ref=
module "vpc" {
  source = "git::https://github.com/acme/terraform-vpc.git?ref=v1.4.0"
}

# A sub-directory of a repo with //
module "consul" {
  source = "git::https://github.com/hashicorp/terraform-aws-consul.git//modules/consul-cluster?ref=v0.11.0"
}
```

- `?ref=` = branch أو tag أو commit. و `//` = فولدر جوه الـ repo.
- من غير `ref` هياخد الـ default branch — يعني كودك ممكن يتغير من غير ما تلمسه. **ثبّته.**
- الـ local path **لازم** يبدأ بـ `./` أو `../`، وإلا Terraform هيفتكره registry module.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>source = "modules/vpc"</code> (من غير نقطة). ليه بيقع؟</p>
<button>لازم path كامل من الـ root</button>
<button>Terraform بيعتبره registry address مش local path</button>
<button>محتاج <code>version</code></button>
<p class="why"><code>./modules/vpc</code> هي اللي بتقوله إنه local.</p>
</div>

## 4. الـ scope: صندوق مقفول

<span class="exam-tag">Obj 5b</span>

الـ child **مابيشوفش** أي variable أو local أو resource عند الأب، والعكس.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 230" role="img" aria-label="Variable scope between root and child">
<marker id="m112" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect x="20" y="30" width="280" height="170" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="30" y="48">root module</text></g>
<g><rect x="420" y="30" width="280" height="170" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="430" y="48">child module</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="45" y="65" width="105" height="50" rx="3"/><text class="vz-label" x="97.5" y="95" text-anchor="middle">var.env</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="545" y="65" width="130" height="50" rx="3"/><text class="vz-label" x="610" y="95" text-anchor="middle">var.env ???</text></g>
<g data-only="1"><path d="M346 76L374 104M374 76L346 104" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow-accent vz-dash" points="300,90 417,90" marker-end="url(#m112)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="75" text-anchor="middle">input</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow-accent vz-dash" points="420,160 303,160" marker-end="url(#m112)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="148" text-anchor="middle">output</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="545" y="135" width="130" height="46" rx="3"/><text class="vz-label" x="610" y="163" text-anchor="middle">output id</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="45" y="135" width="200" height="46" rx="3"/><text class="vz-label" x="145" y="163" text-anchor="middle">module.web.id</text></g>
</svg>
<ol class="mld-captions">
<li>الأب عنده <code>var.env</code>، والـ child مابيشوفهاش خالص. حتى لو بنفس الاسم!</li>
<li>لازم تبعتها صراحةً: <code>module "web" { env = var.env }</code>، والـ child يعرّف <code>variable "env"</code>.</li>
<li>والعكس: الـ child يعمل <code>output</code>، والأب يقراه بـ <code>module.web.id</code>.</li>
</ol>
</div>

=== "Child: modules/ec2/main.tf"

    ```hcl
    variable "instance_type" {
      type    = string
      default = "t3.micro" # caller can override
    }

    locals {
      ami_owner = "amazon" # caller can NOT override
    }

    data "aws_ami" "al2023" {
      most_recent = true
      owners      = [local.ami_owner]
      filter {
        name   = "name"
        values = ["al2023-ami-*-x86_64"]
      }
    }

    resource "aws_instance" "this" {
      ami           = data.aws_ami.al2023.id
      instance_type = var.instance_type
    }

    output "instance_id" {
      value = aws_instance.this.id
    }
    ```

=== "Root: main.tf"

    ```hcl
    module "ec2" {
      source        = "../modules/ec2"
      instance_type = "t3.large" # overrides default
    }

    output "web_id" {
      value = module.ec2.instance_id # module.<name>.<output>
    }
    ```

- اللي عايز الناس تغيّره: `variable` بـ default معقول.
- اللي عايز **تقفله**: `local`.

ومخرجات module تدخل لغيره:

```hcl
module "sg" {
  source = "../modules/sg"
}

resource "aws_instance" "app" {
  ami                    = data.aws_ami.al2023.id
  instance_type          = "t3.micro"
  vpc_security_group_ids = [module.sg.sg_id] # child must declare output "sg_id"
}
```

<div class="mld-quiz" data-answer="2">
<p class="q">عايز تقرا private IP لسيرفر جوه module اسمه <code>web</code>. الـ child مش عامل output ليه. تعمل إيه؟</p>
<button><code>module.web.aws_instance.this.private_ip</code></button>
<button><code>aws_instance.this.private_ip</code></button>
<button>تزوّد <code>output "private_ip"</code> في الـ child، وتقراها <code>module.web.private_ip</code></button>
<p class="why">مفيش أي طريقة للأب يوصل لـ resource جوه الـ child. الـ outputs هي الباب الوحيد.</p>
</div>

## 5. Terraform Registry

[registry.terraform.io](https://registry.terraform.io) فيه providers و modules جاهزة. العنوان: **`<NAMESPACE>/<NAME>/<PROVIDER>`**.

```hcl
module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "~> 6.0"

  name               = "main"
  cidr               = "10.0.0.0/16"
  azs                = ["us-east-1a", "us-east-1b"]
  private_subnets    = ["10.0.1.0/24", "10.0.2.0/24"]
  public_subnets     = ["10.0.101.0/24", "10.0.102.0/24"]
  enable_nat_gateway = true
}
```

- وراها **GitHub repos** عامة، والـ versions هي الـ Git tags.
- الـ **Partner** modules بتصينها **الشركة الشريكة** (و HashiCorp راجعتها)، مش HashiCorp نفسها.
- الـ docs بتتولّد لوحدها: inputs, outputs, dependencies, resources.

## 6. الـ versions

<span class="exam-tag">Obj 5d</span>

| نوع الـ source | تثبّت النسخة إزاي |
|---|---|
| Registry (public أو private) | `version = "~> 6.0"` |
| Git | `?ref=v1.4.0` |
| Local path | مفيش، هو نفس الـ repo |

- `version` اختيارية بس **اكتبها دايماً**.
- `init -upgrade` بيجيب أحدث نسخة مسموحة.
- الـ versions دي **مش** في `.terraform.lock.hcl`.

!!! note "بعد 1.12"
    في 1.12 (نسخة الامتحان) `source` و `version` لازم يكونوا نص ثابت. من **1.15** بقى مسموح variables و locals فيهم.

## 7. تنشر module

```text
terraform-aws-vpc/
├── README.md          # required (description + usage)
├── LICENSE            # recommended
├── main.tf            # recommended entry point
├── variables.tf       # inputs with descriptions
├── outputs.tf         # outputs with descriptions
├── versions.tf        # terraform {} required_version / required_providers
├── modules/           # nested sub-modules (optional)
│   └── nat/
│       ├── README.md
│       ├── main.tf
│       ├── variables.tf
│       └── outputs.tf
└── examples/          # usage examples (optional)
    └── complete/
        └── main.tf
```

علشان ينزل على الـ public Registry:

- repo عام على **GitHub** اسمه **`terraform-<PROVIDER>-<NAME>`** (زي `terraform-aws-vpc`).
- عليه description، وماشي على الشكل اللي فوق.
- tag واحد على الأقل بـ semantic version (`v1.0.0` أو `1.0.0`).
- تدخل الـ Registry بـ GitHub وتختاره. أي tag جديد بيتنشر لوحده.

أقل حاجة: `main.tf` و `variables.tf` و `outputs.tf` و `README.md`.

### Private registry

جوه HCP Terraform و Terraform Enterprise. العنوان بيزيد عليه الـ hostname: **`<HOSTNAME>/<ORG>/<NAME>/<PROVIDER>`**.

```hcl
module "s3_webapp" {
  source  = "app.terraform.io/my-org/s3-webapp/aws"
  version = "1.0.0"

  name   = var.name
  region = var.region
}
```

- الـ CLI يدخل بـ `terraform login` (الـ token في `~/.terraform.d/credentials.tfrc.json`).
- فيه كمان **no-code modules**: حد يعمل infrastructure من الـ UI من غير ما يكتب HCL.

## Exercises

??? question "1. جرّب من غير cloud: module اسمه server بياخد size ويرجّع name، ونادي عليه لـ dev و prod بـ for_each."
    ```hcl
    # modules/server/main.tf
    variable "size" { type = string }
    resource "terraform_data" "this" {
      input = "server-${var.size}"
    }
    output "name" {
      value = terraform_data.this.output
    }
    ```
    ```hcl
    # main.tf
    module "server" {
      source   = "./modules/server"
      for_each = { dev = "small", prod = "large" }
      size     = each.value
    }
    output "names" {
      value = { for env, m in module.server : env => m.name }
    }
    ```

??? question "2. اكتب source لـ module في فولدر modules/db جوه repo خاص على GitHub (org اسمها acme)، نسخة v2.1.0، بـ SSH."
    `source = "git::ssh://git@github.com/acme/infra-modules.git//modules/db?ref=v2.1.0"`

## Quick recap

- [x] root = اللي بتشغّله. child = اللي بتناديه.
- [x] `./` للـ local، `NS/NAME/PROVIDER` للـ registry، `HOST/ORG/NAME/PROVIDER` للـ private، `git::...//dir?ref=tag`.
- [x] `version` للـ registry بس.
- [x] الدخول بـ arguments والخروج بـ outputs.
- [x] النشر: `terraform-<PROVIDER>-<NAME>` + semver tag.

## Resources

- [Modules](https://developer.hashicorp.com/terraform/language/modules) · [Module sources](https://developer.hashicorp.com/terraform/language/modules/sources) · [Publish modules](https://developer.hashicorp.com/terraform/registry/modules/publish)

Previous: [10 · Import](10-import-refactor.md) · Next: [12 · Secrets](12-secrets-security.md)

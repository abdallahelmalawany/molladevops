---
tags:
  - Terraform
  - Terraform Associate
  - HCL
---

# Variables, Locals & Outputs

<span class="exam-tag">Obj 4c</span><span class="exam-tag">Obj 4d</span>

!!! abstract "الدرس ده في 30 ثانية"
    - الـ module زي **function**: الـ `variable` هي الـ arguments، والـ `locals` متغيرات جوه، والـ `output` هو الـ return.
    - variable من غير `default` = **إجباري**.
    - نفس الـ variable متحدد في كذا مكان؟ الأقوى: **`-var`** ثم `*.auto.tfvars` ثم `terraform.tfvars` ثم `TF_VAR_` ثم `default`.
    - `sensitive = true` بيخبّي من الشاشة، **مش من الـ state**.

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 210" role="img" aria-label="A module is a function">
<marker id="m051" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="70" width="170" height="70" rx="3"/><text class="vz-label" x="105" y="93" text-anchor="middle">variable</text><text class="vz-sub" x="105" y="111" text-anchor="middle">env = prod</text><text class="vz-sub" x="105" y="129" text-anchor="middle">size = large</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="275" y="50" width="170" height="110" rx="3"/><text class="vz-label" x="360" y="93" text-anchor="middle">module code</text><text class="vz-sub" x="360" y="111" text-anchor="middle">local.name_prefix</text><text class="vz-sub" x="360" y="129" text-anchor="middle">resources</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="190,105 272,105" marker-end="url(#m051)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="530" y="70" width="170" height="70" rx="3"/><text class="vz-label" x="615" y="93" text-anchor="middle">output</text><text class="vz-sub" x="615" y="111" text-anchor="middle">instance_id</text><text class="vz-sub" x="615" y="129" text-anchor="middle">web_url</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="445,105 527,105" marker-end="url(#m051)"/></g>
<g data-only="4"><text class="vz-label vz-mono" x="360" y="200" text-anchor="middle">web_url = my_module(env, size)</text></g>
</svg>
<ol class="mld-captions">
<li><b>variable</b> = الـ parameters. اللي بينادي هو اللي بيحددها.</li>
<li>جوه: <b>locals</b> متغيرات مؤقتة، والـ resources بتستخدم الاتنين.</li>
<li><b>output</b> = الـ return value.</li>
<li>لو كانت Python، كانت هتبقى كده.</li>
</ol>
</div>

## 1. Input variables

```hcl
variable "vpn_ip" {
  description = "CIDR allowed to reach the admin ports"
  type        = string
  default     = "118.10.10.118/32"
}

resource "aws_security_group" "admin" {
  name = "admin-access"

  ingress {
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = [var.vpn_ip]
  }

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.vpn_ip]
  }
}
```

| Argument | معناه |
|---|---|
| `default` | القيمة لو محدش حدد. **مفيش default = إجباري** |
| `type` | النوع (تحت) |
| `description` | توثيق، وبيظهر في الـ prompt |
| `validation {}` | شرط على القيمة — [الدرس 07](07-validation-conditions.md) |
| `sensitive` | يتخبّى في الـ CLI (لسه في الـ state) |
| `nullable` | `false` = ماينفعش `null`، وياخد الـ default بدالها |
| `ephemeral` | موجود وقت التشغيل ومابيتخزنش خالص (1.10+) — [الدرس 12](12-secrets-security.md) |

أسماء **محجوزة** ماينفعش تسمي بيها variable: `source`, `version`, `providers`, `count`, `for_each`, `lifecycle`, `depends_on`, `locals`.

## 2. تدي القيمة منين؟ {#precedence}

=== "Default"

    ```hcl
    variable "instance_type" {
      default = "t3.micro"
    }
    ```

=== "terraform.tfvars / *.auto.tfvars"

    بيتقروا **لوحدهم**.

    ```hcl
    # terraform.tfvars
    instance_type = "t3.small"
    azs           = ["us-east-1a", "us-east-1b"]
    ```

=== "-var-file"

    أي اسم ملف، بس لازم تقوله عليه.

    ```bash
    terraform apply -var-file="prod.tfvars"
    ```

=== "-var"

    ```bash
    terraform apply -var="instance_type=t3.large" -var='azs=["us-east-1a"]'
    ```

=== "Environment variable"

    ```bash
    export TF_VAR_instance_type=t3.medium
    ```

=== "Prompt"

    مفيش قيمة خالص؟ هيسألك. ومع `-input=false` هيقع.

### مين يكسب؟

<div class="mld-stepper" data-interval="2400">
<svg viewBox="0 0 720 300" role="img" aria-label="Variable precedence from weakest to strongest">
<marker id="m052" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="60" y="236" width="600" height="34" rx="3"/><text class="vz-label" x="360" y="258" text-anchor="middle">default</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="100" y="194" width="520" height="34" rx="3"/><text class="vz-label" x="360" y="216" text-anchor="middle">TF_VAR_region   (environment)</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="140" y="152" width="440" height="34" rx="3"/><text class="vz-label" x="360" y="174" text-anchor="middle">terraform.tfvars</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-shell" x="180" y="110" width="360" height="34" rx="3"/><text class="vz-label" x="360" y="132" text-anchor="middle">terraform.tfvars.json</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="220" y="68" width="280" height="34" rx="3"/><text class="vz-label" x="360" y="90" text-anchor="middle">*.auto.tfvars   (a to z)</text></g>
<g data-step="6" class="keep"><rect class="vz-box vz-kernel" x="260" y="26" width="200" height="34" rx="3"/><text class="vz-label" x="360" y="48" text-anchor="middle">-var / -var-file</text></g>
</svg>
<ol class="mld-captions">
<li><b>default</b> أضعف واحد.</li>
<li>الـ <b>environment variable</b> بتغلب الـ default.</li>
<li><code>terraform.tfvars</code> بيغلب الـ environment. دي اللي بتلخبط الناس!</li>
<li>نسخة الـ JSON منه بعده.</li>
<li><code>*.auto.tfvars</code> بعدهم، بترتيب أسماء الملفات. الأخير يكسب.</li>
<li>اللي كتبته <b>بإيدك في الأمر</b> دايماً يكسب. ولو كتبت أكتر من واحد، الأخير في السطر.</li>
</ol>
</div>

القاعدة: **كل ما القيمة أقرب لإيدك وقت التشغيل، كل ما هي أقوى.** جرّبناها:

<div class="mld-term" data-title="precedence test" data-prompt="$">
<pre class="cmd">terraform plan</pre>
<pre class="out">  + region = "default"</pre>
<pre class="cmd">export TF_VAR_region=env; terraform plan</pre>
<pre class="out">  + region = "env"</pre>
<pre class="cmd">echo 'region="tfvars"' &gt; terraform.tfvars; terraform plan</pre>
<pre class="out">  + region = "tfvars"</pre>
<pre class="cmd">echo 'region="auto"' &gt; prod.auto.tfvars; terraform plan</pre>
<pre class="out">  + region = "auto"</pre>
<pre class="cmd">terraform plan -var region=cli</pre>
<pre class="out">  + region = "cli"</pre>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q"><code>TF_VAR_region=us-west-1</code>، و <code>terraform.tfvars</code> فيه <code>us-east-2</code>، ومفيش flags. النتيجة؟</p>
<button>us-west-1</button>
<button>us-east-2</button>
<button>error عشان متكررة</button>
<p class="why"><code>terraform.tfvars</code> بيغلب الـ environment variables. سؤال مضمون في الامتحان.</p>
</div>

في HCP Terraform، الـ workspace variables بتتعامل زي `*.auto.tfvars`.

## 3. الأنواع {#types}

**Primitive:** `string` و `number` و `bool`.

| Collection (كله نفس النوع) | يعني | مثال |
|---|---|---|
| `list(string)` | طابور مترتب، يبدأ من **0**، والتكرار مسموح | `["us-east-1a", "us-east-1b"]` |
| `set(string)` | شنطة: **من غير ترتيب** ومن غير تكرار ومن غير index | `toset(["a", "b"])` |
| `map(string)` | قاموس: key → value | `{ dev = "t3.micro", prod = "t3.large" }` |

| Structural (أنواع مختلفة) | يعني |
|---|---|
| `object({ name = string, age = number })` | attributes معروفة، كل واحد بنوعه |
| `tuple([string, number, bool])` | طول ثابت، وكل مكان بنوعه |

```hcl
variable "azs" {
  type    = list(string)
  default = ["us-east-1a", "us-east-1b", "us-east-1c"]
}

variable "instance_types" {
  type = map(string)
  default = {
    us-east-1  = "t3.micro"
    us-west-2  = "t3.nano"
    ap-south-1 = "t3.small"
  }
}

variable "server" {
  type = object({
    name    = string
    size    = string
    disk_gb = optional(number, 20) # optional attribute with default (1.3+)
    tags    = optional(map(string), {})
  })
}

resource "aws_instance" "web" {
  ami               = data.aws_ami.al2023.id
  instance_type     = var.instance_types["us-east-1"] # map → by key
  availability_zone = var.azs[0]                      # list → by index
}
```

- `any` = Terraform يخمّن النوع.
- `optional(number, 20)` = لو ماتبعتش، خد 20 (1.3+).
- Terraform بيحوّل لوحده لما ينفع (`"5"` ↔ `5`). ولو عايز صراحةً: `tostring`, `tonumber`, `tobool`, `tolist`, `toset`, `tomap`.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>var.names</code> نوعها <code>set(string)</code>. كتبت <code>var.names[0]</code>. إيه اللي هيحصل؟</p>
<button>أول عنصر</button>
<button>error، الـ set مالوش index</button>
<button><code>null</code></button>
<p class="why">الـ set مالوش ترتيب، فمفيش "أول". حوّله: <code>tolist(var.names)[0]</code>.</p>
</div>

## 4. Locals

اسم لـ expression بتتكرر:

```hcl
locals {
  common_tags = {
    Owner       = "platform-team"
    Environment = var.env
    Service     = "database"
  }
  name_prefix = "${var.project}-${var.env}"
}

resource "aws_instance" "db" {
  ami           = data.aws_ami.al2023.id
  instance_type = "t3.large"
  tags          = merge(local.common_tags, { Name = "${local.name_prefix}-db" })
}
```

خد بالك: الـ block اسمه `locals` (جمع)، والاستخدام `local.x` (**مفرد**).

| | `variable` | `local` |
|---|---|---|
| مين بيحددها | اللي **بينادي** الـ module | اللي **كتب** الـ module |
| تتغير من بره؟ | أيوه | **لأ** |
| فيها expressions؟ | الـ default قيمة ثابتة بس | أي حاجة |
| تستخدمها لـ | اللي بيختلف من environment للتانية | قيمة متكررة، أو محسوبة، أو عايز **تقفلها** |

ماتبالغش: لو القارئ محتاج يفتح 4 locals علشان يفهم اسم bucket، ده كتير.

## 5. Outputs

```hcl
output "instance_id" {
  value = aws_instance.web.id
}

output "instance_ip_addr" {
  value       = aws_instance.web.private_ip
  description = "Private IP of the main server."
}

output "db_password" {
  value     = aws_db_instance.db.password
  sensitive = true # shown as (sensitive value) in CLI
}

output "all_user_arns" {
  value = aws_iam_user.users[*].arn # splat → list
}

output "web_url" {
  value = "http://${aws_lb.web.dns_name}"

  # The SG rule must exist before the URL is usable.
  depends_on = [aws_security_group_rule.http_in]
}
```

| Argument | ملاحظة |
|---|---|
| `value` | **إجباري** |
| `description` | توثيق |
| `sensitive` | يتخبّى من الـ CLI، بس **موجود plain text في الـ state** |
| `depends_on` | نادر |
| `ephemeral` | child modules بس (1.10+) |
| `precondition` | شرط قبل ما يطلع |

```bash
terraform output                    # all root outputs
terraform output instance_id        # one output (quoted string)
terraform output -raw instance_id   # plain string, good for scripts
terraform output -json              # JSON, includes sensitive values!
```

<div class="mld-term" data-title="sensitive مش encryption" data-prompt="$">
<pre class="cmd">terraform output</pre>
<pre class="out">db_password = &lt;sensitive&gt;</pre>
<pre class="cmd">terraform output db_password</pre>
<pre class="out">"S3cr3t!"</pre>
<pre class="cmd">grep -o S3cr3t! terraform.tfstate | head -1</pre>
<pre class="out">S3cr3t!</pre>
</div>

`terraform output` بيوري outputs الـ **root module** بس. outputs الـ child بتتقري من الأب: `module.<name>.<output>`.

## 6. Strings

- **Interpolation**:

```hcl
name = "Hello, ${var.name}!" # → "Hello, Abdallah!"
```

- **Directives** (`if` و `for` جوه الـ string):

```hcl
greeting = "Hello, %{if var.name != ""}${var.name}%{else}unnamed%{endif}!"
```

- **Heredoc** لأكتر من سطر. الـ `<<-` بتشيل المسافات اللي في الأول:

```hcl
user_data = <<-EOT
  #!/bin/bash
  echo "env=${var.env}" > /etc/app.conf
EOT
```

- لوحدها؟ اكتب `ami = var.ami`، **مش** `ami = "${var.ami}"` (ستايل 0.11 القديم).

## Exercises

??? question "1. اعمل variable اسمها server: لازم name، و size اختياري default بتاعه small، و tags اختياري فاضي."
    ```hcl
    variable "server" {
      type = object({
        name = string
        size = optional(string, "small")
        tags = optional(map(string), {})
      })
    }
    ```

??? question "2. عندك dev.tfvars و prod.tfvars. إزاي تشغّل كل واحد؟"
    `terraform apply -var-file=dev.tfvars`. مش بيتقروا لوحدهم لأن اسمهم مش `terraform.tfvars` ولا `*.auto.tfvars`. (وماتسمّيهمش `dev.auto.tfvars` و `prod.auto.tfvars` — الاتنين هيتقروا مع بعض!)

??? question "3. الشركة عايزة كل الـ buckets encrypted، ومحدش يقدر يغيّر ده من بره الـ module. variable ولا local؟"
    `local` (أو قيمة ثابتة في الـ resource). الـ variable أي حد يقدر يغيّرها.

## Quick recap

- [x] `var.x` داخل، `local.x` جوه، `output` طالع.
- [x] من غير `default` = required.
- [x] default < `TF_VAR_` < `terraform.tfvars` < `.tfvars.json` < `*.auto.tfvars` < `-var` / `-var-file`.
- [x] list مترتب، set فريد من غير index، map بالـ key، object بأنواع مختلفة.
- [x] `sensitive` بيخبّي من الشاشة بس.

## Resources

- [Input variables](https://developer.hashicorp.com/terraform/language/values/variables) · [Type constraints](https://developer.hashicorp.com/terraform/language/expressions/type-constraints) · [Outputs](https://developer.hashicorp.com/terraform/language/values/outputs)

Previous: [04 · Workflow & CLI](04-workflow-cli.md) · Next: [06 · Expressions & functions](06-expressions-functions.md)

---
tags:
  - Terraform
  - Terraform Associate
  - HCL
---

# Expressions, Loops & Functions

<span class="exam-tag">Obj 4d</span><span class="exam-tag">Obj 4e</span>

!!! abstract "الدرس ده في 30 ثانية"
    - `count = 3` = 3 نسخ بـ **أرقام** (`[0]`, `[1]`, `[2]`).
    - `for_each` = نسخة لكل عنصر بـ **اسم** (`["dev"]`). أأمن لما الحاجات ليها هوية.
    - `[for x in list : ...]` بيحوّل list، و `[*]` اختصار ليه.
    - `condition ? a : b`، و `count = var.x ? 1 : 0` للتشغيل والإيقاف.
    - `dynamic` بيولّد nested blocks. ومفيش functions من تأليفك.

## 1. `count` {#count}

```hcl
resource "aws_instance" "web" {
  count         = 3
  ami           = data.aws_ami.al2023.id
  instance_type = "t3.micro"

  tags = {
    Name = "web-${count.index}" # web-0, web-1, web-2
  }
}
```

`count.index` بيبدأ من **0**. ومع list:

```hcl
variable "env_names" {
  type    = list(string)
  default = ["dev", "prod", "lab"]
}

resource "aws_instance" "env" {
  count         = length(var.env_names)
  ami           = data.aws_ami.al2023.id
  instance_type = "t3.micro"
  tags          = { Name = var.env_names[count.index] }
}
```

وأشهر استخدام — زرار on/off:

```hcl
resource "aws_eip" "this" {
  count  = var.create_eip ? 1 : 0
  domain = "vpc"
}
```

## 2. `for_each` {#for_each}

```hcl
# Set of strings
resource "aws_iam_user" "accounts" {
  for_each = toset(["todd", "james", "alice", "dottie"])
  name     = each.key # for a set, each.key == each.value
}

# Map
variable "buckets" {
  default = {
    logs    = "private"
    website = "public-read"
  }
}

resource "aws_s3_bucket" "this" {
  for_each = var.buckets
  bucket   = "myco-${each.key}"      # each.key   → logs / website
  tags     = { Access = each.value } # each.value → private / public-read
}

output "user_arns" {
  value = { for name, u in aws_iam_user.accounts : name => u.arn }
}
```

- بياخد **map** أو **set of strings**. الـ list لازم تتلف بـ `toset()`.
- في الـ set: `each.key == each.value`.
- الـ keys لازم تكون **معروفة وقت الـ plan**. ماينفعش تبقى ID لسه مااتعملش.
- يا `count` يا `for_each`، **مش الاتنين**. والاتنين شغالين على `module` كمان.

## 3. ليه `for_each` أأمن؟ شوف بعينك

عندك `["dev", "prod", "lab"]` وعايز تشيل `dev` بس.

<div class="mld-stepper" data-interval="4200">
<svg viewBox="0 0 720 300" role="img" aria-label="Removing the first item: count versus for_each">
<marker id="m061" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><text class="vz-label" x="30" y="30" text-anchor="start">count</text></g>
<g><text class="vz-label" x="30" y="175" text-anchor="start">for_each</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="30" y="45" width="140" height="50" rx="3"/><text class="vz-label" x="100" y="75" text-anchor="middle">[0]  dev</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="200" y="45" width="140" height="50" rx="3"/><text class="vz-label" x="270" y="75" text-anchor="middle">[1]  prod</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="370" y="45" width="140" height="50" rx="3"/><text class="vz-label" x="440" y="75" text-anchor="middle">[2]  lab</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="30" y="190" width="140" height="50" rx="3"/><text class="vz-label" x="100" y="220" text-anchor="middle">["dev"]</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="200" y="190" width="140" height="50" rx="3"/><text class="vz-label" x="270" y="220" text-anchor="middle">["prod"]</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="370" y="190" width="140" height="50" rx="3"/><text class="vz-label" x="440" y="220" text-anchor="middle">["lab"]</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="30" y="45" width="140" height="50" rx="3"/><text class="vz-label" x="100" y="75" text-anchor="middle">[0]  dev → prod</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="200" y="45" width="140" height="50" rx="3"/><text class="vz-label" x="270" y="75" text-anchor="middle">[1]  prod → lab</text></g>
<g data-step="2" class="keep"><path d="M496 31L524 59M524 31L496 59" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-step="2" class="keep"><text class="vz-label" style="fill:var(--vz-accent)" x="535" y="75" text-anchor="start">2 replaced</text></g>
<g data-step="2" class="keep"><text class="vz-sub" x="535" y="95" text-anchor="start">1 destroyed</text></g>
<g data-step="3" class="keep"><path d="M156 176L184 204M184 176L156 204" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-step="3" class="keep"><text class="vz-label" style="fill:var(--vz-accent)" x="535" y="212" text-anchor="start">1 destroyed</text></g>
<g data-step="3" class="keep"><text class="vz-sub" x="535" y="232" text-anchor="start">prod and lab: untouched</text></g>
</svg>
<ol class="mld-captions">
<li>3 سيرفرات بكل طريقة. الـ count مرقّمهم، والـ for_each مسمّيهم.</li>
<li>شلت <code>dev</code> من الـ list. كله اتزحزح: رقم 0 بقى prod ورقم 1 بقى lab. Terraform شايف إن <b>[0] و [1] اتغيروا</b> فهيعملهم replace، ويمسح [2]. الـ prod بتاعك وقع!</li>
<li>الـ for_each شايف إن المفتاح <code>"dev"</code> بس هو اللي اختفى. بيمسحه هو <b>ومابيلمسش حد تاني</b>.</li>
</ol>
</div>

ودي نتيجة حقيقية لما جربناها (الاتنين في نفس الـ project):

<div class="mld-term" data-title="شيلنا dev من الـ list" data-prompt="$">
<pre class="cmd">terraform plan -var 'names=["prod","lab"]'</pre>
<pre class="out">  # terraform_data.c[0] must be replaced
      ~ triggers_replace = "dev" -&gt; "prod"
  # terraform_data.c[1] must be replaced
      ~ triggers_replace = "prod" -&gt; "lab"
  # terraform_data.c[2] will be destroyed
  # (because index [2] is out of range for count)
  # terraform_data.f["dev"] will be destroyed
  # (because key ["dev"] is not in for_each map)
Plan: 2 to add, 0 to change, 4 to destroy.</pre>
<pre class="note">الـ count: 2 replace + 1 destroy. الـ for_each: مسح واحد بس</pre>
</div>

| | `count` | `for_each` |
|---|---|---|
| بياخد | رقم | map أو set of strings |
| جوه الـ block | `count.index` | `each.key`, `each.value` |
| العنوان | `res[0]` | `res["key"]` |
| تشيل من النص | الباقي بيتزحزح | اللي شلته بس |
| استخدمه لـ | نسخ متطابقة، on/off | حاجات ليها أسماء |

<div class="mld-quiz" data-answer="1">
<p class="q">عندك list فيها أسماء users وعايز user لكل اسم. الأنسب؟</p>
<button><code>count = length(var.users)</code></button>
<button><code>for_each = toset(var.users)</code></button>
<button><code>for_each = var.users</code></button>
<p class="why">ليهم هوية → for_each. ومن غير <code>toset()</code> هيطلع error لأن for_each مابيقبلش list.</p>
</div>

## 4. `for` expressions

زي الـ list comprehension في Python:

```hcl
locals {
  names = ["alice", "bob", "carol"]

  upper_names = [for n in local.names : upper(n)]
  # ["ALICE", "BOB", "CAROL"]

  name_lengths = { for n in local.names : n => length(n) }
  # { alice = 5, bob = 3, carol = 5 }

  long_names = [for n in local.names : n if length(n) > 3]
  # ["alice", "carol"]

  ids_by_az = { for s in aws_subnet.private : s.availability_zone => s.id }

  # Group values with the same key using ...
  by_env = { for s in var.servers : s.env => s.name... }
}
```

- `[ ]` = list، و `{ }` = map.
- `if` في الآخر = filter.
- `...` بعد القيمة = **group**: كل اللي ليهم نفس الـ key في list واحدة.
- على map: `for k, v in var.map`. على list: `for i, v in var.list`.

<div class="mld-term" data-title="terraform console" data-prompt="&gt;">
<pre class="cmd">{ for n in ["alice","bob"] : n =&gt; length(n) }</pre>
<pre class="out">{
  "alice" = 5
  "bob" = 3
}</pre>
<pre class="cmd">{ for s in [{e="dev",n="a"},{e="dev",n="b"},{e="prod",n="c"}] : s.e =&gt; s.n... }</pre>
<pre class="out">{
  "dev" = [
    "a",
    "b",
  ]
  "prod" = [
    "c",
  ]
}</pre>
</div>

### Splat `[*]`

اختصار لما عايز attribute واحد من الكل:

```hcl
resource "aws_iam_user" "sys_adm" {
  count = 3
  name  = "sys_adm${count.index}"
}

output "all_arns" {
  value = aws_iam_user.sys_adm[*].arn # list of 3 ARNs
}

output "second_arn" {
  value = aws_iam_user.sys_adm[1].arn # sys_adm1
}
```

- `var.list[*].id` هي `[for o in var.list : o.id]`.
- شغال على **lists** (يعني `count`). مع `for_each` النتيجة map: استخدم `values(aws_x.y)[*].id`.
- الشكل القديم `web.*.id` لسه شغال، بس `[*]` هو المفضل.

## 5. الشروط

```hcl
condition ? true_value : false_value
```

```hcl
variable "env" { default = "dev" }

resource "aws_instance" "app" {
  ami           = data.aws_ami.al2023.id
  instance_type = var.env == "prod" ? "t3.large" : "t3.micro"
}

resource "aws_instance" "bastion" {
  count         = var.create_bastion ? 1 : 0 # create or not
  ami           = data.aws_ami.al2023.id
  instance_type = "t3.micro"
}
```

القيمتين لازم يكونوا من نوع متوافق.

**Operators:** حساب `+ - * / %` · مقارنة `== != < <= > >=` · منطق `&&` `||` `!`

## 6. `dynamic` blocks

الـ `for_each` بيكرر **resource كامل**. الـ `dynamic` بيكرر **block جوه** الـ resource.

=== "من غير dynamic"

    ```hcl
    resource "aws_security_group" "web" {
      name = "web"
      ingress {
        from_port   = 80
        to_port     = 80
        protocol    = "tcp"
        cidr_blocks = ["0.0.0.0/0"]
      }
      ingress {
        from_port   = 443
        to_port     = 443
        protocol    = "tcp"
        cidr_blocks = ["0.0.0.0/0"]
      }
      ingress {
        from_port   = 8080
        to_port     = 8080
        protocol    = "tcp"
        cidr_blocks = ["0.0.0.0/0"]
      }
    }
    ```

=== "مع dynamic"

    ```hcl
    variable "ingress_ports" {
      type    = list(number)
      default = [80, 443, 8080]
    }

    resource "aws_security_group" "web" {
      name = "web"

      dynamic "ingress" { # label = name of the nested block to generate
        for_each = var.ingress_ports
        iterator = port # optional; default iterator name = "ingress"
        content {
          from_port   = port.value
          to_port     = port.value
          protocol    = "tcp"
          cidr_blocks = ["0.0.0.0/0"]
        }
      }
    }
    ```

- `for_each`: list أو set أو map.
- `iterator`: اسم المتغير. لو ماكتبتوش = **اسم الـ block** (`ingress.value`).
- `content {}`: شكل كل block.
- شغال جوه `resource`, `data`, `provider`, `provisioner`. **مش** مع `lifecycle`.
- ماتستخدمهوش لـ 2 blocks ثابتين. النسخة المكتوبة أسهل في القراية.

## 7. Functions

مفيش user-defined functions. الـ built-in بس، و **provider-defined functions** من 1.8: `provider::<name>::<function>(...)`.

| Category | Functions (examples) |
|---|---|
| **Numeric** | `max(5, 12, 9)`→12 · `min` · `abs` · `ceil(4.1)`→5 · `floor` · `pow` |
| **String** | `upper` · `lower` · `title` · `format("%s-%03d", "web", 7)`→`web-007` · `join("-", ["a","b"])`→`a-b` · `split(",", "a,b")` · `replace` · `substr("hello",0,3)`→`hel` · `trimspace` · `startswith` · `endswith` · `regex` |
| **Collection** | `length` · `element(["a","b","c"], 1)`→`b` (wraps around) · `index` · `lookup({a="ay"}, "c", "what?")`→`what?` · `merge` · `concat` · `flatten` · `distinct` · `keys` · `values` · `zipmap` · `contains` · `slice` · `range` · `coalesce` · `one` · `setunion` |
| **Encoding** | `jsonencode` · `jsondecode` · `yamlencode` · `yamldecode` · `base64encode` · `base64decode` · `urlencode` |
| **Filesystem** | `file("${path.module}/hello.txt")` · `fileexists` · `templatefile("tpl.sh", { port = 80 })` · `filebase64` · `fileset` |
| **Date & time** | `timestamp()` (changes every run!) · `formatdate("DD MMM YYYY hh:mm ZZZ", "2018-01-02T23:12:01Z")`→`02 Jan 2018 23:12 UTC` · `timeadd` · `plantimestamp()` |
| **Hash & crypto** | `md5` · `sha256` · `filesha256` · `bcrypt` · `uuid` |
| **IP network** | `cidrsubnet("10.0.0.0/16", 8, 2)`→`10.0.2.0/24` · `cidrhost` · `cidrnetmask` · `cidrsubnets` |
| **Type conversion** | `tostring` · `tonumber` · `tobool` · `tolist` · `toset` · `tomap` · `try(expr, fallback)` · `can(expr)` · `sensitive()` · `nonsensitive()` |

```hcl
locals {
  ami_by_region = {
    us-east-1 = "ami-0aaa"
    us-west-2 = "ami-0bbb"
  }
  ami = lookup(local.ami_by_region, var.region, "ami-default")

  user_data = templatefile("${path.module}/init.sh.tftpl", {
    app_port = 8080
    env      = var.env
  })

  policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Effect = "Allow", Action = "s3:GetObject", Resource = "*" }]
  })

  subnets = [for i in range(3) : cidrsubnet("10.0.0.0/16", 8, i)]
  # ["10.0.0.0/24", "10.0.1.0/24", "10.0.2.0/24"]

  port = try(var.settings.port, 80) # fallback if attribute missing
}
```

الفروق اللي بيسألوا فيها:

| | لو العنصر مش موجود |
|---|---|
| `var.map["key"]` | error |
| `lookup(var.map, "key", "x")` | يرجّع `"x"` |
| `list[2]` | error |
| `element(list, 2)` | **يلف** ويبدأ من الأول: `element(["a","b"], 2)` = `"a"` |
| `try(expr, fallback)` | لو وقع ياخد الـ fallback |
| `can(expr)` | `true` / `false` |

!!! warning "`timestamp()`"
    بتتغير **كل** run، فأي resource بيستخدمها هيبان متغيّر كل مرة. جرّب `plantimestamp()` أو `ignore_changes`.

## 8. Comments

```hcl
# single-line comment (preferred style — fmt keeps it)
// also a single-line comment
/* multi-line
   comment block */
```

## Exercises

جرّبهم في `terraform console` قبل ما تفتح الحل.

??? question "1. من 10.0.0.0/16 طلّع 3 subnets من نوع /24."
    ```hcl
    [for i in range(3) : cidrsubnet("10.0.0.0/16", 8, i)]
    # ["10.0.0.0/24", "10.0.1.0/24", "10.0.2.0/24"]
    ```
    الـ `8` = زوّد 8 bits على الـ prefix (16 + 8 = 24).

??? question "2. عندك { web = 80, db = 5432, api = 8080 }. اطلع بأسماء اللي الـ port بتاعهم أكبر من 1000."
    ```hcl
    [for name, port in { web = 80, db = 5432, api = 8080 } : name if port > 1000]
    # ["api", "db"]
    ```
    لاحظ الترتيب: الـ map بيتلف عليه **أبجدي بالـ key**.

??? question "3. زوّد tags مشتركة على tags خاصة، والخاصة تكسب."
    `merge(local.common_tags, var.extra_tags)` — اللي **في الآخر** يكسب: `merge({a=1,b=2},{b=3})` = `{a=1, b=3}`.

## Quick recap

- [x] `count` بالرقم، `for_each` بالاسم. الأسماء أأمن.
- [x] `for_each` محتاج map أو set → `toset()`.
- [x] `[for x in l : f(x) if cond]` و `{for k, v in m : k => v}` و `...` للـ grouping.
- [x] `[*]` للـ lists بس.
- [x] `dynamic` + `content`، والـ iterator الافتراضي اسم الـ block.
- [x] `lookup` بـ default، و `element` بيلف.

## Resources

- [Expressions](https://developer.hashicorp.com/terraform/language/expressions) · [Functions](https://developer.hashicorp.com/terraform/language/functions) · [`for_each`](https://developer.hashicorp.com/terraform/language/meta-arguments/for_each)

Previous: [05 · Variables](05-variables-outputs.md) · Next: [07 · Validation](07-validation-conditions.md)

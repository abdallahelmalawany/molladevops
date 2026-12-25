---
tags:
  - Terraform
  - Terraform Associate
  - HCL
---

# Validation & Custom Conditions

<span class="exam-tag">Obj 4g · جديد في 004</span>

!!! abstract "الدرس ده في 30 ثانية"
    - `validation` في الـ variable: بيرفض الـ **input** الغلط بدري.
    - `precondition`: "قبل ما أعمل الحاجة دي، افتراضاتي صح؟"
    - `postcondition`: "بعد ما عملتها، طلعت زي ما عايز؟"
    - `check`: بيراقب و**بيحذّر بس**، مابيوقفش.
    - التلاتة الأولانيين **error**. الـ `check` لوحده **warning**.

## 1. مين بيشتغل إمتى؟

زي المطار: **validation** = موظف الباب بيشوف التذكرة. **precondition** = التفتيش قبل الطيارة. **postcondition** = بتتأكد إن شنطتك وصلت. **check** = كاميرا بتصوّر ومابتمنعش حد.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 230" role="img" aria-label="When each check runs">
<marker id="m071" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><polyline class="vz-arrow" points="30,150 695,150" marker-end="url(#m071)"/></g>
<g><text class="vz-sub" x="120" y="175" text-anchor="middle">input</text></g>
<g><text class="vz-sub" x="290" y="175" text-anchor="middle">plan</text></g>
<g><text class="vz-sub" x="470" y="175" text-anchor="middle">create</text></g>
<g><text class="vz-sub" x="630" y="175" text-anchor="middle">end of run</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="45" y="60" width="150" height="60" rx="3"/><text class="vz-label" x="120" y="86.5" text-anchor="middle">validation</text><text class="vz-sub" x="120" y="104.5" text-anchor="middle">error</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="215" y="60" width="150" height="60" rx="3"/><text class="vz-label" x="290" y="86.5" text-anchor="middle">precondition</text><text class="vz-sub" x="290" y="104.5" text-anchor="middle">error</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="395" y="60" width="150" height="60" rx="3"/><text class="vz-label" x="470" y="86.5" text-anchor="middle">postcondition</text><text class="vz-sub" x="470" y="104.5" text-anchor="middle">error</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="565" y="60" width="130" height="60" rx="3"/><text class="vz-label" x="630" y="86.5" text-anchor="middle">check</text><text class="vz-sub" x="630" y="104.5" text-anchor="middle">warning only</text></g>
</svg>
<ol class="mld-captions">
<li><b>validation</b>: على قيمة الـ variable نفسها، قبل أي حاجة.</li>
<li><b>precondition</b>: قبل ما الـ resource يتعمل. لو وقعت، الـ resource مابيتعملش.</li>
<li><b>postcondition</b>: بعد ما اتعمل أو اتقرا. لو وقعت، <b>اللي معتمد عليه</b> مابيتعملش (بس هو نفسه اتعمل خلاص!).</li>
<li><b>check</b>: في آخر الـ plan والـ apply. فشله warning، والـ run بيكمل.</li>
</ol>
</div>

| عايز… | استخدم |
|---|---|
| ترفض input غلط من المستخدم | `validation` |
| تتأكد من data أو resource تاني قبل الإنشاء | `precondition` |
| تضمن صفة في الحاجة اللي اتعملت | `postcondition` |
| تراقب من غير ما توقف | `check` |
| قاعدة على الشركة كلها ("مفيش public S3") | Policy: Sentinel / OPA — [الدرس 13](13-hcp-terraform.md#policies) |

(و الـ `type` نفسه أول خط دفاع: string مكان number بيقع على طول.)

## 2. `validation`

```hcl
variable "server_ami" {
  type        = string
  description = "AMI ID for the EC2 instance."

  validation {
    condition     = length(var.server_ami) > 4 && substr(var.server_ami, 0, 4) == "ami-"
    error_message = "The server_ami value must be a valid AMI id, starting with \"ami-\"."
  }
}

variable "env" {
  type = string
  validation {
    condition     = contains(["dev", "staging", "prod"], var.env)
    error_message = "env must be dev, staging or prod."
  }
}

variable "cidr" {
  type = string
  validation {
    condition     = can(cidrhost(var.cidr, 0)) # can() → true if expression succeeds
    error_message = "cidr must be a valid IPv4 CIDR block."
  }
}
```

<div class="mld-term" data-title="validation بترفض" data-prompt="$">
<pre class="cmd">terraform plan -var env=test</pre>
<pre class="out">Error: Invalid value for variable
  on main.tf line 1:
   1: variable "env" {
    │ var.env is "test"
env must be dev, staging or prod.
This was checked by the validation rule at main.tf:3,3-13.</pre>
</div>

- `condition` لازم تطلع `true` أو `false`، و `error_message` جملة كاملة مفهومة.
- ينفع أكتر من `validation` للـ variable الواحد.
- من **1.9** الشرط يقدر يشاور على variables و locals و data تانية. قبل كده على الـ variable نفسه بس.

!!! bug "غلطة مشهورة (كانت في الكورس الأصلي)"
    `substr(var.server_ami, 0, 3) == "ami-"` عمرها ما هتبقى true: 3 حروف مش هيساووا 4. الصح `substr(..., 0, 4)` أو أبسط: `startswith(var.server_ami, "ami-")`.

### `can` و `try`

الاتنين بيمسكوا الـ error بدل ما يوقفك:

- `can(expr)` بترجّع true/false → مناسبة للـ `condition`.
- `try(expr, default)` بترجّع القيمة أو البديل.

<div class="mld-term" data-title="terraform console" data-prompt="&gt;">
<pre class="cmd">can(cidrhost("10.0.0.0/33", 0))</pre>
<pre class="out">false</pre>
<pre class="cmd">try({a=1}.port, 80)</pre>
<pre class="out">80</pre>
</div>

## 3. `precondition` و `postcondition`

مكانهم جوه `lifecycle` (في resource أو data)، أو جوه `output` على طول (precondition بس).

```hcl
data "aws_ami" "app" {
  most_recent = true
  owners      = ["amazon"]
  filter {
    name   = "name"
    values = ["al2023-ami-*-x86_64"]
  }
}

resource "aws_instance" "app" {
  ami           = data.aws_ami.app.id
  instance_type = var.instance_type

  lifecycle {
    # Checked BEFORE creating: are our assumptions valid?
    precondition {
      condition     = data.aws_ami.app.architecture == "x86_64"
      error_message = "The selected AMI must be for the x86_64 architecture."
    }

    # Checked AFTER creating: did we get what we needed?
    postcondition {
      condition     = self.public_dns != ""
      error_message = "EC2 instance must be in a VPC that assigns public DNS hostnames."
    }
  }
}

output "api_url" {
  value = "https://${aws_lb.api.dns_name}"
  precondition {
    condition     = aws_lb.api.internal == false
    error_message = "The API load balancer must be internet-facing."
  }
}
```

- `self` = الـ resource نفسه، وشغالة في الـ **postcondition** بس (قبل الإنشاء مفيش self أصلاً).
- precondition = **افتراض**. postcondition = **ضمان**.

<div class="mld-quiz" data-answer="2">
<p class="q">عايز تتأكد إن السيرفر أخد public DNS بعد ما اتعمل. إيه الأنسب؟</p>
<button><code>validation</code></button>
<button><code>precondition</code> بـ <code>self.public_dns</code></button>
<button><code>postcondition</code> بـ <code>self.public_dns != ""</code></button>
<p class="why">الـ DNS مش معروف قبل الإنشاء. لازم بعده، و <code>self</code> متاحة في الـ postcondition.</p>
</div>

## 4. `check` (1.5+)

```hcl
check "website_health" {
  data "http" "site" {
    url = "https://${aws_lb.web.dns_name}"
  }

  assert {
    condition     = data.http.site.status_code == 200
    error_message = "${data.http.site.url} returned HTTP ${data.http.site.status_code}."
  }
}
```

جواه ممكن تحط **scoped data source** مخصوص للـ check (زي طلب HTTP هنا).

جربنا check على اسم مش مطابق للـ convention. لاحظ إن الـ apply **كمّل**:

<div class="mld-term" data-title="check بيحذّر ومابيوقفش" data-prompt="$">
<pre class="cmd">terraform apply -auto-approve -var env=dev</pre>
<pre class="out">terraform_data.web: Creation complete after 0s
Warning: Check block assertion failed
  17:     condition     = startswith(terraform_data.web.output, "app-")
    │ terraform_data.web.output is "web-dev"
Server name should start with app-.
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.</pre>
</div>

في HCP Terraform، الـ **health assessments** بتعيد تشغيل الـ checks كل فترة (continuous validation).

## Exercises

??? question "1. اكتب validation لـ variable اسمه port: رقم بين 1024 و 65535."
    ```hcl
    variable "port" {
      type = number
      validation {
        condition     = var.port >= 1024 && var.port <= 65535
        error_message = "port must be between 1024 and 65535."
      }
    }
    ```

??? question "2. max_size لازم يكون أكبر من أو يساوي min_size. ينفع بـ validation؟"
    أيوه، من **1.9**: `condition = var.max_size >= var.min_size` جوه `variable "max_size"`. قبل 1.9 كنت هتحتاج precondition.

??? question "3. الـ postcondition وقعت. السيرفر موجود ولا لأ؟"
    **موجود** ومتسجل في الـ state. الـ postcondition مابتمسحش، بس بتوقف اللي بعده وبتطلع error.

<div class="mld-quiz" data-answer="2">
<p class="q">أنهي واحدة بتطلع warning والـ run بيكمل؟</p>
<button><code>validation</code></button>
<button><code>postcondition</code></button>
<button><code>check</code></button>
<p class="why"><code>check</code> هي الوحيدة. الباقي كله error.</p>
</div>

## Quick recap

- [x] `validation` على الـ variables.
- [x] `precondition` / `postcondition` جوه `lifecycle`، و `self` في الـ post بس.
- [x] `check` + `assert` على الـ top level، warning بس.
- [x] `can()` للشروط، `try()` للقيم البديلة.

## Resources

- [Custom conditions](https://developer.hashicorp.com/terraform/language/expressions/custom-conditions) · [`check` blocks](https://developer.hashicorp.com/terraform/language/checks)

Previous: [06 · Expressions](06-expressions-functions.md) · Next: [08 · Provisioners](08-provisioners.md)

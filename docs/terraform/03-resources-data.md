---
tags:
  - Terraform
  - Terraform Associate
  - HCL
---

# Resources, Data Sources & Dependencies

<span class="exam-tag">Obj 4a</span><span class="exam-tag">Obj 4b</span><span class="exam-tag">Obj 4f</span>

!!! abstract "الدرس ده في 30 ثانية"
    - `resource` = حاجة Terraform **بيعملها ويديرها**. و `data` = حاجة **بيقراها بس**.
    - العنوان: `TYPE.NAME`، والقيمة: `TYPE.NAME.ATTRIBUTE`، والـ data قبلها `data.`
    - لما resource يشاور على التاني، Terraform بيفهم الترتيب لوحده (**implicit dependency**).
    - `depends_on` للحالات النادرة اللي مفيش فيها reference.
    - `lifecycle` بيتحكم في الإنشاء والمسح: `create_before_destroy`, `prevent_destroy`, `ignore_changes`.

## 1. الملفات وشكل HCL

Terraform بيقرا **كل** ملفات `.tf` في الفولدر ويعتبرهم **ملف واحد**. اسم الملف وترتيبه مش فارقين معاه، دول علشانك إنت. والـ sub-folders **مابتتقريش** (دي modules).

```text
project/
├── main.tf          # resources
├── providers.tf     # terraform {} + provider blocks
├── variables.tf     # input variables
├── outputs.tf       # outputs
├── locals.tf        # locals (optional)
├── terraform.tfvars # variable values (don't commit secrets)
└── .terraform.lock.hcl
```

كل حاجة في HCL هي block بالشكل ده:

```hcl
<BLOCK TYPE> "<LABEL>" "<LABEL>" {
  argument = value          # argument
  nested_block {            # nested block
    key = "value"
  }
}
```

## 2. Resource

```hcl
resource "aws_instance" "web" { # resource "<TYPE>" "<LOCAL NAME>"
  ami           = "ami-0abc1234"
  instance_type = "t3.micro"

  tags = {
    Name = "web-server"
  }
}
```

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 200" role="img" aria-label="Anatomy of a resource block">
<marker id="m031" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><text class="vz-label vz-mono" x="40" y="60" text-anchor="start">resource</text></g>
<g><text class="vz-label vz-mono" x="150" y="60" text-anchor="start">"aws_instance"</text></g>
<g><text class="vz-label vz-mono" x="330" y="60" text-anchor="start">"web"</text></g>
<g><text class="vz-label vz-mono" x="410" y="60" text-anchor="start">{</text></g>
<g><text class="vz-label vz-mono" x="70" y="95" text-anchor="start">instance_type</text></g>
<g><text class="vz-label vz-mono" x="215" y="95" text-anchor="start">= "t3.micro"</text></g>
<g><text class="vz-label vz-mono" x="40" y="130" text-anchor="start">}</text></g>
<g data-only="1"><rect x="143" y="36" width="160" height="36" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="153" y="54"></text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="40" y="175" text-anchor="start">TYPE: defined by the provider (aws_...)</text></g>
<g data-only="2"><rect x="323" y="36" width="75" height="36" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="333" y="54"></text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="40" y="175" text-anchor="start">LOCAL NAME: yours, only visible inside this module</text></g>
<g data-only="3"><rect x="143" y="36" width="255" height="36" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="153" y="54"></text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="40" y="175" text-anchor="start">ADDRESS = aws_instance.web   (must be unique)</text></g>
<g data-only="4"><rect x="63" y="71" width="290" height="36" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="73" y="89"></text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="40" y="175" text-anchor="start">ARGUMENT: an input you set</text></g>
</svg>
<ol class="mld-captions">
<li><b>النوع</b>: الـ provider هو اللي بيحدده. الجزء الأول (<code>aws</code>) اسم الـ provider.</li>
<li><b>الاسم المحلي</b>: من اختيارك. مش هيظهر في AWS، ده اسم الكود بس.</li>
<li>الاتنين مع بعض = <b>الـ address</b>. ده الاسم اللي هتشوفه في الـ plan والـ state.</li>
<li><b>Argument</b> = قيمة إنت بتحددها. بعضها required وبعضها optional.</li>
</ol>
</div>

| | Arguments | Attributes |
|---|---|---|
| يعني إيه | مدخلات **إنت** بتكتبها | قيم تقدر **تقراها** بعد الإنشاء |
| أمثلة | `ami`, `instance_type` | `id`, `arn`, `public_ip` |

(كل argument تقدر تقراه كـ attribute كمان.)

## 3. حاجة تشاور على حاجة: references {#references}

الصيغة: **`<TYPE>.<NAME>.<ATTRIBUTE>`**

```hcl
resource "aws_eip" "lb" {
  domain = "vpc"
}

resource "aws_security_group" "allow_tls" {
  name = "allow-tls"

  ingress {
    description = "TLS from the EIP only"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["${aws_eip.lb.public_ip}/32"] # reference inside a string
  }
}

resource "aws_eip" "nat" {
  domain = "vpc"
}

resource "aws_nat_gateway" "this" {
  allocation_id = aws_eip.nat.id # direct reference
  subnet_id     = aws_subnet.public.id
}

output "nat_gateway_id" {
  value = aws_nat_gateway.this.id
}
```

لاحظ: لوحدها بتتكتب من غير quotes (`aws_eip.nat.id`)، وجوه string بتحتاج `${...}`.

!!! warning "Deprecated: `vpc = true` في `aws_eip`"
    الأكواد القديمة بتستخدمه. بقى deprecated في AWS provider v5 واتشال بعدها. دلوقتي: **`domain = "vpc"`**.

| Expression | بتشاور على |
|---|---|
| `var.<name>` | input variable |
| `local.<name>` | local value |
| `data.<TYPE>.<NAME>.<ATTR>` | data source |
| `module.<NAME>.<OUTPUT>` | output من child module |
| `aws_instance.web[0].id` | نسخة معمولة بـ `count` |
| `aws_instance.web["a"].id` | نسخة معمولة بـ `for_each` |
| `self.<attr>` | الـ resource نفسه (في provisioners و connection و postcondition بس) |
| `path.module`, `path.root`, `path.cwd` | مسارات الملفات |
| `terraform.workspace` | اسم الـ workspace الحالي |

## 4. Data source: اسأل، ماتعملش

لو الـ `resource` هو إنك **تبني شقة**، الـ `data` هو إنك **تسأل البواب** على رقم شقة موجودة. بيقرا معلومة من بره وعمره ما بيعمل ولا يمسح حاجة.

```hcl
# Latest Amazon Linux 2023 AMI
data "aws_ami" "al2023" {
  most_recent = true
  owners      = ["amazon"]

  filter {
    name   = "name"
    values = ["al2023-ami-*-x86_64"]
  }
}

data "aws_availability_zones" "available" {
  state = "available"
}

data "aws_region" "current" {}

resource "aws_instance" "web" {
  ami               = data.aws_ami.al2023.id
  instance_type     = "t3.micro"
  availability_zone = data.aws_availability_zones.available.names[0]
}

output "all_azs" { value = data.aws_availability_zones.available.names }
output "current_region" { value = data.aws_region.current.region } # .name on AWS provider < 6.0
```

أشهر استخدام: تجيب أحدث AMI بدل ما تكتب ID ثابت بيتغير من region للتانية.

| | `resource` | `data` |
|---|---|---|
| الوظيفة | يعمل ويدير | يقرا |
| الـ lifecycle | create, update, destroy | read |
| Reference | `aws_vpc.main.id` | `data.aws_vpc.main.id` |
| في الـ state | `managed` | `data` |

بيتقري عادةً وقت الـ **plan**. لو معتمد على قيمة لسه مش معروفة، القراية بتتأجل للـ **apply**.

<div class="mld-quiz" data-answer="1">
<p class="q">عندك VPC عاملها فريق الـ network بـ project تاني، وعايز تحط سيرفر جواها. تستخدم إيه؟</p>
<button><code>resource "aws_vpc"</code> بنفس الـ CIDR</button>
<button><code>data "aws_vpc"</code> بـ filter على الـ tag</button>
<button>تكتب الـ VPC ID في كل resource</button>
<p class="why">الـ VPC مش بتاعتك، فماينفعش تديرها. اقراها بـ <code>data</code> واستخدم الـ <code>id</code>. لو كتبت <code>resource</code> هيعمل VPC **جديدة**.</p>
</div>

## 5. الترتيب: dependencies {#dependencies}

Terraform بيبني **graph**، وبينفذ المستقل **بالتوازي** (10 في نفس الوقت، بتتغير بـ `-parallelism`).

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 290" role="img" aria-label="Dependency graph creation order">
<marker id="m032" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="285" y="15" width="150" height="46" rx="3"/><text class="vz-label" x="360" y="43" text-anchor="middle">VPC</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="110" y="105" width="150" height="46" rx="3"/><text class="vz-label" x="185" y="133" text-anchor="middle">Subnet</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="460" y="105" width="150" height="46" rx="3"/><text class="vz-label" x="535" y="133" text-anchor="middle">Security group</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="330,61 200,102" marker-end="url(#m032)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="390,61 520,102" marker-end="url(#m032)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="285" y="195" width="150" height="46" rx="3"/><text class="vz-label" x="360" y="223" text-anchor="middle">EC2 instance</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="200,151 320,192" marker-end="url(#m032)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="520,151 400,192" marker-end="url(#m032)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="520" y="195" width="150" height="46" rx="3"/><text class="vz-label" x="595" y="223" text-anchor="middle">Elastic IP</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="435,218 517,218" marker-end="url(#m032)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="278" text-anchor="middle">destroy runs in the opposite order</text></g>
</svg>
<ol class="mld-captions">
<li>الـ <b>VPC</b> مابتعتمدش على حد → هي الأول.</li>
<li>الـ <b>subnet</b> والـ <b>security group</b> الاتنين محتاجين الـ VPC بس، ومالهمش علاقة ببعض → <b>في نفس الوقت</b>.</li>
<li>السيرفر بيشاور على الاتنين → بيستناهم هما الاتنين.</li>
<li>الـ EIP بتشاور على السيرفر → آخر واحدة.</li>
<li>وفي الـ <b>destroy</b> بالعكس: الـ EIP الأول، والـ VPC في الآخر. زي ما تفك اللي ركّبته.</li>
</ol>
</div>

### Implicit (الطبيعي)

مجرد ما resource **يشاور** على التاني، الترتيب اتحدد:

```hcl
resource "aws_instance" "app" {
  ami           = data.aws_ami.al2023.id
  instance_type = "t3.micro"
}

resource "aws_eip" "app" {
  domain   = "vpc"
  instance = aws_instance.app.id # → EIP waits for the instance
}
```

### Explicit: `depends_on`

للحالة اللي فيها اعتماد حقيقي **بس مفيش reference في الكود**:

```hcl
resource "aws_s3_bucket" "artifacts" {
  bucket = "my-artifacts-bucket-123456"
}

resource "aws_instance" "app" {
  ami           = data.aws_ami.al2023.id
  instance_type = "t3.micro"

  # The app downloads files from the bucket at boot,
  # but no argument references it.
  depends_on = [aws_s3_bucket.artifacts]
}
```

- بياخد **list من addresses**، من غير attributes.
- شغال على resources و data و modules و outputs.
- **آخر حل**، واكتب جنبه comment ليه. كترته بتبطّأ الـ plan وبتخليه يقول `(known after apply)` كتير.

شوف الـ graph بعينك:

```bash
terraform graph | dot -Tsvg > graph.svg     # needs Graphviz installed
terraform graph -type=plan
```

## 6. Meta-arguments

بتشتغل مع **أي** resource، مهما كان الـ provider:

| Meta-argument | بتعمل إيه | فين |
|---|---|---|
| `depends_on` | اعتماد صريح | فوق |
| `count` | N نسخ | [الدرس 06](06-expressions-functions.md#count) |
| `for_each` | نسخة لكل عنصر | [الدرس 06](06-expressions-functions.md#for_each) |
| `provider` | تختار alias | [الدرس 02](02-providers.md#alias) |
| `lifecycle` | تتحكم في الإنشاء والمسح | تحت |

## 7. `lifecycle` {#lifecycle}

```hcl
resource "aws_instance" "web" {
  # ...
  lifecycle {
    create_before_destroy = true                                     # build the replacement first, then destroy old
    prevent_destroy       = true                                     # any plan that destroys this errors out
    ignore_changes        = [tags, ami]                              # don't revert drift on these attributes (or = all)
    replace_triggered_by  = [aws_launch_template.web.latest_version] # replace when this changes

    precondition {
      condition     = data.aws_ami.al2023.architecture == "x86_64"
      error_message = "AMI must be x86_64."
    }
    postcondition {
      condition     = self.public_dns != ""
      error_message = "Instance must get a public DNS name."
    }
  }
}
```

### `create_before_destroy` بالصورة

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 230" role="img" aria-label="Default replace versus create_before_destroy">
<marker id="m033" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><text class="vz-label" x="30" y="30" text-anchor="start">default:  -/+</text></g>
<g><text class="vz-label" x="30" y="140" text-anchor="start">create_before_destroy:  +/-</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="30" y="45" width="130" height="46" rx="3"/><text class="vz-label" x="95" y="73" text-anchor="middle">old server</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="30" y="155" width="130" height="46" rx="3"/><text class="vz-label" x="95" y="183" text-anchor="middle">old server</text></g>
<g data-step="2" class="keep"><path d="M146 31L174 59M174 31L146 59" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-step="2" class="keep"><text class="vz-sub" x="290" y="72" text-anchor="middle">nothing running  =  downtime</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="210" y="155" width="130" height="46" rx="3"/><text class="vz-label" x="275" y="183" text-anchor="middle">new server</text></g>
<g data-only="2"><text class="vz-sub" x="275" y="222" text-anchor="middle">both running</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="440" y="45" width="130" height="46" rx="3"/><text class="vz-label" x="505" y="73" text-anchor="middle">new server</text></g>
<g data-step="3" class="keep"><path d="M146 141L174 169M174 141L146 169" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
</svg>
<ol class="mld-captions">
<li>عايز تغيّر الـ AMI. دي حاجة ماينفعش تتغير في مكانها → لازم <b>replace</b>.</li>
<li>فوق: بيمسح القديم الأول، وفيه وقت <b>مفيش حاجة شغالة</b>. تحت: بيعمل الجديد والقديم لسه شغال.</li>
<li>فوق رجع بعد downtime. تحت القديم اتمسح بعد ما الجديد اشتغل، من غير توقف.</li>
</ol>
</div>

| Argument | بيعمل إيه | خد بالك |
|---|---|---|
| `create_before_destroy` | يعمل الجديد قبل ما يمسح القديم | الاتنين هيعيشوا مع بعض لحظة، فلو الاسم unique لازم يختلف (`name_prefix`) |
| `prevent_destroy` | أي plan هيمسح الحاجة دي يطلع error | لو مسحت الـ **block كله** من الكود، الحماية راحت معاه |
| `ignore_changes` | يتجاهل تغييرات حصلت من بره | مفيد مع autoscaling `desired_capacity` والـ tags |
| `replace_triggered_by` | يعمل replace لما حاجة تانية تتغير (1.2+) | |
| `precondition` / `postcondition` | شروط | [الدرس 07](07-validation-conditions.md) |

جرّب `prevent_destroy` بـ `terraform_data`:

<div class="mld-term" data-title="prevent_destroy" data-prompt="$">
<pre class="cmd">terraform destroy</pre>
<pre class="out">Plan: 0 to add, 0 to change, 2 to destroy.
Error: Instance cannot be destroyed
  on main.tf line 1:
   1: resource "terraform_data" "a" {
Resource terraform_data.a has lifecycle.prevent_destroy set, but the plan
calls for this resource to be destroyed.</pre>
</div>

## Exercises

??? question "1. الكود ده فيه غلطة: `subnet_id = \"aws_subnet.public.id\"`. إيه هي؟"
    الـ quotes. كده بعت النص حرفياً. الصح: `subnet_id = aws_subnet.public.id`.

??? question "2. الـ autoscaler بيغيّر desired_capacity طول اليوم، وكل apply بيرجّعها. الحل؟"
    ```hcl
    lifecycle {
      ignore_changes = [desired_capacity]
    }
    ```

??? question "3. الـ app على EC2 بيقرا من S3 bucket أول ما يقوم، ومفيش أي argument بيشاور على الـ bucket. ساعات بيقع. ليه؟"
    Terraform مش شايف العلاقة، فبيعملهم بالتوازي وساعات السيرفر بيسبق. الحل `depends_on = [aws_s3_bucket.artifacts]`. (ولو عندك IAM policy فيها الـ bucket ARN والسيرفر بيشاور على الـ role، العلاقة هتبقى موجودة لوحدها — ده أحسن.)

<div class="mld-quiz" data-answer="2">
<p class="q">إزاي تعمل السيرفر الجديد قبل ما القديم يتمسح؟</p>
<button><code>depends_on</code></button>
<button><code>prevent_destroy = true</code></button>
<button><code>create_before_destroy = true</code></button>
<p class="why">دي بتقلب ترتيب الـ replacement. وفي الـ plan الرمز بيتغير من <code>-/+</code> لـ <code>+/-</code>.</p>
</div>

## Quick recap

- [x] `resource` بيدير، و `data` بيقرا بس.
- [x] `TYPE.NAME.ATTR`، ومع الـ data: `data.TYPE.NAME.ATTR`.
- [x] الـ reference = implicit dependency. و `depends_on` آخر حل ومعاه comment.
- [x] الإنشاء بترتيب الـ graph، والمسح بالعكس.
- [x] `create_before_destroy` · `prevent_destroy` · `ignore_changes` · `replace_triggered_by`.

## Resources

- [Resource blocks](https://developer.hashicorp.com/terraform/language/resources) · [Data sources](https://developer.hashicorp.com/terraform/language/data-sources) · [`lifecycle`](https://developer.hashicorp.com/terraform/language/meta-arguments/lifecycle)

Previous: [02 · Providers](02-providers.md) · Next: [04 · Workflow & CLI](04-workflow-cli.md)

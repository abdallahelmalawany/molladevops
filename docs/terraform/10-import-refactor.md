---
tags:
  - Terraform
  - Terraform Associate
  - State
---

# Import & Refactoring

<span class="exam-tag">Obj 7a</span><span class="exam-tag">Obj 6d</span>

!!! abstract "الدرس ده في 30 ثانية"
    - حاجة معمولة بإيد وعايز تديرها بالكود؟ **`import` block** (1.5+).
    - `plan -generate-config-out=file.tf` بيكتب لك الكود.
    - غيّرت اسم resource؟ **`moved`** علشان مايتمسحش ويتعمل تاني.
    - عايز Terraform ينسى حاجة من غير ما يمسحها؟ **`removed`**.
    - عايز تعيد بناء حاجة؟ **`apply -replace=ADDR`** (مش `taint`).

## 1. تختار إيه؟

| المهمة | الطريقة الحديثة | القديمة |
|---|---|---|
| حاجة موجودة تدخل تحت الإدارة | `import` block | `terraform import` |
| تعيد البناء | `apply -replace=ADDR` | `terraform taint` |
| تغيّر الاسم أو المكان | `moved` | `terraform state mv` |
| تنسى من غير مسح | `removed` + `destroy = false` | `terraform state rm` |
| تقبل تغيير من بره | `apply -refresh-only` | `terraform refresh` |

الفرق الأساسي: الطرق الحديثة **مكتوبة في الكود** و**بتبان في الـ plan**، فالـ team يراجعها في الـ PR. القديمة بتغيّر الـ state على طول من ورا الكل.

## 2. Import

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 242" role="img" aria-label="Importing an existing server">
<marker id="m101" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="510" y="80" width="180" height="70" rx="3"/><text class="vz-label" x="600" y="111.5" text-anchor="middle">AWS</text><text class="vz-sub" x="600" y="129.5" text-anchor="middle">i-0abcd  (made by hand)</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="30" y="80" width="180" height="70" rx="3"/><text class="vz-label" x="120" y="103" text-anchor="middle">import block</text><text class="vz-sub" x="120" y="121" text-anchor="middle">to = aws_instance.legacy</text><text class="vz-sub" x="120" y="139" text-anchor="middle">id = i-0abcd</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="270" y="20" width="180" height="60" rx="3"/><text class="vz-label" x="360" y="38" text-anchor="middle">generated.tf</text><text class="vz-sub" x="360" y="56" text-anchor="middle">resource block, written</text><text class="vz-sub" x="360" y="74" text-anchor="middle">for you</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow-accent vz-dash" points="507,95 453,60" marker-end="url(#m101)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="210,100 267,60" marker-end="url(#m101)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="270" y="140" width="180" height="60" rx="3"/><text class="vz-label" x="360" y="166.5" text-anchor="middle">state</text><text class="vz-sub" x="360" y="184.5" text-anchor="middle">legacy = i-0abcd</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="210,130 267,165" marker-end="url(#m101)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="225" text-anchor="middle">goal: plan says "1 to import, 0 to change"</text></g>
</svg>
<ol class="mld-captions">
<li>حد عمل سيرفر من الـ console من سنة. Terraform مايعرفوش.</li>
<li>تكتب <code>import</code> block: ده الـ ID الحقيقي، وده الاسم اللي عايزه في الكود.</li>
<li><code>plan -generate-config-out</code> بيقرا السيرفر ويكتب لك الـ resource block. <b>راجعه ونضّفه</b>.</li>
<li><code>apply</code> بيسجّله في الـ state. السيرفر نفسه <b>مااتلمسش</b>.</li>
<li>نجحت لما الـ plan يقول import وصفر تغييرات. لو فيه change، كودك مش مطابق للواقع.</li>
</ol>
</div>

### الطريقة الحديثة: `import` block

```hcl
# imports.tf
import {
  to = aws_instance.legacy
  id = "i-0abcd1234ef567890"
}

resource "aws_instance" "legacy" {
  ami           = "ami-0abc..."
  instance_type = "t3.micro"
  # ... must match the real object, or plan will show changes
}
```

```bash
terraform plan      # shows: aws_instance.legacy will be imported
terraform apply     # import happens during apply
```

- شكل الـ `id` بيختلف من resource للتاني. هتلاقيه في آخر صفحة الـ resource على الـ Registry تحت **Import**.
- بعد ما يتم، امسح الـ `import` block أو سيبه — مش هيعمل حاجة تاني.
- من 1.6 الـ `id` ينفع expression، ومن 1.7 فيه `for_each`:

```hcl
import {
  for_each = var.bucket_names # set of strings
  to       = aws_s3_bucket.this[each.key]
  id       = each.key
}
```

والكود يتكتب لوحده (الملف لازم **مايكونش موجود**):

```bash
terraform plan -generate-config-out=generated.tf
```

<div class="mld-term" data-title="import بيبان في الـ plan" data-prompt="$">
<pre class="cmd">terraform plan -generate-config-out=gen.tf</pre>
<pre class="out">terraform_data.imported: Preparing import... [id=abc-123]
  # terraform_data.imported will be imported
  # (config will be generated)
    resource "terraform_data" "imported" {
        id = "abc-123"
    }
Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.</pre>
</div>

### القديمة: `terraform import`

```bash
terraform import aws_instance.legacy i-0abcd1234ef567890
terraform import 'aws_iam_user.users["alice"]' alice
terraform import module.vpc.aws_vpc.this vpc-0a1b2c3d
```

| | `import` block | `terraform import` |
|---|---|---|
| من | 1.5 | زمان |
| بيبان في الـ plan | أيوه | لأ، بيغيّر الـ state فوراً |
| أكتر من واحد | أيوه | واحد في كل أمر |
| بيكتب الكود | أيوه، بـ `-generate-config-out` | **لأ، لازم تكتب الـ block الأول** |
| مع VCS workflow في HCP | أيوه | لأ |

<div class="mld-quiz" data-answer="1">
<p class="q">شغّلت <code>terraform import aws_instance.web i-0abc</code> ومفيش <code>resource "aws_instance" "web"</code> في الكود. النتيجة؟</p>
<button>هيكتب الكود لوحده</button>
<button>error، لازم الـ resource block يتكتب الأول</button>
<button>هيعمل سيرفر جديد</button>
<p class="why">الأمر القديم بيحدّث الـ **state** بس وبيحتاج block موجود. اللي بيكتب HCL هو <code>plan -generate-config-out</code> مع <code>import</code> block.</p>
</div>

## 3. `-replace` بدل `taint`

حد دخل على السيرفر ولخبطه بإيده، وعايزه نضيف من جديد:

```bash
terraform plan  -replace="aws_instance.web[0]"
terraform apply -replace="aws_instance.web[0]"
```

!!! warning "Deprecated: `terraform taint` / `untaint`"
    من **0.15.2**. كان بيعلّم الـ resource في الـ state على طول، فأول زميل يعمل apply يتفاجئ إن السيرفر بيتمسح. الـ `-replace` بتوريك ده في الـ plan الأول.

    الـ resource لسه ممكن يبقى **tainted لوحده** لو الإنشاء وقع في النص (زي provisioner فشل). `terraform untaint ADDR` بيشيل العلامة.

## 4. `moved`: غيّرت الاسم بس (1.1+)

غيّرت `aws_instance.web` لـ `aws_instance.app` في الكود. بالنسبة لك rename. بالنسبة لـ Terraform: **web اختفى و app جديد ظهر**.

<div class="mld-term" data-title="من غير moved، وبعدين معاه" data-prompt="$">
<pre class="cmd">terraform plan</pre>
<pre class="note">غيّرنا الاسم من web لـ app في الكود</pre>
<pre class="out">  # terraform_data.app will be created
  # terraform_data.web will be destroyed
  # (because terraform_data.web is not in configuration)
Plan: 1 to add, 0 to change, 1 to destroy.</pre>
<pre class="cmd">cat moved.tf</pre>
<pre class="out">moved {
  from = terraform_data.web
  to   = terraform_data.app
}</pre>
<pre class="cmd">terraform plan</pre>
<pre class="out">  # terraform_data.web has moved to terraform_data.app
Plan: 0 to add, 0 to change, 0 to destroy.</pre>
</div>

```hcl
# Renamed aws_instance.web → aws_instance.app
moved {
  from = aws_instance.web
  to   = aws_instance.app
}

# Moved into a module
moved {
  from = aws_s3_bucket.logs
  to   = module.logging.aws_s3_bucket.this
}

# Switched from count to for_each
moved {
  from = aws_iam_user.users[0]
  to   = aws_iam_user.users["alice"]
}
```

سيب الـ `moved` blocks فترة، خصوصاً في module بيستخدمه غيرك، علشان الكل يعدّي عليها.

## 5. `removed`: انساه بس ماتمسحوش (1.7+) {#removed}

```hcl
# Delete the resource "aws_instance.legacy" block from code and add:
removed {
  from = aws_instance.legacy

  lifecycle {
    destroy = false # forget it, keep the real instance
  }
}
```

امسح الـ `resource` block وحط ده مكانه. لو `destroy = true`، أو مسحت الـ block من غير `removed`، **هيتمسح فعلاً**.

<div class="mld-quiz" data-answer="1">
<p class="q">فريق تاني هياخد إدارة الـ database. عايز تشيلها من الـ project من غير ما تتمسح. تعمل إيه؟</p>
<button>تمسح الـ resource block وتعمل apply</button>
<button>تمسح الـ block وتحط <code>removed</code> بـ <code>destroy = false</code></button>
<button><code>prevent_destroy = true</code></button>
<p class="why">مسح الـ block لوحده = destroy للـ database! و <code>prevent_destroy</code> بتمنع بـ error بس مابتخرجهاش من الـ state.</p>
</div>

## Exercises

??? question "1. نقلت `aws_s3_bucket.logs` جوه module اسمه logging واسمه هناك `this`. اكتب الـ block."
    ```hcl
    moved {
      from = aws_s3_bucket.logs
      to   = module.logging.aws_s3_bucket.this
    }
    ```

??? question "2. حوّلت من count لـ for_each على users = [\"alice\",\"bob\"]. إزاي محدش يتمسح؟"
    ```hcl
    moved {
      from = aws_iam_user.users[0]
      to   = aws_iam_user.users["alice"]
    }
    moved {
      from = aws_iam_user.users[1]
      to   = aws_iam_user.users["bob"]
    }
    ```
    واتأكد إن الـ plan بيقول `0 to destroy`.

??? question "3. عملت import والـ plan بيقول `1 to import, 1 to change`. تعمل apply؟"
    اقرا الـ change الأول. الكود مختلف عن الواقع، والـ apply هيغيّر السيرفر الحقيقي. عدّل الكود لحد ما يبقى `0 to change`، إلا لو قاصد.

## Quick recap

- [x] `import { to, id }` + `plan -generate-config-out=file.tf`.
- [x] `terraform import` القديم: state بس، والـ block يتكتب الأول.
- [x] `-replace` بدل `taint`.
- [x] `moved` = rename من غير مسح. `removed` = نسيان من غير مسح.

## Resources

- [Import](https://developer.hashicorp.com/terraform/language/import) · [Refactoring with `moved`](https://developer.hashicorp.com/terraform/language/modules/develop/refactoring)

Previous: [09 · State](09-state-backends.md) · Next: [11 · Modules](11-modules.md)

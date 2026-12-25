---
tags:
  - Terraform
  - Terraform Associate
  - CLI
---

# Core Workflow & CLI

<span class="exam-tag">Obj 3a–3g</span><span class="exam-tag">Obj 7c</span>

!!! abstract "الدرس ده في 30 ثانية"
    - الدورة: **Write → `init` → `plan` → `apply`**، وفي الآخر `destroy`.
    - `init` أول أمر دايماً، وآمن تشغّله 100 مرة.
    - `validate` بيراجع الكود **من غير** ما يكلم الـ cloud. و `plan` هو اللي بيكلمه.
    - `plan -out=tfplan` وبعدين `apply tfplan` = بتنفذ **بالظبط** اللي راجعته، ومن غير سؤال.
    - الـ debugging: `TF_LOG=TRACE` و `TF_LOG_PATH=file`.

## 1. الدورة كلها

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 230" role="img" aria-label="The core Terraform workflow">
<marker id="m041" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="80" width="110" height="60" rx="3"/><text class="vz-label" x="75" y="106.5" text-anchor="middle">Write</text><text class="vz-sub" x="75" y="124.5" text-anchor="middle">*.tf</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="165" y="80" width="120" height="60" rx="3"/><text class="vz-label" x="225" y="106.5" text-anchor="middle">init</text><text class="vz-sub" x="225" y="124.5" text-anchor="middle">download stuff</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="130,110 162,110" marker-end="url(#m041)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="320" y="80" width="120" height="60" rx="3"/><text class="vz-label" x="380" y="106.5" text-anchor="middle">fmt / validate</text><text class="vz-sub" x="380" y="124.5" text-anchor="middle">check the code</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="285,110 317,110" marker-end="url(#m041)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="475" y="80" width="100" height="60" rx="3"/><text class="vz-label" x="525" y="106.5" text-anchor="middle">plan</text><text class="vz-sub" x="525" y="124.5" text-anchor="middle">preview</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="440,110 472,110" marker-end="url(#m041)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-kernel" x="610" y="80" width="95" height="60" rx="3"/><text class="vz-label" x="657.5" y="106.5" text-anchor="middle">apply</text><text class="vz-sub" x="657.5" y="124.5" text-anchor="middle">real change</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="575,110 607,110" marker-end="url(#m041)"/></g>
<g data-only="6"><polyline class="vz-arrow-accent vz-dash" points="657,140 657,195 75,195 75,143" marker-end="url(#m041)"/></g>
<g data-only="6"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="186" text-anchor="middle">change the code, run plan again</text></g>
</svg>
<ol class="mld-captions">
<li>بتكتب الكود اللي بيوصف اللي عايزه.</li>
<li><code>init</code> بينزّل الـ providers والـ modules وبيجهّز الـ backend.</li>
<li><code>fmt</code> بيظبط الشكل، و <code>validate</code> بيمسك الأخطاء الإملائية.</li>
<li><code>plan</code> = <b>بروفة</b>. بيوريك هيعمل إيه ومابيغيّرش حاجة.</li>
<li><code>apply</code> = التنفيذ الحقيقي. ده الوحيد اللي ممكن يبوّظ حاجة (هو و destroy).</li>
<li>عايز تغيّر؟ عدّل الكود وارجع للـ plan. مش محتاج <code>init</code> تاني إلا لو غيّرت provider أو module أو backend.</li>
</ol>
</div>

## 2. `init`

<span class="exam-tag">Obj 3b</span>

بيعمل 3 حاجات بالترتيب ده:

1. يجهّز الـ **backend** (مكان الـ state).
2. ينزّل الـ **modules** في `.terraform/modules/`.
3. ينزّل الـ **providers** في `.terraform/providers/` ويكتب **`.terraform.lock.hcl`**.

| Flag | إمتى |
|---|---|
| `-upgrade` | تحديث الـ providers والـ modules لأحدث نسخة مسموحة |
| `-migrate-state` | غيّرت الـ backend وعايز **تنقل** الـ state |
| `-reconfigure` | غيّرت الـ backend ومش عايز تنقل حاجة |
| `-backend-config=FILE` أو `"KEY=VALUE"` | تكمّل إعدادات الـ backend من بره الكود |
| `-backend=false` | من غير backend (مفيد في CI للـ validate بس) |
| `-get=false` | من غير modules |
| `-input=false` | من غير أسئلة (CI) |

`terraform get` بينزّل الـ modules بس. نادراً ما هتحتاجه لأن `init` بيعملها.

## 3. `fmt` و `validate`

`fmt` <span class="exam-tag">Obj 3g</span> بيظبط المسافات ومحاذاة الـ `=`:

```bash
terraform fmt              # current directory only
terraform fmt -recursive   # include sub-directories (modules)
terraform fmt -check       # exit code ≠ 0 if files need formatting (CI)
terraform fmt -diff        # show the changes
```

`validate` <span class="exam-tag">Obj 3c</span> بيتأكد إن الكود سليم ومتناسق مع نفسه: argument غلط، required ناقص، variable مش متعرّف، type غلط.

| بيمسكها | **مابيمسكهاش** |
|---|---|
| `instnce_type = "t3.micro"` | AMI مش موجود |
| variable مش متعرّف | credentials غلط |
| string مكان number | اسم bucket متاخد |

محتاج `init` قبله (علشان الـ schema بتاعة الـ provider)، ومابيكلمش أي API. و `-json` للـ tools.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>terraform validate</code> قال Success، و <code>apply</code> وقع بـ InvalidAMIID. ليه؟</p>
<button>validate فيه bug</button>
<button>validate مابيكلمش الـ cloud، فمايعرفش الـ AMI موجود ولا لأ</button>
<button>لازم تشغّل fmt قبله</button>
<p class="why">validate = static checks بس. الـ AMI غلط من ناحية الواقع مش من ناحية الكود.</p>
</div>

## 4. `plan`: اقراها صح {#plan}

<span class="exam-tag">Obj 3d</span>

بيعمل: **refresh** (يقرا الواقع)، **compare** (يقارن بالكود والـ state)، **propose** (يقترح).

<div class="mld-stepper" data-interval="2800">
<svg viewBox="0 0 720 200" role="img" aria-label="Plan symbols">
<marker id="m042" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-only="1"><rect class="vz-box vz-app" x="40" y="40" width="90" height="90" rx="3"/><text class="vz-label" x="85" y="90" text-anchor="middle">+</text></g>
<g data-only="1"><text class="vz-label" x="165" y="80" text-anchor="start">create</text></g>
<g data-only="1"><text class="vz-sub" x="165" y="104" text-anchor="start">not in the cloud, is in the code</text></g>
<g data-only="2"><rect class="vz-box vz-shell" x="40" y="40" width="90" height="90" rx="3"/><text class="vz-label" x="85" y="90" text-anchor="middle">~</text></g>
<g data-only="2"><text class="vz-label" x="165" y="80" text-anchor="start">update in-place</text></g>
<g data-only="2"><text class="vz-sub" x="165" y="104" text-anchor="start">same object, one property changes (safe most of the time)</text></g>
<g data-only="3"><rect class="vz-box vz-kernel" x="40" y="40" width="90" height="90" rx="3"/><text class="vz-label" x="85" y="90" text-anchor="middle">-/+</text></g>
<g data-only="3"><text class="vz-label" x="165" y="80" text-anchor="start">replace: destroy, then create</text></g>
<g data-only="3"><text class="vz-sub" x="165" y="104" text-anchor="start">new ID, new IP, data on it is gone. READ THE REASON.</text></g>
<g data-only="4"><rect class="vz-box vz-kernel" x="40" y="40" width="90" height="90" rx="3"/><text class="vz-label" x="85" y="90" text-anchor="middle">+/-</text></g>
<g data-only="4"><text class="vz-label" x="165" y="80" text-anchor="start">replace: create, then destroy</text></g>
<g data-only="4"><text class="vz-sub" x="165" y="104" text-anchor="start">you set create_before_destroy</text></g>
<g data-only="5"><rect class="vz-box vz-kernel" x="40" y="40" width="90" height="90" rx="3"/><text class="vz-label" x="85" y="90" text-anchor="middle">-</text></g>
<g data-only="5"><text class="vz-label" x="165" y="80" text-anchor="start">destroy</text></g>
<g data-only="5"><text class="vz-sub" x="165" y="104" text-anchor="start">in the state, no longer in the code</text></g>
<g data-only="6"><rect class="vz-box vz-hw" x="40" y="40" width="90" height="90" rx="3"/><text class="vz-label" x="85" y="90" text-anchor="middle">&lt;=</text></g>
<g data-only="6"><text class="vz-label" x="165" y="80" text-anchor="start">read</text></g>
<g data-only="6"><text class="vz-sub" x="165" y="104" text-anchor="start">a data source that must wait for apply</text></g>
</svg>
<ol class="mld-captions">
<li><b>+</b> هيعمل حاجة جديدة.</li>
<li><b>~</b> هيعدّل على الموجود من غير ما يمسحه.</li>
<li><b>-/+</b> أخطر رمز. هيمسح ويعمل من جديد. دوّر في الـ plan على <code># forces replacement</code> علشان تعرف السبب.</li>
<li><b>+/-</b> نفس الكلام بس الجديد الأول.</li>
<li><b>-</b> هيمسح. لو مش متوقعها، اقف.</li>
<li><b>&lt;=</b> هيقرا data source وقت الـ apply.</li>
</ol>
</div>

!!! danger "العادة اللي هتنقذك"
    قبل ما تكتب `yes`، بص على آخر سطر: `Plan: X to add, Y to change, Z to destroy`. لو **Z مش صفر** وإنت مش قاصد تمسح، ارجع اقرا من الأول.

### احفظ الـ plan

لو عملت plan الساعة 2 و apply الساعة 3، ممكن حد غيّر حاجة في النص. الحل:

```bash
terraform plan -out=tfplan        # binary plan file (may contain secrets!)
terraform show tfplan             # human-readable
terraform show -json tfplan       # machine-readable (policy tools)
terraform apply tfplan            # applies with NO approval prompt
```

- بينفذ **اللي راجعته بالظبط**. ولو الـ state اتغير من ساعتها، بيرفض ("saved plan is stale").
- **من غير سؤال yes** — إنت كده موافق.
- الملف ممكن يكون فيه secrets. ماترفعهوش.

| Flag | بيعمل إيه |
|---|---|
| `-out=FILE` | يحفظ الـ plan |
| `-var 'k=v'`, `-var-file=FILE` | قيم الـ variables |
| `-target=ADDR` | resource أو module واحد (واللي معتمد عليهم) — للطوارئ |
| `-replace=ADDR` | يجبره يعمله من جديد (بديل `taint`) |
| `-refresh=false` | من غير ما يقرا الواقع: أسرع بس ممكن يفوته drift |
| `-refresh-only` | يحدّث الـ state بس، من غير ما يلمس الـ infrastructure |
| `-destroy` | plan للمسح |
| `-detailed-exitcode` | `0` مفيش تغيير، `1` error، `2` فيه تغيير (للـ CI) |
| `-parallelism=N` | كام عملية مع بعض (10) |
| `-lock=false`, `-lock-timeout=60s` | التحكم في الـ state lock |
| `-input=false` | يقع بدل ما يسأل |
| `-generate-config-out=FILE` | يكتب HCL للـ `import` blocks — [الدرس 10](10-import-refactor.md) |

(أغلبهم شغالين مع `apply` كمان.)

## 5. `apply` و `destroy`

<span class="exam-tag">Obj 3e</span><span class="exam-tag">Obj 3f</span>

- `terraform apply` لوحده: plan جديد، يوريهولك، يستنى **`yes`** (كلمة كاملة، `y` مش كفاية).
- `terraform apply tfplan`: ينفذ على طول.
- `-auto-approve`: من غير سؤال. للـ automation بس.
- الـ state بيتحدّث **بعد كل resource**. لو وقع في النص، اللي اتعمل اتسجّل: صلّح المشكلة واعمل apply تاني وهيكمّل. **مفيش rollback أوتوماتيك.**

```bash
terraform destroy                       # asks for confirmation
terraform destroy -auto-approve
terraform apply -destroy                # same thing (destroy is an alias)
terraform plan -destroy                 # preview a destroy
terraform destroy -target=aws_instance.web   # only one resource (+ dependents)
```

!!! tip "عايز تمسح حاجة واحدة نهائي؟"
    امسح الـ block من الكود واعمل `apply`. أحسن من `-target`، لأن لو سبت الكود الـ apply الجاي هيرجّعها. ولو عايز Terraform **ينساها بس** من غير ما يمسحها: [`removed` block](10-import-refactor.md#removed).

<div class="mld-quiz" data-answer="2">
<p class="q">الـ apply وقع بعد ما عمل 3 resources من 5. تعمل إيه؟</p>
<button><code>terraform destroy</code> وتبدأ من الأول</button>
<button>تمسح ملف الـ state</button>
<button>تصلّح السبب وتشغّل <code>terraform apply</code> تاني</button>
<p class="why">الـ 3 متسجلين في الـ state، فالـ apply الجاي هيعمل الاتنين الناقصين بس.</p>
</div>

## 6. أوامر الفُرجة

| Command | بيوريك إيه |
|---|---|
| `terraform show` | الـ state كله (أو plan محفوظ). `-json` للـ tools |
| `terraform output [NAME]` | الـ outputs. `-raw` للـ scripts، `-json` |
| `terraform state list` / `state show ADDR` | الـ resources اللي في الـ state |
| `terraform console` | تجرّب expressions |
| `terraform graph` | الـ graph بصيغة DOT |
| `terraform providers` | مين محتاج أنهي provider |
| `terraform version` | الـ versions |

الـ `console` كنز للمذاكرة. افتحه في أي فولدر فاضي:

<div class="mld-term" data-title="terraform console" data-prompt="&gt;">
<pre class="cmd">upper("hello")</pre>
<pre class="out">"HELLO"</pre>
<pre class="cmd">cidrsubnet("10.0.0.0/16", 8, 2)</pre>
<pre class="out">"10.0.2.0/24"</pre>
<pre class="cmd">[for n in ["alice","bob","carol"] : upper(n) if length(n) &gt; 3]</pre>
<pre class="out">[
  "ALICE",
  "CAROL",
]</pre>
</div>

## 7. Debugging {#debugging}

<span class="exam-tag">Obj 7c</span>

| Variable | معناه |
|---|---|
| `TF_LOG` | `TRACE` (الأكتر كلاماً) · `DEBUG` · `INFO` · `WARN` · `ERROR` · `JSON` (TRACE بشكل JSON) · `OFF` |
| `TF_LOG_CORE` | للـ Core بس |
| `TF_LOG_PROVIDER` | للـ providers بس |
| `TF_LOG_PATH` | يكتب في ملف — **لازم** `TF_LOG` معاه وإلا مابيعملش حاجة |

```bash
export TF_LOG=TRACE
export TF_LOG_PATH=./terraform.log
terraform apply
unset TF_LOG TF_LOG_PATH
```

- لو Terraform نفسه عمل **crash**، بيكتب `crash.log`. ابعته مع الـ bug report.
- الـ logs ممكن يكون فيها secrets. راجعها قبل ما تبعتها لحد.

<div class="mld-quiz" data-answer="0">
<p class="q">حطيت <code>TF_LOG_PATH=tf.log</code> بس الملف مااتعملش. ليه؟</p>
<button><code>TF_LOG</code> مش متحدد</button>
<button>لازم path كامل</button>
<button>محتاج <code>terraform init</code></button>
<p class="why"><code>TF_LOG_PATH</code> بيحدد **فين** بس. اللي بيشغّل الـ logging هو <code>TF_LOG</code>.</p>
</div>

## 8. Environment variables تانية

| Variable | بتعمل إيه |
|---|---|
| `TF_VAR_<name>` | قيمة لـ input variable |
| `TF_CLI_ARGS`, `TF_CLI_ARGS_plan` | flags زيادة لكل الأوامر / لأمر معين |
| `TF_INPUT=0` | ماتسألش |
| `TF_DATA_DIR` | مكان تاني بدل `.terraform` |
| `TF_WORKSPACE` | اختيار workspace |
| `TF_PLUGIN_CACHE_DIR` | cache مشترك للـ providers |
| `TF_IN_AUTOMATION` | يقلل الكلام في الـ CI |

## 9. `terraform test` في دقيقة

من **1.6**: ملفات `*.tftest.hcl` فيها `run` و `assert`، و `terraform test` بيشغّلهم (plan أو apply، على providers حقيقية أو mocked).

```hcl
# tests/bucket.tftest.hcl
run "bucket_name_is_prefixed" {
  command = plan
  assert {
    condition     = startswith(aws_s3_bucket.this.bucket, "app-")
    error_message = "Bucket name must start with app-"
  }
}
```

## Exercises

??? question "1. اكتب 3 أوامر لـ CI job بيراجع الكود من غير ما يكلم أي cloud."
    ```bash
    terraform init -backend=false -input=false
    terraform fmt -check -recursive
    terraform validate
    ```

??? question "2. عايز cron job يبعتلك تنبيه لو حد غيّر حاجة من الـ console."
    ```bash
    terraform plan -detailed-exitcode -input=false
    ```
    exit code `2` = فيه فرق → ابعت التنبيه.

??? question "3. اعمل plan محفوظ، غيّر حاجة واعمل apply عادي، وبعدين طبّق الـ plan القديم. هيحصل إيه؟"
    `Error: Saved plan is stale`. الـ state اتحرك بعد ما الـ plan اتعمل، فـ Terraform رفض ينفذ قرار قديم.

## Quick recap

- [x] `init` → `fmt` / `validate` → `plan` → `apply` → `destroy`.
- [x] `init` = backend + modules + providers + lock file.
- [x] `validate` من غير API. و `plan` بيقرا الواقع بس مابيغيّرش.
- [x] `-/+` = replace. اقرا السبب.
- [x] `apply tfplan` من غير prompt. و `apply -destroy` هي `destroy`.
- [x] `TF_LOG` + `TF_LOG_PATH`.

## Resources

- [Core workflow](https://developer.hashicorp.com/terraform/intro/core-workflow) · [CLI commands](https://developer.hashicorp.com/terraform/cli/commands) · [Debugging](https://developer.hashicorp.com/terraform/internals/debugging)

Previous: [03 · Resources](03-resources-data.md) · Next: [05 · Variables & outputs](05-variables-outputs.md)

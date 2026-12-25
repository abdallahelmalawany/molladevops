---
tags:
  - Terraform
  - Terraform Associate
  - Provisioners
---

# Provisioners & `terraform_data`

!!! abstract "الدرس ده في 30 ثانية"
    - provisioner = "بعد ما تعمل الـ resource، شغّل الأمر ده".
    - 3 أنواع: `local-exec` (على جهازك)، `remote-exec` (جوه السيرفر)، `file` (ينسخ).
    - بيشتغل **مرة واحدة وقت الإنشاء**. لو وقع → الـ resource يبقى **tainted**.
    - **آخر حل.** الأحسن `user_data` أو image جاهزة بـ Packer أو Ansible.
    - `terraform_data` هي البديل المدمج لـ `null_resource`.

## 1. ليه آخر حل؟

الـ `plan` مايقدرش يقولك الـ script هيعمل إيه، ومحتاج شبكة و SSH، ولو الـ script اتغير Terraform **مش هيشغّله تاني**. يعني بتخسر أحسن ميزة في Terraform.

| عايز | بدل الـ provisioner |
|---|---|
| تسطّب حاجة على EC2 | `user_data` / cloud-init |
| نفس البرامج على سيرفرات كتير | image جاهزة بـ **Packer** |
| ترفع ملف على S3 | `aws_s3_object` بدل `aws s3 cp` |
| إعدادات معقدة | Ansible من الـ pipeline |

## 2. مين بيشتغل فين؟

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 250" role="img" aria-label="local-exec, remote-exec and file">
<marker id="m081" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="30" y="80" width="190" height="90" rx="3"/><text class="vz-label" x="125" y="121.5" text-anchor="middle">Your machine</text><text class="vz-sub" x="125" y="139.5" text-anchor="middle">runs terraform</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="500" y="80" width="190" height="90" rx="3"/><text class="vz-label" x="595" y="121.5" text-anchor="middle">EC2 instance</text><text class="vz-sub" x="595" y="139.5" text-anchor="middle">just created</text></g>
<g data-only="2"><polyline class="vz-arrow-accent vz-dash" points="90,80 90,35 180,35 180,78" marker-end="url(#m081)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="240" y="40" text-anchor="start">local-exec: runs right here</text></g>
<g data-only="3"><polyline class="vz-arrow-accent vz-dash" points="220,110 497,110" marker-end="url(#m081)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="98" text-anchor="middle">remote-exec over SSH / WinRM</text></g>
<g data-only="4"><polyline class="vz-arrow-accent vz-dash" points="220,145 497,145" marker-end="url(#m081)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="168" text-anchor="middle">file: copies app.conf</text></g>
<g data-only="5"><path d="M676 66L704 94M704 66L676 94" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="225" text-anchor="middle">script failed: resource is TAINTED, next apply rebuilds it</text></g>
</svg>
<ol class="mld-captions">
<li>إنت بتشغّل Terraform من جهازك (أو من الـ CI)، والسيرفر لسه مولود.</li>
<li><b>local-exec</b> بيشتغل على الجهاز اللي عليه Terraform. مابيلمسش السيرفر.</li>
<li><b>remote-exec</b> بيدخل السيرفر بـ SSH أو WinRM. محتاج <code>connection</code> block.</li>
<li><b>file</b> بينسخ ملفات بنفس الـ connection.</li>
<li>الأمر رجّع exit code غير صفر؟ السيرفر بيتعلّم <b>tainted</b>، والـ apply الجاي هيمسحه ويعمله من جديد.</li>
</ol>
</div>

### `local-exec`

```hcl
resource "aws_instance" "web" {
  ami           = data.aws_ami.al2023.id
  instance_type = "t3.micro"

  provisioner "local-exec" {
    command = "echo ${self.private_ip} >> private_ips.txt"
    # optional: working_dir, interpreter = ["bash", "-c"], environment = { KEY = "v" }
  }
}
```

جوه الـ provisioner نادي الـ resource بـ **`self`**. لو كتبت `aws_instance.web.private_ip` جوه نفسه ممكن يعمل cycle error.

### `remote-exec` + `connection`

```hcl
resource "aws_instance" "web" {
  ami                    = data.aws_ami.al2023.id # Amazon Linux 2023
  instance_type          = "t3.micro"
  key_name               = "ec2_key"
  vpc_security_group_ids = [aws_security_group.ssh_http.id]

  connection {
    type        = "ssh"
    user        = "ec2-user"
    private_key = file("~/.ssh/ec2_key.pem")
    host        = self.public_ip
  }

  provisioner "remote-exec" {
    inline = [
      "sudo dnf install -y nginx",
      "sudo systemctl enable --now nginx",
    ]
    # or: script = "./install.sh"   /  scripts = ["a.sh", "b.sh"]
  }
}
```

!!! warning "Amazon Linux 2 ولا 2023؟"
    `amazon-linux-extras` كان في Amazon Linux 2 بس، وده الدعم بتاعه خلص 30 يونيو 2026. على **AL2023** استخدم `dnf`.

### `file`

```hcl
provisioner "file" {
  source      = "conf/app.conf"
  destination = "/tmp/app.conf"
}
```

## 3. إمتى بيشتغلوا؟

| | Creation-time (الافتراضي) | Destroy-time |
|---|---|---|
| تكتبه | عادي | `when = destroy` |
| بيشتغل | **مرة واحدة** بعد الإنشاء، مش مع الـ update | **قبل** المسح |
| لو وقع | الـ resource يبقى **tainted** | error، وبيتعاد الـ apply الجاي — فخليه idempotent |
| يقدر يشاور على | أي حاجة | `self`, `count.index`, `each.key` بس |

```hcl
provisioner "local-exec" {
  when    = destroy
  command = "echo 'Instance ${self.id} is being destroyed' >> audit.log"
}
```

عايز تتجاهل الفشل؟ `on_failure = continue` (الافتراضي `fail`):

```hcl
provisioner "local-exec" {
  command    = "echo ${self.private_ip} >> private_ips.txt"
  on_failure = continue
}
```

شوف الـ taint بيحصل:

<div class="mld-term" data-title="provisioner وقع" data-prompt="$">
<pre class="cmd">terraform apply -auto-approve</pre>
<pre class="out">terraform_data.prov: Creating...
terraform_data.prov (local-exec): Executing: ["/bin/sh" "-c" "echo created &gt;&gt; log.txt; exit 1"]
Error: local-exec provisioner error
Error running command 'echo created &gt;&gt; log.txt; exit 1': exit status 1.</pre>
<pre class="cmd">terraform plan</pre>
<pre class="out">  # terraform_data.prov is tainted, so it must be replaced
-/+ resource "terraform_data" "prov" {
Plan: 1 to add, 0 to change, 1 to destroy.</pre>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">غيّرت الأوامر جوه <code>remote-exec</code> وعملت <code>apply</code>. إيه اللي هيحصل؟</p>
<button>الأوامر الجديدة هتشتغل على السيرفر</button>
<button>ولا حاجة، <code>No changes</code></button>
<button>السيرفر هيتعمل replace</button>
<p class="why">creation-time provisioner بيشتغل وقت الإنشاء بس، ومش متسجل في الـ state. علشان يشتغل تاني: <code>-replace</code> أو <code>terraform_data</code> بـ <code>triggers_replace</code>.</p>
</div>

## 4. `terraform_data` {#terraform_data}

مدمجة من **1.4**، من غير provider. ليها 3 استخدامات:

1. تشيل provisioner مش تبع resource معين.
2. **`triggers_replace`**: لما القيمة دي تتغير، اعمل replace (وشغّل الـ provisioner تاني).
3. `input` → `output`: تخزن قيمة وتستخدمها مع `replace_triggered_by`.

```hcl
resource "terraform_data" "ansible" {
  triggers_replace = [
    aws_instance.web.id,
    filesha256("playbook.yml"), # re-run when the playbook changes
  ]

  provisioner "local-exec" {
    command = "ansible-playbook -i '${aws_instance.web.public_ip},' playbook.yml"
  }
}
```

كده الـ playbook بيتشغّل لما **السيرفر** يتغير أو **الملف نفسه** يتغير (`filesha256`).

!!! warning "Legacy: `null_resource`"
    هتشوفها في أكواد قديمة، من provider اسمه `hashicorp/null` ومعاها `triggers`. لسه شغالة، بس `terraform_data` مش محتاجة تنزيل provider.

    ```hcl
    resource "null_resource" "example" {
      triggers = { instance_id = aws_instance.web.id }
      provisioner "local-exec" { command = "echo changed" }
    }
    ```

## Exercises

??? question "1. خلي command يشتغل كل مرة قيمة var.app_version تتغير."
    ```hcl
    resource "terraform_data" "deploy" {
      triggers_replace = var.app_version
      provisioner "local-exec" {
        command = "./deploy.sh ${var.app_version}"
      }
    }
    ```

??? question "2. الـ remote-exec بيقع بـ timeout على سيرفر لسه مولود. 3 أسباب؟"
    الـ security group قافل 22، أو مفيش public IP (والـ `host` غلط)، أو الـ `user` / الـ key غلط (`ec2-user` على Amazon Linux، `ubuntu` على Ubuntu).

## Quick recap

- [x] `local-exec` عندك · `remote-exec` هناك + `connection` · `file` ينسخ.
- [x] بيشتغل وقت الإنشاء بس. فشل = **tainted**.
- [x] `when = destroy` · `on_failure = continue`.
- [x] `self` جوه الـ provisioner.
- [x] `terraform_data` + `triggers_replace` بدل `null_resource`.

## Resources

- [Provisioners](https://developer.hashicorp.com/terraform/language/provisioners) · [`terraform_data`](https://developer.hashicorp.com/terraform/language/resources/terraform-data)

Previous: [07 · Validation](07-validation-conditions.md) · Next: [09 · State & backends](09-state-backends.md)

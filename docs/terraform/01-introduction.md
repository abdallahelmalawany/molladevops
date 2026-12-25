---
tags:
  - Terraform
  - Terraform Associate
  - IaC
---

# Introduction & Infrastructure as Code

<span class="exam-tag">Obj 1a</span><span class="exam-tag">Obj 1b</span><span class="exam-tag">Obj 1c</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **IaC** = الـ infrastructure بتاعتك مكتوبة في ملفات في Git، مش clicks في الـ console.
    - Terraform **declarative**: إنت بتقول "عايز إيه"، وهو بيحسب "يعمل إيه".
    - بيقارن 3 حاجات: الكود (اللي عايزه)، والـ **state** (اللي فاكره)، والواقع (اللي موجود).
    - الـ **Core** مابيعرفش AWS ولا Azure. الـ **providers** هما اللي بيكلموا الـ APIs.
    - هتشغّل أول project في آخر الدرس **من غير حساب cloud خالص**.

## 1. المشكلة اللي Terraform بيحلها

تخيّل إنك عملت سيرفر من الـ AWS console: 25 click. بعد شهرين المدير قال "اعمل زيه بالظبط للـ staging". فاكر اخترت إيه في الـ click رقم 14؟

الـ **Infrastructure as Code** معناها إنك تكتب الـ networks والـ VMs والـ DNS والـ IAM في ملفات، وتعاملها زي أي كود: version، وreview، وتاريخ.

### المميزات {#benefits-of-iac}

| الميزة | ليه بتفرق معاك |
|---|---|
| **Speed** | environment كاملة (dev / test / prod) في دقايق |
| **Consistency** | نفس الكود = نفس النتيجة. مفيش سيرفر "مختلف شوية" محدش فاكر ليه |
| **Version control** | مين غيّر إيه وإمتى وليه، وتقدر ترجع |
| **Collaboration** | pull request على الـ firewall rule قبل ما تتفتح |
| **Cost** | تمسح الـ test environment بالليل وترجعها الصبح |
| **Security** | scan و policy (Sentinel, OPA, Trivy, Checkov) **قبل** الـ deploy |
| **Documentation** | الكود نفسه بيقول إيه الموجود |

### Declarative ولا imperative؟

زي الفرق بين إنك تقول لسواق التاكسي **"وديني التحرير"** (declarative)، أو تقوله **"يمين، بعدين شمال، بعدين تاني إشارة"** (imperative).

| | Declarative | Imperative |
|---|---|---|
| بتكتب | النتيجة النهائية | الخطوات |
| لو شغّلته مرتين | مفيش تغيير تاني مرة | ممكن يعمل سيرفر تاني! |
| أمثلة | Terraform, CloudFormation, Kubernetes manifests | shell script, SDK calls |

### Provisioning ولا configuration management؟

- **Provisioning** (Terraform, CloudFormation, Pulumi): بيبني الحاجة نفسها — السيرفر والشبكة.
- **Configuration management** (Ansible, Chef, Puppet, Salt): بيظبط اللي **جوه** السيرفر.
- غالباً مع بعض: Terraform يعمل الـ VM، و cloud-init أو Ansible يظبطها.

## 2. Terraform بيفكر إزاي؟

<div class="mld-stepper" data-interval="3800">
<svg viewBox="0 0 720 250" role="img" aria-label="How Terraform decides what to change">
<marker id="m011" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="30" y="90" width="170" height="80" rx="3"/><text class="vz-label" x="115" y="118" text-anchor="middle">Your code</text><text class="vz-sub" x="115" y="136" text-anchor="middle">2 servers</text><text class="vz-sub" x="115" y="154" text-anchor="middle">(desired)</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="275" y="90" width="170" height="80" rx="3"/><text class="vz-label" x="360" y="118" text-anchor="middle">State file</text><text class="vz-sub" x="360" y="136" text-anchor="middle">1 server</text><text class="vz-sub" x="360" y="154" text-anchor="middle">(what I remember)</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="520" y="90" width="170" height="80" rx="3"/><text class="vz-label" x="605" y="118" text-anchor="middle">Real cloud</text><text class="vz-sub" x="605" y="136" text-anchor="middle">1 server</text><text class="vz-sub" x="605" y="154" text-anchor="middle">(actual)</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="200,130 272,130" marker-end="url(#m011)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="520,130 448,130" marker-end="url(#m011)"/></g>
<g data-only="4"><text class="vz-label" x="360" y="50" text-anchor="middle">compare all three</text></g>
<g data-step="5" class="keep"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="215" text-anchor="middle">Plan: 1 to add, 0 to change, 0 to destroy</text></g>
<g data-step="6" class="keep"><polyline class="vz-arrow-accent vz-dash" points="115,170 115,235 605,235 605,173" marker-end="url(#m011)"/></g>
</svg>
<ol class="mld-captions">
<li>إنت كتبت في الكود إنك عايز <b>سيرفرين</b>. دي الـ <b>desired state</b>.</li>
<li>Terraform عنده ملف <b>state</b> فاكر فيه إنه عمل سيرفر واحد قبل كده.</li>
<li>وبيسأل الـ cloud عن <b>الواقع</b>: لسه موجود؟ حد غيّر فيه حاجة؟</li>
<li>بيقارن التلاتة ببعض. الخطوة دي اسمها <code>terraform plan</code>.</li>
<li>النتيجة: ناقص سيرفر واحد. <b>يضيف واحد بس</b>، مش يعمل الاتنين من الأول.</li>
<li><code>terraform apply</code> بينفذ الفرق ده بس، ويسجّله في الـ state.</li>
</ol>
</div>

### ليه Terraform بالذات؟ {#why-terraform}

- **Multi-cloud و hybrid**: لغة واحدة و workflow واحد. ممكن في نفس الكود تعمل سيرفر على AWS و DNS record على Cloudflare بيشاور عليه.
- **Service-agnostic**: مش cloud بس — GitHub و Datadog و Kubernetes و databases.
- **Plan قبل apply**: بتشوف اللي هيحصل قبل ما يحصل.
- **Dependency graph**: بيعرف إن الـ subnet لازم تيجي بعد الـ VPC، وبيعمل المستقل **بالتوازي**.
- **Modules** جاهزة على الـ public Registry.

!!! warning "Multi-cloud مش معناها كود واحد لكل الـ clouds"
    الـ **workflow واللغة** واحدة، لكن `aws_instance` غير `azurerm_linux_virtual_machine`. لو نقلت من AWS لـ Azure هتكتب الـ resources من جديد. سؤال مشهور.

Terraform مكتوب بـ **Go**، و binary واحد، ولغته **HCL** (وبيقبل JSON في ملفات `.tf.json`).

## 3. جواه إيه: Core و Plugins

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 270" role="img" aria-label="Terraform Core talks to plugins, plugins talk to APIs">
<marker id="m012" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="100" width="120" height="70" rx="3"/><text class="vz-label" x="80" y="131.5" text-anchor="middle">Your code</text><text class="vz-sub" x="80" y="149.5" text-anchor="middle">*.tf</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="205" y="80" width="150" height="110" rx="3"/><text class="vz-label" x="280" y="114.5" text-anchor="middle">Terraform Core</text><text class="vz-sub" x="280" y="132.5" text-anchor="middle">reads code + state</text><text class="vz-sub" x="280" y="150.5" text-anchor="middle">builds the graph</text><text class="vz-sub" x="280" y="168.5" text-anchor="middle">makes the plan</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="140,135 202,135" marker-end="url(#m012)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="420" y="40" width="150" height="60" rx="3"/><text class="vz-label" x="495" y="66.5" text-anchor="middle">AWS provider</text><text class="vz-sub" x="495" y="84.5" text-anchor="middle">hashicorp/aws</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="420" y="170" width="150" height="60" rx="3"/><text class="vz-label" x="495" y="196.5" text-anchor="middle">K8s provider</text><text class="vz-sub" x="495" y="214.5" text-anchor="middle">hashicorp/kubernetes</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow-accent vz-dash" points="355,115 417,72" marker-end="url(#m012)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow-accent vz-dash" points="355,155 417,198" marker-end="url(#m012)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="378" y="30" text-anchor="middle">gRPC</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-kernel" x="610" y="40" width="95" height="60" rx="3"/><text class="vz-label" x="657.5" y="75" text-anchor="middle">AWS API</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-kernel" x="610" y="170" width="95" height="60" rx="3"/><text class="vz-label" x="657.5" y="205" text-anchor="middle">K8s API</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="570,70 607,70" marker-end="url(#m012)"/></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="570,200 607,200" marker-end="url(#m012)"/></g>
</svg>
<ol class="mld-captions">
<li>إنت بتكتب ملفات <code>.tf</code>.</li>
<li><b>Terraform Core</b> (الـ binary نفسه) بيقرا الكود والـ state، ويبني الـ graph، ويطلع الـ plan. لكنه <b>مايعرفش</b> يعني إيه EC2.</li>
<li>الـ <b>providers</b> برامج منفصلة بينزلها <code>terraform init</code>. كل واحد متخصص في API.</li>
<li>الـ Core بيكلمهم بـ <b>RPC (gRPC)</b>: "اعملّي resource من النوع ده بالقيم دي".</li>
<li>والـ provider هو اللي بيعمل الـ <b>authentication</b> ويكلم الـ API الحقيقي.</li>
</ol>
</div>

زي المطعم: الـ **Core** هو الجرسون اللي بياخد الطلب ويرتّبه، والـ **providers** هما الطباخين — كل واحد شاطر في مطبخه.

الـ plugins نوعين: **providers**، و **provisioners** المدمجة (`local-exec`, `remote-exec`, `file`) اللي بتشغّل أوامر على resource بعد إنشاؤه — [الدرس 08](08-provisioners.md).

<div class="mld-quiz" data-answer="1">
<p class="q">مين المسؤول عن الـ authentication مع AWS؟</p>
<button>Terraform Core</button>
<button>الـ AWS provider</button>
<button>ملف الـ state</button>
<p class="why">الـ Core مالوش أي علاقة بالـ clouds. الـ provider بيجهّز الـ API client وبيعمل الـ login وبيعرّف الـ resources.</p>
</div>

## 4. الإصدارات والرخصة

| Edition | إيه هي |
|---|---|
| **Terraform CLI** (Community) | الـ binary المجاني على جهازك أو في الـ CI |
| **HCP Terraform** (كان اسمها Terraform Cloud لحد 2024) | SaaS من HashiCorp: remote runs، state، policies، teams. فيها free tier |
| **Terraform Enterprise** | نفس HCP Terraform بس **self-hosted** عندك، وبتدعم air-gapped |

!!! info "الرخصة في 3 سطور"
    - من إصدار **1.6** (الإعلان كان أغسطس 2023) الرخصة بقت **BSL 1.1** مش open source. إنك تدير بيه الـ infrastructure بتاعتك: مجاني. الممنوع إنك تبيع منتج منافس.
    - **OpenTofu** هو الـ fork الـ open source (MPL 2.0) تحت Linux Foundation، ومتوافق لحد كبير.
    - **IBM** اشترت HashiCorp، والصفقة تمت في فبراير 2025.

## 5. التسطيب

=== "macOS"

    ```bash
    brew tap hashicorp/tap
    brew install hashicorp/tap/terraform
    ```

=== "Ubuntu / Debian"

    ```bash
    wget -O- https://apt.releases.hashicorp.com/gpg | \
      sudo gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg
    echo "deb [signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] \
      https://apt.releases.hashicorp.com $(lsb_release -cs) main" | \
      sudo tee /etc/apt/sources.list.d/hashicorp.list
    sudo apt update && sudo apt install terraform
    ```

=== "RHEL / Amazon Linux"

    ```bash
    sudo yum install -y yum-utils
    sudo yum-config-manager --add-repo https://rpm.releases.hashicorp.com/RHEL/hashicorp.repo   # AL2023: .../AmazonLinux/hashicorp.repo
    sudo yum -y install terraform
    ```

=== "Windows"

    ```powershell
    choco install terraform      # or: winget install Hashicorp.Terraform
    # or download the zip, extract terraform.exe and add its folder to PATH
    ```

```bash
terraform -version
terraform -install-autocomplete
```

- أكتر من version على نفس الجهاز؟ استخدم **tfenv** أو **tfswitch**.
- VS Code + الـ extension الرسمية **HashiCorp Terraform**: completion و validation و format on save.

## 6. أول project، من غير cloud {#first-project}

`terraform_data` resource **مدمج جوه Terraform**: ليه lifecycle كامل (create / update / destroy) بس مابيعملش حاجة حقيقية. ممتاز للتجربة، وهنستخدمه طول الكورس.

```hcl
# main.tf
variable "size" {
  type    = string
  default = "small"
}

resource "terraform_data" "server" {
  input = "web-${var.size}"
}

output "server_name" {
  value = terraform_data.server.output
}
```

<div class="mld-term" data-title="أول init و apply" data-prompt="$">
<pre class="cmd">terraform init</pre>
<pre class="out">Initializing the backend...
Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform
Terraform has been successfully initialized!</pre>
<pre class="cmd">terraform apply</pre>
<pre class="out">  # terraform_data.server will be created
  + resource "terraform_data" "server" {
      + id     = (known after apply)
      + input  = "web-small"
      + output = (known after apply)
    }
Plan: 1 to add, 0 to change, 0 to destroy.
  Enter a value: yes
terraform_data.server: Creation complete after 0s [id=e35cb12c-31d6-...]
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
server_name = "web-small"</pre>
<pre class="cmd">terraform apply</pre>
<pre class="note">شغّله تاني، من غير ما تغيّر حاجة</pre>
<pre class="out">No changes. Your infrastructure matches the configuration.</pre>
<pre class="cmd">terraform plan -var size=large</pre>
<pre class="note">غيّر المقاس</pre>
<pre class="out">  ~ resource "terraform_data" "server" {
      ~ input  = "web-small" -&gt; "web-large"
Plan: 0 to add, 1 to change, 0 to destroy.</pre>
</div>

الـ apply التاني قال **No changes**. ده معنى الـ declarative، والكلمة الرسمية: **idempotent**.

## Exercises

??? question "1. زميلك عنده bash script بيعمل 3 سيرفرات بالـ AWS CLI. شغّله مرتين. حصل إيه؟ ولو كان Terraform؟"
    الـ script imperative: هيعمل **6** سيرفرات. Terraform هيشوف في الـ state إن الـ 3 موجودين ويقول `No changes`.

??? question "2. شغّل الـ project اللي فوق، وبعدين امسح الـ resource والـ output من الكود واعمل plan. متوقع إيه؟"
    `Plan: 0 to add, 0 to change, 1 to destroy`. مسحت الحاجة من الكود = "مش عايزها" → Terraform هيمسحها. **مسح الكود = مسح الـ resource الحقيقي.**

??? question "3. شركة شبكتها معزولة تماماً عن الإنترنت (air-gapped) وعايزة UI و policies. تختار أنهي edition؟"
    **Terraform Enterprise**: نفس الـ HCP Terraform بس self-hosted وبتدعم الـ air-gapped installs.

## Quick recap

- [x] IaC = infrastructure في ملفات versioned: سرعة، consistency، review، security scanning.
- [x] Terraform declarative، لغته HCL، ومش مربوط بـ cloud معين.
- [x] بيقارن الكود بالـ state بالواقع، وبينفذ **الفرق** بس.
- [x] Core (الـ binary) ← RPC ← Providers ← APIs.
- [x] CLI · HCP Terraform (SaaS) · Terraform Enterprise (self-hosted).

## Resources

- [What is Infrastructure as Code with Terraform?](https://developer.hashicorp.com/terraform/tutorials/aws-get-started/infrastructure-as-code) — HashiCorp
- [Install Terraform](https://developer.hashicorp.com/terraform/install)

Next: [02 · Providers](02-providers.md)

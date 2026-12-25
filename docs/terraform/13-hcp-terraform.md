---
tags:
  - Terraform
  - Terraform Associate
  - HCP Terraform
---

# HCP Terraform & Terraform Enterprise

<span class="exam-tag">Obj 8a–8d</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **HCP Terraform** = Terraform Cloud بعد ما اسمها اتغير (2024). SaaS بيشغّل الـ plan والـ apply ويخزن الـ state.
    - **Terraform Enterprise** = نفس الحاجة عندك جوه الشركة.
    - الترتيب: **Organization ← Projects ← Workspaces**.
    - 3 طرق للتشغيل: **VCS-driven**، **CLI-driven**، **API-driven**.
    - الـ policies (Sentinel / OPA) بتشتغل **بعد الـ plan وقبل الـ apply**.

## 1. بيحل إيه؟

لوحدك على اللابتوب كله تمام. لما تبقوا 10: مين معاه الـ credentials؟ الـ state فين؟ مين وافق على الـ apply ده؟ HCP Terraform بيجاوب على التلاتة:

- **Remote runs** في بيئة موحدة، و **remote state** مشفّر وبـ versions و locking.
- **Variables** لكل workspace، أو مشتركة بـ **variable sets**.
- **Teams و permissions و SSO**.
- **VCS integration**: plan على كل PR.
- **Private registry** و **policies** و **run tasks** و **cost estimation** و **drift detection**.

| | HCP Terraform | Terraform Enterprise |
|---|---|---|
| فين | SaaS عند HashiCorp | **self-hosted** عندك |
| الخطط | Free, Essentials, Standard, Premium | رخصة تجارية |
| مميز بـ | الـ Free لحد 500 managed resource | private instance، **air-gapped**، audit logging، SAML SSO |

(الأسعار والحدود بتتغير: [الصفحة الرسمية](https://developer.hashicorp.com/terraform/cloud-docs/overview). الأرقام هنا من ديسمبر 2026.)

**Air-gapped** = شبكة معزولة تماماً عن الإنترنت (بنوك، جيش، مصانع). بتستخدم Terraform Enterprise، أو CLI مع provider **mirror** (`terraform providers mirror`).

## 2. التنظيم

<span class="exam-tag">Obj 8c</span>

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 280" role="img" aria-label="Organization, projects and workspaces">
<marker id="m131" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="270" y="15" width="180" height="46" rx="3"/><text class="vz-label" x="360" y="43" text-anchor="middle">Organization</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="110" y="105" width="180" height="46" rx="3"/><text class="vz-label" x="200" y="133" text-anchor="middle">Project: networking</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="430" y="105" width="180" height="46" rx="3"/><text class="vz-label" x="520" y="133" text-anchor="middle">Project: payments</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="320,61 220,102" marker-end="url(#m131)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="400,61 500,102" marker-end="url(#m131)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="30" y="200" width="140" height="60" rx="3"/><text class="vz-label" x="100" y="226.5" text-anchor="middle">net-dev</text><text class="vz-sub" x="100" y="244.5" text-anchor="middle">own state</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="195" y="200" width="140" height="60" rx="3"/><text class="vz-label" x="265" y="226.5" text-anchor="middle">net-prod</text><text class="vz-sub" x="265" y="244.5" text-anchor="middle">own state</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="385" y="200" width="140" height="60" rx="3"/><text class="vz-label" x="455" y="226.5" text-anchor="middle">api-dev</text><text class="vz-sub" x="455" y="244.5" text-anchor="middle">own state</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="550" y="200" width="140" height="60" rx="3"/><text class="vz-label" x="620" y="226.5" text-anchor="middle">api-prod</text><text class="vz-sub" x="620" y="244.5" text-anchor="middle">own state</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="180,151 105,197" marker-end="url(#m131)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="220,151 260,197" marker-end="url(#m131)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="500,151 460,197" marker-end="url(#m131)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="540,151 615,197" marker-end="url(#m131)"/></g>
</svg>
<ol class="mld-captions">
<li><b>Organization</b>: الشركة. الـ teams والـ billing والـ SSO والـ policies والـ registry.</li>
<li><b>Project</b>: مجموعة workspaces ليهم نفس الفريق. تدي صلاحية على الـ project كله مرة واحدة.</li>
<li><b>Workspace</b>: وحدة الشغل. واحد لكل configuration في كل environment.</li>
</ol>
</div>

كل **workspace** ليه: state وتاريخه، ومصدر الكود (repo أو CLI)، و variables، وتاريخ الـ runs، وإعدادات (Terraform version، auto-apply، execution mode)، وصلاحيات.

**Variable sets**: مجموعة variables (زي الـ cloud credentials) تطبقها على workspaces أو projects كتير.

!!! note "سؤال مضمون: الفرق عن CLI workspace"
    **CLI workspace** = state تاني لنفس الفولدر. **HCP workspace** = زي فولدر مستقل: كود و variables و credentials و state وصلاحيات لوحده.

## 3. بيشتغل إزاي؟

<span class="exam-tag">Obj 8a</span>

| Workflow | مين بيبدأ الـ run | لمين |
|---|---|---|
| **VCS-driven** | PR → speculative plan. merge → plan + apply | GitOps، الأغلبية |
| **CLI-driven** | `terraform plan` من جهازك، بس **بيشتغل عندهم** والـ output بيجيلك | اللي بيحب الـ CLI |
| **API-driven** | API call | tooling خاص بيك |

<div class="mld-stepper" data-interval="2800">
<svg viewBox="0 0 720 200" role="img" aria-label="Stages of a run">
<marker id="m132" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="15" y="70" width="105" height="56" rx="3"/><text class="vz-label" x="67.5" y="103" text-anchor="middle">Plan</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="145" y="70" width="125" height="56" rx="3"/><text class="vz-label" x="207.5" y="94.5" text-anchor="middle">Cost</text><text class="vz-sub" x="207.5" y="112.5" text-anchor="middle">estimation</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="120,98 142,98" marker-end="url(#m132)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="295" y="70" width="135" height="56" rx="3"/><text class="vz-label" x="362.5" y="94.5" text-anchor="middle">Policy check</text><text class="vz-sub" x="362.5" y="112.5" text-anchor="middle">Sentinel / OPA</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="270,98 292,98" marker-end="url(#m132)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-shell" x="455" y="70" width="110" height="56" rx="3"/><text class="vz-label" x="510" y="94.5" text-anchor="middle">Confirm</text><text class="vz-sub" x="510" y="112.5" text-anchor="middle">or auto-apply</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="430,98 452,98" marker-end="url(#m132)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="590" y="70" width="110" height="56" rx="3"/><text class="vz-label" x="645" y="103" text-anchor="middle">Apply</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="565,98 587,98" marker-end="url(#m132)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="362" y="165" text-anchor="middle">bad change stops here, nothing was built yet</text></g>
</svg>
<ol class="mld-captions">
<li>الـ <b>plan</b> بيتعمل على workers عندهم.</li>
<li><b>Cost estimation</b>: التغيير ده هيكلف كام في الشهر.</li>
<li><b>Policy check</b>: مسموح ولا لأ؟ قبل ما أي حاجة تتعمل.</li>
<li>حد يوافق، أو <b>auto-apply</b>.</li>
<li><b>Apply</b>، والـ state يتحدّث عندهم.</li>
</ol>
</div>

**Execution mode** — الـ run بيشتغل فين:

- **Remote** (الافتراضي): عند HashiCorp.
- **Local**: على جهازك، وهم بيخزنوا الـ state بس.
- **Agent**: على agent جوه شبكتك، علشان يوصل لحاجات private.

<div class="mld-quiz" data-answer="1">
<p class="q">عندك vSphere جوه شبكة الشركة ومش مفتوحة للإنترنت، وعايز remote runs. تستخدم؟</p>
<button>Remote mode</button>
<button>Agent mode</button>
<button>Terraform Enterprise إجباري</button>
<p class="why">الـ agent بيقعد جوه شبكتك وبيسحب الشغل من HCP Terraform، فمش محتاج تفتح حاجة لبره.</p>
</div>

## 4. الربط من الـ CLI: `cloud` block

<span class="exam-tag">Obj 8d</span>

```bash
terraform login        # opens browser, stores API token in ~/.terraform.d/credentials.tfrc.json
```

```hcl
terraform {
  cloud {
    organization = "my-org"
    # hostname = "app.terraform.io"     # default; set for Terraform Enterprise

    workspaces {
      name = "api-prod" # a single workspace
      # tags = ["app:api"]             # OR: all workspaces with these tags
      # project = "payments"
    }
  }
}
```

```bash
terraform init         # connects (and can migrate local state to HCP Terraform)
terraform plan         # runs remotely, output streams locally
terraform apply
```

!!! warning "أشهر مشكلة أول مرة"
    الـ remote runs بتستخدم الـ variables والـ credentials **اللي في الـ workspace**، مش اللي على جهازك. الـ `AWS_PROFILE` بتاعك مالوش أي تأثير هناك.

تقدر تحدد بـ environment variables: `TF_CLOUD_ORGANIZATION`, `TF_CLOUD_PROJECT`, `TF_WORKSPACE`, `TF_CLOUD_HOSTNAME`.

**Legacy:** قبل 1.1 كان `backend "remote"`. لسه شغال، بس `cloud` هو الموصى بيه.

تقرا outputs من workspace تاني:

```hcl
data "tfe_outputs" "network" {
  organization = "my-org"
  workspace    = "net-prod"
}

# data.tfe_outputs.network.values.vpc_id   (values are sensitive by default)
```

## 5. التعاون والحوكمة

<span class="exam-tag">Obj 8b</span>

| Feature | يعني |
|---|---|
| Teams & permissions | read / plan / write / admin على org أو project أو workspace |
| Private registry | modules و providers داخلية |
| **Run triggers** | run في network يشغّل run في app |
| Notifications | Slack, Teams, email, webhook |
| **Health assessments** | drift detection + إعادة تشغيل الـ `check` blocks |
| Explorer | جرد لكل الـ resources والـ modules والـ versions |
| **Run tasks** | خدمات بره (Snyk, Wiz, Infracost) في pre-plan أو post-plan أو pre-apply أو post-apply |
| Dynamic credentials | OIDC بدل keys ثابتة |
| Stacks | configurations كتير تتنشر كوحدة واحدة |

### Policies: Sentinel و OPA {#policies}

- **Sentinel**: لغة HashiCorp (موجودة كمان في Vault و Consul و Nomad enterprise).
- **OPA**: open source بلغة **Rego**.
- بتتجمع في **policy sets** وتتطبق على workspaces أو projects.

| Sentinel level | لو الـ policy وقعت |
|---|---|
| **Advisory** | warning ويكمّل |
| **Soft mandatory** | يقف، بس حد معاه صلاحية يقدر يعمل **override** |
| **Hard mandatory** | يقف. **مفيش override**. تشيل الـ policy نفسها أو تصلّح |

(OPA عندها advisory و mandatory بس.)

مثال: EC2 أنواع صغيرة بس:

```text
import "tfplan/v2" as tfplan

allowed_types = ["t3.micro", "t3.small"]

ec2 = filter tfplan.resource_changes as _, rc {
  rc.type is "aws_instance" and
  (rc.change.actions contains "create" or rc.change.actions contains "update")
}

main = rule {
  all ec2 as _, i { i.change.after.instance_type in allowed_types }
}
```

<div class="mld-quiz" data-answer="1">
<p class="q">policy لازم تتنفذ، بس الـ security lead يقدر يستثني حالة طارئة. أنهي level؟</p>
<button>Advisory</button>
<button>Soft mandatory</button>
<button>Hard mandatory</button>
<p class="why">soft = إجباري مع إمكانية override لحد عنده صلاحية.</p>
</div>

**VCS المدعومة:** GitHub.com و GitHub Enterprise، GitLab.com و GitLab CE/EE، Bitbucket Cloud و Data Center، Azure DevOps Services و Server.

## Exercises

??? question "1. عندك app و network، وكل واحد dev و prod. ارسم الـ projects والـ workspaces."
    Project لكل فريق: `networking` فيه `net-dev` و `net-prod`، و `app` فيه `app-dev` و `app-prod`. Run trigger من `net-*` لـ `app-*`، و variable set للـ dev credentials وتاني للـ prod.

??? question "2. شغّلت `terraform plan` مع cloud block وطلع \"No valid credential sources found\"، مع إن `aws s3 ls` شغال عندك."
    الـ run شغال remote. حط الـ credentials كـ environment variables في الـ workspace (sensitive)، أو الأحسن dynamic provider credentials.

## Quick recap

- [x] HCP Terraform = SaaS. Terraform Enterprise = self-hosted + air-gapped.
- [x] Organization ← Project ← Workspace. Variable sets للمشترك.
- [x] VCS / CLI / API-driven. و remote / local / agent.
- [x] `terraform login` + `cloud {}`.
- [x] Policies بين plan و apply: advisory / soft / hard mandatory.

## Resources

- [HCP Terraform docs](https://developer.hashicorp.com/terraform/cloud-docs) · [`cloud` block](https://developer.hashicorp.com/terraform/cli/cloud/settings) · [Policy enforcement](https://developer.hashicorp.com/terraform/cloud-docs/policy-enforcement)

Previous: [12 · Secrets](12-secrets-security.md) · Next: [14 · Best practices](14-best-practices.md)

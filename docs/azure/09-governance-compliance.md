---
tags:
  - Azure
  - AZ-900
  - Cloud
---

# Governance & Compliance

<span class="exam-tag">AZ-900 · Management & governance · 30–35%</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **RBAC** = **مين** يقدر يعمل إيه. **Policy** = الـ **resources** نفسها شكلها إيه.
    - **Lock** بيمنع المسح حتى على الـ Owner.
    - **Tags** للتكلفة والتنظيم، و**مابتتورّثش**.
    - **Purview** = داتا وcompliance. **Service Trust Portal** = تقارير الـ audit.
    - Blueprints بتتقفل **31 يناير 2027**.

## 1. RBAC {#rbac}

3 أسئلة: **مين** (principal) + **يعمل إيه** (role) + **فين** (scope) = role assignment.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 250" role="img" aria-label="Azure RBAC assignment">
<marker id="m091" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="90" width="160" height="60" rx="3"/><text class="vz-label" x="100" y="116.5" text-anchor="middle">Who</text><text class="vz-sub" x="100" y="134.5" text-anchor="middle">group: helpdesk</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="270" y="20" width="200" height="60" rx="3"/><text class="vz-label" x="370" y="46.5" text-anchor="middle">What</text><text class="vz-sub" x="370" y="64.5" text-anchor="middle">VM Contributor</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="270" y="160" width="200" height="60" rx="3"/><text class="vz-label" x="370" y="186.5" text-anchor="middle">Where</text><text class="vz-sub" x="370" y="204.5" text-anchor="middle">rg-prod-vms</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="550" y="90" width="150" height="60" rx="3"/><text class="vz-label" x="625" y="125" text-anchor="middle">Assignment</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="180,110 547,113" marker-end="url(#m091)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="470,50 580,87" marker-end="url(#m091)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="470,190 580,153" marker-end="url(#m091)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="625" y="185" text-anchor="middle">VMs in this RG only</text></g>
</svg>
<ol class="mld-captions">
<li><b>مين</b>: user أو group أو service principal أو managed identity.</li>
<li><b>إيه</b>: role جاهز أو custom.</li>
<li><b>فين</b>: management group أو subscription أو RG أو resource. وبيتورّث لتحت.</li>
<li>النتيجة: الـ helpdesk يديروا الـ VMs في الـ group ده <b>بس</b>.</li>
</ol>
</div>

| Role | |
|---|---|
| **Owner** | كل حاجة، وكمان يدي صلاحيات |
| **Contributor** | كل حاجة **إلا** إنه يدي صلاحيات |
| **Reader** | يتفرج |
| **User Access Administrator** | يدي صلاحيات بس |

- **Allow model**: صلاحياتك = مجموع كل اللي اتدالك. Reader على الـ subscription + Contributor على RG = Contributor على الـ RG.
- **Azure RBAC** للـ resources. **Entra roles** (Global Administrator…) للـ directory. حاجتين مختلفين.

```bash
az role assignment create --assignee helpdesk@contoso.com \
  --role "Virtual Machine Contributor" \
  --scope /subscriptions/<sub-id>/resourceGroups/rg-prod-vms
az role assignment list --resource-group rg-prod-vms -o table
```

<div class="mld-quiz" data-answer="1">
<p class="q">موظف محتاج ينشئ resources بس مايقدرش يدي صلاحيات لحد. الـ role؟</p>
<button>Owner</button>
<button>Contributor</button>
<button>User Access Administrator</button>
<p class="why">ده الفرق الوحيد بين Owner و Contributor. سؤال مضمون.</p>
</div>

## 2. Azure Policy

| | Azure RBAC | Azure Policy |
|---|---|---|
| Controls | **User actions** (who can do what) | **Resource properties** (what resources may look like) |
| Default | Deny unless granted | Allow unless a policy denies |

| Effect | |
|---|---|
| `Deny` | يمنع |
| `Audit` | يسمح ويعلّم |
| `Modify` / `Append` | يعدّل (يزوّد tag) |
| `DeployIfNotExists` | يعمل الناقص (diagnostic settings) |
| `Disabled` | مقفولة |

- **Definition** (قاعدة) ← **Initiative** (مجموعة قواعد) ← **Assignment** (على scope).
- بتقيّم **الجديد والقديم**. القديم المخالف محتاج **remediation task**، مش بيتمسح.

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 220" role="img" aria-label="Policy evaluates every request">
<marker id="m092" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="70" width="170" height="70" rx="3"/><text class="vz-label" x="105" y="101.5" text-anchor="middle">Contributor</text><text class="vz-sub" x="105" y="119.5" text-anchor="middle">create VM in eastus</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="270" y="70" width="180" height="70" rx="3"/><text class="vz-label" x="360" y="101.5" text-anchor="middle">RBAC</text><text class="vz-sub" x="360" y="119.5" text-anchor="middle">allowed: yes</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="190,105 267,105" marker-end="url(#m092)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="530" y="70" width="170" height="70" rx="3"/><text class="vz-label" x="615" y="101.5" text-anchor="middle">Policy</text><text class="vz-sub" x="615" y="119.5" text-anchor="middle">only westeurope</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="450,105 527,105" marker-end="url(#m092)"/></g>
<g data-only="4"><path d="M476 91L504 119M504 91L476 119" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="185" text-anchor="middle">RequestDisallowedByPolicy</text></g>
</svg>
<ol class="mld-captions">
<li>عنده صلاحية؟</li>
<li>الـ RBAC بيقول أيوه.</li>
<li>الـ Policy بتقول المكان ده ممنوع.</li>
<li>اترفض. <b>حتى لو Owner</b>.</li>
</ol>
</div>

## 3. Locks {#locks}

| Lock | |
|---|---|
| **CanNotDelete** | عدّل براحتك، بس ماتمسحش |
| **ReadOnly** | ولا تعديل ولا مسح |

- على subscription أو RG أو resource، وبتتورّث.
- بتمشي على **الـ Owner** كمان. لازم يشيلها **الأول**.
- `ReadOnly` ليها مفاجآت: ممكن تمنعك تشوف storage keys أو تعمل scale.

```bash
az lock create -n no-delete -g rg-payments --lock-type CanNotDelete
az lock list -g rg-payments -o table
```

<div class="mld-quiz" data-answer="1">
<p class="q">إنت Owner والـ RG عليه CanNotDelete. مسحته. إيه اللي هيحصل؟</p>
<button>اتمسح، أنا Owner</button>
<button>اترفض لحد ما تشيل الـ lock</button>
<button>الـ resources اتمسحت والـ RG فضل</button>
<p class="why">الـ lock مش صلاحية، ده فرملة ضد الغلط.</p>
</div>

## 4. Tags

```bash
az group update -n rg-payments --tags Env=Prod CostCenter=1234 Owner=abdallah
az resource list --tag Env=Prod -o table
```

لحد **50** tag للـ resource. **مابتنزلش** من الـ RG للي جواه، إلا بـ Policy اسمها *Inherit a tag from the resource group*.

| بينزل لتحت | مابينزلش |
|---|---|
| RBAC · Policy · Locks | **Tags** |

## 5. Blueprints ← Deployment Stacks

!!! warning "Azure Blueprints بتتقفل 31 يناير 2027"
    كانت بتجمع RBAC و policies و templates في حزمة. البديل: **Template Specs** + **Deployment Stacks**، أو Bicep / Terraform من Git + Policy.

## 6. Compliance

| | لإيه |
|---|---|
| **Microsoft Purview** | تكتشف وتصنّف الداتا، DLP، eDiscovery، Compliance Manager |
| **Service Trust Portal** | تنزّل **تقارير الـ audit** (SOC, ISO, PCI) |
| **Trust Center** | Microsoft بتتعامل مع الأمان والخصوصية إزاي |
| **Privacy Statement** | بتجمع بيانات شخصية إيه وليه |
| **Product Terms** | شروط الرخص (كان Online Services Terms) |
| **DPA** | التزاماتها في معالجة داتا العملاء (GDPR) |

- **Cloud Adoption Framework**: إزاي **المؤسسة** تنتقل: Strategy ← Plan ← Ready ← Adopt ← Govern ← Secure ← Manage.
- **Well-Architected Framework**: إزاي **الـ workload** يتصمم: Reliability · Security · Cost · Operational Excellence · Performance.

## Exercises

??? question "1. كل resource لازم يكون عليه tag اسمه CostCenter."
    Policy: *Require a tag on resources* بـ `Deny`، على الـ management group.

??? question "2. الـ auditor عايز شهادة ISO 27001 بتاعة Azure."
    **Service Trust Portal**.

## Quick recap

- [x] RBAC: مين + role + scope. Owner بس اللي بيدي صلاحيات (أو User Access Admin).
- [x] Policy: شكل الـ resources. Deny / Audit / Modify / DeployIfNotExists.
- [x] Lock بيوقف الـ Owner.
- [x] Tags مابتتورّثش.
- [x] Purview · Service Trust Portal · CAF · WAF.

## Resources

- [Azure RBAC](https://learn.microsoft.com/azure/role-based-access-control/overview) · [Azure Policy](https://learn.microsoft.com/azure/governance/policy/overview) · [Locks](https://learn.microsoft.com/azure/azure-resource-manager/management/lock-resources) · [Service Trust Portal](https://servicetrust.microsoft.com/)

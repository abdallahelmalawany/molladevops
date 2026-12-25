---
tags:
  - Azure
  - AZ-900
  - Cloud
---

# Azure Architecture

<span class="exam-tag">AZ-900 · Architecture & services · 35–40%</span>

!!! abstract "الدرس ده في 30 ثانية"
    - المكان: **Datacenter** ← **Availability zone** ← **Region** ← **Geography**.
    - التنظيم: **Management group** ← **Subscription** ← **Resource group** ← **Resource**.
    - الـ RBAC والـ policies والـ locks **بينزلوا لتحت**. الـ tags **لأ**.
    - مسحت resource group = مسحت **كل اللي جواه**.
    - كل حاجة بتعدّي على **ARM**.

## 1. المكان

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 300" role="img" aria-label="Regions, zones and pairs">
<marker id="m021" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect x="15" y="20" width="430" height="250" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="25" y="38">Region: West Europe</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="40" y="60" width="115" height="80" rx="3"/><text class="vz-label" x="97.5" y="88" text-anchor="middle">Zone 1</text><text class="vz-sub" x="97.5" y="106" text-anchor="middle">own power,</text><text class="vz-sub" x="97.5" y="124" text-anchor="middle">cooling, network</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="170" y="60" width="115" height="80" rx="3"/><text class="vz-label" x="227.5" y="105" text-anchor="middle">Zone 2</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="300" y="60" width="115" height="80" rx="3"/><text class="vz-label" x="357.5" y="105" text-anchor="middle">Zone 3</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="40" y="180" width="115" height="50" rx="3"/><text class="vz-label" x="97.5" y="210" text-anchor="middle">VM 1</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="170" y="180" width="115" height="50" rx="3"/><text class="vz-label" x="227.5" y="210" text-anchor="middle">VM 2</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="97,180 97,143" marker-end="url(#m021)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="227,180 227,143" marker-end="url(#m021)"/></g>
<g data-only="4"><path d="M83 86L111 114M111 86L83 114" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="230" y="258" text-anchor="middle">zone 1 is down, the app is not</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-kernel" x="530" y="60" width="170" height="80" rx="3"/><text class="vz-label" x="615" y="88" text-anchor="middle">North Europe</text><text class="vz-sub" x="615" y="106" text-anchor="middle">the region pair</text><text class="vz-sub" x="615" y="124" text-anchor="middle">300+ miles away</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow-accent vz-dash" points="445,100 527,100" marker-end="url(#m021)"/></g>
</svg>
<ol class="mld-captions">
<li><b>Zone</b> = datacenter أو أكتر بكهربا وتبريد وشبكة <b>مستقلة</b>.</li>
<li>الـ region اللي فيها zones بيبقى فيها <b>3 على الأقل</b>.</li>
<li>حط VM في كل zone.</li>
<li>مبنى ولع؟ التاني شغال.</li>
<li>الـ region كلها وقعت؟ فيه <b>region pair</b> بعيدة في نفس الـ geography.</li>
</ol>
</div>

- إنت بتختار **region** مش datacenter. على أساس: latency، data residency، السعر، والخدمات المتاحة.
- Azure عندها **60+ region**.
- خدمات **global** مش مربوطة بـ region: Entra ID, Front Door, Traffic Manager, Azure DNS.

**الخدمات والـ zones:** *zonal* (متثبتة في zone: VM، disk) · *zone-redundant* (متوزّعة لوحدها: ZRS، Standard LB) · *non-regional* (global).

**Region pairs:** التحديثات بتنزل على واحدة الأول · أولوية في الإصلاح · GRS بينسخ عليها · نفس الـ geography (إلا Brazil South). **الـ regions الجديدة ممكن مالهاش pair** ومعتمدة على الـ zones.

| Sovereign | |
|---|---|
| **Azure Government** (US) | معزولة، للحكومة الأمريكية وشركائها |
| **21Vianet** (China) | بتشغّلها 21Vianet مش Microsoft، والداتا جوه الصين |

<div class="mld-quiz" data-answer="1">
<p class="q">عايز الـ app يستحمل وقوع datacenter كامل، بأقل تكلفة وتعقيد. تعمل إيه؟</p>
<button>2 regions</button>
<button>VMs على أكتر من availability zone</button>
<button>availability set</button>
<p class="why">الـ availability set بيحمي من عطل rack جوه نفس الـ datacenter. الـ regions للكوارث الكبيرة.</p>
</div>

## 2. التنظيم

زي شركة: الـ **management group** = القطاع، والـ **subscription** = القسم وميزانيته، والـ **resource group** = فولدر المشروع.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 320" role="img" aria-label="Management hierarchy and inheritance">
<marker id="m022" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="270" y="15" width="180" height="44" rx="3"/><text class="vz-label" x="360" y="42" text-anchor="middle">Root management group</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="120" y="90" width="160" height="44" rx="3"/><text class="vz-label" x="200" y="117" text-anchor="middle">MG: Production</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="440" y="90" width="160" height="44" rx="3"/><text class="vz-label" x="520" y="117" text-anchor="middle">MG: Non-prod</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="330,59 215,87" marker-end="url(#m022)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="390,59 505,87" marker-end="url(#m022)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="120" y="165" width="160" height="44" rx="3"/><text class="vz-label" x="200" y="192" text-anchor="middle">Sub: Payments</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="440" y="165" width="160" height="44" rx="3"/><text class="vz-label" x="520" y="192" text-anchor="middle">Sub: Dev</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="200,134 200,162" marker-end="url(#m022)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="520,134 520,162" marker-end="url(#m022)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="120" y="240" width="160" height="44" rx="3"/><text class="vz-label" x="200" y="267" text-anchor="middle">rg-payments-prod</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="440" y="240" width="160" height="44" rx="3"/><text class="vz-label" x="520" y="267" text-anchor="middle">rg-web-dev</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="200,209 200,237" marker-end="url(#m022)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="520,209 520,237" marker-end="url(#m022)"/></g>
<g data-only="5"><polyline class="vz-arrow-accent vz-dash" points="85,110 60,110 60,262 117,262" marker-end="url(#m022)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="312" text-anchor="middle">policy on Production: reaches everything below it</text></g>
</svg>
<ol class="mld-captions">
<li>كل tenant ليه <b>root</b> واحد.</li>
<li><b>Management groups</b>: تجمّع subscriptions علشان تحط policy مرة واحدة.</li>
<li><b>Subscription</b>: فاتورة وحدود وصلاحيات.</li>
<li><b>Resource group</b>: حاجات بتعيش وتموت مع بعض.</li>
<li>اللي تحطه فوق <b>بينزل</b> لكل اللي تحته.</li>
</ol>
</div>

| المستوى | احفظ |
|---|---|
| **Tenant** | نسخة Entra ID بتاعة المؤسسة: users و groups و apps |
| **Management group** | لحد **6 مستويات** (من غير الـ root والـ subscription)، ولحد 10,000 |
| **Subscription** | حدود **الفاتورة** و**الصلاحيات**، ومربوطة بـ tenant واحد |
| **Resource group** | **مفيش nesting**. كل resource في **واحد بس**. ممكن يجمع regions مختلفة |
| **Resource** | VM, storage account, VNet… |

ليه أكتر من subscription؟ prod و dev، أقسام، فواتير منفصلة، أو وصلت للـ quota.

الـ ID: `/subscriptions/<sub>/resourceGroups/<rg>/providers/<namespace>/<type>/<name>`

!!! danger "az group delete"
    بيمسح **كل** اللي جوه الـ group. حط lock على الـ production — [الدرس 09](09-governance-compliance.md#locks).

<div class="mld-quiz" data-answer="0">
<p class="q">VM في <code>rg-a</code> (West Europe). ينفع تحط في نفس الـ RG storage account في East US؟</p>
<button>أيوه</button>
<button>لأ، لازم نفس الـ region</button>
<button>أيوه بس بـ nested RG</button>
<p class="why">الـ region بتاعة الـ RG بتحدد مكان الـ metadata بس.</p>
</div>

## 3. Azure Resource Manager (ARM)

سواء دوست في الـ portal أو كتبت `az` أو Terraform، كله بيروح لنفس الباب:

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 250" role="img" aria-label="Every tool goes through ARM">
<marker id="m023" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="15" width="130" height="44" rx="3"/><text class="vz-label" x="85" y="42" text-anchor="middle">Portal</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="75" width="130" height="44" rx="3"/><text class="vz-label" x="85" y="102" text-anchor="middle">Azure CLI</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="135" width="130" height="44" rx="3"/><text class="vz-label" x="85" y="162" text-anchor="middle">Terraform</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="195" width="130" height="44" rx="3"/><text class="vz-label" x="85" y="222" text-anchor="middle">SDK / REST</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="270" y="75" width="190" height="90" rx="3"/><text class="vz-label" x="365" y="99.5" text-anchor="middle">Resource Manager</text><text class="vz-sub" x="365" y="117.5" text-anchor="middle">who are you? (Entra ID)</text><text class="vz-sub" x="365" y="135.5" text-anchor="middle">allowed? (RBAC)</text><text class="vz-sub" x="365" y="153.5" text-anchor="middle">compliant? (Policy)</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="150,37 267,95" marker-end="url(#m023)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="150,97 267,112" marker-end="url(#m023)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="150,157 267,128" marker-end="url(#m023)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="150,217 267,146" marker-end="url(#m023)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="560" y="15" width="140" height="44" rx="3"/><text class="vz-label" x="630" y="42" text-anchor="middle">Compute</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="560" y="98" width="140" height="44" rx="3"/><text class="vz-label" x="630" y="125" text-anchor="middle">Storage</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="560" y="181" width="140" height="44" rx="3"/><text class="vz-label" x="630" y="208" text-anchor="middle">Network</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="460,105 557,42" marker-end="url(#m023)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="460,120 557,120" marker-end="url(#m023)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="460,135 557,198" marker-end="url(#m023)"/></g>
</svg>
<ol class="mld-captions">
<li>الأدوات كتير.</li>
<li>كلهم بيكلموا <b>ARM</b>: بيتأكد إنت مين، ومسموح لك، ومفيش policy مانعة.</li>
<li>وبعدين يبعت للـ resource provider المسؤول.</li>
</ol>
</div>

علشان كده الـ RBAC والـ policies والـ locks بيشتغلوا **مهما كانت الأداة**.

## Exercises

??? question "1. عندك 20 subscription وعايز تمنع أي resource بره أوروبا. أقل مجهود؟"
    Management group فيه الـ 20، و policy اسمها *Allowed locations* متعينة عليه مرة واحدة.

??? question "2. فرّق: availability zone و region pair."
    الـ zone جوه نفس الـ region (كيلومترات) وبتحمي من عطل datacenter. الـ pair في region تانية (300+ ميل) وبتحمي من كارثة.

## Quick recap

- [x] Datacenter ← Zone (3+) ← Region ← Geography. و pairs.
- [x] Government (US) و 21Vianet (China).
- [x] MG (6 مستويات) ← Subscription (فاتورة) ← RG (من غير nesting) ← Resource.
- [x] ARM هو الباب الوحيد.

## Resources

- [Regions and zones](https://learn.microsoft.com/azure/reliability/regions-overview) · [Management groups](https://learn.microsoft.com/azure/governance/management-groups/overview) · [ARM overview](https://learn.microsoft.com/azure/azure-resource-manager/management/overview)

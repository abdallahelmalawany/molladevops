---
tags:
  - Azure
  - AZ-900
  - Cloud
---

# Cloud Concepts

<span class="exam-tag">AZ-900 · Cloud concepts · 25–30%</span>

!!! abstract "الدرس ده في 30 ثانية"
    - Cloud = **بتأجّر** compute و storage و network وقت ما تحتاج، وتدفع على قد استخدامك.
    - **Public / Private / Hybrid** = مين صاحب الـ hardware.
    - **IaaS / PaaS / SaaS** = إنت بتدير قد إيه.
    - الـ **data والـ devices والـ accounts** دايماً عليك، في أي نموذج.
    - scale **up** = أكبر. scale **out** = أكتر.

## 1. ليه cloud؟

زي الكهربا: مش بتشتري مولّد، بتوصّل وتدفع العدّاد.

| | On-premises | Cloud |
|---|---|---|
| مشروع جديد | تشتري hardware: أسابيع أو شهور | دقايق |
| الطلب قل | السيرفرات قاعدة وبتتصان | تمسحها وتبطّل تدفع |
| الفلوس | مقدّم | حسب الاستهلاك |
| الصيانة | عليك (hardware جديد كل 3–5 سنين) | على Microsoft |

### CapEx و OpEx

| **CapEx** | **OpEx** |
|---|---|
| تشتري أصول مرة واحدة (datacenter) | تدفع كل شهر على اللي استخدمته |
| قيمتها بتقل مع الوقت | توقف وقت ما تحب |

الـ cloud = **OpEx**.

## 2. مين صاحب الـ hardware؟

| | Public | Private | Hybrid |
|---|---|---|---|
| المالك | Microsoft, AWS, Google | إنت | الاتنين |
| التحكم في الـ hardware | مفيش | كامل | جزئي |
| التكلفة | OpEx | CapEx | أغلبها OpEx |
| مثال | startup، موقع | قوانين صارمة، أجهزة قديمة | الموقع على Azure والـ database عندك |

- **Multi-cloud** = أكتر من public cloud (Azure + AWS).
- **Azure Arc** بيدير سيرفرات بره Azure من جوه Azure — [الدرس 10](10-management-tools.md#azure-arc).
- **Azure VMware Solution**: VMware جوه Azure.

<div class="mld-quiz" data-answer="2">
<p class="q">بنك لازم داتا العملاء تفضل عنده، والموقع عايزه يكبر وقت الزحمة. النموذج؟</p>
<button>Public</button>
<button>Private</button>
<button>Hybrid</button>
<p class="why">الداتا on-prem والـ web tier على Azure.</p>
</div>

## 3. IaaS و PaaS و SaaS

زي البيتزا: **IaaS** = إيجار مطبخ وإنت تطبخ. **PaaS** = العجينة والفرن جاهزين وإنت تحط الـ toppings. **SaaS** = دليفري.

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 330" role="img" aria-label="Who manages what">
<marker id="m011" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><text class="vz-label" x="20" y="45" text-anchor="start">Data, users</text></g>
<g><text class="vz-label" x="20" y="95" text-anchor="start">Application</text></g>
<g><text class="vz-label" x="20" y="145" text-anchor="start">Runtime</text></g>
<g><text class="vz-label" x="20" y="195" text-anchor="start">OS</text></g>
<g><text class="vz-label" x="20" y="245" text-anchor="start">Servers, network</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="170" y="22" width="110" height="34" rx="3"/><text class="vz-label" x="225" y="44" text-anchor="middle">you</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="170" y="72" width="110" height="34" rx="3"/><text class="vz-label" x="225" y="94" text-anchor="middle">you</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="170" y="122" width="110" height="34" rx="3"/><text class="vz-label" x="225" y="144" text-anchor="middle">you</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="170" y="172" width="110" height="34" rx="3"/><text class="vz-label" x="225" y="194" text-anchor="middle">you</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="170" y="222" width="110" height="34" rx="3"/><text class="vz-label" x="225" y="244" text-anchor="middle">you</text></g>
<g data-step="1" class="keep"><text class="vz-label" x="225" y="290" text-anchor="middle">On-prem</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="300" y="22" width="110" height="34" rx="3"/><text class="vz-label" x="355" y="44" text-anchor="middle">you</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="300" y="72" width="110" height="34" rx="3"/><text class="vz-label" x="355" y="94" text-anchor="middle">you</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="300" y="122" width="110" height="34" rx="3"/><text class="vz-label" x="355" y="144" text-anchor="middle">you</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="300" y="172" width="110" height="34" rx="3"/><text class="vz-label" x="355" y="194" text-anchor="middle">you</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="300" y="222" width="110" height="34" rx="3"/><text class="vz-label" x="355" y="244" text-anchor="middle">Microsoft</text></g>
<g data-step="2" class="keep"><text class="vz-label" x="355" y="290" text-anchor="middle">IaaS: VM</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="430" y="22" width="110" height="34" rx="3"/><text class="vz-label" x="485" y="44" text-anchor="middle">you</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="430" y="72" width="110" height="34" rx="3"/><text class="vz-label" x="485" y="94" text-anchor="middle">you</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="430" y="122" width="110" height="34" rx="3"/><text class="vz-label" x="485" y="144" text-anchor="middle">Microsoft</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="430" y="172" width="110" height="34" rx="3"/><text class="vz-label" x="485" y="194" text-anchor="middle">Microsoft</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="430" y="222" width="110" height="34" rx="3"/><text class="vz-label" x="485" y="244" text-anchor="middle">Microsoft</text></g>
<g data-step="3" class="keep"><text class="vz-label" x="485" y="290" text-anchor="middle">PaaS: App Service</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-shell" x="570" y="22" width="110" height="34" rx="3"/><text class="vz-label" x="625" y="44" text-anchor="middle">you</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="570" y="72" width="110" height="34" rx="3"/><text class="vz-label" x="625" y="94" text-anchor="middle">Microsoft</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="570" y="122" width="110" height="34" rx="3"/><text class="vz-label" x="625" y="144" text-anchor="middle">Microsoft</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="570" y="172" width="110" height="34" rx="3"/><text class="vz-label" x="625" y="194" text-anchor="middle">Microsoft</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="570" y="222" width="110" height="34" rx="3"/><text class="vz-label" x="625" y="244" text-anchor="middle">Microsoft</text></g>
<g data-step="4" class="keep"><text class="vz-label" x="625" y="290" text-anchor="middle">SaaS: M365</text></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="320" text-anchor="middle">the top row is always yours</text></g>
</svg>
<ol class="mld-captions">
<li>عندك: كل حاجة عليك.</li>
<li><b>IaaS</b>: Microsoft شالت الـ hardware. الـ OS والـ patching لسه عليك.</li>
<li><b>PaaS</b>: ارفع الكود بس.</li>
<li><b>SaaS</b>: ادخل واستخدم.</li>
<li>في كل الحالات: <b>الداتا والمستخدمين</b> عليك.</li>
</ol>
</div>

| | IaaS | PaaS | SaaS |
|---|---|---|---|
| التحكم | الأعلى | متوسط | الأقل |
| أمثلة | VMs, Managed Disks, VNet | App Service, Azure SQL, Functions, AKS | Microsoft 365, Teams, Dynamics |
| إمتى | lift-and-shift، تحكم كامل | تبني app بسرعة | email و CRM |

### Shared responsibility بالتفصيل

| Responsibility | On-prem | IaaS | PaaS | SaaS |
|---|---|---|---|---|
| Information & data | You | You | You | You |
| Devices (mobile, PCs) | You | You | You | You |
| Accounts & identities | You | You | You | You |
| Identity & directory infrastructure | You | You | Shared | Shared |
| Applications | You | You | Shared | Microsoft |
| Network controls | You | You | Shared | Microsoft |
| Operating system | You | You | Microsoft | Microsoft |
| Physical hosts, network, datacenter | You | Microsoft | Microsoft | Microsoft |

<div class="mld-quiz" data-answer="1">
<p class="q">VM على Azure اتخترقت لأن الـ Windows عليها مااتحدّثش من سنة. الغلط على مين؟</p>
<button>Microsoft</button>
<button>إنت</button>
<button>الاتنين</button>
<p class="why">VM = IaaS، والـ OS patching عليك. في App Service (PaaS) كانت هتبقى على Microsoft.</p>
</div>

## 4. بتدفع إزاي؟

| Model | |
|---|---|
| **Pay-as-you-go** | من غير التزام، وأغلى سعر للوحدة |
| **Reservations** | تلتزم سنة أو 3 بـ resource معين، بخصم كبير |
| **Savings plan** | تلتزم بمبلغ في الساعة، ومرن |
| **Spot VMs** | رخيص جداً، بس ممكن ياخدها منك في أي لحظة |
| **Azure Hybrid Benefit** | تستخدم رخص Windows / SQL اللي عندك |

**Serverless**: بترفع كود، ويشتغل لما حاجة تحصل، وينزل لصفر، وتدفع على التنفيذ. Azure Functions و Logic Apps و Container Apps. (فيه سيرفرات، بس مش شغلتك.)

## 5. المميزات اللي بيسألوا عنها

| الكلمة | معناها |
|---|---|
| **High availability** | شغال رغم الأعطال، وبيتقاس بـ SLA |
| **Scalability** | تكبّر: **vertical** (up) أو **horizontal** (out) |
| **Elasticity** | الـ scaling بيحصل **لوحده** |
| **Reliability** | يرجع من العطل |
| **Fault tolerance** | يكمّل وجزء منه واقع |
| **Disaster recovery** | ترجع بعد كارثة |
| **Predictability** | أداء وتكلفة تقدر تتوقعهم |
| **Manageability** | *of the cloud*: autoscaling و templates. *in the cloud*: portal و CLI و API |
| **Agility** | تجرّب بسرعة |

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 220" role="img" aria-label="Scale up versus scale out">
<marker id="m012" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-only="1"><rect class="vz-box vz-app" x="80" y="100" width="100" height="60" rx="3"/><text class="vz-label" x="130" y="135" text-anchor="middle">4 CPU</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="420" y="100" width="100" height="60" rx="3"/><text class="vz-label" x="470" y="135" text-anchor="middle">4 CPU</text></g>
<g data-only="1"><text class="vz-label" x="130" y="60" text-anchor="middle">scale up</text></g>
<g data-only="1"><text class="vz-label" x="470" y="60" text-anchor="middle">scale out</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="50" y="70" width="170" height="110" rx="3"/><text class="vz-label" x="135" y="130" text-anchor="middle">16 CPU</text></g>
<g data-only="2"><text class="vz-label" x="130" y="50" text-anchor="middle">scale up: bigger</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="330" y="100" width="90" height="60" rx="3"/><text class="vz-label" x="375" y="135" text-anchor="middle">4 CPU</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="430" y="100" width="90" height="60" rx="3"/><text class="vz-label" x="475" y="135" text-anchor="middle">4 CPU</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="530" y="100" width="90" height="60" rx="3"/><text class="vz-label" x="575" y="135" text-anchor="middle">4 CPU</text></g>
<g data-only="2"><text class="vz-label" x="470" y="50" text-anchor="middle">scale out: more</text></g>
<g data-only="3"><rect class="vz-box vz-kernel" x="50" y="70" width="170" height="110" rx="3"/><text class="vz-label" x="135" y="113" text-anchor="middle">16 CPU</text><text class="vz-sub" x="135" y="131" text-anchor="middle">restart needed</text><text class="vz-sub" x="135" y="149" text-anchor="middle">has a maximum</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="330" y="100" width="90" height="60" rx="3"/><text class="vz-label" x="375" y="135" text-anchor="middle">4 CPU</text></g>
<g data-only="3"><rect class="vz-box vz-kernel" x="430" y="100" width="90" height="60" rx="3"/><text class="vz-label" x="475" y="135" text-anchor="middle">down</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="530" y="100" width="90" height="60" rx="3"/><text class="vz-label" x="575" y="135" text-anchor="middle">4 CPU</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="470" y="200" text-anchor="middle">one dies, the rest work</text></g>
</svg>
<ol class="mld-captions">
<li>عندك سيرفر واحد وزحمة.</li>
<li>يا تكبّره (<b>up</b>)، يا تزوّد جنبه (<b>out</b>).</li>
<li>الـ up محتاج restart وليه سقف. الـ out بيستحمل وقوع واحد.</li>
</ol>
</div>

## Exercises

??? question "1. صنّف: Azure SQL Database، Outlook.com، VM عليها MySQL، Azure Functions."
    PaaS · SaaS · IaaS · PaaS (serverless).

??? question "2. موقع تذاكر بيتزحم ساعة واحدة في الشهر. أنهي ميزة أهم؟"
    **Elasticity**: يكبر لوحده الساعة دي وينزل بعدها.

## Quick recap

- [x] Cloud = OpEx، وتدفع على قد استخدامك.
- [x] Public / Private / Hybrid / Multi-cloud.
- [x] IaaS (أكتر تحكم) ← PaaS ← SaaS (أقل إدارة).
- [x] دايماً عليك: data, devices, identities. دايماً عليهم: المباني والـ hosts والشبكة.
- [x] up = أكبر، out = أكتر، elasticity = لوحده.

## Resources

- [Describe cloud computing](https://learn.microsoft.com/training/modules/describe-cloud-compute/) · [Shared responsibility](https://learn.microsoft.com/azure/security/fundamentals/shared-responsibility)

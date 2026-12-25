---
tags:
  - Azure
  - AZ-900
  - Cloud
---

# Compute Services

<span class="exam-tag">AZ-900 · Architecture & services</span>

!!! abstract "الدرس ده في 30 ثانية"
    - محتاج الـ OS؟ **VM**. عندك web app بس؟ **App Service**. كود بيشتغل على event؟ **Functions**.
    - container واحد؟ **ACI**. microservices من غير Kubernetes؟ **Container Apps**. Kubernetes كامل؟ **AKS**.
    - **Availability set** = racks · **Zones** = datacenters · **Scale set** = بيكبر لوحده.
    - VM متوقفة **deallocated**: مابتدفعش compute، بس بتدفع الـ disk.

## 1. تختار إيه؟

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 300" role="img" aria-label="Choosing a compute service">
<marker id="m031" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="20" width="200" height="50" rx="3"/><text class="vz-label" x="120" y="50" text-anchor="middle">Need the OS itself?</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="500" y="20" width="200" height="50" rx="3"/><text class="vz-label" x="600" y="41.5" text-anchor="middle">Virtual Machines</text><text class="vz-sub" x="600" y="59.5" text-anchor="middle">IaaS</text></g>
<g data-step="1" class="keep"><polyline class="vz-arrow" points="220,45 497,45" marker-end="url(#m031)"/></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="36" text-anchor="middle">yes</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="20" y="90" width="200" height="50" rx="3"/><text class="vz-label" x="120" y="120" text-anchor="middle">Have a container?</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="500" y="90" width="200" height="50" rx="3"/><text class="vz-label" x="600" y="120" text-anchor="middle">ACI / Container Apps / AKS</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="120,70 120,87" marker-end="url(#m031)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="220,115 497,115" marker-end="url(#m031)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="106" text-anchor="middle">yes</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="20" y="160" width="200" height="50" rx="3"/><text class="vz-label" x="120" y="190" text-anchor="middle">A web app or API?</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="500" y="160" width="200" height="50" rx="3"/><text class="vz-label" x="600" y="181.5" text-anchor="middle">App Service</text><text class="vz-sub" x="600" y="199.5" text-anchor="middle">PaaS</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="120,140 120,157" marker-end="url(#m031)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="220,185 497,185" marker-end="url(#m031)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="176" text-anchor="middle">yes</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="20" y="230" width="200" height="50" rx="3"/><text class="vz-label" x="120" y="260" text-anchor="middle">Runs only on events?</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="500" y="230" width="200" height="50" rx="3"/><text class="vz-label" x="600" y="251.5" text-anchor="middle">Functions / Logic Apps</text><text class="vz-sub" x="600" y="269.5" text-anchor="middle">serverless</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="120,210 120,227" marker-end="url(#m031)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="220,255 497,255" marker-end="url(#m031)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="246" text-anchor="middle">yes</text></g>
</svg>
<ol class="mld-captions">
<li>محتاج تتحكم في الـ OS أو بتنقل سيرفر قديم زي ما هو؟ <b>VM</b>.</li>
<li>الـ app في container؟ اختار حسب التعقيد.</li>
<li>موقع أو API؟ <b>App Service</b> وماتشيلش هم سيرفرات.</li>
<li>بيشتغل لما حاجة تحصل؟ <b>Functions</b> بكود، أو <b>Logic Apps</b> برسم.</li>
</ol>
</div>

| محتاج | الخدمة |
|---|---|
| OS كامل، lift-and-shift | **Virtual Machines** |
| VMs متشابهة بتكبر لوحدها | **VM Scale Sets** |
| desktop عن بعد للموظفين | **Azure Virtual Desktop** |
| web app / API | **App Service** |
| container واحد بسرعة | **Container Instances (ACI)** |
| microservices وتنزل لصفر | **Container Apps** |
| Kubernetes | **AKS** |
| كود على event | **Functions** |
| workflow من غير كود | **Logic Apps** |
| آلاف المهام المتوازية | **Azure Batch** |

| | Virtual machine | Container | Function |
|---|---|---|---|
| Virtualises | Hardware | Operating system | Nothing you see — just code |
| Includes OS | Full guest OS | Shares host kernel | Managed by Azure |
| Start time | Minutes | Seconds | Milliseconds–seconds |
| You manage | OS, patches, runtime, app | Image + app | Code only |
| Billing | Per second while running | Per second (ACI/Container Apps) or per node (AKS) | Per execution / per usage |
| Best for | Legacy, custom OS needs | Microservices, portability | Short event-driven tasks |

## 2. Virtual Machines

محتاجة 4 حاجات على الأقل: **size** · **disk** · **VNet/subnet** · **NIC**. واختياري: public IP و NSG.

العائلات: general (**B, D**) · compute (**F**) · memory (**E, M**) · storage (**L**) · GPU (**N**) · HPC (**H**).

!!! warning "Stopped مش زي Deallocated"
    Shutdown من جوه الـ Windows = VM واقفة بس **محجوزة وبتدفع**. لازم **Stop (deallocate)** من الـ portal أو `az vm deallocate`. والـ disks بتتحاسب في الحالتين.

### تحميها إزاي؟

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 280" role="img" aria-label="Availability set, zones, scale set">
<marker id="m032" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-only="1"><text class="vz-label" x="360" y="30" text-anchor="middle">Availability set: one datacenter</text></g>
<g data-only="1"><rect x="60" y="50" width="180" height="180" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="70" y="68">fault domain 0</text></g>
<g data-only="1"><rect x="270" y="50" width="180" height="180" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="280" y="68">fault domain 1</text></g>
<g data-only="1"><rect x="480" y="50" width="180" height="180" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="490" y="68">fault domain 2</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="90" y="110" width="120" height="60" rx="3"/><text class="vz-label" x="150" y="145" text-anchor="middle">VM 1</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="300" y="110" width="120" height="60" rx="3"/><text class="vz-label" x="360" y="145" text-anchor="middle">VM 2</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="510" y="110" width="120" height="60" rx="3"/><text class="vz-label" x="570" y="145" text-anchor="middle">VM 3</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="262" text-anchor="middle">a rack fails: 1 VM lost</text></g>
<g data-only="2"><text class="vz-label" x="360" y="30" text-anchor="middle">Availability zones: separate buildings</text></g>
<g data-only="2"><rect x="60" y="50" width="180" height="180" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="70" y="68">zone 1</text></g>
<g data-only="2"><rect x="270" y="50" width="180" height="180" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="280" y="68">zone 2</text></g>
<g data-only="2"><rect x="480" y="50" width="180" height="180" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="490" y="68">zone 3</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="90" y="110" width="120" height="60" rx="3"/><text class="vz-label" x="150" y="145" text-anchor="middle">VM 1</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="300" y="110" width="120" height="60" rx="3"/><text class="vz-label" x="360" y="145" text-anchor="middle">VM 2</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="510" y="110" width="120" height="60" rx="3"/><text class="vz-label" x="570" y="145" text-anchor="middle">VM 3</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="262" text-anchor="middle">a datacenter fails: 1 VM lost, 99.99% SLA</text></g>
<g data-only="3"><text class="vz-label" x="360" y="30" text-anchor="middle">VM Scale Set: count follows the load</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="60" y="110" width="100" height="60" rx="3"/><text class="vz-label" x="110" y="145" text-anchor="middle">VM 1</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="180" y="110" width="100" height="60" rx="3"/><text class="vz-label" x="230" y="145" text-anchor="middle">VM 2</text></g>
<g data-only="3"><rect class="vz-box vz-shell" x="300" y="110" width="100" height="60" rx="3"/><text class="vz-label" x="350" y="136.5" text-anchor="middle">VM 3</text><text class="vz-sub" x="350" y="154.5" text-anchor="middle">new</text></g>
<g data-only="3"><rect class="vz-box vz-shell" x="420" y="110" width="100" height="60" rx="3"/><text class="vz-label" x="470" y="136.5" text-anchor="middle">VM 4</text><text class="vz-sub" x="470" y="154.5" text-anchor="middle">new</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="262" text-anchor="middle">CPU over 70%: added automatically</text></g>
</svg>
<ol class="mld-captions">
<li><b>Availability set</b>: racks مختلفة (fault domains لحد 3)، وتحديثات على دفعات (update domains لحد 20). من غير تكلفة زيادة.</li>
<li><b>Zones</b>: مباني مختلفة. SLA أعلى.</li>
<li><b>Scale set</b>: نفس الـ VM بعدد بيتغير. وينفع تمتد على zones.</li>
</ol>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">عندك 2 VMs وعايز أعلى SLA جوه region واحدة. تختار؟</p>
<button>availability set</button>
<button>availability zones</button>
<button>scale set في zone واحدة</button>
<p class="why">zones = 99.99%، والـ set = 99.95%.</p>
</div>

### Azure Virtual Desktop

Windows desktop على Azure بتدخله من أي جهاز. الميزة: **multi-session** (ناس كتير على VM واحدة). والداتا مابتنزلش على جهاز الموظف. (كان اسمه Windows Virtual Desktop.)

## 3. App Service

ترفع كود (.NET, Java, Node, Python, PHP) أو container، وهو عليه الباقي: autoscale، TLS، deployment slots، CI/CD.

بتدفع على الـ **App Service plan** (الحجم والعدد)، مش على عدد الـ apps. 5 apps على نفس الـ plan = نفس السعر.

**Deployment slots**: ترفع على staging، تجرّب، وتعمل **swap** في ثانية. غلط؟ swap تاني.

## 4. Containers

| | إيه | إمتى |
|---|---|---|
| **ACI** | container من غير أي إدارة، بالثانية | job سريعة، تجربة |
| **Container Apps** | Kubernetes مستخبي: autoscale، **لصفر**، revisions | microservices من غير فريق platform |
| **AKS** | Kubernetes كامل، والـ control plane على Azure | محتاج تحكم كامل — [كورس Kubernetes](../kubernetes/index.md) |

والـ images في **Azure Container Registry (ACR)**.

<div class="mld-quiz" data-answer="1">
<p class="q">فريق من 3 مطورين وعنده 6 microservices، ومفيش حد فيهم يعرف Kubernetes. الأنسب؟</p>
<button>AKS</button>
<button>Container Apps</button>
<button>6 VMs</button>
<p class="why">autoscale و scale-to-zero و traffic splitting من غير ما حد يفتح kubectl.</p>
</div>

## 5. Functions و Logic Apps

| | Functions | Logic Apps |
|---|---|---|
| بتعملها | بكود | بالرسم |
| الـ state | stateless (إلا Durable) | stateful |
| لـ | منطق خاص بيك | توصيل خدمات ببعض (1,400+ connector) |

الـ function بتشتغل بـ **trigger**: HTTP، timer، queue، Blob، Event Grid، Service Bus، Cosmos DB.

| Hosting plan | Notes | Timeout (default / max) |
|---|---|---|
| **Flex Consumption** | Recommended serverless plan; fast scale, VNet support | 30 min / unbounded |
| **Consumption** (legacy) | Pay-per-execution, scale to zero | 5 / 10 min |
| **Premium** | Pre-warmed instances (no cold start), VNet | 30 min / unbounded |
| **Dedicated (App Service plan)** | Predictable cost, run on existing plan | 30 min / unbounded (Always On) |
| **Container Apps** | Functions in containers | 30 min / unbounded |

- الـ HTTP function لازم ترد في **230 ثانية** مهما كانت الخطة.
- Linux على الـ Consumption plan بتقف **30 سبتمبر 2028** ← Flex Consumption.

**Azure Batch**: rendering و simulations و transcoding على pool من VMs. **Azure Marketplace**: images و خدمات جاهزة من شركات، وبتتحاسب على فاتورتك.

## Exercises

??? question "1. موقع محتاج نسخة تجربة وتحوّل ليها من غير توقف، ومن غير إدارة OS."
    App Service + deployment slot + swap.

??? question "2. كل ما صورة تترفع على Blob، تتصغّر. الأرخص؟"
    Azure Function بـ Blob / Event Grid trigger. بتدفع على التنفيذ بس.

??? question "3. قفلت الـ VM من جوه Linux بـ `shutdown` والفاتورة لسه شغالة."
    لازم `az vm deallocate`. وحتى بعدها الـ disk والـ public IP بيتحاسبوا.

## Quick recap

- [x] VM = IaaS: size + disk + VNet + NIC.
- [x] set (rack) < zones (datacenter) < multi-region.
- [x] App Service = PaaS، والدفع على الـ plan.
- [x] ACI بسيط · Container Apps serverless · AKS كامل.
- [x] Functions كود، Logic Apps رسم، Batch لـ HPC.

## Resources

- [Choose a compute service](https://learn.microsoft.com/azure/architecture/guide/technology-choices/compute-decision-tree) · [Functions hosting](https://learn.microsoft.com/azure/azure-functions/functions-scale)

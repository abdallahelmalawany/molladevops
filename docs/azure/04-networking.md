---
tags:
  - Azure
  - AZ-900
  - Cloud
---

# Networking

<span class="exam-tag">AZ-900 · Architecture & services</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **VNet** = شبكتك الخاصة، في region واحدة، ومتقسمة **subnets**.
    - VNets تكلم بعض؟ **Peering**.
    - توصّل المكتب؟ **VPN** (إنترنت + تشفير) أو **ExpressRoute** (خط خاص، مش على الإنترنت).
    - storage أو SQL جوه شبكتك؟ **Private endpoint**.

## 1. VNet

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 290" role="img" aria-label="A VNet with subnets">
<marker id="m041" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect x="120" y="20" width="580" height="250" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="130" y="38">VNet 10.0.0.0/16  (one region)</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="160" y="60" width="220" height="80" rx="3"/><text class="vz-label" x="270" y="96.5" text-anchor="middle">snet-web 10.0.1.0/24</text><text class="vz-sub" x="270" y="114.5" text-anchor="middle">VM, public IP</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="430" y="60" width="230" height="80" rx="3"/><text class="vz-label" x="545" y="96.5" text-anchor="middle">snet-db 10.0.2.0/24</text><text class="vz-sub" x="545" y="114.5" text-anchor="middle">SQL VM, private only</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="10" y="75" width="80" height="50" rx="3"/><text class="vz-label" x="50" y="105" text-anchor="middle">Internet</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="90,100 157,100" marker-end="url(#m041)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="270" y="165" text-anchor="middle">NSG: allow 443</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow-accent vz-dash" points="380,100 427,100" marker-end="url(#m041)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="545" y="165" text-anchor="middle">NSG: only from snet-web</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-hw" x="330" y="200" width="160" height="50" rx="3"/><text class="vz-label" x="410" y="221.5" text-anchor="middle">NAT Gateway</text><text class="vz-sub" x="410" y="239.5" text-anchor="middle">outbound</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="410,200 330,143" marker-end="url(#m041)"/></g>
</svg>
<ol class="mld-captions">
<li>الـ <b>VNet</b>: عنوان خاص بيك، في region و subscription واحدة.</li>
<li><b>Subnets</b> بتفصل الطبقات. Azure بتاخد <b>5 IPs</b> من كل واحدة.</li>
<li>من بره: محتاج public IP أو load balancer، و <b>NSG</b> يسمح.</li>
<li>الـ database مالهاش public IP، وبتقبل من الـ web subnet بس.</li>
<li>الخروج للإنترنت من <b>NAT Gateway</b>.</li>
</ol>
</div>

```bash
az network vnet create -g rg-net -n vnet-hub --address-prefixes 10.0.0.0/16 \
  --subnet-name snet-app --subnet-prefixes 10.0.1.0/24
```

!!! note "الخروج للإنترنت مابقاش مجاني تلقائي"
    زمان أي VM كانت بتطلع على الإنترنت لوحدها. الـ VNets الجديدة من **مارس 2026** بتبقى private افتراضياً، فمحتاجة NAT Gateway أو public IP صريح.

## 2. VNet peering

بيوصّل VNets بـ private IPs على شبكة Microsoft، **مش على الإنترنت**. في نفس الـ region أو بين regions (**global**).

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 230" role="img" aria-label="Peering is not transitive">
<marker id="m042" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="30" y="80" width="150" height="60" rx="3"/><text class="vz-label" x="105" y="106.5" text-anchor="middle">VNet A</text><text class="vz-sub" x="105" y="124.5" text-anchor="middle">10.1.0.0/16</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="285" y="80" width="150" height="60" rx="3"/><text class="vz-label" x="360" y="106.5" text-anchor="middle">VNet B (hub)</text><text class="vz-sub" x="360" y="124.5" text-anchor="middle">10.0.0.0/16</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="540" y="80" width="150" height="60" rx="3"/><text class="vz-label" x="615" y="106.5" text-anchor="middle">VNet C</text><text class="vz-sub" x="615" y="124.5" text-anchor="middle">10.2.0.0/16</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow-accent vz-dash" points="180,110 282,110" marker-end="url(#m042)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow-accent vz-dash" points="435,110 537,110" marker-end="url(#m042)"/></g>
<g data-only="3"><polyline class="vz-arrow" points="105,80 105,35 615,35 615,77" marker-end="url(#m042)"/></g>
<g data-only="3"><path d="M346 21L374 49M374 21L346 49" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="190" text-anchor="middle">A cannot reach C</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="190" text-anchor="middle">add A-C peering, or a firewall in the hub</text></g>
</svg>
<ol class="mld-captions">
<li>3 شبكات.</li>
<li>A مع B، و B مع C.</li>
<li>A يوصل لـ C؟ <b>لأ</b>. الـ peering مش transitive.</li>
<li>الحل: peering مباشر، أو firewall في الـ hub، أو Azure Virtual WAN.</li>
</ol>
</div>

والـ address spaces **ماينفعش تتداخل**. خطط الـ IPs من أول يوم.

## 3. توصّل المكتب

| | **VPN Gateway** | **ExpressRoute** |
|---|---|---|
| الطريق | الإنترنت، جوه tunnel متشفّر | خط خاص من provider |
| السرعة | لحد ~10 Gbps | 50 Mbps – 100 Gbps |
| الـ latency | متغيرة | ثابتة |
| السعر | أرخص وأسرع في التركيب | أغلى |
| متشفّر؟ | أيوه (IPsec) | **لأ افتراضياً** |

أنواع الـ VPN: **Site-to-site** (المكتب كله) · **Point-to-site** (لابتوب واحد) · **VNet-to-VNet**.

المشهور: ExpressRoute أساسي و VPN احتياطي. و **Global Reach** بيوصّل مكاتبك ببعض عن طريقه.

<div class="mld-quiz" data-answer="2">
<p class="q">موظف من البيت محتاج يوصل لـ VM على private IP. الأنسب؟</p>
<button>ExpressRoute</button>
<button>Site-to-site VPN</button>
<button>Point-to-site VPN</button>
<p class="why">جهاز واحد = P2S. المكتب كله = S2S.</p>
</div>

## 4. Public ولا private endpoint؟

الـ storage account ليه عنوان على الإنترنت. عايزه جوه شبكتك؟

| | Public endpoint | Service endpoint | **Private endpoint** |
|---|---|---|---|
| إيه | عنوان عام | الـ VNet بتاعتك معروفة للخدمة | **private IP جوه الـ VNet** للخدمة دي بالذات |
| الطريق | إنترنت (وممكن firewall) | شبكة Microsoft، والعنوان لسه عام | خاص بالكامل |
| من المكتب بـ VPN؟ | من الإنترنت | لأ | **أيوه** |

الموصى بيه: private endpoint + **private DNS zone** + قفل الـ public access.

## 5. Azure DNS و load balancing

- **Azure DNS**: public zones و private zones. **مابيبيعش domains**.

| | Layer | نطاق | لـ |
|---|---|---|---|
| **Load Balancer** | L4 | region | TCP/UDP على VMs |
| **Application Gateway** | L7 | region | paths, TLS, **WAF** |
| **Front Door** | L7 | global | CDN + WAF + أقرب region |
| **Traffic Manager** | DNS | global | توجيه بالـ DNS |

وكمان **Bastion**: RDP/SSH من المتصفح من غير public IP. والـ **route tables (UDR)** بتغيّر مسار الـ traffic (مثلاً عن طريق firewall).

<div class="mld-quiz" data-answer="2">
<p class="q">موقع عالمي وعايز كل user يروح لأقرب region وفيه WAF. تختار؟</p>
<button>Load Balancer</button>
<button>Application Gateway</button>
<button>Front Door</button>
<p class="why">global + L7 + WAF.</p>
</div>

## Exercises

??? question "1. VM عليها nginx ومش بتفتح من بره. اشيّك على إيه بالترتيب؟"
    public IP موجود؟ ← الـ NSG بيسمح بـ 80 (على الـ subnet **والـ** NIC)؟ ← nginx شغال؟ ← firewall الـ OS؟

??? question "2. subnet من /29. كام VM؟"
    8 عناوين − 5 محجوزة = **3**.

## Quick recap

- [x] VNet = region واحدة، subnets، و 5 IPs محجوزة.
- [x] Peering خاص، ومش transitive.
- [x] VPN متشفّر على الإنترنت · ExpressRoute خاص مش على الإنترنت.
- [x] Private endpoint = PaaS بـ private IP.
- [x] LB (L4) · App Gateway (L7) · Front Door (global) · Traffic Manager (DNS).

## Resources

- [Virtual network overview](https://learn.microsoft.com/azure/virtual-network/virtual-networks-overview) · [Default outbound access](https://learn.microsoft.com/azure/virtual-network/ip-services/default-outbound-access) · [Private endpoint](https://learn.microsoft.com/azure/private-link/private-endpoint-overview)

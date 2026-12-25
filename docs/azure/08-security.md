---
tags:
  - Azure
  - AZ-900
  - Cloud
  - Security
---

# Security

<span class="exam-tag">AZ-900 · Architecture & services</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Defense in depth** = طبقات. واحدة وقعت، اللي بعدها واقفة.
    - **Defender for Cloud** = إعداداتك آمنة؟ (**secure score**). **Sentinel** = إيه اللي بيحصل في كل حتة؟ (**SIEM + SOAR**).
    - **Key Vault** = secrets و keys و certificates.
    - **NSG** بتفلتر IP/port. **Azure Firewall** أذكى وبيفهم domains.

## 1. Defense in depth

زي قلعة: خندق، سور، بوابة، حارس، خزنة.

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 320" role="img" aria-label="Defense in depth">
<marker id="m081" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="15" width="680" height="290" rx="3"/><text class="vz-label" x="360" y="165" text-anchor="middle"></text></g>
<g data-step="1" class="keep"><text class="vz-sub" x="35" y="35" text-anchor="start">Physical (Microsoft)</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="60" y="45" width="600" height="235" rx="3"/><text class="vz-label" x="360" y="167.5" text-anchor="middle"></text></g>
<g data-step="2" class="keep"><text class="vz-sub" x="75" y="65" text-anchor="start">Identity &amp; access: MFA, Conditional Access</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="100" y="75" width="520" height="185" rx="3"/><text class="vz-label" x="360" y="172.5" text-anchor="middle"></text></g>
<g data-step="3" class="keep"><text class="vz-sub" x="115" y="95" text-anchor="start">Perimeter: DDoS Protection, firewall</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-shell" x="140" y="105" width="440" height="140" rx="3"/><text class="vz-label" x="360" y="180" text-anchor="middle"></text></g>
<g data-step="4" class="keep"><text class="vz-sub" x="155" y="125" text-anchor="start">Network: NSG, private endpoints</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-hw" x="180" y="135" width="360" height="98" rx="3"/><text class="vz-label" x="360" y="189" text-anchor="middle"></text></g>
<g data-step="5" class="keep"><text class="vz-sub" x="195" y="155" text-anchor="start">Compute + App: patching, WAF, no secrets in code</text></g>
<g data-step="6" class="keep"><rect class="vz-box vz-kernel" x="270" y="170" width="180" height="50" rx="3"/><text class="vz-label" x="360" y="191.5" text-anchor="middle">DATA</text><text class="vz-sub" x="360" y="209.5" text-anchor="middle">encrypted</text></g>
</svg>
<ol class="mld-captions">
<li><b>Physical</b>: المباني والحراس. على Microsoft.</li>
<li><b>Identity</b>: مين داخل؟</li>
<li><b>Perimeter</b>: DDoS على الباب.</li>
<li><b>Network</b>: مين يكلم مين؟</li>
<li><b>Compute و Application</b>: patches و WAF.</li>
<li>في القلب: <b>الداتا</b>. وهي اللي المهاجم عايزها.</li>
</ol>
</div>

## 2. Defender for Cloud ولا Sentinel؟

| | **Defender for Cloud** | **Microsoft Sentinel** |
|---|---|---|
| زي | مفتّش سلامة بيلف على المبنى | غرفة كاميرات |
| السؤال | الـ resources متظبطة صح؟ وحد بيهاجمها؟ | إيه اللي بيحصل في كل الأنظمة؟ وأرد إزاي؟ |
| بيديك | **secure score**، توصيات، compliance dashboard | incidents و hunting و playbooks |
| النوع | CSPM + workload protection | **SIEM + SOAR** |

- Defender بيغطي Azure و on-prem (بـ Arc) و AWS و GCP. الأساسي مجاني.
- Sentinel: **collect** ← **detect** ← **investigate** ← **respond** (Logic Apps).
- (أسماء قديمة: Security Center و Azure Sentinel.)

<div class="mld-quiz" data-answer="0">
<p class="q">المدير عايز رقم يقوله "إحنا آمنين قد إيه".</p>
<button>Defender for Cloud: secure score</button>
<button>Sentinel</button>
<button>Azure Advisor</button>
<p class="why">كل recommendation بتتحل بتزوّد الرقم.</p>
</div>

## 3. Key Vault

- **Secrets**: passwords و connection strings.
- **Keys**: للتشفير (software أو HSM).
- **Certificates**: TLS وبتتجدد لوحدها.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 220" role="img" aria-label="App reads a secret with a managed identity">
<marker id="m082" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="70" width="160" height="70" rx="3"/><text class="vz-label" x="100" y="101.5" text-anchor="middle">App Service</text><text class="vz-sub" x="100" y="119.5" text-anchor="middle">no password in code</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="280" y="70" width="160" height="70" rx="3"/><text class="vz-label" x="360" y="101.5" text-anchor="middle">Managed identity</text><text class="vz-sub" x="360" y="119.5" text-anchor="middle">Entra ID token</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="180,105 277,105" marker-end="url(#m082)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="540" y="70" width="160" height="70" rx="3"/><text class="vz-label" x="620" y="101.5" text-anchor="middle">Key Vault</text><text class="vz-sub" x="620" y="119.5" text-anchor="middle">DbPassword</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="440,105 537,105" marker-end="url(#m082)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="185" text-anchor="middle">every read is logged</text></g>
</svg>
<ol class="mld-captions">
<li>الـ app محتاج password.</li>
<li>عنده <b>managed identity</b>: هوية من Azure من غير password أصلاً.</li>
<li>الـ Key Vault بيشوف الـ RBAC ويديله الـ secret.</li>
<li>وكل قراية متسجلة. مين، وإمتى.</li>
</ol>
</div>

```bash
az keyvault create -g rg-sec -n kv-molla-demo --enable-rbac-authorization true
az keyvault secret set --vault-name kv-molla-demo -n DbPassword --value 'S3cr3t!'
az keyvault secret show --vault-name kv-molla-demo -n DbPassword --query value -o tsv
```

**Dedicated Host**: سيرفر حقيقي ليك لوحدك، علشان compliance. **Confidential computing**: الداتا متشفّرة وهي بتتعالج.

## 4. NSG

الـ **Network Security Group** = قايمة allow / deny بالـ IP والـ port. الـ **priority** من 100 لـ 4096، و**الرقم الأصغر الأول**، وأول match بيكسب.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 260" role="img" aria-label="NSG rules are evaluated by priority">
<marker id="m083" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="100" width="150" height="60" rx="3"/><text class="vz-label" x="95" y="118" text-anchor="middle">Request</text><text class="vz-sub" x="95" y="136" text-anchor="middle">port 22</text><text class="vz-sub" x="95" y="154" text-anchor="middle">from Internet</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="260" y="20" width="260" height="50" rx="3"/><text class="vz-label" x="390" y="41.5" text-anchor="middle">100  allow 443</text><text class="vz-sub" x="390" y="59.5" text-anchor="middle">not a match</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,115 257,50" marker-end="url(#m083)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="260" y="95" width="260" height="50" rx="3"/><text class="vz-label" x="390" y="116.5" text-anchor="middle">200  deny 22 from Internet</text><text class="vz-sub" x="390" y="134.5" text-anchor="middle">match!</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="390,70 390,92" marker-end="url(#m083)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="260" y="170" width="260" height="50" rx="3"/><text class="vz-label" x="390" y="191.5" text-anchor="middle">300  allow 22 from Any</text><text class="vz-sub" x="390" y="209.5" text-anchor="middle">never reached</text></g>
<g data-step="4" class="keep"><text class="vz-label" style="fill:var(--vz-accent)" x="610" y="125" text-anchor="middle">dropped</text></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="390" y="248" text-anchor="middle">65500  deny all inbound (default)</text></g>
</svg>
<ol class="mld-captions">
<li>طلب SSH من الإنترنت.</li>
<li>قاعدة 100 عن 443. مش بتاعتي.</li>
<li>قاعدة 200: <b>ممنوع</b>. خلاص.</li>
<li>قاعدة 300 بتسمح، بس <b>محدش وصلها</b>.</li>
<li>مفيش match خالص؟ الـ default: inbound من بره ممنوع.</li>
</ol>
</div>

- على **subnet** أو **NIC** أو الاتنين (ولازم الاتنين يسمحوا).
- **Stateful**: الرد بيعدّي لوحده.
- الـ default rules مابتتمسحش، بس بتتغلب برقم أصغر.

```bash
az network nsg create -g rg-net -n nsg-web
az network nsg rule create -g rg-net --nsg-name nsg-web -n allow-https \
  --priority 100 --direction Inbound --access Allow --protocol Tcp \
  --destination-port-ranges 443 --source-address-prefixes Internet
```

## 5. Firewall و DDoS

**Azure Firewall**: managed و stateful، بيفلتر بالـ **FQDN** و threat intelligence. الـ **Premium** فيه **IDPS** و TLS inspection.

| DDoS | |
|---|---|
| **Infrastructure protection** | مجاني وشغال دايماً للكل |
| **IP Protection** | مدفوع لكل IP |
| **Network Protection** | مدفوع لكل VNet: + فريق طوارئ و cost protection |

الـ DDoS Protection لـ L3/L4. لـ L7 (SQL injection) محتاج **WAF**.

وخدمات تانية هتقابلك:

| Service | Purpose |
|---|---|
| **Web Application Firewall (WAF)** | OWASP protection on Application Gateway / Front Door |
| **Azure Bastion** | Browser-based RDP/SSH to VMs without public IPs |
| **Private Link / private endpoints** | Keep PaaS traffic private |
| **Just-in-time VM access** (Defender for Cloud) | Open management ports only when needed |

<div class="mld-quiz" data-answer="1">
<p class="q">عايز الـ servers توصل لـ <code>*.microsoft.com</code> بس وتمنع الباقي. تستخدم؟</p>
<button>NSG</button>
<button>Azure Firewall</button>
<button>DDoS Protection</button>
<p class="why">الـ NSG مابيفهمش domains، IPs و service tags بس.</p>
</div>

## Exercises

??? question "1. VM من غير public IP وعايز تعمل لها SSH."
    **Azure Bastion** من المتصفح، أو Point-to-site VPN. أو JIT access لو ليها IP.

??? question "2. الـ connection string مكتوبة في الكود في Git. تعمل إيه بالترتيب؟"
    غيّر الـ password فوراً ← حطه في Key Vault ← managed identity للـ app ← شيله من الـ code والـ history.

## Quick recap

- [x] physical ← identity ← perimeter ← network ← compute ← app ← data.
- [x] Defender = posture + secure score. Sentinel = SIEM + SOAR.
- [x] Key Vault: secrets, keys, certificates.
- [x] NSG: الرقم الأصغر الأول، و stateful.
- [x] Firewall: FQDN، و Premium = IDPS. و WAF لـ L7.

## Resources

- [Defender for Cloud](https://learn.microsoft.com/azure/defender-for-cloud/defender-for-cloud-introduction) · [Key Vault](https://learn.microsoft.com/azure/key-vault/general/overview) · [NSG](https://learn.microsoft.com/azure/virtual-network/network-security-groups-overview)

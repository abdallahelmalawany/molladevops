---
tags:
  - Azure
  - AZ-900
  - Cloud
  - Exam guide
---

# AZ-900 Exam Guide

!!! abstract "الامتحان في سطرين"
    حوالي **45 دقيقة**، النجاح **700 من 1000**، والشهادة **مابتنتهيش**. نظري كله، والأسئلة عن "تختار أنهي خدمة".

## 1. المعلومات

| | |
|---|---|
| الاسم | AZ-900: Microsoft Azure Fundamentals |
| المنهج | نسخة **20 يوليو 2026** |
| النجاح | **700** / 1000 |
| الوقت | ~45 دقيقة |
| الأسئلة | multiple choice، yes/no، drag-and-drop، hot area |
| السعر | حوالي 99$ في أمريكا، وبيختلف حسب البلد |
| الصلاحية | مابتنتهيش |
| فين | Pearson VUE: مركز أو أونلاين |

[الصفحة الرسمية](https://learn.microsoft.com/credentials/certifications/azure-fundamentals/) · [Study guide](https://learn.microsoft.com/credentials/certifications/resources/study-guides/az-900). وفيه **practice assessment مجاني** على Microsoft Learn، و Virtual Training Days ساعات بتدي voucher.

## 2. المنهج فين؟

| Domain | % | الدروس |
|---|---|---|
| **Cloud concepts** | 25–30 | [01](01-cloud-concepts.md) |
| **Architecture & services** | 35–40 | [02](02-architecture.md) · [03](03-compute.md) · [04](04-networking.md) · [05](05-storage.md) · [07](07-identity.md) · [08](08-security.md) |
| **Management & governance** | 30–35 | [09](09-governance-compliance.md) · [10](10-management-tools.md) · [11](11-cost-management.md) |

**Checklist**

- [ ] shared responsibility، cloud models، consumption، serverless
- [ ] HA، scalability، elasticity، reliability، predictability
- [ ] IaaS / PaaS / SaaS
- [ ] regions، pairs، sovereign، zones
- [ ] management groups ← subscriptions ← RGs ← resources
- [ ] VMs، scale sets، availability sets، AVD، containers، Functions
- [ ] VNet، peering، DNS، VPN، ExpressRoute، endpoints
- [ ] storage: خدمات، tiers، redundancy، أدوات النقل
- [ ] Entra ID، Domain Services، MFA، passwordless، External ID، Conditional Access
- [ ] RBAC، Zero Trust، defense in depth، Defender for Cloud
- [ ] تكلفة، calculator، Cost Management، tags
- [ ] Purview، Policy، locks
- [ ] portal، Cloud Shell، CLI، Arc، IaC، ARM
- [ ] Advisor، Service Health، Monitor

## 3. اللي بيوقّع الناس

| السؤال | الإجابة |
|---|---|
| إيه اللي **دايماً** عليك؟ | data, devices, accounts/identities |
| RG فيه regions مختلفة؟ | **ينفع**. nesting؟ لأ. resource في 2 RGs؟ لأ |
| الـ tags بتتورّث؟ | **لأ**. RBAC و policy و locks **أيوه** |
| Owner يمسح حاجة عليها lock؟ | لأ، يشيله الأول |
| ExpressRoute على الإنترنت؟ | لأ. الـ VPN أيوه ومتشفّر |
| Tier الـ offline؟ | Archive |
| تقدير **قبل**؟ | Pricing calculator |
| الـ budget بيوقف؟ | لأ، بينبّه |
| Preview ليها SLA؟ | لأ |
| Policy ولا RBAC؟ | شكل الـ resource ولا فعل المستخدم |
| Secure score؟ | Defender for Cloud |
| تقارير SOC / ISO؟ | Service Trust Portal |

## 4. امتحان صغير

<div class="mld-quiz" data-answer="0">
<p class="q">1. شركة عايزة تنقل VMs زي ما هي بأقل تعديل. النوع؟</p>
<button>IaaS</button>
<button>PaaS</button>
<button>SaaS</button>
<p class="why">lift-and-shift = VMs.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">2. نفس الـ policy على 20 subscription.</p>
<button>20 assignment</button>
<button>Management group</button>
<button>Resource group</button>
<p class="why">assignment واحد وبينزل للكل.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">3. الداتا تستحمل وقوع region، وتتقري من التانية في أي وقت.</p>
<button>GRS</button>
<button>RA-GRS</button>
<button>ZRS</button>
<p class="why">RA = Read Access. ولو عايز كمان تستحمل zone: RA-GZRS.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">4. MFA لما المستخدم يدخل من بره المكتب بس.</p>
<button>NSG</button>
<button>Conditional Access</button>
<button>Azure Policy</button>
<p class="why">signal (المكان) ← decision (MFA).</p>
</div>

<div class="mld-quiz" data-answer="0">
<p class="q">5. تدير Linux servers عندك بـ Azure Policy.</p>
<button>Azure Arc</button>
<button>Azure Migrate</button>
<button>Azure Monitor</button>
<p class="why">Arc بيخليهم يظهروا كـ Azure resources.</p>
</div>

<div class="mld-quiz" data-answer="2">
<p class="q">6. 80 TB وإنترنت بطيء.</p>
<button>AzCopy</button>
<button>Storage Explorer</button>
<button>Azure Data Box</button>
<p class="why">نقل بالشحن.</p>
</div>

<div class="mld-quiz" data-answer="0">
<p class="q">7. تفلتر traffic على subnet بالـ IP والـ port.</p>
<button>NSG</button>
<button>Key Vault</button>
<button>Front Door</button>
<p class="why">و Azure Firewall لو محتاج FQDN.</p>
</div>

<div class="mld-quiz" data-answer="2">
<p class="q">8. "minimise blast radius" تبع أنهي مبدأ؟</p>
<button>Verify explicitly</button>
<button>Least privilege</button>
<button>Assume breach</button>
<p class="why">لو افترضت إنك مخترق، هتقسّم وتقلل الضرر.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">9. فين تشوف صيانة مخططة هتأثر على الـ subscription بتاعتك؟</p>
<button>Azure Advisor</button>
<button>Service Health</button>
<button>Resource Health</button>
<p class="why">Resource Health للـ resource الواحد، و Azure status للعالم.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">10. تطبيق قديم عايز LDAP و Kerberos من غير DCs.</p>
<button>Entra ID</button>
<button>Entra Domain Services</button>
<button>Entra Connect</button>
<p class="why">managed domain.</p>
</div>

<div class="mld-quiz" data-answer="0">
<p class="q">11. اقتراحات تقلل التكلفة وتزوّد الـ reliability.</p>
<button>Azure Advisor</button>
<button>Cost Management</button>
<button>Defender for Cloud</button>
<p class="why">Advisor بيغطي 5 مجالات منهم الاتنين.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">12. نقلت app لـ App Service. مين يعمل patching للـ OS؟</p>
<button>إنت</button>
<button>Microsoft</button>
<button>الاتنين</button>
<p class="why">PaaS. إنت على الكود والداتا.</p>
</div>

## 5. يوم الامتحان

- في الـ **yes/no**، كل جملة لوحدها.
- "least administrative effort" = غالباً PaaS أو SaaS.
- الاختيارات فيها **أسماء قديمة**: Azure AD = Entra ID، و Security Center = Defender for Cloud.
- مفيش خصم على الغلط. ماتسيبش حاجة فاضية.

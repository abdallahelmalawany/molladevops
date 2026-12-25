---
tags:
  - Azure
  - AZ-900
  - Cloud
---

# Identity & Access

<span class="exam-tag">AZ-900 · Architecture & services</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Microsoft Entra ID** (كان Azure AD) = مين إنت، في الـ cloud.
    - **MFA** = حاجتين من: تعرفها، معاك، إنت. **SSO** = دخول مرة واحدة.
    - **Conditional Access** = لو كذا، يبقى كذا. محتاج **P1**.
    - تطبيق قديم عايز LDAP؟ **Entra Domain Services**.
    - **Zero Trust**: اتأكد دايماً · أقل صلاحية · افترض إنك مخترق.

## 1. Entra ID

| الاسم القديم | الجديد (2023) |
|---|---|
| Azure Active Directory | **Microsoft Entra ID** |
| Azure AD Connect | **Entra Connect** |
| Azure AD DS | **Entra Domain Services** |

| | Entra ID | Active Directory (on-prem) |
|---|---|---|
| لـ | cloud و web apps | شبكة Windows |
| بيتكلم | OAuth 2.0, OIDC, SAML | Kerberos, NTLM, LDAP |
| الشكل | users و groups | OUs, GPOs, forests |

- **Member** (موظف) و **Guest** (من بره).
- الـ groups: **assigned** أو **dynamic** (قواعد، محتاج P1).
- **Administrative units**: admin على قسم واحد بس.

| License | بيزوّد |
|---|---|
| **Free** | SSO، و MFA بـ security defaults |
| **P1** | **Conditional Access**، dynamic groups، password writeback |
| **P2** | Identity Protection (risk)، **PIM**، access reviews |

### اللي عنده AD قديم

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 240" role="img" aria-label="Hybrid identity">
<marker id="m071" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="80" width="160" height="66" rx="3"/><text class="vz-label" x="100" y="109.5" text-anchor="middle">On-prem AD</text><text class="vz-sub" x="100" y="127.5" text-anchor="middle">ahmed@corp</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="260" y="80" width="180" height="66" rx="3"/><text class="vz-label" x="350" y="109.5" text-anchor="middle">Entra Connect</text><text class="vz-sub" x="350" y="127.5" text-anchor="middle">syncs users + hashes</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="180,113 257,113" marker-end="url(#m071)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="520" y="80" width="180" height="66" rx="3"/><text class="vz-label" x="610" y="109.5" text-anchor="middle">Entra ID</text><text class="vz-sub" x="610" y="127.5" text-anchor="middle">same ahmed@corp</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="440,113 517,113" marker-end="url(#m071)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="520" y="180" width="180" height="46" rx="3"/><text class="vz-label" x="610" y="208" text-anchor="middle">Entra Domain Services</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="610,146 610,177" marker-end="url(#m071)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="260" y="208" text-anchor="middle">LDAP + Kerberos, no domain controllers</text></g>
</svg>
<ol class="mld-captions">
<li>المستخدمين موجودين في الـ AD بتاع الشركة.</li>
<li><b>Entra Connect</b> بينسخهم (والـ password hash) للـ cloud.</li>
<li>نفس الاسم والـ password في المكتب وفي Microsoft 365 و Azure.</li>
<li>app قديم على Azure VM محتاج domain join؟ <b>Entra Domain Services</b> بيديهوله managed.</li>
</ol>
</div>

طرق الدخول: **password hash sync** (الأسهل والموصى بيه)، **pass-through**، **federation** (AD FS).

<div class="mld-quiz" data-answer="2">
<p class="q">تطبيق قديم محتاج LDAP وعايز تنقله Azure من غير domain controllers. تستخدم؟</p>
<button>Entra ID</button>
<button>Entra Connect</button>
<button>Entra Domain Services</button>
<p class="why">Entra ID نفسه مابيتكلمش LDAP ولا Kerberos.</p>
</div>

## 2. تثبت إنك إنت

| Factor | مثال |
|---|---|
| **تعرفها** | password, PIN |
| **معاك** | موبايل، FIDO2 key |
| **إنت** | بصمة، وش |

**MFA** = نوعين **مختلفين**. password + PIN مش MFA. وأضعف طريقة SMS. (Azure دلوقتي **بتفرض MFA** على الـ portal والـ CLI.)

**Passwordless** أأمن وأسهل: Windows Hello · Authenticator · FIDO2 / passkeys · certificates.

**SSO**: دخول واحد لكل حاجة. موظف مشي؟ تقفل account واحد.

**SSPR**: المستخدم يرجّع الـ password بنفسه من غير helpdesk.

## 3. Conditional Access

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 270" role="img" aria-label="Conditional Access decision">
<marker id="m072" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="40" width="170" height="190" rx="3"/><text class="vz-label" x="105" y="97.5" text-anchor="middle">Signals</text><text class="vz-sub" x="105" y="115.5" text-anchor="middle">who</text><text class="vz-sub" x="105" y="133.5" text-anchor="middle">where</text><text class="vz-sub" x="105" y="151.5" text-anchor="middle">which device</text><text class="vz-sub" x="105" y="169.5" text-anchor="middle">which app</text><text class="vz-sub" x="105" y="187.5" text-anchor="middle">risk level</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="280" y="95" width="160" height="80" rx="3"/><text class="vz-label" x="360" y="131.5" text-anchor="middle">Policy</text><text class="vz-sub" x="360" y="149.5" text-anchor="middle">if ... then ...</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="190,135 277,135" marker-end="url(#m072)"/></g>
<g data-only="3"><rect class="vz-box vz-app" x="540" y="30" width="160" height="50" rx="3"/><text class="vz-label" x="620" y="51.5" text-anchor="middle">Allow</text><text class="vz-sub" x="620" y="69.5" text-anchor="middle">office, own laptop</text></g>
<g data-only="3"><polyline class="vz-arrow-accent vz-dash" points="440,115 537,60" marker-end="url(#m072)"/></g>
<g data-only="4"><rect class="vz-box vz-shell" x="540" y="110" width="160" height="50" rx="3"/><text class="vz-label" x="620" y="131.5" text-anchor="middle">Require MFA</text><text class="vz-sub" x="620" y="149.5" text-anchor="middle">from a cafe</text></g>
<g data-only="4"><polyline class="vz-arrow-accent vz-dash" points="440,135 537,135" marker-end="url(#m072)"/></g>
<g data-only="5"><rect class="vz-box vz-kernel" x="540" y="190" width="160" height="50" rx="3"/><text class="vz-label" x="620" y="211.5" text-anchor="middle">Block</text><text class="vz-sub" x="620" y="229.5" text-anchor="middle">blocked country</text></g>
<g data-only="5"><polyline class="vz-arrow-accent vz-dash" points="440,155 537,215" marker-end="url(#m072)"/></g>
</svg>
<ol class="mld-captions">
<li>عند كل دخول فيه <b>signals</b>.</li>
<li>الـ policy بتقيّمهم.</li>
<li>من المكتب وجهاز الشركة؟ اتفضل.</li>
<li>من كافيه؟ أثبت بـ MFA.</li>
<li>من بلد ممنوع أو risk عالي؟ لأ.</li>
</ol>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">عايز MFA للي بره شبكة الشركة بس. تحتاج إيه؟</p>
<button>security defaults</button>
<button>Conditional Access + license P1</button>
<button>NSG</button>
<p class="why">security defaults بتطبّق على الكل من غير شروط.</p>
</div>

## 4. ناس من بره

- **B2B collaboration**: شريك كـ **guest** بـ account شركته.
- **B2B direct connect**: ثقة متبادلة (Teams shared channels).
- **Entra External ID**: login لعملاء الـ app بتاعك. (**Azure AD B2C** مابقاش بيتباع لعملاء جداد من مايو 2025.)

## 5. Zero Trust {#zero-trust}

زمان: جوه الشبكة = موثوق. دلوقتي: **"Never trust, always verify."**

| المبدأ | يعني |
|---|---|
| **Verify explicitly** | اتأكد كل مرة، بكل الـ signals |
| **Least privilege** | أقل صلاحية، ولوقت محدود (JIT / JEA) |
| **Assume breach** | اتصرف كأنك مخترق: قسّم، شفّر، راقب |

الـ RBAC (مين يعمل إيه على resources) في [الدرس 09](09-governance-compliance.md#rbac).

## Exercises

??? question "1. أنهي واحدة MFA؟ (أ) password + سؤال سري (ب) password + كود من Authenticator (ج) بصمة + وش."
    **(ب)** بس. الباقي نوع واحد متكرر.

??? question "2. admin محتاج Global Administrator ساعتين في الشهر."
    **PIM** (P2): يفعّلها وقت الحاجة وبتنتهي لوحدها.

## Quick recap

- [x] Entra ID = cloud identity. Domain Services = LDAP / Kerberos managed. Connect = sync.
- [x] MFA: نوعين مختلفين. Passwordless أحسن.
- [x] Conditional Access: signals ← decision (P1). و PIM (P2).
- [x] B2B guests، و External ID للعملاء.
- [x] Zero Trust: verify, least privilege, assume breach.

## Resources

- [What is Microsoft Entra ID?](https://learn.microsoft.com/entra/fundamentals/whatis) · [Conditional Access](https://learn.microsoft.com/entra/identity/conditional-access/overview) · [Zero Trust](https://learn.microsoft.com/security/zero-trust/zero-trust-overview)

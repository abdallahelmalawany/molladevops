---
tags:
  - Azure
  - AZ-900
  - Cloud
---

# SLAs & Service Lifecycle

!!! abstract "الدرس ده في 30 ثانية"
    - SLA = وعد بنسبة تشغيل. مااتحققش؟ **خصم**، مش تعويض خساير.
    - **99.9%** ≈ 43 دقيقة وقوع في الشهر. **99.99%** ≈ 4 دقايق.
    - خدمتين معتمدين على بعض؟ **اضرب** النسبتين، والنتيجة أقل من الاتنين.
    - **Preview و Free: مفيش SLA.**

## 1. الأرقام

| SLA | Max downtime / month |
|---|---|
| 99% | ~7 h 18 m |
| 99.5% | ~3 h 39 m |
| 99.9% | ~43 m 50 s |
| 99.95% | ~21 m 55 s |
| 99.99% | ~4 m 23 s |
| 99.999% | ~26 s |

| VM | SLA |
|---|---|
| واحدة بـ Premium SSD | 99.9% |
| 2+ في availability set | 99.95% |
| 2+ على zones مختلفة | 99.99% |

## 2. Composite SLA

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 280" role="img" aria-label="Composite SLA">
<marker id="m121" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-app" x="40" y="40" width="160" height="60" rx="3"/><text class="vz-label" x="120" y="66.5" text-anchor="middle">Web app</text><text class="vz-sub" x="120" y="84.5" text-anchor="middle">99.95%</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="300" y="40" width="160" height="60" rx="3"/><text class="vz-label" x="380" y="66.5" text-anchor="middle">SQL Database</text><text class="vz-sub" x="380" y="84.5" text-anchor="middle">99.99%</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="200,70 297,70" marker-end="url(#m121)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="590" y="75" text-anchor="middle">99.94%</text></g>
<g data-only="2"><text class="vz-sub" x="590" y="97" text-anchor="middle">0.9995 x 0.9999</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="40" y="160" width="160" height="60" rx="3"/><text class="vz-label" x="120" y="186.5" text-anchor="middle">Web app</text><text class="vz-sub" x="120" y="204.5" text-anchor="middle">region 2</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="300" y="160" width="160" height="60" rx="3"/><text class="vz-label" x="380" y="186.5" text-anchor="middle">SQL Database</text><text class="vz-sub" x="380" y="204.5" text-anchor="middle">region 2</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="200,190 297,190" marker-end="url(#m121)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="590" y="130" text-anchor="middle">99.99996%</text></g>
<g data-only="3"><text class="vz-sub" x="590" y="152" text-anchor="middle">1 - 0.0006 x 0.0006</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="262" text-anchor="middle">both regions must fail at the same time</text></g>
</svg>
<ol class="mld-captions">
<li>الـ app لوحده 99.95%.</li>
<li>بس محتاج database. الاتنين لازم يشتغلوا: <b>اضرب</b>. بقت 99.94%، أقل من أي واحد فيهم.</li>
<li>نسخة تانية في region تانية؟ لازم الاتنين يقعوا مع بعض. الرقم بيطلع جداً (من غير حساب الـ failover نفسه).</li>
</ol>
</div>

كل حاجة تزوّدها **على التوالي** بتقلل. كل نسخة **على التوازي** بتزوّد.

الـ SLA وعد مالي. إنت محتاج تصميم: **RTO** (ترجع في قد إيه) و **RPO** (تخسر داتا قد إيه).

<div class="mld-quiz" data-answer="1">
<p class="q">99.9% × 99.95% = ؟</p>
<button>99.95%</button>
<button>99.85%</button>
<button>99.9%</button>
<p class="why">0.999 × 0.9995 = 0.9985.</p>
</div>

## 3. عمر الخدمة

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 190" role="img" aria-label="Azure service lifecycle">
<marker id="m122" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="15" y="60" width="150" height="60" rx="3"/><text class="vz-label" x="90" y="86.5" text-anchor="middle">Private preview</text><text class="vz-sub" x="90" y="104.5" text-anchor="middle">by invitation</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="195" y="60" width="150" height="60" rx="3"/><text class="vz-label" x="270" y="86.5" text-anchor="middle">Public preview</text><text class="vz-sub" x="270" y="104.5" text-anchor="middle">no SLA</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="165,90 192,90" marker-end="url(#m122)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="375" y="60" width="150" height="60" rx="3"/><text class="vz-label" x="450" y="86.5" text-anchor="middle">GA</text><text class="vz-sub" x="450" y="104.5" text-anchor="middle">SLA + support</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="345,90 372,90" marker-end="url(#m122)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="555" y="60" width="150" height="60" rx="3"/><text class="vz-label" x="630" y="86.5" text-anchor="middle">Retirement</text><text class="vz-sub" x="630" y="104.5" text-anchor="middle">advance notice</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="525,90 552,90" marker-end="url(#m122)"/></g>
</svg>
<ol class="mld-captions">
<li>ناس مختارة بتجرّب.</li>
<li>الكل يجرّب، بس <b>من غير SLA</b>. ماتحطهاش في production.</li>
<li><b>General Availability</b>: مدعومة رسمياً.</li>
<li>هتتقفل؟ بيبلّغوا قبلها، عادة <b>12 شهر</b>.</li>
</ol>
</div>

تابع: [Azure Updates](https://azure.microsoft.com/updates/)، و retirement workbook في Advisor.

<div class="mld-quiz" data-answer="1">
<p class="q">feature في public preview وقعت وبوّظت production. تطالب بإيه؟</p>
<button>service credits</button>
<button>ولا حاجة</button>
<button>استرداد كامل</button>
<p class="why">الـ previews من غير SLA.</p>
</div>

## Exercises

??? question "1. app = Front Door (99.99) + App Service (99.95) + SQL (99.99). الـ composite؟"
    0.9999 × 0.9995 × 0.9999 ≈ **99.93%** (حوالي 30 دقيقة في الشهر).

??? question "2. الخدمة وقعت وعديت الـ SLA. الفلوس بترجع لوحدها؟"
    لأ. لازم **تطلب** service credits، وهي نسبة من فاتورة الخدمة دي بس.

## Quick recap

- [x] 99.9 = 43 دقيقة · 99.99 = 4 دقايق.
- [x] توالي = اضرب. توازي = يزيد.
- [x] Free و preview من غير SLA.
- [x] private ← public preview ← GA ← retirement.

## Resources

- [SLA documents](https://www.microsoft.com/licensing/docs/view/Service-Level-Agreements-SLA-for-Online-Services) · [Azure updates](https://azure.microsoft.com/updates/)

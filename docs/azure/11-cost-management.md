---
tags:
  - Azure
  - AZ-900
  - Cloud
---

# Cost Management

<span class="exam-tag">AZ-900 · Management & governance</span>

!!! abstract "الدرس ده في 30 ثانية"
    - الداتا **الداخلة** مجاناً غالباً. **الخارجة** بفلوس.
    - ثابت 24/7؟ **Reservation** أو **Savings plan**. ينفع يقف؟ **Spot**.
    - **Pricing calculator** قبل. **Cost Management** بعد.
    - الـ **budget بينبّه بس**. مابيوقفش حاجة.

## 1. بتدفع على إيه؟

| العامل | |
|---|---|
| النوع والحجم | SKU، VM size، tier |
| الاستهلاك | pay-as-you-go ولا التزام |
| الـ region | السعر مختلف |
| **الشبكة** | ingress مجاني غالباً، **egress** وبين regions بفلوس |
| الـ subscription | free, Dev/Test, EA |
| Marketplace | رخص شركات تانية |
| **اللي نسيته** | disk من غير VM، public IP فاضي، snapshots |

## 2. توفّر إزاي؟

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 260" role="img" aria-label="Which discount fits">
<marker id="m111" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="95" width="150" height="60" rx="3"/><text class="vz-label" x="95" y="130" text-anchor="middle">Your VM</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="260" y="15" width="210" height="50" rx="3"/><text class="vz-label" x="365" y="36.5" text-anchor="middle">Reservation</text><text class="vz-sub" x="365" y="54.5" text-anchor="middle">same VM, 1 or 3 years</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,110 257,45" marker-end="url(#m111)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="600" y="45" text-anchor="middle">24/7, never changes</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="260" y="75" width="210" height="50" rx="3"/><text class="vz-label" x="365" y="96.5" text-anchor="middle">Savings plan</text><text class="vz-sub" x="365" y="114.5" text-anchor="middle">fixed spend per hour</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="170,120 257,102" marker-end="url(#m111)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="600" y="105" text-anchor="middle">24/7, sizes change</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-shell" x="260" y="135" width="210" height="50" rx="3"/><text class="vz-label" x="365" y="156.5" text-anchor="middle">Spot</text><text class="vz-sub" x="365" y="174.5" text-anchor="middle">can be evicted</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="170,135 257,160" marker-end="url(#m111)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="600" y="165" text-anchor="middle">batch, can restart</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-shell" x="260" y="195" width="210" height="50" rx="3"/><text class="vz-label" x="365" y="216.5" text-anchor="middle">Auto-shutdown</text><text class="vz-sub" x="365" y="234.5" text-anchor="middle">deallocate at night</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="170,145 257,218" marker-end="url(#m111)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="600" y="225" text-anchor="middle">dev machines</text></g>
</svg>
<ol class="mld-captions">
<li>السؤال: الـ VM دي شغالة إزاي؟</li>
<li>ثابتة ومعروفة سنين: <b>reservation</b>، لحد ~72%.</li>
<li>شغالة دايماً بس النوع بيتغير: <b>savings plan</b>.</li>
<li>شغل ينفع يتقطع: <b>spot</b>.</li>
<li>للتطوير: <b>اقفلها بالليل</b>. 12 ساعة و 5 أيام = وفّرت 64%.</li>
</ol>
</div>

وكمان: **Azure Hybrid Benefit** (رخصك القديمة) · **Dev/Test pricing** · right-sizing من **Advisor** · storage lifecycle · امسح اليتامى.

<div class="mld-quiz" data-answer="2">
<p class="q">render farm بيشتغل بالليل ولو وقف يكمّل من مكانه. أرخص اختيار؟</p>
<button>Reservation</button>
<button>Pay-as-you-go</button>
<button>Spot VMs</button>
<p class="why">بيستحمل الـ eviction.</p>
</div>

## 3. قبل ولا بعد؟

| الأداة | إمتى |
|---|---|
| **Pricing calculator** | **قبل** ما تعمل: تقدير، وتقدر تشاركه |
| **Azure Migrate business case** | مقارنة بـ on-prem (بديل TCO Calculator اللي بقى deprecated) |
| **Cost Management** | **بعد**: اللي اتصرف فعلاً والمتوقع |

جوه Cost Management:

- **Cost analysis**: بالـ service أو RG أو region أو **tag**.
- **Budgets** + alerts. الـ budget **مابيوقفش** الـ resources (إلا لو وصّلته بـ automation بنفسك).
- Alerts: budget · credit · department quota · anomaly.
- **Exports** لـ storage و Power BI.

```bash
az consumption budget create --budget-name monthly-200 --amount 200 \
  --category cost --time-grain monthly \
  --start-date 2026-11-01 --end-date 2027-10-31
```

<div class="mld-quiz" data-answer="1">
<p class="q">عملت budget بـ 100$ والاستهلاك وصل 150$. إيه اللي حصل؟</p>
<button>الـ resources وقفت عند 100</button>
<button>جالك email، وكل حاجة شغالة</button>
<button>الـ subscription اتقفلت</button>
<p class="why">الـ spending limit اللي بيوقف موجود في الـ free / credit subscriptions بس.</p>
</div>

## Exercises

??? question "1. الفاتورة زادت 40% ومحدش عارف ليه."
    Cost analysis ← group by **Service** ثم **Resource** ← قارن بالشهر اللي فات. وبعدها tags علشان المرة الجاية تعرف مين.

??? question "2. احسب: VM بـ 0.10$ في الساعة، 24/7 ضد 12 ساعة × 5 أيام."
    24/7 = 0.10 × 730 = **73$** في الشهر. و 60 ساعة في الأسبوع ≈ 260 ساعة = **26$**.

## Quick recap

- [x] egress بفلوس، ingress غالباً لأ.
- [x] Reservation · Savings plan · Spot · Hybrid Benefit.
- [x] Pricing calculator قبل، Cost Management بعد.
- [x] budget = تنبيه بس.

## Resources

- [Pricing calculator](https://azure.microsoft.com/pricing/calculator/) · [Cost Management](https://learn.microsoft.com/azure/cost-management-billing/cost-management-billing-overview)

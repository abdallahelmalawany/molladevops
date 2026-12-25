---
tags:
  - MLOps
---

# Capstone Project

<span class="exam-tag">Zoomcamp module 7</span>

!!! abstract "الهدف"
    - مشروع واحد **كامل** أقوى في الـ CV من 10 notebooks.
    - داتا **مش التاكسي**، ومشكلة تهمك.
    - model بسيط + نظام محترم. مش العكس.

## 1. تختار إيه؟

3 شروط: داتا بتتجدد مع الوقت · target واضح · تقدر تشرحه في جملة.

| فكرة | الداتا | الصعب فيها |
|---|---|---|
| استهلاك الكهربا بكرة | [UCI](https://archive.ics.uci.edu/) | مواسم |
| توقع إلغاء اشتراك | [Kaggle](https://www.kaggle.com/datasets) | الـ labels بتتأخر |
| جودة الهوا | [OpenAQ](https://openaq.org/) | sensors بتقع |
| **وقت الـ CI pipelines** في شغلك | GitLab / GitHub API | إنت بتعمل الداتا بنفسك |
| **توقع حمل الـ pods** | Prometheus عندك | الأقرب لشغلك كـ DevOps |

آخر اتنين مميزين: محدش غيرك عنده الداتا، وبيحلوا مشكلة إنت فاهمها.

## 2. خطة 4 أسابيع

- [ ] **أسبوع 1**: داتا + `features.py` + baseline + MLflow.
- [ ] **أسبوع 2**: pipeline بـ parameters + registry + tests.
- [ ] **أسبوع 3**: API أو batch + image + CI + نشر.
- [ ] **أسبوع 4**: monitoring + retraining gate + README.

وقفت في الـ model؟ سيبه بسيط وكمّل. النظام هو المشروع.

## 3. بيتقيّم إزاي

الكورس بيقيّم على: وصف المشكلة · cloud أو Kubernetes · tracking **و** registry · orchestration · النشر · monitoring · إن حد تاني يقدر يشغّله · tests و linting و CI/CD. [التفاصيل والدرجات](https://github.com/DataTalksClub/mlops-zoomcamp/tree/main/07-project).

الكورس **self-paced** دلوقتي، ومفيش cohort ميعاده متحدد. فاعمله لنفسك ولـ GitHub بتاعك.

## 4. الـ README

ده اللي هيتقري. بالترتيب:

1. المشكلة في سطرين.
2. رسمة للـ architecture.
3. `make` واحد يشغّل كل حاجة.
4. screenshot: MLflow و Grafana.
5. **قراراتك وليه**: "batch مش API، لأن…".
6. إيه اللي ناقص. الصراحة هنا بتبان خبرة.

<div class="mld-quiz" data-answer="1">
<p class="q">interviewer بيبص 3 دقايق على الـ repo. أكتر حاجة هتفرق؟</p>
<button>الـ accuracy</button>
<button>README واضح، وأمر واحد يشغّله</button>
<button>عدد الـ commits</button>
<p class="why"></p>
</div>

## 5. أسئلة interviews

??? question "الـ model في الـ production دقته نزلت. تعمل إيه؟"
    الداتا سليمة؟ ← drift ولا bug؟ ← أنهي شريحة؟ ← rollback لو فيه ضرر ← تدريب على الحديث + gate. ([13](13-monitoring-and-drift.md) و [15](15-retraining.md))

??? question "الفرق بين data drift و concept drift؟"
    الأول: الـ inputs اتغيرت. التاني: العلاقة بين الـ input والإجابة. والتاني محتاج labels علشان يبان.

??? question "إيه هو training–serving skew، وتمنعه إزاي؟"
    نفس الـ feature بتتحسب بطريقتين. كود واحد مشترك، test يقارن، أو feature store.

??? question "Batch ولا online؟"
    امتى التوقع مطلوب؟ لو ينفع قبلها بساعات ← batch.

??? question "الـ CI/CD بتاع الـ ML بيختلف في إيه؟"
    فيه مسار تاني: model جديد من غير كود جديد. وبيتختبر بالمقارنة مع اللي شغال، ومعاه CT.

??? question "إزاي تعيد تدريب model من سنة؟"
    version ← run ← commit + داتا (DVC أو path ثابت) + lock file + seed.

??? question "Canary نجح بس الـ business مش مبسوط."
    الـ canary بيقول "مااتكسرش". علشان تعرف أحسن للـ business محتاج A/B test بـ metric متفق عليه.

## Resources

- [Zoomcamp project](https://github.com/DataTalksClub/mlops-zoomcamp/tree/main/07-project) · [Made With ML](https://madewithml.com/) · كتاب [Designing Machine Learning Systems](https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/)

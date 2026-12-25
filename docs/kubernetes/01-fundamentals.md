---
tags:
  - Kubernetes
  - CKA
---

# Kubernetes Fundamentals

!!! abstract "الدرس ده في 30 ثانية"
    - Kubernetes بياخد containers كتير ويوزّعها على سيرفرات كتير، ويرجّع اللي يقع.
    - إنت بتكتب **"عايز 3 نسخ"**. هو اللي مسؤول إنهم يفضلوا 3 **على طول**.
    - الفكرة كلها loop واحدة: **observe ← compare ← act**.
    - الـ container مش VM صغيرة: ده process معزول بيشارك الـ kernel.

## 1. المشكلة إيه؟

عندك container شغال بـ `docker run` على سيرفر. السيرفر وقع الساعة 3 الفجر. مين هيشغّله على سيرفر تاني؟ مين هيزوّد النسخ وقت الزحمة؟ مين هيوزّع الـ traffic عليهم؟

**Kubernetes** (اختصارها **K8s**: K وبعدها 8 حروف وبعدها s، وباليوناني "ماسك الدفة") بيعمل ده بدالك.

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 240" role="img" aria-label="From bare metal to Kubernetes">
<marker id="m011" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="70" width="150" height="110" rx="3"/><text class="vz-label" x="95" y="104.5" text-anchor="middle">Bare metal</text><text class="vz-sub" x="95" y="122.5" text-anchor="middle">apps share one OS</text><text class="vz-sub" x="95" y="140.5" text-anchor="middle">they fight over</text><text class="vz-sub" x="95" y="158.5" text-anchor="middle">resources</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="195" y="70" width="150" height="110" rx="3"/><text class="vz-label" x="270" y="104.5" text-anchor="middle">Virtual machines</text><text class="vz-sub" x="270" y="122.5" text-anchor="middle">isolated</text><text class="vz-sub" x="270" y="140.5" text-anchor="middle">a full OS in each</text><text class="vz-sub" x="270" y="158.5" text-anchor="middle">GBs, minutes</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="370" y="70" width="150" height="110" rx="3"/><text class="vz-label" x="445" y="104.5" text-anchor="middle">Containers</text><text class="vz-sub" x="445" y="122.5" text-anchor="middle">share the kernel</text><text class="vz-sub" x="445" y="140.5" text-anchor="middle">MBs, seconds</text><text class="vz-sub" x="445" y="158.5" text-anchor="middle">but hundreds of them!</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="545" y="70" width="155" height="110" rx="3"/><text class="vz-label" x="622.5" y="104.5" text-anchor="middle">Kubernetes</text><text class="vz-sub" x="622.5" y="122.5" text-anchor="middle">places, heals,</text><text class="vz-sub" x="622.5" y="140.5" text-anchor="middle">scales, connects</text><text class="vz-sub" x="622.5" y="158.5" text-anchor="middle">the containers</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,125 192,125" marker-end="url(#m011)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="345,125 367,125" marker-end="url(#m011)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="520,125 542,125" marker-end="url(#m011)"/></g>
</svg>
<ol class="mld-captions">
<li>زمان: كل الـ apps على سيرفر واحد. app ياكل الـ RAM، الباقي يموت.</li>
<li>الـ <b>VMs</b> عزلت كل app، بس كل واحدة شايلة OS كامل. تقيلة وبطيئة.</li>
<li>الـ <b>containers</b> خفيفة وسريعة. فبقى عندك 300 واحد، ومحدش عارف مين فين.</li>
<li><b>Kubernetes</b> هو المدير: يوزّع، ويصلّح، ويكبّر ويصغّر، ويوصّلهم ببعض.</li>
</ol>
</div>

### Container ولا VM؟

| | Virtual machine | Container |
|---|---|---|
| العزل | Guest OS كامل فوق hypervisor | process معزول (namespaces + cgroups) على نفس الـ kernel |
| الحجم | GBs | MBs |
| بيقوم في | دقايق | ثواني |
| كام على السيرفر | قليل | كتير |

الـ image بشكل **OCI** قياسي (Docker أو Podman أو Buildah بيبنوها)، واللي بيشغّلها **container runtime** زي containerd أو CRI-O.

## 2. الفكرة الأساسية: control loop

زي **التكييف**: إنت بتقول 24 درجة، وهو بيقيس، ويقارن، ويشتغل أو يقف. ومابيبطّلش يقيس.

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 260" role="img" aria-label="The reconcile loop">
<marker id="m012" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="30" y="90" width="170" height="70" rx="3"/><text class="vz-label" x="115" y="121.5" text-anchor="middle">Desired state</text><text class="vz-sub" x="115" y="139.5" text-anchor="middle">replicas: 3</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="520" y="90" width="170" height="70" rx="3"/><text class="vz-label" x="605" y="121.5" text-anchor="middle">Actual state</text><text class="vz-sub" x="605" y="139.5" text-anchor="middle">3 Pods running</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="275" y="90" width="170" height="70" rx="3"/><text class="vz-label" x="360" y="121.5" text-anchor="middle">Controller</text><text class="vz-sub" x="360" y="139.5" text-anchor="middle">compare</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="200,125 272,125" marker-end="url(#m012)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="520,125 448,125" marker-end="url(#m012)"/></g>
<g data-only="4"><path d="M591 46L619 74M619 46L591 74" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="605" y="190" text-anchor="middle">a node died: 2 running</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow-accent vz-dash" points="360,160 360,215 605,215 605,163" marker-end="url(#m012)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="480" y="240" text-anchor="middle">difference = 1, create a Pod</text></g>
</svg>
<ol class="mld-captions">
<li>إنت كتبت في YAML: عايز <b>3</b>. ده بيتخزن في etcd.</li>
<li>الواقع: 3 Pods شغالين. تمام.</li>
<li>الـ <b>controller</b> بيقارن الاتنين طول الوقت.</li>
<li>سيرفر وقع وخد Pod معاه. الواقع بقى 2.</li>
<li>الـ controller لقى فرق = 1، فعمل واحد جديد. <b>من غير ما حد يصحى</b>.</li>
</ol>
</div>

إنت عمرك ما بتقوله **إزاي** يشغّل 3. بتقول إن المفروض يكونوا 3، والباقي عليه.

<div class="mld-quiz" data-answer="1">
<p class="q">عندك Deployment بـ <code>replicas: 3</code> ومسحت Pod بإيدك. إيه اللي هيحصل؟</p>
<button>هيفضلوا 2 لحد ما تعمل apply تاني</button>
<button>هيتعمل Pod جديد في ثواني</button>
<button>الـ Deployment كله هيقف</button>
<p class="why">مسحت من **الواقع** مش من الـ desired state. الـ controller هيشوف 2 بدل 3 ويكمّلهم. عايزهم 2 فعلاً؟ غيّر <code>replicas</code>.</p>
</div>

## 3. بيديك إيه؟

| Feature | يعني |
|---|---|
| **Self-healing** | يعيد تشغيل اللي وقع، ويعوّض اللي راح مع node |
| **Scaling** | بإيدك أو أوتوماتيك (HPA) |
| **Service discovery و load balancing** | اسم DNS ثابت لمجموعة Pods بتتغير |
| **Rollouts و rollbacks** | تحديث بالتدريج، وترجع بأمر واحد |
| **Storage** | يركّب disk محلي أو EBS / EFS |
| **Config و Secrets** | تغيّر الإعدادات من غير image جديدة |
| **Batch** | Jobs و CronJobs |
| **Extensible** | CRDs و Operators (Argo CD, Istio, Prometheus…) |

## 4. مين وراه؟

- بدأ في **Google** (متأثر بنظامهم الداخلي **Borg**)، وبقى open source في **2014**.
- من **2015** تحت **CNCF** (جزء من Linux Foundation)، ومعاه Prometheus و Envoy و containerd و Helm و Argo و Cilium و etcd و CoreDNS.
- **مش تبع شركة**: نفس الـ YAML على EKS و GKE و AKS و OpenShift و RKE2 و k3s و kubeadm.
- minor release كل **4 شهور** تقريباً، وكل واحد مدعوم حوالي **14 شهر** (آخر 3 minors).

## Exercises

??? question "1. ليه مانستخدمش `docker run --restart=always` وخلاص؟"
    بيصلّح container على **نفس السيرفر**. لو السيرفر نفسه وقع مفيش حد. وكمان مفيش load balancing بين سيرفرات ولا rolling update ولا service discovery.

??? question "2. نفس الفكرة في Terraform (desired state). إيه الفرق؟"
    Terraform بيقارن **لما إنت تشغّله**. Kubernetes بيقارن **طول الوقت** لوحده.

<div class="mld-quiz" data-answer="1">
<p class="q">الـ containers على نفس السيرفر بيشاركوا إيه؟</p>
<button>الـ filesystem</button>
<button>الـ kernel</button>
<button>الـ IP</button>
<p class="why">كل container ليه filesystem و network و process tree لوحده (namespaces)، بس الـ kernel واحد. وده سبب إن الـ security بتاعتها محتاجة شغل زيادة.</p>
</div>

## Quick recap

- [x] K8s = scheduling + healing + scaling + networking + storage للـ containers.
- [x] Container بيشارك الـ kernel، والـ VM معاها OS كامل.
- [x] Desired state + reconcile loop مابتقفش.
- [x] تحت CNCF، وحوالي 3 releases في السنة.

## Resources

- [Kubernetes overview](https://kubernetes.io/docs/concepts/overview/) · [Release & support policy](https://kubernetes.io/releases/)

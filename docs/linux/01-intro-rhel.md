---
tags:
  - Linux
  - RHCSA
  - RH124
---

# Introduction to Linux & Red Hat Enterprise Linux

<span class="exam-tag">Lesson 01 · RH124</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Linux** هو الـ **kernel** بس — القلب اللي بيكلم الـ hardware.
    - الـ **distribution** هي الـ kernel ومعاه الأدوات والـ package manager والـ installer والـ support.
    - **Open source** معناه إنك تقدر تشوف الكود وتعدله وتوزعه — مش معناه "ببلاش".
    - **RHEL** هي الـ distribution بتاعة Red Hat للشركات: stable، ليها support، وعمرها **10 سنين** لكل major version.
    - الكود بيمشي: **Fedora → CentOS Stream → RHEL**، و Rocky / Alma نسخ متوافقة مع RHEL.

## 1. Linux بيقعد فين في الجهاز؟

أي سيرفر عبارة عن **طبقات** فوق بعض. كل طبقة بتكلم اللي تحتها بس. دوس **play** وتابع الـ request وهو نازل من الـ terminal لحد الـ disk ورجوع:

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 350" role="img" aria-label="Linux layers and how a command travels through them">
  <defs>
    <marker id="ah1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker>
  </defs>
  <g data-step="1" class="keep">
    <rect class="vz-box vz-hw" x="180" y="268" width="520" height="72" rx="12"/>
    <text class="vz-label" x="196" y="290">Hardware</text>
    <g class="vz-mono">
      <rect class="vz-box" x="196" y="300" width="100" height="30" rx="7"/><text class="vz-sub" x="246" y="320" text-anchor="middle">CPU</text>
      <rect class="vz-box" x="320" y="300" width="100" height="30" rx="7"/><text class="vz-sub" x="370" y="320" text-anchor="middle">RAM</text>
      <rect class="vz-box" x="444" y="300" width="100" height="30" rx="7"/><text class="vz-sub" x="494" y="320" text-anchor="middle">Disk</text>
      <rect class="vz-box" x="568" y="300" width="116" height="30" rx="7"/><text class="vz-sub" x="626" y="320" text-anchor="middle">Network card</text>
    </g>
  </g>
  <g data-step="2" class="keep">
    <rect class="vz-box vz-kernel" x="180" y="178" width="520" height="78" rx="12"/>
    <text class="vz-label" x="196" y="202">Linux kernel</text>
    <text class="vz-sub" x="196" y="226">processes · memory · file systems · drivers · networking · security</text>
    <text class="vz-sub" x="196" y="245">the only layer that talks to the hardware directly</text>
  </g>
  <g data-step="3" class="keep">
    <rect class="vz-box vz-shell" x="180" y="104" width="520" height="62" rx="12"/>
    <text class="vz-label" x="196" y="128">Shell + system tools &amp; libraries</text>
    <text class="vz-sub vz-mono" x="196" y="152">bash · ls · cp · systemd · glibc · dnf</text>
  </g>
  <g data-step="4" class="keep">
    <rect class="vz-box vz-app" x="180" y="30" width="520" height="62" rx="12"/>
    <text class="vz-label" x="196" y="54">Applications</text>
    <text class="vz-sub vz-mono" x="196" y="78">nginx · PostgreSQL · Python · your app</text>
  </g>
  <g data-step="5" class="keep">
    <circle cx="80" cy="120" r="20" class="vz-box"/>
    <path d="M42,190 Q80,140 118,190 Z" class="vz-box"/>
    <text class="vz-label" x="80" y="214" text-anchor="middle">You</text>
    <rect class="vz-chip" x="30" y="228" width="100" height="24" rx="6"/>
    <text class="vz-chip-text vz-mono" x="80" y="245" text-anchor="middle">$ ls /etc</text>
  </g>
  <g data-only="5">
    <path class="vz-arrow-accent vz-dash" d="M130,170 C160,150 170,140 196,135" marker-end="url(#ah1)"/>
    <circle r="7" class="vz-packet"><animateMotion dur="1.4s" begin="indefinite" fill="freeze" path="M130,170 C160,150 170,140 196,135"/></circle>
  </g>
  <g data-only="6">
    <path class="vz-arrow-accent vz-dash" d="M440,166 L440,190" marker-end="url(#ah1)"/>
    <circle r="7" class="vz-packet"><animateMotion dur="1.2s" begin="indefinite" fill="freeze" path="M440,150 L440,195"/></circle>
    <rect class="vz-chip" x="452" y="158" width="190" height="22" rx="6"/>
    <text class="vz-chip-text vz-mono" x="547" y="173" text-anchor="middle">system call: openat()</text>
  </g>
  <g data-only="7">
    <path class="vz-arrow-accent vz-dash" d="M494,250 L494,298" marker-end="url(#ah1)"/>
    <circle r="7" class="vz-packet"><animateMotion dur="1.2s" begin="indefinite" fill="freeze" path="M494,235 L494,300"/></circle>
    <rect class="vz-chip" x="508" y="262" width="150" height="22" rx="6"/>
    <text class="vz-chip-text vz-mono" x="583" y="277" text-anchor="middle">disk driver reads</text>
  </g>
  <g data-only="8">
    <path class="vz-arrow-accent vz-dash" d="M494,300 L494,140 C380,130 200,140 130,175" marker-end="url(#ah1)"/>
    <circle r="7" class="vz-packet"><animateMotion dur="2s" begin="indefinite" fill="freeze" path="M494,300 L494,140 C380,130 200,140 130,175"/></circle>
    <rect class="vz-chip" x="20" y="262" width="122" height="54" rx="6"/>
    <text class="vz-chip-text vz-mono" x="30" y="280">hosts</text>
    <text class="vz-chip-text vz-mono" x="30" y="295">passwd</text>
    <text class="vz-chip-text vz-mono" x="30" y="310">ssh/ …</text>
  </g>
</svg>
<ol class="mld-captions">
<li>تحت خالص: الـ <b>hardware</b> — CPU و RAM و Disk و Network card. لوحده مايعرفش يعمل حاجة.</li>
<li>فوقه الـ <b>Linux kernel</b>: بيدير الـ processes والـ memory والـ disks والـ network. هو الوحيد المسموح له يكلم الـ hardware.</li>
<li>فوقه الـ <b>shell</b> (زي <code>bash</code>) والأدوات والـ libraries: دي الحاجات اللي إنت بتستخدمها كل يوم.</li>
<li>وفوق الكل الـ <b>applications</b>: الـ web server والـ database والـ app بتاعتك.</li>
<li>إنت كتبت <code>ls /etc</code> في الـ terminal. الـ <b>shell</b> هو اللي استلم الأمر.</li>
<li><code>ls</code> مايقدرش يقرا الـ disk بنفسه، فبيطلب من الـ kernel عن طريق <b>system call</b>. ده الباب الوحيد بين الـ user space والـ kernel.</li>
<li>الـ kernel بيكلم الـ <b>disk driver</b>، والـ driver بيقرا محتوى الفولدر من الـ disk.</li>
<li>النتيجة بترجع لفوق لحد ما تظهر قدامك في الـ terminal. كل أمر بتكتبه بيعمل الرحلة دي.</li>
</ol>
</div>

**ليه يهمك كـ sysadmin؟** لما حاجة تقع، أول سؤال: المشكلة في أنهي طبقة؟ app واقف؟ ولا الـ kernel مش شايف الـ disk؟ ولا الـ hardware نفسه؟ التفكير بالطبقات ده هيوفر عليك ساعات troubleshooting.

## 2. Kernel ولا Operating System؟

اسم **Linux** في الأصل اسم الـ **kernel** بس. كتبه **Linus Torvalds** سنة **1991**، وكان محتاج أدوات حواليه علشان يبقى نظام تشغيل كامل. الأدوات دي (الـ shell، `ls`، `cp`، الـ compiler…) أغلبها جاية من مشروع **GNU**.

> **تشبيه:** الـ kernel زي **موتور العربية**. مهم جداً، بس محدش بيسوق موتور. الـ **distribution** هي العربية كاملة: موتور + كرسي + دركسيون + ضمان من التوكيل.

<div class="mld-stepper" data-interval="2600">
<svg viewBox="0 0 720 250" role="img" aria-label="Building a Linux distribution from parts">
  <rect class="vz-box" x="20" y="20" width="680" height="210" rx="16" stroke-dasharray="8 6"/>
  <text class="vz-sub" x="36" y="44">Linux distribution (e.g. RHEL)</text>
  <g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="290" y="95" width="140" height="70" rx="12"/><text class="vz-label" x="360" y="126" text-anchor="middle">Linux</text><text class="vz-label" x="360" y="146" text-anchor="middle">kernel</text></g>
  <g data-step="2" class="keep"><rect class="vz-box vz-shell" x="60" y="60" width="190" height="56" rx="10"/><text class="vz-label" x="155" y="84" text-anchor="middle">GNU tools + shell</text><text class="vz-sub vz-mono" x="155" y="104" text-anchor="middle">bash · coreutils · glibc</text></g>
  <g data-step="3" class="keep"><rect class="vz-box vz-shell" x="470" y="60" width="190" height="56" rx="10"/><text class="vz-label" x="565" y="84" text-anchor="middle">Package manager</text><text class="vz-sub vz-mono" x="565" y="104" text-anchor="middle">rpm · dnf</text></g>
  <g data-step="4" class="keep"><rect class="vz-box vz-app" x="60" y="146" width="190" height="56" rx="10"/><text class="vz-label" x="155" y="170" text-anchor="middle">Installer + services</text><text class="vz-sub vz-mono" x="155" y="190" text-anchor="middle">Anaconda · systemd</text></g>
  <g data-step="5" class="keep"><rect class="vz-box vz-app" x="470" y="146" width="190" height="56" rx="10"/><text class="vz-label" x="565" y="170" text-anchor="middle">Support + updates</text><text class="vz-sub" x="565" y="190" text-anchor="middle">security fixes · 10-year life cycle</text></g>
</svg>
<ol class="mld-captions">
<li>نبدأ بالـ <b>kernel</b>: القلب. لوحده مش نظام تشغيل تقدر تشتغل عليه.</li>
<li>نزوّد <b>GNU tools</b> والـ shell: الأوامر اللي بتكتبها كل يوم والـ libraries اللي البرامج بتعتمد عليها.</li>
<li>نزوّد <b>package manager</b>: تسطّب وتحدّث وتشيل برامج بأمر واحد (<code>dnf</code> في RHEL).</li>
<li>نزوّد <b>installer</b> وsystem services: تسطيب النظام وتشغيل الـ services وقت الـ boot.</li>
<li>ونزوّد <b>support و updates</b>: مين بيصلح الـ security bugs ولحد إمتى. كل ده مع بعض = <b>distribution</b>.</li>
</ol>
</div>

## 3. Open source: يعني إيه بالظبط؟

**Open source** = الكود متاح، ومن حقك تـ:

1. **تشغّله** لأي غرض.
2. **تقرا الكود** وتفهم بيعمل إيه.
3. **تعدّله**.
4. **توزّعه** بتعديلاتك أو من غيرها.

| نوع الـ license | الفكرة | أمثلة |
|---|---|---|
| **Copyleft** | لو وزعت نسخة معدلة، لازم تفضل open source بنفس الـ license | GPL — الـ Linux kernel نفسه (GPLv2) |
| **Permissive** | تقدر تاخد الكود في منتج مقفول، بشرط تحافظ على الـ copyright notice | MIT, Apache 2.0, BSD |

!!! warning "Open source ≠ ببلاش"
    Red Hat بتبيع **subscription** مش الكود. اللي بتدفع فيه: **support**، و **security updates** مختبرة، و **certifications** (الـ hardware والـ software متجربين عليها)، والـ **life cycle** الطويل. الكود نفسه مفتوح لأي حد.

## 4. الـ distributions: عيلتين أساسيتين

<div class="mld-quiz" data-answer="1">
<p class="q">قبل ما تكمل: Ubuntu و RHEL بيستخدموا نفس الـ kernel. إيه أكبر فرق هتحسه كـ sysadmin؟</p>
<button>شكل الـ desktop</button>
<button>الـ package manager وشكل الـ packages (apt / .deb مقابل dnf / .rpm)</button>
<button>إن Ubuntu مش Linux</button>
<p class="why">الاتنين Linux بنفس الـ kernel تقريباً. الفرق اليومي في الـ <b>package manager</b> (<code>apt</code> مقابل <code>dnf</code>)، وأماكن بعض ملفات الـ config، والـ release cycle، والـ support.</p>
</div>

=== "Red Hat family"

    | Distro | لمين |
    |---|---|
    | **RHEL** | الشركات: stable، support، 10 سنين |
    | **Fedora** | أحدث features، بيتحدث كل ~6 شهور |
    | **CentOS Stream** | النسخة اللي جاية من RHEL — تشوف التغييرات بدري |
    | **Rocky Linux / AlmaLinux** | متوافقين مع RHEL ومن غير subscription |

    Packages بصيغة **`.rpm`** والأداة **`dnf`**:

    <div class="mld-term" data-title="RHEL 9">
    <pre class="cmd">sudo dnf install -y httpd</pre>
    <pre class="out">Updating Subscription Management repositories.
    Dependencies resolved.
    Installing: httpd  x86_64  2.4.62-4.el9  rhel-9-for-x86_64-appstream-rpms
    Complete!</pre>
    <pre class="cmd">rpm -q httpd</pre>
    <pre class="out">httpd-2.4.62-4.el9.x86_64</pre>
    </div>

=== "Debian family"

    | Distro | لمين |
    |---|---|
    | **Debian** | stable جداً، community بالكامل |
    | **Ubuntu** | أشهر distro في الـ cloud والـ desktops، شركة Canonical |

    Packages بصيغة **`.deb`** والأداة **`apt`**:

    <div class="mld-term" data-title="Ubuntu" data-prompt="ubuntu@server:~$">
    <pre class="cmd">sudo apt install -y nginx</pre>
    <pre class="out">Reading package lists... Done
    Setting up nginx (1.24.0-2ubuntu7) ...</pre>
    </div>

=== "Others"

    | Distro | لمين |
    |---|---|
    | **SUSE / openSUSE** | شركات (خصوصاً أوروبا)، أداة `zypper` |
    | **Alpine** | صغير جداً (~5 MB) — مشهور في الـ container images |
    | **Arch** | rolling release، للناس اللي بتحب تبني كل حاجة بنفسها |

!!! note "الأرقام في الـ terminals"
    الـ versions اللي في الأمثلة **للتوضيح** — عندك هتلاقي أرقام مختلفة حسب الـ minor release.

## 5. الكود بيمشي إزاي: Fedora → CentOS Stream → RHEL

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 270" role="img" aria-label="Upstream flow from community projects to Fedora, CentOS Stream, RHEL and rebuilds">
  <defs>
    <marker id="ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker>
  </defs>
  <g data-step="1" class="keep"><rect class="vz-box" x="20" y="100" width="130" height="70" rx="12"/><text class="vz-label" x="85" y="130" text-anchor="middle">Upstream</text><text class="vz-sub" x="85" y="150" text-anchor="middle">kernel.org, GNOME…</text></g>
  <g data-step="2" class="keep">
    <path class="vz-arrow vz-dash" d="M150,135 L196,135" marker-end="url(#ah2)"/>
    <rect class="vz-box vz-shell" x="200" y="100" width="130" height="70" rx="12"/><text class="vz-label" x="265" y="130" text-anchor="middle">Fedora</text><text class="vz-sub" x="265" y="150" text-anchor="middle">new every ~6 months</text>
  </g>
  <g data-step="3" class="keep">
    <path class="vz-arrow vz-dash" d="M330,135 L376,135" marker-end="url(#ah2)"/>
    <rect class="vz-box vz-shell" x="380" y="100" width="140" height="70" rx="12"/><text class="vz-label" x="450" y="130" text-anchor="middle">CentOS Stream</text><text class="vz-sub" x="450" y="150" text-anchor="middle">next RHEL, in public</text>
  </g>
  <g data-step="4" class="keep">
    <path class="vz-arrow vz-dash" d="M520,135 L566,135" marker-end="url(#ah2)"/>
    <rect class="vz-box vz-kernel" x="570" y="100" width="130" height="70" rx="12"/><text class="vz-label" x="635" y="130" text-anchor="middle">RHEL</text><text class="vz-sub" x="635" y="150" text-anchor="middle">stable · supported</text>
  </g>
  <g data-step="5" class="keep">
    <path class="vz-arrow vz-dash" d="M635,170 L635,206" marker-end="url(#ah2)"/>
    <rect class="vz-box vz-app" x="540" y="210" width="160" height="48" rx="12"/><text class="vz-label" x="620" y="232" text-anchor="middle">Rocky · Alma</text><text class="vz-sub" x="620" y="250" text-anchor="middle">RHEL-compatible rebuilds</text>
  </g>
  <g data-step="6" class="keep">
    <path class="vz-arrow-accent vz-dash" d="M635,100 C600,30 120,30 85,98" marker-end="url(#ah2)"/>
    <text class="vz-sub" x="360" y="40" text-anchor="middle">bug fixes flow back upstream</text>
  </g>
</svg>
<ol class="mld-captions">
<li>كل حاجة بتبدأ في الـ <b>upstream projects</b>: الـ Linux kernel، GNOME، Python… مشاريع open source بيشتغل عليها آلاف الناس.</li>
<li><b>Fedora</b> بتاخد أحدث نسخ منهم وبتطلع release جديد كل ~6 شهور. ده المعمل اللي الـ features الجديدة بتتجرب فيه.</li>
<li><b>CentOS Stream</b> هي الـ RHEL الجاية وهي بتتبني قدام الكل: بتشوف التغييرات قبل ما تنزل في RHEL.</li>
<li><b>RHEL</b>: الشركات بتاخدها stable، متجربة، وعليها support لمدة 10 سنين.</li>
<li><b>Rocky Linux</b> و <b>AlmaLinux</b> بيطلعوا distributions متوافقة مع RHEL — مفيدين للتدريب وللسيرفرات اللي مش محتاجة support من Red Hat.</li>
<li>والإصلاحات بترجع لـ <b>upstream</b>، فكل الـ distributions بتستفيد. ده الـ open source model.</li>
</ol>
</div>

!!! info "حصل إيه لـ CentOS Linux؟"
    زمان CentOS كانت **rebuild مجاني لـ RHEL** (downstream). Red Hat وقفت CentOS Linux (آخر واحدة **CentOS 7** خلصت في **30 June 2024**)، وبقى فيه **CentOS Stream** بس، اللي بقت **upstream** لـ RHEL. علشان كده ظهرت Rocky Linux و AlmaLinux.

## 6. RHEL versions & life cycle

كل **major version** (8، 9، 10) بتعيش **10 سنين**: أول 5 سنين **Full Support** (features جديدة + fixes)، وبعدها 5 سنين **Maintenance** (security و bug fixes بس). وتقدر تشتري **ELS** (Extended Life-cycle Support) لـ 4 سنين زيادة.

<div class="mld-stepper" data-interval="2800">
<svg viewBox="0 0 720 230" role="img" aria-label="RHEL 8, 9 and 10 life cycle timeline">
  <g class="vz-sub">
    <line x1="110" y1="190" x2="714" y2="190" class="vz-arrow"/>
    <text x="110" y="210" text-anchor="middle">2019</text><text x="228" y="210" text-anchor="middle">2023</text><text x="346" y="210" text-anchor="middle">2027</text>
    <text x="464" y="210" text-anchor="middle">2031</text><text x="582" y="210" text-anchor="middle">2035</text><text x="700" y="210" text-anchor="middle">2039</text>
  </g>
  <g data-step="1" class="keep">
    <text class="vz-label" x="20" y="52">RHEL 8</text>
    <rect x="121.8" y="36" width="147.5" height="24" rx="5" class="vz-box vz-kernel"/>
    <rect x="269.3" y="36" width="147.5" height="24" rx="5" class="vz-box vz-shell"/>
    <rect x="416.8" y="36" width="118.0" height="24" rx="5" class="vz-box" stroke-dasharray="5 4"/>
  </g>
  <g data-step="2" class="keep">
    <text class="vz-label" x="20" y="102">RHEL 9</text>
    <rect x="210.3" y="86" width="147.5" height="24" rx="5" class="vz-box vz-kernel"/>
    <rect x="357.8" y="86" width="147.5" height="24" rx="5" class="vz-box vz-shell"/>
    <rect x="505.3" y="86" width="118.0" height="24" rx="5" class="vz-box" stroke-dasharray="5 4"/>
  </g>
  <g data-step="3" class="keep">
    <text class="vz-label" x="20" y="152">RHEL 10</text>
    <rect x="298.8" y="136" width="147.5" height="24" rx="5" class="vz-box vz-kernel"/>
    <rect x="446.3" y="136" width="147.5" height="24" rx="5" class="vz-box vz-shell"/>
    <rect x="593.8" y="136" width="118.0" height="24" rx="5" class="vz-box" stroke-dasharray="5 4"/>
  </g>
  <g data-step="4" class="keep">
    <line x1="344.5" y1="24" x2="344.5" y2="192" class="vz-arrow-accent vz-dash"/>
    <rect class="vz-chip" x="306.5" y="2" width="76" height="20" rx="5"/><text class="vz-chip-text" x="344.5" y="16" text-anchor="middle">Dec 2026</text>
  </g>
</svg>
<ol class="mld-captions">
<li><b>RHEL 8</b> (May 2019): Full Support خلص May 2024، والـ Maintenance لحد May 2029، والـ ELS لحد 2033. <span style="opacity:.75">(أحمر = Full · أزرق = Maintenance · متقطع = ELS)</span></li>
<li><b>RHEL 9</b> (May 2022): Full Support لحد May 2027، وMaintenance لحد May 2032 — ده الـ version اللي الـ playlist شغالة عليه.</li>
<li><b>RHEL 10</b> (May 2025): Full Support لحد May 2030، وMaintenance لحد May 2035 — والـ RH124 الحالي من Red Hat مبني عليه.</li>
<li>النهارده (Dec 2026): التلاتة لسه عليهم support. اللي بتتعلمه في الكورس ده (أوامر، users، permissions، services، networking) هو هو تقريباً في 8 و 9 و 10.</li>
</ol>
</div>

| Version | Released | Full Support لحد | Maintenance لحد | Kernel series |
|---|---|---|---|---|
| RHEL 8 | May 2019 | May 2024 ✔ خلص | May 2029 | 4.18 |
| RHEL 9 | May 2022 | May 2027 | May 2032 | 5.14 |
| RHEL 10 | May 2025 | May 2030 | May 2035 | 6.12 |

Minor releases (9.4، 9.6، 10.1…) بتنزل تقريباً **كل 6 شهور** جوه نفس الـ major version، والـ apps بتفضل شغالة عادي من minor للتاني.

## 7. أول نظرة على سيرفر RHEL

أول حاجة بتعملها لما تدخل على أي سيرفر: **أنا فين؟ ده إيه؟**

<div class="mld-term" data-title="student@servera — first look">
<pre class="cmd">cat /etc/redhat-release</pre>
<pre class="out">Red Hat Enterprise Linux release 9.6 (Plow)</pre>
<pre class="cmd">uname -r</pre>
<pre class="out">5.14.0-570.12.1.el9_6.x86_64</pre>
<pre class="note">5.14.0 = kernel series · el9_6 = built for RHEL 9.6 · x86_64 = architecture</pre>
<pre class="cmd">hostnamectl</pre>
<pre class="out"> Static hostname: servera.lab.example.com
Operating System: Red Hat Enterprise Linux 9.6 (Plow)
          Kernel: Linux 5.14.0-570.12.1.el9_6.x86_64
    Architecture: x86-64</pre>
</div>

| Command | بيقولك إيه |
|---|---|
| `cat /etc/redhat-release` | الـ distro والـ version (و `/etc/os-release` في أي distro) |
| `uname -r` | الـ kernel version |
| `hostnamectl` | اسم الجهاز + الـ OS + الـ kernel + الـ architecture في مكان واحد |

## 8. تجهّز الـ lab بتاعك

| Option | إزاي | ملاحظة |
|---|---|---|
| **RHEL مجاناً** | [Red Hat Developer Subscription for Individuals](https://developers.redhat.com/articles/faqs-no-cost-red-hat-enterprise-linux) | مجاني لحد **16 جهاز** (physical أو virtual) — نفس الـ RHEL الحقيقي |
| **Rocky / AlmaLinux** | download ISO وسطّب على VM | متوافقين مع RHEL، مفيش registration |
| **VM على اللابتوب** | VirtualBox، VMware، Hyper-V، أو KVM (virt-manager) على Linux | 2 vCPU، 2–4 GB RAM، 20 GB disk كفاية |
| **Cloud** | RHEL image على AWS / Azure / GCP | بتدفع بالساعة — اقفله لما تخلص |

!!! tip "نصيحة للـ RHCSA"
    اعمل **VM أو اتنين** (مثلاً `servera` و `serverb`) وخد **snapshot** بعد التسطيب. أي حاجة تبوظ وانت بتتعلم؟ ارجع للـ snapshot في ثانية.

## Exercises

<div class="mld-quiz" data-answer="0">
<p class="q">"Linux" بالمعنى الدقيق يعني إيه؟</p>
<button>الـ kernel بس</button>
<button>نظام التشغيل كامل بكل أدواته</button>
<button>شركة Red Hat</button>
<p class="why">Linux = الـ <b>kernel</b> اللي كتبه Linus Torvalds. النظام الكامل (kernel + GNU tools + package manager + …) اسمه <b>distribution</b>.</p>
</div>

<div class="mld-quiz" data-answer="2">
<p class="q">أنهي واحدة بتشوف فيها التغييرات اللي جاية في RHEL قبل ما تنزل؟</p>
<button>Rocky Linux</button>
<button>Ubuntu</button>
<button>CentOS Stream</button>
<p class="why"><b>CentOS Stream</b> بقت upstream لـ RHEL: النسخة الجاية بتتبني فيها قدام الكل. Rocky و Alma downstream (بييجوا بعد RHEL).</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">شركة عايزة تشغّل RHEL 9 لحد سنة 2031. ينفع؟</p>
<button>لأ، RHEL 9 خلص</button>
<button>أيوه، عليه Maintenance Support لحد May 2032</button>
<button>أيوه، بس لازم تشتري ELS</button>
<p class="why">RHEL 9: Full Support لحد May 2027 وMaintenance لحد May 2032 — يعني security fixes لحد 2032 من غير ELS.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">الـ GPL license معناها إيه لو عدلت الكود ووزعته؟</p>
<button>تقدر تقفل الكود وتبيعه</button>
<button>لازم النسخة المعدلة تفضل open source بنفس الـ license</button>
<button>ممنوع تعدل أصلاً</button>
<p class="why">الـ GPL <b>copyleft</b>: التوزيع المعدل لازم يفضل GPL. الـ permissive licenses (MIT، Apache) هي اللي بتسمح تقفله.</p>
</div>

**عملي:** سطّب RHEL (أو Rocky) على VM، وشغّل الـ 3 أوامر بتوع [الجزء 7](#7-rhel)، وقارن الـ kernel version عندك بالجدول.

## Quick recap

- [x] **Linux = kernel**؛ الـ **distribution** = kernel + tools + package manager + installer + support.
- [x] الطبقات: hardware ← kernel ← shell & tools ← applications؛ الـ apps بتكلم الـ kernel بـ **system calls**.
- [x] **Open source** = تشغّل، تقرا، تعدّل، توزّع — و**مش** معناه ببلاش. GPL = copyleft، MIT/Apache = permissive.
- [x] عيلة Red Hat (`rpm`/`dnf`) وعيلة Debian (`deb`/`apt`).
- [x] **Fedora → CentOS Stream → RHEL**، و Rocky / Alma rebuilds متوافقة.
- [x] كل RHEL major = **10 سنين** (5 Full + 5 Maintenance) + ELS اختياري.
- [x] أول أوامر: `cat /etc/redhat-release`، `uname -r`، `hostnamectl`.

## Resources

- الفيديو: [RedHat Linux System Administration I (RHCSA) — playlist](https://www.youtube.com/playlist?list=PLvbyo73L4vfvxbFgbbCSNNWqO1HGvrws9)
- Red Hat — [RH124: Red Hat System Administration I (outline)](https://www.redhat.com/en/services/training/rh124-red-hat-system-administration-i?section=outline)
- Red Hat — [Red Hat Enterprise Linux Life Cycle](https://access.redhat.com/support/policy/updates/errata) · [endoflife.date/rhel](https://endoflife.date/rhel)
- Red Hat Developer — [No-cost RHEL for individuals (FAQ)](https://developers.redhat.com/articles/faqs-no-cost-red-hat-enterprise-linux)
- [CentOS Stream](https://www.centos.org/centos-stream/) · [Fedora](https://fedoraproject.org/) · [Rocky Linux](https://rockylinux.org/) · [AlmaLinux](https://almalinux.org/)
- Open Source Initiative — [The Open Source Definition](https://opensource.org/osd) · GNU — [What is Free Software?](https://www.gnu.org/philosophy/free-sw.html)
- The Linux Foundation — [Linux kernel](https://www.kernel.org/)

Next: [02 · Command line](02-command-line.md)

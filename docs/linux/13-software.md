---
tags:
  - Linux
  - RHCSA
  - RH124
---

# Installing & Updating Software

<span class="exam-tag">Lesson 13 · RH124</span>

!!! abstract "الدرس ده في 30 ثانية"
    - البرامج في RHEL بتيجي في packages بصيغة **`.rpm`**.
    - **`rpm`** بيتعامل مع package واحدة، و **`dnf`** بيجيب الـ package **والـ dependencies** من الـ repositories.
    - الجهاز لازم يبقى **registered** علشان يوصل للـ repos بتاعة Red Hat.
    - `dnf provides` بيقولك الملف أو الأمر ده في أنهي package.
    - سطّبت حاجة وندمت؟ `dnf history undo`.

## 1. `dnf install` بيعمل إيه بالظبط؟

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 250" role="img" aria-label="What dnf install does">
  <defs><marker id="l13a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep"><rect class="vz-chip" x="15" y="92" width="170" height="30" rx="8"/><text class="vz-chip-text vz-mono" x="100" y="111" text-anchor="middle">dnf install httpd</text></g>
  <g data-step="2" class="keep"><path class="vz-arrow vz-dash" d="M185,107 L246,60" marker-end="url(#l13a)"/><rect class="vz-box vz-shell" x="250" y="20" width="200" height="66" rx="12"/><text class="vz-label" x="350" y="48" text-anchor="middle">Repositories</text><text class="vz-sub" x="350" y="70" text-anchor="middle">BaseOS · AppStream</text></g>
  <g data-step="3" class="keep"><rect class="vz-box" x="250" y="110" width="200" height="88" rx="12"/><text class="vz-label" x="350" y="134" text-anchor="middle">Dependencies</text><text class="vz-sub vz-mono" x="350" y="154" text-anchor="middle">httpd-core  apr</text><text class="vz-sub vz-mono" x="350" y="172" text-anchor="middle">mod_http2  mailcap</text></g>
  <g data-step="4" class="keep"><path class="vz-arrow vz-dash" d="M450,110 L506,110" marker-end="url(#l13a)"/><rect class="vz-box vz-kernel" x="510" y="76" width="195" height="66" rx="12"/><text class="vz-label" x="607" y="104" text-anchor="middle">GPG signature check</text><text class="vz-sub" x="607" y="126" text-anchor="middle">really from Red Hat?</text></g>
  <g data-step="5" class="keep"><path class="vz-arrow vz-dash" d="M607,142 L607,176" marker-end="url(#l13a)"/><rect class="vz-box vz-app" x="510" y="180" width="195" height="56" rx="12"/><text class="vz-label" x="607" y="204" text-anchor="middle">Installed</text><text class="vz-sub" x="607" y="224" text-anchor="middle">files + RPM database</text></g>
</svg>
<ol class="mld-captions">
<li>كتبت الأمر.</li>
<li>dnf بيبص في الـ <b>repositories</b> المتفعّلة على أحدث نسخة من <code>httpd</code>.</li>
<li>بيحسب كل الـ <b>dependencies</b> ويوريك اللستة قبل ما يعمل أي حاجة. ده اللي <code>rpm</code> لوحده مابيعملهوش.</li>
<li>بيتأكد من <b>التوقيع</b> (GPG): الـ package فعلاً من المصدر ده ومحدش لعب فيها.</li>
<li>بينزّل الملفات في أماكنها ويسجّل كل حاجة في الـ <b>RPM database</b> — علشان كده يقدر يحدّث ويشيل نضيف بعدين.</li>
</ol>
</div>

### اسم الـ package

```text
httpd - 2.4.62 - 4.el9 . x86_64 .rpm
  │       │        │        └ architecture  (noarch = any)
  │       │        └ release (el9 = built for RHEL 9)
  │       └ version
  └ name
```

## 2. سجّل الجهاز

```bash
sudo subscription-manager register       # asks for your Red Hat account
sudo subscription-manager status
sudo dnf repolist
```

ده في RHEL بس. Rocky و Alma مش محتاجين registration. و `sudo rhc connect` بيسجل ويوصّل بـ Red Hat Insights في أمر واحد.

RHEL فيه 2 repos أساسيين:

- **BaseOS**: أساس النظام، support لكل عمر الـ version.
- **AppStream**: الـ apps واللغات والـ databases، وممكن بأكتر من version.

## 3. `dnf` كل يوم

<div class="mld-term" data-title="dnf" data-prompt="[root@servera ~]#">
<pre class="cmd">dnf provides /usr/bin/dig</pre>
<pre class="out">bind-utils-32:9.16.23-29.el9.x86_64 : Utilities for querying DNS name servers
Repo        : rhel-9-for-x86_64-appstream-rpms
Matched from:
Filename    : /usr/bin/dig</pre>
<pre class="note">"command not found"? ask dnf which package has it</pre>
<pre class="cmd">dnf install -y bind-utils</pre>
<pre class="out">Installed:
  bind-utils-32:9.16.23-29.el9.x86_64
Complete!</pre>
<pre class="cmd">dnf history</pre>
<pre class="out">ID | Command line           | Date and time    | Action(s) | Altered
----------------------------------------------------------------------
 5 | install -y bind-utils  | 2026-12-24 13:05 | Install   |    5
 4 | install -y httpd       | 2026-12-24 12:00 | Install   |   11</pre>
<pre class="cmd">dnf history undo 5 -y</pre>
<pre class="out">Removed:
  bind-utils-32:9.16.23-29.el9.x86_64
Complete!</pre>
</div>

| Command | بيعمل إيه |
|---|---|
| `dnf search web server` | دوّر بالاسم والوصف |
| `dnf info httpd` | تفاصيل قبل التسطيب |
| `dnf list installed` / `list 'http*'` | المتسطب / بـ pattern |
| `dnf install` / `remove` | سطّب / شيل |
| `dnf update` | حدّث كل حاجة (أو package معينة) |
| `dnf update --security` | الـ security fixes بس |
| `dnf check-update` | إيه المتاح من غير ما يسطّب |
| `dnf group list` / `group install "Development Tools"` | مجموعة packages مع بعض |
| `dnf history` / `history undo N` | السجل / ارجع في خطوة |
| `dnf repolist all` | كل الـ repos |

!!! warning "`dnf remove` بيشيل اللي معتمد عليها كمان"
    اقرا اللستة قبل ما تكتب `y`. وماتستخدمش `-y` مع `remove`.

!!! info "الـ kernel حالة خاصة"
    `dnf update kernel` بيسطّب الجديد **جنب** القديم (لحد 3)، علشان لو الجديد فيه مشكلة تختار القديم من GRUB. ومحتاج **reboot** يشتغل. شوف `uname -r` و `rpm -q kernel`.

## 4. `rpm`: اسأل عن اللي متسطب

| Command | السؤال |
|---|---|
| `rpm -qa` | إيه المتسطب؟ |
| `rpm -qf /etc/ssh/sshd_config` | الملف ده بتاع مين؟ |
| `rpm -ql httpd` | الـ package دي حطت ملفات إيه؟ |
| `rpm -qc httpd` | الـ **config** files بس |
| `rpm -qd httpd` | الـ documentation |
| `rpm -qi httpd` | معلومات |
| `rpm -q --scripts httpd` | scripts بتشتغل مع التسطيب |
| `rpm -V httpd` | حد عدّل في ملفاتها؟ (مفيش output = سليمة) |
| زوّد `-p file.rpm` | نفس الأسئلة لملف **لسه ماتسطبش** |

ملف rpm عندك محلي؟ سطّبه بـ `dnf install ./file.rpm` علشان يجيب الـ dependencies.

<div class="mld-quiz" data-answer="2">
<p class="q">عايز تعرف ملفات الـ config بتاعة <code>chrony</code> فين. أسرع أمر؟</p>
<button><code>dnf search chrony</code></button>
<button><code>rpm -qa chrony</code></button>
<button><code>rpm -qc chrony</code></button>
<p class="why"><code>-c</code> = config files. و <code>-l</code> كل الملفات، و <code>-d</code> الـ docs.</p>
</div>

## 5. زوّد repository

```ini title="/etc/yum.repos.d/internal.repo"
[internal-apps]
name=Internal applications
baseurl=https://repo.example.com/el9/x86_64/
enabled=1
gpgcheck=1
gpgkey=https://repo.example.com/RPM-GPG-KEY-internal
```

```bash
sudo dnf config-manager --add-repo="https://repo.example.com/el9/x86_64/"   # creates a .repo file for you
sudo rpm --import https://repo.example.com/RPM-GPG-KEY-internal
sudo dnf repolist
sudo dnf config-manager --disable internal-apps
```

- `gpgcheck=0` بيلغي التأكد من التوقيع — ماتعملهاش في production.
- **EPEL** repo مشهور من Fedora فيه packages زيادة، بس من غير support من Red Hat.

## 6. Modules و Flatpak

- **Module streams** (RHEL 8 و 9): versions مختلفة من نفس البرنامج: `dnf module list nodejs`، `dnf module install nodejs:22`. في **RHEL 10** Red Hat بطّلت توزع الـ AppStream content كـ modules، والـ versions الزيادة بقت packages عادية.
- **Flatpak**: desktop apps معزولة ومعاها كل الـ dependencies بتاعتها. موجودة في RH124 بتاع RHEL 10: `flatpak remote-list`، `flatpak search`، `flatpak install`، `flatpak list`.

## Exercises

**Hands-on:**

1. الأمر `semanage` مش موجود. لاقي الـ package وسطّبها.
2. الملف `/etc/crontab` جاي من أنهي package؟
3. سطّب `tmux` وبعدين ارجع في الخطوة بالـ history.
4. اعرض الـ security updates المتاحة.

??? success "Solution"

    ```bash
    sudo dnf provides '*/semanage'
    sudo dnf install -y policycoreutils-python-utils

    rpm -qf /etc/crontab

    sudo dnf install -y tmux
    sudo dnf history undo last -y

    sudo dnf updateinfo list --security
    ```

## Quick recap

- [x] `dnf` = repos + dependencies؛ `rpm` = أسئلة عن package.
- [x] RHEL محتاج `subscription-manager register`؛ BaseOS + AppStream.
- [x] `search` `info` `install` `remove` `update` `provides` `history undo`.
- [x] `rpm -qf` (ملف ← package)، `-ql`، `-qc`، `-V`.
- [x] الـ repos في `/etc/yum.repos.d/*.repo` مع `gpgcheck=1`.
- [x] الـ kernel بيتسطب جنب القديم ومحتاج reboot.

## Resources

- `man 8 dnf` · `man 8 rpm` · `man 5 dnf.conf`
- [DNF documentation](https://dnf.readthedocs.io/) · [RPM documentation](https://rpm.org/documentation.html) · [Flatpak docs](https://docs.flatpak.org/)

Previous: [12 · Networking](12-networking.md) · Next: [14 · File systems & archives](14-filesystems.md)

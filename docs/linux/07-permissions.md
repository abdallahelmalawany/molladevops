---
tags:
  - Linux
  - RHCSA
  - RH124
  - Security
---

# Controlling Access to Files

<span class="exam-tag">Lesson 07 · RH124</span>

!!! abstract "الدرس ده في 30 ثانية"
    - كل ملف ليه **owner** و **group**، و 3 مجموعات صلاحيات: owner، group، others.
    - **r=4**، **w=2**، **x=1** — بتجمعهم: `rwx`=7، `r-x`=5، `r--`=4.
    - على **الفولدر**: `x` معناها "تقدر تدخله"، و `w` معناها "تقدر تمسح منه".
    - `chmod` بيغيّر الصلاحيات، و `chown` بيغيّر الـ owner والـ group.
    - **umask** بيحدد صلاحيات الملفات الجديدة.

## 1. اقرا سطر `ls -l`

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 210" role="img" aria-label="Anatomy of ls -l permissions">
  <g class="vz-mono">
    <text class="vz-label" x="40" y="70" style="font-size:26px;letter-spacing:4px">-</text>
    <text class="vz-label" x="75" y="70" style="font-size:26px;letter-spacing:4px">rwx</text>
    <text class="vz-label" x="150" y="70" style="font-size:26px;letter-spacing:4px">r-x</text>
    <text class="vz-label" x="225" y="70" style="font-size:26px;letter-spacing:4px">r--</text>
    <text class="vz-label" x="330" y="70" style="font-size:22px">ali</text>
    <text class="vz-label" x="410" y="70" style="font-size:22px">devs</text>
    <text class="vz-label" x="510" y="70" style="font-size:22px">deploy.sh</text>
  </g>
  <g data-only="1"><rect x="32" y="40" width="30" height="42" rx="6" fill="none" class="vz-arrow-accent"/><text class="vz-label" x="40" y="130">type:  - file   d directory   l symlink</text></g>
  <g data-only="2"><rect x="68" y="40" width="72" height="42" rx="6" fill="none" class="vz-arrow-accent"/><text class="vz-label" x="40" y="130">owner (ali): read + write + execute = 4+2+1 = 7</text></g>
  <g data-only="3"><rect x="143" y="40" width="72" height="42" rx="6" fill="none" class="vz-arrow-accent"/><text class="vz-label" x="40" y="130">group (devs): read + execute = 4+0+1 = 5</text></g>
  <g data-only="4"><rect x="218" y="40" width="72" height="42" rx="6" fill="none" class="vz-arrow-accent"/><text class="vz-label" x="40" y="130">others (everyone else): read = 4</text></g>
  <g data-only="5"><rect x="322" y="40" width="152" height="42" rx="6" fill="none" class="vz-arrow-accent"/><text class="vz-label" x="40" y="130">owner = ali, group = devs   →   chmod 754 deploy.sh</text></g>
</svg>
<ol class="mld-captions">
<li>أول حرف = <b>النوع</b>: <code>-</code> ملف عادي، <code>d</code> فولدر، <code>l</code> symlink.</li>
<li>أول 3 حروف بعده = الـ <b>owner</b>. هنا ali يقدر يقرا ويعدّل ويشغّل → <b>7</b>.</li>
<li>التلاتة اللي بعدهم = الـ <b>group</b>. أي حد في devs يقرا ويشغّل بس → <b>5</b>.</li>
<li>آخر 3 = <b>others</b>: أي حد تاني على السيستم → <b>4</b>.</li>
<li>يبقى الصلاحية كلها <b>754</b>. ده كل السر في الأرقام.</li>
</ol>
</div>

### مين ينطبق عليه إيه؟

الـ kernel بيبص **بالترتيب** وبيقف عند أول ماتش:

1. إنت الـ **owner**؟ ← صلاحيات الـ owner **بس**.
2. لأ، بس إنت في الـ **group**؟ ← صلاحيات الـ group بس.
3. غير كده ← others.

(الـ **root** بيعدّي على كل ده.) يعني لو إنت الـ owner والصلاحية `----rwxrwx`، مش هتقدر تقرا ملفك — حتى لو الباقي كله يقدر!

## 2. معنى r w x بيختلف على الفولدر

| | على **ملف** | على **فولدر** |
|---|---|---|
| **r** | تقرا المحتوى (`cat`) | تشوف **أسماء** اللي جواه (`ls`) |
| **w** | تعدّل المحتوى | **تعمل وتمسح** ملفات جواه |
| **x** | تشغّله كبرنامج | **تدخله** (`cd`) وتوصل للي جواه |

!!! danger "المسح بيتبع الفولدر مش الملف"
    لو معاك `w` على الفولدر، تقدر تمسح أي ملف جواه **حتى لو مش بتاعك** وحتى لو الملف read-only. ده اللي الـ sticky bit بيحله تحت.

<div class="mld-quiz" data-answer="1">
<p class="q">فولدر صلاحياته <code>r--</code> ليك (من غير x). تقدر تعمل إيه؟</p>
<button>تقرا الملفات اللي جواه عادي</button>
<button>تشوف أسماء الملفات بس، من غير ما تفتح أي واحد</button>
<button>تعمل <code>cd</code> جواه</button>
<p class="why">من غير <code>x</code> مش هتقدر تدخل ولا توصل لأي ملف. علشان كده الفولدرات دايماً r و x مع بعض: 755 أو 750.</p>
</div>

## 3. جرّب بنفسك: chmod calculator

دوس على المربعات، أو اكتب الرقم — والأمر بيتكتب لوحده:

<div class="mld-chmod" data-file="deploy.sh" data-mode="754"></div>

| Mode | للإيه |
|---|---|
| `644` | ملف عادي: إنت تعدّل والباقي يقرا |
| `600` | ملف سري: SSH private key، passwords |
| `755` | script أو فولدر عام |
| `750` | فولدر للـ team بس |
| `700` | فولدر خاص بيك (`~/.ssh`) |
| `777` | ❌ **ماتستخدمهوش** — أي حد يقدر يعدل |

## 4. `chmod` و `chown`

**بالحروف** (بتغيّر جزء وتسيب الباقي) أو **بالأرقام** (بتحدد كله):

<div class="mld-term" data-title="chmod &amp; chown" data-prompt="[root@servera ~]#">
<pre class="cmd">ls -l deploy.sh</pre>
<pre class="out">-rw-r--r--. 1 root root 120 Dec 24 11:00 deploy.sh</pre>
<pre class="cmd">chmod u+x deploy.sh</pre>
<pre class="cmd">chmod g+w,o= deploy.sh</pre>
<pre class="cmd">ls -l deploy.sh</pre>
<pre class="out">-rwxrw----. 1 root root 120 Dec 24 11:00 deploy.sh</pre>
<pre class="cmd">chmod 750 deploy.sh</pre>
<pre class="cmd">chown ali:devs deploy.sh</pre>
<pre class="cmd">ls -l deploy.sh</pre>
<pre class="out">-rwxr-x---. 1 ali devs 120 Dec 24 11:00 deploy.sh</pre>
</div>

| Syntax | معناها |
|---|---|
| `u` `g` `o` `a` | owner / group / others / الكل |
| `+` `-` `=` | زوّد / شيل / خليها بالظبط كده |
| `chmod -R g+rX dir` | recursive. الـ **`X`** الكبيرة بتحط x على **الفولدرات بس** (والملفات اللي أصلاً executable) |
| `chown ali file` | غيّر الـ owner (root بس) |
| `chown :devs file` أو `chgrp devs file` | غيّر الـ group |
| `chown -R ali:devs dir` | الاتنين، recursive |

## 5. الصلاحيات الخاصة

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 220" role="img" aria-label="setuid, setgid and sticky bit">
  <g data-only="1"><rect class="vz-box vz-kernel" x="40" y="40" width="640" height="130" rx="14"/><text class="vz-label" x="60" y="72">setuid (4)  —  on a program</text><text class="vz-sub vz-mono" x="60" y="104" style="font-size:16px">-rwsr-xr-x. root root /usr/bin/passwd</text><text class="vz-sub" x="60" y="136" style="font-size:14px">ali runs it  →  the process runs as root  →  can write /etc/shadow</text></g>
  <g data-only="2"><rect class="vz-box vz-shell" x="40" y="40" width="640" height="130" rx="14"/><text class="vz-label" x="60" y="72">setgid (2)  —  on a directory</text><text class="vz-sub vz-mono" x="60" y="104" style="font-size:16px">drwxrws---. root devs /shared</text><text class="vz-sub" x="60" y="136" style="font-size:14px">ali creates a file inside  →  its group is devs, not ali  →  the team can use it</text></g>
  <g data-only="3"><rect class="vz-box vz-app" x="40" y="40" width="640" height="130" rx="14"/><text class="vz-label" x="60" y="72">sticky bit (1)  —  on a directory</text><text class="vz-sub vz-mono" x="60" y="104" style="font-size:16px">drwxrwxrwt. root root /tmp</text><text class="vz-sub" x="60" y="136" style="font-size:14px">everyone can create files  →  only the file's owner can delete it</text></g>
</svg>
<ol class="mld-captions">
<li><b>setuid</b>: البرنامج بيشتغل بصلاحيات <b>الـ owner بتاعه</b> مش بتاعتك. كده <code>passwd</code> يقدر يعدّل <code>/etc/shadow</code> وإنت user عادي. خطر لو اتحط على برنامج غلط.</li>
<li><b>setgid على فولدر</b>: أي ملف جديد جواه بياخد <b>group الفولدر</b>. ده الحل لفولدر مشترك بين team.</li>
<li><b>Sticky bit</b>: الكل يعمل ملفات، بس كل واحد يمسح ملفاته هو بس. ده اللي حامي <code>/tmp</code>.</li>
</ol>
</div>

| Bit | رقم | رمز | مثال |
|---|---|---|---|
| setuid | `4xxx` | `u+s` | `chmod 4755 prog` |
| setgid | `2xxx` | `g+s` | `chmod 2770 /shared` |
| sticky | `1xxx` | `o+t` | `chmod 1777 /drop` |

لو الحرف **كبير** (`S` أو `T`) يبقى الـ special bit موجود بس الـ `x` ناقصة — غالباً غلطة.

## 6. umask: صلاحيات أي ملف جديد

الملف الجديد بيبدأ من `666` والفولدر من `777`، والـ **umask** بيشيل منهم. جرّب تغيّر الرقم:

<div class="mld-umask" data-value="0022"></div>

- الـ default في RHEL 9 = `0022`، يعني ملفات `644` وفولدرات `755`.
- أكتر أماناً: `0027` (others مالهمش حاجة) أو `0077` (إنت بس).
- `umask 0027` بيغيرها للـ shell الحالي. علشان تفضل: حطها في `~/.bashrc`.
- الملفات **مابتاخدش x أبداً** أوتوماتيك — لازم `chmod +x` بنفسك.

## Exercises

**Hands-on (بشكل الـ RHCSA):** اعمل `/shared/devs` بحيث:

- الـ group بتاعه `devs`، وأعضاؤه يقدروا يقروا ويكتبوا، والباقي مالوش أي access.
- أي ملف جديد جواه يبقى تبع `devs` أوتوماتيك.
- محدش يقدر يمسح ملف حد تاني.

??? success "Solution"

    ```bash
    sudo groupadd devs
    sudo mkdir -p /shared/devs
    sudo chown :devs /shared/devs
    sudo chmod 3770 /shared/devs       # 3 = setgid (2) + sticky (1)
    ls -ld /shared/devs                # drwxrws--T. root devs
    ```

    الـ `T` كبيرة لأن others مامعاهمش `x` — وده مقصود هنا.

<div class="mld-quiz" data-answer="2">
<p class="q">umask = <code>0027</code>. ملف جديد هيبقى بأنهي صلاحيات؟</p>
<button>750</button>
<button>777</button>
<button>640</button>
<p class="why">666 وتشيل منها 027 = <b>640</b>. والفولدر: 777 وتشيل 027 = 750.</p>
</div>

<div class="mld-quiz" data-answer="0">
<p class="q">SSH بيرفض الـ private key ويقول "permissions are too open". تصلحها بإيه؟</p>
<button><code>chmod 600 ~/.ssh/id_ed25519</code></button>
<button><code>chmod 777 ~/.ssh/id_ed25519</code></button>
<button><code>chown root ~/.ssh/id_ed25519</code></button>
<p class="why">الـ private key لازم محدش يقراه غيرك: 600.</p>
</div>

## Quick recap

- [x] `type | owner | group | others`، و r=4 w=2 x=1.
- [x] الـ kernel بيطبق **أول** ماتش: owner، بعدين group، بعدين others.
- [x] على الفولدر: `x` = تدخل، `w` = تعمل وتمسح.
- [x] `chmod 750 f` أو `chmod g+w,o= f`، و `chown user:group f`، و `-R` مع `X`.
- [x] setuid 4، setgid 2 (فولدر مشترك)، sticky 1 (`/tmp`).
- [x] umask بيشيل من 666 / 777.

## Resources

- `man 1 chmod` · `man 1 chown` · `help umask`
- GNU Coreutils — [File permissions](https://www.gnu.org/software/coreutils/manual/html_node/File-permissions.html)

Previous: [06 · Users & groups](06-users-groups.md) · Next: [08 · Processes](08-processes.md)

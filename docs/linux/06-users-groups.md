---
tags:
  - Linux
  - RHCSA
  - RH124
---

# Managing Local Users & Groups

<span class="exam-tag">Lesson 06 · RH124</span>

!!! abstract "الدرس ده في 30 ثانية"
    - Linux بيعرفك بـ **رقم (UID)** مش بالاسم. **UID 0 = root** = كل الصلاحيات.
    - الـ users في `/etc/passwd`، والـ passwords (hashed) في `/etc/shadow`، والـ groups في `/etc/group`.
    - `useradd` · `usermod` · `userdel` · `passwd` · `groupadd` · `chage`.
    - ماتشتغلش root على طول: استخدم **`sudo`**. في RHEL أي حد في group **wheel** يقدر يعمل sudo.
    - `usermod -aG` — لو نسيت الـ `-a` هتشيل الـ user من كل الـ groups التانية!

## 1. لما تعمل login، النظام بيبص فين؟

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 280" role="img" aria-label="Login flow through passwd, shadow and group files">
  <defs><marker id="l6a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep"><rect class="vz-box" x="20" y="105" width="140" height="64" rx="12"/><text class="vz-label" x="90" y="134" text-anchor="middle">login: ali</text><text class="vz-sub vz-mono" x="90" y="154" text-anchor="middle">password: ••••</text></g>
  <g data-step="2" class="keep"><path class="vz-arrow vz-dash" d="M160,125 L236,60" marker-end="url(#l6a)"/><rect class="vz-box vz-shell" x="240" y="25" width="280" height="62" rx="12"/><text class="vz-label vz-mono" x="380" y="50" text-anchor="middle">/etc/passwd</text><text class="vz-sub vz-mono" x="380" y="71" text-anchor="middle">ali:x:1001:1001::/home/ali:/bin/bash</text></g>
  <g data-step="3" class="keep"><path class="vz-arrow vz-dash" d="M160,137 L236,137" marker-end="url(#l6a)"/><rect class="vz-box vz-kernel" x="240" y="106" width="280" height="62" rx="12"/><text class="vz-label vz-mono" x="380" y="131" text-anchor="middle">/etc/shadow</text><text class="vz-sub vz-mono" x="380" y="152" text-anchor="middle">ali:$6$salt$hash…:20446:0:99999:7:::</text></g>
  <g data-step="4" class="keep"><path class="vz-arrow vz-dash" d="M160,150 L236,214" marker-end="url(#l6a)"/><rect class="vz-box vz-app" x="240" y="187" width="280" height="62" rx="12"/><text class="vz-label vz-mono" x="380" y="212" text-anchor="middle">/etc/group</text><text class="vz-sub vz-mono" x="380" y="233" text-anchor="middle">devs:x:3000:ali,sara</text></g>
  <g data-step="5" class="keep"><path class="vz-arrow-accent vz-dash" d="M520,137 L556,137" marker-end="url(#l6a)"/><rect class="vz-box vz-app" x="560" y="96" width="145" height="82" rx="12"/><text class="vz-label" x="632" y="124" text-anchor="middle">bash starts</text><text class="vz-sub vz-mono" x="632" y="144" text-anchor="middle">uid=1001(ali)</text><text class="vz-sub vz-mono" x="632" y="162" text-anchor="middle">+3000(devs)</text></g>
</svg>
<ol class="mld-captions">
<li>ali بيكتب اسمه والـ password.</li>
<li><code>/etc/passwd</code>: الاسم ده <b>UID</b> كام؟ الـ home فين؟ وأنهي <b>shell</b> يشتغل؟ الـ <code>x</code> معناها الـ password مش هنا.</li>
<li><code>/etc/shadow</code>: فيه الـ <b>hash</b> بتاع الـ password وتواريخ انتهائه. الـ root بس يقدر يقراه.</li>
<li><code>/etc/group</code>: ali عضو في أنهي groups تانية؟</li>
<li>كله تمام: الـ shell بيشتغل بالـ <b>UID والـ GIDs</b> دول، وكل process يشغلها ali بتاخد نفس الهوية.</li>
</ol>
</div>

### سطر `/etc/passwd` بالتفصيل

```text
ali : x : 1001 : 1001 : Ali Hassan : /home/ali : /bin/bash
 │    │     │      │         │            │           └ login shell
 │    │     │      │         │            └ home directory
 │    │     │      │         └ comment (GECOS)
 │    │     │      └ primary group (GID)
 │    │     └ UID
 │    └ password موجود في /etc/shadow
 └ username
```

| UID | لمين |
|---|---|
| `0` | **root** |
| `1–200` | system users ثابتة لـ Red Hat |
| `201–999` | system users للـ services (`apache`، `sshd`…) — مالهمش login |
| `1000+` | الناس العادية |

الـ shell بتاع الـ service users بيكون `/sbin/nologin` علشان محدش يدخل بيهم.

**Primary group** واحد بس لكل user (الملفات الجديدة بتتعمل بيه)، و **supplementary groups** عدد زي ما تحب (علشان الصلاحيات).

## 2. root و `su` و `sudo`

| | `su - ` | `sudo command` |
|---|---|---|
| بيعمل إيه | يفتحلك shell كـ root | ينفّذ أمر **واحد** كـ root |
| password مين؟ | بتاع **root** | بتاعك **إنت** |
| فيه log؟ | بس إنك فتحت shell | كل أمر بيتسجل باسمك |
| الأحسن | لما تضطر | **الـ default في الشغل** |

- `su -` (بالشرطة) بيعمل login كامل: environment و home بتوع root. من غيرها بتفضل بالـ environment بتاعك.
- `sudo -i` = root shell بـ password بتاعك إنت.
- في RHEL الـ group **`wheel`** معاه sudo كامل: `usermod -aG wheel ali`.

<div class="mld-term" data-title="sudo in action" data-prompt="[ali@servera ~]$">
<pre class="cmd">tail -n 1 /etc/shadow</pre>
<pre class="out">tail: cannot open '/etc/shadow' for reading: Permission denied</pre>
<pre class="cmd">sudo tail -n 1 /etc/shadow</pre>
<pre class="out">[sudo] password for ali:
ali:$6$Qe8...:20446:0:99999:7:::</pre>
<pre class="cmd">id</pre>
<pre class="out">uid=1001(ali) gid=1001(ali) groups=1001(ali),10(wheel)</pre>
</div>

### صلاحيات sudo محددة

ماتعدلش `/etc/sudoers` بإيدك. اعمل ملف في `/etc/sudoers.d/` بـ `visudo` (بيراجع الـ syntax قبل ما يحفظ — ملف sudoers غلط ممكن يقفل sudo على الكل):

```bash
sudo visudo -f /etc/sudoers.d/webadmins
```

```text
# group webadmins may restart httpd only, without a password
%webadmins  ALL=(root)  NOPASSWD: /usr/bin/systemctl restart httpd
```

## 3. إدارة الـ users

<div class="mld-term" data-title="user life cycle" data-prompt="[root@servera ~]#">
<pre class="cmd">useradd -c "Sara Ali" -u 1500 sara</pre>
<pre class="note">creates the user, a private group "sara" and /home/sara</pre>
<pre class="cmd">passwd sara</pre>
<pre class="out">Changing password for user sara.
New password:
Retype new password:
passwd: all authentication tokens updated successfully.</pre>
<pre class="cmd">groupadd -g 3000 devs</pre>
<pre class="cmd">usermod -aG devs sara</pre>
<pre class="cmd">id sara</pre>
<pre class="out">uid=1500(sara) gid=1500(sara) groups=1500(sara),3000(devs)</pre>
<pre class="cmd">usermod -L sara</pre>
<pre class="note">-L locks the password, -U unlocks it</pre>
<pre class="cmd">userdel -r sara</pre>
<pre class="note">-r also deletes the home directory and mail spool</pre>
</div>

| Option (`useradd` / `usermod`) | بيعمل إيه |
|---|---|
| `-u 1500` | UID محدد |
| `-g devs` | الـ **primary** group |
| `-G devs,ops` | الـ **supplementary** groups |
| `-aG devs` | (`usermod` بس) **زوّد** group من غير ما تشيل القديم |
| `-s /sbin/nologin` | الـ shell |
| `-d /srv/ali -m` | الـ home (و `-m` في `usermod` بينقل الملفات) |
| `-c "text"` | comment |
| `-L` / `-U` | lock / unlock |

!!! danger "أشهر غلطة: `usermod -G` من غير `-a`"
    `usermod -G docker ali` معناها "groups بتاعة ali بقت docker **بس**" — ولو كان في `wheel` هيفقد الـ sudo. دايماً `-aG`.

!!! warning "`userdel` من غير `-r`"
    بيسيب ملفات الـ user مملوكة لـ UID من غير اسم. لو عملت user جديد بنفس الـ UID، **هياخد ملفات القديم**. دوّر عليهم بـ `find / -nouser 2> /dev/null`.

<div class="mld-quiz" data-answer="1">
<p class="q">sara في groups <code>devs</code> و <code>wheel</code>. نفّذت <code>usermod -G ops sara</code>. بقت في إيه؟</p>
<button>devs و wheel و ops</button>
<button>ops بس (زائد الـ primary group)</button>
<button>الأمر هيرفض</button>
<p class="why"><code>-G</code> لوحده بيستبدل لستة الـ supplementary groups كلها. كان لازم <code>-aG</code>.</p>
</div>

## 4. Password aging: `chage`

سطر `/etc/shadow` فيه تواريخ. `chage` بيتحكم فيها:

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 170" role="img" aria-label="Password aging timeline">
  <line x1="40" y1="90" x2="690" y2="90" class="vz-arrow"/>
  <g data-step="1" class="keep"><circle cx="60" cy="90" r="9" class="vz-packet"/><text class="vz-label" x="60" y="64" text-anchor="middle">changed</text><text class="vz-sub vz-mono" x="60" y="120" text-anchor="middle">-d</text></g>
  <g data-step="2" class="keep"><circle cx="190" cy="90" r="9" class="vz-box vz-shell"/><text class="vz-label" x="190" y="64" text-anchor="middle">min age</text><text class="vz-sub vz-mono" x="190" y="120" text-anchor="middle">-m 7</text></g>
  <g data-step="3" class="keep"><rect x="370" y="82" width="110" height="16" rx="6" class="vz-chip"/><text class="vz-label" x="425" y="64" text-anchor="middle">warning</text><text class="vz-sub vz-mono" x="425" y="120" text-anchor="middle">-W 7</text></g>
  <g data-step="4" class="keep"><circle cx="480" cy="90" r="9" class="vz-box vz-kernel"/><text class="vz-label" x="500" y="42" text-anchor="middle">expires</text><text class="vz-sub vz-mono" x="500" y="120" text-anchor="middle">-M 90</text></g>
  <g data-step="5" class="keep"><circle cx="630" cy="90" r="9" class="vz-box vz-kernel"/><text class="vz-label" x="630" y="64" text-anchor="middle">locked</text><text class="vz-sub vz-mono" x="630" y="120" text-anchor="middle">-I 14</text></g>
</svg>
<ol class="mld-captions">
<li>آخر مرة الـ password اتغير. <code>chage -d 0 ali</code> بيجبره يغيره في أول login.</li>
<li><b>Min age</b>: أقل مدة قبل ما يقدر يغيره تاني (علشان مايرجعش للقديم على طول).</li>
<li><b>Warning</b>: قبل الانتهاء بكام يوم يبدأ يشوف تحذير.</li>
<li><b>Max age</b>: بعد كده الـ password بينتهي ولازم يتغير مع الـ login.</li>
<li><b>Inactive</b>: لو فات المدة دي بعد الانتهاء من غير تغيير، الـ account بيتقفل.</li>
</ol>
</div>

```bash
sudo chage -M 90 -m 7 -W 7 -I 14 ali   # policy for one user
sudo chage -d 0 ali                    # must change at next login
sudo chage -E 2027-06-30 ali           # the whole account expires on this date
sudo chage -l ali                      # show everything
```

الـ defaults للـ users **الجداد بس** في `/etc/login.defs` (`PASS_MAX_DAYS`، `PASS_MIN_DAYS`، `PASS_WARN_AGE`) — مش بتأثر على الموجودين.

## Exercises

**Hands-on (بشكل الـ RHCSA):**

1. اعمل group `sysadms` بـ GID 5000.
2. اعمل users `harry` و `natasha` والـ `sysadms` يكون supplementary group ليهم.
3. اعمل user `sarah` مايقدرش يعمل login تفاعلي.
4. `harry` لازم يغيّر الـ password في أول login، وكل 30 يوم.
5. الـ group `sysadms` يعمل أي أمر بـ sudo.

??? success "Solution"

    ```bash
    sudo groupadd -g 5000 sysadms
    sudo useradd -G sysadms harry
    sudo useradd -G sysadms natasha
    sudo passwd harry; sudo passwd natasha
    sudo useradd -s /sbin/nologin sarah
    sudo chage -M 30 -d 0 harry
    echo '%sysadms ALL=(ALL) ALL' | sudo tee /etc/sudoers.d/sysadms
    sudo visudo -c                        # validate all sudoers files
    id harry; sudo chage -l harry         # verify
    ```

<div class="mld-quiz" data-answer="2">
<p class="q">موظف ساب الشركة النهارده. أأمن خطوة أولى؟</p>
<button><code>userdel -r</code> فوراً</button>
<button>تسيب الـ account زي ما هو</button>
<button>تقفله: <code>usermod -L -e 1 user</code></button>
<p class="why"><code>-L</code> بيقفل الـ password، و <code>-e 1</code> بينهي الـ account كله — مهم لأن الـ lock لوحده <b>مابيوقفش الـ SSH keys</b>. المسح يستنى بعد ما تراجع ملفاته.</p>
</div>

## Quick recap

- [x] `/etc/passwd` (الهوية) · `/etc/shadow` (hash + aging) · `/etc/group`.
- [x] UID 0 = root، و 1000+ للناس.
- [x] `sudo` أحسن من `su -`، و group `wheel` في RHEL، والتعديل بـ `visudo`.
- [x] `useradd` / `usermod -aG` / `userdel -r` / `groupadd`.
- [x] `chage -l`، و `-M` `-m` `-W` `-I` `-E`، و `-d 0` لتغيير إجباري.

## Resources

- `man 5 passwd` · `man 5 shadow` · `man 8 useradd` · `man 1 chage` · `man 5 sudoers`
- Red Hat — [RHEL 9 documentation](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9) (Configuring basic system settings → Managing users and groups)

Previous: [05 · Text & redirection](05-text-redirection.md) · Next: [07 · Permissions](07-permissions.md)

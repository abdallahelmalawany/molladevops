---
tags:
  - Linux
  - RHCSA
  - RH134
---

# The Boot Process & Recovery

<span class="exam-tag">Playlist: Chapter 10</span>

!!! abstract "الدرس ده في 30 ثانية"
    - Firmware ← GRUB2 ← kernel + initramfs ← systemd ← **target**.
    - Target = "النظام المفروض يبقى فيه إيه". السيرفر: `multi-user.target`.
    - نسيت root؟ من GRUB: `init=/bin/bash`. **اتمرن عليها لحد ما تعملها من غير ورقة.**
    - وقف في الـ boot؟ غالباً `/etc/fstab`.
    - بعد تغيير الـ password: `touch /.autorelabel`.

## 1. من الزرار للـ login

<div class="mld-stepper" data-interval="2800">
<svg viewBox="0 0 720 250" role="img" aria-label="The boot sequence">
<marker id="m121" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="15" y="90" width="120" height="60" rx="3"/><text class="vz-label" x="75" y="116.5" text-anchor="middle">firmware</text><text class="vz-sub" x="75" y="134.5" text-anchor="middle">UEFI / BIOS</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="155" y="90" width="120" height="60" rx="3"/><text class="vz-label" x="215" y="116.5" text-anchor="middle">GRUB2</text><text class="vz-sub" x="215" y="134.5" text-anchor="middle">which kernel?</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="135,120 152,120" marker-end="url(#m121)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="295" y="90" width="130" height="60" rx="3"/><text class="vz-label" x="360" y="116.5" text-anchor="middle">kernel</text><text class="vz-sub" x="360" y="134.5" text-anchor="middle">+ initramfs</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="275,120 292,120" marker-end="url(#m121)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="445" y="90" width="120" height="60" rx="3"/><text class="vz-label" x="505" y="116.5" text-anchor="middle">systemd</text><text class="vz-sub" x="505" y="134.5" text-anchor="middle">PID 1</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="425,120 442,120" marker-end="url(#m121)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="585" y="90" width="120" height="60" rx="3"/><text class="vz-label" x="645" y="116.5" text-anchor="middle">target</text><text class="vz-sub" x="645" y="134.5" text-anchor="middle">login:</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="565,120 582,120" marker-end="url(#m121)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="205" text-anchor="middle">stuck? find which box you reached</text></g>
</svg>
<ol class="mld-captions">
<li>يفحص الـ hardware ويدوّر على boot loader.</li>
<li>القايمة. <b>من هنا بتنقذ الجهاز.</b></li>
<li>الـ initramfs فيه الـ drivers اللي توصّله للـ root disk (LVM مثلاً).</li>
<li>systemd يقوم ويشغّل الباقي.</li>
<li>لحد الـ target. وتلاقي الـ login.</li>
</ol>
</div>

الأوامر: `systemctl reboot` · `systemctl poweroff`.

## 2. Targets

| Target | |
|---|---|
| `graphical.target` | شبكة + users + GUI |
| `multi-user.target` | نفسه من غير GUI |
| `rescue.target` | الأساس بس، ومحتاج root password |
| `emergency.target` | أقل حاجة ممكنة، والـ `/` قراية بس |

<div class="mld-term" data-title="targets" data-prompt="[root@servera ~]#">
<pre class="cmd">systemctl get-default</pre>
<pre class="out">graphical.target</pre>
<pre class="cmd">systemctl set-default multi-user.target</pre>
<pre class="out">Removed "/etc/systemd/system/default.target".
Created symlink /etc/systemd/system/default.target → /usr/lib/systemd/system/multi-user.target.</pre>
<pre class="note">right now, without a reboot</pre>
<pre class="cmd">systemctl isolate multi-user.target</pre>
</div>

مرة واحدة بس من GRUB: `e` ← في آخر سطر `linux`: `systemd.unit=rescue.target` ← `Ctrl+X`.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>isolate</code> و <code>set-default</code>؟</p>
<button>نفس الحاجة</button>
<button>الأول دلوقتي، والتاني من الـ boot الجاي</button>
<button>الأول دايم</button>
<p class="why">زي start و enable بالظبط.</p>
</div>

## 3. نسيت الـ root password

الطريقة على RHEL 10 (وشغالة على 9):

1. `reboot`. في قايمة GRUB اضغط `e` على الـ kernel.
2. آخر سطر `linux`: مسافة و `init=/bin/bash`. واضغط `Ctrl+X`.
3. وبعدين:

<div class="mld-term" data-title="reset root, from the console" data-prompt="bash-5.2#">
<pre class="cmd">mount -o remount,rw /</pre>
<pre class="cmd">passwd root</pre>
<pre class="out">New password:
Retype new password:
passwd: password updated successfully</pre>
<pre class="cmd">touch /.autorelabel</pre>
<pre class="cmd">exec /sbin/init</pre>
</div>

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 250" role="img" aria-label="Why each step matters">
<marker id="m122" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="30" y="80" width="150" height="60" rx="3"/><text class="vz-label" x="105" y="106.5" text-anchor="middle">init=/bin/bash</text><text class="vz-sub" x="105" y="124.5" text-anchor="middle">skip systemd</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="210" y="80" width="150" height="60" rx="3"/><text class="vz-label" x="285" y="106.5" text-anchor="middle">remount,rw</text><text class="vz-sub" x="285" y="124.5" text-anchor="middle">/ is read-only</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="180,110 207,110" marker-end="url(#m122)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="390" y="80" width="120" height="60" rx="3"/><text class="vz-label" x="450" y="115" text-anchor="middle">passwd</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="360,110 387,110" marker-end="url(#m122)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="540" y="80" width="150" height="60" rx="3"/><text class="vz-label" x="615" y="106.5" text-anchor="middle">.autorelabel</text><text class="vz-sub" x="615" y="124.5" text-anchor="middle">fix /etc/shadow</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="510,110 537,110" marker-end="url(#m122)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="200" text-anchor="middle">skip it and nobody can log in, not even you</text></g>
</svg>
<ol class="mld-captions">
<li>الـ kernel هيشغّل bash بدل systemd. من غير login.</li>
<li>الـ <code>/</code> قراية بس. من غيرها <code>passwd</code> هيقع.</li>
<li>غيّره.</li>
<li>SELinux مش شغال دلوقتي، فـ <code>/etc/shadow</code> اتكتب من غير label. الملف ده بيخلي النظام يعيد كل الـ labels في الـ boot الجاي (بياخد وقت، سيبه).</li>
</ol>
</div>

!!! info "الفيديو بيستخدم `rd.break`"
    دي الطريقة القديمة المشهورة: `rd.break` ← `mount -o remount,rw /sysroot` ← `chroot /sysroot` ← `passwd` ← `touch /.autorelabel` ← `exit` مرتين.

    على بعض الإصدارات الجديدة `rd.break` بيطلب الـ root password نفسه، و Red Hat عندها [مقال](https://access.redhat.com/solutions/6983531) عن المشكلة دي وحل بـ `init=`. اعرف الاتنين، وابدأ بـ `init=/bin/bash`.

<div class="mld-quiz" data-answer="1">
<p class="q">غيّرت الـ password، والـ login بيرفضه بعد الـ reboot. الأغلب؟</p>
<button>كتبته غلط</button>
<button>نسيت <code>touch /.autorelabel</code></button>
<button>لازم <code>rd.break</code></button>
<p class="why">عيدها، واعمل الملف. أو <code>restorecon /etc/shadow</code> بعد ما تدخل بـ <code>enforcing=0</code> على سطر الـ kernel.</p>
</div>

ده معناه إن أي حد واقف قدام الجهاز ياخد root. الحماية: password على GRUB (`grub2-setpassword`) وتشفير الـ disk (LUKS).

## 4. النظام مش بيقوم

| العلامة | السبب | الحل |
|---|---|---|
| "You are in emergency mode" | سطر في fstab | `journalctl -xb` ← `mount -o remount,rw /` ← صلّح ← `systemctl daemon-reload` ← `reboot` |
| واقف على "A start job is running" | service أو disk مستني | استنى الـ timeout، وبعدين `systemctl list-jobs` |
| `kernel panic` بعد update | kernel جديد | من GRUB اختار اللي قبله |
| `grub>` بس | الـ config ضاع | rescue من الـ ISO |

بعد ما يقوم:

```bash
systemctl --failed
journalctl -b -1 -p err      # errors from the previous boot (needs a persistent journal)
systemd-analyze blame        # what was slow
```

الـ journal لازم يبقى دايم علشان `-b -1` تشتغل: [الكورس الأول](../linux/11-logs.md).

## 5. تعديل GRUB

```bash
grubby --info=DEFAULT
grubby --update-kernel=ALL --args="console=ttyS0"
grubby --update-kernel=ALL --remove-args="rhgb quiet"
grubby --set-default /boot/vmlinuz-6.12.0-55.el10.x86_64
```

الـ timeout وغيره في `/etc/default/grub`، وبعده: `grub2-mkconfig -o /boot/grub2/grub.cfg`.

## Exercises

1. اضبط الافتراضي `multi-user`.
2. **من غير ما تبص**: غيّر الـ root password من الـ console. اعمل snapshot للـ VM الأول وكررها 5 مرات.
3. بوّظ الـ fstab بقصد (سطر لـ UUID مش موجود)، واعمل reboot، وصلّحه.

??? success "Solution 3"

    ```bash
    # at the emergency prompt, after the root password
    journalctl -xb | grep -i mount | tail
    mount -o remount,rw /
    vim /etc/fstab                 # comment the bad line out
    findmnt --verify
    systemctl daemon-reload
    systemctl reboot
    ```

## Quick recap

- [x] firmware ← GRUB ← kernel ← systemd ← target.
- [x] `set-default` و `isolate`.
- [x] `init=/bin/bash` ← remount ← passwd ← autorelabel ← `exec /sbin/init`.
- [x] fstab أول مشتبه فيه.

## Resources

- `man 7 bootup` · `man 7 systemd.special` · `man grubby`

Previous: [11 · NFS & autofs](11-nfs-autofs.md) · Next: [13 · Network security](13-network-security.md)

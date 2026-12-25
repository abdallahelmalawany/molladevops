---
tags:
  - Linux
  - RHCSA
  - RH124
---

# Controlling Services & Daemons (systemd)

<span class="exam-tag">Lesson 09 · RH124</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Daemon** = برنامج شغال في الخلفية من غير terminal (اسمه غالباً آخره `d`: `sshd`، `httpd`).
    - **systemd** هو أول process (PID 1)، وهو اللي بيشغّل ويراقب كل الـ services.
    - **start** = شغّل دلوقتي. **enable** = شغّل مع كل boot. **الاتنين حاجتين مختلفتين!**
    - `systemctl enable --now httpd` بيعمل الاتنين.
    - حاجة وقعت؟ `systemctl status` وبعدين `journalctl -u`.

## 1. من الـ power button لحد الـ login

<div class="mld-stepper" data-interval="2800">
<svg viewBox="0 0 720 250" role="img" aria-label="Boot process to systemd and services">
  <defs><marker id="l9a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep"><rect class="vz-box vz-hw" x="15" y="30" width="120" height="56" rx="10"/><text class="vz-label" x="75" y="54" text-anchor="middle">Firmware</text><text class="vz-sub" x="75" y="73" text-anchor="middle">UEFI / BIOS</text></g>
  <g data-step="2" class="keep"><path class="vz-arrow" d="M135,58 L156,58" marker-end="url(#l9a)"/><rect class="vz-box vz-hw" x="160" y="30" width="120" height="56" rx="10"/><text class="vz-label" x="220" y="54" text-anchor="middle">GRUB 2</text><text class="vz-sub" x="220" y="73" text-anchor="middle">boot loader</text></g>
  <g data-step="3" class="keep"><path class="vz-arrow" d="M280,58 L301,58" marker-end="url(#l9a)"/><rect class="vz-box vz-kernel" x="305" y="30" width="140" height="56" rx="10"/><text class="vz-label" x="375" y="54" text-anchor="middle">Kernel</text><text class="vz-sub" x="375" y="73" text-anchor="middle">+ initramfs</text></g>
  <g data-step="4" class="keep"><path class="vz-arrow" d="M445,58 L466,58" marker-end="url(#l9a)"/><rect class="vz-box vz-shell" x="470" y="30" width="235" height="56" rx="10"/><text class="vz-label" x="587" y="54" text-anchor="middle">systemd</text><text class="vz-sub vz-mono" x="587" y="73" text-anchor="middle">PID 1</text></g>
  <g data-step="5" class="keep">
    <path class="vz-arrow vz-dash" d="M587,86 L120,146" marker-end="url(#l9a)"/><rect class="vz-box vz-app" x="50" y="150" width="140" height="44" rx="10"/><text class="vz-label vz-mono" x="120" y="177" text-anchor="middle">sshd</text>
    <path class="vz-arrow vz-dash" d="M587,86 L285,146" marker-end="url(#l9a)"/><rect class="vz-box vz-app" x="215" y="150" width="140" height="44" rx="10"/><text class="vz-label vz-mono" x="285" y="177" text-anchor="middle">chronyd</text>
    <path class="vz-arrow vz-dash" d="M587,86 L450,146" marker-end="url(#l9a)"/><rect class="vz-box vz-app" x="380" y="150" width="140" height="44" rx="10"/><text class="vz-label vz-mono" x="450" y="177" text-anchor="middle">crond</text>
    <path class="vz-arrow vz-dash" d="M587,86 L625,146" marker-end="url(#l9a)"/><rect class="vz-box vz-app" x="545" y="150" width="160" height="44" rx="10"/><text class="vz-label vz-mono" x="625" y="177" text-anchor="middle">NetworkManager</text>
  </g>
  <g data-step="6" class="keep"><rect class="vz-chip" x="250" y="212" width="220" height="28" rx="8"/><text class="vz-chip-text vz-mono" x="360" y="230" text-anchor="middle">servera login: _</text></g>
</svg>
<ol class="mld-captions">
<li>الـ <b>firmware</b> بيختبر الـ hardware ويدوّر على disk يعمل منه boot.</li>
<li><b>GRUB 2</b> بيعرض لستة الـ kernels ويحمّل اللي اخترته.</li>
<li>الـ <b>kernel</b> بيشتغل ومعاه initramfs (الـ drivers اللي محتاجها علشان يوصل للـ disk).</li>
<li>الـ kernel بيشغّل أول process: <b>systemd</b> (PID 1). من هنا systemd هو المسؤول.</li>
<li>systemd بيشغّل الـ services اللي <b>enabled</b> — بالتوازي، وبيحترم الـ dependencies.</li>
<li>وفي الآخر شاشة الـ login. أي service مش enabled مش هتشتغل لوحدها هنا.</li>
</ol>
</div>

## 2. Units: كل حاجة systemd بيديرها

| Unit type | للإيه | مثال |
|---|---|---|
| `.service` | daemon أو أمر | `sshd.service` |
| `.socket` | يشغّل الـ service لما حد يتصل | `cockpit.socket` |
| `.timer` | جدولة (بديل cron) | `logrotate.timer` |
| `.target` | مجموعة units (زي "وضع" للنظام) | `multi-user.target` |
| `.mount` | file system | `home.mount` |

لو ماكتبتش النوع، systemctl بيفترض `.service`.

## 3. start و enable: أهم فرق في الدرس

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 220" role="img" aria-label="start versus enable">
  <text class="vz-label" x="200" y="26" text-anchor="middle">now</text><text class="vz-label" x="530" y="26" text-anchor="middle">after reboot</text>
  <line x1="365" y1="10" x2="365" y2="165" class="vz-arrow vz-dash"/>
  <g data-only="1"><rect class="vz-box" x="80" y="80" width="240" height="70" rx="12"/><text class="vz-label" x="200" y="121" text-anchor="middle">stopped</text><rect class="vz-box" x="410" y="80" width="240" height="70" rx="12"/><text class="vz-label" x="530" y="121" text-anchor="middle">stopped</text><text class="vz-sub vz-mono" x="360" y="190" text-anchor="middle" style="font-size:15px">dnf install httpd</text></g>
  <g data-only="2"><rect class="vz-box vz-app" x="80" y="80" width="240" height="70" rx="12"/><text class="vz-label" x="200" y="121" text-anchor="middle">RUNNING</text><rect class="vz-box vz-kernel" x="410" y="80" width="240" height="70" rx="12"/><text class="vz-label" x="530" y="121" text-anchor="middle">stopped !</text><text class="vz-sub vz-mono" x="360" y="190" text-anchor="middle" style="font-size:15px">systemctl start httpd</text></g>
  <g data-only="3"><rect class="vz-box vz-kernel" x="80" y="80" width="240" height="70" rx="12"/><text class="vz-label" x="200" y="121" text-anchor="middle">stopped !</text><rect class="vz-box vz-app" x="410" y="80" width="240" height="70" rx="12"/><text class="vz-label" x="530" y="121" text-anchor="middle">RUNNING</text><text class="vz-sub vz-mono" x="360" y="190" text-anchor="middle" style="font-size:15px">systemctl enable httpd</text></g>
  <g data-only="4"><rect class="vz-box vz-app" x="80" y="80" width="240" height="70" rx="12"/><text class="vz-label" x="200" y="121" text-anchor="middle">RUNNING</text><rect class="vz-box vz-app" x="410" y="80" width="240" height="70" rx="12"/><text class="vz-label" x="530" y="121" text-anchor="middle">RUNNING</text><text class="vz-sub vz-mono" x="360" y="190" text-anchor="middle" style="font-size:15px">systemctl enable --now httpd</text></g>
</svg>
<ol class="mld-captions">
<li>سطّبت <code>httpd</code>. الـ default في RHEL: مش شغال، ومش هيشتغل مع الـ boot.</li>
<li><code>start</code> بس: شغال دلوقتي... وبعد أول reboot <b>الموقع واقع</b>. أشهر سبب لأعطال بعد الصيانة — وأشهر غلطة في الـ RHCSA.</li>
<li><code>enable</code> بس: هيشتغل بعد الـ reboot، بس <b>دلوقتي لسه واقف</b>.</li>
<li><code>enable --now</code>: الاتنين مع بعض. خليها عادة.</li>
</ol>
</div>

| Command | بيعمل إيه |
|---|---|
| `systemctl status httpd` | الحالة + آخر سطور من الـ log |
| `systemctl start` / `stop` / `restart` | دلوقتي |
| `systemctl reload httpd` | اقرا الـ config من غير ما تقطع على الـ users (لو الـ service بتدعمه) |
| `systemctl enable` / `disable` | مع الـ boot |
| `systemctl is-active` / `is-enabled` | إجابة بكلمة واحدة (ممتازة في الـ scripts) |
| `systemctl mask` / `unmask` | **امنعها تماماً** — محدش يقدر يشغلها حتى بإيده |
| `systemctl list-units --type=service` | اللي شغال دلوقتي |
| `systemctl list-unit-files --type=service` | كل اللي متسطب وهل enabled |
| `systemctl --failed` | اللي وقع |
| `systemctl cat httpd` | الـ unit file نفسه |
| `systemctl list-dependencies httpd` | معتمد على إيه |

<div class="mld-term" data-title="service status" data-prompt="[root@servera ~]#">
<pre class="cmd">systemctl enable --now httpd</pre>
<pre class="out">Created symlink /etc/systemd/system/multi-user.target.wants/httpd.service → /usr/lib/systemd/system/httpd.service.</pre>
<pre class="note">"enable" is just a symlink that multi-user.target follows at boot</pre>
<pre class="cmd">systemctl status httpd</pre>
<pre class="out">● httpd.service - The Apache HTTP Server
     Loaded: loaded (/usr/lib/systemd/system/httpd.service; enabled; preset: disabled)
     Active: active (running) since Thu 2026-12-24 12:01:10 EET; 5s ago
   Main PID: 5120 (httpd)
     Status: "Started, listening on: port 80"
      Tasks: 177 (limit: 23130)
     Memory: 22.4M
     CGroup: /system.slice/httpd.service
             ├─5120 /usr/sbin/httpd -DFOREGROUND
             └─5121 /usr/sbin/httpd -DFOREGROUND</pre>
<pre class="cmd">systemctl is-enabled httpd; systemctl is-active httpd</pre>
<pre class="out">enabled
active</pre>
</div>

**تقرا الـ status إزاي؟** سطر `Loaded` فيه `enabled/disabled` (الـ boot)، وسطر `Active` فيه الحالة دلوقتي:

| Active | معناها |
|---|---|
| `active (running)` | شغالة |
| `active (exited)` | اشتغلت مرة وخلصت بنجاح (oneshot) |
| `active (waiting)` | مستنية حاجة تحصل (timer / socket) |
| `inactive (dead)` | واقفة |
| `failed` | وقعت — شوف الـ logs |

<div class="mld-quiz" data-answer="1">
<p class="q">الـ status بيقول: <code>Loaded: … disabled</code> و <code>Active: active (running)</code>. يعني إيه؟</p>
<button>فيه تناقض، النظام فيه مشكلة</button>
<button>شغالة دلوقتي، بس مش هتشتغل بعد الـ reboot</button>
<button>واقفة</button>
<p class="why">حد عمل <code>start</code> ونسي <code>enable</code>. صلحها بـ <code>systemctl enable httpd</code>.</p>
</div>

## 4. اعمل service بتاعتك

```ini title="/etc/systemd/system/myapp.service"
[Unit]
Description=My small web app
After=network-online.target
Wants=network-online.target

[Service]
User=myapp
WorkingDirectory=/opt/myapp
ExecStart=/usr/bin/python3 -m http.server 8080
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo useradd -r -s /sbin/nologin myapp
sudo mkdir -p /opt/myapp
sudo systemctl daemon-reload            # systemd re-reads unit files
sudo systemctl enable --now myapp
systemctl status myapp
```

- الـ units بتاعة الـ packages في `/usr/lib/systemd/system/` — **ماتعدلهاش**، الـ update هيمسح تعديلك.
- الـ units بتاعتك في `/etc/systemd/system/` (وليها الأولوية).
- عايز تغيّر سطر في service جاهزة؟ `sudo systemctl edit httpd` بيعمل **drop-in** صغير فوقها.
- أي تعديل بإيدك = `systemctl daemon-reload` بعده.

## 5. Service وقعت: امشي كده

1. `systemctl status NAME` ← اقرا آخر سطور.
2. `journalctl -xeu NAME` ← التفاصيل.
3. اختبر الـ config: `httpd -t`، `sshd -t`، `nginx -t`.
4. الـ port مشغول؟ `ss -tlnp | grep :80`.
5. permissions أو SELinux؟ `sudo ausearch -m avc -ts recent`.

## Exercises

**Hands-on:**

1. سطّب `httpd` وخليه شغال دلوقتي وبعد الـ reboot.
2. اتأكد بأمرين بيرجعوا كلمة واحدة.
3. امنع أي حد يشغّل `cups`.
4. اعرض الـ services اللي فشلت في الـ boot.

??? success "Solution"

    ```bash
    sudo dnf install -y httpd
    sudo systemctl enable --now httpd
    systemctl is-active httpd; systemctl is-enabled httpd
    sudo systemctl mask --now cups
    systemctl --failed
    ```

## Quick recap

- [x] firmware ← GRUB ← kernel ← systemd (PID 1) ← services.
- [x] `start` = دلوقتي، `enable` = مع الـ boot، `enable --now` = الاتنين.
- [x] `reload` من غير قطع، `mask` منع نهائي.
- [x] `/usr/lib/systemd/system` للـ packages، `/etc/systemd/system` ليك، و `daemon-reload` بعد التعديل.
- [x] troubleshooting: `status` ← `journalctl -xeu` ← config test ← port ← SELinux.

## Resources

- `man 1 systemctl` · `man 5 systemd.service` · `man 5 systemd.unit`
- [systemd.io](https://systemd.io/) و [man pages بتاعة systemd](https://www.freedesktop.org/software/systemd/man/latest/)

Previous: [08 · Processes](08-processes.md) · Next: [10 · SSH](10-ssh.md)

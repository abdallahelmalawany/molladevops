---
tags:
  - Linux
  - RHCSA
  - RH124
---

# Analyzing & Storing Logs (and Time)

<span class="exam-tag">Lesson 11 · RH124</span>

!!! abstract "الدرس ده في 30 ثانية"
    - فيه نظامين بيشتغلوا مع بعض: **journald** (تدوّر فيه بـ `journalctl`) و **rsyslog** (ملفات نصية في `/var/log`).
    - أهم أمر: `journalctl -u SERVICE -p err --since "1 hour ago"`.
    - الـ journal في الـ default بيتمسح مع الـ **reboot** — لازم تخليه persistent.
    - `logrotate` بيمنع الـ logs تملى الـ disk.
    - الوقت لازم يبقى **مظبوط** (chrony) وإلا الـ logs مالهاش معنى.

## 1. الرسالة بتروح فين؟

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 260" role="img" aria-label="Log message flow through journald and rsyslog">
  <defs><marker id="l11a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep"><rect class="vz-box vz-app" x="15" y="20" width="130" height="44" rx="10"/><text class="vz-label" x="80" y="47" text-anchor="middle">sshd</text><rect class="vz-box vz-app" x="15" y="80" width="130" height="44" rx="10"/><text class="vz-label" x="80" y="107" text-anchor="middle">httpd</text><rect class="vz-box vz-kernel" x="15" y="140" width="130" height="44" rx="10"/><text class="vz-label" x="80" y="167" text-anchor="middle">kernel</text></g>
  <g data-step="2" class="keep"><path class="vz-arrow vz-dash" d="M145,42 L226,92" marker-end="url(#l11a)"/><path class="vz-arrow vz-dash" d="M145,102 L226,102" marker-end="url(#l11a)"/><path class="vz-arrow vz-dash" d="M145,162 L226,112" marker-end="url(#l11a)"/><rect class="vz-box vz-shell" x="230" y="68" width="170" height="68" rx="12"/><text class="vz-label" x="315" y="98" text-anchor="middle">systemd-journald</text><text class="vz-sub vz-mono" x="315" y="118" text-anchor="middle">/run/log/journal</text></g>
  <g data-step="3" class="keep"><path class="vz-arrow vz-dash" d="M400,102 L446,102" marker-end="url(#l11a)"/><rect class="vz-box vz-shell" x="450" y="68" width="100" height="68" rx="12"/><text class="vz-label" x="500" y="107" text-anchor="middle">rsyslog</text></g>
  <g data-step="4" class="keep"><path class="vz-arrow vz-dash" d="M550,90 L576,45" marker-end="url(#l11a)"/><path class="vz-arrow vz-dash" d="M550,102 L576,102" marker-end="url(#l11a)"/><path class="vz-arrow vz-dash" d="M550,114 L576,160" marker-end="url(#l11a)"/>
    <rect class="vz-box" x="580" y="24" width="130" height="40" rx="8"/><text class="vz-sub vz-mono" x="645" y="48" text-anchor="middle">messages</text>
    <rect class="vz-box" x="580" y="82" width="130" height="40" rx="8"/><text class="vz-sub vz-mono" x="645" y="106" text-anchor="middle">secure</text>
    <rect class="vz-box" x="580" y="140" width="130" height="40" rx="8"/><text class="vz-sub vz-mono" x="645" y="164" text-anchor="middle">maillog, cron</text></g>
  <g data-step="5" class="keep"><path class="vz-arrow-accent vz-dash" d="M500,136 L500,206" marker-end="url(#l11a)"/><rect class="vz-chip" x="400" y="210" width="200" height="30" rx="8"/><text class="vz-chip-text" x="500" y="230" text-anchor="middle">central log server</text></g>
</svg>
<ol class="mld-captions">
<li>كل service والـ kernel نفسه بيطلعوا رسايل طول الوقت.</li>
<li><b>systemd-journald</b> بيجمعهم كلهم في مكان واحد ومعاهم metadata: مين، إمتى، PID، أنهي unit.</li>
<li>وبيعدّي نسخة لـ <b>rsyslog</b>.</li>
<li>rsyslog بيوزعهم على ملفات نصية في <code>/var/log</code> حسب النوع والأهمية.</li>
<li>وتقدر تخليه يبعت نسخة لـ <b>log server</b> مركزي — لو السيرفر اتخترق أو مات، الـ logs لسه موجودة.</li>
</ol>
</div>

| File | فيه إيه |
|---|---|
| `/var/log/messages` | أغلب رسايل النظام |
| `/var/log/secure` | login، sudo، SSH — **الـ security** |
| `/var/log/cron` | الـ jobs المجدولة |
| `/var/log/maillog` | الـ mail |
| `/var/log/boot.log` | رسايل الـ boot |
| `/var/log/httpd/` | Apache بيكتب لنفسه هنا |

### الـ priorities

| رقم | الاسم | |
|---|---|---|
| 0–2 | `emerg` `alert` `crit` | كارثة |
| 3 | `err` | غلط |
| 4 | `warning` | خد بالك |
| 5–6 | `notice` `info` | عادي |
| 7 | `debug` | تفاصيل |

`-p err` معناها **err واللي أخطر منها** (0 لـ 3).

## 2. `journalctl`

<div class="mld-term" data-title="searching the journal" data-prompt="[root@servera ~]#">
<pre class="cmd">journalctl -u sshd --since "10 minutes ago"</pre>
<pre class="out">Dec 24 12:31:07 servera sshd[6120]: Failed password for root from 172.25.250.9 port 51422 ssh2
Dec 24 12:31:15 servera sshd[6120]: Connection closed by authenticating user root 172.25.250.9
Dec 24 12:32:40 servera sshd[6188]: Accepted publickey for student from 172.25.250.9 port 51430 ssh2</pre>
<pre class="cmd">journalctl -p err -b --no-pager | tail -n 2</pre>
<pre class="out">Dec 24 09:00:12 servera kernel: Warning: Unmaintained driver is detected: e1000
Dec 24 09:01:44 servera systemd[1]: Failed to start My small web app.</pre>
<pre class="cmd">journalctl -f</pre>
<pre class="note">-f = follow new messages live (Ctrl+C to stop)</pre>
</div>

| Option | بتجيب إيه |
|---|---|
| `-u httpd` | service معينة |
| `-p err` | بالأهمية |
| `-f` / `-n 50` | live / آخر 50 سطر |
| `-e` / `-x` | روح للآخر / شرح إضافي |
| `-b` / `-b -1` | الـ boot ده / اللي قبله |
| `--since` / `--until` | `today`، `"1 hour ago"`، `"2026-12-24 09:00"` |
| `-k` | الـ kernel بس |
| `_PID=812` / `_UID=1000` | بالـ field |
| `-o verbose` | كل الـ fields |

<div class="mld-quiz" data-answer="2">
<p class="q">الـ app وقعت امبارح بالليل، والسيرفر عمل reboot بعدها. <code>journalctl -b -1</code> مابيرجعش حاجة. ليه؟</p>
<button>لازم <code>-f</code></button>
<button>الـ app مابتعملش logs</button>
<button>الـ journal مش persistent واتمسح مع الـ reboot</button>
<p class="why">الـ default بيخزن في <code>/run</code> (RAM). لازم تعمله persistent <b>قبل</b> المشكلة. لحد ما ده يحصل، دوّر في <code>/var/log/messages</code>.</p>
</div>

### خلي الـ journal يعيش بعد الـ reboot

```bash
sudo mkdir -p /var/log/journal
sudo systemd-tmpfiles --create --prefix /var/log/journal
sudo journalctl --flush              # move current logs from /run to disk
journalctl --list-boots              # after the next reboots you'll see more than one
```

في `/etc/systemd/journald.conf`: الـ `Storage=auto` (الـ default) بيكتب على الـ disk **لو الفولدر موجود**. و `SystemMaxUse=1G` بيحدد الحجم. وتنضّف بـ `journalctl --vacuum-time=30d`.

## 3. rsyslog و logrotate

القاعدة في `/etc/rsyslog.conf` و `/etc/rsyslog.d/*.conf` شكلها `facility.priority  destination`:

```text
authpriv.*          /var/log/secure
*.err               /var/log/all-errors.log
local3.*            /var/log/myapp.log
*.*                 @@logserver.example.com:514     # @@ = TCP, @ = UDP
```

```bash
sudo systemctl restart rsyslog
logger -p local3.info "hello from myapp"     # send a test message
tail -n 1 /var/log/myapp.log
```

**logrotate** بيشتغل كل يوم: بيغيّر اسم الملف القديم (`messages-20261220`)، يعمل واحد جديد، ويمسح الأقدم. الإعدادات في `/etc/logrotate.d/`. جرّب من غير تنفيذ: `sudo logrotate -d /etc/logrotate.conf`.

## 4. الوقت: `timedatectl` و chrony

لو ساعة سيرفرين مختلفة، مستحيل ترتب الأحداث — وكمان TLS و Kerberos بيقعوا.

<div class="mld-term" data-title="time" data-prompt="[root@servera ~]#">
<pre class="cmd">timedatectl</pre>
<pre class="out">               Local time: Thu 2026-12-24 12:40:11 EET
           Universal time: Thu 2026-12-24 10:40:11 UTC
                 RTC time: Thu 2026-12-24 10:40:11
                Time zone: Africa/Cairo (EET, +0200)
System clock synchronized: yes
              NTP service: active</pre>
<pre class="cmd">timedatectl set-timezone Africa/Cairo</pre>
<pre class="cmd">chronyc sources</pre>
<pre class="out">MS Name/IP address         Stratum Poll Reach LastRx Last sample
===============================================================================
^* time.example.com              2   6   377    21   +112us[ +140us] +/-   14ms</pre>
<pre class="note">^* = the server we're synchronised with</pre>
</div>

- الـ NTP servers في `/etc/chrony.conf` (`server time.example.com iburst`)، وبعد التعديل `systemctl restart chronyd`.
- `timedatectl set-ntp true` بيشغّل الـ sync.
- لاقي الـ timezone: `timedatectl list-timezones | grep Cairo`.

## Exercises

**Hands-on:**

1. لاقي كل محاولات الـ login الفاشلة النهارده.
2. خلي الـ journal persistent واتأكد.
3. خلي كل رسايل الـ `debug` والأعلى تتكتب في `/var/log/messages-debug`، وجرّبها.

??? success "Solution"

    ```bash
    sudo journalctl -u sshd --since today | grep "Failed password"

    sudo mkdir -p /var/log/journal
    sudo systemd-tmpfiles --create --prefix /var/log/journal
    sudo journalctl --flush
    ls /var/log/journal/

    echo '*.debug /var/log/messages-debug' | sudo tee /etc/rsyslog.d/debug.conf
    sudo systemctl restart rsyslog
    logger -p user.debug "Debug test"
    sudo tail -n 2 /var/log/messages-debug
    ```

## Quick recap

- [x] journald (`journalctl`) + rsyslog (`/var/log/*`).
- [x] `-u` `-p` `-b` `-f` `--since`.
- [x] Persistent: `/var/log/journal` موجود.
- [x] `/var/log/secure` للـ login والـ sudo.
- [x] `logger` للتجربة و `logrotate` للمساحة.
- [x] `timedatectl` و `chronyc sources`.

## Resources

- `man 1 journalctl` · `man 5 journald.conf` · `man 5 rsyslog.conf` · `man 8 logrotate`
- [rsyslog documentation](https://www.rsyslog.com/doc/) · [chrony documentation](https://chrony-project.org/documentation.html)

Previous: [10 · SSH](10-ssh.md) · Next: [12 · Networking](12-networking.md)

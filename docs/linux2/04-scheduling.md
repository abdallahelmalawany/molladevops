---
tags:
  - Linux
  - RHCSA
  - RH134
---

# Scheduling Tasks

<span class="exam-tag">Playlist: Chapter 3 · Part 1</span>

!!! abstract "الدرس ده في 30 ثانية"
    - مرة واحدة ← **`at`**. كل فترة ← **`cron`** أو **systemd timer**.
    - `crontab -e`: دقيقة · ساعة · يوم · شهر · يوم الأسبوع · الأمر.
    - cron مالوش `PATH` بتاعك. اكتب **المسار الكامل**.
    - Timer بيكسب: logs في الـ journal، ولو الجهاز كان مقفول يعوّض.
    - ملفات مؤقتة؟ `systemd-tmpfiles`.

## 1. `at`: مرة واحدة

<div class="mld-term" data-title="at" data-prompt="[ali@servera ~]$">
<pre class="cmd">echo 'tar -czf ~/etc.tgz /etc/hosts' | at 21:00</pre>
<pre class="out">job 4 at Mon Dec 28 21:00:00 2026</pre>
<pre class="cmd">at now +2 hours</pre>
<pre class="out">at&gt; /usr/local/bin/report.sh
at&gt; &lt;EOT&gt;</pre>
<pre class="cmd">atq</pre>
<pre class="out">4   Mon Dec 28 21:00:00 2026 a ali
5   Mon Dec 28 17:10:00 2026 a ali</pre>
<pre class="cmd">atrm 5</pre>
</div>

محتاج `atd` شغال: `systemctl enable --now atd`. بتقفل بـ `Ctrl+D`. و `at -c 4` يوريك الـ job فيها إيه.

## 2. cron

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 250" role="img" aria-label="The five cron fields">
<marker id="m041" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect class="vz-box vz-shell" x="60" y="60" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="105" y="82" text-anchor="middle">30</text><rect class="vz-box vz-shell" x="153" y="60" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="198" y="82" text-anchor="middle">2</text><rect class="vz-box vz-shell" x="246" y="60" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="291" y="82" text-anchor="middle">*</text><rect class="vz-box vz-shell" x="339" y="60" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="384" y="82" text-anchor="middle">*</text><rect class="vz-box vz-shell" x="432" y="60" width="90" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="477" y="82" text-anchor="middle">1</text></g>
<g><text class="vz-label vz-mono" x="555" y="82" text-anchor="start">backup.sh</text></g>
<g data-step="1" class="keep"><text class="vz-sub" x="105" y="45" text-anchor="middle">minute</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="105" y="125" text-anchor="middle">0-59</text></g>
<g data-step="2" class="keep"><text class="vz-sub" x="198" y="45" text-anchor="middle">hour</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="198" y="125" text-anchor="middle">0-23</text></g>
<g data-step="3" class="keep"><text class="vz-sub" x="291" y="45" text-anchor="middle">day</text></g>
<g data-step="3" class="keep"><text class="vz-sub" x="384" y="45" text-anchor="middle">month</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="338" y="125" text-anchor="middle">* = every</text></g>
<g data-step="4" class="keep"><text class="vz-sub" x="477" y="45" text-anchor="middle">weekday</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="477" y="125" text-anchor="middle">0 = Sun, 1 = Mon</text></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="190" text-anchor="middle">every Monday at 02:30</text></g>
</svg>
<ol class="mld-captions">
<li>الدقيقة <b>الأول</b> (أشهر غلطة).</li>
<li>الساعة، 24 ساعة.</li>
<li>اليوم والشهر: أي واحد.</li>
<li>يوم الأسبوع: الاتنين.</li>
<li>اقراها من اليمين: كل اتنين الساعة 2:30.</li>
</ol>
</div>

| Schedule | يعني |
|---|---|
| `*/5 * * * *` | كل 5 دقايق |
| `0 9-17 * * 0-4` | كل ساعة من 9 لـ 5، الأحد للخميس |
| `0 0 1,15 * *` | يوم 1 و 15 نص الليل |
| `@reboot` · `@daily` | أول ما يقوم · كل يوم |

```bash
crontab -e            # edit mine
crontab -l            # list mine
crontab -r            # remove ALL of mine, no question asked
sudo crontab -u ali -e
```

### cron النظام

- `/etc/cron.d/*` و `/etc/crontab`: فيهم عمود زيادة: **الـ user**.
- `/etc/cron.daily/` وأخواتها: حط script وخلاص.
- **anacron** هو اللي بيشغّل الـ daily، ولو الجهاز كان مقفول يعوّضها.

```text
# /etc/cron.d/backup
30 2 * * 1  root  /usr/local/bin/backup.sh
```

<div class="mld-quiz" data-answer="1">
<p class="q">الـ script شغال بإيدك، ومن cron لأ. أول سببين؟</p>
<button>cron مقفول</button>
<button>الـ <code>PATH</code> مختلف، ومفيش environment بتاعك</button>
<button>لازم root</button>
<p class="why">اكتب <code>/usr/bin/podman</code> مش <code>podman</code>، والملفات بمسار كامل. وسجّل: <code>&gt;&gt; /var/log/x.log 2&gt;&amp;1</code>.</p>
</div>

مين مسموحله؟ `/etc/cron.allow` لو موجود: دول بس. وإلا `/etc/cron.deny`: الكل إلا دول.

## 3. systemd timers

ملفين: service (الشغل) و timer (الميعاد)، بنفس الاسم:

```ini
# /etc/systemd/system/backup.service
[Unit]
Description=Back up /etc

[Service]
Type=oneshot
ExecStart=/usr/bin/tar -czf /var/backups/etc.tar.gz /etc
```

```ini
# /etc/systemd/system/backup.timer
[Unit]
Description=Nightly backup of /etc

[Timer]
OnCalendar=*-*-* 02:30:00
RandomizedDelaySec=10min
Persistent=true

[Install]
WantedBy=timers.target
```

<div class="mld-term" data-title="a timer" data-prompt="[root@servera ~]#">
<pre class="cmd">systemd-analyze calendar "Mon..Fri 08:30"</pre>
<pre class="out">Normalized form: Mon..Fri *-*-* 08:30:00
    Next elapse: Mon 2026-12-28 08:30:00 EET</pre>
<pre class="cmd">systemctl daemon-reload</pre>
<pre class="cmd">systemctl enable --now backup.timer</pre>
<pre class="cmd">systemctl list-timers backup.timer</pre>
<pre class="note">test the job now, without waiting for the night</pre>
<pre class="cmd">systemctl start backup.service</pre>
<pre class="cmd">journalctl -u backup.service -n 5</pre>
</div>

- شغّل الـ **timer** بـ enable، مش الـ service.
- `Persistent=true`: كان مقفول وقتها؟ يشتغل أول ما يقوم.
- `OnUnitActiveSec=15min`: كل ربع ساعة من آخر مرة.

<div class="mld-quiz" data-answer="1">
<p class="q">عايز <code>dnf-makecache.timer</code> كل ساعتين. تعدّل الملف في <code>/usr/lib/systemd/system</code>؟</p>
<button>أيوه</button>
<button>لأ: <code>systemctl edit dnf-makecache.timer</code></button>
<button>امسحه</button>
<p class="why"><code>/usr/lib</code> بيتمسح مع أي update. الـ edit بيعمل override في <code>/etc/systemd/system</code>. وخد بالك: اكتب <code>OnCalendar=</code> فاضية الأول تمسح القديم.</p>
</div>

## 4. cron ولا timer؟

| | cron | timer |
|---|---|---|
| سطر واحد وخلاص | أيوه | لأ، ملفين |
| الـ logs | إنت تعملها | `journalctl -u` |
| فاته الميعاد | لأ (anacron بس) | `Persistent=true` |
| ممنوع يشتغل فوق نفسه | `flock` | جاهزة |
| يستنى الشبكة أو الـ mount | لأ | `After=` |

## 5. ملفات مؤقتة

```text
# /etc/tmpfiles.d/myapp.conf
# type path         mode user group age
d      /run/myapp   0750 ali  devs  1d
```

```bash
systemd-tmpfiles --create /etc/tmpfiles.d/myapp.conf
systemd-tmpfiles --clean  /etc/tmpfiles.d/myapp.conf    # delete what is older than 1d
```

ليه؟ `/run` بيتمسح مع كل reboot، فالفولدر لازم يتعمل كل مرة.

## Exercises

1. الـ user `ali`: كل يوم 14:23 يكتب "hello" في الـ log.
2. timer كل دقيقتين بيكتب في الـ journal.
3. امنع `mona` من cron.

??? success "Solution"

    ```bash
    # 1
    sudo crontab -u ali -e
    #   23 14 * * * /usr/bin/logger "hello"

    # 2: /etc/systemd/system/tick.service -> Type=oneshot, ExecStart=/usr/bin/logger tick
    #    /etc/systemd/system/tick.timer   -> OnCalendar=*:0/2, WantedBy=timers.target
    sudo systemctl daemon-reload
    sudo systemctl enable --now tick.timer
    journalctl -t root -f

    # 3
    echo mona | sudo tee -a /etc/cron.deny
    ```

## Quick recap

- [x] at مرة، cron و timer كتير.
- [x] دقيقة ساعة يوم شهر أسبوع.
- [x] مسارات كاملة.
- [x] `systemd-analyze calendar` قبل ما تعتمد.
- [x] enable للـ **timer**.

## Resources

- `man 5 crontab` · `man 7 systemd.time` · `man 5 tmpfiles.d` · [crontab.guru](https://crontab.guru/)

Previous: [03 · Regular expressions](03-regex.md) · Next: [05 · Tuning](05-tuning.md)

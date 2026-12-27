---
tags:
  - Linux
  - RHCSA
  - RH134
---

# Tuning Performance

<span class="exam-tag">Playlist: Chapter 3 · Part 2</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **tuned**: profiles جاهزة. اختار واحد حسب شغل السيرفر.
    - `tuned-adm active` · `recommend` · `profile NAME`.
    - **nice**: من **−20** (أهم) لـ **19** (مؤدب). الافتراضي 0.
    - أي user يقدر **يزوّد** الـ nice. التقليل لـ root بس.

## 1. tuned

بدل ما تحفظ 40 `sysctl`، قول "ده database" أو "ده VM":

| Profile | لـ |
|---|---|
| `balanced` | وسط بين السرعة والكهربا |
| `powersave` | أقل كهربا |
| `throughput-performance` | سيرفر شغله كتير |
| `latency-performance` | رد سريع |
| `network-latency` · `network-throughput` | زي اللي فوق، للشبكة |
| `virtual-guest` | VM |
| `virtual-host` | عليه VMs |

<div class="mld-term" data-title="tuned" data-prompt="[root@servera ~]#">
<pre class="cmd">systemctl enable --now tuned</pre>
<pre class="cmd">tuned-adm active</pre>
<pre class="out">Current active profile: virtual-guest</pre>
<pre class="cmd">tuned-adm recommend</pre>
<pre class="out">virtual-guest</pre>
<pre class="cmd">tuned-adm profile throughput-performance</pre>
<pre class="cmd">tuned-adm verify</pre>
<pre class="out">Verification succeeded, current system settings match the preset profile.</pre>
<pre class="cmd">tuned-adm off</pre>
</div>

في الامتحان "configure the recommended profile" = `tuned-adm recommend` وبعدين `profile` باللي طلع.

عايز profile بتاعك؟ فولدر فيه `tuned.conf` بـ `include=throughput-performance` والفرق بس. مكانه `/etc/tuned/profiles/NAME/` في الجديد، و `/etc/tuned/NAME/` في الأقدم.

<div class="mld-quiz" data-answer="1">
<p class="q">غيّرت <code>vm.swappiness</code> بـ <code>sysctl -w</code> ورجعت لوحدها. مين رجّعها؟</p>
<button>الـ kernel</button>
<button>غالباً tuned، أو reboot</button>
<button>SELinux</button>
<p class="why">الـ profile بيطبّق قيمه. حطها في profile بتاعك علشان مايتخانقوش.</p>
</div>

## 2. nice: مين ياخد الـ CPU الأول؟

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 250" role="img" aria-label="Nice values share the CPU">
<marker id="m051" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><polyline class="vz-arrow" points="40,190 690,190" marker-end="url(#m051)"/></g>
<g><text class="vz-sub" x="60" y="215" text-anchor="middle">-20</text></g>
<g><text class="vz-sub" x="360" y="215" text-anchor="middle">0</text></g>
<g><text class="vz-sub" x="660" y="215" text-anchor="middle">19</text></g>
<g data-only="1"><rect class="vz-box vz-hw" x="310" y="110" width="100" height="50" rx="3"/><text class="vz-label" x="360" y="140" text-anchor="middle">default</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="70" text-anchor="middle">everything starts at 0</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="560" y="110" width="110" height="50" rx="3"/><text class="vz-label" x="615" y="131.5" text-anchor="middle">backup</text><text class="vz-sub" x="615" y="149.5" text-anchor="middle">nice 15</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="70" text-anchor="middle">nice = I can wait</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="70" y="110" width="110" height="50" rx="3"/><text class="vz-label" x="125" y="131.5" text-anchor="middle">database</text><text class="vz-sub" x="125" y="149.5" text-anchor="middle">nice -10</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="70" text-anchor="middle">only root may go below 0</text></g>
</svg>
<ol class="mld-captions">
<li>كل process بتبدأ بـ 0.</li>
<li>backup مش مستعجل؟ خليه <b>19</b> ناحية المؤدبين.</li>
<li>الـ database أهم؟ بالسالب. ومحتاج root.</li>
</ol>
</div>

<div class="mld-term" data-title="nice and renice" data-prompt="[ali@servera ~]$">
<pre class="cmd">nice -n 10 ./backup.sh &amp;</pre>
<pre class="cmd">ps -o pid,ni,comm -C backup.sh</pre>
<pre class="out">    PID  NI COMMAND
  11585  10 backup.sh</pre>
<pre class="cmd">renice -n 15 -p 11585</pre>
<pre class="out">11585 (process ID) old priority 10, new priority 15</pre>
<pre class="cmd">renice -n 5 -p 11585</pre>
<pre class="out">renice: failed to set priority for 11585 (process ID): Permission denied</pre>
</div>

الـ nice **مابيفرقش لو الـ CPU فاضي**. ده ترتيب وقت الزحمة بس، مش حد أقصى. عايز حد؟

```bash
systemd-run --scope -p CPUQuota=50% ./heavy.sh
systemctl set-property httpd.service CPUWeight=200 MemoryMax=2G
```

<div class="mld-quiz" data-answer="1">
<p class="q">script بـ nice 19 وواخد 100% CPU. ده bug؟</p>
<button>أيوه</button>
<button>لأ، مفيش حد تاني عايزه</button>
<button>لازم kill</button>
<p class="why">أول ما حد تاني يحتاج، هيتأخر. لو مضايقك الرقم نفسه استخدم <code>CPUQuota</code>.</p>
</div>

## 3. قبل ما تـ tune: دوّر على المشكلة

| البطء من | الأمر | العلامة |
|---|---|---|
| CPU | `top` · `uptime` | load أكبر من عدد الـ cores |
| Memory | `free -h` · `vmstat 1` | `si/so` مش صفر |
| Disk | `iostat -xz 1` | `%util` قريب من 100 |
| Network | `ss -s` · `sar -n DEV 1` | |

(`iostat` و `sar` من package اسمه `sysstat`.) تفاصيل load average في [الكورس الأول](../linux/08-processes.md).

## Exercises

1. خلي الـ profile هو الـ recommended.
2. شغّل `sha1sum /dev/zero &` مرتين: واحدة nice 0 وواحدة 10. قارن الـ `%CPU` في `top`.
3. لاقي أكتر process واخدة CPU وخلي الـ nice بتاعها 5.

??? success "Solution"

    ```bash
    sudo tuned-adm profile "$(tuned-adm recommend)"

    # pin both to one CPU, otherwise each one gets its own core
    taskset -c 0 sha1sum /dev/zero &
    taskset -c 0 nice -n 10 sha1sum /dev/zero &
    top -d 1            # roughly 90% against 10%
    pkill sha1sum

    ps -eo pid,ni,%cpu,comm --sort=-%cpu | head -n 3
    sudo renice -n 5 -p PID
    ```

## Quick recap

- [x] `tuned-adm recommend` ← `profile`.
- [x] −20 أهم، 19 مؤدب.
- [x] nice بداية، renice وهي شغالة.
- [x] nice ترتيب، `CPUQuota` حد.

## Resources

- `man tuned-adm` · `man tuned-profiles` · `man 1 nice` · [TuneD](https://tuned-project.org/)

Previous: [04 · Scheduling](04-scheduling.md) · Next: [06 · ACLs](06-acls.md)

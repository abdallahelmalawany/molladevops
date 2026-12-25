---
tags:
  - Linux
  - RHCSA
  - RH124
---

# Monitoring & Managing Processes

<span class="exam-tag">Lesson 08 · RH124</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Process** = برنامج شغال دلوقتي، وليه رقم **PID**.
    - كل process ليها أب (**PPID**)، والجد الأكبر هو **systemd** (PID 1).
    - تشوفهم بـ `ps aux` و `top`، وتكلمهم بالـ **signals**: `kill PID`.
    - `SIGTERM` (15) = "اقفل بالذوق"، و `SIGKILL` (9) = "اتقتل دلوقتي".
    - **Load average** بتتقارن بعدد الـ CPUs.

## 1. حياة الـ process

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 240" role="img" aria-label="Process life cycle: fork, exec, exit, zombie, reap">
  <defs><marker id="l8a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep"><rect class="vz-box vz-shell" x="20" y="30" width="150" height="58" rx="12"/><text class="vz-label" x="95" y="56" text-anchor="middle">bash</text><text class="vz-sub vz-mono" x="95" y="75" text-anchor="middle">PID 2100</text></g>
  <g data-step="2" class="keep"><path class="vz-arrow vz-dash" d="M95,88 L95,146" marker-end="url(#l8a)"/><text class="vz-sub vz-mono" x="106" y="120">fork()</text><rect class="vz-box vz-shell" x="20" y="150" width="150" height="58" rx="12"/><text class="vz-label" x="95" y="176" text-anchor="middle">bash (copy)</text><text class="vz-sub vz-mono" x="95" y="195" text-anchor="middle">PID 2345  PPID 2100</text></g>
  <g data-step="3" class="keep"><path class="vz-arrow vz-dash" d="M170,179 L256,179" marker-end="url(#l8a)"/><text class="vz-sub vz-mono" x="190" y="170">exec()</text><rect class="vz-box vz-app" x="260" y="150" width="150" height="58" rx="12"/><text class="vz-label" x="335" y="176" text-anchor="middle">ls</text><text class="vz-sub vz-mono" x="335" y="195" text-anchor="middle">PID 2345</text></g>
  <g data-step="4" class="keep"><path class="vz-arrow vz-dash" d="M410,179 L496,179" marker-end="url(#l8a)"/><text class="vz-sub vz-mono" x="430" y="170">exit(0)</text><rect class="vz-box vz-kernel" x="500" y="150" width="150" height="58" rx="12"/><text class="vz-label" x="575" y="176" text-anchor="middle">zombie (Z)</text><text class="vz-sub" x="575" y="195" text-anchor="middle">only the exit code left</text></g>
  <g data-step="5" class="keep"><path class="vz-arrow-accent vz-dash" d="M575,150 C575,60 400,59 174,59" marker-end="url(#l8a)"/><text class="vz-sub" x="400" y="48">parent reads the exit code → zombie gone</text></g>
</svg>
<ol class="mld-captions">
<li>إنت في <code>bash</code> وكتبت <code>ls</code>.</li>
<li>bash بيعمل <b>fork</b>: نسخة طبق الأصل منه بـ PID جديد.</li>
<li>النسخة بتعمل <b>exec</b>: بتستبدل نفسها ببرنامج <code>ls</code> — نفس الـ PID وبرنامج جديد.</li>
<li><code>ls</code> خلص. بيفضل منه سطر صغير فيه الـ exit code بس: ده الـ <b>zombie</b>.</li>
<li>الأب (bash) بيقرا الـ exit code والـ zombie بيختفي. zombie بيفضل كتير = <b>الأب</b> فيه bug.</li>
</ol>
</div>

### الحالات اللي هتشوفها في عمود `STAT`

| State | معناها | تقلق؟ |
|---|---|---|
| **R** | شغالة أو مستنية دورها على الـ CPU | لأ |
| **S** | نايمة مستنية حاجة (network، input…) — أغلب الـ processes كده | لأ |
| **D** | مستنية الـ **disk / NFS** ومش بترد على أي signal | لو كتير: مشكلة storage |
| **T** | موقوفة (`Ctrl+Z`) | لأ |
| **Z** | zombie | لو بتزيد: بص على الأب |

حروف إضافية: `s` session leader، `+` في الـ foreground، `l` multi-threaded، `<` و `N` أولوية عالية / قليلة.

## 2. مين شغال؟ `ps` و `pgrep`

<div class="mld-term" data-title="listing processes">
<pre class="cmd">ps aux | head -n 4</pre>
<pre class="out">USER  PID %CPU %MEM    VSZ   RSS TTY   STAT START   TIME COMMAND
root    1  0.0  0.4 173208 17012 ?     Ss   09:00   0:02 /usr/lib/systemd/systemd
root    2  0.0  0.0      0     0 ?     S    09:00   0:00 [kthreadd]
root  812  0.0  0.2  16104  9120 ?     Ss   09:00   0:00 sshd: /usr/sbin/sshd -D</pre>
<pre class="note">names in [ ] are kernel threads · "?" = no terminal (a daemon)</pre>
<pre class="cmd">ps aux --sort=-%mem | head -n 5</pre>
<pre class="note">top memory users</pre>
<pre class="cmd">pgrep -l sshd</pre>
<pre class="out">812 sshd</pre>
<pre class="cmd">ps -fp 812</pre>
<pre class="out">UID   PID  PPID  C STIME TTY      TIME CMD
root  812     1  0 09:00 ?    00:00:00 sshd: /usr/sbin/sshd -D</pre>
</div>

`pstree -p` بيوريك شجرة الآباء والأبناء، و `ps axjf` نفس الفكرة.

## 3. Jobs: شغّل حاجة في الخلفية

| Command / key | بيعمل إيه |
|---|---|
| `cmd &` | شغّلها في الـ background من الأول |
| `Ctrl+Z` | وقّف اللي شغالة قدامك (suspend) |
| `jobs` | لستة الـ jobs في الـ shell ده |
| `bg %1` / `fg %1` | كمّلها في الخلفية / رجّعها قدامك |

<div class="mld-term" data-title="job control">
<pre class="cmd">sleep 600</pre>
<pre class="out">^Z
[1]+  Stopped                 sleep 600</pre>
<pre class="cmd">bg %1</pre>
<pre class="out">[1]+ sleep 600 &amp;</pre>
<pre class="cmd">jobs</pre>
<pre class="out">[1]+  Running                 sleep 600 &amp;</pre>
<pre class="cmd">kill %1</pre>
<pre class="out">[1]+  Terminated              sleep 600</pre>
</div>

!!! warning "هتقفل الـ SSH؟"
    الـ jobs دي مربوطة بالـ session وممكن تموت معاها. لحاجة طويلة استخدم `tmux`، أو اعملها systemd service ([الدرس الجاي](09-services.md)).

## 4. Signals: إزاي "تكلم" process

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 210" role="img" aria-label="SIGTERM versus SIGKILL">
  <defs><marker id="l8b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep"><rect class="vz-box" x="20" y="70" width="140" height="60" rx="12"/><text class="vz-label" x="90" y="105" text-anchor="middle">You</text><rect class="vz-box vz-app" x="520" y="70" width="180" height="60" rx="12"/><text class="vz-label" x="610" y="97" text-anchor="middle">database</text><text class="vz-sub vz-mono" x="610" y="117" text-anchor="middle">PID 4321</text></g>
  <g data-only="2"><path class="vz-arrow-accent vz-dash" d="M160,100 L516,100" marker-end="url(#l8b)"/><text class="vz-label vz-mono" x="338" y="88" text-anchor="middle">kill 4321  (SIGTERM 15)</text><text class="vz-sub" x="610" y="156" text-anchor="middle" style="font-size:13px">saves data, closes files, exits</text></g>
  <g data-only="3"><rect class="vz-box vz-kernel" x="270" y="66" width="140" height="68" rx="12"/><text class="vz-label" x="340" y="105" text-anchor="middle">kernel</text><path class="vz-arrow" d="M160,100 L266,100" marker-end="url(#l8b)"/><path class="vz-arrow-accent vz-dash" d="M410,100 L516,100" marker-end="url(#l8b)"/><text class="vz-label vz-mono" x="340" y="46" text-anchor="middle">kill -9 4321  (SIGKILL)</text><text class="vz-sub" x="610" y="156" text-anchor="middle" style="font-size:13px">removed instantly, no cleanup</text></g>
</svg>
<ol class="mld-captions">
<li>عندك process واقفة ومش بترد، وعايز تقفلها.</li>
<li><code>kill PID</code> بيبعت <b>SIGTERM</b>: طلب محترم. البرنامج بياخد فرصة يحفظ الداتا ويقفل نضيف. ابدأ بيها <b>دايماً</b>.</li>
<li><code>kill -9 PID</code> = <b>SIGKILL</b>: الـ kernel بيشيلها على طول والبرنامج مش بياخد خبر. ممكن تبوّظ داتا — آخر حل بس.</li>
</ol>
</div>

| Signal | رقم | معناه |
|---|---|---|
| `SIGHUP` | 1 | الـ terminal اتقفل، ولكتير من الـ daemons: **اقرا الـ config تاني** |
| `SIGINT` | 2 | `Ctrl+C` |
| `SIGKILL` | 9 | اتقتل فوراً (مايتمنعش) |
| `SIGTERM` | 15 | اقفل بالذوق — **الـ default** |
| `SIGCONT` | 18 | كمّل |
| `SIGSTOP` | 19 | وقّف (مايتمنعش) |
| `SIGTSTP` | 20 | `Ctrl+Z` |

```bash
kill 4321                  # by PID (SIGTERM)
kill -9 4321               # last resort
killall httpd              # by exact name
pkill -u ali               # every process of a user
pkill -t pts/1             # everything on one terminal
pgrep -l -u ali            # check first who would be hit
```

<div class="mld-quiz" data-answer="1">
<p class="q">process في حالة <code>D</code> ومش بتموت حتى بـ <code>kill -9</code>. ليه؟</p>
<button>لازم تبقى root</button>
<button>مستنية الـ I/O جوه الـ kernel، والـ signal هيوصل لما الـ I/O يخلص</button>
<button>هي zombie</button>
<p class="why">الـ D = uninterruptible sleep. بص على الـ storage: NFS server واقع؟ disk تعبان؟</p>
</div>

## 5. السيرفر بطيء: `top` و load average

<div class="mld-term" data-title="is the server overloaded?">
<pre class="cmd">uptime</pre>
<pre class="out"> 11:42:07 up 12 days,  3:10,  2 users,  load average: 5.92, 3.10, 1.45</pre>
<pre class="cmd">nproc</pre>
<pre class="out">4</pre>
<pre class="note">5.92 / 4 CPUs = 1.48 → more work than CPUs, and rising (1.45 → 3.10 → 5.92)</pre>
</div>

الـ 3 أرقام = متوسط آخر **1 و 5 و 15 دقيقة** للـ processes اللي شغالة أو مستنية CPU **أو disk**.

| load ÷ عدد الـ CPUs | معناها |
|---|---|
| أقل من 1 | فيه طاقة فاضية |
| حوالي 1 | مليان بالظبط |
| أكتر من 1 | فيه طابور — processes بتستنى |

**مفاتيح `top`:**

| Key | بيعمل إيه |
|---|---|
| `P` / `M` | رتّب بالـ CPU / بالـ memory |
| `1` | كل CPU لوحده |
| `u` | user معين |
| `k` | ابعت signal لـ process |
| `r` | غيّر الأولوية (renice) |
| `W` / `q` | احفظ الإعدادات / خروج |

في سطر الـ CPU: **`wa`** عالي = الـ disk هو الـ bottleneck، و **`us`** عالي = الـ apps، و **`sy`** عالي = الـ kernel، و **`st`** عالي = الـ VM مش واخدة وقتها من الـ hypervisor.

## Exercises

**Hands-on:**

1. شغّل 3 مرات `sleep 1000 &`، ولاقي الـ PIDs بتاعتهم.
2. وقّف واحدة، وكمّلها، وبعدين اقفل التلاتة بأمر واحد.
3. لاقي أكتر 3 processes بتاكل memory.

??? success "Solution"

    ```bash
    for i in 1 2 3; do sleep 1000 & done
    pgrep -a sleep
    kill -SIGSTOP %1; jobs        # Stopped
    kill -SIGCONT %1; jobs        # Running
    pkill sleep

    ps aux --sort=-%mem | head -n 4
    ```

<div class="mld-quiz" data-answer="2">
<p class="q">سيرفر فيه 8 CPUs و <code>load average: 7.8, 7.9, 8.1</code>. حالته إيه؟</p>
<button>كارثة</button>
<button>فاضي تقريباً</button>
<button>مليان بس مش overloaded، ومستقر</button>
<p class="why">8 ÷ 8 ≈ 1: كل الـ CPUs مشغولة ومفيش طابور كبير، والأرقام ثابتة.</p>
</div>

## Quick recap

- [x] fork ← exec ← exit ← الأب بيقرا الـ exit code (وإلا zombie).
- [x] States: R S D T Z.
- [x] `ps aux --sort=-%cpu`، `pgrep`، `top`.
- [x] `&`، `Ctrl+Z`، `jobs`، `bg`، `fg`.
- [x] SIGTERM (15) الأول، و SIGKILL (9) آخر حل، و SIGHUP للـ reload.
- [x] Load average ÷ عدد الـ CPUs (`nproc`).

## Resources

- `man 1 ps` · `man 1 top` · `man 7 signal`
- [man7.org: signal(7)](https://man7.org/linux/man-pages/man7/signal.7.html)

Previous: [07 · Permissions](07-permissions.md) · Next: [09 · Services & systemd](09-services.md)

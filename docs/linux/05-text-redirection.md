---
tags:
  - Linux
  - RHCSA
  - RH124
---

# Text Files, Redirection, Pipes & Vim

<span class="exam-tag">Lesson 05 · RH124</span>

!!! abstract "الدرس ده في 30 ثانية"
    - كل برنامج ليه 3 قنوات: **stdin (0)** داخل، **stdout (1)** النتيجة، **stderr (2)** الأخطاء.
    - `>` بيكتب في ملف (**ويمسح القديم**)، `>>` بيزوّد في الآخر.
    - `|` بيوصّل output أمر بـ input أمر تاني.
    - **Vim**: ادخل بـ `i`، اخرج من الكتابة بـ `Esc`، احفظ واقفل بـ `:wq`.
    - **Shell variables** بتخزن قيم، و `export` بيخلي البرامج التانية تشوفها.

## 1. الـ 3 قنوات

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 270" role="img" aria-label="stdin, stdout and stderr redirection">
  <defs><marker id="l5a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep"><rect class="vz-box vz-shell" x="280" y="90" width="160" height="90" rx="14"/><text class="vz-label" x="360" y="130" text-anchor="middle">command</text><text class="vz-sub vz-mono" x="360" y="152" text-anchor="middle">e.g. find</text></g>
  <g data-step="2" class="keep"><rect class="vz-box" x="30" y="108" width="140" height="54" rx="10"/><text class="vz-label" x="100" y="140" text-anchor="middle">keyboard</text><path class="vz-arrow vz-dash" d="M170,135 L276,135" marker-end="url(#l5a)"/><text class="vz-sub vz-mono" x="223" y="126" text-anchor="middle">0 stdin</text></g>
  <g data-step="3" class="keep"><path class="vz-arrow vz-dash" d="M440,115 L536,70" marker-end="url(#l5a)"/><text class="vz-sub vz-mono" x="476" y="78" text-anchor="middle">1 stdout</text></g>
  <g data-step="4" class="keep"><path class="vz-arrow vz-dash" d="M440,155 L536,205" marker-end="url(#l5a)"/><text class="vz-sub vz-mono" x="476" y="204" text-anchor="middle">2 stderr</text></g>
  <g data-only="3"><rect class="vz-box" x="540" y="45" width="150" height="50" rx="10"/><text class="vz-label" x="615" y="75" text-anchor="middle">screen</text></g>
  <g data-only="4"><rect class="vz-box" x="540" y="45" width="150" height="50" rx="10"/><text class="vz-label" x="615" y="75" text-anchor="middle">screen</text><rect class="vz-box" x="540" y="180" width="150" height="50" rx="10"/><text class="vz-label" x="615" y="210" text-anchor="middle">screen too</text></g>
  <g data-only="5"><rect class="vz-box vz-app" x="540" y="45" width="150" height="50" rx="10"/><text class="vz-label vz-mono" x="615" y="75" text-anchor="middle">out.txt</text><rect class="vz-box" x="540" y="180" width="150" height="50" rx="10"/><text class="vz-label" x="615" y="210" text-anchor="middle">screen</text><rect class="vz-chip" x="280" y="20" width="160" height="26" rx="6"/><text class="vz-chip-text vz-mono" x="360" y="37" text-anchor="middle">command &gt; out.txt</text></g>
  <g data-only="6"><rect class="vz-box vz-app" x="540" y="45" width="150" height="50" rx="10"/><text class="vz-label vz-mono" x="615" y="75" text-anchor="middle">out.txt</text><rect class="vz-box vz-kernel" x="540" y="180" width="150" height="50" rx="10"/><text class="vz-label vz-mono" x="615" y="210" text-anchor="middle">/dev/null</text><rect class="vz-chip" x="235" y="20" width="250" height="26" rx="6"/><text class="vz-chip-text vz-mono" x="360" y="37" text-anchor="middle">command &gt; out.txt 2&gt; /dev/null</text></g>
</svg>
<ol class="mld-captions">
<li>أي أمر بتشغله بيتفتح له 3 قنوات أوتوماتيك.</li>
<li><b>stdin (0)</b>: الـ input. الـ default من الكيبورد.</li>
<li><b>stdout (1)</b>: النتيجة العادية. الـ default على الشاشة.</li>
<li><b>stderr (2)</b>: رسايل الأخطاء. برضه على الشاشة — علشان كده بتشوفهم مخلوطين، بس هما قناتين منفصلتين.</li>
<li><code>&gt; out.txt</code> بيحوّل الـ <b>stdout بس</b> للملف. الأخطاء لسه بتظهر على الشاشة.</li>
<li><code>2&gt; /dev/null</code> بيرمي الأخطاء. <code>/dev/null</code> زي ثقب أسود: أي حاجة تتكتب فيه بتختفي.</li>
</ol>
</div>

| Syntax | بيعمل إيه |
|---|---|
| `cmd > file` | stdout لملف — **بيمسح القديم** |
| `cmd >> file` | stdout لآخر الملف (append) |
| `cmd 2> file` | الأخطاء بس لملف |
| `cmd 2> /dev/null` | ارمي الأخطاء |
| `cmd &> file` | الاتنين لنفس الملف |
| `cmd > file 2>&1` | نفس اللي فوق بالطريقة القديمة |
| `cmd < file` | الـ input من ملف |

!!! warning "الترتيب بيفرق"
    `> file 2>&1` صح: وجّه 1 للملف، وبعدين خلي 2 يروح **مكان ما 1 رايح دلوقتي**. لو عكست (`2>&1 > file`) الأخطاء هتفضل على الشاشة.

<div class="mld-term" data-title="redirection">
<pre class="cmd">find /etc -name passwd</pre>
<pre class="out">/etc/pam.d/passwd
find: ‘/etc/sssd’: Permission denied
/etc/passwd</pre>
<pre class="cmd">find /etc -name passwd 2&gt; /dev/null</pre>
<pre class="out">/etc/pam.d/passwd
/etc/passwd</pre>
<pre class="cmd">echo "line 1" &gt; notes.txt</pre>
<pre class="cmd">echo "line 2" &gt;&gt; notes.txt</pre>
<pre class="cmd">cat notes.txt</pre>
<pre class="out">line 1
line 2</pre>
</div>

<div class="mld-quiz" data-answer="0">
<p class="q">عندك <code>app.log</code> مليان. كتبت <code>echo "start" &gt; app.log</code>. حصل إيه؟</p>
<button>كل اللي كان في الملف اتمسح وبقى فيه start بس</button>
<button>start اتضافت في الآخر</button>
<button>الأمر رفض لأن الملف موجود</button>
<p class="why"><code>&gt;</code> بيفضّي الملف الأول. للإضافة استخدم <code>&gt;&gt;</code>. دي من أشهر الغلطات.</p>
</div>

## 2. Pipes: ركّب أوامر صغيرة في بعض

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 190" role="img" aria-label="A pipeline of commands">
  <defs><marker id="l5b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep"><rect class="vz-box vz-shell" x="15" y="50" width="160" height="60" rx="12"/><text class="vz-label vz-mono" x="95" y="86" text-anchor="middle">cat passwd</text><text class="vz-sub" x="95" y="134" text-anchor="middle">all lines</text></g>
  <g data-step="2" class="keep"><path class="vz-arrow-accent vz-dash" d="M175,80 L196,80" marker-end="url(#l5b)"/><rect class="vz-box vz-shell" x="200" y="50" width="160" height="60" rx="12"/><text class="vz-label vz-mono" x="280" y="86" text-anchor="middle">grep bash</text><text class="vz-sub" x="280" y="134" text-anchor="middle">lines with "bash"</text></g>
  <g data-step="3" class="keep"><path class="vz-arrow-accent vz-dash" d="M360,80 L381,80" marker-end="url(#l5b)"/><rect class="vz-box vz-shell" x="385" y="50" width="160" height="60" rx="12"/><text class="vz-label vz-mono" x="465" y="86" text-anchor="middle">cut -d: -f1</text><text class="vz-sub" x="465" y="134" text-anchor="middle">first column only</text></g>
  <g data-step="4" class="keep"><path class="vz-arrow-accent vz-dash" d="M545,80 L566,80" marker-end="url(#l5b)"/><rect class="vz-box vz-app" x="570" y="50" width="135" height="60" rx="12"/><text class="vz-label vz-mono" x="637" y="86" text-anchor="middle">sort</text><text class="vz-sub" x="637" y="134" text-anchor="middle">alphabetical</text></g>
</svg>
<ol class="mld-captions">
<li>نبدأ بكل سطور <code>/etc/passwd</code>.</li>
<li><code>|</code> بيدّي الـ stdout لـ <code>grep</code>، اللي بيسيب السطور اللي فيها <b>bash</b> بس (الـ users اللي بيقدروا يعملوا login).</li>
<li><code>cut</code> بياخد العمود الأول (الـ separator هو <code>:</code>) — أسماء الـ users.</li>
<li><code>sort</code> بيرتبهم. أربع أدوات بسيطة عملوا report — دي فلسفة Unix.</li>
</ol>
</div>

<div class="mld-term" data-title="pipelines &amp; tee">
<pre class="cmd">grep bash /etc/passwd | cut -d: -f1 | sort</pre>
<pre class="out">root
student</pre>
<pre class="cmd">ls /usr/bin | wc -l</pre>
<pre class="out">1284</pre>
<pre class="cmd">ls -l /etc | tee etc-list.txt | head -n 3</pre>
<pre class="out">total 1332
-rw-r--r--. 1 root root     16 Dec 20 10:58 adjtime
-rw-r--r--. 1 root root   1529 Jun 23  2020 aliases</pre>
<pre class="note">tee writes to the file AND passes the data on</pre>
<pre class="cmd">echo "10.0.0.5 db" | sudo tee -a /etc/hosts</pre>
<pre class="out">10.0.0.5 db</pre>
</div>

!!! tip "ليه `sudo echo … > /etc/hosts` مابينفعش؟"
    لأن الـ `>` بيعمله الـ **shell بتاعك** (من غير صلاحيات)، مش `sudo`. الحل `| sudo tee -a file`.

## 3. Vim: كفاية اللي هنا

Vim موجود على أي سيرفر تقريباً. السر إنه بيشتغل بـ **modes**:

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 230" role="img" aria-label="Vim modes">
  <defs><marker id="l5c" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep"><rect class="vz-box vz-shell" x="280" y="80" width="160" height="70" rx="14"/><text class="vz-label" x="360" y="111" text-anchor="middle">Command mode</text><text class="vz-sub" x="360" y="132" text-anchor="middle">you start here</text></g>
  <g data-step="2" class="keep"><rect class="vz-box vz-app" x="30" y="80" width="150" height="70" rx="14"/><text class="vz-label" x="105" y="111" text-anchor="middle">Insert mode</text><text class="vz-sub" x="105" y="132" text-anchor="middle">typing text</text><path class="vz-arrow" d="M280,100 L184,100" marker-end="url(#l5c)"/><text class="vz-label vz-mono" x="232" y="92" text-anchor="middle">i</text></g>
  <g data-step="3" class="keep"><path class="vz-arrow-accent" d="M180,132 L276,132" marker-end="url(#l5c)"/><text class="vz-label vz-mono" x="230" y="152" text-anchor="middle">Esc</text></g>
  <g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="540" y="80" width="150" height="70" rx="14"/><text class="vz-label" x="615" y="111" text-anchor="middle">Last-line mode</text><text class="vz-sub vz-mono" x="615" y="132" text-anchor="middle">:wq  :q!</text><path class="vz-arrow" d="M440,115 L536,115" marker-end="url(#l5c)"/><text class="vz-label vz-mono" x="488" y="106" text-anchor="middle">:</text></g>
</svg>
<ol class="mld-captions">
<li>بتفتح <code>vim file</code> وتبقى في <b>Command mode</b>: الحروف هنا <b>أوامر</b> مش كتابة. علشان كده الناس بتتلخبط أول مرة.</li>
<li>دوس <code>i</code> تدخل <b>Insert mode</b> وتكتب عادي.</li>
<li>خلصت كتابة؟ <code>Esc</code> ترجعك لـ Command mode. لو تهت في أي وقت: دوس <code>Esc</code>.</li>
<li><code>:</code> بيفتح سطر الأوامر تحت: <code>:wq</code> احفظ واخرج، <code>:q!</code> اخرج من غير حفظ.</li>
</ol>
</div>

| Key | بيعمل إيه |
|---|---|
| `i` / `a` / `o` | اكتب هنا / بعد الـ cursor / في سطر جديد تحت |
| `dd` / `5dd` | امسح (cut) سطر / 5 سطور |
| `yy` / `p` | copy سطر / paste |
| `u` / `Ctrl+R` | undo / redo |
| `x` | امسح حرف |
| `gg` / `G` / `:25` | أول الملف / آخره / سطر 25 |
| `/word` ثم `n` | دوّر |
| `:%s/old/new/g` | استبدل في الملف كله |
| `v` / `V` / `Ctrl+V` | تحديد حروف / سطور / عمود |
| `:set number` | أظهر أرقام السطور |

`vimtutor` بيعلمك في 30 دقيقة عملياً — انصحك تعمله مرة. ولو عايز أبسط: `nano`.

## 4. Shell variables و environment

<div class="mld-term" data-title="variables">
<pre class="cmd">CITY=Cairo</pre>
<pre class="note">no spaces around =</pre>
<pre class="cmd">echo "I live in ${CITY}"</pre>
<pre class="out">I live in Cairo</pre>
<pre class="cmd">bash -c 'echo "child sees: $CITY"'</pre>
<pre class="out">child sees:</pre>
<pre class="cmd">export CITY</pre>
<pre class="cmd">bash -c 'echo "child sees: $CITY"'</pre>
<pre class="out">child sees: Cairo</pre>
<pre class="cmd">echo $PATH</pre>
<pre class="out">/home/student/.local/bin:/home/student/bin:/usr/local/bin:/usr/bin:/usr/local/sbin:/usr/sbin</pre>
</div>

- **Shell variable**: في الـ shell بتاعك بس. **Environment variable** (بعد `export`): بتتورث لأي برنامج تشغله.
- **`PATH`**: لستة الفولدرات اللي الـ shell بيدوّر فيها على الأوامر. "command not found" = الأمر مش في أي واحد منهم.
- عايزها تفضل بعد ما تقفل؟ حطها في **`~/.bashrc`** (ليك) أو ملف في `/etc/profile.d/` (لكل الـ users)، وبعدين `source ~/.bashrc`.
- `alias ll='ls -l'` اختصار لأمر، و `unset CITY` بيمسح variable.

## Exercises

<div class="mld-quiz" data-answer="1">
<p class="q">عايز الـ output والأخطاء مع بعض في <code>all.log</code>. أنهي واحدة صح؟</p>
<button><code>cmd 2&gt;&amp;1 &gt; all.log</code></button>
<button><code>cmd &gt; all.log 2&gt;&amp;1</code></button>
<button><code>cmd | all.log</code></button>
<p class="why">الأول وجّه stdout للملف، وبعدين خلي stderr يروح نفس المكان. أو أقصر: <code>cmd &amp;&gt; all.log</code>.</p>
</div>

**Hands-on:**

1. اعمل ملف فيه أسماء كل الـ users اللي الـ shell بتاعهم `/bin/bash`، مرتبين.
2. دوّر على ملفات اسمها `hosts` في النظام كله، حط النتايج في `found.txt` والأخطاء في `errors.txt`.
3. خلي `EDITOR=vim` يفضل موجود بعد كل login.

??? success "Solution"

    ```bash
    grep '/bin/bash$' /etc/passwd | cut -d: -f1 | sort > bash-users.txt

    find / -name hosts > found.txt 2> errors.txt

    echo 'export EDITOR=vim' >> ~/.bashrc
    source ~/.bashrc
    echo $EDITOR
    ```

## Quick recap

- [x] stdin 0، stdout 1، stderr 2.
- [x] `>` بيمسح، `>>` بيزوّد، `2>` أخطاء، `&>` الاتنين، `/dev/null` ثقب أسود.
- [x] `|` يوصّل أوامر، و `tee` يكتب ويكمّل، و `| sudo tee` للملفات المحمية.
- [x] Vim: `i` ← اكتب ← `Esc` ← `:wq` (أو `:q!`).
- [x] `VAR=x`، `export`، `PATH`، و `~/.bashrc` علشان يفضلوا.

## Resources

- GNU Bash manual — [Redirections](https://www.gnu.org/software/bash/manual/html_node/Redirections.html) · [Pipelines](https://www.gnu.org/software/bash/manual/html_node/Pipelines.html)
- [Vim documentation](https://vimhelp.org/) — وابدأ بأمر `vimtutor`

Previous: [04 · Getting help](04-help.md) · Next: [06 · Users & groups](06-users-groups.md)

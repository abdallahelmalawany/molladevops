---
tags:
  - Linux
  - RHCSA
  - RH124
---

# Getting Help from Local Documentation

<span class="exam-tag">Lesson 04 · RH124</span>

!!! abstract "الدرس ده في 30 ثانية"
    - مش مطلوب منك تحفظ — مطلوب تعرف **تدوّر بسرعة**.
    - `command --help` لملخص سريع، و `man command` للشرح الكامل.
    - `man -k keyword` لما تكون عارف عايز تعمل إيه ومش عارف اسم الأمر.
    - الـ man pages متقسمة **sections**: القسم 1 أوامر، 5 ملفات config، 8 أوامر الـ admin.
    - في امتحان الـ RHCSA **مفيش إنترنت** — الـ man pages هي سلاحك.

## 1. تدوّر فين؟ امشي بالترتيب ده

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 200" role="img" aria-label="Where to look for help, in order">
  <defs><marker id="l4a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep"><rect class="vz-box vz-app" x="15" y="60" width="150" height="76" rx="12"/><text class="vz-label vz-mono" x="90" y="92" text-anchor="middle">--help</text><text class="vz-sub" x="90" y="114" text-anchor="middle">quick reminder</text></g>
  <g data-step="2" class="keep"><path class="vz-arrow vz-dash" d="M165,98 L191,98" marker-end="url(#l4a)"/><rect class="vz-box vz-shell" x="195" y="60" width="150" height="76" rx="12"/><text class="vz-label vz-mono" x="270" y="92" text-anchor="middle">man</text><text class="vz-sub" x="270" y="114" text-anchor="middle">full manual</text></g>
  <g data-step="3" class="keep"><path class="vz-arrow vz-dash" d="M345,98 L371,98" marker-end="url(#l4a)"/><rect class="vz-box vz-shell" x="375" y="60" width="150" height="76" rx="12"/><text class="vz-label vz-mono" x="450" y="92" text-anchor="middle">man -k</text><text class="vz-sub" x="450" y="114" text-anchor="middle">search by keyword</text></g>
  <g data-step="4" class="keep"><path class="vz-arrow vz-dash" d="M525,98 L551,98" marker-end="url(#l4a)"/><rect class="vz-box vz-kernel" x="555" y="60" width="150" height="76" rx="12"/><text class="vz-label vz-mono" x="630" y="92" text-anchor="middle">/usr/share/doc</text><text class="vz-sub" x="630" y="114" text-anchor="middle">examples, READMEs</text></g>
</svg>
<ol class="mld-captions">
<li>عارف الأمر وناسي الـ option؟ <code>command --help</code> — أسرع حاجة، صفحة واحدة.</li>
<li>عايز تفاصيل وأمثلة؟ <code>man command</code> — المرجع الكامل على الجهاز نفسه.</li>
<li>مش عارف اسم الأمر أصلاً؟ <code>man -k keyword</code> بيدوّر في أسماء وأوصاف كل الـ man pages.</li>
<li>عايز ملفات config جاهزة كمثال؟ <code>/usr/share/doc/PACKAGE</code> فيها READMEs و examples.</li>
</ol>
</div>

## 2. `--help` وإزاي تقرا الـ usage

<div class="mld-term" data-title="reading a usage line">
<pre class="cmd">date --help</pre>
<pre class="out">Usage: date [OPTION]... [+FORMAT]
  or:  date [-u|--utc|--universal] [MMDDhhmm[[CC]YY][.ss]]
Display date and time in the given FORMAT.
...</pre>
</div>

| رمز في الـ usage | معناه |
|---|---|
| `[ ]` | **اختياري** |
| `...` | تقدر تكررها |
| `a|b` | اختار واحدة **بس** |
| `<name>` أو `NAME` | حط **قيمة من عندك** مكانها |
| كلمة عادية | اكتبها زي ما هي |

<div class="mld-quiz" data-answer="1">
<p class="q">الـ usage بيقول <code>mkdir [OPTION]... DIRECTORY...</code>. إيه اللي لازم تكتبه؟</p>
<button>الـ OPTION</button>
<button>DIRECTORY واحد على الأقل</button>
<button>ولا حاجة، كله اختياري</button>
<p class="why"><code>DIRECTORY</code> من غير أقواس = إجباري، و <code>...</code> معناها ممكن أكتر من واحد. الـ <code>[OPTION]</code> اختياري.</p>
</div>

## 3. الـ man pages

```text
NAME          اسم الأمر ووصف في سطر
SYNOPSIS      الـ usage (نفس رموز الجدول اللي فوق)
DESCRIPTION   الشرح
OPTIONS       كل option بتعمل إيه
EXAMPLES      أمثلة — روح هنا الأول لو موجودة
FILES         ملفات ليها علاقة بالأمر
SEE ALSO      صفحات قريبة — كنز لما تتوه
```

### التنقل جوه الـ man page

| Key | بيعمل إيه |
|---|---|
| `Space` / `b` | صفحة لقدام / لورا |
| `/word` ثم `n` / `N` | دوّر، وبعدين النتيجة اللي بعدها / اللي قبلها |
| `g` / `G` | أول / آخر الصفحة |
| `q` | خروج |

!!! tip "أسرع طريقة تلاقي مثال"
    افتح الـ man page واكتب `/EXAMPLES` ودوس Enter.

### الـ sections

نفس الاسم ممكن يكون ليه أكتر من صفحة. مثلاً `passwd` هو **أمر**، وكمان **ملف** `/etc/passwd`:

| Section | فيها | مثال |
|---|---|---|
| **1** | أوامر الـ users | `man 1 passwd` — الأمر |
| **5** | **file formats** و config | `man 5 passwd` — شكل ملف `/etc/passwd` |
| **7** | مفاهيم عامة | `man 7 hier` |
| **8** | أوامر الـ **admin** | `man 8 useradd` |

(2 و 3 للمبرمجين: system calls و library functions، و 4 للـ devices، و 6 للألعاب، و 9 للـ kernel.)

<div class="mld-term" data-title="searching with man -k">
<pre class="cmd">man -k passwd</pre>
<pre class="out">chpasswd (8)         - update passwords in batch mode
passwd (1)           - update user's authentication tokens
passwd (5)           - password file
...</pre>
<pre class="note">the number in ( ) is the section</pre>
<pre class="cmd">man 5 passwd</pre>
<pre class="cmd">man -f passwd</pre>
<pre class="note">-f = exact name only (same as whatis)</pre>
</div>

!!! warning "`man -k` مابيرجعش حاجة؟"
    غالباً الـ database لسه ماتعملتش. شغّل `sudo mandb` وجرّب تاني. اعملها **أول حاجة** في الامتحان لو حصلت معاك.

## 4. مصادر تانية على الجهاز

| المصدر | إمتى |
|---|---|
| `info command` | شرح أطول لأدوات GNU (مثلاً `info coreutils`) |
| `help cd` | للأوامر اللي **جوه** bash نفسه (`cd`، `history`، `alias`…) — مالهاش برنامج منفصل |
| `type command` | يقولك الأمر ده builtin ولا alias ولا برنامج |
| `/usr/share/doc/` | READMEs و config examples بتاعة كل package |
| `rpm -qd PACKAGE` | لستة ملفات الـ documentation بتاعة package معينة |

<div class="mld-term" data-title="builtin or program?">
<pre class="cmd">type cd</pre>
<pre class="out">cd is a shell builtin</pre>
<pre class="cmd">type ls</pre>
<pre class="out">ls is aliased to `ls --color=auto'</pre>
<pre class="cmd">type useradd</pre>
<pre class="out">useradd is /usr/sbin/useradd</pre>
</div>

## Exercises

<div class="mld-quiz" data-answer="2">
<p class="q">عايز تعرف معنى كل field في <code>/etc/shadow</code>. تكتب إيه؟</p>
<button><code>shadow --help</code></button>
<button><code>man 8 shadow</code></button>
<button><code>man 5 shadow</code></button>
<p class="why">شكل الملفات في <b>section 5</b>.</p>
</div>

**Hands-on:** من غير إنترنت، لاقي:

1. الـ option اللي بيخلي `ls` يرتب بالحجم.
2. الأمر اللي بيغيّر الـ timezone.
3. الـ option في `useradd` اللي بيحدد الـ shell.

??? success "Solution"

    ```bash
    man ls              # then /sort  →  -S
    man -k timezone     # → timedatectl (1); then: timedatectl set-timezone Africa/Cairo
    useradd --help | grep -i shell    # → -s, --shell SHELL
    ```

## Quick recap

- [x] `--help` ← `man` ← `man -k` ← `/usr/share/doc`.
- [x] `[ ]` اختياري، `...` متكرر، `|` واحدة بس، `NAME` قيمة من عندك.
- [x] Sections: **1** أوامر، **5** ملفات، **8** admin.
- [x] جوه الـ man: `/word` و `n` و `q`، وروح على `EXAMPLES`.
- [x] `sudo mandb` لو `man -k` فاضي، و `help` للـ bash builtins.

## Resources

- `man man` و `man 7 man-pages`
- [man7.org — Linux man pages online](https://man7.org/linux/man-pages/)

Previous: [03 · Files](03-files.md) · Next: [05 · Text files, redirection & Vim](05-text-redirection.md)

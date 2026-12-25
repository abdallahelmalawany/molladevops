---
tags:
  - Linux
  - RHCSA
  - RH124
---

# Accessing the Command Line

<span class="exam-tag">Lesson 02 · RH124</span>

!!! abstract "الدرس ده في 30 ثانية"
    - الـ **shell** (في RHEL اسمه **bash**) هو البرنامج اللي بياخد الأمر اللي بتكتبه ويشغّله.
    - الـ **prompt** بيقولك إنت مين وفين: `$` = user عادي، `#` = **root**.
    - أي أمر = **command + options + arguments**، مفصولين بمسافات.
    - **Tab** بيكمّل الكلام، و **↑** و `history` بيرجّعوا الأوامر القديمة، و `Ctrl+R` بيدور فيها.
    - بتوصل لسيرفر بعيد بـ **`ssh user@host`**.

## 1. Terminal, console, shell — مين بيعمل إيه؟

الكلمات دي بتتخلط كتير، بس كل واحدة حاجة مختلفة:

| Term | يعني إيه |
|---|---|
| **Terminal** | الشباك اللي بتكتب فيه (GNOME Terminal، Windows Terminal، iTerm…) |
| **Console** | الشاشة والكيبورد المتوصلين بالجهاز نفسه (أو الـ VM console) |
| **Virtual console** | RHEL فيها كذا console نصي — بتتنقل بينهم بـ `Ctrl+Alt+F1…F6` |
| **Shell** | البرنامج اللي **بيفهم** الأوامر وينفذها — في RHEL الـ default هو **bash** |

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 230" role="img" aria-label="How a command flows from keyboard to terminal, shell, kernel and back">
  <defs><marker id="c2a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep"><rect class="vz-box" x="20" y="80" width="130" height="70" rx="12"/><text class="vz-label" x="85" y="110" text-anchor="middle">Keyboard</text><text class="vz-sub vz-mono" x="85" y="130" text-anchor="middle">date ⏎</text></g>
  <g data-step="2" class="keep"><path class="vz-arrow vz-dash" d="M150,115 L196,115" marker-end="url(#c2a)"/><rect class="vz-box vz-app" x="200" y="80" width="140" height="70" rx="12"/><text class="vz-label" x="270" y="110" text-anchor="middle">Terminal</text><text class="vz-sub" x="270" y="130" text-anchor="middle">shows text</text></g>
  <g data-step="3" class="keep"><path class="vz-arrow vz-dash" d="M340,115 L386,115" marker-end="url(#c2a)"/><rect class="vz-box vz-shell" x="390" y="80" width="140" height="70" rx="12"/><text class="vz-label" x="460" y="110" text-anchor="middle">Shell (bash)</text><text class="vz-sub" x="460" y="130" text-anchor="middle">parses &amp; runs</text></g>
  <g data-step="4" class="keep"><path class="vz-arrow vz-dash" d="M530,115 L576,115" marker-end="url(#c2a)"/><rect class="vz-box vz-kernel" x="580" y="80" width="120" height="70" rx="12"/><text class="vz-label" x="640" y="110" text-anchor="middle">Kernel</text><text class="vz-sub" x="640" y="130" text-anchor="middle">runs /usr/bin/date</text></g>
  <g data-step="5" class="keep"><path class="vz-arrow-accent vz-dash" d="M640,150 C640,210 270,210 270,152" marker-end="url(#c2a)"/><rect class="vz-chip" x="330" y="190" width="250" height="24" rx="6"/><text class="vz-chip-text vz-mono" x="455" y="206" text-anchor="middle">Thu Dec 24 10:15:02 EET 2026</text></g>
</svg>
<ol class="mld-captions">
<li>إنت بتكتب <code>date</code> وتدوس Enter على الـ <b>keyboard</b>.</li>
<li>الـ <b>terminal</b> مجرد شباك: بيعرض اللي بتكتبه ويبعته للـ shell.</li>
<li>الـ <b>shell</b> (bash) بيقرا السطر، يفصل الأمر عن الـ options، ويدوّر على البرنامج <code>date</code> في الـ <code>PATH</code>.</li>
<li>الـ shell بيطلب من الـ <b>kernel</b> يشغّل البرنامج <code>/usr/bin/date</code> كـ process جديدة.</li>
<li>الـ output بيرجع للـ terminal ويظهر قدامك، والـ shell بيستنى الأمر الجاي.</li>
</ol>
</div>

## 2. اقرا الـ prompt

```text
[student@servera ~]$
   │       │     │  └─ $ = normal user     # = root (خد بالك!)
   │       │     └──── current directory   (~ = home بتاعك)
   │       └────────── hostname (اسم السيرفر)
   └────────────────── username
```

!!! danger "الـ `#` معناها root"
    لو الـ prompt بقى `#` إنت **root**: أي أمر غلط ممكن يمسح أو يبوّظ النظام كله من غير ما يسألك. اشتغل بـ user عادي واستخدم `sudo` لما تحتاج صلاحيات (التفاصيل في [Users & Groups](06-users-groups.md)).

## 3. شكل أي أمر

```text
ls    -l -a     /etc
│     │         └── argument  : على إيه (ملف، فولدر، user…)
│     └──────────── options   : بتغيّر السلوك (-l long list, -a all)
└────────────────── command   : هتعمل إيه
```

- الـ options القصيرة بـ `-` واحدة وممكن تتجمع: `ls -la` = `ls -l -a`.
- الـ options الطويلة بـ `--`: `ls --all`.
- Linux **case-sensitive**: `ls` ≠ `LS`، و `File.txt` ≠ `file.txt`.

<div class="mld-term" data-title="student@servera — first commands">
<pre class="cmd">whoami</pre>
<pre class="out">student</pre>
<pre class="cmd">date</pre>
<pre class="out">Thu Dec 24 10:15:02 EET 2026</pre>
<pre class="cmd">date +%F</pre>
<pre class="out">2026-12-24</pre>
<pre class="cmd">ls -la /home/student</pre>
<pre class="out">total 16
drwx------. 3 student student  95 Dec 24 09:58 .
drwxr-xr-x. 4 root    root     36 Dec 20 11:02 ..
-rw-------. 1 student student 412 Dec 24 10:14 .bash_history
-rw-r--r--. 1 student student 141 Feb 14  2026 .bash_profile
-rw-r--r--. 1 student student 492 Feb 14  2026 .bashrc</pre>
<pre class="note">-a shows hidden files: names that start with a dot</pre>
<pre class="cmd">passwd</pre>
<pre class="out">Changing password for user student.
Current password:
New password:
Retype new password:
passwd: all authentication tokens updated successfully.</pre>
</div>

### أوامر صغيرة هتستخدمها كل يوم

| Command | بيعمل إيه | مثال |
|---|---|---|
| `date` | التاريخ والوقت (وتقدر تختار الشكل) | `date +%R` → `10:15` |
| `whoami` / `id` | إنت مين / الـ UID والـ groups بتاعتك | `id student` |
| `passwd` | تغيّر الـ password بتاعك | `passwd` |
| `file` | نوع الملف (من محتواه، مش من الامتداد) | `file /etc/passwd` → `ASCII text` |
| `cat` | يعرض ملف كله | `cat /etc/hostname` |
| `less` | يعرض ملف كبير صفحة صفحة (`q` للخروج، `/` للبحث) | `less /var/log/messages` |
| `head` / `tail` | أول / آخر 10 سطور (`-n 5` لعدد تاني) | `tail -n 3 /etc/passwd` |
| `wc` | عدد السطور والكلمات والحروف | `wc -l /etc/passwd` |
| `clear` | يمسح الشاشة (أو `Ctrl+L`) | |

<div class="mld-quiz" data-answer="2">
<p class="q">الأمر <code>tail -n 5 /var/log/messages</code>: إيه الـ option وإيه الـ argument؟</p>
<button>الـ option هو <code>tail</code> والـ argument هو <code>5</code></button>
<button>الـ option هو <code>/var/log/messages</code></button>
<button>الـ option هو <code>-n 5</code> والـ argument هو <code>/var/log/messages</code></button>
<p class="why"><code>tail</code> = الـ command، <code>-n 5</code> = option (ومعاه قيمته 5)، <code>/var/log/messages</code> = الـ argument (الملف اللي هيشتغل عليه).</p>
</div>

## 4. اكتب أسرع: Tab، history، shortcuts

### Tab completion

دوس **Tab** وانت بتكتب، والـ shell يكمّل اسم الأمر أو الملف. لو فيه أكتر من احتمال، دوس **Tab مرتين** يعرضهم.

<div class="mld-term" data-title="Tab completion">
<pre class="cmd">pas⇥⇥</pre>
<pre class="out">passwd       paste        pasuspender</pre>
<pre class="cmd">ls /etc/sysco⇥</pre>
<pre class="note">bash completes it to: ls /etc/sysconfig/</pre>
<pre class="cmd">systemctl sta⇥⇥</pre>
<pre class="out">start   status</pre>
<pre class="note">Tab completes options and service names too (bash-completion package)</pre>
</div>

### History

| Shortcut / command | بيعمل إيه |
|---|---|
| `↑` / `↓` | الأمر اللي قبل / بعد |
| `history` | لستة بكل الأوامر بأرقامها |
| `!42` | نفّذ الأمر رقم 42 من الـ history |
| `!!` | نفّذ آخر أمر تاني (مثلاً `sudo !!` لو نسيت sudo) |
| `!ls` | نفّذ آخر أمر بدأ بـ `ls` |
| `Ctrl+R` | دوّر في الـ history وانت بتكتب (اكتب جزء من الأمر) |
| `Alt+.` أو `Esc .` | الصق آخر argument من الأمر اللي فات |

### Editing shortcuts (bash)

| Shortcut | بيعمل إيه |
|---|---|
| `Ctrl+A` / `Ctrl+E` | أول / آخر السطر |
| `Ctrl+U` | امسح من الـ cursor لأول السطر |
| `Ctrl+K` | امسح من الـ cursor لآخر السطر |
| `Ctrl+W` | امسح الكلمة اللي قبل الـ cursor |
| `Ctrl+←` / `Ctrl+→` | كلمة لورا / لقدام |
| `Ctrl+C` | الغي الأمر اللي شغال |
| `Ctrl+D` | خروج من الـ shell (logout) |

### أكتر من أمر في سطر، وسطر طويل

```bash
date; whoami; hostname        # ; = run one after the other
mkdir test && cd test         # && = run the second only if the first succeeded
cd /nowhere || echo "failed"  # || = run the second only if the first failed
ls -l \
   /etc/hosts                 # \ = continue the command on the next line
```

## 5. الوصول لسيرفر بعيد: SSH

السيرفرات الحقيقية مالهاش شاشة جنبك — بتدخل عليها من بعيد بـ **SSH** (Secure Shell). الاتصال كله **encrypted**.

<div class="mld-term" data-title="workstation — connecting to servera" data-prompt="[student@workstation ~]$">
<pre class="cmd">ssh student@servera</pre>
<pre class="out">The authenticity of host 'servera (172.25.250.10)' can't be established.
ED25519 key fingerprint is SHA256:R5G0kq3m1vQb8m2Q4b2r0W3Zx8hHk3qv4yGd1qN0bEo.
Are you sure you want to continue connecting (yes/no/[fingerprint])? yes
Warning: Permanently added 'servera' (ED25519) to the list of known hosts.
student@servera's password:
[student@servera ~]$ exit
logout
Connection to servera closed.</pre>
<pre class="note">first connection: you confirm the server's fingerprint, it's saved in ~/.ssh/known_hosts</pre>
</div>

- `ssh user@host` — لو الـ user نفس اسمك المحلي، `ssh host` كفاية.
- `exit` أو `Ctrl+D` بيقفل الاتصال.
- الـ SSH keys (من غير password) والـ hardening في [Configuring & Securing SSH](10-ssh.md).

## 6. Desktop (GNOME) في سطرين

RHEL ممكن تتسطب بـ **GNOME desktop** (Server with GUI أو Workstation). مفاتيح مهمة:

- **Super** (مفتاح Windows) = Activities overview، تكتب اسم البرنامج وتفتحه.
- افتح **Terminal** من Activities.
- `Ctrl+Alt+F3…F6` = virtual console نصي، و `Ctrl+Alt+F1` (أو F2) ترجع للـ GUI.

في الشغل الحقيقي أغلب السيرفرات **من غير GUI** — كل حاجة من الـ command line أو SSH.

## Exercises

<div class="mld-quiz" data-answer="1">
<p class="q">الـ prompt بقى <code>[root@serverb ~]#</code>. ده معناه إيه؟</p>
<button>إنت student في الـ home</button>
<button>إنت root على serverb — خد بالك من أي أمر</button>
<button>الـ shell واقف</button>
<p class="why">الـ <code>#</code> في الآخر = <b>root</b>، و <code>serverb</code> = اسم الجهاز، و <code>~</code> = الـ home (اللي هو <code>/root</code> لـ root).</p>
</div>

<div class="mld-quiz" data-answer="0">
<p class="q">كتبت أمر طويل ونسيت <code>sudo</code> وطلعلك Permission denied. أسرع حل؟</p>
<button><code>sudo !!</code></button>
<button>تكتب الأمر كله تاني</button>
<button><code>history -c</code></button>
<p class="why"><code>!!</code> = آخر أمر، فـ <code>sudo !!</code> = نفس الأمر بـ sudo. (<code>history -c</code> بيمسح الـ history!)</p>
</div>

**Hands-on:**

1. اعرض آخر 3 سطور من `/etc/passwd`، وعدد سطوره كلها.
2. اعرض التاريخ بالشكل `2026-12-24 10:15`.
3. دوّر في الـ history على آخر أمر فيه `passwd` بـ `Ctrl+R`.

??? success "Solution"

    ```bash
    tail -n 3 /etc/passwd
    wc -l /etc/passwd
    date "+%F %R"        # %F = YYYY-MM-DD, %R = HH:MM
    # Ctrl+R, then type: passwd   (Enter to run, Esc to edit)
    ```

## Quick recap

- [x] Terminal = شباك، shell (bash) = اللي بيفهم وينفّذ، console = الشاشة المتوصلة بالجهاز.
- [x] Prompt: `user@host dir` و `$` user عادي / `#` root.
- [x] `command -options arguments`، و Linux case-sensitive.
- [x] Tab، `↑`، `history`، `!!`، `!n`، `Ctrl+R`، `Ctrl+A/E/U/K/W`.
- [x] `;` و `&&` و `||` لتشغيل أكتر من أمر.
- [x] `ssh user@host` للسيرفرات البعيدة، و `exit` للخروج.

## Resources

- Red Hat — [RHEL 9: Getting started — the command line](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9)
- GNU — [Bash Reference Manual: Bash Features / Command Line Editing](https://www.gnu.org/software/bash/manual/bash.html)
- `man bash` (قسم *READLINE*) و `help history`

Previous: [01 · Introduction to RHEL](01-intro-rhel.md) · Next: [03 · Files & the File-system Hierarchy](03-files.md)

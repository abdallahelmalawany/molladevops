---
tags:
  - Linux
  - RHCSA
  - RH124
---

# Files & the File-system Hierarchy

<span class="exam-tag">Lesson 03 · RH124</span>

!!! abstract "الدرس ده في 30 ثانية"
    - كل حاجة في Linux تحت شجرة واحدة بتبدأ من **`/`** (root).
    - **Absolute path** بيبدأ بـ `/`؛ **relative path** بيبدأ من المكان اللي إنت فيه.
    - الأساسيات: `pwd` `cd` `ls` `mkdir` `touch` `cp` `mv` `rm`.
    - **Hard link** = اسم تاني لنفس الملف؛ **symbolic link** = shortcut بيشاور على path.
    - **Globbing** (`*` `?` `[ ]`) و **brace expansion** (`{a,b}` `{1..5}`) بيوفروا وقت كتير.

## 1. الشجرة: مفيش C: و D:

في Linux مفيش drives. كل الـ disks والفولدرات بتتركّب في **شجرة واحدة** أصلها `/`:

<div class="mld-stepper" data-interval="2600">
<svg viewBox="0 0 720 330" role="img" aria-label="Linux file-system hierarchy tree">
  <g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="320" y="10" width="80" height="40" rx="10"/><text class="vz-label vz-mono" x="360" y="36" text-anchor="middle">/</text></g>
  <g data-step="2" class="keep">
    <path class="vz-arrow" d="M360,50 L100,96"/><rect class="vz-box vz-shell" x="40" y="96" width="120" height="50" rx="10"/><text class="vz-label vz-mono" x="100" y="118" text-anchor="middle">/etc</text><text class="vz-sub" x="100" y="136" text-anchor="middle">configuration</text>
  </g>
  <g data-step="3" class="keep">
    <path class="vz-arrow" d="M360,50 L230,96"/><rect class="vz-box vz-shell" x="170" y="96" width="120" height="50" rx="10"/><text class="vz-label vz-mono" x="230" y="118" text-anchor="middle">/home</text><text class="vz-sub" x="230" y="136" text-anchor="middle">users' files</text>
  </g>
  <g data-step="4" class="keep">
    <path class="vz-arrow" d="M360,50 L360,96"/><rect class="vz-box vz-shell" x="300" y="96" width="120" height="50" rx="10"/><text class="vz-label vz-mono" x="360" y="118" text-anchor="middle">/usr</text><text class="vz-sub" x="360" y="136" text-anchor="middle">programs &amp; libraries</text>
    <path class="vz-arrow" d="M360,146 L310,180"/><rect class="vz-box" x="250" y="180" width="110" height="34" rx="8"/><text class="vz-sub vz-mono" x="305" y="202" text-anchor="middle">/usr/bin → ls</text>
    <path class="vz-arrow" d="M360,146 L430,180"/><rect class="vz-box" x="370" y="180" width="140" height="34" rx="8"/><text class="vz-sub vz-mono" x="440" y="202" text-anchor="middle">/usr/sbin → admin</text>
  </g>
  <g data-step="5" class="keep">
    <path class="vz-arrow" d="M360,50 L490,96"/><rect class="vz-box vz-app" x="430" y="96" width="120" height="50" rx="10"/><text class="vz-label vz-mono" x="490" y="118" text-anchor="middle">/var</text><text class="vz-sub" x="490" y="136" text-anchor="middle">logs, databases</text>
  </g>
  <g data-step="6" class="keep">
    <path class="vz-arrow" d="M360,50 L620,96"/><rect class="vz-box" x="560" y="96" width="120" height="50" rx="10"/><text class="vz-label vz-mono" x="620" y="118" text-anchor="middle">/tmp</text><text class="vz-sub" x="620" y="136" text-anchor="middle">temporary</text>
  </g>
  <g data-step="7" class="keep">
    <rect class="vz-box vz-hw" x="40" y="250" width="640" height="64" rx="10"/>
    <text class="vz-label vz-mono" x="60" y="276">/boot  /dev  /proc  /sys  /run  /root  /opt  /srv  /mnt</text>
    <text class="vz-sub" x="60" y="298">boot files · devices · live kernel info · runtime data · root's home · add-ons · served data · mounts</text>
  </g>
</svg>
<ol class="mld-captions">
<li>كل حاجة بتبدأ من <b><code>/</code></b> — اسمه <b>root directory</b> (مش هو الـ root user).</li>
<li><b><code>/etc</code></b>: ملفات الـ <b>configuration</b> بتاعة السيستم والـ services. أغلب شغلك كـ admin هنا.</li>
<li><b><code>/home</code></b>: كل user ليه فولدر هنا (<code>/home/student</code>). الـ root بس ليه <code>/root</code>.</li>
<li><b><code>/usr</code></b>: البرامج نفسها والـ libraries. <code>/usr/bin</code> للأوامر العادية و <code>/usr/sbin</code> لأوامر الـ admin. و <code>/bin</code> و <code>/sbin</code> دلوقتي symlinks ليهم.</li>
<li><b><code>/var</code></b>: داتا بتكبر وتتغير: <b>logs</b> في <code>/var/log</code>، databases، web pages في <code>/var/www</code>.</li>
<li><b><code>/tmp</code></b>: ملفات مؤقتة لأي حد — بتتمسح أوتوماتيك بعد فترة (الـ default 10 أيام). ماتحطش فيه حاجة مهمة.</li>
<li>والباقي: <code>/boot</code> للـ kernel، <code>/dev</code> للـ devices كأنها ملفات، <code>/proc</code> و <code>/sys</code> معلومات حية من الـ kernel (مش على الـ disk أصلاً)، و <code>/run</code> بيتمسح مع كل reboot.</li>
</ol>
</div>

## 2. Paths: absolute و relative

- **Absolute**: بيبدأ بـ `/` — بيوصل لنفس المكان مهما كنت فين: `/var/log/messages`.
- **Relative**: بيبدأ من الـ **current directory** بتاعك: لو إنت في `/var` يبقى `log/messages`.

| رمز | معناه |
|---|---|
| `.` | الفولدر الحالي |
| `..` | الفولدر اللي فوقه |
| `~` | الـ home بتاعك (و `~ali` = home بتاع ali) |
| `-` | المكان اللي كنت فيه قبل كده (`cd -`) |

<div class="mld-term" data-title="moving around">
<pre class="cmd">pwd</pre>
<pre class="out">/home/student</pre>
<pre class="cmd">cd /var/log</pre>
<pre class="cmd">pwd</pre>
<pre class="out">/var/log</pre>
<pre class="cmd">cd ..</pre>
<pre class="cmd">pwd</pre>
<pre class="out">/var</pre>
<pre class="cmd">cd -</pre>
<pre class="out">/var/log</pre>
<pre class="cmd">cd</pre>
<pre class="note">cd with no argument = back to your home (~)</pre>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">إنت في <code>/home/student/docs</code> وعايز تروح <code>/home/student/photos</code> بـ relative path. تكتب إيه؟</p>
<button><code>cd photos</code></button>
<button><code>cd ../photos</code></button>
<button><code>cd /photos</code></button>
<p class="why"><code>..</code> بيطلعك لـ <code>/home/student</code>، وبعدين تنزل <code>photos</code>. <code>/photos</code> معناه فولدر تحت الـ root مباشرة.</p>
</div>

## 3. إدارة الملفات

<div class="mld-term" data-title="create, copy, move, delete">
<pre class="cmd">mkdir -p project/{src,docs}</pre>
<pre class="note">-p creates missing parents; braces create both sub-directories</pre>
<pre class="cmd">touch project/src/app.py</pre>
<pre class="cmd">ls -R project</pre>
<pre class="out">project:
docs  src

project/docs:

project/src:
app.py</pre>
<pre class="cmd">cp project/src/app.py project/docs/</pre>
<pre class="cmd">cp -r project project-backup</pre>
<pre class="note">-r = recursive, needed for directories</pre>
<pre class="cmd">mv project/docs/app.py project/docs/notes.py</pre>
<pre class="note">mv = move OR rename</pre>
<pre class="cmd">rm -ri project-backup</pre>
<pre class="out">rm: descend into directory 'project-backup'? y
rm: remove regular file 'project-backup/src/app.py'? y
rm: remove directory 'project-backup/src'? y
rm: remove directory 'project-backup/docs'? y
rm: remove directory 'project-backup'? y</pre>
</div>

| Command | مهم |
|---|---|
| `ls -l` / `-a` / `-h` / `-t` / `-S` | تفاصيل / مخفي / أحجام مقروءة (مع `-l`) / بالوقت / بالحجم |
| `mkdir -p a/b/c` | يعمل الشجرة كلها |
| `touch f` | يعمل ملف فاضي، أو يحدّث وقت الملف لو موجود |
| `cp -r` / `cp -a` | فولدر / نفس الشيء مع الاحتفاظ بالـ permissions والـ timestamps |
| `mv old new` | نقل أو rename |
| `rm -r` / `rm -f` | فولدر / من غير ما يسأل |
| `rmdir d` | يمسح فولدر **فاضي** بس |

!!! danger "مفيش Recycle Bin"
    `rm` بيمسح **على طول** ومفيش undo. قبل أي `rm -rf`، اكتب `ls` بنفس الـ path الأول واتأكد. وبالذات من `rm -rf $DIR/*` لو `$DIR` فاضي!

## 4. Links: hard و symbolic

كل ملف ليه **inode**: رقم جواه الـ metadata (owner، permissions، أماكن الداتا على الـ disk). الاسم مجرد **label** بيشاور على الـ inode.

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 250" role="img" aria-label="Hard link versus symbolic link and inodes">
  <defs><marker id="l3a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep">
    <rect class="vz-box" x="20" y="30" width="180" height="40" rx="8"/><text class="vz-label vz-mono" x="110" y="55" text-anchor="middle">file.txt</text>
    <path class="vz-arrow" d="M200,50 L296,100" marker-end="url(#l3a)"/>
    <rect class="vz-box vz-shell" x="300" y="80" width="150" height="54" rx="10"/><text class="vz-label" x="375" y="103" text-anchor="middle">inode 5242</text><text class="vz-sub" x="375" y="122" text-anchor="middle">owner, perms, size</text>
    <path class="vz-arrow" d="M450,107 L516,107" marker-end="url(#l3a)"/>
    <rect class="vz-box vz-app" x="520" y="80" width="180" height="54" rx="10"/><text class="vz-label" x="610" y="103" text-anchor="middle">data on disk</text><text class="vz-sub" x="610" y="122" text-anchor="middle">"Hello"</text>
  </g>
  <g data-step="2" class="keep">
    <rect class="vz-box" x="20" y="110" width="180" height="40" rx="8"/><text class="vz-label vz-mono" x="110" y="135" text-anchor="middle">hard.txt</text>
    <path class="vz-arrow-accent vz-dash" d="M200,130 L296,112" marker-end="url(#l3a)"/>
    <text class="vz-sub vz-mono" x="20" y="170">ln file.txt hard.txt</text>
  </g>
  <g data-step="3" class="keep">
    <rect class="vz-box vz-kernel" x="20" y="195" width="180" height="40" rx="8"/><text class="vz-label vz-mono" x="110" y="220" text-anchor="middle">soft.txt</text>
    <path class="vz-arrow-accent vz-dash" d="M20,215 C0,190 0,75 18,52" marker-end="url(#l3a)"/>
    <text class="vz-sub vz-mono" x="210" y="220">ln -s file.txt soft.txt   → points to the NAME "file.txt"</text>
  </g>
  <g data-only="4">
    <line x1="20" y1="30" x2="200" y2="70" stroke="#dc2626" stroke-width="4"/><line x1="200" y1="30" x2="20" y2="70" stroke="#dc2626" stroke-width="4"/>
    <text class="vz-label" x="375" y="180" text-anchor="middle">hard.txt still works · soft.txt is broken</text>
  </g>
</svg>
<ol class="mld-captions">
<li>الاسم <code>file.txt</code> بيشاور على <b>inode</b>، والـ inode بيشاور على الداتا الحقيقية على الـ disk.</li>
<li><b>Hard link</b>: اسم تاني لـ <b>نفس الـ inode</b>. الاتنين متساويين تماماً — مفيش "أصلي" و"نسخة".</li>
<li><b>Symbolic link</b> (soft): ملف صغير جواه <b>الـ path</b> بتاع الملف التاني — زي الـ shortcut في Windows.</li>
<li>لو مسحت <code>file.txt</code>: الـ <b>hard link لسه شغال</b> (الداتا موجودة طول ما فيه اسم بيشاور عليها)، لكن الـ <b>symlink بيتكسر</b> لأنه بيشاور على اسم مابقاش موجود.</li>
</ol>
</div>

| | Hard link | Symbolic link |
|---|---|---|
| الأمر | `ln target name` | `ln -s target name` |
| بين file systems مختلفة | ❌ | ✅ |
| على فولدرات | ❌ | ✅ |
| لو الأصل اتمسح | الداتا موجودة | بيتكسر (broken link) |
| في `ls -l` | عدد الـ links بيزيد | `soft.txt -> file.txt` (أول حرف `l`) |

## 5. Globbing و expansion

الـ shell بيستبدل الـ patterns **قبل** ما الأمر يشتغل:

| Pattern | بيماتش |
|---|---|
| `*` | أي عدد حروف (حتى صفر) |
| `?` | حرف واحد بالظبط |
| `[abc]` / `[0-9]` | حرف واحد من دول |
| `[!abc]` | حرف واحد مش من دول |
| `{jpg,png}` | الاتنين (brace expansion — مش بيدوّر على ملفات) |
| `{1..5}` / `{a..e}` | sequence |

<div class="mld-term" data-title="globbing &amp; brace expansion">
<pre class="cmd">touch report-{jan,feb,mar}.txt photo{1..4}.jpg</pre>
<pre class="cmd">ls</pre>
<pre class="out">photo1.jpg  photo2.jpg  photo3.jpg  photo4.jpg  report-feb.txt  report-jan.txt  report-mar.txt</pre>
<pre class="cmd">ls *.txt</pre>
<pre class="out">report-feb.txt  report-jan.txt  report-mar.txt</pre>
<pre class="cmd">ls photo[1-2].jpg</pre>
<pre class="out">photo1.jpg  photo2.jpg</pre>
<pre class="cmd">echo "today is $(date +%A)"</pre>
<pre class="out">today is Thursday</pre>
<pre class="note">$(...) = command substitution: the command's output replaces it</pre>
<pre class="cmd">echo '$HOME is not expanded in single quotes'</pre>
<pre class="out">$HOME is not expanded in single quotes</pre>
</div>

- `"..."` بتسمح للـ `$VAR` و `$(...)` تتبدل، لكن بتمنع `*` والمسافات.
- `'...'` كل حاجة حرفياً زي ما هي.
- `\` قبل حرف واحد بتلغي معناه الخاص (`\*`).

## Exercises

<div class="mld-quiz" data-answer="2">
<p class="q"><code>/var/log</code> قرّب يملى الـ disk. الملفات دي أصلاً إيه؟</p>
<button>برامج النظام</button>
<button>ملفات مؤقتة ممكن تتمسح من غير ما تبص</button>
<button>Logs بتاعة السيستم والـ services</button>
<p class="why"><code>/var/log</code> = الـ logs. ماتمسحهاش عشوائي — شوف مين بيكتب كتير، واظبط الـ log rotation (التفاصيل في درس الـ logs).</p>
</div>

<div class="mld-quiz" data-answer="0">
<p class="q">عايز تعمل 3 فولدرات <code>app1</code> و <code>app2</code> و <code>app3</code> وجوه كل واحد <code>conf</code> و <code>data</code>. أقصر أمر؟</p>
<button><code>mkdir -p app{1..3}/{conf,data}</code></button>
<button><code>mkdir app1 app2 app3 conf data</code></button>
<button><code>touch app*/conf</code></button>
<p class="why">الـ braces بتتفك لـ 6 paths (<code>app1/conf</code>، <code>app1/data</code>، …)، و <code>-p</code> بيعمل الـ parents.</p>
</div>

**Hands-on:**

1. اعمل `~/lab` وجواها `notes.txt`. اعمل لها hard link `notes-hard` و symlink `notes-soft`. قارن الـ inode بـ `ls -li`.
2. امسح `notes.txt` وجرّب `cat` على الاتنين.
3. اعرض كل الملفات في `/etc` اللي بتنتهي بـ `.conf` وتبدأ بحرف من a لـ c.

??? success "Solution"

    ```bash
    mkdir ~/lab && cd ~/lab
    echo "hello" > notes.txt
    ln notes.txt notes-hard
    ln -s notes.txt notes-soft
    ls -li                    # notes.txt and notes-hard have the same inode number, link count 2

    rm notes.txt
    cat notes-hard            # hello
    cat notes-soft            # cat: notes-soft: No such file or directory

    ls /etc/[a-c]*.conf
    ```

## Quick recap

- [x] شجرة واحدة من `/`: `/etc` config، `/home` users، `/usr` برامج، `/var` logs & data، `/tmp` مؤقت، `/root` home الـ root.
- [x] Absolute (`/…`) vs relative؛ `.` `..` `~` `-`.
- [x] `mkdir -p` `touch` `cp -r` `mv` `rm -r` — ومفيش undo لـ `rm`.
- [x] Hard link = نفس الـ inode؛ symlink = path (بيتكسر لو الأصل اتمسح).
- [x] `* ? [ ] { }` و `$( )`؛ `" "` vs `' '`.

## Resources

- `man 7 hier` — شرح الـ file-system hierarchy
- [Filesystem Hierarchy Standard (FHS)](https://refspecs.linuxfoundation.org/fhs.shtml)
- GNU Bash manual — [Filename Expansion](https://www.gnu.org/software/bash/manual/html_node/Filename-Expansion.html) · [Brace Expansion](https://www.gnu.org/software/bash/manual/html_node/Brace-Expansion.html)

Previous: [02 · Command line](02-command-line.md) · Next: [04 · Getting help](04-help.md)

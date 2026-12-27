---
tags:
  - Linux
  - RHCSA
  - RH134
---

# Shell Scripts

<span class="exam-tag">Playlist: Chapter 2 · Part 1</span>

!!! abstract "الدرس ده في 30 ثانية"
    - أول سطر `#!/bin/bash`، و `chmod +x`، و `./script.sh`.
    - `$1` `$2` = الـ arguments. `$#` = عددهم. `$?` = نجح ولا لأ (0 = نجح).
    - حط المتغيرات بين `" "` **دايماً**: `"$file"`.
    - `for` على مجموعة، و `if [ ... ]` للقرار، و `$(command)` ياخد الناتج.
    - `shellcheck` بيمسك 90% من الأخطاء.

## 1. أول script

<div class="mld-term" data-title="first script" data-prompt="[ali@servera ~]$">
<pre class="cmd">cat hello.sh</pre>
<pre class="out">#!/bin/bash
echo "hello $USER, this is $(hostname -s)"</pre>
<pre class="cmd">./hello.sh</pre>
<pre class="out">-bash: ./hello.sh: Permission denied</pre>
<pre class="cmd">chmod +x hello.sh</pre>
<pre class="cmd">./hello.sh</pre>
<pre class="out">hello ali, this is servera</pre>
</div>

ليه `./`؟ الـ shell بيدوّر في `$PATH` بس، والفولدر الحالي مش فيه. عايزه من أي مكان؟ حطه في `~/.local/bin` أو `/usr/local/bin`.

## 2. القيم الخاصة

| | يعني |
|---|---|
| `$0` | اسم الـ script |
| `$1` … `$9` | الـ arguments |
| `$#` | عددهم |
| `"$@"` | كلهم، كل واحد لوحده |
| `$?` | exit code آخر أمر |
| `$(cmd)` | ناتج الأمر |

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 260" role="img" aria-label="Quotes keep one value as one value">
<marker id="m021" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><text class="vz-label vz-mono" x="40" y="50" text-anchor="start">file='my report.txt'</text></g>
<g data-only="2"><text class="vz-label vz-mono" x="40" y="100" text-anchor="start">rm $file</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="330" y="70" width="130" height="45" rx="3"/><text class="vz-label" x="395" y="97.5" text-anchor="middle">my</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="480" y="70" width="170" height="45" rx="3"/><text class="vz-label" x="565" y="97.5" text-anchor="middle">report.txt</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="490" y="145" text-anchor="middle">two files: wrong</text></g>
<g data-only="3"><text class="vz-label vz-mono" x="40" y="190" text-anchor="start">rm "$file"</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="330" y="165" width="320" height="45" rx="3"/><text class="vz-label" x="490" y="192.5" text-anchor="middle">my report.txt</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="490" y="240" text-anchor="middle">one file: right</text></g>
</svg>
<ol class="mld-captions">
<li>اسم فيه مسافة.</li>
<li>من غير quotes: الـ shell قسمه اتنين. وممكن يمسح ملف تاني خالص.</li>
<li>بـ <code>" "</code>: قيمة واحدة زي ما هي.</li>
</ol>
</div>

## 3. القرار: `if`

```bash
if systemctl is-active --quiet httpd; then
    echo "up"
else
    echo "down"
fi
```

الـ `if` بيشوف **exit code** لأي أمر. و `[ ]` نفسه أمر:

| Test | صح لو |
|---|---|
| `[ -f F ]` · `[ -d D ]` · `[ -r F ]` | ملف · فولدر · تقدر تقراه |
| `[ "$a" = "$b" ]` · `[ -z "$a" ]` | نص زي بعض · فاضي |
| `[ "$n" -eq 5 ]` | أرقام: `-eq -ne -lt -le -gt -ge` |
| `[[ $a =~ ^web ]]` | regex (الـ `[[ ]]` بتاعة bash) |
| `cmd1 && cmd2` · `cmd1 \|\| cmd2` | لو نجح · لو فشل |

المسافات جوه `[ ]` إجبارية: `[$a = 1]` بيطلع `command not found`.

## 4. التكرار: `for` و `while`

```bash
for host in web{1..3}; do
    ssh "$host" uptime
done

for file in /var/log/*.log; do
    gzip -k "$file"
done

while IFS= read -r line; do        # the safe way to read a file line by line
    echo "got: $line"
done < names.txt
```

## 5. script محترم

```bash
#!/bin/bash
# usage: hosts.sh FILE...   counts lines in each file
if [ $# -eq 0 ]; then
    echo "usage: $0 FILE..." >&2
    exit 2
fi

missing=0
for file in "$@"; do
    if [ -r "$file" ]; then
        lines=$(wc -l < "$file")
        echo "$file: $lines lines"
    else
        echo "$file: cannot read" >&2
        missing=$((missing + 1))
    fi
done
exit "$missing"
```

<div class="mld-term" data-title="run it" data-prompt="[ali@servera ~]$">
<pre class="cmd">shellcheck hosts.sh &amp;&amp; echo clean</pre>
<pre class="out">clean</pre>
<pre class="cmd">./hosts.sh a.txt nope</pre>
<pre class="out">a.txt: 3 lines
nope: cannot read</pre>
<pre class="cmd">echo $?</pre>
<pre class="out">1</pre>
<pre class="cmd">./hosts.sh</pre>
<pre class="out">usage: ./hosts.sh FILE...</pre>
</div>

لاحظ: الأخطاء على `>&2`، و exit code مش صفر لما حاجة تفشل. ده اللي بيخلي cron و CI يعرفوا إنه فشل.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>for f in $(ls *.txt)</code> مالها؟</p>
<button>مفيش</button>
<button>اسم فيه مسافة هيتقسم</button>
<button><code>ls</code> بطيء</button>
<p class="why"><code>for f in *.txt</code> لوحدها كفاية وصح. ماتقراش ناتج <code>ls</code> في script.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">الأمر <code>cd /backup &amp;&amp; rm -rf old</code> أحسن من <code>cd /backup; rm -rf old</code> ليه؟</p>
<button>أسرع</button>
<button>لو <code>cd</code> فشل، الـ <code>rm</code> مايشتغلش في المكان الغلط</button>
<button>نفس الحاجة</button>
<p class="why"><code>;</code> بتكمّل مهما حصل. وفي script طويل: <code>cd /backup || exit 1</code>.</p>
</div>

## Exercises

**بشكل الـ RHCSA:**

1. `adduser.sh`: ياخد ملف فيه أسماء، ويعمل user لكل واحد. الموجود يعديه، والاسم الغلط يعديه.
2. `size.sh DIR`: يطبع أكبر 3 حاجات. من غير argument يطبع usage ويخرج بـ 1.
3. script ياخد `start` أو `stop`، وأي حاجة تانية usage.

??? success "Solution"

    ```bash
    #!/bin/bash
    # adduser.sh: create users listed in a file, one name per line
    while IFS= read -r user; do
        [[ $user =~ ^[a-z][a-z0-9_-]*$ ]] || { echo "skip: '$user'"; continue; }
        if id "$user" &> /dev/null; then
            echo "$user exists"
        else
            useradd "$user" && echo "$user created"
        fi
    done < "${1:?file with user names}"
    ```

    ```bash
    #!/bin/bash
    # size.sh
    [ $# -eq 1 ] || { echo "usage: $0 DIR" >&2; exit 1; }
    du -sh -- "$1"/* | sort -rh | head -n 3
    ```

    ```bash
    #!/bin/bash
    case $1 in
        start|stop) echo "going to $1" ;;
        *) echo "usage: $0 {start|stop}" >&2; exit 1 ;;
    esac
    ```

## Quick recap

- [x] shebang + `chmod +x`.
- [x] `"$var"` و `"$@"`.
- [x] `$?` و `exit N`.
- [x] `for` · `while read` · `case`.
- [x] `shellcheck`، و `bash -x` للـ debug.

## Resources

- `help test` · `man bash` · [ShellCheck](https://www.shellcheck.net/) · [Bash Guide](https://mywiki.wooledge.org/BashGuide)

Previous: [01 · Kickstart](01-install-kickstart.md) · Next: [03 · Regular expressions](03-regex.md)

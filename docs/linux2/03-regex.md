---
tags:
  - Linux
  - RHCSA
  - RH134
---

# Regular Expressions

<span class="exam-tag">Playlist: Chapter 2 · Part 2</span>

!!! abstract "الدرس ده في 30 ثانية"
    - regex = **وصف** للنص، مش النص نفسه.
    - `^` أول السطر · `$` آخره · `.` أي حرف · `*` صفر أو أكتر · `[0-9]` رقم.
    - استخدم `grep -E` وارتاح من الـ `\`. وحط النمط بين `' '`.
    - الـ `*` في الـ shell **غير** الـ `*` في الـ regex.

## 1. القطع

| | يعني | مثال | بيمسك |
|---|---|---|---|
| `^` | أول السطر | `^root` | السطور اللي بتبدأ بـ root |
| `$` | آخر السطر | `bash$` | اللي بتخلص بـ bash |
| `.` | أي حرف واحد | `c.t` | cat, cut, c9t |
| `[ ]` | واحد من دول | `[Ff]ailed` | Failed, failed |
| `[^ ]` | أي حاجة غير دول | `[^0-9]` | مش رقم |
| `*` | اللي قبله، صفر أو أكتر | `ab*` | a, ab, abbb |
| `+` · `?` | مرة أو أكتر · صفر أو مرة | `https?` | http, https |
| `{n,m}` | من n لـ m مرة | `[0-9]{1,3}` | 7, 42, 255 |
| `( \| )` | ده أو ده | `(tcp\|udp)` | tcp, udp |
| `\b` | حد كلمة | `\bcat\b` | cat مش concat |

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 230" role="img" aria-label="Reading a pattern piece by piece">
<marker id="m031" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><text class="vz-label vz-mono" x="360" y="50" text-anchor="middle">^Failed .* from [0-9.]+ port</text></g>
<g data-only="1"><rect class="vz-box vz-shell" x="90" y="100" width="540" height="60" rx="3"/><text class="vz-label" x="360" y="126.5" text-anchor="middle">^Failed</text><text class="vz-sub" x="360" y="144.5" text-anchor="middle">the line starts with Failed</text></g>
<g data-only="2"><rect class="vz-box vz-hw" x="90" y="100" width="540" height="60" rx="3"/><text class="vz-label" x="360" y="126.5" text-anchor="middle">.*</text><text class="vz-sub" x="360" y="144.5" text-anchor="middle">then anything at all</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="90" y="100" width="540" height="60" rx="3"/><text class="vz-label" x="360" y="126.5" text-anchor="middle">from [0-9.]+</text><text class="vz-sub" x="360" y="144.5" text-anchor="middle">from, then digits and dots: an address</text></g>
<g data-only="4"><rect class="vz-box vz-kernel" x="90" y="100" width="540" height="60" rx="3"/><text class="vz-label" x="360" y="126.5" text-anchor="middle">port</text><text class="vz-sub" x="360" y="144.5" text-anchor="middle">and then the word port</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="205" text-anchor="middle">read it left to right, like a sentence</text></g>
</svg>
<ol class="mld-captions">
<li>لازم السطر <b>يبدأ</b> بـ Failed.</li>
<li><code>.*</code> = "أي كلام".</li>
<li>كلمة from وبعدها أرقام ونقط، مرة أو أكتر.</li>
<li>وبعدها port. اقرا أي regex كده: حتة حتة.</li>
</ol>
</div>

## 2. `grep`

| Option | |
|---|---|
| `-E` | الـ regex الكامل من غير `\` |
| `-i` · `-v` | من غير فرق capital · السطور اللي **مش** مطابقة |
| `-c` · `-n` | عدد · رقم السطر |
| `-o` | الجزء المطابق بس |
| `-r` | جوه الفولدر كله |
| `-A3 -B3` | 3 سطور بعد وقبل |

<div class="mld-term" data-title="who is knocking" data-prompt="[root@servera ~]#">
<pre class="cmd">grep -c 'Failed' ssh.log</pre>
<pre class="out">3</pre>
<pre class="cmd">grep -oE 'Failed password for (invalid user )?[a-z]+' ssh.log</pre>
<pre class="out">Failed password for root
Failed password for root
Failed password for invalid user admin</pre>
<pre class="cmd">grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}' ssh.log | sort | uniq -c | sort -rn</pre>
<pre class="out">      2 203.0.113.9
      1 198.51.100.7
      1 192.0.2.20</pre>
</div>

السطر الأخير ده هتستخدمه طول عمرك: طلّع الـ IPs، عدّهم، والأكتر فوق.

وأشهر واحد: ملف config من غير comments ولا سطور فاضية:

```bash
grep -vE '^\s*(#|$)' /etc/ssh/sshd_config
```

<div class="mld-quiz" data-answer="1">
<p class="q"><code>grep 'file*' names</code> بيمسك إيه؟</p>
<button>أي حاجة بتبدأ بـ file</button>
<button><code>fil</code> وبعدها صفر أو أكتر <code>e</code></button>
<button>error</button>
<p class="why">الـ <code>*</code> في الـ regex بتكرر **اللي قبلها**. "file وبعدها أي حاجة" = <code>file.*</code>. الـ <code>file*</code> بتاعة الـ shell حاجة تانية (globbing).</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">ليه لازم <code>' '</code> حوالين النمط؟</p>
<button>شكل</button>
<button>علشان الـ shell ماياكلش <code>*</code> و <code>$</code> قبل <code>grep</code></button>
<button>بيسرّع</button>
<p class="why"></p>
</div>

## 3. مع أدوات تانية

```bash
sed -n '/^Host/p' ~/.ssh/config               # print matching lines
sed -i.bak 's/^#Port 22$/Port 2222/' file     # replace, keep a .bak copy
find /etc -regextype posix-extended -regex '.*/(host|resolv).*'
rpm -qa | grep -E '^kernel-[0-9]'
journalctl -g 'fail(ed|ure)' -p err           # journald greps too
```

جوه `vim` و `less`: `/pattern`.

## Exercises

1. الـ users اللي الـ shell بتاعهم bash من `/etc/passwd`.
2. السطور اللي فيها `systemd` أو `sshd` في `/var/log/messages`، من غير اللي فيها `session`.
3. اسم كل package متسطب بيبدأ بـ `selinux`، في ملف.
4. احفظ في `/root/lines` كل سطور `/usr/share/dict/words` اللي بتبدأ بـ `s` وبتخلص بـ `ing`.

??? success "Solution"

    ```bash
    grep 'bash$' /etc/passwd | cut -d: -f1
    grep -E 'systemd|sshd' /var/log/messages | grep -v session
    rpm -qa | grep '^selinux' > ~/selinux-packages
    grep '^s.*ing$' /usr/share/dict/words > /root/lines
    ```

## Quick recap

- [x] `^ $ . [ ] * + ? { } ( | )`.
- [x] `grep -E` و `' '`.
- [x] `-o` مع `sort | uniq -c | sort -rn`.
- [x] glob غير regex.

## Resources

- `man 7 regex` · `man grep` · [regex101](https://regex101.com/) (جرّب وشوف الشرح)

Previous: [02 · Shell scripts](02-shell-scripts.md) · Next: [04 · Scheduling](04-scheduling.md)

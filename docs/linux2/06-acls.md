---
tags:
  - Linux
  - RHCSA
  - RH134
---

# Access Control Lists

<span class="exam-tag">Playlist: Chapter 4</span>

!!! abstract "الدرس ده في 30 ثانية"
    - الـ permissions العادية: صاحب واحد و group واحد. **ACL**: أي عدد.
    - `setfacl -m u:mona:rwx FILE` و `getfacl FILE`.
    - علامة `+` في `ls -l` = فيه ACL.
    - **mask** = أقصى حاجة لأي حد غير الصاحب و others. و `chmod g=` بيغيّره!
    - **default ACL** على فولدر = الملفات الجديدة تورثه.

## 1. المشكلة

`/proj` بتاع `devs`. عايز `mona` تكتب، و `audit` يقرا بس، من غير ما تفتحه لكل الناس.

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 260" role="img" aria-label="Standard permissions versus an ACL">
<marker id="m061" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="40" y="60" width="150" height="50" rx="3"/><text class="vz-label" x="115" y="90" text-anchor="middle">owner: root</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="40" y="120" width="150" height="50" rx="3"/><text class="vz-label" x="115" y="150" text-anchor="middle">group: devs</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="40" y="180" width="150" height="50" rx="3"/><text class="vz-label" x="115" y="210" text-anchor="middle">others: ---</text></g>
<g data-step="1" class="keep"><text class="vz-sub" x="115" y="45" text-anchor="middle">normal</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="300" y="60" width="170" height="50" rx="3"/><text class="vz-label" x="385" y="90" text-anchor="middle">user:mona:rwx</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-app" x="300" y="120" width="170" height="50" rx="3"/><text class="vz-label" x="385" y="150" text-anchor="middle">group:audit:r-x</text></g>
<g data-step="2" class="keep"><text class="vz-sub" x="385" y="45" text-anchor="middle">added by the ACL</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="540" y="90" width="150" height="60" rx="3"/><text class="vz-label" x="615" y="116.5" text-anchor="middle">mask</text><text class="vz-sub" x="615" y="134.5" text-anchor="middle">the ceiling</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="540,110 473,88" marker-end="url(#m061)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="540,132 473,142" marker-end="url(#m061)"/></g>
</svg>
<ol class="mld-captions">
<li>العادي: 3 خانات بس.</li>
<li>الـ ACL بيزوّد خانات لأي user أو group.</li>
<li>الـ <b>mask</b> فوقهم: مهما اديت، ماحدش ياخد أكتر منه.</li>
</ol>
</div>

<div class="mld-term" data-title="acl" data-prompt="[root@servera ~]#">
<pre class="cmd">mkdir /proj &amp;&amp; chmod 770 /proj</pre>
<pre class="cmd">setfacl -m u:mona:rwx,g:audit:rx /proj</pre>
<pre class="cmd">ls -ld /proj</pre>
<pre class="out">drwxrwx---+ 2 root root 4096 Dec 28 00:30 /proj</pre>
<pre class="cmd">getfacl /proj</pre>
<pre class="out"># file: proj
# owner: root
# group: root
user::rwx
user:mona:rwx
group::rwx
group:audit:r-x
mask::rwx
other::---</pre>
</div>

| Command | |
|---|---|
| `setfacl -m u:NAME:rw FILE` | زوّد أو عدّل |
| `setfacl -x u:NAME FILE` | امسح واحد |
| `setfacl -b FILE` | امسح الكل |
| `setfacl -R -m g:audit:rX DIR` | على كل اللي جواه |
| `getfacl A \| setfacl --set-file=- B` | انسخ من A لـ B |

الـ `X` **كبيرة**: execute للفولدرات بس، مش لكل الملفات.

## 2. الـ mask

<div class="mld-term" data-title="chmod changes the mask" data-prompt="[root@servera ~]#">
<pre class="cmd">chmod g-w /proj</pre>
<pre class="cmd">getfacl /proj | grep -E 'mona|mask'</pre>
<pre class="out">user:mona:rwx    #effective:r-x
mask::r-x</pre>
</div>

`mona` لسه مكتوب عندها `rwx`، بس الفعلي `r-x`. لما يبقى فيه ACL، خانة الـ group في `ls -l` بتوريك **الـ mask**، و `chmod g` بيغيّره هو.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>mona</code> عندها rwx في الـ ACL ومش عارفة تكتب. أول أمر؟</p>
<button><code>chmod 777</code></button>
<button><code>getfacl</code>، وبص على <code>#effective</code></button>
<button><code>reboot</code></button>
<p class="why">يا الـ mask أقل، يا فولدر فوقه مفيهوش <code>x</code> ليها. رجّعه: <code>setfacl -m m::rwx</code>.</p>
</div>

## 3. الملفات الجديدة

```bash
setfacl -d -m u:mona:rwx,g:audit:rx /proj     # -d = default
```

الـ default على الفولدر **بيتورث** بس، مابيديش صلاحية على الفولدر نفسه. فغالباً محتاج الاتنين: مرة بـ `-d` ومرة من غير.

<div class="mld-term" data-title="inheritance" data-prompt="[root@servera ~]#">
<pre class="cmd">touch /proj/new</pre>
<pre class="cmd">getfacl /proj/new</pre>
<pre class="out">user::rw-
user:mona:rwx    #effective:rw-
group::rwx       #effective:rw-
mask::rw-
other::---</pre>
</div>

`rw-` مش `rwx`: ملف جديد من `touch` مابياخدش execute أصلاً.

<div class="mld-quiz" data-answer="1">
<p class="q">عملت default ACL على فولدر فيه 500 ملف. اللي جواه اتغير؟</p>
<button>أيوه</button>
<button>لأ، الجديد بس</button>
<p class="why">القديم محتاج <code>setfacl -R -m</code>.</p>
</div>

## 4. ACL ولا setgid؟

كل الفريق في group واحد؟ **setgid** أبسط ([الكورس الأول](../linux/07-permissions.md)). استثناءات ("الـ group ده + شخص واحد بيقرا")؟ ACL. الـ ACL صعب تشوفه بـ `ls`، فماتكترش منه.

وخد بالك: `cp` و `tar` مابينقلوهاش لوحدهم. `cp -a` و `tar --acls` و `rsync -A`.

(الـ playlist مخصصاله chapter، ومش مذكور صراحةً في أهداف RHCSA على RHEL 10. بس هتقابله في الشغل.)

## Exercises

`/shares/content`: الـ group `operators` كامل الصلاحيات، `contractors` زيهم، بس `contractor3` قراية بس. والملفات الجديدة تمشي على نفس النظام.

??? success "Solution"

    ```bash
    sudo mkdir -p /shares/content
    sudo chgrp operators /shares/content && sudo chmod 2770 /shares/content
    sudo setfacl -R -m  g:contractors:rwX,u:contractor3:rX /shares/content
    sudo setfacl -R -m d:g:contractors:rwx,d:u:contractor3:rx /shares/content
    getfacl /shares/content
    sudo -u contractor3 touch /shares/content/x     # Permission denied: correct
    ```

    ليه `contractor3` اتمنع وهو في `contractors`؟ سطر الـ **user** بيتطبق قبل الـ groups، ومابيتجمعوش.

## Quick recap

- [x] `setfacl -m / -x / -b / -R / -d`.
- [x] `+` في `ls`.
- [x] mask و `#effective`.
- [x] default = الجديد بس.

## Resources

- `man 5 acl` · `man setfacl`

Previous: [05 · Tuning](05-tuning.md) · Next: [07 · SELinux](07-selinux.md)

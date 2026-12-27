---
tags:
  - Linux
  - RHCSA
  - RH134
---

# SELinux

<span class="exam-tag">Playlist: Chapter 5</span>

!!! abstract "الدرس ده في 30 ثانية"
    - الـ permissions بتسأل "**مين** إنت؟". SELinux بيسأل "البرنامج ده **شغلته** يلمس ده؟".
    - كل process وملف عليه **label**. المهم فيه الـ **type**: `httpd_t` يقرا `httpd_sys_content_t`.
    - 3 حلول لـ 95% من المشاكل: **context** · **boolean** · **port**.
    - دايم: `semanage fcontext` ثم `restorecon`. مش `chcon`.
    - ماتقفلوش. اقرا الـ log: بيقولك الحل.

## 1. الفكرة

Apache اتاخترق. من غير SELinux المهاجم يقرا أي حاجة user `apache` يقدر يقراها. مع SELinux: حتى لو الملف `777`، مش شغلة Apache.

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 290" role="img" aria-label="SELinux checks labels after normal permissions">
<marker id="m071" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="30" y="110" width="140" height="70" rx="3"/><text class="vz-label" x="100" y="141.5" text-anchor="middle">httpd</text><text class="vz-sub" x="100" y="159.5" text-anchor="middle">httpd_t</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="260" y="110" width="160" height="70" rx="3"/><text class="vz-label" x="340" y="141.5" text-anchor="middle">1 permissions</text><text class="vz-sub" x="340" y="159.5" text-anchor="middle">r for apache?</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,145 257,145" marker-end="url(#m071)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="510" y="40" width="180" height="70" rx="3"/><text class="vz-label" x="600" y="71.5" text-anchor="middle">/var/www/html</text><text class="vz-sub" x="600" y="89.5" text-anchor="middle">httpd_sys_content_t</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="420,130 507,85" marker-end="url(#m071)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="600" y="135" text-anchor="middle">allowed</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="510" y="180" width="180" height="70" rx="3"/><text class="vz-label" x="600" y="211.5" text-anchor="middle">/home/ali</text><text class="vz-sub" x="600" y="229.5" text-anchor="middle">user_home_t</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="420,160 507,205" marker-end="url(#m071)"/></g>
<g data-only="4"><path d="M448 171L476 199M476 171L448 199" style="stroke:var(--vz-kernel-s);stroke-width:4;fill:none"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="275" text-anchor="middle">chmod 777 changes nothing here</text></g>
</svg>
<ol class="mld-captions">
<li>الـ process ليها type.</li>
<li>أول بوابة: الـ permissions العادية.</li>
<li>تاني بوابة: الـ policy. <code>httpd_t</code> مسموحله يقرا <code>httpd_sys_content_t</code>.</li>
<li>ملف في home؟ type تاني. <b>ممنوع</b>، مهما كانت الـ permissions.</li>
</ol>
</div>

## 2. الأوضاع

| Mode | |
|---|---|
| **enforcing** | بيمنع ويسجل |
| **permissive** | بيسجل بس. للتشخيص |
| **disabled** | مقفول خالص |

<div class="mld-term" data-title="modes" data-prompt="[root@servera ~]#">
<pre class="cmd">getenforce</pre>
<pre class="out">Enforcing</pre>
<pre class="cmd">setenforce 0</pre>
<pre class="cmd">getenforce</pre>
<pre class="out">Permissive</pre>
<pre class="cmd">setenforce 1</pre>
<pre class="cmd">grep ^SELINUX= /etc/selinux/config</pre>
<pre class="out">SELINUX=enforcing</pre>
</div>

`setenforce` لحد الـ reboot. الدايم في `/etc/selinux/config`. في RHEL 9 وطالع القفل الكامل مابقاش من الملف ده، بقى `selinux=0` على سطر الـ kernel. ومش محتاجه.

عايز تجرب service واحدة؟ `semanage permissive -a httpd_t`، والباقي enforcing.

## 3. الـ context

<div class="mld-term" data-title="look at the labels" data-prompt="[root@servera ~]#">
<pre class="cmd">ls -Zd /var/www/html /home/ali</pre>
<pre class="out">system_u:object_r:httpd_sys_content_t:s0 /var/www/html
unconfined_u:object_r:user_home_dir_t:s0 /home/ali</pre>
<pre class="cmd">ps -eZ | grep httpd | head -n 1</pre>
<pre class="out">system_u:system_r:httpd_t:s0    2110 ?  00:00:00 httpd</pre>
</div>

`user:role:type:level`. بص على الـ **type** وانسى الباقي دلوقتي.

الملف الجديد بياخد label **الفولدر**. بس:

- `cp`: ملف جديد ← label المكان الجديد. تمام.
- `mv`: بيحتفظ بالقديم. **أشهر سبب** لـ 403 في الدنيا.

### الحل الأول: صلّح الـ context

موقعك في `/srv/web` مش `/var/www/html`:

<div class="mld-term" data-title="custom document root" data-prompt="[root@servera ~]#">
<pre class="cmd">semanage fcontext -a -t httpd_sys_content_t '/srv/web(/.*)?'</pre>
<pre class="cmd">restorecon -Rv /srv/web</pre>
<pre class="out">Relabeled /srv/web from unconfined_u:object_r:var_t:s0 to unconfined_u:object_r:httpd_sys_content_t:s0</pre>
<pre class="cmd">semanage fcontext -l -C</pre>
<pre class="out">SELinux fcontext     type        Context
/srv/web(/.*)?       all files   system_u:object_r:httpd_sys_content_t:s0</pre>
</div>

خطوتين: `semanage` بيكتب **القاعدة**، و `restorecon` بيطبقها. `chcon` بيغيّر الملف على طول، بس أول relabel يمسحه. للتجربة بس.

مش فاكر الـ type؟ انسخ من مكان شغال: `semanage fcontext -a -e /var/www /srv/web` (الفرق يتطبق بـ `restorecon` برضه).

<div class="mld-quiz" data-answer="1">
<p class="q">عملت <code>semanage fcontext -a ...</code> ولسه 403. ناقص إيه؟</p>
<button>reboot</button>
<button><code>restorecon -Rv</code></button>
<button><code>chmod 777</code></button>
<p class="why"></p>
</div>

### الحل التاني: boolean

مفاتيح جاهزة لحاجات مشهورة:

<div class="mld-term" data-title="booleans" data-prompt="[root@servera ~]#">
<pre class="cmd">getsebool -a | grep httpd | grep connect</pre>
<pre class="out">httpd_can_network_connect --&gt; off
httpd_can_network_connect_db --&gt; off</pre>
<pre class="cmd">setsebool -P httpd_can_network_connect on</pre>
<pre class="cmd">semanage boolean -l -C</pre>
<pre class="out">httpd_can_network_connect      (on   ,   on)  Allow httpd to can network connect</pre>
</div>

من غير `-P` هيروح مع الـ reboot. الـ nginx أو Apache كـ reverse proxy بيطلع 502؟ ده بالظبط الـ boolean ده.

### الحل التالت: port

Apache على 8999 مش قايم؟ البورت ليه label كمان:

```bash
semanage port -l | grep ^http_port_t
semanage port -a -t http_port_t -p tcp 8999
```

## 4. التشخيص

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 250" role="img" aria-label="Fixing an SELinux denial">
<marker id="m072" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="30" y="80" width="140" height="60" rx="3"/><text class="vz-label" x="100" y="106.5" text-anchor="middle">denied</text><text class="vz-sub" x="100" y="124.5" text-anchor="middle">403, 502...</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="220" y="80" width="150" height="60" rx="3"/><text class="vz-label" x="295" y="106.5" text-anchor="middle">ausearch</text><text class="vz-sub" x="295" y="124.5" text-anchor="middle">what was denied?</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="170,110 217,110" marker-end="url(#m072)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="430" y="20" width="260" height="45" rx="3"/><text class="vz-label" x="560" y="47.5" text-anchor="middle">wrong label: restorecon</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="370,95 427,45" marker-end="url(#m072)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="430" y="88" width="260" height="45" rx="3"/><text class="vz-label" x="560" y="115.5" text-anchor="middle">a feature: setsebool -P</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="370,110 427,110" marker-end="url(#m072)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="430" y="156" width="260" height="45" rx="3"/><text class="vz-label" x="560" y="183.5" text-anchor="middle">a port: semanage port</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="370,125 427,175" marker-end="url(#m072)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="230" y="215" text-anchor="middle">audit2allow is the last resort</text></g>
</svg>
<ol class="mld-captions">
<li>حاجة واقفة والـ permissions سليمة.</li>
<li>اسأل الـ log الأول.</li>
<li>الملف مكانه غريب أو جه بـ <code>mv</code>؟ context.</li>
<li>الـ service عايزة تعمل حاجة زيادة؟ boolean.</li>
<li>بورت مش معتاد؟ port. مفيش غيرهم؟ وقتها فكّر في policy.</li>
</ol>
</div>

<div class="mld-term" data-title="read the denial" data-prompt="[root@servera ~]#">
<pre class="cmd">ausearch -m AVC -ts recent</pre>
<pre class="out">type=AVC msg=audit(...): avc:  denied  { getattr } for  pid=2110 comm="httpd" path="/srv/web/index.html" scontext=system_u:system_r:httpd_t:s0 tcontext=unconfined_u:object_r:var_t:s0 tclass=file permissive=0</pre>
<pre class="cmd">dnf install -y setroubleshoot-server</pre>
<pre class="cmd">sealert -a /var/log/audit/audit.log | less</pre>
</div>

اقراها: **httpd** (`httpd_t`) حاول `getattr` على ملف type بتاعه `var_t`. يبقى الـ label غلط. و `sealert` بيكتبلك الأمر جاهز، بس اقراه قبل ما تنفذ.

مفيش حاجة في الـ log ولسه مش شغال؟ `setenforce 0` لثواني: لو اشتغلت فهو SELinux، لو لأ يبقى المشكلة مش هنا. **ورجّعه 1**.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>audit2allow</code> طلّع policy بيسمح لـ <code>httpd_t</code> يقرا <code>user_home_t</code>. تطبقها؟</p>
<button>أيوه، حلها</button>
<button>لأ، كده فتحت كل الـ home لـ Apache</button>
<button>setenforce 0</button>
<p class="why">انقل الملفات أو غيّر الـ label بتاعهم. الـ policy المخصوص لبرنامجك إنت، مش علشان تسكّت denial.</p>
</div>

## Exercises

1. Apache يخدم `/custom` على بورت **82**، والكل دايم.
2. اسمح للـ users ينشروا من `~/public_html`.

??? success "Solution"

    ```bash
    sudo mkdir /custom && echo "it works" | sudo tee /custom/index.html
    sudo sed -i 's|/var/www/html|/custom|; s|^Listen 80$|Listen 82|' /etc/httpd/conf/httpd.conf
    # /custom also needs a <Directory "/custom"> block with: Require all granted

    sudo semanage fcontext -a -t httpd_sys_content_t '/custom(/.*)?'
    sudo restorecon -Rv /custom
    sudo semanage port -a -t http_port_t -p tcp 82
    sudo firewall-cmd --permanent --add-port=82/tcp && sudo firewall-cmd --reload
    sudo systemctl restart httpd && curl localhost:82

    # 2 (after enabling UserDir in /etc/httpd/conf.d/userdir.conf)
    sudo setsebool -P httpd_enable_homedirs on
    ```

    لو `semanage port -a` قال `already defined`، البورت محجوز لـ type تاني: استخدم `-m`.

## Quick recap

- [x] label على كل حاجة، والمهم الـ type.
- [x] `semanage fcontext` + `restorecon`.
- [x] `setsebool -P`.
- [x] `semanage port -a`.
- [x] `ausearch -m AVC -ts recent`.
- [x] `mv` بينقل الـ label القديم.

## Resources

- `man semanage-fcontext` · `man httpd_selinux` (من `selinux-policy-doc`) · [SELinux Notebook](https://github.com/SELinuxProject/selinux-notebook)

Previous: [06 · ACLs](06-acls.md) · Next: [08 · Basic storage](08-basic-storage.md)

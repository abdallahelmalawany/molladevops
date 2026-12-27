---
tags:
  - Linux
  - RHCSA
  - RH134
---

# Installing RHEL & Kickstart

<span class="exam-tag">Playlist: Chapter 1</span>

!!! abstract "الدرس ده في 30 ثانية"
    - سيرفر واحد؟ سطّبه بإيدك. **50 سيرفر؟ Kickstart**: ملف بيجاوب على كل أسئلة الـ installer.
    - أي سيرفر متسطب عنده ملفه جاهز: `/root/anaconda-ks.cfg`. ابدأ منه.
    - راجعه بـ `ksvalidator`، وحطه على HTTP، وشغّل الـ installer بـ `inst.ks=http://...`.
    - `clearpart --all` بيمسح الـ disks. اتأكد إنت على أنهي جهاز.

## 1. التسطيب اليدوي

الـ installer اسمه **Anaconda**. نوعين ISO:

| | فيه إيه |
|---|---|
| **Binary DVD** | كله. يشتغل من غير نت |
| **Boot ISO** | الـ installer بس، والـ packages من الشبكة |

بتختار: اللغة · الـ disk · الـ software (**Minimal Install** للسيرفرات) · الشبكة · الـ user. وخلاص.

وقعت في نص التسطيب؟ `Ctrl+Alt+F2` بيديك shell، و `Ctrl+Alt+F6` يرجّعك. والـ logs في `/tmp/*.log`.

## 2. Kickstart

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 280" role="img" aria-label="Kickstart installs a fleet from one file">
<marker id="m011" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="30" y="40" width="170" height="60" rx="3"/><text class="vz-label" x="115" y="66.5" text-anchor="middle">ks.cfg</text><text class="vz-sub" x="115" y="84.5" text-anchor="middle">all the answers</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-hw" x="270" y="40" width="170" height="60" rx="3"/><text class="vz-label" x="355" y="66.5" text-anchor="middle">web server</text><text class="vz-sub" x="355" y="84.5" text-anchor="middle">http://.../ks.cfg</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="200,70 267,70" marker-end="url(#m011)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-kernel" x="510" y="40" width="180" height="60" rx="3"/><text class="vz-label" x="600" y="66.5" text-anchor="middle">new machine</text><text class="vz-sub" x="600" y="84.5" text-anchor="middle">inst.ks=http://...</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="510,85 443,85" marker-end="url(#m011)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="200" y="180" width="90" height="50" rx="3"/><text class="vz-label" x="245" y="210" text-anchor="middle">web1</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="315" y="180" width="90" height="50" rx="3"/><text class="vz-label" x="360" y="210" text-anchor="middle">web2</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="430" y="180" width="90" height="50" rx="3"/><text class="vz-label" x="475" y="210" text-anchor="middle">web3</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="540,100 475,177" marker-end="url(#m011)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="520,100 370,177" marker-end="url(#m011)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="510,100 255,177" marker-end="url(#m011)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="262" text-anchor="middle">identical, and nobody clicked anything</text></g>
</svg>
<ol class="mld-captions">
<li>ملف نص فيه إجابات كل الأسئلة.</li>
<li>حطه في مكان الجهاز الجديد يوصله: HTTP، NFS، أو USB.</li>
<li>وانت بتـ boot، زوّد <code>inst.ks=</code> على سطر الـ kernel.</li>
<li>كلهم زي بعض. وسيرفر وقع؟ تعمل واحد زيه في 10 دقايق.</li>
</ol>
</div>

### الملف

```text
text
reboot
lang en_US.UTF-8
keyboard us
timezone Africa/Cairo --utc
network --bootproto=dhcp --hostname=serverb.lab.example.com
rootpw --lock
user --name=ali --groups=wheel --iscrypted --password=$6$CHANGE.ME$hash
selinux --enforcing
firewall --enabled --ssh
zerombr
clearpart --all --initlabel
autopart --type=lvm

%packages
@^minimal-environment
chrony
%end

%post
echo "built by kickstart on $(date)" > /etc/motd
%end
```

- `%packages`: `@` = group، و `@^` = environment، و `-` قدام الاسم = ماتسطبوش.
- `%post`: script بعد التسطيب، جوه النظام الجديد. و `%pre` قبله.
- الـ hash: `openssl passwd -6`. ماتكتبش password عادي.
- كل section لازم `%end`.

### راجعه

<div class="mld-term" data-title="ksvalidator" data-prompt="[root@workstation ~]#">
<pre class="cmd">dnf install -y pykickstart</pre>
<pre class="cmd">ksvalidator -v RHEL10 ks.cfg</pre>
<pre class="note">no complaints: the syntax is fine</pre>
<pre class="cmd">ksvalidator -v RHEL10 old.cfg</pre>
<pre class="out">The following problem occurred on line 3 of the kickstart file:
&#8203;
authconfig has been removed.</pre>
</div>

الملف القديم من RHEL 7 فيه `authconfig`، واتشالت في RHEL 10 (البديل `authselect`). `ksvalidator` بيشوف الـ syntax بس، مش هيقولك إن اسم package غلط.

!!! warning "من RHEL 9 لـ 10"
    اتشال كمان: `pwpolicy` و `%anaconda`، و options من `timezone` زي `--isUtc` و `--ntpservers`. راجع بـ `-v RHEL10` قبل ما تنقل ملفاتك.

### شغّله

```bash
python3 -m http.server 8000                 # in the folder that holds ks.cfg

virt-install --name serverb --memory 4096 --vcpus 2 --disk size=20 \
  --location /var/lib/libvirt/images/rhel-10-dvd.iso \
  --extra-args "inst.ks=http://192.168.122.1:8000/ks.cfg console=ttyS0" --graphics none
```

على جهاز حقيقي: في قايمة الـ boot اضغط `e` (أو `Tab` على BIOS في الإصدارات القديمة)، وزوّد `inst.ks=...` في آخر سطر الـ kernel.

<div class="mld-quiz" data-answer="1">
<p class="q">التسطيب وقف وسألك عن الـ disk، مع إنك بتستخدم Kickstart. ليه؟</p>
<button>الـ ISO غلط</button>
<button>الملف ناقصه إجابة الـ storage</button>
<button>لازم GUI</button>
<p class="why">أي سؤال مالوش إجابة، Anaconda بيقف ويسأل. ناقص <code>autopart</code> أو <code>clearpart</code> غالباً.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">عايز <code>ks.cfg</code> زي سيرفر شغال عندك بالظبط. منين؟</p>
<button>تكتبه من الأول</button>
<button><code>/root/anaconda-ks.cfg</code> على السيرفر ده</button>
<button><code>/etc/kickstart</code></button>
<p class="why">Anaconda بيكتبه بعد أي تسطيب، حتى اليدوي.</p>
</div>

## 3. Kickstart ولا image؟

في الـ cloud محدش بيعمل Kickstart: بتاخد image جاهزة وتظبطها بـ **cloud-init**. وفيه في RHEL 10 طريقة ثالثة: النظام نفسه container image ([الدرس 16](16-image-mode.md)).

| | لما |
|---|---|
| Kickstart | أجهزة حقيقية، أو VMs محلية |
| Image + cloud-init | cloud |
| Image mode | عايز تحدّث وترجع زي الـ containers |

## Exercises

1. خد `anaconda-ks.cfg` من جهازك، وغيّر الـ hostname، وزوّد `httpd`.
2. خلي `%post` يعمل enable لـ `httpd`.

??? success "Solution"

    ```bash
    sudo cp /root/anaconda-ks.cfg ~/web.cfg && sudo chown $USER ~/web.cfg
    vim ~/web.cfg
    #   network ... --hostname=web1.lab.example.com
    #   %packages   ->  add a line: httpd
    #   %post
    #   systemctl enable httpd
    #   %end
    ksvalidator -v RHEL10 ~/web.cfg
    ```

    `enable` مش `enable --now`: النظام لسه مابدأش وقت الـ `%post`.

## Quick recap

- [x] `anaconda-ks.cfg` نقطة البداية.
- [x] `ksvalidator -v`.
- [x] `inst.ks=`.
- [x] كل section بـ `%end`.

## Resources

- `man ksvalidator` · [Kickstart reference](https://pykickstart.readthedocs.io/en/latest/kickstart-docs.html) · [RHEL 10: Considerations in adopting](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html-single/considerations_in_adopting_rhel_10/)

Next: [02 · Shell scripts](02-shell-scripts.md)

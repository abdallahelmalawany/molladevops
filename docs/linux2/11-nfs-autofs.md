---
tags:
  - Linux
  - RHCSA
  - RH134
---

# NFS & autofs

<span class="exam-tag">Playlist: Chapter 9</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **NFS**: فولدر على سيرفر تاني، شكله محلي عندك.
    - الـ client: `mount server:/share /mnt`، والدايم في fstab بـ `_netdev`.
    - **autofs**: يعمل mount لما حد يدخل، ويفك لما يسيبه.
    - Direct map = مسار كامل. Indirect = تحت فولدر، و `*` مع `&` للـ home directories.

## 1. NFS من ناحية الـ client

<div class="mld-term" data-title="nfs client" data-prompt="[root@servera ~]#">
<pre class="cmd">dnf install -y nfs-utils</pre>
<pre class="cmd">mkdir -p /mnt/docs</pre>
<pre class="cmd">mount -t nfs serverb:/shares/docs /mnt/docs</pre>
<pre class="cmd">df -hT /mnt/docs</pre>
<pre class="out">Filesystem           Type  Size  Used Avail Use% Mounted on
serverb:/shares/docs nfs4   10G  105M  9.9G   2% /mnt/docs</pre>
<pre class="cmd">umount /mnt/docs</pre>
</div>

تشوف السيرفر عنده إيه؟ `showmount -e serverb` (بتاعة NFSv3). مع v4: `mount serverb:/ /mnt && ls /mnt`.

دايم في `/etc/fstab`:

```text
serverb:/shares/docs  /mnt/docs  nfs  rw,sync,_netdev  0 0
```

`_netdev` = "استنى الشبكة".

<div class="mld-quiz" data-answer="1">
<p class="q">السيرفر بتاع NFS وقع، و <code>ls</code> على جهازك علّق. ليه؟</p>
<button>bug</button>
<button>NFS افتراضياً **hard**: بيستنى للأبد</button>
<button>الـ disk</button>
<p class="why">ده مقصود علشان الداتا ماتبوظش. <code>Ctrl+C</code>، أو <code>umount -l</code>. وأول ما يرجع هيكمّل.</p>
</div>

## 2. من ناحية السيرفر

مش أساسي في الامتحان، بس محتاجه علشان تتمرن:

```bash
dnf install -y nfs-utils
mkdir -p /shares/docs
echo '/shares/docs 172.25.250.0/24(rw,sync)' > /etc/exports.d/docs.exports
systemctl enable --now nfs-server
exportfs -rav
firewall-cmd --permanent --add-service=nfs && firewall-cmd --reload
```

!!! warning "root مش root"
    `root_squash` شغال افتراضياً: root على الـ client بيبقى `nobody` على السيرفر. والصلاحيات بالـ **UID** مش الاسم (مع `sec=sys`): `ali` رقمه 1001 هنا و 1005 هناك؟ مش نفس الشخص.

## 3. autofs

fstab بيعمل mount للكل من الـ boot. 200 home directory؟ autofs بيجيب اللي محتاجه بس.

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 250" role="img" aria-label="autofs mounts on first access">
<marker id="m111" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-shell" x="30" y="90" width="150" height="60" rx="3"/><text class="vz-label" x="105" y="125" text-anchor="middle">cd /home/ali</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="260" y="90" width="160" height="60" rx="3"/><text class="vz-label" x="340" y="116.5" text-anchor="middle">autofs</text><text class="vz-sub" x="340" y="134.5" text-anchor="middle">is it in my maps?</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="180,120 257,120" marker-end="url(#m111)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="510" y="90" width="180" height="60" rx="3"/><text class="vz-label" x="600" y="116.5" text-anchor="middle">serverb</text><text class="vz-sub" x="600" y="134.5" text-anchor="middle">/exports/home/ali</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="420,120 507,120" marker-end="url(#m111)"/></g>
<g data-only="4"><polyline class="vz-arrow-accent vz-dash" points="510,140 510,185 105,185 105,153" marker-end="url(#m111)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="310" y="215" text-anchor="middle">mounted, and the user noticed nothing</text></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="310" y="215" text-anchor="middle">idle for 5 minutes: unmounted</text></g>
</svg>
<ol class="mld-captions">
<li>حد دخل على المسار.</li>
<li>autofs بيبص في الـ maps.</li>
<li>ويعمل mount في لحظتها.</li>
<li>الـ user شاف فولدر عادي.</li>
<li>سابه؟ بيتفك لوحده (الافتراضي 300 ثانية).</li>
</ol>
</div>

ملفين: **master** بيقول "المكان ده مسؤول عنه الملف ده"، و **map** فيه التفاصيل.

=== "Direct: مسار كامل"

    ```text
    # /etc/auto.master.d/docs.autofs
    /-  /etc/auto.docs
    ```

    ```text
    # /etc/auto.docs
    /mnt/docs  -rw,sync  serverb:/shares/docs
    ```

=== "Indirect: تحت فولدر"

    ```text
    # /etc/auto.master.d/shares.autofs
    /shares  /etc/auto.shares
    ```

    ```text
    # /etc/auto.shares
    work   -rw,sync  serverb:/shares/work
    music  -ro       serverb:/shares/music
    ```

    النتيجة: `/shares/work` و `/shares/music`.

=== "Wildcard: كل الـ homes"

    ```text
    # /etc/auto.master.d/home.autofs
    /home/remote  /etc/auto.home
    ```

    ```text
    # /etc/auto.home
    *  -rw,sync  serverb:/exports/home/&
    ```

    `*` = أي اسم، و `&` = نفس الاسم ده.

```bash
dnf install -y autofs nfs-utils
systemctl enable --now autofs
ls /shares/work            # this is what triggers the mount
systemctl reload autofs    # after editing a map
```

<div class="mld-quiz" data-answer="1">
<p class="q"><code>ls /shares</code> طالع فاضي مع إن الـ map سليم.</p>
<button>autofs واقف</button>
<button>طبيعي: لسه محدش طلب <code>work</code></button>
<button>لازم mkdir</button>
<p class="why">ادخل بالاسم: <code>ls /shares/work</code>. وفي الـ indirect **ماتعملش** الفولدرات بإيدك.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">الملف اسمه <code>/etc/auto.master.d/shares.conf</code> ومش شغال.</p>
<button>الصلاحيات</button>
<button>لازم الاسم يخلص بـ <code>.autofs</code></button>
<button>لازم reboot</button>
<p class="why"></p>
</div>

## 4. مش شغال؟

1. `ping serverb` والاسم بيتحل؟
2. mount بإيدك: `mount serverb:/shares/work /mnt`. وقع؟ المشكلة مش autofs.
3. `Permission denied`: الـ export للشبكة بتاعتك؟ والـ UID؟
4. `No route to host` أو timeout: الـ firewall على السيرفر.
5. `journalctl -u autofs -e`، أو وقّفه وشغّله قدامك: `automount -f -v`.

## Exercises

`serverb` بيشارك `/shares/direct/external` و `/shares/indirect/{west,east}`. خلي الأول على `/external`، والباقي تحت `/internal`، بـ autofs ودايم.

??? success "Solution"

    ```bash
    sudo dnf install -y autofs nfs-utils
    echo '/- /etc/auto.direct'          | sudo tee /etc/auto.master.d/direct.autofs
    echo '/external -rw,sync serverb:/shares/direct/external' | sudo tee /etc/auto.direct
    echo '/internal /etc/auto.indirect' | sudo tee /etc/auto.master.d/indirect.autofs
    echo '* -rw,sync serverb:/shares/indirect/&' | sudo tee /etc/auto.indirect
    sudo systemctl enable --now autofs
    sudo systemctl restart autofs
    ls /external /internal/west /internal/east
    mount | grep nfs
    ```

## Quick recap

- [x] `mount server:/path`، وfstab بـ `_netdev`.
- [x] master ← map.
- [x] `/-` direct، و `* ... &` wildcard.
- [x] جرّب mount يدوي الأول.

## Resources

- `man 5 nfs` · `man 5 autofs` · `man 5 auto.master` · `man exports`

Previous: [10 · Stratis & VDO](10-stratis-vdo.md) · Next: [12 · Boot](12-boot.md)

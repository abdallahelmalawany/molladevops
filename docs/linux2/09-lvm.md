---
tags:
  - Linux
  - RHCSA
  - RH134
---

# LVM

<span class="exam-tag">Playlist: Chapter 7</span>

!!! abstract "الدرس ده في 30 ثانية"
    - 3 طبقات: **PV** (disk) ← **VG** (المخزن) ← **LV** (اللي بتستخدمه).
    - الميزة: تكبّر الـ LV **وهو شغال**، وتزوّد disks من غير ما حد يحس.
    - `lvextend -r -L +1G`: الـ `-r` بتكبّر الـ file system معاه.
    - XFS **مايصغرش**.

## 1. الطبقات

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 300" role="img" aria-label="Physical volumes, volume group, logical volumes">
<marker id="m091" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="40" y="220" width="180" height="50" rx="3"/><text class="vz-label" x="130" y="241.5" text-anchor="middle">/dev/vdb1</text><text class="vz-sub" x="130" y="259.5" text-anchor="middle">PV</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="270" y="220" width="180" height="50" rx="3"/><text class="vz-label" x="360" y="241.5" text-anchor="middle">/dev/vdc1</text><text class="vz-sub" x="360" y="259.5" text-anchor="middle">PV</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="40" y="130" width="410" height="50" rx="3"/><text class="vz-label" x="245" y="151.5" text-anchor="middle">vg01</text><text class="vz-sub" x="245" y="169.5" text-anchor="middle">one pool of space</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="130,220 130,183" marker-end="url(#m091)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="360,220 360,183" marker-end="url(#m091)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="40" y="40" width="140" height="50" rx="3"/><text class="vz-label" x="110" y="61.5" text-anchor="middle">lv_data</text><text class="vz-sub" x="110" y="79.5" text-anchor="middle">/data</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="200" y="40" width="140" height="50" rx="3"/><text class="vz-label" x="270" y="61.5" text-anchor="middle">lv_db</text><text class="vz-sub" x="270" y="79.5" text-anchor="middle">/var/lib/db</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="110,130 110,93" marker-end="url(#m091)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="270,130 270,93" marker-end="url(#m091)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="540" y="220" width="140" height="50" rx="3"/><text class="vz-label" x="610" y="241.5" text-anchor="middle">/dev/vdd1</text><text class="vz-sub" x="610" y="259.5" text-anchor="middle">new PV</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow-accent vz-dash" points="610,220 610,155 453,155" marker-end="url(#m091)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="590" y="120" text-anchor="middle">vgextend, no downtime</text></g>
</svg>
<ol class="mld-captions">
<li>disks أو partitions بتبقى <b>PV</b>.</li>
<li>بتجمعهم في مخزن واحد: <b>VG</b>.</li>
<li>وتقطع منه <b>LVs</b> بأي حجم.</li>
<li>المخزن خلص؟ زوّد disk. الـ LVs مش عارفة أصلاً هي على أنهي disk.</li>
</ol>
</div>

## 2. اعمله

<div class="mld-term" data-title="create" data-prompt="[root@servera ~]#">
<pre class="cmd">pvcreate /dev/vdb1 /dev/vdc1</pre>
<pre class="out">  Physical volume "/dev/vdb1" successfully created.
  Physical volume "/dev/vdc1" successfully created.</pre>
<pre class="cmd">vgcreate vg01 /dev/vdb1 /dev/vdc1</pre>
<pre class="out">  Volume group "vg01" successfully created</pre>
<pre class="cmd">vgs</pre>
<pre class="out">  VG   #PV #LV #SN Attr   VSize VFree
  vg01   2   0   0 wz--n- 1.99g 1.99g</pre>
<pre class="cmd">lvcreate -n lv_data -L 700M vg01</pre>
<pre class="out">  Logical volume "lv_data" created.</pre>
<pre class="cmd">mkfs.xfs /dev/vg01/lv_data</pre>
<pre class="cmd">mkdir -p /data</pre>
<pre class="cmd">echo '/dev/vg01/lv_data /data xfs defaults 0 0' &gt;&gt; /etc/fstab</pre>
<pre class="cmd">systemctl daemon-reload &amp;&amp; mount -a</pre>
</div>

هنا الاسم `/dev/vg01/lv_data` ثابت، فمش لازم UUID.

الحجم: `-L 700M` بالحجم · `-l 50` بعدد الـ **extents** · `-l 100%FREE` كل الفاضي. الـ extent الافتراضي **4 MiB**، والحجم بيتقرّب ليه. السؤال قال "PE حجمه 16M"؟ `vgcreate -s 16M`.

<div class="mld-quiz" data-answer="1">
<p class="q">VG فيه PE = 8 MiB، و <code>lvcreate -l 60</code>. الحجم؟</p>
<button>60 MB</button>
<button>480 MB</button>
<button>240 MB</button>
<p class="why">60 × 8. وبـ <code>-L</code> كنت هتكتب <code>480M</code>.</p>
</div>

## 3. كبّر

<div class="mld-term" data-title="extend while mounted" data-prompt="[root@servera ~]#">
<pre class="cmd">df -h /data</pre>
<pre class="out">/dev/mapper/vg01-lv_data  636M  620M   16M  98% /data</pre>
<pre class="cmd">vgs vg01</pre>
<pre class="out">  VG   #PV #LV #SN Attr   VSize VFree
  vg01   2   1   0 wz--n- 1.99g &lt;1.31g</pre>
<pre class="cmd">lvextend -r -L +500M /dev/vg01/lv_data</pre>
<pre class="cmd">df -h /data</pre>
<pre class="out">/dev/mapper/vg01-lv_data  1.2G  624M  513M  55% /data</pre>
</div>

- `+500M` = زوّد. `500M` من غير `+` = **خليه** 500.
- نسيت `-r`؟ الـ LV كبر والـ `df` زي ما هو. كمّل: `xfs_growfs /data` (بالـ mount point) أو `resize2fs /dev/vg01/lv_data`.

الـ VG نفسه خلص؟

```bash
pvcreate /dev/vdd1
vgextend vg01 /dev/vdd1
```

## 4. صغّر وانقل وامسح

| | |
|---|---|
| تصغّر XFS | مستحيل. backup ← امسح ← اعمله أصغر ← رجّع |
| تصغّر ext4 | `umount` ثم `lvreduce -r -L 500M ...` (backup الأول) |
| تشيل disk قديم | `pvmove /dev/vdb1` ← `vgreduce vg01 /dev/vdb1` ← `pvremove /dev/vdb1` |
| تمسح | `umount` ← شيل سطر fstab ← `lvremove` ← `vgremove` ← `pvremove` |

`pvmove` بينقل الداتا **والنظام شغال**. دي أحلى حاجة في LVM: تغيّر الـ disk من غير downtime.

<div class="mld-quiz" data-answer="1">
<p class="q"><code>lvextend -L +1G</code> قال <code>insufficient free space</code>. الخطوة؟</p>
<button>امسح داتا</button>
<button><code>vgs</code>، ولو VFree قليل: <code>pvcreate</code> + <code>vgextend</code></button>
<button><code>xfs_growfs</code></button>
<p class="why"></p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q">كبّرت disk الـ VM من 20 لـ 40 GB. الـ <code>vgs</code> لسه زي ما هو.</p>
<button>bug</button>
<button>كبّر الـ partition، وبعدين <code>pvresize</code></button>
<button><code>lvextend</code> على طول</button>
<p class="why">كل طبقة لازم تعرف: disk ← partition (<code>growpart</code> أو <code>parted resizepart</code>) ← <code>pvresize</code> ← <code>lvextend -r</code>.</p>
</div>

## 5. Swap على LVM

```bash
lvcreate -n lv_swap -L 1G vg01
mkswap /dev/vg01/lv_swap
echo '/dev/vg01/lv_swap none swap defaults 0 0' >> /etc/fstab
systemctl daemon-reload && swapon -a
```

تكبّره؟ `swapoff` ← `lvextend` ← `mkswap` ← `swapon`.

## Exercises

1. VG اسمه `myvg` بـ PE حجمه 8M، وفيه LV اسمه `mylv` بـ 50 extent، ext4 على `/mnt/mylv`، دايم.
2. كبّره لحد 600 MB تقريباً من غير ما الداتا تضيع.

??? success "Solution"

    ```bash
    sudo parted -s /dev/vdb mklabel gpt mkpart p1 1MiB 1025MiB set 1 lvm on
    sudo pvcreate /dev/vdb1
    sudo vgcreate -s 8M myvg /dev/vdb1
    sudo lvcreate -n mylv -l 50 myvg              # 400 MiB
    sudo mkfs.ext4 /dev/myvg/mylv
    sudo mkdir -p /mnt/mylv
    echo '/dev/myvg/mylv /mnt/mylv ext4 defaults 0 2' | sudo tee -a /etc/fstab
    sudo systemctl daemon-reload && sudo mount -a

    sudo lvextend -r -L 600M /dev/myvg/mylv
    df -h /mnt/mylv                               # a little under 600M is normal
    ```

## Quick recap

- [x] PV ← VG ← LV.
- [x] `pvs` `vgs` `lvs` للنظرة، و `pvdisplay`... للتفاصيل.
- [x] `lvextend -r -L +SIZE`.
- [x] `vgextend` للمخزن، و `pvmove` لتغيير disk.

## Resources

- `man 7 lvm` · `man lvextend`

Previous: [08 · Basic storage](08-basic-storage.md) · Next: [10 · Stratis & VDO](10-stratis-vdo.md)

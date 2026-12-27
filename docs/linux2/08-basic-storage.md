---
tags:
  - Linux
  - RHCSA
  - RH134
---

# Partitions, File Systems & Swap

<span class="exam-tag">Playlist: Chapter 6</span>

!!! abstract "الدرس ده في 30 ثانية"
    - الترتيب: `lsblk` ← `parted` ← `mkfs.xfs` ← سطر في `/etc/fstab` ← `mount -a`.
    - في الـ fstab استخدم **UUID**، مش `/dev/vdb1`.
    - سطر غلط في الـ fstab = السيرفر **مايقومش**. راجع بـ `findmnt --verify`.
    - Swap: `mkswap` ← `swapon` ← fstab.
    - `systemctl daemon-reload` بعد أي تعديل في الـ fstab.

## 1. الطريق

<div class="mld-stepper" data-interval="2800">
<svg viewBox="0 0 720 260" role="img" aria-label="From an empty disk to a permanent mount">
<marker id="m081" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="80" width="120" height="60" rx="3"/><text class="vz-label" x="80" y="106.5" text-anchor="middle">/dev/vdb</text><text class="vz-sub" x="80" y="124.5" text-anchor="middle">empty</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="170" y="80" width="120" height="60" rx="3"/><text class="vz-label" x="230" y="106.5" text-anchor="middle">vdb1</text><text class="vz-sub" x="230" y="124.5" text-anchor="middle">parted</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="140,110 167,110" marker-end="url(#m081)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="320" y="80" width="120" height="60" rx="3"/><text class="vz-label" x="380" y="106.5" text-anchor="middle">xfs</text><text class="vz-sub" x="380" y="124.5" text-anchor="middle">mkfs.xfs</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="290,110 317,110" marker-end="url(#m081)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="470" y="80" width="120" height="60" rx="3"/><text class="vz-label" x="530" y="106.5" text-anchor="middle">/etc/fstab</text><text class="vz-sub" x="530" y="124.5" text-anchor="middle">UUID=...</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="440,110 467,110" marker-end="url(#m081)"/></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="620" y="80" width="80" height="60" rx="3"/><text class="vz-label" x="660" y="115" text-anchor="middle">/data</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="590,110 617,110" marker-end="url(#m081)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="200" text-anchor="middle">mount -a now, not at the next reboot</text></g>
</svg>
<ol class="mld-captions">
<li>disk جديد. <b>اتأكد إنه هو</b> بـ <code>lsblk</code>.</li>
<li>قسّمه.</li>
<li>حط عليه file system.</li>
<li>اكتب السطر الدايم.</li>
<li>وجرّبه دلوقتي. لو فيه غلطة، تعرفها وإنت صاحي مش بعد reboot.</li>
</ol>
</div>

## 2. Partitions

| | MBR (`msdos`) | **GPT** |
|---|---|---|
| أقصى حجم | 2 TiB | ضخم |
| Partitions | 4 primary | 128 |
| مع | BIOS القديم | UEFI، وأي disk جديد |

<div class="mld-term" data-title="parted" data-prompt="[root@servera ~]#">
<pre class="cmd">lsblk</pre>
<pre class="out">NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS
vda    252:0    0   20G  0 disk
vdb    252:16   0    5G  0 disk</pre>
<pre class="cmd">parted -s /dev/vdb mklabel gpt</pre>
<pre class="cmd">parted -s /dev/vdb mkpart data xfs 1MiB 2GiB</pre>
<pre class="cmd">parted -s /dev/vdb mkpart swap linux-swap 2GiB 2560MiB</pre>
<pre class="cmd">udevadm settle</pre>
<pre class="cmd">parted /dev/vdb unit MiB print</pre>
<pre class="out">Number  Start    End      Size     File system  Name  Flags
 1      1.00MiB  2048MiB  2047MiB               data
 2      2048MiB  2560MiB  512MiB                swap  swap</pre>
</div>

- `parted` بينفذ **فوراً**، مفيش save. ومع `-s` مابيسألش كمان. `mklabel` على disk غلط = راح.
- ابدأ من `1MiB` علشان الـ alignment.
- الـ `xfs` في `mkpart` علامة بس، مابتعملش file system.
- تفضّل قايمة تفاعلية؟ `fdisk` (وبيحفظ بـ `w`).
- امسح: `parted /dev/vdb rm 1`.

## 3. File system

| | |
|---|---|
| `mkfs.xfs -L data /dev/vdb1` | الافتراضي في RHEL. **بيكبر ومابيصغرش** |
| `mkfs.ext4` | بيكبر ويصغر |
| `mkfs.vfat` | USB و EFI |

## 4. `/etc/fstab`

<div class="mld-term" data-title="make it permanent" data-prompt="[root@servera ~]#">
<pre class="cmd">mkfs.xfs -L data /dev/vdb1</pre>
<pre class="cmd">blkid /dev/vdb1</pre>
<pre class="out">/dev/vdb1: LABEL="data" UUID="914ceb05-71f4-498b-a98b-c5176c4898fc" BLOCK_SIZE="512" TYPE="xfs"</pre>
<pre class="cmd">mkdir /data</pre>
<pre class="cmd">echo 'UUID=914ceb05-71f4-498b-a98b-c5176c4898fc /data xfs defaults 0 0' &gt;&gt; /etc/fstab</pre>
<pre class="cmd">findmnt --verify</pre>
<pre class="out">Success, no errors or warnings detected</pre>
<pre class="cmd">systemctl daemon-reload</pre>
<pre class="cmd">mount -a</pre>
<pre class="cmd">df -hT /data</pre>
<pre class="out">Filesystem     Type  Size  Used Avail Use% Mounted on
/dev/vdb1      xfs   2.0G   47M  1.9G   3% /data</pre>
</div>

الـ 6 خانات: الجهاز · الـ mount point · النوع · options · dump (0) · fsck (0 مع XFS، و 2 مع ext4).

لو كتبت غلط:

<div class="mld-term" data-title="findmnt catches it" data-prompt="[root@servera ~]#">
<pre class="cmd">findmnt --verify</pre>
<pre class="out">/mnt/nope
   [E] unreachable on boot required target: No such file or directory
   [E] unreachable on boot required source: UUID=dead-beef
&#8203;
0 parse errors, 2 errors, 0 warnings</pre>
</div>

!!! danger "السيرفر دخل emergency mode"
    اكتب الـ root password، وبعدين: `mount -o remount,rw /` ← صلّح أو علّق على السطر في `/etc/fstab` ← `systemctl daemon-reload` ← `reboot`. مش عارف الـ password؟ [الدرس 12](12-boot.md).

    disk مش أساسي؟ زوّد `nofail`: لو مش موجود النظام يقوم عادي.

<div class="mld-quiz" data-answer="1">
<p class="q">ليه UUID مش <code>/dev/vdb1</code>؟</p>
<button>أسرع</button>
<button>الأسماء ممكن تتبدل بعد reboot أو disk جديد</button>
<button>أأمن</button>
<p class="why">شلت disk والـ <code>vdc</code> بقى <code>vdb</code>؟ هتعمل mount لحاجة تانية في مكان الداتا.</p>
</div>

<div class="mld-quiz" data-answer="1">
<p class="q"><code>mount /dev/vdb1 /data</code> شغال. بعد reboot: <code>/data</code> فاضي والداتا "ضاعت".</p>
<button>ضاعت فعلاً</button>
<button>مفيش سطر في fstab، والداتا على الـ partition</button>
<button>XFS بايظ</button>
<p class="why"><code>mount /dev/vdb1 /data</code> وهترجع. وخد بالك: أي حاجة اتكتبت في <code>/data</code> وهو مش mounted موجودة على الـ root.</p>
</div>

## 5. Swap

لما الـ RAM تخلص، صفحات قليلة الاستخدام تروح على الـ disk. **مش RAM زيادة**: أبطأ بكتير، بس بيديك وقت بدل الـ OOM.

<div class="mld-term" data-title="swap" data-prompt="[root@servera ~]#">
<pre class="cmd">mkswap /dev/vdb2</pre>
<pre class="out">Setting up swapspace version 1, size = 512 MiB (536866816 bytes)
no label, UUID=cdfb7e22-729e-43d0-bb28-5f6b704d5d63</pre>
<pre class="cmd">echo 'UUID=cdfb7e22-729e-43d0-bb28-5f6b704d5d63 none swap defaults 0 0' &gt;&gt; /etc/fstab</pre>
<pre class="cmd">systemctl daemon-reload</pre>
<pre class="cmd">swapon -a</pre>
<pre class="cmd">swapon --show</pre>
<pre class="out">NAME      TYPE      SIZE USED PRIO
/dev/vdb2 partition 512M   0B   -2</pre>
</div>

عندك اتنين swap؟ `pri=10` في الـ options: الأعلى يتستخدم الأول.

## Exercises

على `/dev/vdb` فاضي:

1. partition اسمه `backup` حجمه 2 GB، XFS، على `/backup`، دايم بالـ UUID.
2. swap حجمه 512 MB، دايم.
3. اعمل reboot واتأكد.

??? success "Solution"

    ```bash
    lsblk
    sudo parted -s /dev/vdb mklabel gpt \
      mkpart backup xfs 1MiB 2049MiB \
      mkpart swap linux-swap 2049MiB 2561MiB
    sudo udevadm settle
    sudo mkfs.xfs /dev/vdb1
    sudo mkswap /dev/vdb2
    sudo mkdir -p /backup

    b=$(lsblk -no UUID /dev/vdb1); s=$(lsblk -no UUID /dev/vdb2)
    echo "UUID=$b /backup xfs defaults 0 0" | sudo tee -a /etc/fstab
    echo "UUID=$s none swap defaults 0 0"   | sudo tee -a /etc/fstab

    sudo findmnt --verify && sudo systemctl daemon-reload
    sudo mount -a && sudo swapon -a
    df -h /backup; swapon --show
    ```

## Quick recap

- [x] `lsblk` قبل أي حاجة.
- [x] GPT ← partition ← mkfs ← fstab.
- [x] `findmnt --verify` و `mount -a`.
- [x] XFS مابيصغرش.
- [x] `mkswap` + `swapon -a`.

## Resources

- `man parted` · `man 5 fstab` · `man mkswap`

Previous: [07 · SELinux](07-selinux.md) · Next: [09 · LVM](09-lvm.md)

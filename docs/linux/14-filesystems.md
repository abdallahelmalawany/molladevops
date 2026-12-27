---
tags:
  - Linux
  - RHCSA
  - RH124
  - Storage
---

# File Systems, Search & Archives

<span class="exam-tag">Lesson 14 · RH124</span>

!!! abstract "الدرس ده في 30 ثانية"
    - الـ disk بيظهر كملف في `/dev` (زي `/dev/vda` أو `/dev/nvme0n1`).
    - علشان تستخدمه لازم **mount**: تركّبه على فولدر في الشجرة.
    - `lsblk` و `df -h` و `du -sh` — الثلاثي بتاع "الـ disk اتملى".
    - `find` بيدوّر دلوقتي بأي شرط، و `locate` أسرع بس من database قديمة.
    - `tar` بيجمع ويضغط، و `rsync` / `scp` / `sftp` بينقلوا بأمان.

## 1. من الـ disk لحد الملف

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 230" role="img" aria-label="From disk to partition to file system to mount point">
  <defs><marker id="l14a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep"><rect class="vz-box vz-hw" x="15" y="70" width="140" height="80" rx="12"/><text class="vz-label" x="85" y="102" text-anchor="middle">Disk</text><text class="vz-sub vz-mono" x="85" y="126" text-anchor="middle">/dev/vdb</text></g>
  <g data-step="2" class="keep"><path class="vz-arrow" d="M155,110 L191,110" marker-end="url(#l14a)"/><rect class="vz-box vz-hw" x="195" y="70" width="140" height="80" rx="12"/><text class="vz-label" x="265" y="102" text-anchor="middle">Partition</text><text class="vz-sub vz-mono" x="265" y="126" text-anchor="middle">/dev/vdb1</text></g>
  <g data-step="3" class="keep"><path class="vz-arrow" d="M335,110 L371,110" marker-end="url(#l14a)"/><rect class="vz-box vz-shell" x="375" y="70" width="140" height="80" rx="12"/><text class="vz-label" x="445" y="102" text-anchor="middle">File system</text><text class="vz-sub vz-mono" x="445" y="126" text-anchor="middle">XFS</text></g>
  <g data-step="4" class="keep"><path class="vz-arrow-accent vz-dash" d="M515,110 L551,110" marker-end="url(#l14a)"/><rect class="vz-box vz-app" x="555" y="70" width="150" height="80" rx="12"/><text class="vz-label" x="630" y="102" text-anchor="middle">Mount point</text><text class="vz-sub vz-mono" x="630" y="126" text-anchor="middle">/data</text><text class="vz-sub vz-mono" x="360" y="190" text-anchor="middle" style="font-size:16px">mount /dev/vdb1 /data</text></g>
</svg>
<ol class="mld-captions">
<li>الـ <b>disk</b> نفسه بيظهر كـ block device: <code>/dev/vdb</code> (VM)، <code>/dev/sdb</code> (SATA/USB)، <code>/dev/nvme0n1</code> (NVMe).</li>
<li>بيتقسم <b>partitions</b>: <code>vdb1</code>، <code>vdb2</code>… (وفي NVMe: <code>nvme0n1p1</code>).</li>
<li>على الـ partition بيتعمل <b>file system</b> — في RHEL الـ default هو <b>XFS</b>. ده اللي بينظم الملفات.</li>
<li>وآخر خطوة: <b>mount</b> على فولدر. من اللحظة دي أي حاجة تتكتب في <code>/data</code> بتروح على الـ disk ده.</li>
</ol>
</div>

عمل الـ partitions والـ LVM والـ `/etc/fstab` في [Linux II](../linux2/08-basic-storage.md). هنا بنتعلم نشوف ونركّب ونفك.

<div class="mld-term" data-title="disks and space" data-prompt="[root@servera ~]#">
<pre class="cmd">lsblk -f</pre>
<pre class="out">NAME        FSTYPE      LABEL UUID                                 FSAVAIL FSUSE% MOUNTPOINTS
vda
├─vda1      xfs               5e75a2b9-1367-4cc8-bb38-4d6abc3964b8   650.1M    32% /boot
└─vda2      LVM2_member       GQn1cx-…
  └─rhel-root xfs             89bd4e2a-7c1d-4a55-a3f3-0f6a1f8f1c22      6.1G    38% /
vdb
└─vdb1      xfs         data  a0c1e2f3-5b6d-4e7f-8a90-b1c2d3e4f506</pre>
<pre class="cmd">mkdir /data &amp;&amp; mount UUID="a0c1e2f3-5b6d-4e7f-8a90-b1c2d3e4f506" /data</pre>
<pre class="note">UUID is safer than /dev/vdb1: device names can change after a reboot</pre>
<pre class="cmd">df -h /data</pre>
<pre class="out">Filesystem      Size  Used Avail Use% Mounted on
/dev/vdb1       5.0G   68M  5.0G   2% /data</pre>
<pre class="cmd">umount /data</pre>
<pre class="out">umount: /data: target is busy.</pre>
<pre class="cmd">lsof +D /data</pre>
<pre class="out">COMMAND  PID USER  FD  TYPE DEVICE SIZE/OFF NODE NAME
bash    2310 root cwd   DIR 252,17        6  128 /data</pre>
<pre class="note">someone is inside /data (cd out, or stop that process), then umount again</pre>
</div>

!!! warning "الـ mount ده مؤقت"
    `mount` بيروح مع الـ reboot. علشان يفضل لازم سطر في `/etc/fstab`.

## 2. "No space left on device"

1. أنهي file system مليان؟ ← `df -h`
2. مين الكبير؟ ← `sudo du -xh --max-depth=1 / | sort -h | tail`
3. انزل جوه الكبير وكرر.
4. `df` بيقول مليان و `du` مش لاقي؟ فيه ملف **اتمسح بس process لسه فاتحاه**: `sudo lsof +L1` وبعدين restart للـ service.
5. المساحة فاضية ولسه الـ error؟ خلصت الـ **inodes** (ملايين ملفات صغيرة): `df -i`.

<div class="mld-quiz" data-answer="0">
<p class="q">مسحت log حجمه 40GB، و <code>df -h</code> لسه بيقول 100%. ليه؟</p>
<button>الـ service لسه فاتحة الملف، والمساحة هترجع لما تقفله</button>
<button>لازم reboot دايماً بعد rm</button>
<button>الملف راح للـ trash</button>
<p class="why">الداتا بتفضل طول ما فيه process ماسكاها. <code>lsof +L1</code> بيقولك مين. ولوج شغال فضّيه بـ <code>truncate -s 0 file</code> بدل <code>rm</code>.</p>
</div>

## 3. دوّر على ملفات

| Command | بيجيب إيه |
|---|---|
| `find /etc -name '*.conf'` | بالاسم (`-iname` من غير فرق capital) |
| `find / -user ali` / `-group devs` | بتاعة مين |
| `find / -size +100M` | أكبر من 100 MB (`-10k` أصغر) |
| `find /var -mtime -1` / `-mmin -60` | اتعدلت آخر يوم / آخر ساعة |
| `find / -perm -4000 -type f` | ملفات setuid (**مراجعة أمان**) |
| `find / -nouser` | مالهاش صاحب |
| `find /tmp -type d` | فولدرات بس (`f` ملفات، `l` symlinks) |
| `… -exec cp {} /backup \;` | نفّذ أمر على كل نتيجة |
| `locate sshd_config` | سريع جداً، بس من database (`sudo updatedb`) |

حط الـ pattern بين `' '` دايماً، وإلا الـ shell هيفكه قبل ما `find` يشوفه. وزوّد `2> /dev/null` علشان الـ Permission denied.

## 4. Archives: `tar`

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 200" role="img" aria-label="tar collects files and gzip compresses">
  <defs><marker id="l14b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vz-head"/></marker></defs>
  <g data-step="1" class="keep"><rect class="vz-box" x="20" y="30" width="110" height="34" rx="8"/><text class="vz-sub vz-mono" x="75" y="52" text-anchor="middle">hosts</text><rect class="vz-box" x="20" y="76" width="110" height="34" rx="8"/><text class="vz-sub vz-mono" x="75" y="98" text-anchor="middle">passwd</text><rect class="vz-box" x="20" y="122" width="110" height="34" rx="8"/><text class="vz-sub vz-mono" x="75" y="144" text-anchor="middle">ssh/</text></g>
  <g data-step="2" class="keep"><path class="vz-arrow vz-dash" d="M130,93 L226,93" marker-end="url(#l14b)"/><text class="vz-label vz-mono" x="178" y="82" text-anchor="middle">c</text><rect class="vz-box vz-shell" x="230" y="43" width="180" height="100" rx="12"/><text class="vz-label vz-mono" x="320" y="88" text-anchor="middle">etc.tar</text><text class="vz-sub" x="320" y="112" text-anchor="middle">one file, same size</text></g>
  <g data-step="3" class="keep"><path class="vz-arrow vz-dash" d="M410,93 L516,93" marker-end="url(#l14b)"/><text class="vz-label vz-mono" x="462" y="82" text-anchor="middle">z</text><rect class="vz-box vz-app" x="520" y="66" width="130" height="54" rx="12"/><text class="vz-label vz-mono" x="585" y="90" text-anchor="middle">etc.tar.gz</text><text class="vz-sub" x="585" y="109" text-anchor="middle">compressed</text></g>
</svg>
<ol class="mld-captions">
<li>عندك ملفات وفولدرات كتير عايز تنقلها أو تعمل منها backup.</li>
<li><code>tar c</code> بيجمعهم في <b>ملف واحد</b>، ومحتفظ بالـ permissions والـ owners. لسه من غير ضغط.</li>
<li>زوّد <code>z</code> (gzip) أو <code>j</code> (bzip2) أو <code>J</code> (xz) علشان يتضغط.</li>
</ol>
</div>

```bash
tar -czvf etc.tar.gz /etc            # c create, z gzip, v verbose, f file name
tar -tf etc.tar.gz | head            # t list — always look before you extract
tar -xzvf etc.tar.gz -C /tmp/restore # x extract, -C into another directory
```

| Option | Format | |
|---|---|---|
| `-z` | `.tar.gz` | الأسرع والأشهر |
| `-j` | `.tar.bz2` | أصغر وأبطأ |
| `-J` | `.tar.xz` | أصغر غالباً والأبطأ |
| `-a` | حسب الامتداد | `tar -caf x.tar.xz dir` |

حفظ كامل للـ permissions والـ SELinux: فك كـ root وزوّد `--selinux --acls --xattrs` وقت العمل والفك.

## 5. نقل الملفات بين السيرفرات

كلهم فوق SSH، يعني encrypted وبنفس الـ keys:

| | إمتى |
|---|---|
| `scp file ali@servera:/tmp/` | نسخة سريعة |
| `sftp ali@servera` | تفاعلي (`put`، `get`، `ls`) |
| `rsync -av dir/ ali@servera:/backup/dir/` | **بينقل الفرق بس** — الأحسن للـ backup والحاجات الكبيرة |

!!! danger "الـ `/` في آخر المصدر بتفرق مع rsync"
    `rsync -av dir/ dest` = **محتوى** dir. من غير الـ `/` = فولدر `dir` نفسه جوه dest. و `--delete` بيمسح من الـ destination أي حاجة مش في المصدر. جرّب بـ `-n` (dry run) الأول.

## Exercises

**Hands-on (بشكل الـ RHCSA):**

1. لاقي كل الملفات اللي بتاعة user اسمه `ali` وانسخها في `/root/ali-files` بنفس الـ permissions.
2. اعمل `/root/etc.tar.bz2` من `/etc`.
3. اكتب أسماء الملفات في `/usr` اللي بين 1 و 2 MB في `/root/sizes.txt`.
4. زامن `/etc` من servera على جهازك في `~/etc-backup`.

??? success "Solution"

    ```bash
    sudo mkdir -p /root/ali-files
    sudo find / -user ali -type f -exec cp -a {} /root/ali-files \; 2> /dev/null

    sudo tar -cjf /root/etc.tar.bz2 /etc
    sudo tar -tf /root/etc.tar.bz2 | head -n 3

    sudo sh -c 'find /usr -type f -size +1024k -size -2048k > /root/sizes.txt'

    mkdir -p ~/etc-backup
    rsync -av root@servera:/etc/ ~/etc-backup/     # root login or a sudo-capable method is needed to read everything
    ```

## Quick recap

- [x] disk ← partition ← file system ← mount point.
- [x] `lsblk -f`، `mount`، `umount` (busy؟ `lsof`).
- [x] `df -h` ← `du` ← `lsof +L1` ← `df -i`.
- [x] `find` بـ `-name -user -size -mtime -perm -exec`.
- [x] `tar -czf` / `-tf` / `-xzf -C`.
- [x] `rsync -av` وخد بالك من الـ `/`.

## Resources

- `man 8 mount` · `man 1 find` · `man 1 tar` · `man 1 rsync`
- [GNU tar manual](https://www.gnu.org/software/tar/manual/) · [rsync](https://rsync.samba.org/documentation.html)

Previous: [13 · Software](13-software.md) · Next: [15 · Support tools & review](15-review.md)

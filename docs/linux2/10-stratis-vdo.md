---
tags:
  - Linux
  - RHCSA
  - RH134
---

# Stratis & VDO

<span class="exam-tag">Playlist: Chapter 8</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Stratis**: LVM + XFS + snapshots بأوامر قليلة. الـ file systems بتكبر لوحدها.
    - **VDO**: بيشيل المكرر ويضغط. 10 نسخ VM ممكن تاخد مكان واحدة.
    - أمر `vdo create` اللي في الفيديو **اتشال**. دلوقتي: `lvcreate --type vdo`.
    - الاتنين مش مذكورين في أهداف RHCSA على RHEL 10. افهم الفكرة، ومتقعدش تحفظ.

## 1. Stratis

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 270" role="img" aria-label="A Stratis pool with thin file systems">
<marker id="m101" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="40" y="190" width="160" height="50" rx="3"/><text class="vz-label" x="120" y="220" text-anchor="middle">/dev/vdb</text></g>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="220" y="190" width="160" height="50" rx="3"/><text class="vz-label" x="300" y="220" text-anchor="middle">/dev/vdc</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="40" y="110" width="340" height="50" rx="3"/><text class="vz-label" x="210" y="131.5" text-anchor="middle">pool1</text><text class="vz-sub" x="210" y="149.5" text-anchor="middle">10 GiB real</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="120,190 120,163" marker-end="url(#m101)"/></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="300,190 300,163" marker-end="url(#m101)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="40" y="30" width="100" height="50" rx="3"/><text class="vz-label" x="90" y="51.5" text-anchor="middle">fs1</text><text class="vz-sub" x="90" y="69.5" text-anchor="middle">1 TiB</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="160" y="30" width="100" height="50" rx="3"/><text class="vz-label" x="210" y="51.5" text-anchor="middle">fs2</text><text class="vz-sub" x="210" y="69.5" text-anchor="middle">1 TiB</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="550" y="60" text-anchor="middle">each one believes it has 1 TiB</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="280" y="30" width="100" height="50" rx="3"/><text class="vz-label" x="330" y="60" text-anchor="middle">snap1</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="550" y="60" text-anchor="middle">snapshot: instant, shares the data</text></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="550" y="135" text-anchor="middle">watch the pool, not df</text></g>
</svg>
<ol class="mld-captions">
<li>disks كاملة.</li>
<li><b>Pool</b> منهم.</li>
<li>file systems <b>thin</b>: بتاخد من الـ pool على قد اللي بتكتبه.</li>
<li>snapshot في ثانية.</li>
<li>الـ <code>df</code> هيقولك 1 TiB. الحقيقة في <code>stratis pool list</code>. خلص الـ pool = كله وقف.</li>
</ol>
</div>

<div class="mld-term" data-title="stratis" data-prompt="[root@servera ~]#">
<pre class="cmd">dnf install -y stratisd stratis-cli</pre>
<pre class="cmd">systemctl enable --now stratisd</pre>
<pre class="cmd">stratis pool create pool1 /dev/vdb</pre>
<pre class="cmd">stratis filesystem create pool1 fs1</pre>
<pre class="cmd">mkdir /stratis</pre>
<pre class="cmd">lsblk --output UUID /dev/stratis/pool1/fs1</pre>
<pre class="out">UUID
3f1d6a0e-52c4-4b8e-9d7a-0c1b2e3f4a5b</pre>
<pre class="cmd">echo 'UUID=3f1d6a0e-... /stratis xfs defaults,x-systemd.requires=stratisd.service 0 0' &gt;&gt; /etc/fstab</pre>
<pre class="cmd">systemctl daemon-reload &amp;&amp; mount /stratis</pre>
<pre class="cmd">stratis pool add-data pool1 /dev/vdc</pre>
<pre class="cmd">stratis filesystem snapshot pool1 fs1 snap1</pre>
</div>

!!! danger "`x-systemd.requires=stratisd.service`"
    من غيرها النظام هيحاول يعمل mount قبل ما Stratis يقوم، والـ boot يقف في emergency mode. دي النقطة الوحيدة اللي لازم تفتكرها من الدرس.

<div class="mld-quiz" data-answer="1">
<p class="q">عملت file system على Stratis وعايز تعمله <code>mkfs.xfs</code>. صح؟</p>
<button>أيوه</button>
<button>لأ، Stratis عمله XFS بنفسه</button>
<button>لازم ext4</button>
<p class="why">كل اللي عليك <code>mount</code>. وماتلمسش الـ XFS بإيدك (<code>xfs_growfs</code>).</p>
</div>

## 2. VDO

3 حاجات على كل block: أصفار؟ شيلها · موجود قبل كده؟ شاور عليه · اضغط الباقي.

<div class="mld-stepper" data-interval="3000">
<svg viewBox="0 0 720 230" role="img" aria-label="VDO removes zeros and duplicates, then compresses">
<marker id="m102" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-only="1"><rect class="vz-box vz-hw" x="60" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="82" y="82" text-anchor="middle">A</text><rect class="vz-box vz-hw" x="107" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="129" y="82" text-anchor="middle">B</text><rect class="vz-box vz-hw" x="154" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="176" y="82" text-anchor="middle">0</text><rect class="vz-box vz-hw" x="201" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="223" y="82" text-anchor="middle">A</text><rect class="vz-box vz-hw" x="248" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="270" y="82" text-anchor="middle">C</text><rect class="vz-box vz-hw" x="295" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="317" y="82" text-anchor="middle">A</text><rect class="vz-box vz-hw" x="342" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="364" y="82" text-anchor="middle">B</text><rect class="vz-box vz-hw" x="389" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="411" y="82" text-anchor="middle">0</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="220" y="130" text-anchor="middle">8 blocks written</text></g>
<g data-only="2"><rect class="vz-box vz-hw" x="60" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="82" y="82" text-anchor="middle">A</text><rect class="vz-box vz-hw" x="107" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="129" y="82" text-anchor="middle">B</text><rect class="vz-box vz-hw" x="201" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="223" y="82" text-anchor="middle">A</text><rect class="vz-box vz-hw" x="248" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="270" y="82" text-anchor="middle">C</text><rect class="vz-box vz-hw" x="295" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="317" y="82" text-anchor="middle">A</text><rect class="vz-box vz-hw" x="342" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="364" y="82" text-anchor="middle">B</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="220" y="130" text-anchor="middle">zero blocks: gone</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="60" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="82" y="82" text-anchor="middle">A</text><rect class="vz-box vz-app" x="107" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="129" y="82" text-anchor="middle">B</text><rect class="vz-box vz-app" x="248" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="270" y="82" text-anchor="middle">C</text></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="220" y="130" text-anchor="middle">duplicates: only pointers</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="60" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="82" y="82" text-anchor="middle">A</text><rect class="vz-box vz-app" x="107" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="129" y="82" text-anchor="middle">B</text><rect class="vz-box vz-app" x="248" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="270" y="82" text-anchor="middle">C</text></g>
<g data-only="4"><polyline class="vz-arrow" points="460,78 540,78" marker-end="url(#m102)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-kernel" x="550" y="60" width="44" height="34" rx="3"/><text class="vz-label vz-mono" style="font-size:14px" x="572" y="82" text-anchor="middle">ABC</text></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="130" text-anchor="middle">compressed: 8 blocks fit in about 2</text></g>
</svg>
<ol class="mld-captions">
<li>8 blocks اتكتبوا.</li>
<li>الأصفار مابتتخزنش.</li>
<li>المكرر: نسخة واحدة والباقي مؤشرات.</li>
<li>والفاضل يتضغط.</li>
</ol>
</div>

كويس لـ: صور VMs، containers، backups. ومالوش لازمة مع: فيديو، صور، ملفات مضغوطة أو متشفرة.

في الفيديو (RHEL 8) فيه أمر `vdo`. من RHEL 9 بقى جزء من LVM:

```bash
dnf install -y lvm2 vdo                    # RHEL 9 also needs kmod-kvdo
lvcreate --type vdo --name vdo1 --size 20G --virtualsize 60G vg01
mkfs.xfs -K /dev/vg01/vdo1                 # -K: do not discard, much faster
vdostats --human-readable
```

`--size` الحقيقي على الـ disk، و `--virtualsize` اللي النظام شايفه. ومحتاج RAM (حوالي 300 MB على الأقل) ومساحة 5 GB وطالع.

<div class="mld-quiz" data-answer="1">
<p class="q">VDO: حقيقي 20 GB، ظاهري 60 GB، و <code>df</code> بيقول فاضي 35 GB. مطمن؟</p>
<button>أيوه</button>
<button>لأ، الـ 20 الحقيقيين ممكن يكونوا خلصوا</button>
<p class="why">لو الداتا مش بتتضغط، الـ 20 هتخلص قبل الـ 60. راقب <code>vdostats</code>.</p>
</div>

## 3. تختار إيه؟

| عايز | خد |
|---|---|
| تحكم، والامتحان | **LVM + XFS** |
| سهولة و snapshots | Stratis |
| توفير مساحة | LVM-VDO |

## Exercises

??? question "1. الـ pool خلص و fs1 وقف. تعمل إيه؟"
    `stratis pool add-data pool1 /dev/vdd`، أو امسح snapshots قديمة.

??? question "2. رجّع ملف اتمسح من snapshot."
    ```bash
    mkdir /mnt/snap
    mount /dev/stratis/pool1/snap1 /mnt/snap
    cp -a /mnt/snap/file /stratis/
    umount /mnt/snap
    ```

## Quick recap

- [x] Stratis: pool ← filesystem، و `x-systemd.requires`.
- [x] VDO: أصفار ← مكرر ← ضغط.
- [x] `lvcreate --type vdo`.
- [x] راقب الحقيقي مش الظاهري.

## Resources

- `man stratis` · `man lvmvdo` · [Stratis](https://stratis-storage.github.io/) · [Red Hat: LVM-VDO](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/deduplicating_and_compressing_logical_volumes_on_rhel/)

Previous: [09 · LVM](09-lvm.md) · Next: [11 · NFS & autofs](11-nfs-autofs.md)

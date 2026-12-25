---
tags:
  - Azure
  - AZ-900
  - Cloud
---

# Storage

<span class="exam-tag">AZ-900 · Architecture & services</span>

!!! abstract "الدرس ده في 30 ثانية"
    - **Blob** = ملفات · **Files** = فولدر مشترك · **Queue** = رسايل · **Table** = NoSQL بسيط · **Disks** للـ VMs.
    - Tiers: **Hot** ← **Cool** (30 يوم) ← **Cold** (90) ← **Archive** (180، و**offline**).
    - Redundancy: **LRS** (مبنى) ← **ZRS** (3 zones) ← **GRS / GZRS** (region تانية). و **RA-** يعني تقدر تقرا منها.
    - داتا ضخمة ونت بطيء؟ **Data Box**.

## 1. Storage account

اسم فريد في **العالم كله**: 3–24 حرف صغير أو رقم. كله **متشفّر افتراضياً**.

| Service | لإيه | Endpoint |
|---|---|---|
| **Blob** | صور، backups، logs، data lake | `<account>.blob.core.windows.net` |
| **Files** | SMB (port **445**) أو NFS، بدل file server | `<account>.file.core.windows.net` |
| **Queue** | رسايل لحد **64 KB** | `<account>.queue.core.windows.net` |
| **Table** | key/attribute من غير schema | `<account>.table.core.windows.net` |
| **Data Lake** | Blob بفولدرات حقيقية للـ analytics | `<account>.dfs.core.windows.net` |

الـ queue **مابتضمنش الترتيب**. محتاج FIFO؟ **Service Bus**.

| Type | Services | Redundancy | Use |
|---|---|---|---|
| **Standard general-purpose v2** | Blob (incl. Data Lake), Files, Queues, Tables | LRS, GRS, RA-GRS, ZRS, GZRS, RA-GZRS | Most scenarios (recommended default) |
| **Premium block blobs** | Block & append blobs | LRS, ZRS | High transaction rates, low latency |
| **Premium file shares** | Azure Files | LRS, ZRS | Enterprise / high-performance file shares (SMB & NFS) |
| **Premium page blobs** | Page blobs | LRS, ZRS | Page blob scenarios |

### Managed Disks

| Disk type | Media | Use |
|---|---|---|
| **Ultra Disk** | SSD | Sub-ms latency, extreme IOPS (SAP HANA, top-tier DBs) |
| **Premium SSD v2** | SSD | Performance tuned independently of size |
| **Premium SSD** | SSD | Production, performance-sensitive workloads |
| **Standard SSD** | SSD | Web servers, light enterprise apps, dev/test |
| **Standard HDD** | HDD | Backups, non-critical, infrequent access |

الـ VM عليها OS disk، و data disks اختياري، وغالباً **temporary disk** (بيتمسح!). الـ unmanaged disks اتقفلت **30 سبتمبر 2025**.

## 2. Access tiers

زي هدومك: **Hot** في الدولاب، **Cool** فوق الدولاب، **Cold** في البدروم، و **Archive** عند خالتك في بلد تانية.

<div class="mld-stepper" data-interval="3200">
<svg viewBox="0 0 720 240" role="img" aria-label="Blob tiers and lifecycle rules">
<marker id="m051" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-kernel" x="15" y="60" width="150" height="90" rx="3"/><text class="vz-label" x="90" y="93" text-anchor="middle">Hot</text><text class="vz-sub" x="90" y="111" text-anchor="middle">storage: highest</text><text class="vz-sub" x="90" y="129" text-anchor="middle">access: cheapest</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-shell" x="195" y="60" width="150" height="90" rx="3"/><text class="vz-label" x="270" y="101.5" text-anchor="middle">Cool</text><text class="vz-sub" x="270" y="119.5" text-anchor="middle">min 30 days</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="165,105 192,105" marker-end="url(#m051)"/></g>
<g data-step="3" class="keep"><rect class="vz-box vz-app" x="375" y="60" width="150" height="90" rx="3"/><text class="vz-label" x="450" y="101.5" text-anchor="middle">Cold</text><text class="vz-sub" x="450" y="119.5" text-anchor="middle">min 90 days</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="345,105 372,105" marker-end="url(#m051)"/></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="555" y="60" width="150" height="90" rx="3"/><text class="vz-label" x="630" y="93" text-anchor="middle">Archive</text><text class="vz-sub" x="630" y="111" text-anchor="middle">min 180 days</text><text class="vz-sub" x="630" y="129" text-anchor="middle">OFFLINE</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="525,105 552,105" marker-end="url(#m051)"/></g>
<g data-only="5"><polyline class="vz-arrow-accent vz-dash" points="630,150 630,195 90,195 90,153" marker-end="url(#m051)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="220" text-anchor="middle">rehydrate: up to 15 hours</text></g>
</svg>
<ol class="mld-captions">
<li>بتقراها كل يوم؟ <b>Hot</b>.</li>
<li>مرة في الشهر؟ <b>Cool</b>.</li>
<li>مرة كل كام شهر بس عايزها فوراً؟ <b>Cold</b>.</li>
<li>للقانون بس؟ <b>Archive</b>: أرخص تخزين، والداتا <b>مش متاحة</b>.</li>
<li>عايز تقرا من الـ archive؟ لازم <b>rehydrate</b> الأول.</li>
</ol>
</div>

- كل ما تنزل: التخزين أرخص و**القراية أغلى**.
- مسحت قبل المدة؟ **early deletion charge**.
- **Lifecycle policy** بتنقلهم لوحدها.

<div class="mld-quiz" data-answer="2">
<p class="q">فواتير قديمة، القانون يلزمك تحتفظ بيها 7 سنين، ومحدش بيفتحها. الأرخص؟</p>
<button>Cool</button>
<button>Cold</button>
<button>Archive</button>
<p class="why">المهم إنك تستحمل ساعات لو احتاجتها.</p>
</div>

## 3. Redundancy

<div class="mld-stepper" data-interval="3600">
<svg viewBox="0 0 720 300" role="img" aria-label="LRS, ZRS, GRS, GZRS">
<marker id="m052" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g><rect x="15" y="20" width="430" height="250" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="25" y="38">primary region</text></g>
<g><rect x="500" y="20" width="200" height="250" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="510" y="38">secondary region</text></g>
<g><rect x="30" y="50" width="125" height="200" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="40" y="68">zone 1</text></g>
<g><rect x="165" y="50" width="125" height="200" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="175" y="68">zone 2</text></g>
<g><rect x="300" y="50" width="125" height="200" rx="3" fill="none" class="vz-arrow" stroke-dasharray="5 5"/><text class="vz-sub" x="310" y="68">zone 3</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="45" y="80" width="95" height="40" rx="3"/><text class="vz-label" x="92.5" y="105" text-anchor="middle">copy 1</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="45" y="130" width="95" height="40" rx="3"/><text class="vz-label" x="92.5" y="155" text-anchor="middle">copy 2</text></g>
<g data-only="1"><rect class="vz-box vz-app" x="45" y="180" width="95" height="40" rx="3"/><text class="vz-label" x="92.5" y="205" text-anchor="middle">copy 3</text></g>
<g data-only="1"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="292" text-anchor="middle">LRS: a disk or rack can fail</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="45" y="120" width="95" height="40" rx="3"/><text class="vz-label" x="92.5" y="145" text-anchor="middle">copy 1</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="180" y="120" width="95" height="40" rx="3"/><text class="vz-label" x="227.5" y="145" text-anchor="middle">copy 2</text></g>
<g data-only="2"><rect class="vz-box vz-app" x="315" y="120" width="95" height="40" rx="3"/><text class="vz-label" x="362.5" y="145" text-anchor="middle">copy 3</text></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="292" text-anchor="middle">ZRS: a whole datacenter can fail</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="45" y="80" width="95" height="40" rx="3"/><text class="vz-label" x="92.5" y="105" text-anchor="middle">copy 1</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="45" y="130" width="95" height="40" rx="3"/><text class="vz-label" x="92.5" y="155" text-anchor="middle">copy 2</text></g>
<g data-only="3"><rect class="vz-box vz-app" x="45" y="180" width="95" height="40" rx="3"/><text class="vz-label" x="92.5" y="205" text-anchor="middle">copy 3</text></g>
<g data-only="3"><rect class="vz-box vz-shell" x="550" y="80" width="100" height="40" rx="3"/><text class="vz-label" x="600" y="105" text-anchor="middle">copy 4</text></g>
<g data-only="3"><rect class="vz-box vz-shell" x="550" y="130" width="100" height="40" rx="3"/><text class="vz-label" x="600" y="155" text-anchor="middle">copy 5</text></g>
<g data-only="3"><rect class="vz-box vz-shell" x="550" y="180" width="100" height="40" rx="3"/><text class="vz-label" x="600" y="205" text-anchor="middle">copy 6</text></g>
<g data-only="3"><polyline class="vz-arrow-accent vz-dash" points="445,150 547,150" marker-end="url(#m052)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="292" text-anchor="middle">GRS: a whole region can fail</text></g>
<g data-only="4"><rect class="vz-box vz-app" x="45" y="120" width="95" height="40" rx="3"/><text class="vz-label" x="92.5" y="145" text-anchor="middle">copy 1</text></g>
<g data-only="4"><rect class="vz-box vz-app" x="180" y="120" width="95" height="40" rx="3"/><text class="vz-label" x="227.5" y="145" text-anchor="middle">copy 2</text></g>
<g data-only="4"><rect class="vz-box vz-app" x="315" y="120" width="95" height="40" rx="3"/><text class="vz-label" x="362.5" y="145" text-anchor="middle">copy 3</text></g>
<g data-only="4"><rect class="vz-box vz-shell" x="550" y="80" width="100" height="40" rx="3"/><text class="vz-label" x="600" y="105" text-anchor="middle">copy 4</text></g>
<g data-only="4"><rect class="vz-box vz-shell" x="550" y="130" width="100" height="40" rx="3"/><text class="vz-label" x="600" y="155" text-anchor="middle">copy 5</text></g>
<g data-only="4"><rect class="vz-box vz-shell" x="550" y="180" width="100" height="40" rx="3"/><text class="vz-label" x="600" y="205" text-anchor="middle">copy 6</text></g>
<g data-only="4"><polyline class="vz-arrow-accent vz-dash" points="445,150 547,150" marker-end="url(#m052)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="292" text-anchor="middle">GZRS: a zone or a region can fail</text></g>
</svg>
<ol class="mld-captions">
<li><b>LRS</b>: 3 نسخ في مبنى واحد. الأرخص.</li>
<li><b>ZRS</b>: نسخة في كل zone.</li>
<li><b>GRS</b>: LRS هنا + LRS في الـ region التانية = 6.</li>
<li><b>GZRS</b>: ZRS هنا + LRS هناك.</li>
</ol>
</div>

| | نسخ | بيحمي من | Durability / سنة |
|---|---|---|---|
| **LRS** | 3 | disk / rack | 11 تسعات |
| **ZRS** | 3 | datacenter | 12 |
| **GRS** | 6 | region | 16 |
| **GZRS** | 6 | zone و region | 16 |
| **RA-GRS / RA-GZRS** | 6 | نفسهم + **تقرا من التانية في أي وقت** | 16 |

- النسخ للـ region التانية **asynchronous** (عادة أقل من 15 دقيقة فرق).
- من غير **RA-** ماتقدرش تقرا من التانية إلا بعد failover.
- Archive مابيشتغلش مع ZRS / GZRS.

<div class="mld-quiz" data-answer="1">
<p class="q">لازم تستحمل وقوع region، والتقارير تتقري من الـ region التانية كل يوم. تختار؟</p>
<button>GRS</button>
<button>RA-GRS</button>
<button>ZRS</button>
<p class="why">الـ GRS بيحفظ نسخة بس مش متاحة للقراية قبل الـ failover.</p>
</div>

## 4. تنقل الداتا

| | لإيه |
|---|---|
| **AzCopy** | command line، نسخ و sync في **اتجاه واحد** |
| **Storage Explorer** | GUI مجاني |
| **Azure File Sync** | file server عندك متزامن مع Azure Files، و cloud tiering |
| **Azure Migrate** | تكتشف وتقيّم وتنقل servers و databases |
| **Data Box** | صندوق حقيقي بييجي بالشحن، تملاه وترجّعه |

```bash
azcopy login
azcopy copy './data' 'https://mystorage.blob.core.windows.net/backups' --recursive
azcopy sync './site' 'https://mystorage.blob.core.windows.net/$web' --delete-destination=true
```

الحساب: 80 TB على خط 100 Mbps = حوالي **74 يوم**. Data Box أسرع بكتير.

## Exercises

??? question "1. backups بتتقري لو فيه مشكلة بس، وبتتمسح بعد 60 يوم. أنهي tier؟"
    **Cool** (الحد الأدنى 30). الـ Cold حده 90، فهتدفع غرامة مسح بدري.

??? question "2. 50 موظف بيستخدموا drive اسمه Z: من سيرفر قديم. عايز تشيل السيرفر."
    **Azure Files** (SMB) بنفس الـ drive letter. ومكاتب كتير؟ زوّد File Sync.

## Quick recap

- [x] Blob · Files · Queue (64 KB، من غير FIFO) · Table · Disks.
- [x] Hot · Cool 30 · Cold 90 · Archive 180 offline.
- [x] LRS · ZRS · GRS · GZRS · RA- للقراية.
- [x] AzCopy · Explorer · File Sync · Migrate · Data Box.

## Resources

- [Storage account overview](https://learn.microsoft.com/azure/storage/common/storage-account-overview) · [Redundancy](https://learn.microsoft.com/azure/storage/common/storage-redundancy) · [Access tiers](https://learn.microsoft.com/azure/storage/blobs/access-tiers-overview)

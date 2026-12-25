---
tags:
  - Azure
  - AZ-900
  - Cloud
---

# Databases

!!! abstract "الدرس ده في 30 ثانية"
    - app جديد و SQL؟ **Azure SQL Database**.
    - بتنقل SQL Server كامل؟ **Managed Instance**. محتاج الـ OS؟ **SQL على VM**.
    - NoSQL عالمي وسريع؟ **Cosmos DB**.
    - PostgreSQL أو MySQL؟ **Flexible Server** (الـ Single Server اتقفل).

مش objective لوحده في AZ-900، بس بييجي كأمثلة PaaS.

## 1. تختار إيه؟

<div class="mld-stepper" data-interval="3400">
<svg viewBox="0 0 720 290" role="img" aria-label="Choosing a database">
<marker id="m061" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="vz-head" d="M0 0L10 5L0 10z"/></marker>
<g data-step="1" class="keep"><rect class="vz-box vz-hw" x="20" y="20" width="210" height="50" rx="3"/><text class="vz-label" x="125" y="50" text-anchor="middle">Relational?</text></g>
<g data-step="2" class="keep"><rect class="vz-box vz-kernel" x="500" y="20" width="200" height="50" rx="3"/><text class="vz-label" x="600" y="41.5" text-anchor="middle">Cosmos DB</text><text class="vz-sub" x="600" y="59.5" text-anchor="middle">global NoSQL</text></g>
<g data-step="2" class="keep"><polyline class="vz-arrow" points="230,45 497,45" marker-end="url(#m061)"/></g>
<g data-only="2"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="36" text-anchor="middle">no</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-hw" x="20" y="95" width="210" height="50" rx="3"/><text class="vz-label" x="125" y="125" text-anchor="middle">PostgreSQL / MySQL?</text></g>
<g data-step="3" class="keep"><rect class="vz-box vz-shell" x="500" y="95" width="200" height="50" rx="3"/><text class="vz-label" x="600" y="125" text-anchor="middle">Flexible Server</text></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="125,70 125,92" marker-end="url(#m061)"/></g>
<g data-step="3" class="keep"><polyline class="vz-arrow" points="230,120 497,120" marker-end="url(#m061)"/></g>
<g data-only="3"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="111" text-anchor="middle">yes</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-hw" x="20" y="170" width="210" height="50" rx="3"/><text class="vz-label" x="125" y="200" text-anchor="middle">SQL Agent, cross-DB?</text></g>
<g data-step="4" class="keep"><rect class="vz-box vz-app" x="500" y="170" width="200" height="50" rx="3"/><text class="vz-label" x="600" y="200" text-anchor="middle">Managed Instance</text></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="125,145 125,167" marker-end="url(#m061)"/></g>
<g data-step="4" class="keep"><polyline class="vz-arrow" points="230,195 497,195" marker-end="url(#m061)"/></g>
<g data-only="4"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="186" text-anchor="middle">yes</text></g>
<g data-step="5" class="keep"><rect class="vz-box vz-app" x="500" y="235" width="200" height="45" rx="3"/><text class="vz-label" x="600" y="262.5" text-anchor="middle">Azure SQL Database</text></g>
<g data-step="5" class="keep"><polyline class="vz-arrow" points="125,220 125,257 497,257" marker-end="url(#m061)"/></g>
<g data-only="5"><text class="vz-label" style="fill:var(--vz-accent)" x="360" y="248" text-anchor="middle">no</text></g>
</svg>
<ol class="mld-captions">
<li>جداول وعلاقات؟</li>
<li>لأ، documents والعالم كله: <b>Cosmos DB</b>.</li>
<li>open source؟ <b>Flexible Server</b>.</li>
<li>بتنقل SQL Server بخصائص الـ instance؟ <b>Managed Instance</b>.</li>
<li>غير كده: <b>Azure SQL Database</b>.</li>
</ol>
</div>

## 2. عيلة Azure SQL

| | SQL Database | Managed Instance | SQL على VM |
|---|---|---|---|
| | PaaS | PaaS | IaaS |
| التوافق | الشائع | ~100% (SQL Agent, linked servers, CLR) | 100% |
| الـ patching والـ backup | عليهم | عليهم | **عليك** |
| لـ | app جديد | lift-and-shift | تحكم في الـ OS |

- vCore أو DTU، و **serverless** بيقف لوحده لما محدش يستخدمه. و **Hyperscale** للأحجام الضخمة.
- SLA لحد **99.99%**، و geo-replication و failover groups.
- الدخول: firewall rules بالـ IP، أو private endpoint، و Entra authentication.
- عندك رخص SQL؟ **Azure Hybrid Benefit**.

<div class="mld-quiz" data-answer="1">
<p class="q">عندك SQL Server قديم عليه 40 SQL Agent job و queries بين databases. عايز PaaS بأقل تعديل.</p>
<button>SQL Database</button>
<button>Managed Instance</button>
<button>SQL على VM</button>
<p class="why">SQL Database مفيهوش SQL Agent. والـ VM مش PaaS.</p>
</div>

## 3. Cosmos DB

- **global**: كتابة من أكتر من region، و latency أقل من 10 ms.
- APIs: NoSQL و MongoDB و Cassandra و Table و Gremlin (graph) و PostgreSQL.
- SLA لحد **99.999%** مع multi-region.
- بتدفع بـ **RU/s** أو autoscale أو serverless.

| Consistency | يعني |
|---|---|
| **Strong** | الكل شايف آخر قيمة. الأبطأ |
| **Bounded staleness** | متأخر بحد أقصى معروف |
| **Session** (الافتراضي) | إنت شايف كتابتك على طول |
| **Consistent prefix** | بالترتيب، بس ممكن متأخر |
| **Eventual** | هيوصل في الآخر. الأسرع |

## 4. PostgreSQL / MySQL و Redis

**Flexible Server**: backups و point-in-time restore، و standby في **zone تانية**، و read replicas، وتقدر **توقفه** وتوفّر. الـ **Single Server** اتقفل (MySQL سبتمبر 2024، و PostgreSQL مارس 2025).

**Azure Managed Redis / Cache for Redis**: cache و sessions في الـ memory.

<div class="mld-quiz" data-answer="1">
<p class="q">user بعت comment، وعايزه يشوفه فوراً، والباقي مش مهم لو اتأخر ثانية. الـ consistency؟</p>
<button>Strong</button>
<button>Session</button>
<button>Eventual</button>
<p class="why">read-your-own-writes، وأرخص وأسرع من Strong.</p>
</div>

## Quick recap

- [x] SQL Database · Managed Instance · SQL على VM.
- [x] Cosmos DB: global، 5 consistency levels.
- [x] PostgreSQL / MySQL = Flexible Server.

## Resources

- [Azure SQL options](https://learn.microsoft.com/azure/azure-sql/azure-sql-iaas-vs-paas-what-is-overview) · [Cosmos DB](https://learn.microsoft.com/azure/cosmos-db/introduction)

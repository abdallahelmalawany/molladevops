---
tags:
  - Vector databases
  - GenAI
  - Kubernetes
---

# The Vector Database Landscape

فيه 3 عائلات — اعرف إنت في أنهي واحدة قبل ما تقارن أسماء:

```mermaid
flowchart TB
    A["Vector search options"] --> B["Purpose-built vector DBs<br/>Pinecone · Weaviate · Milvus · Qdrant · Chroma"]
    A --> C["Existing DB + vector support<br/>PostgreSQL + pgvector · OpenSearch / Elasticsearch<br/>MongoDB Atlas · Redis"]
    A --> D["Libraries (مش database)<br/>Faiss · hnswlib · LanceDB (embedded)"]
```

- **Library** (Faiss): index في الـ memory جوه الـ process بتاعك — مفيش persistence ولا replication ولا API. ممتازة للـ research والـ batch.
- **Vector DB**: library + storage + API + filtering + replication + backups + auth.
- **Existing DB + extension**: نفس الـ DB اللي عندك، داتا واحدة، transactions و joins — بس أقل features في الـ vector search على scale كبير.

## الأسماء المهمة

| DB | Type | License / hosting | تتميز في |
|---|---|---|---|
| **Pinecone** | Managed SaaS بس | Closed source، serverless | صفر ops، scale تلقائي، namespaces للـ multi-tenancy |
| **Weaviate** | Vector DB (Go) | Open source (BSD-3) + Weaviate Cloud | **Hybrid search** built-in، vectorizer modules (بيعمل الـ embedding بنفسه) |
| **Milvus** | Distributed vector DB | Open source (Apache 2.0) + Zilliz Cloud | **Scale ضخم** (بلايين)، أنواع index كتير (HNSW, IVF, DiskANN, GPU)، Kubernetes-native |
| **Qdrant** | Vector DB (Rust) | Open source (Apache 2.0) + Qdrant Cloud | **Filtering** قوي جوه الـ HNSW، quantization built-in، خفيف وسهل يتشغل |
| **Chroma** | Vector DB | Open source (Apache 2.0) + Chroma Cloud | أسهل حاجة للـ prototyping والـ local dev |
| **pgvector** | PostgreSQL extension | Open source؛ موجود على RDS / Aurora / Cloud SQL / Azure | لو عندك Postgres: SQL + joins + transactions مع الـ vectors |
| **OpenSearch / Elasticsearch** | Search engine + kNN | Open source / Elastic license | **BM25 + vector hybrid** ناضج؛ لو عندك ELK أصلاً |
| **MongoDB Atlas Vector Search** | Document DB + vectors | Managed | لو الداتا أصلاً في Mongo |
| **Redis** | In-memory + vector index | Open source / Redis Cloud | latency قليلة جداً، caching |

### Milvus من جوه (مثال على architecture موزعة)

Milvus مفصول طبقات علشان كل حتة تعمل scale لوحدها — نفس فكر الـ microservices:

| Layer | الدور |
|---|---|
| **Access layer** (proxy) | بيستقبل الـ requests ويوزعها |
| **Coordinator** | metadata، scheduling، مين بيعمل إيه |
| **Worker nodes** | query nodes (search)، data nodes (ingestion)، index building |
| **Storage** | **etcd** للـ metadata، **object storage** (S3 / MinIO) للـ segments والـ indexes، و log / WAL للـ writes |

لو بتشغّل MinIO و Kafka أصلاً، Milvus هيبان مألوف جداً.

## تختار إزاي؟

| لو… | ابدأ بـ |
|---|---|
| بتعمل prototype / notebook / local RAG | **Chroma** (أو Faiss لو مش محتاج DB) |
| عندك PostgreSQL والداتا لحد ملايين قليلة | **pgvector** — متضيفش system جديد |
| عايز open source self-hosted على Kubernetes، filtering كتير | **Qdrant** أو **Weaviate** |
| مئات الملايين / بلايين vectors، GPU، فريق infra قوي | **Milvus** (أو Zilliz Cloud) |
| مش عايز تشيل هم ops خالص | **Pinecone** (أو الـ cloud version لأي واحدة فوق) |
| الـ keyword search مهم بنفس قوة الـ semantic | **OpenSearch / Elasticsearch** أو **Weaviate** |

### الأسئلة اللي تسألها قبل ما تختار

| Criterion | السؤال |
|---|---|
| **Scale** | كام vector النهارده وبعد سنة؟ كام dimension؟ (حسبة الـ RAM من [صفحة الـ embeddings](02-embeddings.md#embedding-model)) |
| **QPS & latency** | كام query في الثانية؟ p99 المقبول؟ |
| **Filtering** | filters كتير ومعقدة؟ multi-tenancy؟ |
| **Hybrid** | محتاج BM25 + vector؟ |
| **Freshness** | الداتا الجديدة لازم تبقى searchable خلال ثواني؟ |
| **Ops** | managed ولا self-hosted؟ مين هيعمل backups / upgrades / on-call؟ |
| **Cost** | RAM (HNSW) هي أكبر بند — هل فيه quantization / disk-based index؟ |
| **Ecosystem** | clients، integration مع LangChain / LlamaIndex، auth، RBAC، encryption |

## Benchmarks — خد بالك

- **[ANN-Benchmarks](https://ann-benchmarks.com/)**: بيقارن **algorithms / libraries** (recall vs QPS) — محايد وأكاديمي، بس مش databases كاملة.
- **[VectorDBBench](https://github.com/zilliztech/VectorDBBench)**: بيقارن databases (QPS، p99، cost، filtered search، streaming inserts) — مفيد، بس **معمول من Zilliz (الشركة بتاعة Milvus)**.
- أي benchmark من vendor عن نفسه: خده بحذر. **أحسن benchmark = داتا بتاعتك + queries بتاعتك + الـ hardware بتاعك**، وقيس recall و p99 مع بعض (recall عالي بـ latency وحشة مش مفيد، والعكس).

## Hands-on: Qdrant

```bash
docker run -p 6333:6333 -v $(pwd)/qdrant_storage:/qdrant/storage qdrant/qdrant
# dashboard: http://localhost:6333/dashboard
```

```python
from qdrant_client import QdrantClient, models

client = QdrantClient(":memory:")            # local in-process mode; QdrantClient(url="http://localhost:6333") for the server
client.create_collection(
    "policies",
    vectors_config=models.VectorParams(size=3, distance=models.Distance.COSINE),
)
client.upsert("policies", points=[
    models.PointStruct(id=1, vector=[1.0, 0.0, 0.0], payload={"lang": "en", "text": "Cabin baggage: 7 kg"}),
    models.PointStruct(id=2, vector=[0.9, 0.1, 0.0], payload={"lang": "ar", "text": "وزن شنطة الكابينة 7 كيلو"}),
    models.PointStruct(id=3, vector=[0.0, 0.0, 1.0], payload={"lang": "en", "text": "Refunds in 14 days"}),
])

hits = client.query_points("policies", query=[1.0, 0.05, 0.0], limit=2).points
[h.id for h in hits]                         # -> [1, 2]

arabic_only = models.Filter(must=[models.FieldCondition(key="lang", match=models.MatchValue(value="ar"))])
hits = client.query_points("policies", query=[1.0, 0.05, 0.0], limit=2, query_filter=arabic_only).points
[h.payload["text"] for h in hits]            # -> ['وزن شنطة الكابينة 7 كيلو']
```

## Hands-on: pgvector

```bash
docker run -d --name pg -e POSTGRES_PASSWORD=pass -p 5432:5432 pgvector/pgvector:pg17
```

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE policies (
    id        bigserial PRIMARY KEY,
    lang      text,
    content   text,
    embedding vector(384)                -- dimension must match the model
);

-- HNSW index for cosine distance (defaults: m = 16, ef_construction = 64)
CREATE INDEX ON policies USING hnsw (embedding vector_cosine_ops);

-- top-5 most similar, with a normal SQL filter
SELECT id, content, embedding <=> '[0.12, -0.48, ...]' AS cosine_distance
FROM policies
WHERE lang = 'ar'
ORDER BY embedding <=> '[0.12, -0.48, ...]'
LIMIT 5;

SET hnsw.ef_search = 100;                -- recall vs speed knob (default 40)
```

| Operator | Distance |
|---|---|
| `<->` | Euclidean (L2) |
| `<=>` | Cosine distance |
| `<#>` | **Negative** inner product (علشان `ORDER BY` تصاعدي) |

## من ناحية DevOps: تشغيلها على Kubernetes

- **Helm charts رسمية:** Qdrant، Weaviate، Milvus (وكمان Milvus Operator). كلها **StatefulSets** + PersistentVolumes.
- **Sizing:** الـ RAM أهم resource (HNSW in-memory)؛ استخدم quantization أو disk-based indexes لو التكلفة عالية.
- **Backups:** snapshots (Qdrant snapshots، Weaviate backup modules، Milvus Backup) لـ S3 / MinIO — وجرّب الـ **restore**.
- **Monitoring:** كلهم بيطلعوا **Prometheus metrics** — راقب p99 latency، QPS، RAM، عدد الـ segments، indexing lag.
- **Security:** API keys / RBAC، TLS، NetworkPolicies، والـ multi-tenancy (collection أو namespace أو filter لكل tenant).
- **Upgrades:** الـ index formats بتتغير بين versions — اقرا الـ release notes واعمل backup قبل أي upgrade.

## Exercises

**1.** Startup عندها PostgreSQL على RDS، 2M chunk، وفريق من 3 developers ومفيش DevOps. تنصحهم بإيه؟

??? success "Solution"
    pgvector على نفس الـ RDS: مفيش system جديد، SQL + joins + نفس الـ backups. لو كبروا جامد أو الـ filtering/hybrid بقى معقد، يفكروا في managed vector DB (Pinecone، Qdrant Cloud، Weaviate Cloud).

**2.** بنك عايز RAG on-prem على Kubernetes، 300M vector، multi-tenant، وفريق platform قوي. ترشّح إيه؟

??? success "Solution"
    Self-hosted open source: **Milvus** (distributed، scale ضخم، DiskANN / GPU) أو **Qdrant** cluster (filtering قوي، multitenancy، quantization). الاتنين ليهم Helm charts. اعمل PoC على داتا حقيقية وقيس recall / p99 / RAM قبل القرار.

**3.** vendor بيقولك "إحنا 10× أسرع من المنافسين". تسأل إيه؟

??? success "Solution"
    على أنهي dataset و dimensions؟ بأنهي recall (السرعة من غير recall ملهاش معنى)؟ p99 ولا average؟ مع filters و inserts شغالة؟ على أنهي hardware وبكام فلوس؟ ومين اللي عمل الـ benchmark؟ وبعدين: جرّب بنفسك على داتا بتاعتك.

## Quick recap

- [x] 3 عائلات: **purpose-built DBs**، **DB موجودة + vectors** (pgvector…)، **libraries** (Faiss).
- [x] Prototype ← Chroma؛ عندك Postgres ← pgvector؛ self-hosted + filtering ← Qdrant / Weaviate؛ scale ضخم ← Milvus؛ zero-ops ← Pinecone.
- [x] الـ benchmarks: ANN-Benchmarks للـ algorithms، VectorDBBench للـ DBs (vendor-made) — **اختبر على داتا بتاعتك**.
- [x] على K8s: StatefulSets، RAM sizing، snapshots، Prometheus، RBAC.

## Resources

- [Qdrant docs](https://qdrant.tech/documentation/) · [Weaviate docs](https://weaviate.io/developers/weaviate) · [Milvus docs](https://milvus.io/docs) · [Chroma docs](https://docs.trychroma.com/) · [Pinecone docs](https://docs.pinecone.io/)
- [pgvector README](https://github.com/pgvector/pgvector) — operators، index types، tuning
- Milvus — [Architecture overview](https://milvus.io/docs/architecture_overview.md)
- [ANN-Benchmarks](https://ann-benchmarks.com/) · [VectorDBBench](https://github.com/zilliztech/VectorDBBench)

Previous: [Indexing & Internals](06-internals.md) · Next: [Cheat Sheet & Interview Questions](10-cheatsheet.md)

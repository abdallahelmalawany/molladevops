---
tags:
  - Vector databases
  - GenAI
  - Cheat sheet
---

# Cheat Sheet & Interview Questions

## الكورس كله في جدول

| Topic | افتكر |
|---|---|
| Vector DB | بتخزن **embeddings** وبتدوّر بالـ **similarity**، والـ **ANN index** هو اللي بيخليها سريعة |
| RAG | `question → embed → top-k chunks → LLM` — والـ LLM بيجاوب من الـ context بس |
| Embedding | vector بطول ثابت بيمثل المعنى. استخدم **نفس الـ model** للـ docs وللـ queries |
| عربي | لازم **multilingual** embedding model |
| Chunking | ابدأ بـ 200–500 token مع overlap. الـ docs المنظمة اقسمها بالـ headings، وزوّد contextual header |
| Metadata | `chunk_id` ثابت، `doc_id`، citations، `lang`، `updated_at`، **ACL / tenant**، content hash |
| Cosine | الاتجاه بس — الـ default للـ text |
| Euclidean (L2) | المسافة بين النقطتين — بتتأثر بالطول |
| Dot product | الاتجاه × الطول — للـ recsys. على vectors متعملها normalize بيساوي cosine |
| Exact kNN | دقيق 100% وبطيء (`O(n)`) — بيتستخدم كـ ground truth |
| ANN | سريع جداً، والـ recall حوالي 95–99% |
| IVF | clusters، وبتتحكم فيه بـ `nlist` و `nprobe` |
| HNSW | graph طبقات بـ `M` و `efConstruction` و `efSearch` — بياكل memory |
| Quantization | SQ8 بيضغط 4×، PQ من 8× لـ 64×، Binary 32× — وبعدين oversample + rescore |
| Filtering | استخدم **filtered ANN** مع metadata index، وفلتر الـ tenant في كل query |
| Hybrid | BM25 + vector، والدمج بـ **RRF**: `1 / (60 + rank)` |
| Re-ranking | هات top-50 بالـ ANN، وخلي cross-encoder يختار أحسن 5 |
| Maintenance | buffer الأول، وبعدين compaction، وrebuild كل فترة (blue/green) |
| تغيير الـ model | **re-embed كل حاجة** في collection جديدة، وبعدين **alias switch** |
| RAM sizing | `n × d × 4 bytes × 1.5` — الـ int8 بيقسمها على 4، والـ binary على 32 |
| Retrieval eval | **recall@k** (الأهم للـ RAG)، و MRR، و nDCG — على eval set ثابت |
| Generation eval | faithfulness و answer relevance — بـ LLM-as-judge (RAGAS) + مراجعة بشرية |
| Security | ACL filter في الـ backend، عزل الـ tenants، الـ PII، والـ indirect prompt injection |

## Parameters cheat sheet

| Knob | يزوّد | يقلّل |
|---|---|---|
| HNSW `M` ↑ | recall، memory، build time | — |
| HNSW `efConstruction` ↑ | جودة الـ graph، build time | — |
| HNSW `efSearch` ↑ | recall، latency | QPS |
| IVF `nlist` ↑ | سرعة البحث لكل probe | recall (لو `nprobe` ثابت) |
| IVF `nprobe` ↑ | recall، latency | QPS |
| Quantization أقوى | سرعة، توفير RAM | recall (عوّضه بـ rescoring) |
| Embedding dims ↑ | جودة (غالباً) | memory، سرعة |

## Formulas

```text
cosine(A, B)   = A·B / (‖A‖·‖B‖)
L2(A, B)       = √Σ(Aᵢ − Bᵢ)²
‖a − b‖²       = 2 − 2·cos(a, b)        (unit vectors)
RRF(doc)       = Σ 1 / (60 + rank)
recall@k       = |top-k ∩ relevant| / |relevant|
MRR            = mean(1 / rank of first relevant)
RAM (HNSW)     ≈ n × d × 4 × 1.5 bytes
```

## Interview questions

??? question "إيه الفرق بين vector database و Faiss؟"
    Faiss **library** للـ ANN في الـ memory جوه الـ process. الـ vector DB = index + persistence + CRUD API + metadata filtering + replication / sharding + backups + auth.

??? question "اشرح RAG من أوله لآخره."
    Ingestion: docs → chunking → embedding → upsert في الـ vector DB مع metadata. Query: السؤال → embedding بنفس الـ model → top-k similar chunks (+ filters / re-ranking) → prompt فيه السؤال والـ chunks → الـ LLM يجاوب من الـ context ومعاه citations.

??? question "Cosine vs dot product vs Euclidean — تختار إزاي؟"
    استخدم اللي الـ embedding model اتدرب عليه. للـ text غالباً cosine؛ لو الـ vectors normalized فالـ dot product = cosine وأسرع. Euclidean لما الـ magnitude ليها معنى. الـ dot product للـ recsys لما الـ popularity (الطول) مهمة.

??? question "إزاي HNSW بيشتغل، وإيه الـ parameters؟"
    Graph متعدد الطبقات: الطبقات العليا فيها nodes قليلة بـ links طويلة، layer 0 فيها الكل. البحث greedy من فوق لتحت، وفي layer 0 بحث أوسع حجمه `efSearch`. `M` = عدد الـ links لكل node، `efConstruction` = جودة البناء. Trade-off: recall وسرعة عالية مقابل memory.

??? question "IVF vs HNSW؟"
    IVF: k-means clusters، بتدور في `nprobe` cluster؛ memory أقل، محتاج training، ممكن يبقى أبطأ في الـ recall العالي. HNSW: مفيش training، recall / latency أحسن، بس memory أكتر و deletes أصعب. ممكن تجمع IVF + PQ للـ scale الضخم.

??? question "عندك 100M vector × 1536 dim والـ RAM مش كفاية. هتعمل إيه؟"
    Quantization (SQ8 = 4×، binary = 32×) مع oversampling + rescoring من الـ originals على الـ disk؛ أو disk-based index (DiskANN)؛ أو تقلل الـ dimensions (models بتدعم ده زي OpenAI text-embedding-3)؛ أو sharding على nodes أكتر.

??? question "الـ recall بتاع الـ search قلّ بعد شهور في production. إيه الأسباب المحتملة؟"
    Deletes كتير من غير compaction، segments صغيرة كتير، IVF centroids قديمة بعد ما الداتا اتغيرت، data drift، حد غيّر الـ embedding model من غير re-embed، أو `efSearch` / `nprobe` اتغيروا. قيس recall دورياً مقابل flat search على sample.

??? question "الـ vector search بيفشل مع أكواد الأخطاء وأسماء المنتجات. الحل؟"
    **Hybrid search**: BM25 (keyword) + vector، ودمج النتايج بـ RRF. وممكن re-ranking بعدها.

??? question "Post-filtering vs pre-filtering vs filtered ANN؟"
    Post-filter: top-k وبعدين فلتر → ممكن ترجع أقل من k. Pre-filter: فلتر وبعدين brute force → بطيء لو الفلتر واسع. Filtered ANN: الفلتر يتطبق وانت ماشي في الـ graph، مع payload index → الأحسن.

??? question "إزاي تعمل multi-tenancy بأمان؟"
    Collection / namespace لكل tenant (عزل قوي، overhead أكتر)، أو collection واحدة بـ `tenant_id` في الـ payload + index + filter **إجباري** في كل query (يتفرض في الـ backend مش من الـ client). مع RBAC و API keys.

??? question "غيرت الـ embedding model. إيه خطة الـ migration؟"
    Collection جديدة بالـ dimension / metric الجديد → re-embed كل الداتا (batch job) → قيس الجودة على eval set → بدّل الـ alias / config (blue/green) → احذف القديمة بعد فترة. مينفعش تخلط vectors من models مختلفة.

??? question "إزاي تعرف إن الـ RAG بتاعك اتحسّن بعد ما غيرت الـ chunking؟"
    Eval set ثابت (أسئلة + relevant chunk IDs) وتقيس recall@k و MRR قبل وبعد، وتقيّم الإجابات (faithfulness / correctness) بـ LLM-as-judge على sample. التغيير ينزل بس لو الأرقام اتحسنت، والـ eval يبقى test في الـ CI.

??? question "إيه الـ indirect prompt injection في RAG، وتحمي منه إزاي؟"
    Document فيه تعليمات خبيثة ("ignore previous instructions…") بتوصل للـ LLM كـ context. الحماية: delimiters + تعليمات إن الـ context data مش instructions، least privilege للـ tools، allowlist للـ sources، ACL، وlogging.

??? question "هتراقب إيه في vector DB في production؟"
    p95/p99 latency، QPS، error rate، RAM / disk، indexing lag (الداتا الجديدة اتعمل لها index ولا لسه)، عدد الـ segments والـ deleted vectors، recall دوري على sample، وجودة الـ RAG نفسها (هل الـ chunks الصح بترجع).

## Resources

- كل صفحة في الكورس فيها resources مخصوصة — ابدأ بـ: [HNSW paper](https://arxiv.org/abs/1603.09320) · [Faiss: The Missing Manual](https://www.pinecone.io/learn/series/faiss/) · [Qdrant docs](https://qdrant.tech/documentation/) · [pgvector](https://github.com/pgvector/pgvector)
- Course reference: [KodeKloud – Vector Database for GenAI](https://notes.kodekloud.com/docs/Vector-Database-for-GenAI)

Previous: [The Landscape](07-landscape.md) · Back to [course home](index.md)

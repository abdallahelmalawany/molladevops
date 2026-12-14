---
tags:
  - Vector databases
  - GenAI
  - RAG
---

# Vector Databases & GenAI

## يعني إيه Vector Database؟

الـ **vector database** هي database متخصصة إنها:

1. **تخزّن vectors** — لستة أرقام (embeddings) بتمثل **المعنى** بتاع text أو صورة أو صوت، ومعاها الـ original data والـ metadata.
2. **تدوّر بالتشابه (similarity)** مش بالـ exact match: "هاتلي أقرب 5 حاجات في المعنى للسؤال ده".
3. تعمل ده **بسرعة على ملايين/بلايين vectors** باستخدام indexes مخصوص (ANN) — ودي أهم نقطة.

```text
"How much luggage can I take?"  ──►  embedding model  ──►  [0.12, -0.48, 0.91, …]  (384 أو 768 أو 1536 رقم)
```

الـ trick كله إن الجمل اللي معناها قريب بيطلع لها vectors **قريبة من بعض** في الـ space، حتى لو مفيش ولا كلمة مشتركة بينهم:

| Query | Document | Keyword match? | Meaning match? |
|---|---|---|---|
| "How much luggage can I take?" | "Cabin baggage limit is 7 kg" | ❌ مفيش كلمة مشتركة | ✅ نفس المعنى |
| "cheap flights" | "low-cost fares" | ❌ | ✅ |

## Vectors في سطرين

الـ **vector** = لستة أرقام، كل رقم **dimension**. تقدر تتخيله نقطة في space:

- في 2D: `[3, 2]` نقطة على ورقة.
- الـ embeddings الحقيقية: 384 / 768 / 1536 / 3072 dimension — مش هتتخيلها، بس نفس الرياضة بالظبط.

الـ **distance** بين نقطتين = قد إيه المعنى مختلف. نقط قريبة = معنى قريب. (التفاصيل في [Similarity Metrics](04-similarity.md).)

## دورها في GenAI: الـ RAG

الـ LLM لوحده عنده مشكلتين: **مايعرفش الداتا بتاعتك** (policies الشركة، الـ docs الداخلية) و**ممكن يألّف (hallucinate)**. الحل المشهور: **RAG — Retrieval-Augmented Generation** — قبل ما تسأل الـ LLM، هات له الـ context الصح من الـ vector DB.

```mermaid
flowchart LR
    subgraph Ingestion["Ingestion (offline)"]
        D[Docs / PDFs / tickets] --> C[Chunking]
        C --> E1[Embedding model]
        E1 --> V[(Vector DB)]
    end
    subgraph Query["Query (online)"]
        Q[User question] --> E2[Same embedding model]
        E2 -->|top-k similar chunks| V
        V --> P["Prompt = question + chunks"]
        P --> L[LLM]
        L --> A[Grounded answer]
    end
```

**مثال: chatbot لشركة طيران** (المثال بتاع KodeKloud):

1. **Ingestion:** policies الشنط، الحيوانات الأليفة، الإلغاء… تتقسم chunks، كل chunk يتعمل له embedding ويتخزن في الـ vector DB مع metadata (`section: baggage`, `updated: 2026-05`).
2. العميل يسأل: *"Can I bring my cat on board?"*
3. السؤال يتعمل له embedding بـ **نفس الـ model** → الـ vector DB ترجع أقرب chunks (سياسة الـ pets).
4. الـ LLM ياخد السؤال + الـ chunks ويجاوب **من الـ policy الحقيقية** مش من دماغه.

!!! tip "ليه مش fine-tuning؟"
    الـ RAG أرخص وأسرع في التحديث: الـ policy اتغيرت؟ اعمل re-embed للـ chunk ده بس. الـ fine-tuning محتاج training تاني ومش بيضمن إن الـ model يفتكر الـ facts صح.

### استخدامات تانية غير RAG

| Use case | بيدور على إيه |
|---|---|
| **Semantic search** | docs / products قريبة في المعنى من الـ query |
| **Recommendations** | items شبه اللي الـ user حبها |
| **Image / audio search** | صورة شبه الصورة دي، أغنية شبه دي |
| **Deduplication** | tickets أو documents متكررة بصياغة مختلفة |
| **Anomaly detection** | حاجة بعيدة عن كل الـ clusters الطبيعية (logs، transactions) |
| **Agent memory** | الـ AI agent يفتكر محادثات/حقائق قديمة متعلقة باللي بيحصل دلوقتي |

## Vector DB vs Relational vs NoSQL

| | Relational (PostgreSQL) | NoSQL (MongoDB, Redis) | Vector DB (Qdrant, Milvus…) |
|---|---|---|---|
| بتخزن | rows & columns | documents / key-value | vectors + metadata + payload |
| الـ query | `WHERE price < 100` exact | `{ "city": "Cairo" }` exact / range | **"أقرب k vectors للـ vector ده"** |
| الـ index | B-tree, hash | B-tree, hash, inverted | **ANN**: HNSW, IVF, PQ |
| النتيجة | صح أو غلط بالظبط | صح أو غلط | **ranked by similarity** (تقريبية غالباً) |
| أحسن في | transactions، joins، consistency | flexible schema، scale | semantic / similarity search |

!!! info "مش لازم database جديدة دايماً"
    كتير من الـ databases العادية بقت تدعم vectors: **PostgreSQL + pgvector**، **MongoDB Atlas Vector Search**، **OpenSearch / Elasticsearch kNN**، **Redis**. لو عندك Postgres أصلاً وداتا متوسطة (ملايين قليلة)، pgvector غالباً كفاية. التفاصيل في [The Landscape](07-landscape.md).

## من ناحية DevOps / MLOps

- الـ vector DB = **stateful service** زي أي database: backups، replication، monitoring، capacity planning — والـ RAM بالذات، لأن الـ HNSW index بيحب يبقى في الـ memory.
- فيه **pipeline** لازم يتبني: ingestion → chunking → embedding → upsert، ويتعاد لما الداتا تتغير.
- الـ **embedding model version جزء من الـ schema**: لو غيرت الـ model لازم **re-embed لكل الداتا** — الـ vectors بتاعة models مختلفة مينفعش تتقارن ببعض.

## Exercises

**1.** شركة عندها 2000 PDF policies داخلية وعايزة chatbot للموظفين. ارسم الـ RAG flow واكتب أهم 3 قرارات.

??? success "Solution"
    Ingestion: PDFs → parsing → chunking → embedding → vector DB (+ metadata: doc، page، department، ACL). Query: سؤال → embedding بنفس الـ model → top-k مع ACL filter → LLM بـ citations. القرارات: الـ embedding model (عربي؟)، الـ chunking strategy، والـ vector DB (عندهم Postgres؟ → pgvector).

**2.** إمتى vector DB **مش** الحل الصح؟

??? success "Solution"
    لما الـ query exact: ID، رقم أوردر، فلترة بتاريخ وسعر، joins وtransactions. ولما الداتا صغيرة جداً (brute force في الـ memory كفاية). ولما الكلمات الدقيقة أهم من المعنى (keyword search / BM25 أنسب، أو hybrid).

**3.** ليه مينفعش تقارن vector عملته بـ model A بـ vector عملته بـ model B؟

??? success "Solution"
    كل model بيبني vector space خاص بيه: الـ dimensions مالهاش نفس المعنى (وممكن يكون عددها مختلف كمان). المسافة بينهم ملهاش أي معنى — لازم re-embed لكل الداتا بنفس الـ model.

## Quick recap

- [x] Vector DB = تخزين **embeddings** + بحث بالـ **similarity** + **ANN indexes** للسرعة.
- [x] المعنى القريب ← vectors قريبة، حتى من غير كلمات مشتركة.
- [x] **RAG**: question → embedding → top-k chunks من الـ vector DB → LLM يجاوب من الـ context.
- [x] الفرق عن SQL/NoSQL: نتيجة **ranked & approximate** بدل exact match.
- [x] غيّرت الـ embedding model؟ لازم **re-embed** كل حاجة.

## Resources

- Lewis et al. — [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401) (الـ paper الأصلية بتاعة RAG)
- Pinecone Learn — [What is a Vector Database?](https://www.pinecone.io/learn/vector-database/)
- KodeKloud — [Vector Database for GenAI (notes)](https://notes.kodekloud.com/docs/Vector-Database-for-GenAI)

Next: [Embeddings](02-embeddings.md)

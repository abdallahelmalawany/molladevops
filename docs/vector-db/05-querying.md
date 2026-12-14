---
tags:
  - Vector databases
  - GenAI
  - Search
---

# Querying a Vector Database

## Normal DB query vs vector query

| | Normal database | Vector database |
|---|---|---|
| السؤال | `WHERE category = 'baggage' AND weight < 10` | "أقرب **k** chunks في المعنى للـ vector ده" |
| الـ matching | exact (يا ماتش يا لأ) | **similarity score** — دايماً فيه "أقرب حاجة" حتى لو بعيدة |
| النتيجة | set (ترتيبها مش مهم غير بـ ORDER BY) | **ranked list** (top-k) |
| index | B-tree / hash | ANN (HNSW, IVF…) |

```python
import numpy as np

docs = ["cabin baggage is 7 kg", "pets allowed in cabin", "refunds take 14 days"]
emb = np.array([[0.9, 0.1, 0.0],          # toy 3-D "embeddings" for the demo
                [0.6, 0.7, 0.1],
                [0.0, 0.1, 0.95]])
emb = emb / np.linalg.norm(emb, axis=1, keepdims=True)

# keyword query: exact word match only
[d for d in docs if "luggage" in d]                 # -> []   no doc contains the word

# vector query: "how much luggage?" embedded close to the baggage doc
q = np.array([0.85, 0.2, 0.05]); q = q / np.linalg.norm(q)
scores = emb @ q
[docs[i] for i in np.argsort(-scores)[:2]]          # -> ['cabin baggage is 7 kg', 'pets allowed in cabin']
```

!!! warning "Vector search دايماً بيرجّع حاجة"
    حتى لو مفيش أي doc له علاقة، هترجع أقرب k. في الـ RAG ده معناه الـ LLM ياخد context غلط. الحل: **similarity threshold** (ارفض اللي score بتاعه أقل من حد معين) — وده الـ *range search* تحت.

## طرق الـ querying

### 1. Exact kNN (brute force / flat)

تقارن الـ query بـ **كل** vector وتاخد أحسن k. **دقيق 100%**، بس `O(n·d)` لكل query.

```python
import numpy as np

rng = np.random.default_rng(0)
vectors = rng.standard_normal((10_000, 128)).astype("float32")
vectors /= np.linalg.norm(vectors, axis=1, keepdims=True)
query = vectors[42] + 0.05 * rng.standard_normal(128).astype("float32")

scores = vectors @ query                    # 10,000 dot products
top5 = np.argsort(-scores)[:5]
int(top5[0])                                # -> 42   the vector we perturbed comes back first
```

مناسب لـ: داتا صغيرة (آلاف لحد مئات آلاف)، أو لما محتاج دقة كاملة، أو كـ **ground truth** تقيس بيه دقة الـ ANN.

### 2. Approximate Nearest Neighbour (ANN)

بدل ما تقارن بالكل، الـ index (HNSW / IVF) يوصلك **لمنطقة** الـ neighbours على طول. بتضحّي بشوية دقة (**recall** ~95–99%) مقابل سرعة **أضعاف مضاعفة**. ده اللي كل vector DB بتعمله في الـ production — التفاصيل في [Internals](06-internals.md).

```text
recall@k = (عدد النتايج الصح اللي الـ ANN رجعها من الـ top-k الحقيقيين) / k
```

### 3. Range / threshold search

"هات كل اللي similarity بتاعه ≥ 0.8" بدل top-k ثابت. مفيد للـ dedup وللـ RAG علشان ماتبعتش context ملوش لازمة.

```python
import numpy as np

scores = np.array([0.91, 0.84, 0.62, 0.40])
np.flatnonzero(scores >= 0.8).tolist()   # -> [0, 1]   only confident matches
```

### 4. Metadata filtering

أغلب الأسئلة الحقيقية = similarity **+** شروط: "سياسات الشنط **بس**، **عربي**، **محدّثة بعد 2025**".

| Approach | إزاي | المشكلة |
|---|---|---|
| **Post-filter** | هات top-k بالـ similarity، وبعدين فلتر | ممكن الفلتر يشيل كل الـ k وترجع **أقل من k** أو صفر |
| **Pre-filter** | فلتر الأول، وبعدين brute force على الباقي | لو الفلتر واسع → بطيء جداً |
| **Filtered ANN** (in-index) | الفلتر يتطبق **وانت ماشي في الـ HNSW graph** | ده اللي Qdrant / Weaviate / Pinecone / Milvus بيعملوه — أحسن الاتنين |

!!! tip "اعمل index للـ metadata"
    في Qdrant اسمه *payload index*، في Milvus *scalar index*. من غيره الـ filtered search بيبقى بطيء على الـ collections الكبيرة.

### 5. Hybrid search (keyword + vector)

الـ vector search ضعيف في **الأسماء والأكواد والأرقام بالظبط**: `"error E-4012"`، `"flight MS985"`، اسم منتج. الـ keyword search (**BM25**) قوي فيهم. الـ **hybrid** = الاتنين مع بعض وتدمج النتايج.

الطريقة الأشهر للدمج: **Reciprocal Rank Fusion (RRF)** — بتعتمد على **الترتيب** مش الـ scores (لأن scores الـ BM25 والـ cosine مش بنفس الـ scale):

```text
RRF(doc) = Σ  1 / (k + rank_in_list)        k = 60 عادةً
```

```python
def rrf(*ranked_lists, k=60):
    scores = {}
    for ranking in ranked_lists:
        for rank, doc in enumerate(ranking, start=1):
            scores[doc] = scores.get(doc, 0) + 1 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)

bm25_results = ["doc_E4012_manual", "doc_errors_list", "doc_reboot"]
vector_results = ["doc_reboot", "doc_E4012_manual", "doc_troubleshooting"]

rrf(bm25_results, vector_results)[:2]   # -> ['doc_E4012_manual', 'doc_reboot']   high in both lists
```

Weaviate، Qdrant، Milvus، Elasticsearch/OpenSearch، Pinecone كلهم بيدعموا hybrid (sparse + dense).

### 6. Re-ranking (two-stage retrieval)

هات **top-50** بسرعة بالـ ANN، وبعدين **cross-encoder** (model بيقرا الـ query والـ doc مع بعض) يرتّبهم بدقة أعلى وتاخد أحسن 5. أبطأ لكل doc بس بيحسّن جودة الـ RAG جامد.

## When to use which

| الموقف | استخدم |
|---|---|
| < ~100K vectors، أو محتاج ground truth | **Exact kNN (flat)** |
| Production، ملايين vectors، latency مهمة | **ANN (HNSW)** |
| "هات كل اللي شبه ده" / dedup / RAG بـ cut-off | **Range / threshold** |
| شروط business (tenant، لغة، تاريخ، permissions) | **Filtered ANN** + metadata index |
| أسماء، أكواد، SKUs، أرقام مع معنى | **Hybrid (BM25 + vector, RRF)** |
| جودة الـ top results أهم من الـ latency | **Re-ranking** على top-N |

!!! danger "Multi-tenancy = filter إجباري"
    في SaaS، كل query لازم يتفلتر بـ `tenant_id` (أو collection / namespace لكل tenant). نسيانه = عميل يشوف داتا عميل تاني — **security incident**.

## Demo: Chroma

[Chroma](https://docs.trychroma.com/) أسهل vector DB تبدأ بيها (embedded في الـ Python process أو client-server). هنا بندّيها embeddings جاهزة علشان الـ demo يشتغل من غير ما ينزّل model:

```python
import chromadb

client = chromadb.EphemeralClient()          # in-memory; PersistentClient(path=...) to keep data
col = client.create_collection(
    name="airline_policies",
    configuration={"hnsw": {"space": "cosine"}},
    embedding_function=None,                 # we pass vectors ourselves
)
col.add(
    ids=["bag-1", "bag-ar", "refund-1"],
    embeddings=[[1.0, 0.0, 0.0], [0.9, 0.1, 0.0], [0.0, 0.0, 1.0]],
    documents=["Cabin baggage: 7 kg", "وزن شنطة الكابينة 7 كيلو", "Refunds in 14 days"],
    metadatas=[{"lang": "en"}, {"lang": "ar"}, {"lang": "en"}],
)

res = col.query(query_embeddings=[[1.0, 0.05, 0.0]], n_results=2)
res["ids"][0]                                # -> ['bag-1', 'bag-ar']

res = col.query(query_embeddings=[[1.0, 0.05, 0.0]], n_results=2, where={"lang": "ar"})
res["documents"][0]                          # -> ['وزن شنطة الكابينة 7 كيلو']   filtered search
```

في الحقيقة هتسيب Chroma تعمل الـ embedding بنفسها (`embedding_function=...`) أو تبعت `query_texts=["..."]`.

## Exercises

**1.** الـ query جاب top-10 بالـ ANN وبعدين اتعمل filter بـ `lang = "ar"`، ورجع نتيجتين بس رغم إن فيه مئات الـ docs العربي. ليه؟ والحل؟

??? success "Solution"
    ده post-filtering: من الـ 10 الأقرب كان فيه 2 بس عربي. الحل: filtered ANN (الفلتر جوه الـ search: `where` في Chroma، `query_filter` في Qdrant) + payload index على `lang`، أو collection منفصلة لكل لغة.

**2.** طبّق RRF على الـ rankings دي: BM25 = `[A, B, C]`، vector = `[C, A, D]`. مين الأول؟

??? success "Solution"

    ```python
    def rrf(*rankings, k=60):
        scores = {}
        for ranking in rankings:
            for rank, doc in enumerate(ranking, start=1):
                scores[doc] = scores.get(doc, 0) + 1 / (k + rank)
        return sorted(scores, key=scores.get, reverse=True)

    rrf(["A", "B", "C"], ["C", "A", "D"])   # -> ['A', 'C', 'B', 'D']
    ```

    A في المركز 1 و 2 → أعلى مجموع. C في المركز 3 و 1 → قريب منه.

**3.** إمتى تستخدم exact kNN في production؟

??? success "Solution"
    لما الداتا صغيرة (آلاف لحد ~100K) والـ latency مقبولة، أو بعد filter ضيق جداً (الباقي كام مية vector)، أو لما محتاج دقة 100% (مثلاً deduplication حساس)، أو كـ ground truth لقياس الـ ANN.

## Quick recap

- [x] Vector query = **ranked top-k by similarity**، مش exact match — ودايماً بيرجّع حاجة (حط threshold).
- [x] **Exact kNN** دقيق وبطيء؛ **ANN** سريع بـ recall ~95–99%.
- [x] **Filtered ANN** أحسن من pre/post filtering؛ اعمل index للـ metadata.
- [x] **Hybrid** (BM25 + vector) + **RRF** للأسماء والأكواد؛ **re-ranking** لجودة أعلى.
- [x] Multi-tenant ← filter بـ tenant في **كل** query.

## Resources

- Pinecone Learn — [The Missing WHERE Clause in Vector Search](https://www.pinecone.io/learn/vector-search-filtering/)
- Cormack et al. — [Reciprocal Rank Fusion (SIGIR 2009)](https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf)
- Weaviate docs — [Hybrid search](https://weaviate.io/developers/weaviate/search/hybrid)
- Qdrant docs — [Filtering](https://qdrant.tech/documentation/concepts/filtering/) و [Hybrid queries](https://qdrant.tech/documentation/concepts/hybrid-queries/)
- sentence-transformers — [Retrieve & Re-rank](https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)
- [Chroma docs](https://docs.trychroma.com/)

Previous: [Similarity Metrics](04-similarity.md) · Next: [Indexing & Internals](06-internals.md)

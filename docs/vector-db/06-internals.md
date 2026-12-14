---
tags:
  - Vector databases
  - GenAI
  - Indexing
---

# Indexing & Internals: IVF, HNSW, Quantization

ليه نحتاج index أصلاً؟ الـ brute force على **100M vector × 768 dim** = حوالي **77 مليار** multiply-add **لكل query**. مستحيل تعمل كده بـ latency مقبولة لآلاف الـ users. الـ index بيخليك تبص على **جزء صغير** من الداتا وبس.

| Index | الفكرة في سطر | Recall | Speed | Memory |
|---|---|---|---|---|
| **Flat** | قارن بالكل | 100% | بطيء | vectors بس |
| **IVF** | قسّم الداتا clusters، دوّر في أقربهم بس | متوسط → عالي | سريع | قليل |
| **HNSW** | graph طبقات، امشي من neighbour لـ neighbour | عالي جداً | سريع جداً | **عالي** (الـ links) |
| **+ Quantization** (SQ / PQ / BQ) | اضغط الـ vectors نفسها | أقل شوية | أسرع | **أقل بكتير** |

كل الأمثلة تحت بـ **[Faiss](https://github.com/facebookresearch/faiss)** — الـ library بتاعة Meta اللي كتير من الـ DBs اتبنت عليها أو اتأثرت بيها. الأرقام من run حقيقي (Faiss 1.16، thread واحد) — عندك ممكن تختلف شوية.

## Flat: الـ baseline

```python
import numpy as np
import faiss

faiss.omp_set_num_threads(1)
rng = np.random.default_rng(0)
d = 64
centers = rng.standard_normal((200, d)) * 3                       # clustered data, like real embeddings
xb = (centers[rng.integers(0, 200, 50_000)] + rng.standard_normal((50_000, d))).astype("float32")
xq = (centers[rng.integers(0, 200, 200)] + rng.standard_normal((200, d))).astype("float32")

flat = faiss.IndexFlatL2(d)        # IndexFlatIP for inner product / cosine on normalized vectors
flat.add(xb)
D, I = flat.search(xq, 10)         # distances and ids of the 10 nearest
I.shape                            # -> (200, 10)
flat.ntotal                        # -> 50000
```

ده الـ **ground truth** اللي هنقيس عليه recall الـ indexes التانية.

## IVF: Inverted File Index

1. **Train:** k-means يقسم الـ vectors لـ `nlist` cluster (لكل واحد centroid).
2. **Add:** كل vector يروح الـ list بتاعة أقرب centroid.
3. **Search:** قارن الـ query بالـ centroids، وادخل أقرب **`nprobe`** cluster بس.

```mermaid
flowchart LR
    Q((query)) --> C1[centroid 1]
    Q --> C2[centroid 2]
    Q -. skipped .-> C3[centroid 3 … nlist]
    C1 --> L1["vectors in list 1"]
    C2 --> L2["vectors in list 2"]
```

```python
import numpy as np
import faiss

faiss.omp_set_num_threads(1)
rng = np.random.default_rng(0)
d = 64
centers = rng.standard_normal((200, d)) * 3
xb = (centers[rng.integers(0, 200, 50_000)] + rng.standard_normal((50_000, d))).astype("float32")
xq = (centers[rng.integers(0, 200, 200)] + rng.standard_normal((200, d))).astype("float32")
flat = faiss.IndexFlatL2(d); flat.add(xb); _, gt = flat.search(xq, 10)

def recall(I):
    return round(float(np.mean([len(set(a) & set(b)) / 10 for a, b in zip(I, gt)])), 2)

ivf = faiss.IndexIVFFlat(faiss.IndexFlatL2(d), d, 256)   # nlist = 256 clusters
ivf.train(xb)                                            # k-means on the data
ivf.add(xb)

ivf.nprobe = 1;  recall(ivf.search(xq, 10)[1])           # -> 0.89   looks in 1/256 of the data
ivf.nprobe = 4;  recall(ivf.search(xq, 10)[1])           # -> 1.0
```

- **`nlist`**: عدد الـ clusters (rule of thumb: حوالي `√n` لحد `4·√n`).
- **`nprobe`**: الـ knob بتاع **speed vs recall** وقت الـ query.
- محتاج **training** — لو الداتا اتغيرت جامد الـ centroids بتبقى قديمة.

## HNSW: Hierarchical Navigable Small World

أشهر index في الـ vector DBs (Qdrant، Weaviate، Milvus، pgvector، Chroma، OpenSearch…). الفكرة شبه **skip list** بس graph:

- **Layer 0** فيها كل الـ vectors، كل واحد متوصل بأقرب neighbours ليه.
- كل layer فوق فيها **عينة أقل** (اختيار عشوائي بـ exponential distribution) بـ links **أطول** — زي الطرق السريعة.
- **Search:** ابدأ من فوق، امشي greedy ناحية الـ query، انزل layer، كمّل… لحد layer 0 وهناك اعمل بحث أوسع (`efSearch`).

```mermaid
flowchart TB
    subgraph L2["Layer 2 (few nodes, long jumps)"]
        A2((A)) --- E2((E))
    end
    subgraph L1["Layer 1"]
        A1((A)) --- C1((C)) --- E1((E)) --- G1((G))
    end
    subgraph L0["Layer 0 (all nodes, short links)"]
        A0((A)) --- B0((B)) --- C0((C)) --- D0((D)) --- E0((E)) --- F0((F)) --- G0((G)) --- H0((H))
    end
    E2 -.down.-> E1
    G1 -.down.-> G0
```

| Parameter | بيعمل إيه | Typical |
|---|---|---|
| **`M`** | أقصى عدد links لكل node | 16–32 (أكبر = recall أعلى + memory أكتر) |
| **`efConstruction`** | حجم الـ candidate list وقت البناء | 64–200 (أكبر = graph أحسن + build أبطأ) |
| **`efSearch` / `ef`** | حجم الـ candidate list وقت الـ query | 40–200 — **knob الـ recall vs latency** |

```python
import numpy as np
import faiss

faiss.omp_set_num_threads(1)
rng = np.random.default_rng(0)
d = 64
centers = rng.standard_normal((200, d)) * 3
xb = (centers[rng.integers(0, 200, 50_000)] + rng.standard_normal((50_000, d))).astype("float32")
xq = (centers[rng.integers(0, 200, 200)] + rng.standard_normal((200, d))).astype("float32")
flat = faiss.IndexFlatL2(d); flat.add(xb); _, gt = flat.search(xq, 10)

def recall(I):
    return round(float(np.mean([len(set(a) & set(b)) / 10 for a, b in zip(I, gt)])), 2)

hnsw = faiss.IndexHNSWFlat(d, 32)          # M = 32
hnsw.hnsw.efConstruction = 64
hnsw.add(xb)                               # no training needed

hnsw.hnsw.efSearch = 16;  recall(hnsw.search(xq, 10)[1])   # -> 0.96
hnsw.hnsw.efSearch = 64;  recall(hnsw.search(xq, 10)[1])   # -> 1.0
```

**المميزات:** recall عالي جداً، latency قليلة، تقدر تضيف vectors من غير training.
**العيوب:** **memory** (الـ vectors + الـ links لازم يبقوا في الـ RAM عشان يبقى سريع)، والـ **deletes** صعبة (بتتعلم "deleted" وتتشال بعدين)، والبناء أبطأ من IVF.

## Recall vs speed — الصورة الكاملة

نفس الداتا (200K vector × 128 dim، clustered)، وغيّرنا الـ knob بتاع كل index وقِسنا recall@10 والـ QPS على CPU thread واحد:

![Recall vs QPS for HNSW and IVF compared with flat search](img/recall-vs-qps.png)

اقرا الـ chart كده:

- **الـ Flat** (الخط المتقطع): recall = 1.0 بس ~1,100 query/sec — ده سقفك من غير index.
- **HNSW** عند `efSearch=64` → recall **0.997** بـ ~12,600 QPS — يعني **~11× أسرع** من الـ flat تقريباً بنفس الدقة.
- **IVF** عند `nprobe=4` → recall **0.996** بـ ~22,000 QPS.
- كل ما تطلب recall أعلى، الـ curve بينزل جامد — آخر 1% recall هو الأغلى.

!!! warning "متعممش من الـ chart ده"
    الداتا هنا synthetic ومتجمعة في clusters واضحة — وده الوضع المثالي لـ IVF. على embeddings حقيقية، HNSW غالباً بيكسب في الـ recall العالي، وبيستحمل الـ inserts المستمرة من غير retraining. والـ chart مش بيوضح الـ **memory** ولا **build time** (HNSW أغلى في الاتنين). القاعدة: **اعمل الـ sweep ده على داتا بتاعتك**.

## Quantization

الـ memory هي أكبر تكلفة: **1536 dim × 4 bytes ≈ 6 KB لكل vector** → 100M vector ≈ **600 GB** float32. الـ quantization = تخزين نسخة **مضغوطة** من الـ vectors.

| Type | إزاي | Compression | الـ recall |
|---|---|---|---|
| **Scalar (SQ8)** | كل float32 → int8 (0–255) لكل dimension | **4×** | تقريباً زي الأصلي |
| **Product (PQ)** | قسّم الـ vector لـ `m` sub-vectors، كل جزء يتشال مكانه **id** أقرب centroid (k-means) | **8–64×** | أقل — محتاج re-ranking |
| **Binary (BQ)** | كل dimension → bit واحد (موجب = 1، سالب = 0)، والمقارنة بـ **Hamming distance** | **32×** | ضعيف لوحده، كويس مع rescoring و dims عالية (≥ ~512) |

```python
import numpy as np
import faiss

faiss.omp_set_num_threads(1)
rng = np.random.default_rng(0)
d = 64
centers = rng.standard_normal((200, d)) * 3
xb = (centers[rng.integers(0, 200, 50_000)] + rng.standard_normal((50_000, d))).astype("float32")
xq = (centers[rng.integers(0, 200, 200)] + rng.standard_normal((200, d))).astype("float32")
flat = faiss.IndexFlatL2(d); flat.add(xb); _, gt = flat.search(xq, 10)

def recall(I):
    return round(float(np.mean([len(set(a) & set(b)) / 10 for a, b in zip(I, gt)])), 2)

sq = faiss.IndexScalarQuantizer(d, faiss.ScalarQuantizer.QT_8bit)
sq.train(xb); sq.add(xb)
sq.sa_code_size(), d * 4                       # -> (64, 256)   bytes per vector: 4x smaller
recall(sq.search(xq, 10)[1])                   # -> 0.97

pq = faiss.IndexPQ(d, 16, 8)                   # 16 sub-vectors x 8 bits = 16 bytes per vector
pq.train(xb); pq.add(xb)
pq.sa_code_size()                              # -> 16    16x smaller
recall(pq.search(xq, 10)[1])                   # -> 0.28  alone it's rough...

# binary quantization: 1 bit per dimension
bits = np.packbits(xb > 0, axis=1)
qbits = np.packbits(xq > 0, axis=1)
bits.nbytes, xb.nbytes                         # -> (400000, 12800000)   32x smaller
binary = faiss.IndexBinaryFlat(d)
binary.add(bits)
recall(binary.search(qbits, 10)[1])            # -> 0.12  binary alone: poor on 64 dims

# ...but: take top-100 by Hamming, then re-score those with the full vectors
_, cand = binary.search(qbits, 100)
rescored = [c[np.argsort(((xb[c] - q) ** 2).sum(1))[:10]] for c, q in zip(cand, xq)]
recall(np.array(rescored))                     # -> 0.66
```

الدرس: **quantization + rescoring (oversampling)**. اعمل search سريع على النسخة المضغوطة لـ candidates أكتر (مثلاً 3–10× k)، وبعدين رتّبهم بالـ vectors الأصلية (من الـ disk). Qdrant و Weaviate و Milvus بيعملوا ده built-in. والـ binary quantization بيبقى أحسن بكتير مع embeddings بـ dimensions عالية (768–3072) عن الـ 64 dim اللي في الـ demo.

## Index maintenance

الـ HNSW / IVF مش بيحبوا التغيير المستمر. الـ DBs بتستخدم نفس أفكار الـ **LSM trees** (زي Cassandra / RocksDB):

| Strategy | الفكرة | Trade-off |
|---|---|---|
| **1. Write first, index later** | الـ writes الجديدة تروح **buffer / small segment** (يتدوّر فيه brute force)، والـ index يتبني في الـ background | الـ writes سريعة؛ الداتا الجديدة تبقى searchable فوراً بس أبطأ شوية لحد ما تتعمل index |
| **2. Merge small pieces (compaction)** | segments صغيرة كتير → تتدمج في segments أكبر، والـ deletes (tombstones) تتشال وقت الدمج | لازم تـ tune الـ merge — merges كتير = CPU / I/O spikes |
| **3. Rebuild sometimes** | rebuild كامل للـ index كل فترة (أو لما تغير parameters / embedding model) | أحسن جودة؛ غالي — اعمله على نسخة جديدة وبدّل (blue/green) |

**مثال: chat logs بتاعة customer care** — آلاف الرسايل الجديدة كل ساعة، والقديمة بتتمسح بعد 90 يوم (retention):

- الرسايل الجديدة تتكتب في segment صغير (Strategy 1) → searchable فوراً.
- compaction بالليل يدمج الـ segments ويشيل المحذوف (Strategy 2).
- rebuild شهري أو لما يتغير الـ embedding model (Strategy 3) — بـ alias يتحوّل للـ collection الجديدة.

!!! info "من ناحية Ops"
    راقب: **recall** (قارن بـ flat على sample)، **p95/p99 latency**، **RAM** (الـ HNSW لازم يبقى في الـ memory)، عدد الـ segments، ونسبة الـ deleted vectors. الـ deletes الكتير من غير compaction = recall وسرعة بيقلّوا بهدوء.

## Exercises

**1.** الـ p99 latency عالية والـ recall 0.999. عندك HNSW بـ `efSearch=400`. تعمل إيه؟

??? success "Solution"
    قلّل `efSearch` تدريجياً (مثلاً 200، 100، 64) وقيس recall و latency لحد ما توصل لأقل `ef` بيحقق الـ recall المطلوب (غالباً 0.95–0.99 كفاية للـ RAG). لو لسه بطيء: quantization، replicas أكتر، أو hardware أسرع.

**2.** عندك 1B vector × 768 dim. ليه HNSW على float32 في الـ RAM صعب؟ اقترح بديل.

??? success "Solution"
    Raw vectors لوحدها ≈ 1e9 × 768 × 4 bytes ≈ 2.8 TiB، من غير الـ graph links. البدائل: IVF + PQ (Faiss / Milvus)، أو DiskANN (index على الـ SSD)، أو binary / scalar quantization في الـ RAM مع originals على الـ disk + rescoring، و sharding على nodes كتير.

**3.** احسب الـ compression لـ PQ بـ `m=48` sub-vectors و 8 bits لكل code على vectors بـ 768 dim float32.

??? success "Solution"

    ```python
    original_bytes = 768 * 4          # float32
    pq_bytes = 48 * 8 // 8            # 48 codes × 8 bits
    original_bytes, pq_bytes, original_bytes // pq_bytes   # -> (3072, 48, 64)
    ```

    64× أصغر — وعلشان كده محتاج rescoring بالـ vectors الأصلية لو الدقة مهمة.

**4.** collection عليها deletes كتير جداً كل يوم، والـ recall والسرعة بيقلّوا مع الوقت. ليه؟

??? success "Solution"
    الـ deletes في HNSW بتبقى soft (tombstones): الـ nodes لسه في الـ graph والـ search بيعدّي عليها. لازم compaction / optimization (merge الـ segments وشيل المحذوف) أو rebuild دوري. راقب نسبة الـ deleted vectors.

## Quick recap

- [x] **Flat** = دقيق وبطيء؛ **IVF** = clusters + `nprobe`؛ **HNSW** = graph طبقات + `M` / `efConstruction` / `efSearch`.
- [x] HNSW هو الـ default في أغلب الـ DBs: recall عالي، بس **memory** أكتر و deletes صعبة.
- [x] **Quantization**: SQ8 (4×)، PQ (8–64×)، binary (32×) — استخدمها مع **oversampling + rescoring**.
- [x] **Maintenance**: buffer الأول، compaction، و rebuild دوري (blue/green).

## Resources

- Malkov & Yashunin — [Efficient and robust approximate nearest neighbor search using HNSW graphs](https://arxiv.org/abs/1603.09320)
- Jégou, Douze & Schmid — [Product Quantization for Nearest Neighbor Search (2011)](https://ieeexplore.ieee.org/document/5432202)
- Faiss — [Wiki: Guidelines to choose an index](https://github.com/facebookresearch/faiss/wiki/Guidelines-to-choose-an-index)
- Pinecone Learn — [Faiss: The Missing Manual](https://www.pinecone.io/learn/series/faiss/) (IVF, HNSW, PQ بالرسومات)
- Qdrant docs — [Quantization](https://qdrant.tech/documentation/guides/quantization/) و [Indexing](https://qdrant.tech/documentation/concepts/indexing/)
- Milvus docs — [Index explained](https://milvus.io/docs/index-explained.md)

Previous: [Querying](05-querying.md) · Next: [The Landscape](07-landscape.md)

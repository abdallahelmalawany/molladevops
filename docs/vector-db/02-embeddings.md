---
tags:
  - Vector databases
  - GenAI
  - Embeddings
---

# Embeddings: From Data to Vectors

## الـ embedding يعني إيه؟

الـ **embedding** = لستة أرقام بطول ثابت (fixed-length vector of floats) بيطلعها **embedding model** من أي data — جملة، صورة، صوت — بحيث إن **الحاجات اللي معناها قريب تطلع vectors قريبة**.

الـ vector DB نفسها **مابتفهمش** text ولا صور؛ هي بتخزن وتقارن أرقام. الفهم كله جاي من الـ embedding model. عشان كده:

> **جودة الـ search = جودة الـ embedding model** أكتر ما هي جودة الـ database.

```mermaid
flowchart LR
    T["Text / Image / Audio"] --> M["Embedding model<br/>(neural network)"]
    M --> V["[0.12, -0.48, …]<br/>d dimensions"]
    V --> DB[(Vector DB)]
```

## Text embedding models

| Model | Dimensions | ملاحظات |
|---|---|---|
| Word2Vec (2013) | 100–300 | vector لكل **كلمة** مش جملة — تاريخي، مش بيفهم السياق |
| BERT (2018) | 768 | بيفهم السياق، بس مش متدرب أصلاً يطلع sentence embeddings كويسة |
| **Sentence-BERT / sentence-transformers** (2019) | 384–1024 | متدرب مخصوص إن جمل قريبة تطلع vectors قريبة — open source ويشتغل local |
| `all-MiniLM-L6-v2` | 384 | صغير وسريع — ممتاز للتجارب والـ demos (English) |
| `paraphrase-multilingual-MiniLM-L12-v2` | 384 | multilingual — **بيدعم العربي** |
| `BAAI/bge-m3` / `intfloat/multilingual-e5-large` | 1024 | multilingual أقوى، بيدعم العربي كويس |
| OpenAI `text-embedding-3-small` / `-large` | 1536 / 3072 | API مدفوع؛ تقدر تقلل الـ dimensions بـ parameter |

!!! tip "عربي؟"
    لو الداتا أو الأسئلة عربي (أو مكس عربي/إنجليزي) لازم **multilingual model**. الـ English-only models زي `all-MiniLM-L6-v2` هتدّي نتايج وحشة جداً على العربي.

### Demo: sentence-transformers

```python
# no-run  (downloads a ~90 MB model from Hugging Face)
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")
docs = [
    "Cabin baggage limit is 7 kg per passenger.",
    "Pets travel in the cabin if the carrier fits under the seat.",
    "Refunds are processed within 14 days.",
]
emb = model.encode(docs, normalize_embeddings=True)   # shape (3, 384)
q = model.encode(["How much luggage can I take?"], normalize_embeddings=True)

scores = emb @ q[0]          # normalized vectors → dot product = cosine similarity
docs[scores.argmax()]        # 'Cabin baggage limit is 7 kg per passenger.'
```

لاحظ: السؤال فيه "luggage" والـ document فيه "baggage" — ولا كلمة مشتركة، ومع ذلك جه أول واحد. ده الـ **semantic search**.

## Image, audio & video embeddings

| Data | Models مشهورة | الفكرة |
|---|---|---|
| **Images** | CLIP (512 / 768 dims)، ResNet / ViT features | CLIP بيحط الصور والـ text **في نفس الـ space** → تدوّر على صور بجملة ("red car at night") |
| **Audio** | CLAP، wav2vec 2.0، Whisper encoder | يشبه CLIP بس للصوت؛ search بالصوت أو بوصف |
| **Video** | CLIP على frames متاخدة كل شوية + average، أو video models زي X-CLIP | الـ video غالي — بتاخد sample من الـ frames |

الفكرة اللي تفتكرها: **multimodal models** (زي CLIP) بتخلي نوعين data مختلفين يتقارنوا ببعض لأنهم في نفس الـ vector space.

## Chunking: قبل الـ embedding

مينفعش تعمل embedding لـ PDF 100 صفحة كـ vector واحد — المعنى هيتوه، والـ models ليها **max input length** (مثلاً 256 token لـ `all-MiniLM-L6-v2`، 8192 لـ OpenAI). فبنقسم الداتا **chunks** الأول، ونخزن مع كل chunk الـ metadata بتاعته. الموضوع ده مهم كفاية إن ليه صفحة لوحده: **[Chunking & Metadata](03-chunking.md)**.

## تختار embedding model إزاي؟

| Criterion | السؤال |
|---|---|
| **Quality** | شوف [MTEB leaderboard](https://huggingface.co/spaces/mteb/leaderboard) — بس **اختبر على داتا بتاعتك**، الـ leaderboard مش كل حاجة |
| **Language** | عربي / multilingual؟ |
| **Dimensions** | أكبر = غالباً أدق بس **memory و latency أكتر**. 1M vector × 1536 × 4 bytes ≈ **6 GB** |
| **Max input length** | قد إيه الـ chunk ممكن يبقى طويل |
| **Cost & privacy** | API (بتدفع per token والداتا بتطلع برة) vs open-source local (GPU/CPU عندك) |
| **Latency** | الـ query embedding بيحصل في كل request |

```python
n_vectors = 1_000_000
for dims in (384, 768, 1536, 3072):
    print(dims, round(n_vectors * dims * 4 / 1024**3, 2), "GiB")   # float32 = 4 bytes
# 384 1.43 GiB
# 768 2.86 GiB
# 1536 5.72 GiB
# 3072 11.44 GiB

round(1_000_000 * 1536 * 4 / 1024**3, 2)   # -> 5.72
```

ده raw vectors بس — الـ HNSW index بيزود فوقهم (الـ graph links). عشان كده الـ [quantization](06-internals.md#quantization) مهم.

## قواعد لازم تمشي عليها

- **نفس الـ model** للـ documents وللـ queries — دايماً.
- **نفس الـ preprocessing** (normalization، lowercasing لو فيه).
- سجّل **model name + version** مع الـ collection. لو غيرته → **re-embed كل حاجة** (اعمل collection جديدة وبدّل عليها: blue/green زي الـ deployments).
- لو هتستخدم cosine/dot، خلي `normalize_embeddings=True` عشان الـ scores تبقى consistent.

## Exercises

**1.** عندك 5M chunk ومحتار بين model بـ 384 dim و model بـ 1024 dim. احسب الـ raw memory (float32) للاتنين.

??? success "Solution"

    ```python
    for dims in (384, 1024):
        print(dims, round(5_000_000 * dims * 4 / 1024**3, 2), "GiB")
    # 384 7.15 GiB
    # 1024 19.07 GiB

    round(5_000_000 * 1024 * 4 / 1024**3, 2)   # -> 19.07
    ```

    ده raw vectors بس، والـ HNSW والـ replicas بيضاعفوا الرقم. قرّر بعد ما تقيس الجودة على داتا بتاعتك: لو الفرق في الـ recall صغير، الـ 384 أوفر بكتير.

**2.** الـ docs عربي والـ users بيسألوا بالمصري وأحياناً بالإنجليزي. تختار embedding model إزاي؟

??? success "Solution"
    Multilingual model (مثلاً `bge-m3` أو `multilingual-e5` أو multilingual MiniLM). اعمل eval set فيه أسئلة بالمصري والفصحى والإنجليزي، وقارن 2–3 models بالـ recall@k. اختبر كمان الأسئلة اللي فيها كلمات إنجليزي مكتوبة عربي ("الـ refund").

**3.** إيه الغلط في ده: الـ documents اتعملها embedding بـ `normalize_embeddings=True`، والـ queries من غير normalize، والـ index بـ dot product؟

??? success "Solution"
    الـ scores هتتأثر بطول الـ query vector، فمش هتساوي cosine، والمقارنة بين queries مختلفة (أو أي threshold) هتبوظ. لازم نفس الـ preprocessing للاتنين — أو استخدم cosine في الـ index.

## Quick recap

- [x] Embedding = vector بطول ثابت بيمثل المعنى؛ الـ model هو اللي "بيفهم"، الـ DB بتقارن أرقام.
- [x] Text: sentence-transformers (local) أو APIs؛ **عربي ← multilingual model**.
- [x] Images/audio: CLIP / CLAP بيحطوا أنواع مختلفة في **نفس الـ space**.
- [x] **Chunking** + metadata قبل الـ embedding ([صفحة الـ chunking](03-chunking.md)).
- [x] اختار بالـ quality على داتا بتاعتك + اللغة + الـ dimensions (memory) + التكلفة.
- [x] نفس الـ model للـ docs والـ queries؛ تغيير الـ model = re-embed.

## Resources

- [sentence-transformers docs](https://sbert.net/) — models، `encode`، الـ pretrained list
- Reimers & Gurevych — [Sentence-BERT (2019)](https://arxiv.org/abs/1908.10084)
- [MTEB leaderboard](https://huggingface.co/spaces/mteb/leaderboard) — مقارنة embedding models (فيه فلتر للغات)
- Radford et al. — [CLIP: Learning Transferable Visual Models From Natural Language Supervision](https://arxiv.org/abs/2103.00020)
- OpenAI — [Embeddings guide](https://platform.openai.com/docs/guides/embeddings)

Previous: [Vector Databases & GenAI](01-intro.md) · Next: [Chunking & Metadata](03-chunking.md)

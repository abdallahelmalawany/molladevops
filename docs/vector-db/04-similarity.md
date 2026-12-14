---
tags:
  - Vector databases
  - GenAI
  - Similarity
---

# Similarity Metrics: Cosine, Euclidean & Dot Product

الـ vector DB علشان ترجع "أقرب" حاجة لازم تعرف تقيس **القُرب**. فيه 3 طرق رئيسية، وكل collection / index بيتعمل بـ **metric واحد** بتختاره وقت الـ create.

```mermaid
flowchart LR
    C["<b>Cosine</b><br/>الزاوية بس<br/>(الاتجاه)"]
    E["<b>Euclidean (L2)</b><br/>المسافة المستقيمة<br/>بين النقطتين"]
    D["<b>Dot product</b><br/>الاتجاه × الطول"]
```

## 1. Cosine similarity

بتقيس **الزاوية** بين الـ two vectors وتتجاهل طولهم:

```text
cos(θ) = (A · B) / (‖A‖ · ‖B‖)        range: -1 … 1   (1 = نفس الاتجاه بالظبط)
```

- `1` → نفس الاتجاه (نفس المعنى)، `0` → مالهمش علاقة (perpendicular)، `-1` → عكس بعض.
- **الـ default لأغلب text embeddings** — لأن طول الـ vector غالباً مش بيعبر عن المعنى.
- كتير من الـ DBs بتشتغل بـ **cosine distance = 1 − cosine similarity** (يعني أصغر = أقرب).

## 2. Euclidean distance (L2)

المسافة المستقيمة بين النقطتين (فيثاغورث في d dimensions):

```text
L2(A, B) = √ Σ (Aᵢ − Bᵢ)²        range: 0 … ∞   (0 = نفس النقطة)
```

- **بتتأثر بالطول (magnitude)** — vector طويل في نفس الاتجاه هيبقى "بعيد".
- مناسبة لما الأرقام نفسها ليها معنى (مثلاً features متعملها scaling، أو بعض image embeddings).
- في الـ dimensions العالية جداً المسافات بتبقى متقاربة لبعض ("curse of dimensionality") — سبب تاني إن cosine أشهر مع الـ text.

## 3. Dot product (inner product)

```text
A · B = Σ Aᵢ·Bᵢ = ‖A‖·‖B‖·cos(θ)        range: -∞ … ∞   (أكبر = أقرب)
```

- = **الاتجاه × الطول**. لو vector طويل (مثلاً item popular) ياخد score أعلى.
- مستخدم في الـ **recommendation systems** (Maximum Inner Product Search — MIPS) وفي models متدربة عليه.
- **أسرع** حسابياً (مفيش قسمة ولا جذر).

## الـ 3 مع بعض في كود

```python
import numpy as np

a = np.array([3.0, 4.0])
b = np.array([6.0, 8.0])      # same direction as a, twice as long
c = np.array([4.0, -3.0])     # perpendicular to a

def cosine(x, y):
    return float(x @ y / (np.linalg.norm(x) * np.linalg.norm(y)))

def euclidean(x, y):
    return float(np.linalg.norm(x - y))

def dot(x, y):
    return float(x @ y)

cosine(a, b), euclidean(a, b), dot(a, b)   # -> (1.0, 5.0, 50.0)   same direction, but 5 units apart
cosine(a, c), euclidean(a, c), dot(a, c)   # -> (0.0, 7.0710678118654755, 0.0)
```

`a` و `b` **نفس المعنى** بالنسبة لـ cosine (score = 1)، بس Euclidean شايفهم بعاد عن بعض بـ 5. ده بالظبط الفرق.

## إمتى النتايج بتختلف؟ (مثال الفواكه)

نفس الـ query ونفس الداتا — بس كل metric يرجّع **فاكهة مختلفة**. الـ vectors هنا 2 features: `[sweetness, size]`.

```python
import numpy as np

fruits = {
    "apple":      np.array([9.0, 3.0]),
    "cherry":     np.array([2.0, 0.5]),
    "banana":     np.array([3.0, 6.0]),
    "watermelon": np.array([20.0, 4.5]),
}
query = np.array([3.0, 1.0])      # a small, fairly sweet fruit

cos = {k: float(query @ v / (np.linalg.norm(query) * np.linalg.norm(v))) for k, v in fruits.items()}
l2 = {k: float(np.linalg.norm(query - v)) for k, v in fruits.items()}
ip = {k: float(query @ v) for k, v in fruits.items()}

max(cos, key=cos.get)   # -> 'apple'        exactly the same direction (3:1 ratio)
min(l2, key=l2.get)     # -> 'cherry'       closest point in space
max(ip, key=ip.get)     # -> 'watermelon'   biggest vector wins
```

| Metric | الـ winner | ليه |
|---|---|---|
| Cosine | apple | نفس **النسبة** بين الـ features بالظبط، حتى لو أكبر بـ 3 مرات |
| Euclidean | cherry | أقرب **نقطة** فعلاً |
| Dot product | watermelon | أكبر **طول** — الـ magnitude بتكسب |

## الـ normalization بتوحّدهم

لو عملت **normalize** لكل الـ vectors (طول = 1):

- dot product = cosine بالظبط.
- وترتيب Euclidean = نفس ترتيب cosine (لأن `‖a−b‖² = 2 − 2·cos`).

```python
import numpy as np

a = np.array([3.0, 4.0]); b = np.array([1.0, 7.0])
an, bn = a / np.linalg.norm(a), b / np.linalg.norm(b)

cos = float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))
round(float(an @ bn), 6) == round(cos, 6)                           # -> True   dot of unit vectors = cosine
round(float(np.linalg.norm(an - bn) ** 2), 6) == round(2 - 2 * cos, 6)   # -> True
```

عشان كده الـ practice الشائع: **normalize الـ embeddings واستخدم dot product** (أسرع) — والنتيجة نفس cosine.

## تختار إيه؟

| الموقف | Metric |
|---|---|
| Text embeddings (sentence-transformers، OpenAI…) | **Cosine** (أو dot على vectors متعملها normalize) |
| الـ model card بيقول metric معين | **استخدم اللي الـ model اتدرب عليه** — دي أهم قاعدة |
| Recommendations / popularity مهمة | Dot product |
| Features رقمية ليها وحدات وscale معنى | Euclidean (بعد scaling) |

!!! warning "الـ metric بيتحدد وقت إنشاء الـ index"
    في أغلب الـ DBs (Qdrant `distance`، Milvus `metric_type`، Chroma `space`، pgvector operator class) الـ metric جزء من الـ index. تغييره = **rebuild للـ index**.

## Exercises

**1.** احسب cosine و Euclidean و dot لـ `a = [1, 0]` و `b = [0, 2]`.

??? success "Solution"

    ```python
    import numpy as np

    a, b = np.array([1.0, 0.0]), np.array([0.0, 2.0])
    float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))   # -> 0.0   perpendicular
    round(float(np.linalg.norm(a - b)), 4)                   # -> 2.2361
    float(a @ b)                                             # -> 0.0
    ```

**2.** في recommendation system، الـ item embeddings الـ popular طولها أكبر. لو عايز الـ popularity تأثر على الترتيب، تستخدم أنهي metric؟ ولو مش عايزها تأثر؟

??? success "Solution"
    Dot product (الطول بيدخل في الـ score). لو مش عايزها تأثر: cosine (أو normalize الـ vectors واستخدم dot).

**3.** الـ vector DB بتقول `distance = 0.12` بـ cosine. يعني الـ similarity كام؟

??? success "Solution"
    أغلب الـ DBs بتستخدم cosine distance = 1 − cosine similarity، فالـ similarity = 0.88. بس اتأكد من الـ docs بتاعة الـ DB: بعضها بيرجّع similarity على طول (أكبر = أقرب) والبعض distance (أصغر = أقرب).

## Quick recap

- [x] **Cosine** = الاتجاه بس (default للـ text)؛ **L2** = المسافة؛ **dot** = اتجاه × طول.
- [x] نفس الداتا ممكن تدّي **winner مختلف** حسب الـ metric.
- [x] Normalize ← dot = cosine، وترتيب L2 = ترتيب cosine.
- [x] استخدم الـ metric اللي الـ embedding model اتدرب عليه، وحدده وقت إنشاء الـ index.

## Resources

- Pinecone Learn — [Vector Similarity Explained](https://www.pinecone.io/learn/vector-similarity/)
- Weaviate docs — [Distance metrics](https://weaviate.io/developers/weaviate/config-refs/distances)
- sentence-transformers — [Semantic search & normalization](https://sbert.net/examples/sentence_transformer/applications/semantic-search/README.html)

Previous: [Embeddings](02-embeddings.md) · Next: [Querying](05-querying.md)

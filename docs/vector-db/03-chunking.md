---
tags:
  - Vector databases
  - GenAI
  - RAG
  - Chunking
---

# Chunking & Metadata

في الـ RAG، **جودة الـ chunks بتأثر على الإجابة أكتر من نوع الـ database نفسها**. لو الـ chunk اللي فيه الإجابة اتقطع نصين، أو اتدفن جوه chunk ضخم بيتكلم في 5 مواضيع، مفيش index هيلحقك.

## ليه الـ size مهم؟

| Chunk كبير أوي | Chunk صغير أوي |
|---|---|
| المعنى بيتخفف — الـ vector بقى "متوسط" مواضيع كتير | السياق بيضيع — "الرسوم 50 دولار" من غير ما تعرف رسوم إيه |
| بيتقطع لو أطول من max input بتاع الـ model | الإجابة بتتوزع على chunks كتير |
| tokens أكتر في الـ prompt = تكلفة و latency | vectors أكتر = memory وsearch أكتر |

**نقطة بداية معقولة:** ~200–500 token لكل chunk، و overlap ~10–20%. وبعدين **قيس** بالـ eval set (في [الـ RAG Lab](09-rag-lab.md)) وغيّر — مفيش رقم سحري.

## Strategies

### 1. Fixed size + overlap

أبسط حاجة: نافذة ثابتة بتتحرك، وكل chunk بيشارك جزء مع اللي قبله علشان مفيش جملة تتقطع من غير ما تبان كاملة في واحد منهم.

```python
def chunk_words(text, size=40, overlap=10):
    words = text.split()
    step = size - overlap
    return [" ".join(words[i:i + size]) for i in range(0, max(len(words) - overlap, 1), step)]

chunks = chunk_words(" ".join(f"w{i}" for i in range(100)))
[(c.split()[0], c.split()[-1]) for c in chunks]   # -> [('w0', 'w39'), ('w30', 'w69'), ('w60', 'w99')]
```

**عيبه:** مش فاهم الـ structure — ممكن يقطع في نص جدول أو نص جملة.

### 2. Recursive splitting

حاول تقطع على **أكبر فاصل طبيعي** الأول (فقرة `\n\n`)، ولو الحتة لسه كبيرة انزل لفاصل أصغر (سطر، جملة، كلمة). ده اللي بيعمله `RecursiveCharacterTextSplitter` في LangChain.

```python
def recursive_split(text, max_chars=120, seps=("\n\n", "\n", ". ", " ")):
    if len(text) <= max_chars:
        return [text]
    for sep in seps:
        parts = text.split(sep)
        if len(parts) > 1:
            chunks, current = [], ""
            for part in parts:
                candidate = current + sep + part if current else part
                if len(candidate) <= max_chars:
                    current = candidate
                else:
                    if current:
                        chunks.append(current)
                    current = part
            if current:
                chunks.append(current)
            return [c for chunk in chunks for c in recursive_split(chunk, max_chars, seps)]
    return [text[i:i + max_chars] for i in range(0, len(text), max_chars)]

doc = ("Cabin baggage is 7 kg. One personal item is allowed.\n\n"
       "Pets up to 8 kg travel in the cabin. The carrier must fit under the seat.\n\n"
       "Refunds take 14 business days.")
[len(c) for c in recursive_split(doc, max_chars=80)]   # -> [52, 73, 30]   one chunk per paragraph
```

### 3. Structure-aware (by headings)

لو الـ docs منظمة (Markdown، HTML، policies، wiki)، قطّع على الـ **headings** وخلي عنوان الـ section جزء من الـ metadata:

```python
import re

def split_markdown(md):
    sections, title, lines = [], "intro", []
    for line in md.splitlines():
        m = re.match(r"^#{1,3}\s+(.*)", line)
        if m:
            if lines:
                sections.append({"section": title, "text": "\n".join(lines).strip()})
            title, lines = m.group(1), []
        else:
            lines.append(line)
    if lines:
        sections.append({"section": title, "text": "\n".join(lines).strip()})
    return [s for s in sections if s["text"]]

md = "# Baggage\nCabin bag 7 kg.\n## Excess\nPaid per kg.\n# Pets\nCats up to 8 kg in cabin."
[s["section"] for s in split_markdown(md)]   # -> ['Baggage', 'Excess', 'Pets']
```

ده عادةً **أحسن default** للـ documentation — والـ section الكبير تقطعه بعد كده بـ recursive.

### 4. Semantic chunking

تعمل embedding لكل **جملة**، وتقطع لما الـ similarity بين جملتين ورا بعض **تنزل** (يعني الموضوع اتغير). أدق، بس أغلى (embedding لكل جملة وقت الـ ingestion).

```python
import numpy as np

sentences = ["Cabin bag is 7 kg.", "Personal item is free.", "Cats travel in the cabin.", "Dogs need a carrier."]
emb = np.array([[0.9, 0.1], [0.8, 0.3], [0.1, 0.9], [0.2, 0.95]])     # toy sentence embeddings
emb = emb / np.linalg.norm(emb, axis=1, keepdims=True)

sims = (emb[:-1] * emb[1:]).sum(axis=1)          # similarity of each sentence with the next
breaks = np.flatnonzero(sims < 0.8) + 1          # topic changes where similarity drops
breaks.tolist()                                  # -> [2]
[" ".join(s) for s in np.split(np.array(sentences), breaks)]
# -> ['Cabin bag is 7 kg. Personal item is free.', 'Cats travel in the cabin. Dogs need a carrier.']
```

### 5. Parent–child (small-to-big)

اعمل embedding لـ chunks **صغيرة** (دقيقة في الـ matching)، بس لما واحدة تطلع في النتايج، ابعت للـ LLM الـ **parent** بتاعها (الـ section الكامل) علشان السياق. تخزن `parent_id` في الـ metadata.

### 6. Contextual chunk headers

قبل الـ embedding، زوّد على كل chunk **سطر سياق**: اسم الـ document والـ section. chunk زي *"The fee is 50 USD"* لوحده ملوش معنى؛ *"Airline policy › Changes: The fee is 50 USD"* بقى واضح. Anthropic عملت نسخة أقوى من الفكرة دي اسمها **Contextual Retrieval** (الـ LLM بيكتب سياق لكل chunk) وقللت الـ retrieval failures بشكل كبير في تجاربهم.

```python
chunk = {"doc": "Airline policy", "section": "Changes", "text": "The fee is 50 USD plus fare difference."}
f"{chunk['doc']} › {chunk['section']}: {chunk['text']}"   # -> 'Airline policy › Changes: The fee is 50 USD plus fare difference.'
```

خزّن الـ text الأصلي للعرض، واعمل embedding للنسخة اللي فيها الـ header.

### Tables, code & PDFs

- **جداول:** متقطعهاش في النص؛ يا تخليها chunk واحد، يا تحول كل row لجملة فيها أسماء الـ columns.
- **Code:** قطّع على functions / classes، مش على عدد حروف.
- **PDFs:** الـ text extraction هو المشكلة الحقيقية (columns، headers، صور). استخدم layout-aware parsers زي [Unstructured](https://docs.unstructured.io/) أو [Docling](https://github.com/docling-project/docling)، وOCR للـ scanned docs.

## Metadata design

الـ metadata هي اللي بتخليك تعمل **filtering، citations، updates، وsecurity**. صمّمها من الأول:

| Field | ليه |
|---|---|
| `chunk_id` | **deterministic** (hash من doc + position) علشان الـ upsert يبقى idempotent |
| `doc_id` | تمسح / تحدّث كل chunks الـ document مرة واحدة |
| `source`, `url`, `page`, `section` | **citations** — الـ user يشوف الإجابة جت منين |
| `lang` | filter باللغة، أو تختار embedding model |
| `updated_at`, `version` | freshness، تفضّل الأحدث، تمسح القديم |
| `tenant_id`, `acl` / `allowed_groups` | **security**: كل user يشوف بس اللي من حقه |
| `content_hash` | تعرف الـ chunk اتغير ولا لأ (متعملش re-embed على الفاضي) |
| `embedding_model` | تعرف الـ vector ده اتعمل بأنهي model |

```python
import hashlib

def chunk_id(doc_id, position):
    return hashlib.sha256(f"{doc_id}:{position}".encode()).hexdigest()[:16]

chunk_id("policy-baggage", 0) == chunk_id("policy-baggage", 0)   # -> True    same input → same id → upsert overwrites
chunk_id("policy-baggage", 0) == chunk_id("policy-baggage", 1)   # -> False
```

### لما document يتحدث

1. احسب `content_hash` لكل chunk جديد.
2. **امسح** كل chunks الـ `doc_id` ده اللي مش موجودة في النسخة الجديدة (وإلا هيفضل فيه chunks "أشباح" من النسخة القديمة).
3. اعمل **upsert** للي اتغير بس (hash مختلف).

## Exercises

**1.** عندك policy document فيها 30 section، وكل section 2–3 فقرات. أنهي chunking strategy تبدأ بيها؟

??? success "Solution"
    Structure-aware (by headings)، والـ sections الطويلة تتقطع recursive. وزود contextual header (اسم الـ doc + الـ section) قبل الـ embedding.

**2.** اكتب function بترجع chunks من غير overlap لو `overlap=0`. هل `chunk_words` اللي فوق بتشتغل صح؟

??? success "Solution"

    ```python
    def chunk_words(text, size=40, overlap=10):
        words = text.split()
        step = size - overlap
        return [" ".join(words[i:i + size]) for i in range(0, max(len(words) - overlap, 1), step)]

    chunks = chunk_words(" ".join(f"w{i}" for i in range(100)), size=50, overlap=0)
    [(c.split()[0], c.split()[-1]) for c in chunks]   # -> [('w0', 'w49'), ('w50', 'w99')]
    ```

**3.** الـ user سأل عن "رسوم تغيير الحجز"، والـ chunk اللي رجع فيه بس *"The fee is 50 USD"*. الـ LLM مش متأكد ده رسوم إيه. تصلّح إيه؟

??? success "Solution"
    Contextual chunk headers (زوّد "Changes:" قبل الـ text)، أو parent–child (ابعت الـ section كله)، أو كبّر الـ chunk / زوّد الـ overlap.

**4.** حدّثت document، ولقيت الـ RAG بيرجّع إجابات من النسخة القديمة والجديدة مع بعض. السبب؟

??? success "Solution"
    الـ chunks القديمة ما اتمسحتش. لازم delete by `doc_id` (أو للـ chunks اللي مش في النسخة الجديدة) قبل / مع الـ upsert، وIDs deterministic.

## Quick recap

- [x] ابدأ بـ ~200–500 token + overlap 10–20%، و**قيس** بـ eval set.
- [x] Structure-aware للـ docs المنظمة؛ recursive للباقي؛ semantic لما الدقة تستاهل التكلفة.
- [x] Parent–child و contextual headers بيرجّعوا السياق اللي الـ chunk الصغير بيضيّعه.
- [x] Metadata: deterministic IDs، `doc_id`، citations، lang، timestamps، **ACL / tenant**، content hash.
- [x] Update = delete القديم + upsert الجديد.

## Resources

- Anthropic — [Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)
- LangChain docs — [Text splitters](https://python.langchain.com/docs/concepts/text_splitters/)
- Pinecone Learn — [Chunking Strategies for LLM Applications](https://www.pinecone.io/learn/chunking-strategies/)
- [Unstructured](https://docs.unstructured.io/) و [Docling](https://github.com/docling-project/docling) — parsing PDFs / Office docs

Previous: [Embeddings](02-embeddings.md) · Next: [Similarity Metrics](04-similarity.md)

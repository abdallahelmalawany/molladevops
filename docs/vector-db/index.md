---
tags:
  - Vector databases
  - GenAI
---

# Vector Databases for GenAI

كورس مختصر عن الـ **Vector Databases** — الحاجة اللي قاعدة ورا أي **RAG** أو chatbot بيرد من الـ documents بتاعتك، وورا الـ semantic search والـ recommendations.

الشرح هنا **مكس مصري + English**: الكلام بالمصري، والـ technical terms فضلت بالإنجليزي زي ما هتقابلها في الشغل والـ docs.

!!! note "المصادر"
    اتبنى على outline كورس [KodeKloud – Vector Database for GenAI](https://notes.kodekloud.com/docs/Vector-Database-for-GenAI) بعد ما شلنا الكلام الكتير والتكرار، واتكمّل من مصادر أقوى: الـ HNSW paper، الـ Faiss docs، Pinecone Learn، وdocs الـ Qdrant / Weaviate / Milvus / pgvector / Chroma. كل الـ Python code اتشغّل فعلاً (Faiss 1.16، Chroma 1.5، NumPy 2.5).

## الكورس ماشي إزاي

```mermaid
flowchart LR
    A["1. What & why<br/>vector DB in GenAI"] --> B["2. Embeddings<br/>data → vectors"]
    B --> C["3. Similarity<br/>cosine · L2 · dot"]
    C --> D["4. Querying<br/>kNN · ANN · filters · hybrid"]
    D --> E["5. Internals<br/>IVF · HNSW · quantization"]
    E --> F["6. Landscape<br/>which DB to pick"]
    F --> G["7. Cheat sheet<br/>& interview Qs"]
```

| # | Page | هتطلع منها بإيه |
|---|------|-----------------|
| 1 | [Vector Databases & GenAI](01-intro.md) | يعني إيه vector DB، ودورها في RAG، والفرق بينها وبين SQL / NoSQL |
| 2 | [Embeddings](02-embeddings.md) | إزاي text / image / audio يتحولوا لـ vectors، وتختار embedding model إزاي |
| 3 | [Similarity Metrics](03-similarity.md) | cosine vs Euclidean vs dot product — وإمتى النتايج بتختلف |
| 4 | [Querying](04-querying.md) | exact kNN vs ANN، metadata filtering، hybrid search، وdemo بـ Chroma |
| 5 | [Indexing & Internals](05-internals.md) | Flat، IVF، **HNSW**، quantization (SQ / PQ / binary)، index maintenance |
| 6 | [The Landscape](06-landscape.md) | Pinecone، Weaviate، Milvus، Qdrant، Chroma، pgvector… وتختار إزاي |
| 7 | [Cheat Sheet & Interview Questions](07-cheatsheet.md) | مراجعة في صفحة واحدة |

## Prerequisites

- Python أساسيات، وشوية [NumPy](../numpy/index.md).
- لو عايز الخلفية الرياضية: [dot product و vectors](../ml-course/03-environment-numpy-linear-algebra.md#3-linear-algebra-refresher-18) من كورس الـ ML.

```bash
pip install numpy faiss-cpu chromadb sentence-transformers
```

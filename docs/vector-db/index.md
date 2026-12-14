---
tags:
  - Vector databases
  - GenAI
---

# Vector Databases for GenAI

كورس مختصر عن الـ **Vector Databases** — الحاجة اللي قاعدة ورا أي **RAG** أو chatbot بيرد من الـ documents بتاعتك، وورا الـ semantic search والـ recommendations.

الشرح هنا **مكس مصري + English**: الكلام بالمصري، والـ technical terms فضلت بالإنجليزي زي ما هتقابلها في الشغل والـ docs.

!!! note "المصادر"
    اتبنى على outline كورس [KodeKloud – Vector Database for GenAI](https://notes.kodekloud.com/docs/Vector-Database-for-GenAI) بعد ما شلنا الكلام الكتير والتكرار، واتكمّل من مصادر أقوى: الـ HNSW paper، الـ Faiss docs، Pinecone Learn، وdocs الـ Qdrant / Weaviate / Milvus / pgvector / Chroma. كل الـ Python code اتشغّل فعلاً (Faiss 1.16، Chroma 1.5، Qdrant client 1.20، scikit-learn 1.9، NumPy 2.5) — ما عدا الـ blocks اللي بتنزّل models من Hugging Face.

## الكورس ماشي إزاي

```mermaid
flowchart LR
    subgraph F["Foundations"]
        A["1. What & why"] --> B["2. Embeddings"] --> C["3. Chunking"] --> D["4. Similarity"]
    end
    subgraph S["Search & internals"]
        E["5. Querying"] --> G["6. HNSW · IVF · PQ"] --> H["7. Landscape"]
    end
    subgraph P["Production & practice"]
        I["8. Production & Ops"] --> J["9. RAG Lab + Eval"] --> K["10. Cheat sheet"]
    end
    D --> E
    H --> I
```

| # | Page | هتطلع منها بإيه |
|---|------|-----------------|
| 1 | [Vector Databases & GenAI](01-intro.md) | يعني إيه vector DB، ودورها في RAG، والفرق بينها وبين SQL / NoSQL |
| 2 | [Embeddings](02-embeddings.md) | text / image / audio → vectors، وتختار embedding model إزاي (عربي!) |
| 3 | [Chunking & Metadata](03-chunking.md) | تقسم الـ docs إزاي، contextual headers، parent–child، وتصميم الـ metadata |
| 4 | [Similarity Metrics](04-similarity.md) | cosine vs Euclidean vs dot product — وإمتى النتايج بتختلف |
| 5 | [Querying](05-querying.md) | exact kNN vs ANN، filtering، hybrid search (RRF)، re-ranking، demo بـ Chroma |
| 6 | [Indexing & Internals](06-internals.md) | Flat، IVF، **HNSW**، quantization، recall vs speed chart، index maintenance |
| 7 | [The Landscape](07-landscape.md) | Pinecone، Weaviate، Milvus، Qdrant، Chroma، pgvector… وتختار إزاي |
| 8 | [Production & Ops](08-production-ops.md) | Qdrant على K8s، capacity planning، blue/green re-embedding، backups، monitoring، **security** |
| 9 | [RAG Lab & Evaluation](09-rag-lab.md) | lab كامل + recall@k / MRR / nDCG + تقييم الإجابات + eval في الـ CI |
| 10 | [Cheat Sheet & Interview Questions](10-cheatsheet.md) | مراجعة في صفحة واحدة + interview questions |

كل صفحة فيها **exercises بحلول مستخبية** و Quick recap و resources.

!!! tip "لو وقتك ضيق"
    - **مراجعة سريعة قبل interview:** [Cheat Sheet](10-cheatsheet.md).
    - **هتبني RAG دلوقتي:** [Chunking](03-chunking.md) ← [Querying](05-querying.md) ← [RAG Lab](09-rag-lab.md).
    - **هتشغّل vector DB في production:** [Internals](06-internals.md) ← [Production & Ops](08-production-ops.md).

## Prerequisites

- Python أساسيات، وشوية [NumPy](../numpy/index.md).
- لو عايز الخلفية الرياضية: [dot product و vectors](../ml-course/03-environment-numpy-linear-algebra.md#3-linear-algebra-refresher-18) من كورس الـ ML.

```bash
pip install numpy scikit-learn faiss-cpu chromadb qdrant-client sentence-transformers
```

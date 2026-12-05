# 🗺️ Information Storage & Retrieval (ISR) — Complete Study Roadmap

This folder contains structured, exam-focused study notes for the entire ISR syllabus—each with ELI5 → technical explanations, intuition, key formulas/algorithms, step-by-step worked numerical examples, quick revision bullets, and solved practice questions.

## Learning Sequence

| Module | Topic # | Topic | Study File | Key Core Idea |
| :--- | :---: | :--- | :--- | :--- |
| **Module 1: Indexing Foundations** | **1** | **Inverted Index & Positional Index** | [01_Inverted_Index_and_Positional_Index.md](./01_Inverted_Index_and_Positional_Index.md) | Map terms → sorted doc/position lists for fast keyword & phrase search |
| | **2** | **Index Compression & Hashing** | [02_Index_Compression_and_Hashing.md](./02_Index_Compression_and_Hashing.md) | Shrink dictionary/postings (Gap, VB, Elias Gamma) & $O(1)$ hashing |
| **Module 2: Classical IR Models** | **3** | **IR Models: Basic Concepts** | [03_IR_Models_Basic_Concepts.md](./03_IR_Models_Basic_Concepts.md) | Formal 4-tuple `[D, Q, F, R]`, relevance & evaluation (P, R, MAP, NDCG) |
| | **4** | **Boolean Model** | [04_Boolean_Model.md](./04_Boolean_Model.md) | Exact-match set retrieval via `AND`, `OR`, `NOT` (no ranking) |
| | **5** | **Vector Space Model** | [05_Vector_Space_Model.md](./05_Vector_Space_Model.md) | Ranked retrieval using TF-IDF vectors & Cosine Similarity |
| | **6** | **Probabilistic Model** | [06_Probabilistic_Model.md](./06_Probabilistic_Model.md) | Probability Ranking Principle, BIM & Okapi BM25 |
| | **7** | **Language Models for IR** | [07_Language_Models_for_IR.md](./07_Language_Models_for_IR.md) | Query Likelihood Model with Jelinek–Mercer & Dirichlet smoothing |
| **Module 3: ML Ranking** | **8** | **Learning to Rank (LTR)** | [08_Learning_to_Rank.md](./08_Learning_to_Rank.md) | Pointwise, Pairwise (RankNet/LambdaMART) & Listwise ML ranking |
| **Module 4: Modern Neural IR** | **9** | **Neural Ranking Models (BERT-based)** | [09_Neural_Ranking_Models_BERT.md](./09_Neural_Ranking_Models_BERT.md) | Cross-Encoders, Bi-Encoders, ColBERT & multi-stage reranking |
| | **10** | **Dense Retrieval & Vector Search** | [10_Dense_Retrieval_and_Vector_Search.md](./10_Dense_Retrieval_and_Vector_Search.md) | Dense embeddings, ANN indexes (HNSW, IVF, PQ) & Hybrid RRF search |
| **All Modules** | **—** | **Revision Sheets & Mini Quizzes** | [11_Revision_Sheets_and_Quizzes.md](./11_Revision_Sheets_and_Quizzes.md) | Condensed formula sheets, cross-topic connections & solved quizzes |

## How the Topics Connect (Big Picture)

```text
Raw Documents
   │
   ▼  [Topics 1–2: Indexing & Compression]
Fast, Compressed Inverted / Positional Index + Hash Dictionary
   │
   ▼  [Topics 3–7: Classical Retrieval & First-Stage Scoring]
Candidate Retrieval (Boolean → TF-IDF / BM25 / Language Models)
   │
   ▼  [Topics 8–9: Machine-Learned & Neural Reranking]
Multi-Feature Reranking (LTR) & Deep Semantic Reranking (BERT Cross-Encoder)
   │
   ▼  [Topic 10: Dense Retrieval & Vector ANN + Hybrid]
Semantic Vector Search (Bi-Encoder + HNSW/IVF) fused with Sparse BM25
```

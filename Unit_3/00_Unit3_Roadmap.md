# 🗺️ Unit III • Query Processing & Intelligent Search — Study Roadmap

This folder contains complete, exam-ready study notes for **Unit III: Query Processing & Intelligent Search**, with ELI5 → deeper technical explanations, real-world intuition, formulas/algorithms, worked numerical examples, quick revision bullets, and solved practice questions.

## Learning Sequence

| Order | Topic | Study File | Focus Area |
| :---: | :--- | :--- | :--- |
| **1** | **Query Formulation & Query Expansion** | [01_Query_Formulation_and_Query_Expansion.md](./01_Query_Formulation_and_Query_Expansion.md) | Formulation gap, global (WordNet/co-occurrence) & local expansion, query drift |
| **2** | **Relevance Feedback & Pseudo-Relevance Feedback** | [02_Relevance_Feedback_and_Pseudo_Relevance_Feedback.md](./02_Relevance_Feedback_and_Pseudo_Relevance_Feedback.md) | Explicit RF, Rocchio algorithm ($\alpha, \beta, \gamma$), Blind PRF & RM3 |
| **3** | **Query Optimization** | [03_Query_Optimization.md](./03_Query_Optimization.md) | Merge order, skips, Champion Lists, TAAT vs. DAAT, WAND / BMW & caching |
| **4** | **Pattern & Structural Queries** | [04_Pattern_and_Structural_Queries.md](./04_Pattern_and_Structural_Queries.md) | Wildcards, Permuterm & $k$-gram indexes, XML/XPath & fielded queries |
| **5** | **Fuzzy Search & Approximate Matching** | [05_Fuzzy_Search_and_Approximate_Matching.md](./05_Fuzzy_Search_and_Approximate_Matching.md) | Edit distance (Levenshtein/Damerau), Soundex, BK-trees & noisy channel |
| **6** | **Cross-Language Information Retrieval (CLIR)** | [06_Cross_Language_Information_Retrieval_CLIR.md](./06_Cross_Language_Information_Retrieval_CLIR.md) | Query/doc translation, transliteration & multilingual embeddings (LaBSE/XLM-R) |
| **7** | **Conversational Search, Voice & NL QA** | [07_Conversational_Search_Voice_and_NL_QA.md](./07_Conversational_Search_Voice_and_NL_QA.md) | Multi-turn rewriting, ASR voice errors, extractive & generative QA |
| **8** | **Context-Aware & Intent-Aware Search** | [08_Context_Aware_and_Intent_Aware_Search.md](./08_Context_Aware_and_Intent_Aware_Search.md) | Broder's taxonomy, spatio-temporal context & xQuAD diversification |
| **—** | **Unit III Master Revision Sheets & Mini Quizzes** | [09_Unit3_Revision_Sheets_and_Quizzes.md](./09_Unit3_Revision_Sheets_and_Quizzes.md) | Formula cheat sheet, topic connections & solved quizzes |

## How Unit III Topics Connect (Intelligent Query Lifecycle)

```text
User Input (Typed, Voice, Multi-Turn, or Cross-Lingual)
   │
   ├──► [7] Conversational Rewrite / Voice ASR Cleanup / NL QA Intent
   ├──► [6] Cross-Language Translation / Multilingual Embedding
   ├──► [8] Context & Intent Classification (Nav / Info / Trans + Location/Time)
   │
   ▼
Query Cleaning & Transformation
   ├──► [5] Fuzzy / Approximate Spelling Correction (Levenshtein, Soundex)
   ├──► [4] Wildcard / Structural Parsing (Permuterm, k-grams, Fields/XPath)
   └──► [1–2] Query Expansion & Relevance Feedback (WordNet, Rocchio, PRF/RM3)
   │
   ▼
[3] Query Optimization Engine (Smallest-df, Skip Pointers, WAND/BMW, Caching)
   └─► Retrieves & diversifies (xQuAD) top-k results in milliseconds!
```

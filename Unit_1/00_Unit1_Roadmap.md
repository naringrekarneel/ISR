# 🗺️ Unit I • Introduction to Information Retrieval — Study Roadmap

This folder contains complete, exam-ready study notes for **Unit I: Introduction to Information Retrieval**, with ELI5 → deeper technical explanations, real-world intuition, formulas/algorithms, worked numerical examples, quick revision bullets, and solved practice questions.

## Learning Sequence

| Order | Topic | Study File | Focus Area |
| :---: | :--- | :--- | :--- |
| **1** | **Basic Concepts & IR vs. Data Retrieval** | [01_IR_vs_Data_Retrieval_and_Basic_Concepts.md](./01_IR_vs_Data_Retrieval_and_Basic_Concepts.md) | Unstructured vs. structured search, relevance, info need vs. query |
| **2** | **IR System Architecture & Pipeline** | [02_IR_System_Architecture_and_Pipeline.md](./02_IR_System_Architecture_and_Pipeline.md) | Offline indexing & online querying pipelines, logical doc views |
| **3** | **Text Processing (Tokenization, Stemming, Lemmatization)** | [03_Text_Processing_Tokenization_Stemming_Lemmatization.md](./03_Text_Processing_Tokenization_Stemming_Lemmatization.md) | Normalization, stop words, Porter stemmer vs. morphological lemmas |
| **4** | **Index Term Weighting (TF-IDF & Probabilistic)** | [04_Index_Term_Weighting_TF_IDF_and_Probabilistic.md](./04_Index_Term_Weighting_TF_IDF_and_Probabilistic.md) | Luhn's curve, TF variants, IDF, TF-IDF & RSJ probabilistic weights |
| **5** | **Clustering & Similarity Measures** | [05_Clustering_and_Similarity_Measures.md](./05_Clustering_and_Similarity_Measures.md) | Cosine, Euclidean, Jaccard, Dice; $K$-Means & Agglomerative clustering |
| **6** | **Neural Text Representations & Word Embeddings** | [06_Neural_Text_Representations_and_Word_Embeddings.md](./06_Neural_Text_Representations_and_Word_Embeddings.md) | One-hot vs. Word2Vec (CBOW/Skip-gram), GloVe, FastText & BERT |
| **7** | **Semantic Similarity Basics** | [07_Semantic_Similarity_Basics.md](./07_Semantic_Similarity_Basics.md) | WordNet (Wu–Palmer), dense vector cosine, Soft Cosine & WMD |
| **—** | **Unit I Master Revision Sheets & Mini Quizzes** | [08_Unit1_Revision_Sheets_and_Quizzes.md](./08_Unit1_Revision_Sheets_and_Quizzes.md) | Formula cheat sheet, topic connections & solved quizzes |

## How Unit I Connects Everything

```text
[1] IR vs. Data Retrieval (Why fuzzy, ranked search differs from SQL)
         │
         ▼
[2] IR System Architecture & Pipeline (Offline Indexing + Online Querying)
         │
         ▼
[3] Text Processing (Tokenize → Stopwords → Stem / Lemmatize)
         │
         ├──► [4] Sparse Term Weighting (TF-IDF & Probabilistic RSJ)
         │           │
         │           ▼
         └──► [5] Similarity & Clustering (Cosine, Jaccard, K-Means)
                     │
                     ▼
              [6–7] Neural Embeddings (Word2Vec / BERT) & Semantic Similarity
                     └─► Bridges synonymy & polysemy beyond exact word overlap!
```

# Unit I • Topic 2: IR System Architecture & Pipeline

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Think of a search engine like a giant modern library with **two teams**:
- **Back-Room Team (Offline Indexing Pipeline):** Receives new books, cleans and stamps them, removes filler words, builds a super-fast **back-of-the-book index**, and locks the index into shelves *before any visitor arrives*.
- **Front-Desk Team (Online Query Pipeline):** Greets a visitor, cleans their question the exact same way, checks the index, scores and sorts matching books from best to worst, and improves results if the visitor says *"Show me more like #2!"* (**Feedback**).

### Deeper Technical Level
An **IR System Architecture** separates **offline index construction** (throughput-oriented) from **online query processing** (latency-oriented, typically $< 50\text{--}200\text{ ms}$). Every document passes through a consistent **logical view transformation** before entering the index, and every incoming query undergoes symmetric preprocessing before hitting the **Ranking / Matching Engine**.

---

## 2. Real-World Intuition & Key Architectural Principles

- **Why Symmetric Preprocessing Is Non-Negotiable:**
  If the offline indexer stems `"running"` $\to$ `"run"` and lowercases `"Apple"` $\to$ `"apple"`, the online query pipeline **must run the exact same text processor** on `"Running"`! Otherwise `"Running"` will never match `"run"` in the dictionary!
- **Logical View of Documents (Baeza-Yates & Ribeiro-Neto):**
  A raw document goes from full raw text $\to$ extracted tokens $\to$ stop-word removal $\to$ stemming/lemmatization $\to$ compact **index terms** (or dense neural vectors). Removing non-content tokens shrinks storage while boosting efficiency.

---

## 3. Complete Architecture Diagram & Pipeline Stages

```text
=============================================================================
                   OFFLINE: DOCUMENT INDEXING PIPELINE
=============================================================================
[Document Collection / Web Crawl]
        |
        v
[1. Document Parser & Text Extraction]  (HTML/PDF -> plain text)
        |
        v
[2. Text Preprocessing]                 (Tokenize -> Lowercase -> Stopwords -> Stem/Lemma)
        |
        v
[3. Indexer & Term Weighting]           (Build Inverted/Positional Index + TF/IDF/BM25 stats)
        |
        v
====================> [ INDEX STORE (Dictionary + Postings) ] <====================
                                        ^
========================================|====================================
                   ONLINE: QUERY PROCESSING PIPELINE
=============================================================================
[User Information Need] -> [Query]      |
        |                               |
        v                               |
[4. Query Preprocessing]                |  (Symmetric tokenization & stemming!)
        |                               |
        v                               |
[5. Candidate Retrieval & Matching] ----+  (Fetch postings / Vector ANN candidates)
        |
        v
[6. Scoring & Ranking Engine]           (BM25 / LTR / Neural Reranker)
        |
        v
[7. SERP UI & Snippets] -> [User] -> [8. Relevance / Implicit Feedback Loop]
                                              |
                                              +--> Query Expansion / Reranking
```

### Stage-by-Stage Responsibilities
| Pipeline Stage | Offline or Online? | Primary Job |
| :--- | :---: | :--- |
| **1. Acquisition / Parsing** | Offline | Crawl/load raw HTML, PDF, JSON and extract clean text |
| **2. Text Operations** | Both (Symmetric) | Tokenization, normalization, stop-word removal, stemming/lemmatization |
| **3. Indexer** | Offline | Create Dictionary + Postings Lists + store `tf`, `df`, document lengths |
| **4. Query Parser** | Online | Parse operators (`AND`, quotes `""`), spell-check, apply same normalization |
| **5. Matcher / Retriever** | Online | Rapidly collect candidate docs via inverted index or vector ANN |
| **6. Ranker** | Online | Compute relevance scores (TF-IDF, BM25, LTR, BERT) and sort top-$k$ |
| **7. Presentation / UX** | Online | Generate query-biased snippets, facets, highlights |
| **8. Feedback Loop** | Online / Batch | Explicit (Rocchio) or implicit (clicks/dwell) signals refine future queries |

---

## 4. Step-by-Step Worked Pipeline Trace

Trace a document and a query through the complete pipeline:
- **Raw Document $D_1$:** `"<p>Information Retrieval Systems use Inverted Indexes!</p>"`
- **User Query $Q$:** `"inverted indexing"`

1. **Offline — Parsing:** Strip HTML `<p>...</p>` $\to$ `"Information Retrieval Systems use Inverted Indexes!"`.
2. **Offline — Text Processing:**
   - Tokenize & lowercase: `["information", "retrieval", "systems", "use", "inverted", "indexes"]`
   - Stop-word removal (keep all content words here) & Stemming: `["inform", "retriev", "system", "use", "invert", "index"]`
3. **Offline — Indexing:** Insert `(term, D1, tf, positions)` into the Inverted Index (`"invert" -> [D1]`, `"index" -> [D1]`, ...).
4. **Online — Query Processing:**
   - Tokenize & stem $Q$ symmetrically: `"inverted indexing"` $\to$ `["invert", "index"]`.
5. **Online — Candidate Retrieval:** Look up `"invert"` and `"index"` in Dictionary $\to$ fetch postings `[D1]`.
6. **Online — Scoring & Ranking:** Compute BM25/TF-IDF score for `D1`, sort top-$k$, generate highlighted snippet `"use **Inverted Indexes**"`, and display to user!

---

## 5. Quick Revision Bullets
- An IR system has two distinct pipelines: **Offline Indexing** (builds the index) and **Online Querying** (retrieves & ranks top-$k$ in milliseconds).
- **Symmetric preprocessing** is mandatory: documents and queries must undergo identical normalization and stemming.
- **Logical view** transforms raw noisy bytes into clean **index terms** (or dense embeddings).
- **Multi-stage ranking** separates fast candidate retrieval (inverted index) from deeper reranking (LTR / neural).
- **Feedback loops** (explicit Rocchio or implicit clicks) iteratively refine queries and models.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why does an IR system separate offline indexing from online query processing?**
- **Answer:** Parsing millions of raw PDFs/HTML pages and computing global statistics ($\text{df}_t$, $\text{avgdl}$, PageRank) takes hours—far too slow for a user waiting on a search bar. Doing heavy text extraction and index building **offline** lets the **online** pipeline answer queries in milliseconds using pre-built postings lists.

**Q2. What happens if the offline indexer applies Porter stemming, but the online query processor forgets to stem incoming queries?**
- **Answer:** Vocabulary mismatch! For example, the document word `"indexing"` is stored in the index under its stem `"index"`, while the unstemmed query `"indexing"` looks for `"indexing"` in the dictionary, finds zero matches, and misses all relevant documents!

**Q3. List the 4 main modules of the Online Query Processing pipeline in execution order.**
- **Answer:** (1) **Query Parsing & Preprocessing** (spell-check, tokenization, stemming) $\to$ (2) **Candidate Retrieval** (index lookup) $\to$ (3) **Scoring & Ranking** (BM25 / LTR / Neural) $\to$ (4) **Result Presentation & Feedback** (snippets, UI, click logging).

---

### Practical / Problem-Solving Question & Solution

**Q4. Trace the following raw document and query through a complete IR pipeline (HTML strip $\to$ lowercase $\to$ remove stop words `{a, the, is, for, of}` $\to$ simple suffix strip `-s`/`-ing`/`-ed`):**
- **Raw Doc 1:** `"<h1>A Guide for Searching Databases</h1>"`
- **Raw Doc 2:** `"<h1>Database Indexing Methods</h1>"`
- **Query:** `"searched database"`

**Step-by-Step Solution:**
1. **Parse HTML:**
   - Doc 1: `"A Guide for Searching Databases"`
   - Doc 2: `"Database Indexing Methods"`
2. **Lowercase & Tokenize:**
   - Doc 1: `["a", "guide", "for", "searching", "databases"]`
   - Doc 2: `["database", "indexing", "methods"]`
   - Query: `["searched", "database"]`
3. **Remove Stop Words (`a, for`):**
   - Doc 1: `["guide", "searching", "databases"]`
   - Doc 2: `["database", "indexing", "methods"]`
   - Query: `["searched", "database"]`
4. **Stem (`-s`, `-ing`, `-ed`):**
   - Doc 1 stems: `["guide", "search", "database"]`
   - Doc 2 stems: `["database", "index", "method"]`
   - Query stems: `["search", "database"]`
5. **Index Match & Ranking:**
   - Index entries: `"database" -> [D1, D2]`, `"search" -> [D1]`, `"index" -> [D2]`, ...
   - **Doc 1** matches **both** query stems (`search`, `database`); **Doc 2** matches only `database`.
   - **Final Rank:** **Doc 1 > Doc 2**.

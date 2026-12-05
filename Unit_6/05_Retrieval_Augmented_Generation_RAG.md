# Unit VI • Topic 5: Retrieval-Augmented Generation (RAG)

## 1. Simple Explanation

### ELI5 (Intuitive Level)
An LLM (like ChatGPT) is like a brilliant student taking a **closed-book exam** from memory: it knows tons of general trivia, **but** it doesn't know what happened *this morning*, can't see your company's private PDFs, and if it forgets a date, it confidently makes one up (**Hallucination**)!
**RAG (Retrieval-Augmented Generation)** turns that into an **open-book exam**: first, the search engine looks up the exact relevant pages from your trusted library; then, the LLM reads those retrieved pages and writes a clear answer **with footnotes/citations**!

### Deeper Technical Level
**Retrieval-Augmented Generation (RAG)** (Lewis et al., 2020) couples a **non-parametric external retrieval index** (BM25 / Dense Vector DB / Knowledge Graph) with a **parametric generative LLM**. Instead of relying purely on weights frozen during pre-training, the LLM conditions generation on dynamically retrieved evidence passages $C_k = \{d_1, \dots, d_k\}$:
$$P(y \mid q) \approx \prod_{i} P_{\text{LLM}}\!\bigl(y_i \mid q,\; C_k,\; y_{<i}\bigr)$$

---

## 2. Why Pure LLMs Need RAG (Exam Core!)

1. **Eliminates Hallucinations & Enables Grounding:** Constrains the LLM to cite retrieved facts rather than inventing plausible falsehoods.
2. **Solves Knowledge Cutoff (Real-Time Freshness):** Updating a document takes seconds in a Vector DB—retraining a 70B LLM costs millions!
3. **Private / Enterprise Data Access & ACL Security:** Enables Q&A over internal docs while enforcing **role-based access control (RBAC)** during retrieval.
4. **Verifiable Citations & Auditability:** Users can click source snippets to verify claims directly.

---

## 3. End-to-End RAG Architecture, Chunking & Evaluation

### A. Standard vs. Advanced RAG Pipeline
```text
[Offline Indexing]
Raw Docs (PDF/HTML) ─► [1. Chunking (Size + Overlap)] ─► [2. Embedder] ─► [Vector DB + BM25]

[Online Querying]
User Query q
   │
   ▼  (Advanced: Query Rewrite / HyDE Hypothetical Document Embedding)
[3. Hybrid Retriever] ──► Top-50 Candidate Chunks
   │
   ▼  (Advanced: Cross-Encoder Reranker)
[4. Top-k Evidence Chunks] ──► [5. Prompt Assembly + Citation Rules] ──► [6. LLM Answer]
```

### B. Document Chunking Strategies (Critical Engineering Lever!)
- **Why Chunking Matters:** Embedding an entire 50-page PDF into 1 vector blurs every topic (**loss of granularity**); embedding 1 single sentence loses surrounding context!
- **Strategies:**
  1. **Fixed-Size with Overlap:** e.g., `512` tokens with `50–100` token overlap (prevents cutting sentences/ideas cleanly in half!).
  2. **Recursive / Semantic Chunking:** Split along Markdown headings, paragraphs, or embedding-similarity drops.
  3. **Parent–Child (Small-to-Big) Retrieval:** Index crisp small child chunks (128 tokens) for sharp retrieval accuracy, then pass the larger parent section (512 tokens) to the LLM for rich context!

### C. Advanced RAG Optimizations
- **HyDE (Hypothetical Document Embeddings):** Ask the LLM to draft a fake ideal answer first, embed that hypothetical answer, and search the Vector DB for real docs matching its embedding (bridges short-question vs. long-answer phrasing gap!).
- **Multi-Stage Reranking:** Hybrid BM25 + Dense fetches top-50 $\to$ BERT Cross-Encoder narrows to top-5 (fixes the **"Lost in the Middle"** phenomenon where LLMs ignore evidence buried mid-prompt!).
- **Self-RAG / Agentic RAG:** LLM dynamically decides *whether* to retrieve, critiques whether retrieved chunks are actually relevant, and runs extra searches if evidence is insufficient.

### D. RAG Evaluation (RAGAS Triad — Must-Know!)
| Metric | Evaluates Link Between... | What It Detects |
| :--- | :--- | :--- |
| **Context Precision / Recall** | Query $\leftrightarrow$ Retrieved Chunks | Did the **retriever** fetch all needed facts cleanly at the top? |
| **Faithfulness (Groundedness)** | Retrieved Chunks $\leftrightarrow$ LLM Answer | Did the **generator** hallucinate facts *not* supported by context? |
| **Answer Relevance** | Query $\leftrightarrow$ LLM Answer | Did the final answer actually address the user's question? |

**Faithfulness Formula:**
$$\text{Faithfulness} = \frac{\text{Number of claims in answer supported by retrieved context}}{\text{Total atomic claims in answer}}$$

---

## 4. Step-by-Step Worked Examples

### Example 1: Chunk Count Calculation with Sliding Overlap
A **2,400-token** technical manual is split using **chunk size = 500 tokens** and **overlap = 100 tokens**:
- **Stride** (advance per chunk) $= 500 - 100 = \mathbf{400\text{ tokens}}$.
- Chunks produced:
  1. `[0 – 500]`
  2. `[400 – 900]`
  3. `[800 – 1300]`
  4. `[1200 – 1700]`
  5. `[1600 – 2100]`
  6. `[2000 – 2400]` (final remainder chunk)
- **Total chunks:** **6 chunks** (if top-$k = 3$ chunks are retrieved, prompt context consumes $3 \times 500 = 1{,}500$ tokens!).

### Example 2: Computing RAGAS Faithfulness Score
- **Retrieved Context:** *"Okapi BM25 adds TF saturation via $k_1$ and document length normalization via $b$. Default $b$ in Lucene is $0.75$."*
- **LLM Generated Answer:** *"BM25 uses $k_1$ for TF saturation. (Claim 1) It uses $b$ for length normalization. (Claim 2) Its default $b$ in Lucene is 0.75. (Claim 3) BM25 was invented in 2012. (Claim 4 — FALSE/UNSUPPORTED!)"*
- **Faithfulness:** $\frac{3\text{ supported claims}}{4\text{ total claims}} = \mathbf{0.75}$ (flags Claim 4 as an unsupported hallucination!).

---

## 5. Quick Revision Bullets
- **RAG** turns LLM generation from closed-book guessing into **open-book grounded answering** over live/private data.
- **Chunking with overlap** (or **Small-to-Big Parent Retrieval**) preserves both sharp retrieval vectors and complete context.
- **Hybrid Retrieval (BM25 + Dense) + Cross-Encoder Reranking** solves both rare-keyword misses and **"Lost in the Middle"** prompt dilution.
- **HyDE** embeds a hypothetical answer to match real answer passages better than raw short questions.
- **RAGAS Evaluation** separates **Retriever quality** (Context Precision/Recall) from **Generator quality** (**Faithfulness** & Answer Relevance).

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. State 3 core problems of standalone LLMs that RAG directly solves.**
- **Answer:** (1) **Hallucinations** (grounding outputs in retrieved text with verifiable citations), (2) **Stale Knowledge Cutoff** (updating an external Vector DB instantly without retraining weights), and (3) **Private / Access-Controlled Data** (querying proprietary enterprise PDFs while enforcing per-user permissions).

**Q2. What is the "Lost in the Middle" problem in RAG, and how does Reranking fix it?**
- **Answer:** Research shows LLMs pay strong attention to the beginning and end of long context prompts while ignoring facts placed in the **middle** of 20–50 retrieved chunks. Placing a **Cross-Encoder Reranker** after Stage-1 retrieval narrows 50 candidates down to just the **top 3–5 highest-precision chunks**, keeping prompts compact and reliable.

**Q3. Why does Parent–Child (Small-to-Big) Chunking often outperform single fixed-size chunking?**
- **Answer:** Short chunks (e.g., 128 tokens) produce sharp, focused embeddings that match specific questions accurately during retrieval, while expanding to their larger parent paragraph (e.g., 512 tokens) gives the LLM full surrounding context—achieving both high retrieval precision and complete generative answers.

---

### Practical / Problem-Solving Question & Solution

**Q4. A RAG system retrieves chunks for the question `"What is the max file size in System Z?"`. The retrieved chunks state only: *"System Z supports JSON and CSV uploads up to 25 MB via HTTPS."* The LLM replies with 3 claims:**
1. *"System Z supports JSON and CSV files."*
2. *"The maximum upload size is 25 MB."*
3. *"Uploads are encrypted using AES-512 and capped at 10 files per minute."*

**(a)** Compute the **Faithfulness** score. **(b)** Explain whether the error came from the **Retriever** or the **Generator**.

**Step-by-Step Solution:**
- **(a) Faithfulness:**
  - Claim 1 (`JSON and CSV`): Supported ✅
  - Claim 2 (`25 MB`): Supported ✅
  - Claim 3 (`AES-512` and `10 files/min`): **Not in context / Hallucinated** ❌
  - $\text{Faithfulness} = \frac{2}{3} \approx \mathbf{0.667}$
- **(b) Fault Localization:** The **Retriever succeeded** (it fetched the exact `25 MB` answer chunk!), while the **Generator failed** by hallucinating unsupported Claim 3 outside the retrieved context.

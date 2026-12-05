# Module 4 • Topic 9: Neural Ranking Models (BERT-based Retrieval)

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Suppose you search `"how to fix a leaking faucet"` and a document is titled `"repairing a dripping tap"`. Traditional keyword rankers (BM25) see **zero shared words** and give a score of **0**!
**BERT-based Neural Ranking Models** read full sentences with contextual understanding—knowing *"fix"* $\approx$ *"repair"*, *"leaking"* $\approx$ *"dripping"*, and *"faucet"* $\approx$ *"tap"*—and also understanding subtle word order like `"dog bites man"` vs. `"man bites dog"`.

### Deeper Technical Level
**Neural Ranking Models** leverage pre-trained Transformer encoders (like **BERT**, RoBERTa, DeBERTa) to score query–document relevance using **bidirectional self-attention** and contextualized token embeddings.
In IR, BERT-based architectures split into three major interaction patterns that balance **ranking accuracy** vs. **query-time latency**:
1. **Cross-Encoder** (e.g., **monoBERT**): Full token-level interaction across `[CLS] q [SEP] d [SEP]`.
2. **Bi-Encoder / Dual-Encoder** (e.g., **DPR, Sentence-BERT**): Independent query and document embeddings scored via dot product.
3. **Late Interaction** (e.g., **ColBERT**): Separate contextual token representations with fast token-level **MaxSim** matching.

---

## 2. Real-World Intuition & Exam Context

- **Bridging the Vocabulary Mismatch Gap:** Unlike Bag-of-Words models (VSM, BM25), Transformers capture **polysemy** (*"apple pie"* vs. *"Apple stock"*), **synonymy**, and **compositional syntax** inside dense contextual vectors.
- **Why You Cannot Run Cross-Encoder BERT on the Whole Web:**
  Evaluating a 12-layer BERT forward pass on `[CLS] q [SEP] d [SEP]` takes ~5–20 ms per document on a GPU. Running it across 1,000,000 documents for **one** query would take hours!
- **The Multi-Stage "Retrieve & Rerank" Solution:**
  Production search runs a **funnel/cascade**:
  1. **Stage 1 (Candidate Retrieval):** Fast **BM25** or **Dense Bi-Encoder** scans 10M+ documents in <20 ms → returns **top 1,000**.
  2. **Stage 2 (Optional Fast Reranker):** **LTR** or **ColBERT** narrows 1,000 → **top 50–100**.
  3. **Stage 3 (Deep Neural Reranker):** **BERT Cross-Encoder** scores only those top 50–100 pairs in ~50 ms → returns **final top 10**.

---

## 3. Key Architectures, Mechanisms & Formulas

### A. Cross-Encoder (e.g., monoBERT)
- **Input formatting:** Concatenates query and document with segment separator tokens:
  $$X = \text{[CLS]} \;\; q_1, q_2, \dots, q_m \;\; \text{[SEP]} \;\; d_1, d_2, \dots, d_n \;\; \text{[SEP]}$$
- **Mechanism:** Every query token attends directly to every document token across all Transformer layers (**early / full cross-attention**).
- **Scoring:** Final `[CLS]` hidden vector $\mathbf{h}_{\text{[CLS]}} \in \mathbb{R}^{768}$ feeds a linear classification head:
  $$s(q, d) = \sigma\!\left(\mathbf{w}^\top \mathbf{h}_{\text{[CLS]}} + b\right)$$
- **Training Objective:** Pointwise Binary Cross-Entropy (BCE) or Pairwise/Listwise Softmax cross-entropy over positive vs. hard-negative passages.
- **Limitation:** Zero pre-computation of document representations; max sequence length (typically 512 tokens—handled for long documents via **passage chunking** + `MaxP` / `FirstP` aggregation).

### B. Bi-Encoder (Dual-Encoder)
- **Mechanism:** Two separate (or shared-weight) BERT towers encode query and document independently:
  $$\vec{u} = E_Q(q) \in \mathbb{R}^d, \qquad \vec{v} = E_D(d) \in \mathbb{R}^d$$
  $$s(q, d) = \vec{u} \cdot \vec{v} \quad \text{or} \quad \cos(\vec{u}, \vec{v})$$
- **Key Advantage:** All $\vec{v} = E_D(d)$ are **pre-computed offline**! At query time, BERT runs **once** on the short query $q$, then vector search finds top-$k$ docs in milliseconds.

### C. Late Interaction (ColBERT)
- **Mechanism:** Encodes query into a matrix of $m$ normalized token vectors $E_q \in \mathbb{R}^{m \times d}$ and pre-computes each document into $n$ compressed token vectors $E_d \in \mathbb{R}^{n \times d}$ offline.
- **MaxSim Scoring Formula:** Every query token finds its *best-matching* document token, and those max similarities are summed:
  $$S_{\text{ColBERT}}(q, d) = \sum_{i=1}^{m} \max_{j=1 \dots n} \left(\vec{q}_i \cdot \vec{d}_j\right)$$
- **Why It Matters:** Preserves fine-grained token-level matching (nearly Cross-Encoder quality) while keeping document encoding **100% offline**!

### D. Architectural Comparison Table (Exam & Interview Favorite!)
| Property | Cross-Encoder (monoBERT) | Late Interaction (ColBERT) | Bi-Encoder (DPR) |
| :--- | :--- | :--- | :--- |
| **Input to BERT** | `[CLS] q [SEP] d [SEP]` | $q$ and $d$ encoded separately | $q$ and $d$ encoded separately |
| **Token Interaction** | **Full** cross-attention at every layer | **Late** MaxSim over token vectors | **Single** dot product of pooled vectors |
| **Offline Doc Pre-compute?** | **No** | **Yes** (per-token embeddings) | **Yes** (single vector per doc) |
| **Query-Time Cost (N docs)** | $N$ full BERT forward passes | 1 query pass + MaxSim ops | 1 query pass + ANN vector lookup |
| **Accuracy vs. Speed** | Highest accuracy, slowest | Near-Cross-Encoder accuracy, fast | Fastest retrieval, slight info bottleneck |
| **Role in Pipeline** | Stage 2/3 **Reranker** | Stage 1 Retriever or Reranker | Stage 1 **Dense Retriever** |

---

## 4. Step-by-Step Worked Example

### Part 1: Query-Time Inference Cost Comparison (Corpus = 1,000,000 docs)
Suppose 1 BERT forward pass takes **10 ms** (serial baseline illustration):
- **Pure Cross-Encoder over all docs:** Must run $1{,}000{,}000$ passes $\rightarrow 10{,}000\text{ s}$ (**~2.8 hours!** Unusable).
- **2-Stage Pipeline (BM25 $\rightarrow$ Cross-Encoder top-50):**
  1. BM25 filters 1,000,000 docs $\rightarrow$ top 50 candidates in **~15 ms**.
  2. Cross-Encoder scores those 50 `(q, d)` pairs (batched on GPU) in **~50 ms**.
  - **Total query latency:** **~65 ms** with Cross-Encoder precision at the top!

### Part 2: ColBERT MaxSim Calculation
Suppose query `"car repair"` has 2 contextual token vectors ($\vec{q}_1, \vec{q}_2$), and a document `"automobile mechanic tips"` has 3 pre-computed token vectors ($\vec{d}_1, \vec{d}_2, \vec{d}_3$).
Given the pairwise dot-product table:
| Query \ Doc | `automobile` ($\vec{d}_1$) | `mechanic` ($\vec{d}_2$) | `tips` ($\vec{d}_3$) | **Row Max ($\max_j$)** |
| :--- | :---: | :---: | :---: | :---: |
| `car` ($\vec{q}_1$) | **0.88** | 0.31 | 0.10 | **0.88** |
| `repair` ($\vec{q}_2$) | 0.25 | **0.79** | 0.15 | **0.79** |

$$\text{Score}_{\text{ColBERT}}(q, d) = \max(0.88, 0.31, 0.10) + \max(0.25, 0.79, 0.15) = 0.88 + 0.79 = \mathbf{1.67}$$
Notice `"car"` softly matched `"automobile"` (`0.88`) and `"repair"` matched `"mechanic"` (`0.79`) with **zero exact word overlap**!

---

## 5. Quick Revision Bullets
- **BERT Cross-Encoders** concatenate `[CLS] q [SEP] d [SEP]` for full cross-attention—**highest accuracy**, but **cannot pre-compute document vectors**, limiting them to reranking top-$k$ candidates.
- **Bi-Encoders** encode $q$ and $d$ independently—enabling **offline document pre-computation** and millisecond retrieval over millions of docs.
- **ColBERT (Late Interaction)** stores per-token document vectors offline and computes **$\sum_i \max_j (\vec{q}_i \cdot \vec{d}_j)$** (**MaxSim**) at query time.
- **Long documents** exceed BERT's 512-token limit and are handled via passage chunking (`MaxP` = max passage score, `FirstP`, or `SumP`).
- Modern IR relies on a **multi-stage cascade**: fast Stage-1 Retriever (BM25 / Dense) $\rightarrow$ slow, accurate Stage-2/3 Neural Reranker (Cross-Encoder).

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why can a Bi-Encoder pre-compute all document embeddings offline, whereas a Cross-Encoder cannot?**
- **Answer:** A **Bi-Encoder** runs BERT on document $d$ completely independently of query $q$, so $E_D(d)$ never changes across different user queries and can be computed once offline and stored in a vector index. A **Cross-Encoder** feeds `[CLS] q [SEP] d [SEP]` jointly into BERT so query tokens attend to document tokens inside every Transformer layer—the representation depends on the specific `(q, d)` pair and cannot be pre-computed before $q$ arrives.

**Q2. What is the "information bottleneck" of a Bi-Encoder, and how does ColBERT's Late Interaction solve it?**
- **Answer:** A Bi-Encoder compresses an entire 200-word passage into **one single vector** (e.g., 768 floats), losing fine-grained phrase and entity details. **ColBERT** keeps one lightweight vector per token ($E_d \in \mathbb{R}^{n \times d}$) and applies **MaxSim** across token pairs at query time, preserving fine-grained token matching while still pre-computing document vectors offline.

**Q3. How do BERT-based rankers handle documents longer than BERT's 512-token context limit?**
- **Answer:** Long documents are split into overlapping sliding-window **passages** (e.g., 256 tokens with a 64-token stride). Each passage is scored independently, and document-level relevance is aggregated using **`MaxP`** (highest passage score), **`FirstP`** (first passage score), or **`SumP`** / top-$k$ weighted average.

---

### Practical / Problem-Solving Question & Solution

**Q4. Given a 2-token query $q = (\vec{q}_1, \vec{q}_2)$ and two documents $d_A, d_B$ (3 tokens each) with token-level dot products:**
- **For $d_A$:**
  - $\vec{q}_1 \cdot \vec{d}_{A,1..3} = [0.70, 0.20, 0.40]$
  - $\vec{q}_2 \cdot \vec{d}_{A,1..3} = [0.10, 0.85, 0.30]$
- **For $d_B$:**
  - $\vec{q}_1 \cdot \vec{d}_{B,1..3} = [0.60, 0.55, 0.65]$
  - $\vec{q}_2 \cdot \vec{d}_{B,1..3} = [0.50, 0.50, 0.50]$

Compute the **ColBERT MaxSim** score for $d_A$ and $d_B$. Which document wins?

**Step-by-Step Solution:**
- **$d_A$ MaxSim:**
  - For $\vec{q}_1$: $\max(0.70, 0.20, 0.40) = 0.70$
  - For $\vec{q}_2$: $\max(0.10, 0.85, 0.30) = 0.85$
  - $\text{Score}(q, d_A) = 0.70 + 0.85 = \mathbf{1.55}$
- **$d_B$ MaxSim:**
  - For $\vec{q}_1$: $\max(0.60, 0.55, 0.65) = 0.65$
  - For $\vec{q}_2$: $\max(0.50, 0.50, 0.50) = 0.50$
  - $\text{Score}(q, d_B) = 0.65 + 0.50 = \mathbf{1.15}$
- **Result:** **$d_A$ ($1.55$) > $d_B$ ($1.15$)** because $d_A$ has strong token-level matches for *both* query concepts.

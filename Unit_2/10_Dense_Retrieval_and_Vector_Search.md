# Module 4 • Topic 10: Dense Retrieval & Vector Similarity Search

## 1. Simple Explanation

### ELI5 (Intuitive Level)
- **Sparse Retrieval (BM25)** puts every document in a giant 100,000-column spreadsheet—one column per vocabulary word—where almost every box is `0`. Searching `"canine doctor"` misses `"vet for dogs"` completely!
- **Dense Retrieval** translates every document and query into a short **768-number "meaning coordinate"** (a dense vector). Now `"canine doctor"` and `"vet for dogs"` land in almost the exact same spot!
- **Vector Similarity Search (ANN)** is the GPS shortcut: instead of measuring distances to all 10 million points in the universe (**exact search**), you jump directly to the right city (**IVF clusters**) or take highway skip-links (**HNSW graphs**) to find the nearest matches in milliseconds.

### Deeper Technical Level
**Dense Retrieval** uses a **Bi-Encoder** trained with contrastive learning to map queries and passages into a shared low-dimensional continuous vector space $\mathbb{R}^d$ ($d \approx 384\text{--}1536$) where semantic similarity corresponds to vector proximity.
Because exact brute-force $k$-Nearest Neighbor ($k$-NN) search takes $O(N \cdot d)$ time per query, large-scale systems rely on **Approximate Nearest Neighbor (ANN)** vector indexes—primarily **IVF**, **Product Quantization (PQ)**, **HNSW**, and **LSH**—often combined with sparse BM25 via **Hybrid Search (RRF)**.

---

## 2. Real-World Intuition & Exam Context

- **Where Dense Retrieval Beats BM25:** Paraphrases, conceptual questions (*"symptoms of vitamin D deficiency"*), cross-lingual retrieval, and RAG (Retrieval-Augmented Generation for LLMs).
- **Where BM25 Still Beats Dense Retrieval (Crucial Interview/Exam Point!):** Exact rare entity names, product SKUs (`"RTX-4090"`), error codes (`"ERR_503_TIMEOUT"`), and out-of-domain terminology where bi-encoders compress rare tokens poorly.
- **Solution — Hybrid Search:** Run **both** Sparse (BM25) and Dense Vector Search in parallel, then fuse their rankings with **Reciprocal Rank Fusion (RRF)**!

---

## 3. Key Formulas, Training & ANN Index Algorithms

### A. Contrastive Training Loss (InfoNCE)
Given query $q$, one positive passage $d^+$, and negative passages $\{d_j^-\}$ (typically **in-batch negatives** + **BM25 hard negatives**), maximize similarity to $d^+$:
$$\mathcal{L}_{\text{InfoNCE}} = -\log \frac{\exp\bigl(\text{sim}(q, d^+) / \tau\bigr)}{\exp\bigl(\text{sim}(q, d^+) / \tau\bigr) + \sum_{j} \exp\bigl(\text{sim}(q, d_j^-) / \tau\bigr)}$$
where $\tau$ is a temperature hyperparameter.

### B. Vector Similarity Metrics
1. **Dot Product (Maximum Inner Product Search / MIPS):**
   $$\text{sim}_{\text{dot}}(\vec{q}, \vec{d}) = \sum_{i=1}^{d} q_i d_i$$
2. **Cosine Similarity:**
   $$\text{sim}_{\cos}(\vec{q}, \vec{d}) = \frac{\vec{q} \cdot \vec{d}}{\|\vec{q}\| \, \|\vec{d}\|}$$
   *(When vectors are $L_2$-normalized so $\|\vec{q}\|=\|\vec{d}\|=1$, **Cosine = Dot Product**, and squared Euclidean distance satisfies $\|\vec{q} - \vec{d}\|_2^2 = 2 - 2\cos(\vec{q}, \vec{d})$!)*
3. **Euclidean Distance ($L_2$):**
   $$\text{dist}_{L_2}(\vec{q}, \vec{d}) = \sqrt{\sum_{i=1}^{d} (q_i - d_i)^2}$$

### C. Vector Indexing Methods (Exact vs. ANN)
| Index | Core Mechanism | Search Speed | Memory Usage | Recall |
| :--- | :--- | :--- | :--- | :--- |
| **Flat (Exact $k$-NN)** | Brute-force distance to all $N$ vectors | Slow $O(Nd)$ | High (raw floats) | **100%** |
| **IVF (Inverted File)** | $k$-means clusters (`nlist`); probe top `nprobe` cells | Fast | High | Tunable via `nprobe` |
| **PQ (Product Quantization)** | Splits $d$-dim vector into $M$ subvectors → 1-byte centroid IDs | Very Fast (table lookup) | **Very Low** (10–30× smaller!) | Slightly lower (lossy) |
| **HNSW (Graph Index)** | Multi-layer **Navigable Small World** proximity graph | **Sub-ms $O(\log N)$** | High (stores graph edges) | **Very High (~95–99%)** |
| **LSH (Hashing)** | Random projections hashing nearby vectors to same bucket | Fast | Moderate | Moderate (needs many tables) |

- **Must-Know Hybrid Fusion — Reciprocal Rank Fusion (RRF):**
  Combines ranked lists from heterogeneous retrievers (e.g., BM25 + Dense) without needing score calibration:
  $$\text{RRF}(d) = \sum_{r \in \text{Rankers}} \frac{1}{k + \text{rank}_r(d)} \qquad (\text{standard } k = 60)$$

---

## 4. Step-by-Step Worked Example

### Part 1: Similarity Metric Equivalence on Unit Vectors
Given $L_2$-normalized query $\vec{q} = (0.6, 0.8)$ ($\|\vec{q}\| = \sqrt{0.36 + 0.64} = 1$) and two normalized documents:
- $\vec{d}_1 = (0.8, 0.6)$
- $\vec{d}_2 = (0.0, 1.0)$

1. **Dot Product / Cosine Similarity:**
   - $\text{sim}(\vec{q}, \vec{d}_1) = 0.6(0.8) + 0.8(0.6) = 0.48 + 0.48 = \mathbf{0.96}$
   - $\text{sim}(\vec{q}, \vec{d}_2) = 0.6(0.0) + 0.8(1.0) = \mathbf{0.80}$
2. **Verify $L_2^2 = 2 - 2\cos$ on $\vec{d}_1$:**
   - $\|\vec{q} - \vec{d}_1\|_2^2 = (0.6 - 0.8)^2 + (0.8 - 0.6)^2 = 0.04 + 0.04 = \mathbf{0.08}$
   - Formula check: $2 - 2(0.96) = 2 - 1.92 = \mathbf{0.08}$ ✅
3. **Dense Winner:** **$\vec{d}_1$** (highest dot product `0.96`, smallest $L_2^2$ distance `0.08`).

### Part 2: Hybrid Search with Reciprocal Rank Fusion ($k = 60$)
Suppose **BM25** returns `[D2 (Rank 1), D1 (Rank 4)]` and **Dense Search** returns `[D1 (Rank 1), D3 (Rank 2)]`:
- **D1:** $\frac{1}{60 + 4} + \frac{1}{60 + 1} = \frac{1}{64} + \frac{1}{61} = 0.0156 + 0.0164 = \mathbf{0.0320}$
- **D2:** $\frac{1}{60 + 1} = \frac{1}{61} \approx \mathbf{0.0164}$
- **D3:** $\frac{1}{60 + 2} = \frac{1}{62} \approx \mathbf{0.0161}$
- **Fused Ranking:** **D1 (0.0320) > D2 (0.0164) > D3 (0.0161)** — `D1` wins because both lexical and semantic rankers found it!

---

## 5. Quick Revision Bullets
- **Dense Retrieval** represents queries and passages as compact continuous embeddings ($\mathbb{R}^d$) trained via **InfoNCE contrastive loss** with **hard negatives**.
- **Exact $k$-NN** is $O(Nd)$ (too slow at scale); production vector databases use **ANN** structures (**HNSW**, **IVF**, **PQ**).
- **HNSW** builds a multi-layer skip-list-like proximity graph giving top recall and $O(\log N)$ latency (at higher RAM cost).
- **Product Quantization (PQ)** compresses vectors into short codebook IDs (huge RAM savings with slight recall loss; often paired as **IVF-PQ**).
- **Hybrid Search (BM25 + Dense via RRF)** captures both **exact keyword/code matches** and **semantic paraphrases**.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Contrast Sparse (BM25) vs. Dense Retrieval in terms of representation, strengths, and weaknesses.**
- **Answer:** **Sparse retrieval** uses $|V|$-dimensional term vectors (~100k+ dims, mostly zeros) relying on exact lexical overlap—it is transparent, needs no GPU training, and excels at exact rare entities/codes, but fails on synonyms. **Dense retrieval** uses compact 384–1536-dim continuous embeddings learned by neural encoders—it excels at semantic similarity and paraphrases, but uses more RAM for ANN indexes and can struggle with rare out-of-domain exact tokens.

**Q2. Explain how HNSW achieves fast search with high recall, and what its main trade-off is.**
- **Answer:** **HNSW** organizes vectors into hierarchical proximity graph layers: top layers contain sparse long-range links for rapid coarse navigation across the space, while Layer 0 contains dense local links for fine-grained convergence. Query search greedily descends from top to bottom in **$O(\log N)$** time with ~95–99% recall. Its main trade-off is **high RAM consumption** because both vectors and multi-layer adjacency edge lists must stay in memory.

**Q3. Why are "hard negatives" crucial when training a Dense Bi-Encoder with InfoNCE loss?**
- **Answer:** Random in-batch negatives are usually completely unrelated topics, making them too easy for the encoder to separate without learning subtle distinctions. **Hard negatives** (e.g., passages scoring high on BM25 that do *not* answer the query) force the model to learn fine-grained semantic relevance rather than just rough topic matching.

---

### Practical / Problem-Solving Question & Solution

**Q4. A 10-million-vector dataset has $d = 768$-dimensional `float32` (4-byte) vectors.**
- **(a)** How much raw RAM do the vectors alone require (in GB, using $1\text{ GB} = 10^9\text{ bytes}$)?
- **(b)** If **Product Quantization (PQ)** splits each 768-d vector into $M = 16$ subvectors (48-d each) and encodes each subvector with a 1-byte centroid ID (256 centroids), how much RAM do the compressed PQ codes require (ignoring tiny codebook storage)?
- **(c)** Compute the compression ratio.

**Step-by-Step Solution:**
- **(a) Raw `float32` size:**
  - Per vector: $768 \times 4\text{ bytes} = 3{,}072\text{ bytes}$.
  - Total for $10^7$ vectors: $10^7 \times 3{,}072 = 30{,}720{,}000{,}000\text{ bytes} = \mathbf{30.72\text{ GB}}$.
- **(b) Product Quantization (PQ) size:**
  - Per vector: $M = 16\text{ subvectors} \times 1\text{ byte} = \mathbf{16\text{ bytes}}$.
  - Total for $10^7$ vectors: $10^7 \times 16 = 160{,}000{,}000\text{ bytes} = \mathbf{0.16\text{ GB}}$ (**160 MB**).
- **(c) Compression ratio:**
  $$\frac{3{,}072\text{ bytes}}{16\text{ bytes}} = \mathbf{192\times\text{ compression!}}$$
  *(Shrinks ~30.7 GB down to just 160 MB so it fits effortlessly in RAM!)*

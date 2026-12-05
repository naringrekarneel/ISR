# 📚 Master Revision Sheets, Topic Connections & Mini Quizzes

---

## 🔗 End-to-End Topic Connections (How Everything Fits Together)

```text
[1] Inverted & Positional Index + [2] Compression & Hashing
     └─► Builds fast RAM dictionary + gap/VB-compressed postings on disk
           │
           ▼
[3–7] Classical IR Models (First-Stage Candidate Generation)
     ├─► [4] Boolean Model: Strict AND/OR/NOT filtering (no ranking)
     ├─► [5] Vector Space (TF-IDF): Algebraic cosine similarity
     ├─► [6] Probabilistic (BIM / BM25): Saturating TF + length norm (industry baseline)
     └─► [7] Language Models: Query likelihood + JM/Dirichlet smoothing
           │
           ▼
[8] Learning to Rank (LTR) + [9] BERT Neural Rankers + [10] Dense Vector Search
     ├─► [10] Dense Bi-Encoder + ANN (HNSW/IVF-PQ): Semantic Stage-1 retrieval + RRF Hybrid
     ├─► [8] LTR (LambdaMART): Multi-feature tabular reranker (top-1000 → top-100)
     └─► [9] BERT Cross-Encoder / ColBERT: Deep semantic reranker (top-100 → top-10)
```

---

## 📋 Master Paradigm Comparison (Topics 4–10)

| Model | Era / Basis | Representation | Handles Synonyms? | Speed at 10M Docs | Typical Role |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **Boolean** | Set Theory | Binary term sets | ❌ | Very Fast | Hard metadata/legal filters |
| **VSM (TF-IDF)** | Linear Algebra | Sparse weighted vectors | ❌ | Fast (inverted index) | Simple baseline ranking |
| **Okapi BM25** | Probabilistic | Sparse + TF sat. + length norm | ❌ | **Very Fast** | **Stage-1 lexical retriever** |
| **Language Model** | Generative Prob. | Unigram distributions + smoothing | ❌ | Fast | Probabilistic baseline / RM3 |
| **LTR (LambdaMART)** | Tabular ML | Handcrafted feature vectors | Partial (features) | Medium (top-1000) | Stage-2 multi-feature reranker |
| **Dense (Bi-Encoder)** | Deep Learning | Single vector $\mathbb{R}^d$ + ANN | ✅ | **Fast (HNSW/IVF)** | **Stage-1 semantic retriever** |
| **ColBERT** | Late Interaction | Token matrix + MaxSim | ✅ | Fast–Medium | Accurate retriever / reranker |
| **BERT Cross-Encoder** | Deep Attention | Joint `[CLS] q [SEP] d [SEP]` | ✅ (Best) | Slow (top-50/100) | **Final Stage-3 reranker** |

---

# 🧠 Checkpoint 1: Revision Sheet (Modules 1 & 2 — Topics 1–7)

### Must-Remember Formulas
1. **Heaps' Law (Vocabulary Growth):** $V = K \cdot N^{\beta}$ ($10 \le K \le 100,\; 0.4 \le \beta \le 0.6$).
2. **Zipf's Law (Rank–Frequency Skew):** $f_r \propto \frac{1}{r^{\alpha}}$ ($\alpha \approx 1$).
3. **Elias Gamma Bit Length:** $L_{\gamma}(g) = 2\lfloor \log_2 g \rfloor + 1$ (unary $k$ ones + `0`, followed by $k$-bit offset).
4. **Evaluation Metrics:**
   - $P = \frac{TP}{TP + FP}$, $R = \frac{TP}{TP + FN}$, $F_1 = \frac{2PR}{P+R}$
   - $\text{NDCG}@k = \frac{\text{DCG}@k}{\text{IDCG}@k}$ where $\text{DCG}@k = \sum_{i=1}^k \frac{2^{rel_i}-1}{\log_2(i+1)}$
5. **Cosine Similarity (VSM):** $\cos(\vec{d}, \vec{q}) = \frac{\vec{d} \cdot \vec{q}}{\|\vec{d}\|\|\vec{q}\|}$ where $w_{t,d} = \text{tf}_{t,d} \cdot \log_{10}(N/\text{df}_t)$.
6. **Okapi BM25:** $\sum_{t \in q} \text{IDF}(t) \cdot \frac{\text{tf}_{t,d}(k_1 + 1)}{\text{tf}_{t,d} + k_1(1 - b + b \cdot |d|/\text{avgdl})}$.
7. **LM Smoothing:**
   - **Jelinek–Mercer:** $(1-\lambda)\frac{\text{tf}_{t,d}}{|d|} + \lambda P(t \mid M_C)$
   - **Dirichlet:** $\frac{\text{tf}_{t,d} + \mu P(t \mid M_C)}{|d| + \mu}$

---

## 📝 Mini Quiz 1 (Topics 1–7)

1. *(Topic 1)* What extra information does a **Positional Index** store compared to a standard Inverted Index, and what is the typical space penalty?
2. *(Topic 2)* Encode the d-gap **$g = 6$** using **Elias Gamma ($\gamma$)** encoding (`1`s + `0` unary convention).
3. *(Topic 3–4)* Why can't the **Boolean Model** solve the "Feast or Famine" problem, and which two classic problems in IR lower Precision and Recall?
4. *(Topic 5–6)* How does **BM25** prevent a document repeating a query word 100 times from dominating the ranking, unlike raw TF-IDF?
5. *(Topic 7)* Given $|d| = 50$, $\text{tf}_{t,d} = 2$, $P(t \mid M_C) = 0.04$, and Dirichlet parameter $\mu = 50$, compute $P_{\text{Dir}}(t \mid M_d)$.
6. *(Topic 2)* Why does a hash table dictionary fail on prefix queries like `retri*`?

### Mini Quiz 1 — Answer Key
1. **Sorted token positions** `[pos_1, pos_2, ...]` per document in each postings entry; costs **2×–4× more storage space** than a non-positional inverted index.
2. $6 = 110_2 \implies k = \lfloor \log_2 6 \rfloor = 2$. Unary($2$) = `110`, offset = `10` $\implies$ **`11010`** (5 bits).
3. Boolean uses strict binary sets (`0`/`1`) with no ranking or partial match (`AND` $\to 0$ results, `OR` $\to$ huge unranked set). **Polysemy** hurts Precision; **Synonymy** hurts Recall.
4. Through **TF saturation** parameterized by **$k_1$**: as $\text{tf} \to \infty$, BM25's TF factor asymptotically caps at **$k_1 + 1$**.
5. $P_{\text{Dir}}(t \mid M_d) = \frac{2 + 50(0.04)}{50 + 50} = \frac{2 + 2}{100} = \mathbf{0.04}$.
6. Hashing scatters keys randomly across buckets, destroying **lexicographical (alphabetical) order**.

---

# 🧠 Checkpoint 2: Revision Sheet (Modules 3 & 4 — Topics 8–10)

### Must-Remember Formulas & Concepts
1. **LTR Paradigms:**
   - **Pointwise:** Single $(q, d_i)$ regression/classification.
   - **Pairwise:** $(d_i \succ d_j)$ binary order; **RankNet** loss $= \ln(1 + e^{-(s_i - s_j)})$; **LambdaMART** scales gradients by $|\Delta \text{NDCG}_{ij}|$.
   - **Listwise:** Full-list loss optimizing permutation / NDCG directly (**ListNet, ListMLE**).
2. **BERT Architectures:**
   - **Cross-Encoder:** `[CLS] q [SEP] d [SEP]` $\rightarrow$ best accuracy, **no offline doc vectors**.
   - **Bi-Encoder:** Separate $E_Q(q), E_D(d)$ $\rightarrow$ **offline indexing**, fast dot product, single-vector bottleneck.
   - **ColBERT (Late Interaction):** $\sum_i \max_j (\vec{q}_i \cdot \vec{d}_j)$ (**MaxSim**) over pre-computed token embeddings.
3. **Vector Search & Hybrid Fusion:**
   - **InfoNCE Loss:** Contrastive softmax with positive $d^+$ and hard/in-batch negatives.
   - **Unit-Vector Equivalence:** $\|\vec{q}-\vec{d}\|_2^2 = 2 - 2(\vec{q}\cdot\vec{d})$.
   - **ANN Trade-offs:** **HNSW** = fastest + highest recall (high RAM); **IVF-PQ** = massive RAM compression via centroid clustering + subvector codebook IDs.
   - **Reciprocal Rank Fusion (RRF):** $\sum_r \frac{1}{k + \text{rank}_r(d)}$ ($k=60$).

---

## 📝 Mini Quiz 2 (Topics 8–10)

1. *(Topic 8)* What single flaw of RankNet does **LambdaMART** fix, and how?
2. *(Topic 9)* Order **Bi-Encoder**, **ColBERT**, and **Cross-Encoder** from *fastest* to *slowest* at query time over 1M documents.
3. *(Topic 9)* Explain why a multi-stage search pipeline uses BM25/Bi-Encoder first and BERT Cross-Encoder last.
4. *(Topic 9)* Compute **ColBERT MaxSim** for a 2-token query over a 2-token doc if $\vec{q}_1 \cdot \vec{d} = [0.3, 0.9]$ and $\vec{q}_2 \cdot \vec{d} = [0.8, 0.4]$.
5. *(Topic 10)* Which ANN method uses **multi-layer small-world graphs**, and which compresses vectors into **1-byte subvector codebook IDs**?
6. *(Topic 10)* Compute the **RRF score** ($k=60$) for a document ranked **#1** by BM25 and **#3** by Dense Vector Search.

### Mini Quiz 2 — Answer Key
1. RankNet treats swaps at low ranks (e.g., 99 vs. 100) equally to top ranks (1 vs. 2). **LambdaMART** scales each pairwise gradient by **$|\Delta \text{NDCG}|$**, prioritizing swaps at the top of the ranked list.
2. **Fastest → Slowest:** **Bi-Encoder** (1 query pass + ANN) $\to$ **ColBERT** (1 query pass + token MaxSim) $\to$ **Cross-Encoder** ($N$ joint BERT passes).
3. Stage 1 (BM25 / Bi-Encoder) scales to millions of documents in ~10–20 ms to fetch top-$k$ candidates; Stage 2/3 (Cross-Encoder) applies expensive full cross-attention only on the top 50–100 candidates to maximize precision within strict latency budgets.
4. $\max(0.3, 0.9) + \max(0.8, 0.4) = 0.9 + 0.8 = \mathbf{1.7}$.
5. **HNSW** uses multi-layer navigable small-world graphs; **Product Quantization (PQ)** compresses subvectors into 1-byte codebook centroid IDs.
6. $\text{RRF} = \frac{1}{60 + 1} + \frac{1}{60 + 3} = \frac{1}{61} + \frac{1}{63} \approx 0.01639 + 0.01587 = \mathbf{0.03226}$.

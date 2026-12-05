# 📚 Unit VI Master Revision Sheets, Connections & Mini Quizzes

---

## 🔗 How Unit VI Topics Connect (The Modern AI Retrieval Stack)

```text
[1] Federated Search (CORI, ReDDE, Result Merging)
     └─► Unifies separate autonomous sources into one search gateway
[2] Multimedia IR (CBIR Histograms, CLIP, MFCCs, Shazam Peaks, Keyframes)
     └─► Bridges the Semantic Gap across images, audio & video
           │
           ▼
[3] Knowledge Graphs (RDF, SPARQL, TransE) + [4] Vector DBs (Filtered HNSW/IVF)
     └─► Powers structured facts + hybrid dense/sparse retrieval at scale
           │
           ▼
[5] RAG (Chunking → Hybrid Retrieve → Rerank → Grounded Citations & RAGAS)
     └─► Eliminates LLM hallucinations & stale cutoffs with open-book evidence
           │
           ▼
[6] Recommender Systems (CF, Matrix Factorization, Hybrid, CARS)
     └─► Shifts from user-initiated Pull search to context-aware Push discovery
           │
           ▼
[7] Ethics & Responsible AI (Fairness, ILD Diversity, XAI, Consent & Privacy)
     └─► Ensures modern AI search & RecSys remain fair, transparent & consensual!
```

---

# 🧠 Master Formula & Concept Cheat Sheet (Unit VI)

1. **Federated Search (Topic 1):**
   - 3 stages: **Resource Representation** (Query-Based Sampling) $\to$ **Source Selection** (CORI, ReDDE) $\to$ **Result Merging**.
   - **CORI Merge:** $S_{\text{merged}} = D_{\text{norm}} \cdot \frac{1 + 0.4 \cdot C'}{1.4}$.
2. **Multimedia IR (Topic 2):**
   - **Histogram Intersection:** $\frac{\sum \min(H_1[i], H_2[i])}{\sum H_2[i]}$; **CLIP:** joint image–text vector space; **Audio:** MFCCs + spectrogram peak hashing; **Video:** Shot boundaries + Keyframes + ASR.
3. **Knowledge Graphs (Topic 3):**
   - Triples `(Head, Relation, Tail)` (RDF / SPARQL); **TransE:** $\vec{h} + \vec{r} \approx \vec{t}$, distance $f_r(h, t) = \|\vec{h} + \vec{r} - \vec{t}\|$.
4. **Vector DBs & RAG (Topics 4–5):**
   - **Post-filtering** fails on selective filters ($k' \cdot p$ survivors); **Pre-filtering** breaks HNSW edges; **Single-Stage Filtered HNSW** solves both.
   - **RAG Faithfulness:** $\frac{\text{Supported claims}}{\text{Total claims}}$; **Small-to-Big** chunking + **HyDE** + **Cross-Encoder reranking** cure *"Lost in the Middle"*.
5. **Recommender Systems (Topic 6):**
   - **User-CF:** $\hat{r}_{u,i} = \bar{r}_u + \frac{\sum \text{sim}(u,v)(r_{v,i}-\bar{r}_v)}{\sum |\text{sim}(u,v)|}$; **Matrix Factorization:** $\hat{r}_{u,i} = \mu + b_u + b_i + \vec{p}_u \cdot \vec{q}_i$.
   - **Hybrid:** Weighted, Switching, Cascade; **CARS:** Pre-filtering, Post-filtering, Contextual Modeling.
6. **Ethics & Responsible AI (Topic 7):**
   - **Intra-List Diversity:** $\text{ILD}(S) = \frac{2}{k(k-1)}\sum_{i<j}(1 - \text{sim}(d_i, d_j))$; GDPR **opt-in consent**, erasure, non-personalized options.

---

## 📝 Unit VI Mini Quiz (6 Mixed Exam & Numerical Questions)

1. *(Topic 1)* A federated doc has normalized local score $D_{\text{norm}} = 0.70$ from a collection whose CORI score is $C' = 0.50$. Compute **$S_{\text{merged}}$**.
2. *(Topic 3)* Given TransE vectors $\vec{h} = (1, 1)$, $\vec{r} = (2, 1)$, and candidate tail $\vec{t} = (3.1, 2.2)$, compute the **$L_1$ distance** $\|\vec{h} + \vec{r} - \vec{t}\|_1$.
3. *(Topic 4)* A post-filtered Vector DB fetches $k' = 200$ vectors, and only $2.5\%$ ($p = 0.025$) pass the metadata filter. How many results survive on average?
4. *(Topic 5)* An LLM RAG answer contains **5 atomic claims**, of which **4** are verified by the retrieved chunks and **1** is fabricated. Compute **RAGAS Faithfulness** and identify the faulty component.
5. *(Topic 6)* Given Matrix Factorization vectors $\vec{p}_u = (1.5, 0.5)$ and $\vec{q}_i = (2.0, 1.0)$ (ignoring biases), compute $\hat{r}_{u,i} = \vec{p}_u \cdot \vec{q}_i$.
6. *(Topic 7)* Name two technical ways to cure the **Filter Bubble** and protect **User Privacy** in personalized IR.

---

### Mini Quiz — Complete Answer Key

1. $S_{\text{merged}} = 0.70 \times \frac{1 + 0.4(0.50)}{1.4} = 0.70 \times \frac{1.20}{1.40} = 0.5 \times 1.20 = \mathbf{0.60}$.
2. Predicted $\vec{h} + \vec{r} = (3, 2)$. $L_1 = |3 - 3.1| + |2 - 2.2| = 0.1 + 0.2 = \mathbf{0.30}$.
3. Expected surviving items $= 200 \times 0.025 = \mathbf{5\text{ results}}$.
4. $\text{Faithfulness} = \frac{4}{5} = \mathbf{0.80}$; the fault is **Generator hallucination** (the LLM asserted an unsupported claim).
5. $\hat{r}_{u,i} = 1.5(2.0) + 0.5(1.0) = 3.0 + 0.5 = \mathbf{3.50}$.
6. **Filter Bubble:** **MMR / ILD diversity reranking** + non-personalized feed option; **User Privacy:** **$\epsilon$-Differential Privacy**, **on-device local profiles**, and explicit **opt-in consent + TTL deletion**.

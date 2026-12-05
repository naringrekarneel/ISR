# Module 2 • Topic 5: Vector Space Model (VSM)

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Imagine every vocabulary word is a compass direction in a giant space. Every document and query is an **arrow (vector)** pointing in the direction of the topics it talks about, with arrow length along each word weighted by how **important** that word is. To rank documents, measure the **angle** between the query arrow and each document arrow:
- Same direction ($\theta = 0^\circ \implies \cos \theta = 1$) = **Best match!**
- Perpendicular ($\theta = 90^\circ \implies \cos \theta = 0$) = **Zero word overlap!**

### Deeper Technical Level
Proposed by Salton et al., the **Vector Space Model (VSM)** is an **Algebraic IR model** that overcomes the Boolean model's lack of ranking and partial matching:
- Each document $d_j$ and query $q$ is represented as a $V$-dimensional vector of **non-binary real term weights**:
  $$\vec{d}_j = (w_{1,j},\; w_{2,j},\; \dots,\; w_{V,j}), \qquad \vec{q} = (w_{1,q},\; w_{2,q},\; \dots,\; w_{V,q})$$
- Weights are computed using **TF-IDF** (Term Frequency × Inverse Document Frequency).
- Relevance is ranked in decreasing order of **Cosine Similarity** between $\vec{d}_j$ and $\vec{q}$.

---

## 2. Real-World Intuition & Exam Context

- **Why TF-IDF Works:**
  - **TF (Local importance):** If `"neural"` appears 10 times in Doc A and once in Doc B, Doc A is probably more about neural topics.
  - **IDF (Global rarity):** If `"the"` appears in 100% of documents, it carries zero discriminating power ($\text{idf} = \log(N/N) = 0$). Rare terms like `"eigenvalue"` get high IDF weight!
- **Why Cosine Instead of Euclidean Distance (Classic Exam Question!):**
  If you take Doc A and copy-paste it twice to create Doc A', its raw vector doubles ($2\vec{d}_A$), pushing it far away in Euclidean distance even though it has the *exact same content*. **Cosine similarity** divides by vector norms ($\|\vec{d}\|\|\vec{q}\|$), making similarity **invariant to document length**.

---

## 3. Key Formulas, Concepts & Variants

### A. Term Weighting Components
1. **Raw / Sublinear Term Frequency:**
   - Raw: $\text{tf}_{t,d}$
   - Log-scaled (prevents 100 occurrences from being 100× better than 1):
     $$w^{\text{tf}}_{t,d} = \begin{cases} 1 + \log_{10}(\text{tf}_{t,d}) & \text{if } \text{tf}_{t,d} > 0 \\ 0 & \text{otherwise} \end{cases}$$
2. **Inverse Document Frequency (IDF):**
   $$\text{idf}_t = \log_{10}\!\left(\frac{N}{\text{df}_t}\right)$$
   where $N$ = total documents, $\text{df}_t$ = documents containing term $t$.
3. **TF-IDF Weight:**
   $$w_{t,d} = w^{\text{tf}}_{t,d} \times \text{idf}_t$$

### B. Cosine Similarity
$$\text{sim}(\vec{d}_j, \vec{q}) = \cos \theta = \frac{\vec{d}_j \cdot \vec{q}}{\|\vec{d}_j\| \, \|\vec{q}\|} = \frac{\sum_{i=1}^{V} w_{i,j} \, w_{i,q}}{\sqrt{\sum_{i=1}^{V} w_{i,j}^2} \, \sqrt{\sum_{i=1}^{V} w_{i,q}^2}}$$
Since TF-IDF weights are non-negative, $\text{sim}(\vec{d}_j, \vec{q}) \in [0, 1]$.

### C. SMART Notation (`ddd.qqq`)
A standard 3-letter code specifying `(Term Freq)(Doc Freq)(Normalization)` for documents and queries—e.g., **`lnc.ltc`**:
- Document (`lnc`): **l**ogarithmic TF, **n**o IDF, **c**osine normalization.
- Query (`ltc`): **l**ogarithmic TF, **t** (standard IDF), **c**osine normalization.

### D. Advantages & Limitations
| Advantages | Limitations |
| :--- | :--- |
| Continuous **ranked retrieval** & partial matching | **Assumes term independence** (ignores word order & phrases) |
| Easy to implement; works seamlessly with inverted indexes | **Vocabulary mismatch:** synonyms have orthogonal vectors ($\cos = 0$) |
| Handles document length fairly via cosine normalization | High-dimensional sparse vectors; long docs still need care |

---

## 4. Step-by-Step Worked Example

Suppose a corpus has **$N = 100$ documents**, and we examine 3 vocabulary terms:
- `ai`: $\text{df} = 10 \implies \text{idf} = \log_{10}(100/10) = \mathbf{1}$
- `search`: $\text{df} = 1 \implies \text{idf} = \log_{10}(100/1) = \mathbf{2}$
- `data`: $\text{df} = 100 \implies \text{idf} = \log_{10}(100/100) = \mathbf{0}$

We use raw TF × IDF ($w = \text{tf} \times \text{idf}$) for:
- **Query $q$:** `"ai search"` → raw $\text{tf} = (1, 1, 0)$
- **Doc 1 ($d_1$):** `ai` (2), `search` (1), `data` (3) → raw $\text{tf} = (2, 1, 3)$
- **Doc 2 ($d_2$):** `ai` (3), `search` (0), `data` (1) → raw $\text{tf} = (3, 0, 1)$

**Step 1: Compute TF-IDF Vectors**
- $\vec{q} = (1 \times 1,\; 1 \times 2,\; 0 \times 0) = \mathbf{(1, 2, 0)}$
- $\vec{d}_1 = (2 \times 1,\; 1 \times 2,\; 3 \times 0) = \mathbf{(2, 2, 0)}$
- $\vec{d}_2 = (3 \times 1,\; 0 \times 2,\; 1 \times 0) = \mathbf{(3, 0, 0)}$
*(Notice `data` automatically drops to weight `0` because it appears in every document!)*

**Step 2: Compute Euclidean Norms**
- $\|\vec{q}\| = \sqrt{1^2 + 2^2 + 0^2} = \sqrt{5} \approx 2.236$
- $\|\vec{d}_1\| = \sqrt{2^2 + 2^2 + 0^2} = \sqrt{8} \approx 2.828$
- $\|\vec{d}_2\| = \sqrt{3^2 + 0^2 + 0^2} = \sqrt{9} = 3$

**Step 3: Compute Cosine Similarities**
- **Doc 1:**
  $$\text{sim}(\vec{d}_1, \vec{q}) = \frac{2(1) + 2(2) + 0}{\sqrt{8}\sqrt{5}} = \frac{6}{\sqrt{40}} \approx \mathbf{0.949}$$
- **Doc 2:**
  $$\text{sim}(\vec{d}_2, \vec{q}) = \frac{3(1) + 0(2) + 0}{3\sqrt{5}} = \frac{3}{3\sqrt{5}} = \frac{1}{\sqrt{5}} \approx \mathbf{0.447}$$

**Step 4: Final Ranking**
**Doc 1 (0.949) > Doc 2 (0.447)**.

---

## 5. Quick Revision Bullets
- **Vector Space Model** uses **linear algebra**: docs & queries are weighted term vectors in $\mathbb{R}^V$.
- **TF-IDF** balances **local frequency** ($\text{tf}$) with **global rarity** ($\text{idf} = \log(N / \text{df}_t)$).
- **Cosine similarity** ranks by vector **angle**, eliminating unfair bias toward long documents.
- **Partial matching** works naturally: documents matching even one query term receive a non-zero score.
- **Core weakness:** Treats terms as orthogonal/independent—cannot match synonyms (`car` vs `automobile`) or capture word order.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why do we measure Cosine Similarity instead of Euclidean Distance in the Vector Space Model?**
- **Answer:** Euclidean distance depends heavily on vector magnitude (document length): a long document with many repeated words lies far from a short 2-word query even if their topic proportions match identically. **Cosine similarity** normalizes by vector norms, comparing only vector *direction* (topic distribution) regardless of document length.

**Q2. What happens to $\text{idf}_t$ when a term appears in *every* document ($\text{df}_t = N$), and why is that useful?**
- **Answer:** $\text{idf}_t = \log_{10}(N/N) = \log_{10}(1) = 0$. The term gets weight `0` automatically because a word occurring in every document has zero power to distinguish relevant documents from non-relevant ones (acting like an automatic stop-word filter).

**Q3. Why is sublinear TF scaling ($1 + \log \text{tf}$) often preferred over raw $\text{tf}$?**
- **Answer:** Having a word appear 20 times in a document does not make it 20× more relevant than a document where it appears once. Sublinear log scaling dampens excessive repetition so term spam cannot dominate the score.

---

### Practical / Problem-Solving Question & Solution

**Q4. Given $N = 1000$ documents, with $\text{df}(\text{cloud}) = 100$ and $\text{df}(\text{edge}) = 10$.**
Use raw TF × IDF ($w = \text{tf} \times \log_{10}(N/\text{df})$) over `(cloud, edge)` for:
- Query $q = (1, 1)$
- Doc A $= (4, 0)$
- Doc B $= (1, 1)$
Compute the cosine similarity for **Doc A** and **Doc B**, and determine which ranks higher.

**Step-by-Step Solution:**
1. **IDF values:**
   - $\text{idf}(\text{cloud}) = \log_{10}(1000/100) = \log_{10}(10) = \mathbf{1}$
   - $\text{idf}(\text{edge}) = \log_{10}(1000/10) = \log_{10}(100) = \mathbf{2}$
2. **TF-IDF Vectors:**
   - $\vec{q} = (1 \times 1,\; 1 \times 2) = (1, 2)$, $\|\vec{q}\| = \sqrt{1 + 4} = \sqrt{5}$
   - $\vec{d}_A = (4 \times 1,\; 0 \times 2) = (4, 0)$, $\|\vec{d}_A\| = 4$
   - $\vec{d}_B = (1 \times 1,\; 1 \times 2) = (1, 2)$, $\|\vec{d}_B\| = \sqrt{1 + 4} = \sqrt{5}$
3. **Cosine Similarities:**
   - $\text{sim}(\vec{d}_A, \vec{q}) = \frac{4(1) + 0(2)}{4\sqrt{5}} = \frac{1}{\sqrt{5}} \approx \mathbf{0.447}$
   - $\text{sim}(\vec{d}_B, \vec{q}) = \frac{1(1) + 2(2)}{\sqrt{5}\sqrt{5}} = \frac{5}{5} = \mathbf{1.000}$
4. **Result:** **Doc B (1.000) > Doc A (0.447)** — Doc B matches both query concepts (including the rarer term `edge`), whereas Doc A repeats `cloud` 4 times and completely misses `edge`.

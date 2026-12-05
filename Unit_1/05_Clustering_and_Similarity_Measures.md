# Unit I • Topic 5: Clustering & Similarity Measures

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Walk into a messy bookstore where all books are piled randomly on the floor. To organize it automatically:
- First, you need a **ruler** (**Similarity Measure**) that tells you how alike two books are (e.g., sharing many words $\implies$ close together!).
- Second, you group similar books onto matching shelves (**Clustering**), like *Cooking*, *Python Coding*, and *Astronomy*—**without** anyone handing you pre-printed labels!

### Deeper Technical Level
**Document Clustering** is **unsupervised learning** that partitions $N$ documents into coherent groups (clusters) so documents *within* a cluster have high intra-cluster similarity and *across* clusters have low inter-cluster similarity.
In IR, clustering rests on **van Rijsbergen's Cluster Hypothesis**:
> *"Closely associated documents tend to be relevant to the same requests."*

Applications include **Search Result Clustering** (disambiguating `"jaguar"` into Cars / Animals / OS), **Cluster-Based Retrieval** (searching centroids first to speed up retrieval), and **Scatter/Gather** browsing.

---

## 2. Similarity & Distance Measures (Exam Formulas!)

Given two document vectors $\vec{x}, \vec{y} \in \mathbb{R}^V$ (or term sets $A, B$):

1. **Cosine Similarity** *(standard for sparse TF-IDF & dense vectors; length-invariant)*:
   $$\text{sim}_{\cos}(\vec{x}, \vec{y}) = \frac{\sum_{i=1}^{V} x_i y_i}{\sqrt{\sum_{i=1}^{V} x_i^2} \, \sqrt{\sum_{i=1}^{V} y_i^2}}$$
2. **Euclidean Distance ($L_2$)** *(geometric straight-line distance)*:
   $$d_{L_2}(\vec{x}, \vec{y}) = \sqrt{\sum_{i=1}^{V} (x_i - y_i)^2}$$
3. **Manhattan Distance ($L_1$)** *(city-block distance)*:
   $$d_{L_1}(\vec{x}, \vec{y}) = \sum_{i=1}^{V} |x_i - y_i|$$
4. **Jaccard Coefficient** *(for sets / binary overlap)*:
   $$J(A, B) = \frac{|A \cap B|}{|A \cup B|} = \frac{|A \cap B|}{|A| + |B| - |A \cap B|}$$
5. **Dice Similarity Coefficient** *(weights overlap 2× in numerator)*:
   $$\text{Dice}(A, B) = \frac{2 |A \cap B|}{|A| + |B|}$$

### Quick Measure Comparison
| Measure | Input Type | Sensitive to Doc Length? | Range | Best IR Use Case |
| :--- | :--- | :---: | :---: | :--- |
| **Cosine** | Weighted vectors | **No** (normalized) | $[0, 1]$ *(non-neg)* | Document/query ranking & clustering |
| **Euclidean ($L_2$)** | Coordinates | **Yes** (unless unit norm) | $[0, \infty)$ | Dense unit vectors / $K$-Means |
| **Jaccard** | Term / Shingle sets | Partially | $[0, 1]$ | **Near-duplicate shingling**, set overlap |
| **Dice** | Term sets | Partially | $[0, 1]$ | Phrase / term overlap matching |

---

## 3. Document Clustering Algorithms

### A. $K$-Means Clustering (Partitional / Flat Clustering)
Partitions $N$ documents into $K$ clusters by minimizing **Residual Sum of Squares (RSS / Within-Cluster Variance)**:
$$\text{RSS} = \sum_{k=1}^{K} \sum_{\vec{x} \in C_k} \|\vec{x} - \vec{\mu}_k\|_2^2$$
**Algorithm Steps:**
1. Pick $K$ initial centroids $\vec{\mu}_1, \dots, \vec{\mu}_K$ (randomly or via $K$-Means++).
2. **Assignment Step:** Assign each document $\vec{x}_i$ to its nearest centroid $\vec{\mu}_k$.
3. **Update Step:** Recompute each centroid as the mean of assigned documents: $\vec{\mu}_k = \frac{1}{|C_k|} \sum_{\vec{x} \in C_k} \vec{x}$.
4. Repeat Steps 2–3 until assignments stop changing.
- **Complexity:** $O(I \cdot K \cdot N \cdot d)$ — **very fast / linear in $N$**, though sensitive to initialization and requires choosing $K$ upfront. *(In text clustering, **Spherical $K$-Means** uses Cosine Similarity with $L_2$-normalized centroids!)*

### B. Hierarchical Agglomerative Clustering (HAC — Bottom-Up Tree)
Builds a **Dendrogram** without needing $K$ in advance:
1. Start with every document as its own singleton cluster ($N$ clusters).
2. Repeatedly merge the two **closest** clusters until 1 cluster remains.
- **Linkage Criteria (Exam Favorite!):**
  - **Single-Link** ($\min d(x, y)$): Fast, prone to **"chaining"** long stretched clusters.
  - **Complete-Link** ($\max d(x, y)$): Creates tight compact clusters, sensitive to outliers.
  - **Average-Link / Centroid-Link:** Balanced compromise between single and complete linkage.
- **Complexity:** $O(N^2 \log N)$ to $O(N^3)$ — higher quality dendrograms, too slow for millions of documents without pre-filtering.

---

## 4. Step-by-Step Worked Examples

### Example 1: $K$-Means Clustering ($K = 2$) in 2D
Given 4 document points: $D_1 = (1, 1)$, $D_2 = (2, 1)$, $D_3 = (8, 9)$, $D_4 = (9, 8)$.
Initialize centroids: $\vec{\mu}_1 = (1, 1)$ and $\vec{\mu}_2 = (8, 9)$.

1. **Assignment Step (using squared Euclidean distance $d^2$):**
   - $D_1 (1, 1)$: $d^2(\mu_1) = 0$, $d^2(\mu_2) = (1-8)^2 + (1-9)^2 = 49 + 64 = 113 \implies$ **Cluster 1**
   - $D_2 (2, 1)$: $d^2(\mu_1) = 1^2 + 0^2 = 1$, $d^2(\mu_2) = 6^2 + 8^2 = 100 \implies$ **Cluster 1**
   - $D_3 (8, 9)$: $d^2(\mu_1) = 113$, $d^2(\mu_2) = 0 \implies$ **Cluster 2**
   - $D_4 (9, 8)$: $d^2(\mu_1) = 8^2 + 7^2 = 113$, $d^2(\mu_2) = 1^2 + (-1)^2 = 2 \implies$ **Cluster 2**
   So $C_1 = \{D_1, D_2\}$ and $C_2 = \{D_3, D_4\}$.
2. **Update Centroids:**
   - $\vec{\mu}_1^{\text{new}} = \left(\frac{1 + 2}{2},\; \frac{1 + 1}{2}\right) = \mathbf{(1.5,\; 1.0)}$
   - $\vec{\mu}_2^{\text{new}} = \left(\frac{8 + 9}{2},\; \frac{9 + 8}{2}\right) = \mathbf{(8.5,\; 8.5)}$
3. **Check Convergence:** Recomputing distances confirms $D_1, D_2$ stay closest to $\vec{\mu}_1$ and $D_3, D_4$ stay closest to $\vec{\mu}_2$ $\implies$ **Converged!**

---

## 5. Quick Revision Bullets
- **Cluster Hypothesis:** Closely associated documents tend to be relevant to the same user query.
- **Cosine Similarity** compares vector direction (length-invariant); **Jaccard / Dice** measure discrete set overlap; **Euclidean / Manhattan** measure coordinate distances.
- **$K$-Means** is fast ($O(IKNd)$), requires specifying $K$, and is sensitive to initial centroids.
- **HAC** produces a visual **Dendrogram** without choosing $K$, using **Single** (chaining risk), **Complete** (tight), or **Average** linkage.
- **Search Result Clustering** organizes ambiguous queries into readable topic groups on the SERP.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. State the Cluster Hypothesis in Information Retrieval and give one practical application of it.**
- **Answer:** The **Cluster Hypothesis** states that closely associated documents (high inter-document similarity) tend to be relevant to the same user queries. Application: **Search Result Clustering** (grouping top SERP results for `"jaguar"` into *Cars*, *Big Cats*, and *OS*) or **Cluster-Based Retrieval** (matching query to cluster centroids first to narrow the search space).

**Q2. Compare $K$-Means and Hierarchical Agglomerative Clustering (HAC) on speed, needing $K$, and output structure.**
- **Answer:** **$K$-Means** runs in linear time $O(IKNd)$, requires specifying $K$ upfront, and outputs a flat partition of $K$ groups. **HAC** runs in $O(N^2 \log N)$–$O(N^3)$, requires **no** $K$ upfront, and outputs a hierarchical tree (**dendrogram**) that can be cut at any granularity level.

**Q3. Why is Single-Linkage clustering prone to "chaining", whereas Complete-Linkage produces compact clusters?**
- **Answer:** **Single-Linkage** defines cluster distance by the single *closest* pair of points ($\min d(x,y)$), so a bridge of noisy intermediate points can chain two distant groups into one elongated cluster. **Complete-Linkage** uses the *farthest* pair ($\max d(x,y)$), forcing every member of a cluster to stay close to every other member.

---

### Practical / Problem-Solving Question & Solution

**Q4. Given two document term sets $A = \{\text{ai}, \text{search}, \text{rank}\}$ and $B = \{\text{search}, \text{rank}, \text{index}, \text{crawl}\}$:**
Compute **(a) Jaccard Similarity**, **(b) Dice Coefficient**, and **(c) Cosine Similarity** (treating sets as binary 0/1 vectors).

**Step-by-Step Solution:**
- First find sizes: $|A| = 3$, $|B| = 4$, $A \cap B = \{\text{search}, \text{rank}\} \implies |A \cap B| = 2$, $|A \cup B| = 3 + 4 - 2 = 5$.
- **(a) Jaccard:** $J(A, B) = \frac{2}{5} = \mathbf{0.400}$
- **(b) Dice:** $\text{Dice}(A, B) = \frac{2(2)}{3 + 4} = \frac{4}{7} \approx \mathbf{0.571}$
- **(c) Binary Cosine (Ochiai):**
  $$\cos(A, B) = \frac{|A \cap B|}{\sqrt{|A| \cdot |B|}} = \frac{2}{\sqrt{3 \times 4}} = \frac{2}{\sqrt{12}} = \frac{1}{\sqrt{3}} \approx \mathbf{0.577}$$

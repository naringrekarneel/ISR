# Module 3 • Topic 8: Learning to Rank (LTR)

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Classical formulas like BM25 judge a web page using *only* word counts inside the page. Real search engines have **hundreds of clues** (Does the word appear in the title? How popular is the site? How many people clicked it before? How fresh is the article?). Instead of a human guessing hand-tuned weights (`0.5*BM25 + 0.3*PageRank + ...`), **Learning to Rank (LTR)** trains a Machine Learning model on past search examples to automatically learn how to sort documents from best to worst.

### Deeper Technical Level
**Learning to Rank (LTR)** applies supervised (or semi-supervised) machine learning to construct a ranking function $f(q, d) \in \mathbb{R}$ from multi-dimensional **query–document feature vectors** $\mathbf{x}_{q,d}$.
- **Training Data:** Triples $(q, d_i, y_i)$ where $y_i$ is a relevance grade (e.g., $\{0, 1, 2, 3, 4\}$ from human annotators or implicit click logs).
- **Core Idea:** Because search evaluation cares about **relative ordering** (especially at the top ranks like NDCG@10), LTR designs specialized loss functions categorized into **Pointwise**, **Pairwise**, and **Listwise** approaches.

---

## 2. Real-World Intuition & Exam Context

- **Typical Multi-Stage Architecture:** Running a 1,000-tree Gradient Boosted Decision Tree (GBDT) over 10 million documents per query is too slow. So **BM25** quickly fetches the top ~1,000 candidates, and **LTR** reranks those top 1,000 using rich features in milliseconds.
- **Common LTR Feature Types ($\mathbf{x}_{q,d}$):**
  1. **Query–Document Features:** BM25(title), BM25(body), BM25(anchor text), TF-IDF cosine, exact phrase match count, URL term match.
  2. **Document-Only (Static) Features:** PageRank, domain authority, document length, spam score, publication age/freshness.
  3. **Query-Only Features:** Query length, inverse collection term frequency, query category (navigational vs. informational).
- **Exam Favorite:** Know the exact difference between **Pointwise, Pairwise, and Listwise**—especially why **LambdaMART** (Pairwise + Listwise metric weighting) dominates tabular LTR benchmarks.

---

## 3. Key Paradigms, Algorithms & Loss Functions

### A. 1. Pointwise Approach
Treats each $(q, d_i)$ independently as standard **regression** or **ordinal/binary classification** predicting exact label $y_i$:
$$\mathcal{L}_{\text{pointwise}} = \sum_{i} \bigl(f(\mathbf{x}_{q,d_i}) - y_i\bigr)^2$$
- **Algorithms:** Subset Regression, Logistic Regression, Pranking, McRank.
- **Pros:** Simple; uses off-the-shelf ML libraries.
- **Cons:** Ignores **relative order** between documents in the same query; queries with 500 candidates dominate queries with 10 candidates.

### B. 2. Pairwise Approach
Forms ordered pairs $(d_i, d_j)$ from the *same* query where $y_i > y_j$, turning ranking into **binary classification**: *"Should $d_i$ be scored higher than $d_j$?"*
- **RankNet (Burges et al.):** Models probability $P_{ij} = P(d_i \succ d_j) = \sigma(s_i - s_j) = \frac{1}{1 + e^{-(s_i - s_j)}}$ with pairwise cross-entropy loss (for target $\bar{P}_{ij} = 1$ when $y_i > y_j$):
  $$\mathcal{L}_{\text{RankNet}} = -\log P_{ij} = \ln\!\bigl(1 + e^{-(s_i - s_j)}\bigr)$$
- **RankSVM:** Uses Hinge Loss $\max(0,\; 1 - (s_i - s_j))$ to maximize the margin between better and worse documents.
- **LambdaMART (GBDT + $\Delta\text{NDCG}$ weighting):** Scales each pairwise gradient $\lambda_{ij}$ by how much **NDCG** actually changes if documents $i$ and $j$ are swapped:
  $$\lambda_{ij} = \frac{-\sigma}{1 + e^{\sigma(s_i - s_j)}} \cdot |\Delta \text{NDCG}_{ij}|$$
  *(Fixes the classic pairwise flaw of caring just as much about swapping Rank 99 & 100 as swapping Rank 1 & 2!)*

### C. 3. Listwise Approach
Takes the **entire ranked list** of documents for a query as a single training instance and directly optimizes list-level distributions or metrics:
- **ListNet:** Uses Softmax to form a top-1 probability distribution over scores $s$ and ground-truth labels $y$, minimizing KL-divergence / cross-entropy between the two distributions.
- **ListMLE / AdaRank / SoftRank:** Optimize likelihood of the ground-truth permutation or smooth approximations of NDCG/MAP directly.

### D. Comparison Table: Pointwise vs. Pairwise vs. Listwise
| Paradigm | Input Unit | Core Loss / Objective | Representative Models | Major Limitation |
| :--- | :--- | :--- | :--- | :--- |
| **Pointwise** | Single $(q, d_i)$ | Regression / Classification ($y_i$) | Linear Reg., GBDT Reg., McRank | Ignores relative order & query grouping |
| **Pairwise** | Pair $(d_i, d_j)$ with $y_i > y_j$ | Pairwise Cross-Entropy / Hinge | RankSVM, RankNet, **LambdaMART** | $O(n^2)$ pairs; top ranks unweighted without $\Delta\text{NDCG}$ |
| **Listwise** | Full doc list $\{d_1, \dots, d_n\}$ | Permutation / List Metric Loss | ListNet, ListMLE, AdaRank | Higher training complexity / non-smooth metrics |

---

## 4. Step-by-Step Worked Example (RankNet + LambdaMART Intuition)

For query $q$, we have two documents:
- **$d_1$:** ground-truth label $y_1 = 2$ (Highly Relevant)
- **$d_2$:** ground-truth label $y_2 = 0$ (Irrelevant)

Suppose our model currently outputs **wrong scores**: $s_1 = 1.0$, $s_2 = 2.0$ (so $d_2$ is wrongly placed at Rank 1 and $d_1$ at Rank 2!).

**Step 1: Compute RankNet Pairwise Probability ($d_1 \succ d_2$)**
$$s_1 - s_2 = 1.0 - 2.0 = -1.0$$
$$P_{12} = \frac{1}{1 + e^{-(s_1 - s_2)}} = \frac{1}{1 + e^{1.0}} = \frac{1}{3.718} \approx \mathbf{0.269}$$
*(The model currently thinks there is only a 26.9% chance $d_1$ beats $d_2$!)*

**Step 2: Compute Pairwise Cross-Entropy Loss**
$$\mathcal{L}_{12} = \ln(1 + e^{1.0}) = \ln(3.718) \approx \mathbf{1.313}$$

**Step 3: Compute Gradient Direction**
- $\frac{\partial \mathcal{L}_{12}}{\partial s_1} = P_{12} - 1 = 0.269 - 1 = \mathbf{-0.731}$ *(gradient descent subtracts this, pushing $s_1$ **UP**)*
- $\frac{\partial \mathcal{L}_{12}}{\partial s_2} = 1 - P_{12} = \mathbf{+0.731}$ *(pushes $s_2$ **DOWN**)*

**Step 4: Compute LambdaMART $|\Delta \text{NDCG}|$ Weight**
- **Ideal order** $[y_1=2,\; y_2=0]$: $\text{IDCG} = \frac{2^2 - 1}{\log_2(2)} + 0 = \mathbf{3.000}$.
- **Current wrong order** $[y_2=0,\; y_1=2]$: $\text{DCG} = 0 + \frac{2^2 - 1}{\log_2(3)} = \frac{3}{1.585} \approx \mathbf{1.893} \implies \text{NDCG} = \frac{1.893}{3.000} \approx \mathbf{0.631}$.
- **Swap impact:** $|\Delta \text{NDCG}_{12}| = 1.000 - 0.631 = \mathbf{0.369}$.
- LambdaMART scales the gradient by $0.369$, concentrating tree splits on swaps that fix top-rank errors!

---

## 5. Quick Revision Bullets
- **LTR** combines hundreds of **query-dependent** (BM25, title match) and **query-independent** (PageRank, freshness) features via ML.
- **Pointwise** predicts absolute relevance scores; **Pairwise** predicts relative order of doc pairs; **Listwise** optimizes whole-list metrics (NDCG/MAP).
- **RankNet** minimizes pairwise sigmoid cross-entropy; **RankSVM** maximizes pairwise margin.
- **LambdaMART** (Pairwise gradients × $|\Delta \text{NDCG}|$ over boosted trees) is the gold-standard tabular LTR algorithm.
- Used mainly as a **second-stage reranker** over top-$k$ candidates retrieved by BM25/dense vectors.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why is Pointwise LTR generally inferior to Pairwise and Listwise LTR for search ranking?**
- **Answer:** Search evaluation cares about **relative ordering** within a single query (e.g., whether $d_1$ sits above $d_2$), not exact numerical scores. Pointwise treats documents independently—so a query with 1,000 easy irrelevant documents dominates training loss, and shifting all scores up by a constant changes Pointwise MSE even though the ranking hasn't changed at all.

**Q2. What key innovation turns RankNet into LambdaRank / LambdaMART, and why does it matter?**
- **Answer:** Pure pairwise losses treat every wrong pair equally—so fixing a swap at Rank 99 vs. 100 receives the same gradient weight as fixing Rank 1 vs. 2. **LambdaRank / LambdaMART** multiplies each pairwise gradient by **$|\Delta \text{NDCG}|$** (the change in NDCG from swapping those two items), directly focusing model updates on top-ranked positions without needing to differentiate NDCG directly.

**Q3. Why can't we train a standard decision tree directly on NDCG using ordinary gradient descent?**
- **Answer:** **NDCG** depends on discrete sorting/ranks (`1, 2, 3...`), which makes it a flat step-function whose derivative with respect to model scores is either zero almost everywhere or undefined at rank ties. LTR solves this using smooth pairwise/listwise surrogate losses or Lambda-gradients.

---

### Practical / Problem-Solving Question & Solution

**Q4. For query $q$, three documents have relevance labels $(y_A, y_B, y_C) = (2, 1, 0)$, and a model outputs scores $(s_A, s_B, s_C) = (0.5, 1.5, 0.5)$.**
- **(a)** List all valid ordered training pairs $(d_i \succ d_j)$ used in a **Pairwise** approach.
- **(b)** Compute the **RankNet pairwise loss** $\ln(1 + e^{-(s_i - s_j)})$ for the pair $(A \succ B)$ given $e^{1.0} \approx 2.718$ and $\ln(3.718) \approx 1.313$.
- **(c)** If all scores shifted to $(s_A, s_B, s_C) = (10.5, 11.5, 10.5)$, would Pairwise RankNet loss change? What about Pointwise MSE $(s - y)^2$?

**Step-by-Step Solution:**
- **(a) Valid ordered pairs** *(all pairs where $y_i > y_j$)*:
  1. **$(A \succ B)$** since $2 > 1$
  2. **$(A \succ C)$** since $2 > 0$
  3. **$(B \succ C)$** since $1 > 0$
  *(Total: 3 pairs.)*
- **(b) RankNet loss for $(A \succ B)$:**
  - $s_A - s_B = 0.5 - 1.5 = -1.0$
  - $\mathcal{L}_{AB} = \ln(1 + e^{-(-1.0)}) = \ln(1 + e^{1.0}) = \ln(3.718) \approx \mathbf{1.313}$.
- **(c) Effect of constant $+10$ shift:**
  - **Pairwise RankNet loss:** **Unchanged!** Because $(10.5 - 11.5) = -1.0$, differences $(s_i - s_j)$ are shift-invariant.
  - **Pointwise MSE:** **Explodes upward** (e.g., $(10.5 - 2)^2 = 72.25$ instead of $(0.5 - 2)^2 = 2.25$), proving why Pointwise wastes capacity matching arbitrary score scales rather than relative order!

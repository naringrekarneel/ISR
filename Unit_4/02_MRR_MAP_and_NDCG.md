# Unit IV • Topic 2: Rank-Aware Metrics — MRR, MAP & NDCG

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Set-based Precision and Recall don't care whether the best result is **#1** or buried at **#10** on the page. Rank-aware metrics add a "position penalty":
- **MRR (Mean Reciprocal Rank):** Only cares about **the very first right answer** (great for *"Who is the CEO of Google?"*—if it's at Rank 1 you get `1`, Rank 2 gives `1/2`, Rank 3 gives `1/3`).
- **MAP (Mean Average Precision):** Rewards putting **all** relevant results as high as possible (`1, 2, 3` instead of `8, 9, 10`) using binary (`Yes`/`No`) labels.
- **NDCG (Normalized Discounted Cumulative Gain):** Handles **star ratings** (`3 stars` = Perfect, `2` = Good, `1` = Fair, `0` = Bad) and gives biggest credit for putting 3-star results at the very top!

### Deeper Technical Level
Offline IR evaluation follows the **Cranfield Paradigm** (e.g., TREC benchmarks): a fixed document collection, a standardized query set $Q$, and human relevance judgments (`qrels`). Because modern IR outputs ordered rankings rather than unordered sets, evaluation requires **rank-sensitive metrics**: **MRR**, **MAP**, and **NDCG**.

---

## 2. Real-World Intuition & Exam Context

- **Choosing the Right Metric (Classic Exam & Interview Question!):**
  - **Known-item / QA / Navigational Search** (only 1 answer needed) $\rightarrow$ **MRR**.
  - **Binary multi-result ranking** (e.g., research literature, benchmark evaluation) $\rightarrow$ **MAP**.
  - **Graded relevance web search / Recommender Systems / E-commerce** (`0=bad, 1=fair, 2=good, 3=perfect`) $\rightarrow$ **NDCG@k**.
- **Important Caveat of Cranfield Evaluation:** Offline `qrels` assume static binary/graded topical relevance per document independently—ignoring presentation layout, latency, and real user satisfaction (solved by Topic 3: User-Centric Evaluation).

---

## 3. Key Formulas & Properties

### A. Mean Reciprocal Rank (MRR)
For each query $q_i \in Q$, let $\text{rank}_i$ be the position of the **first** relevant document (if none retrieved, reciprocal rank $= 0$):
$$\text{MRR} = \frac{1}{|Q|} \sum_{i=1}^{|Q|} \frac{1}{\text{rank}_i}$$
- **Range:** $[0, 1]$. Only looks at the **1st relevant hit**!

### B. Average Precision (AP) & Mean Average Precision (MAP)
For a single query $q$ with $|\text{Rel}_q|$ total relevant documents in the corpus, compute $P@k$ at every rank $k$ that contains a relevant document ($\text{rel}(k) \in \{0, 1\}$):
$$\text{AP}(q) = \frac{1}{|\text{Rel}_q|} \sum_{k=1}^{n} P@k \cdot \text{rel}(k), \qquad \text{MAP} = \frac{1}{|Q|} \sum_{q \in Q} \text{AP}(q)$$
*(Note: Dividing by $|\text{Rel}_q|$ ensures unretrieved relevant docs count as $0$ precision, properly penalizing missed hits.)*

### C. DCG, IDCG & NDCG@k
Given graded relevance scores $rel_i \in \{0, 1, 2, 3, \dots\}$ at ranks $i = 1, \dots, k$:
1. **Discounted Cumulative Gain (DCG@k):**
   $$\text{DCG}@k = \sum_{i=1}^{k} \frac{2^{rel_i} - 1}{\log_2(i + 1)}$$
   *(Why $2^{rel_i} - 1$? Exponential gain rewards highly relevant docs (`rel=3` gives gain `7`) much more than marginally relevant ones (`rel=1` gives gain `1`). Note: linear variant uses $\sum \frac{rel_i}{\log_2(i+1)}$.)*
2. **Ideal DCG (IDCG@k):** Sort all available relevance labels in descending order and compute $\text{DCG}@k$ on that ideal permutation.
3. **Normalized DCG (NDCG@k):**
   $$\text{NDCG}@k = \frac{\text{DCG}@k}{\text{IDCG}@k} \in [0, 1]$$
   Normalization makes scores **comparable across different queries** (whether a query has 2 great docs or 20!).

### D. Comparison Table: MRR vs. MAP vs. NDCG
| Metric | Relevance Scale | Considers All Relevant Docs? | Rank Discounting | Primary Use Case |
| :--- | :--- | :---: | :--- | :--- |
| **MRR** | Binary (`0/1`) | No (1st hit only) | $1 / \text{rank}_1$ | Navigational search, Question Answering |
| **MAP** | Binary (`0/1`) | Yes | Precision drop across ranks | Classic TREC, binary ranked retrieval |
| **NDCG@k** | **Graded** (`0..3+`) | Yes (up to $k$) | $1 / \log_2(i + 1)$ | **Web search, LTR, e-commerce ranking** |

---

## 4. Step-by-Step Worked Examples

### Example 1: MRR across 3 Queries
- Query 1: 1st relevant doc at **Rank 1** $\rightarrow \text{RR}_1 = 1/1 = 1.000$
- Query 2: 1st relevant doc at **Rank 3** $\rightarrow \text{RR}_2 = 1/3 \approx 0.333$
- Query 3: 1st relevant doc at **Rank 2** $\rightarrow \text{RR}_3 = 1/2 = 0.500$
$$\text{MRR} = \frac{1 + \frac{1}{3} + \frac{1}{2}}{3} = \frac{11/6}{3} = \frac{11}{18} \approx \mathbf{0.611}$$

### Example 2: NDCG@4 with Graded Relevance
Suppose available relevance grades are `{3, 2, 1, 1}`, and a system ranks them as **`[3, 0, 2, 1]`** at Ranks 1..4 (note a `0`-relevance doc snuck into Rank 2!).

**Step 1: Compute DCG@4** *(using $\log_2 2 = 1,\; \log_2 3 \approx 1.585,\; \log_2 4 = 2,\; \log_2 5 \approx 2.322$)*
$$\text{DCG}@4 = \frac{2^3 - 1}{\log_2(2)} + \frac{2^0 - 1}{\log_2(3)} + \frac{2^2 - 1}{\log_2(4)} + \frac{2^1 - 1}{\log_2(5)}$$
$$= \frac{7}{1} + \frac{0}{1.585} + \frac{3}{2} + \frac{1}{2.322} = 7 + 0 + 1.5 + 0.431 = \mathbf{8.931}$$

**Step 2: Compute IDCG@4 (Ideal Order `[3, 2, 1, 1]`)**
$$\text{IDCG}@4 = \frac{7}{1} + \frac{3}{1.585} + \frac{1}{2} + \frac{1}{2.322} = 7 + 1.893 + 0.5 + 0.431 = \mathbf{9.824}$$

**Step 3: Normalize**
$$\text{NDCG}@4 = \frac{8.931}{9.824} \approx \mathbf{0.909}$$

---

## 5. Quick Revision Bullets
- **Cranfield Paradigm** evaluates IR offline using: **Collection + Queries + Relevance Judgments (`qrels`)**.
- **MRR** looks solely at the **first relevant hit** ($1/\text{rank}_1$); ideal for QA and navigational queries.
- **MAP** averages Precision at every relevant hit across all queries—requires binary relevance.
- **NDCG@k** supports **multi-level graded relevance** (`0, 1, 2, 3`), applies **$\log_2(i+1)$ rank discount**, and normalizes by **IDCG@k** to keep scores in $[0, 1]$ across queries.
- **NDCG** is the standard target metric in **Learning to Rank (LambdaMART)** and modern web search.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why does MRR fall short for an exploratory research query like "causes of climate change"?**
- **Answer:** MRR only evaluates the rank of the **very first** relevant result (`rank_1`). If a system places one good article at Rank 1 and 9 spam articles at Ranks 2–10, MRR scores a perfect `1.0`—completely ignoring the poor quality of the rest of the page. Exploratory queries require **MAP** or **NDCG@10**.

**Q2. Why do we divide DCG@k by IDCG@k to obtain NDCG@k?**
- **Answer:** Raw DCG depends heavily on how many highly relevant documents exist for a query (a query with 10 `rel=3` documents has a much larger DCG than one with only 1 `rel=1` document). Dividing by **IDCG@k** normalizes every query's best possible score to **`1.0`**, allowing fair averaging across diverse queries.

**Q3. Explain the difference between using $\frac{rel_i}{\log_2(i+1)}$ vs. $\frac{2^{rel_i}-1}{\log_2(i+1)}$ in DCG.**
- **Answer:** The exponential gain **$2^{rel_i} - 1$** strongly widens the reward gap for top-grade documents (`rel=3` yields gain `7` vs. `rel=1` yielding `1`—7× more instead of 3×), pushing ranking models to prioritize "Perfect" results over "Okay" ones at the top.

---

### Practical / Problem-Solving Question & Solution

**Q4. For a query, the ideal top-3 relevance grades are `[3, 2, 0]`, while System X returns `[2, 0, 3]` at Ranks 1, 2, 3. Compute $\text{NDCG}@3$ using $\frac{2^{rel_i}-1}{\log_2(i+1)}$ ($\log_2 3 \approx 1.585$).**

**Step-by-Step Solution:**
1. **$\text{DCG}@3$ of System X (`[2, 0, 3]`):**
   $$\text{DCG}@3 = \frac{2^2 - 1}{\log_2 2} + \frac{2^0 - 1}{\log_2 3} + \frac{2^3 - 1}{\log_2 4} = \frac{3}{1} + 0 + \frac{7}{2} = 3.0 + 3.5 = \mathbf{6.500}$$
2. **$\text{IDCG}@3$ (`[3, 2, 0]`):**
   $$\text{IDCG}@3 = \frac{2^3 - 1}{\log_2 2} + \frac{2^2 - 1}{\log_2 3} + 0 = \frac{7}{1} + \frac{3}{1.585} = 7.0 + 1.893 = \mathbf{8.893}$$
3. **$\text{NDCG}@3$:**
   $$\text{NDCG}@3 = \frac{6.500}{8.893} \approx \mathbf{0.731}$$

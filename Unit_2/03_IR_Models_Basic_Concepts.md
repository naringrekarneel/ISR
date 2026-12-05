# Module 2 • Topic 3: IR Models — Basic Concepts

## 1. Simple Explanation

### ELI5 (Intuitive Level)
An index tells you *where* words live, like a neat file cabinet. An **IR Model** is the **judge** that reads your search question, looks at the documents, and decides *which ones match and in what order they should appear on page 1*. Different IR models are just different "judging rules"—some check strict yes/no checkboxes (**Boolean**), some measure word-arrow angles (**Vector Space**), and some estimate odds (**Probabilistic / Language Models**).

### Deeper Technical Level
Formally (Baeza-Yates & Ribeiro-Neto), any Information Retrieval model is characterized by a **4-tuple**:
$$\mathcal{M} = [D,\; Q,\; F,\; R(q_i, d_j)]$$
1. **$D$:** Set of logical representations (views) for documents (e.g., sets of index terms, TF-IDF vectors, token distributions).
2. **$Q$:** Set of logical representations for user queries.
3. **$F$:** Theoretical framework modeling document/query representations and their interactions (Set Theory, Linear Algebra, Probability, or Neural Networks).
4. **$R(q_i, d_j)$:** **Ranking function** assigning a real score (or binary match) ordering documents $d_j$ for query $q_i$.

---

## 2. Real-World Intuition & Exam Context

- **Information Need vs. Query:** A user's mental goal (*"How do I fix a slow laptop?"*) is their **information need**; what they type (`laptop running slow`) is the **query**. IR models bridge the gap between imperfect keywords and true user **relevance**.
- **Topical Relevance vs. User Utility:** Relevance depends on the human user, not just matching words—leading to two major problems IR models must address:
  - **Synonymy:** Different words, same meaning (*car* vs. *automobile*) → hurts **Recall**.
  - **Polysemy:** Same word, different meanings (*apple* fruit vs. *Apple* Inc.) → hurts **Precision**.
- **Exam Favorite:** Whenever you're asked about IR models, always distinguish **exact-match set retrieval** (Boolean) from **best-match ranked retrieval** (VSM, BM25, LM), and know **Precision, Recall, $F_1$, MAP, and NDCG**.

---

## 3. Key Concepts, Taxonomy & Evaluation Formulas

### A. Taxonomy of IR Models
| Category | Mathematical Framework ($F$) | Representative Models | Output Type |
| :--- | :--- | :--- | :--- |
| **Set-Theoretic** | Set theory / Boolean algebra | Boolean, Fuzzy, Extended Boolean | Unranked set (or p-norm score) |
| **Algebraic** | Linear algebra (vector spaces) | Vector Space Model (TF-IDF), LSI | Continuous similarity rank |
| **Probabilistic** | Probability theory & Bayes' theorem | BIM, Okapi BM25, Language Models | Probability / log-odds rank |
| **ML / Neural** | Supervised optimization & deep attention | LTR, BERT Cross-Encoder, Dense Bi-Encoder | Learned relevance rank |

### B. Core Evaluation Metrics (Must-Remember Formulas!)
Given retrieved set $\text{Ret}$ and truly relevant set $\text{Rel}$:
1. **Precision ($P$)** *(accuracy of returned results)*:
   $$P = \frac{|\text{Rel} \cap \text{Ret}|}{|\text{Ret}|} = \frac{TP}{TP + FP}$$
2. **Recall ($R$)** *(coverage of all relevant docs)*:
   $$R = \frac{|\text{Rel} \cap \text{Ret}|}{|\text{Rel}|} = \frac{TP}{TP + FN}$$
3. **$F_1$-Score** *(harmonic mean balancing $P$ and $R$)*:
   $$F_1 = \frac{2 P R}{P + R}$$
4. **Mean Reciprocal Rank (MRR)** *(when only the 1st relevant result matters, e.g., QA)*:
   $$\text{MRR} = \frac{1}{|Q|} \sum_{i=1}^{|Q|} \frac{1}{\text{rank}_i}$$
5. **Average Precision (AP) & MAP** *(rank-sensitive binary relevance)*:
   $$\text{AP} = \frac{1}{|\text{Rel}|} \sum_{k=1}^{|\text{Ret}|} P@k \cdot \text{rel}(k), \qquad \text{MAP} = \frac{1}{|Q|} \sum_{q \in Q} \text{AP}(q)$$
6. **NDCG@k (Normalized Discounted Cumulative Gain)** *(handles **graded** relevance $rel_i \in \{0,1,2,3\}$)*:
   $$\text{DCG}@k = \sum_{i=1}^{k} \frac{2^{rel_i} - 1}{\log_2(i + 1)}, \qquad \text{NDCG}@k = \frac{\text{DCG}@k}{\text{IDCG}@k}$$
   where $\text{IDCG}@k$ is the maximum possible $\text{DCG}@k$ obtained by sorting results in ideal descending relevance order.

---

## 4. Step-by-Step Worked Example

Suppose a collection has **4 truly relevant documents** ($|\text{Rel}| = 4$). For a query, an IR system returns **5 ranked documents**:
- Rank 1: **Relevant**
- Rank 2: **Non-Relevant**
- Rank 3: **Relevant**
- Rank 4: **Non-Relevant**
- Rank 5: **Relevant**

**Step 1: Compute Precision, Recall, and $F_1$**
- $TP = 3$, $FP = 2$, $FN = 4 - 3 = 1$.
- $P = \frac{3}{5} = \mathbf{0.60}$
- $R = \frac{3}{4} = \mathbf{0.75}$
- $F_1 = \frac{2(0.60)(0.75)}{0.60 + 0.75} = \frac{0.90}{1.35} = \frac{2}{3} \approx \mathbf{0.667}$

**Step 2: Compute Average Precision (AP)**
Compute $P@k$ only at positions where a **relevant** document appeared (Ranks 1, 3, 5):
- $P@1 = \frac{1}{1} = 1.000$
- $P@3 = \frac{2}{3} \approx 0.667$
- $P@5 = \frac{3}{5} = 0.600$
$$\text{AP} = \frac{1.000 + \frac{2}{3} + 0.600}{4} = \frac{\frac{15 + 10 + 9}{15}}{4} = \frac{34}{60} \approx \mathbf{0.567}$$

**Step 3: Compute MRR (for this single query)**
- First relevant document is at Rank 1 $\implies \text{RR} = \frac{1}{1} = \mathbf{1.0}$.

---

## 5. Quick Revision Bullets
- Every IR model is defined by **$[D, Q, F, R(q_i, d_j)]$** (Document view, Query view, Framework, Ranking function).
- **Synonymy** lowers **Recall**; **Polysemy** lowers **Precision**.
- **Precision vs. Recall trade-off:** Retrieving more documents raises Recall but typically lowers Precision.
- **MAP** evaluates **binary** ranked lists across queries; **NDCG** evaluates **multi-level graded** relevance with logarithmic rank discounting.
- Modern search balances **effectiveness** (relevance quality) with **efficiency** (latency & throughput).

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Explain the four components of the formal IR model tuple $[D, Q, F, R(q_i, d_j)]$.**
- **Answer:** **$D$** is the representation of documents (e.g., sets of words or vectors); **$Q$** is the representation of user queries; **$F$** is the mathematical framework (set theory, linear algebra, or probability) connecting $D$ and $Q$; and **$R(q_i, d_j)$** is the ranking function assigning a relevance score to document $d_j$ given query $q_i$.

**Q2. Why do web search engines prefer NDCG over simple Precision/Recall?**
- **Answer:** Precision and Recall treat retrieved sets as unordered and binary (relevant or not). Web search results are **ranked lists** where top positions (Rank 1 vs. Rank 10) matter far more, and documents have **graded relevance** (e.g., perfect, good, fair, irrelevant). **NDCG** accounts for both graded relevance gains and logarithmic rank penalties.

**Q3. How do synonymy and polysemy affect Precision and Recall?**
- **Answer:** **Synonymy** (using *physician* when documents say *doctor*) misses valid documents, causing false negatives and reducing **Recall**. **Polysemy** (searching *java* for programming and getting coffee pages) returns irrelevant documents, causing false positives and reducing **Precision**.

---

### Practical / Problem-Solving Question & Solution

**Q4. A query has 3 relevant documents in a corpus. System A returns `[Rel, NonRel, NonRel, Rel]` (4 results), while System B returns `[NonRel, Rel, Rel, NonRel]` (4 results). Compute Precision, Recall, $F_1$, and Average Precision (AP) for both systems. Which system ranks better?**

**Step-by-Step Solution:**
- **Common Precision, Recall, $F_1$ (both retrieved 2 relevant out of 4 returned, out of 3 total relevant):**
  - $P = \frac{2}{4} = \mathbf{0.50}$, $R = \frac{2}{3} \approx \mathbf{0.667}$, $F_1 = \frac{2(0.5)(2/3)}{0.5 + 2/3} = \frac{2/3}{7/6} = \frac{4}{7} \approx \mathbf{0.571}$.
  - *(Notice Precision, Recall, and $F_1$ look identical—they ignore ranking order!)*
- **System A AP:** Relevant docs at Ranks 1 and 4:
  - $P@1 = 1/1 = 1.0$, $P@4 = 2/4 = 0.5$.
  - $\text{AP}_A = \frac{1.0 + 0.5}{3} = \frac{1.5}{3} = \mathbf{0.500}$.
- **System B AP:** Relevant docs at Ranks 2 and 3:
  - $P@2 = 1/2 = 0.5$, $P@3 = 2/3 \approx 0.667$.
  - $\text{AP}_B = \frac{0.5 + 0.667}{3} = \frac{1.167}{3} \approx \mathbf{0.389}$.
- **Conclusion:** **System A** ranks better ($\text{AP}_A = 0.500 > \text{AP}_B = 0.389$) because it places a relevant document at Rank 1.

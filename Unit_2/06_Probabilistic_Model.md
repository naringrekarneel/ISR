# Module 2 • Topic 6: Probabilistic Model (BIM & Okapi BM25)

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Suppose a detective tries to rank suspects by asking: *"Given the clues in the user's query, what are the **odds** that Document X is the culprit (relevant) rather than innocent (non-relevant)?"*
- **BIM (Binary Independence Model)** acts like a simple checklist of yes/no clues: rare clues found in relevant docs boost the odds way more than common clues.
- **Okapi BM25** upgrades that detective with two smart street-smarts: (1) repeating a clue 50 times doesn't give 50× the credit (**TF saturation**), and (2) a huge 5,000-word book naturally has more word hits than a 100-word summary (**length normalization**).

### Deeper Technical Level
Grounded in **Probability Theory** and **Bayes' Theorem**, the Probabilistic Model rests on **Robertson's Probability Ranking Principle (PRP)**:
> *Optimal retrieval effectiveness is achieved when documents are ranked in decreasing order of their estimated probability of relevance $P(R = 1 \mid q, d)$.*

Two milestones dominate exams and production search engines:
1. **Binary Independence Model (BIM):** Classic theoretical foundation using binary term presence and Bayes odds ratios.
2. **Okapi BM25:** The industry-standard sparse ranking function (used in Elasticsearch, Lucene, and first-stage neural pipelines) extending probabilistic weighting with **term frequency saturation** and **document length normalization**.

---

## 2. Real-World Intuition & Exam Context

- **Why BM25 Beats Plain TF-IDF in Practice:**
  - In plain TF-IDF, a term appearing 20 times contributes 20× weight; in **BM25**, returns diminish rapidly after ~3–5 occurrences (asymptotic cap at $k_1 + 1$).
  - Plain TF-IDF cosine uses strict $L_2$ normalization; **BM25** lets you smoothly tune length penalty with $b \in [0, 1]$ relative to average document length (`avgdl`).
- **Relevance Feedback Connection:** BIM naturally explains **relevance feedback**—once a user marks a few relevant docs, the system updates $p_i = P(x_i = 1 \mid R = 1)$ directly from those judged docs (**Robertson–Sparck Jones weights**).

---

## 3. Key Formulas & Derivations

### A. Binary Independence Model (BIM)
Assume document $d$ has binary vector $\vec{x} \in \{0, 1\}^V$ and terms are **conditionally independent** given relevance ($R=1$ vs. $R=0$). Using log-odds:
$$O(R \mid q, d) = \frac{P(R = 1 \mid q, d)}{P(R = 0 \mid q, d)} = \frac{P(R=1 \mid q)}{P(R=0 \mid q)} \cdot \frac{P(d \mid R=1, q)}{P(d \mid R=0, q)}$$
Dropping the constant query prior and simplifying terms absent from $q$, the **Retrieval Status Value (RSV)** sums over query terms present in $d$:
$$\text{RSV}_d = \sum_{i : x_i = q_i = 1} \log \frac{p_i (1 - u_i)}{u_i (1 - p_i)}$$
where:
- $p_i = P(x_i = 1 \mid R = 1, q)$ *(prob. term $i$ appears in a relevant doc)*
- $u_i = P(x_i = 1 \mid R = 0, q)$ *(prob. term $i$ appears in a non-relevant doc)*

**Before any user feedback (initial estimate):** Assume $p_i = 0.5$ and $u_i \approx \frac{\text{df}_i}{N}$ (most docs are non-relevant), yielding the classic **RSJ / Probabilistic IDF weight**:
$$c_i \approx \log \frac{1 - \text{df}_i / N}{\text{df}_i / N} = \log \frac{N - \text{df}_i}{\text{df}_i} \quad \xrightarrow{\text{smoothed}} \quad \ln \frac{N - \text{df}_i + 0.5}{\text{df}_i + 0.5}$$

### B. Okapi BM25 Formula (Must-Know!)
$$\text{BM25}(q, d) = \sum_{t \in q} \text{IDF}(t) \cdot \frac{\text{tf}_{t,d} \cdot (k_1 + 1)}{\text{tf}_{t,d} + k_1 \cdot \left(1 - b + b \cdot \frac{|d|}{\text{avgdl}}\right)}$$
where:
- $\text{IDF}(t) = \ln\!\left(\frac{N - \text{df}_t + 0.5}{\text{df}_t + 0.5}\right)$ *(or Lucene's non-negative variant $\ln\!\left(1 + \frac{N - \text{df}_t + 0.5}{\text{df}_t + 0.5}\right)$ to prevent negative scores if $\text{df}_t > N/2$)*.
- **$|d|$**: length of document $d$ (in tokens); **$\text{avgdl}$**: average document length across the corpus.
- **$k_1 \in [1.2, 2.0]$** *(TF saturation parameter)*:
  - $k_1 = 0 \implies$ binary TF (reduces to BIM!).
  - Higher $k_1 \implies$ slower saturation (more credit for extra term repeats).
- **$b \in [0, 1]$** *(length normalization parameter, usually $b = 0.75$)*:
  - $b = 0 \implies$ no length normalization.
  - $b = 1 \implies$ full length normalization.

### C. BIM vs. BM25 vs. VSM
| Feature | VSM (TF-IDF) | BIM | Okapi BM25 |
| :--- | :--- | :--- | :--- |
| **Theoretical Basis** | Linear algebra (cosine) | Probability (Bayes log-odds) | Probabilistic + 2-Poisson approx. |
| **Term Frequency** | Raw or $\log$ TF | Binary ($0$ or $1$) | **Saturating TF** (capped at $k_1 + 1$) |
| **Length Normalization** | Cosine $L_2$ norm | None | **Tunable** via $b$ and $|d|/\text{avgdl}$ |

---

## 4. Step-by-Step Worked Example (Okapi BM25)

Suppose $N = 100$ documents, $\text{avgdl} = 100$ words, $k_1 = 1.5$, $b = 0.75$.
Query $q = \text{"retrieval"}$, which appears in $\text{df} = 10$ documents.
Compare **Doc A** ($|d_A| = 100$, $\text{tf} = 3$) vs. **Doc B** ($|d_B| = 200$, $\text{tf} = 3$).

**Step 1: Compute IDF (Robertson RSJ formula)**
$$\text{IDF}(\text{retrieval}) = \ln\!\left(\frac{100 - 10 + 0.5}{10 + 0.5}\right) = \ln\!\left(\frac{90.5}{10.5}\right) = \ln(8.619) \approx \mathbf{2.154}$$

**Step 2: Compute Length Normalization Factor $B = 1 - b + b \cdot \frac{|d|}{\text{avgdl}}$**
- **Doc A** ($|d_A|/\text{avgdl} = 100/100 = 1$):
  $$B_A = 1 - 0.75 + 0.75(1) = \mathbf{1.00}$$
- **Doc B** ($|d_B|/\text{avgdl} = 200/100 = 2$):
  $$B_B = 1 - 0.75 + 0.75(2) = \mathbf{1.75}$$

**Step 3: Compute Saturated TF Component**
- **Doc A:**
  $$\frac{3 \times (1.5 + 1)}{3 + 1.5(1.00)} = \frac{7.5}{4.5} = \frac{5}{3} \approx \mathbf{1.667}$$
- **Doc B:**
  $$\frac{3 \times (1.5 + 1)}{3 + 1.5(1.75)} = \frac{7.5}{3 + 2.625} = \frac{7.5}{5.625} = \frac{4}{3} \approx \mathbf{1.333}$$

**Step 4: Compute Final BM25 Score**
- $\text{BM25}(q, d_A) = 2.154 \times 1.667 \approx \mathbf{3.59}$
- $\text{BM25}(q, d_B) = 2.154 \times 1.333 \approx \mathbf{2.87}$

**Result:** **Doc A > Doc B** — both mention `"retrieval"` 3 times, so the shorter document (Doc A) is more focused on the topic and scores higher!

---

## 5. Quick Revision Bullets
- **Probability Ranking Principle (PRP):** Rank documents by decreasing $P(R = 1 \mid q, d)$.
- **BIM** relies on **binary term presence** + **conditional term independence**, deriving log-odds RSV weights.
- **Okapi BM25** adds **TF saturation ($k_1$)** and **document length normalization ($b$)** to probabilistic IDF.
- When **$\text{tf} \to \infty$**, BM25's TF term approaches the upper cap **$(k_1 + 1)$**—defeating keyword stuffing.
- Setting **$k_1 = 0$** collapses BM25 back to binary matching; setting **$b = 0$** disables length normalization.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. State the Probability Ranking Principle (PRP) and the key independence assumption made by BIM.**
- **Answer:** The **PRP** states that optimal retrieval performance is achieved by ranking documents in decreasing order of their probability of relevance $P(R = 1 \mid q, d)$. To make estimation tractable across thousands of terms, **BIM** assumes **conditional term independence**: terms occur independently of each other within the set of relevant documents ($R=1$) and within the set of non-relevant documents ($R=0$).

**Q2. Explain the exact roles of hyperparameters $k_1$ and $b$ in Okapi BM25.**
- **Answer:** **$k_1$** controls **term frequency saturation**—how quickly extra occurrences of a word stop adding score (smaller $k_1$ = faster saturation; $k_1 = 0$ ignores frequency completely). **$b \in [0, 1]$** controls **document length normalization**—how strongly long documents are penalized relative to $\text{avgdl}$ ($b=0$ gives no length penalty; $b=1$ applies full proportional normalization).

**Q3. Why can standard RSJ IDF become negative if a term appears in more than half the corpus ($\text{df}_t > N/2$), and how does Lucene BM25 fix it?**
- **Answer:** When $\text{df}_t > N/2$, $N - \text{df}_t < \text{df}_t$, so $\frac{N - \text{df}_t + 0.5}{\text{df}_t + 0.5} < 1$, making its $\ln$ negative (penalizing documents for containing a common word!). Lucene fixes this by adding `1` inside the logarithm: $\ln\!\left(1 + \frac{N - \text{df}_t + 0.5}{\text{df}_t + 0.5}\right) > 0$.

---

### Practical / Problem-Solving Question & Solution

**Q4. Given $N = 1000$, $\text{avgdl} = 50$, $k_1 = 1.2$, $b = 0.75$. For query `"bm25"` ($\text{df} = 20$), compute the BM25 score of Doc X with $|d_X| = 50$ and $\text{tf} = 2$, using Lucene's non-negative IDF $\ln\!\left(1 + \frac{N - \text{df} + 0.5}{\text{df} + 0.5}\right)$. Also find the theoretical maximum TF multiplier as $\text{tf} \to \infty$.**

**Step-by-Step Solution:**
1. **IDF:**
   $$\text{IDF} = \ln\!\left(1 + \frac{1000 - 20 + 0.5}{20 + 0.5}\right) = \ln\!\left(1 + \frac{980.5}{20.5}\right) = \ln(1 + 47.829) = \ln(48.829) \approx \mathbf{3.888}$$
2. **Length normalization factor ($|d_X| = \text{avgdl} = 50$):**
   $$B_X = 1 - 0.75 + 0.75\left(\frac{50}{50}\right) = 1.00$$
3. **TF factor ($\text{tf} = 2$):**
   $$\frac{2 \times (1.2 + 1)}{2 + 1.2(1.00)} = \frac{4.4}{3.2} = \mathbf{1.375}$$
4. **BM25 Score:**
   $$\text{BM25} = 3.888 \times 1.375 \approx \mathbf{5.346}$$
5. **Maximum TF multiplier ($\text{tf} \to \infty$):**
   $$\lim_{\text{tf} \to \infty} \frac{\text{tf} \cdot (k_1 + 1)}{\text{tf} + k_1 B} = k_1 + 1 = 1.2 + 1 = \mathbf{2.2}$$

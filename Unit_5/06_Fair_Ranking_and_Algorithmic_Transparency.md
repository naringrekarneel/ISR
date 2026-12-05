# Unit V • Topic 6: Fair Ranking & Algorithmic Transparency

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Suppose two job applicants, Alice and Bob, have the **exact same skills**, and a hiring search engine puts Alice at **Rank 1** and Bob at **Rank 2**. Because recruiters almost always click Rank 1 and rarely scroll down, Alice gets **10× more interviews** than Bob!
And if the engine never explains *why* it ordered them that way, nobody can catch hidden prejudice!
**Fair Ranking & Algorithmic Transparency** makes sure search rankings give **fair visibility** to equally qualified people/sites, prevent self-reinforcing rich-get-richer loops, and clearly document **how and why** rankings are produced.

### Deeper Technical Level
Search rankings shape economic opportunities (jobs, sellers, news, citations). Because user attention decays sharply down a ranked list (**Position Attention Bias**), classical **Probability Ranking Principle (PRP)**—ranking strictly by individual estimated relevance—can violate **two-sided fairness** (harming content providers/protected groups even when users are indifferent!).
**Fair Ranking & Algorithmic Transparency** integrates mathematical exposure constraints, bias auditing, and clear accountability artifacts into retrieval systems.

---

## 2. Sources of Bias & Feedback Loops in Search

1. **Data / Historical Bias:** Training corpora or historical click logs reflect societal stereotypes (e.g., image search returning skewed gender ratios for `"CEO"` or `"nurse"`).
2. **Algorithmic / Representation Bias:** Embeddings encode cultural associations, or sparse/dense models favor dominant dialects/formats.
3. **Presentation / Position Bias:** Rank 1 captures ~35–50% of clicks while Rank 10 captures ~2%—creating massive **exposure disparity** even for tiny score differences (`0.811` vs `0.810`).
4. **Rich-Get-Richer Feedback Loops:** Rank 1 gets more clicks $\to$ LTR treats more clicks as higher relevance $\to$ Rank 1 locks in permanently while Rank 5 starves of clicks!

---

## 3. Fairness Definitions, Algorithms & Transparency Frameworks

### A. Formal Fairness Definitions in Ranking (Singh & Joachims)
Let $v_k$ be the **attention/exposure weight** at rank $k$ (typically $v_k = \frac{1}{\log_2(k + 1)}$ or geometric decay $\gamma^{k-1}$).
For a group $G$ (e.g., female vs. male authors, small vs. large sellers):
1. **Demographic Parity (Equal Average Exposure):**
   $$\text{Exposure}(G_1) = \text{Exposure}(G_2)$$
   *(Checked in practice via **Disparate Impact Ratio**: $\frac{\text{Exposure}(G_{\text{min}})}{\text{Exposure}(G_{\text{maj}})} \ge 0.80$, the classic "80% rule".)*
2. **Disparate Treatment / Merit-Proportional Exposure (Equity of Attention):**
   Exposure received by each group must be **proportional to its average relevance merit**:
   $$\frac{\text{Exposure}(G_1)}{\text{Merit}(G_1)} = \frac{\text{Exposure}(G_2)}{\text{Merit}(G_2)}$$
3. **Disparate Impact (Economic Utility):** Realized click-through / economic gain is proportional to merit.
4. **Individual Fairness:** Two items with equal merit receive equal expected exposure.

### B. Fair Reranking Mechanisms
- **Why Deterministic Single Rankings Cannot Always Be Fair:** Even if Alice and Bob tie at exact merit `0.90`, *someone* has to sit at Rank 1 in a single static list!
- **Stochastic / Amortized Fair Ranking (Birkhoff–von Neumann Decomposition):** Learn a **probabilistic ranking policy** (doubly stochastic matrix $P_{i,k}$ = probability item $i$ appears at rank $k$) maximizing expected relevance subject to linear exposure-fairness constraints—so across queries, Alice and Bob share Rank 1 fairly!
- **Prefix Fairness (`FA*IR`):** Guarantees a minimum representation of protected candidates inside every top-$k$ prefix ($k = 1, 2, \dots, n$) without violating rank order within each group.

### C. Algorithmic Transparency & Auditing
| Transparency Layer | Concrete Practice | Purpose |
| :--- | :--- | :--- |
| **System Documentation** | **Model Cards** (Mitchell et al.) & **Datasheets for Datasets** | Document intended scope, training data biases, and subgroup evaluation metrics |
| **User-Facing Explanations** | *"Why am I seeing this?"*, source provenance tags, ad/sponsored labels | Empower end users to verify authority and separate paid ads from organic rank |
| **Regulatory & External Audits** | Audit trails, counterfactual bias testing, **EU Digital Services Act (DSA)** disclosure | Enforce public accountability of major search platforms |

---

## 4. Step-by-Step Worked Example (Position Exposure & Amortized Fairness)

Suppose 4 candidates have **equal relevance merit** ($0.90$ each): 2 from Group A (`A1, A2`) and 2 from Group B (`B1, B2`).
Position exposure weights follow $v_k = \frac{1}{\log_2(k + 1)}$:
- Rank 1: $v_1 = \frac{1}{\log_2 2} = \mathbf{1.000}$
- Rank 2: $v_2 = \frac{1}{\log_2 3} \approx \mathbf{0.631}$
- Rank 3: $v_3 = \frac{1}{\log_2 4} = \mathbf{0.500}$
- Rank 4: $v_4 = \frac{1}{\log_2 5} \approx \mathbf{0.431}$

**Step 1: Evaluate Biased Ranking `[A1, A2, B1, B2]`**
- $\text{Exp}(A) = 1.000 + 0.631 = \mathbf{1.631}$
- $\text{Exp}(B) = 0.500 + 0.431 = \mathbf{0.931}$
- **Exposure Ratio ($B / A$):** $\frac{0.931}{1.631} \approx \mathbf{0.571}$ ($< 0.80$ — **severe disparate exposure despite equal merit!**)

**Step 2: Try Single Alternating Ranking `[A1, B1, A2, B2]`**
- $\text{Exp}(A) = 1.000 + 0.500 = \mathbf{1.500}$
- $\text{Exp}(B) = 0.631 + 0.431 = \mathbf{1.062}$
- **Exposure Ratio ($B / A$):** $\frac{1.062}{1.500} = \mathbf{0.708}$ (improved, still unequal in a single list!).

**Step 3: Apply Amortized Stochastic Policy**
Serve `[A1, B1, A2, B2]` with probability **0.5** and `[B1, A1, B2, A2]` with probability **0.5**:
- Expected $\text{Exp}(A) = 0.5(1.500) + 0.5(1.062) = \mathbf{1.281}$
- Expected $\text{Exp}(B) = 0.5(1.062) + 0.5(1.500) = \mathbf{1.281}$
- **Expected Ratio:** $\mathbf{1.000}$ (**Exact exposure fairness with zero loss in relevance!**)

---

## 5. Quick Revision Bullets
- **Position attention decay** turns tiny score gaps into massive exposure gaps (**Winner-take-all / Rich-get-richer loops**).
- **Merit-Proportional Fairness** requires $\frac{\text{Exposure}(G_1)}{\text{Merit}(G_1)} = \frac{\text{Exposure}(G_2)}{\text{Merit}(G_2)}$.
- **Stochastic / Amortized Ranking** uses probability distributions over rankings (**Birkhoff–von Neumann**) because one static ordering cannot equalize tied items at Rank 1.
- **FA*IR** ensures protected-group representation across top-$k$ prefixes.
- **Algorithmic Transparency** relies on **Model Cards**, **Datasheets**, **sponsored/organic labeling**, and external audits (e.g., EU DSA).

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why does strictly following the classical Probability Ranking Principle (PRP) sometimes violate Provider Fairness?**
- **Answer:** PRP greedily sorts documents by decreasing estimated relevance, maximizing *short-term user utility* on a single query—but if Group A scores `0.81` and Group B scores `0.80` across 1,000 queries, PRP puts Group A at Rank 1 100% of the time and starves Group B of clicks/exposure, amplifying small biases via click feedback loops.

**Q2. Why do Fair Ranking algorithms often use *stochastic* (randomized) rankings instead of a single deterministic ranking?**
- **Answer:** Because only *one* item can occupy Rank 1 in any single display. If two items have identical merit, any deterministic tie-breaker gives 100% of Rank 1 exposure to one item and 0% to the other. Randomizing across valid permutations achieves exact **amortized fairness** over repeated impressions.

**Q3. What roles do Model Cards and Datasheets for Datasets play in Algorithmic Transparency?**
- **Answer:** **Datasheets** document how training/eval datasets were collected, labeled, and biased (e.g., skewed click logs or demographics). **Model Cards** disclose a ranker's architecture, intended use cases, evaluation metrics broken down across subgroups, and known failure modes—allowing auditors and users to assess fairness and risks before deployment.

---

### Practical / Problem-Solving Question & Solution

**Q4. In a job-search engine, Group A candidates have average merit $0.90$ and Group B candidates have average merit $0.60$.**
- **(a)** If Group A receives average exposure $1.80$ and Group B receives average exposure $1.20$, does this satisfy **Merit-Proportional Exposure Fairness**?
- **(b)** If instead Group A receives $1.80$ and Group B receives $0.60$, compute each group's Exposure-per-Merit ratio and determine whether **Demographic Parity** or **Merit-Proportional Fairness** is violated.

**Step-by-Step Solution:**
- **(a) Check Merit-Proportional Exposure:**
  - Group A: $\frac{1.80}{0.90} = \mathbf{2.00}$
  - Group B: $\frac{1.20}{0.60} = \mathbf{2.00}$
  - **Yes!** Both groups receive **2.00 units of exposure per unit of merit** (fair!).
- **(b) Case where Group B receives $0.60$:**
  - Group A: $\frac{1.80}{0.90} = \mathbf{2.00}$
  - Group B: $\frac{0.60}{0.60} = \mathbf{1.00}$
  - **Both are violated:** Group A receives **2× more exposure per unit of merit** than Group B (violates Merit-Proportional Fairness), and the raw exposure ratio is $\frac{0.60}{1.80} \approx \mathbf{0.333} < 0.80$ (violates Demographic Parity / 80% rule).

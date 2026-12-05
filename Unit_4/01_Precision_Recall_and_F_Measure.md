# Unit IV • Topic 1: Precision, Recall & F-Measure

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Imagine fishing in a pond that holds **10 real fish** and **100 old boots**:
- You cast your net and pull up **5 items**: **4 fish** and **1 boot**.
- **Precision** asks: *"Out of everything you pulled up, how clean was your net?"* → $4/5 = 80\%$ (**no junk!**).
- **Recall** asks: *"Out of all the real fish in the pond, how many did you manage to catch?"* → $4/10 = 40\%$ (**didn't miss them!**).
- **F-Measure** blends both into **one report-card grade**, punishing a system that cheats by returning only 1 super-safe result ($P=100\%, R=10\%$) or returning the entire ocean ($R=100\%, P=0.01\%$).

### Deeper Technical Level
**Precision**, **Recall**, and **$F$-Measure** are the foundational **set-based effectiveness metrics** of Information Retrieval:
- Given a binary relevance judgment per document (`Relevant` vs. `Non-Relevant`), retrieval outcomes form a $2 \times 2$ **confusion (contingency) matrix**:
  - **True Positives ($TP$):** Retrieved & Relevant ($|\text{Rel} \cap \text{Ret}|$)
  - **False Positives ($FP$):** Retrieved & Non-Relevant
  - **False Negatives ($FN$):** Not Retrieved & Relevant
  - **True Negatives ($TN$):** Not Retrieved & Non-Relevant

---

## 2. Real-World Intuition & Exam Context

- **Why "Accuracy" Fails in IR (Classic Exam Question!):**
  In a corpus of 1,000,000 documents where only 10 are relevant, a broken search engine that returns **0 documents** achieves $TN = 999{,}990$, giving:
  $$\text{Accuracy} = \frac{999{,}990}{1{,}000{,}000} = 99.999\% \quad \text{(completely useless!)}$$
  Precision and Recall ignore $TN$, focusing solely on the tiny set of relevant and retrieved items.
- **Domain Trade-offs:**
  - **Web Search (High Precision matters):** Users rarely look past page 1—returning 5 great links beats returning 5,000 noisy ones (**$F_{0.5}$**).
  - **Legal Discovery / Patent / Medical Screening (High Recall matters):** Missing *one* critical precedent or cancer case is catastrophic (**$F_2$**).

---

## 3. Key Formulas, Variants & Curves

### A. Core Set-Based Formulas
1. **Precision ($P$):**
   $$P = \frac{TP}{TP + FP} = \frac{|\text{Rel} \cap \text{Ret}|}{|\text{Ret}|}$$
2. **Recall ($R$):**
   $$R = \frac{TP}{TP + FN} = \frac{|\text{Rel} \cap \text{Ret}|}{|\text{Rel}|}$$
3. **General $F_\beta$-Measure:**
   $$F_\beta = \frac{(1 + \beta^2)\, P \cdot R}{\beta^2 P + R}$$
   - **$\beta = 1$ ($F_1$-Score — Harmonic Mean):**
     $$F_1 = \frac{2 P R}{P + R}$$
     *(Why harmonic mean instead of arithmetic mean $(P+R)/2$? Returning **everything** gives $R=1.0, P \approx 0 \implies$ arithmetic mean is $0.50$, whereas $F_1 \approx 0$!)*
   - **$\beta > 1$ (e.g., $F_2$):** Weights **Recall** $\beta$ times more heavily than Precision.
   - **$\beta < 1$ (e.g., $F_{0.5}$):** Weights **Precision** more heavily than Recall.

### B. Ranked Cutoff & Curve Extensions
- **Precision at $k$ ($P@k$):** Precision computed over only the **top-$k$** ranked results (ignores lower ranks; easy for users to interpret, e.g., $P@10$).
- **R-Precision:** Precision at cutoff $k = |\text{Rel}|$ (if there are $R$ relevant docs total, check the top-$R$ results; at this exact cutoff, **Precision = Recall**!).
- **Interpolated 11-Point Precision–Recall Curve:** Evaluates precision at standard recall levels $r \in \{0.0, 0.1, \dots, 1.0\}$ using right-hand maximum smoothing to eliminate saw-tooth dips:
  $$P_{\text{interp}}(r) = \max_{r' \ge r} P(r')$$

### C. Quick Comparison Table
| Metric | Focus | Ignores Rank Order? | Best Scenario |
| :--- | :--- | :---: | :--- |
| **Precision ($P$)** | Cleanliness of results | Yes | Noisy web search, user trust |
| **Recall ($R$)** | Completeness / coverage | Yes | Patent, legal, medical search |
| **$F_1$ / $F_\beta$** | Balanced single-number score | Yes | Classifier & set-retrieval benchmarks |
| **$P@k$ / R-Precision** | Fixed top-$k$ window | Partially (cutoff only) | Top-page evaluation |

---

## 4. Step-by-Step Worked Example

Suppose a corpus has **$|\text{Rel}| = 4$ truly relevant documents**, and a search engine returns **5 ranked documents**:
`[Rel, NonRel, Rel, Rel, NonRel]`

**Step 1: Compute Overall Precision, Recall, and $F_1$**
- $TP = 3$, $FP = 2$, $FN = 4 - 3 = 1$.
- $P = \frac{3}{5} = \mathbf{0.60}$
- $R = \frac{3}{4} = \mathbf{0.75}$
- $F_1 = \frac{2(0.60)(0.75)}{0.60 + 0.75} = \frac{0.90}{1.35} = \frac{2}{3} \approx \mathbf{0.667}$

**Step 2: Compare $F_2$ vs. $F_{0.5}$ when $P = 0.80, R = 0.40$**
- **$F_2$ ($\beta = 2 \implies \beta^2 = 4$, Recall-focused):**
  $$F_2 = \frac{(1 + 4)(0.80)(0.40)}{4(0.80) + 0.40} = \frac{1.60}{3.60} = \frac{4}{9} \approx \mathbf{0.444}$$
- **$F_{0.5}$ ($\beta = 0.5 \implies \beta^2 = 0.25$, Precision-focused):**
  $$F_{0.5} = \frac{(1 + 0.25)(0.80)(0.40)}{0.25(0.80) + 0.40} = \frac{0.40}{0.60} = \frac{2}{3} \approx \mathbf{0.667}$$

**Step 3: Compute R-Precision & Interpolated Precision at Recall $0.50$**
- Since $|\text{Rel}| = 4$, **R-Precision** = $P@4$. Top 4 docs are `[Rel, NonRel, Rel, Rel]` $\implies 3/4 = \mathbf{0.75}$.
- At Rank 3 (2nd relevant doc): $R = 2/4 = 0.50$, raw $P = 2/3 \approx 0.667$.
- At Rank 4 (3rd relevant doc): $R = 3/4 = 0.75$, raw $P = 3/4 = 0.750$.
- **Interpolated Precision at $r = 0.50$:**
  $$P_{\text{interp}}(0.50) = \max(0.667, 0.750) = \mathbf{0.750}$$

---

## 5. Quick Revision Bullets
- **Precision** measures result quality ($TP / (TP + FP)$); **Recall** measures coverage ($TP / (TP + FN)$).
- **Accuracy** is misleading in IR because huge True Negatives ($TN$) inflate accuracy to ~99.9% even when nothing is retrieved.
- **$F_1$** is the **harmonic mean** of $P$ and $R$: both must be high for $F_1$ to be high.
- **$F_2$** favors Recall; **$F_{0.5}$** favors Precision.
- **R-Precision** checks precision at rank $R = |\text{Rel}|$; **Interpolated PR curves** smooth saw-tooth dips via $\max_{r' \ge r} P(r')$.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why does IR evaluation use the Harmonic Mean ($F_1$) instead of the Arithmetic Mean $(P + R)/2$?**
- **Answer:** A trivial system that returns the *entire* 1-million-document corpus gets Recall = $1.0$ and Precision $\approx 0.0$. Its arithmetic mean would be a misleading $0.50$, whereas the **harmonic mean ($F_1$)** stays close to the *smaller* value ($\approx 0.0$), penalizing extreme imbalance between Precision and Recall.

**Q2. Why is standard Classification Accuracy unsuitable for evaluating search engines?**
- **Answer:** In IR, 99.9%+ of documents are irrelevant to a given query (**extreme class imbalance**). Returning zero documents yields ~99.9% True Negatives and ~99.9% accuracy despite total retrieval failure. Precision and Recall ignore $TN$ completely.

**Q3. In which real-world retrieval tasks would you optimize $F_2$ instead of $F_{0.5}$?**
- **Answer:** Tasks where missing a relevant document (**False Negative**) is far costlier than reviewing a few extra irrelevant ones (**False Positive**)—such as patent prior-art search, e-discovery in legal cases, fraud screening, and medical literature systematic reviews.

---

### Practical / Problem-Solving Question & Solution

**Q4. A collection contains 10 relevant documents for a query. A search system returns 8 documents, out of which 6 are relevant.**
- **(a)** Find $TP, FP, FN$, Precision, Recall, and $F_1$.
- **(b)** Compute $F_2$ for this system.

**Step-by-Step Solution:**
- **(a) Counts & Core Metrics:**
  - $TP = 6$, $FP = 8 - 6 = 2$, $FN = 10 - 6 = 4$.
  - $P = \frac{6}{8} = \mathbf{0.75}$
  - $R = \frac{6}{10} = \mathbf{0.60}$
  - $F_1 = \frac{2(0.75)(0.60)}{0.75 + 0.60} = \frac{0.90}{1.35} = \frac{2}{3} \approx \mathbf{0.667}$
- **(b) $F_2$ ($\beta = 2 \implies \beta^2 = 4$):**
  $$F_2 = \frac{(1 + 4)(0.75)(0.60)}{4(0.75) + 0.60} = \frac{5(0.45)}{3.00 + 0.60} = \frac{2.25}{3.60} = \mathbf{0.625}$$

# Unit I • Topic 4: Index Term Weighting (TF-IDF & Probabilistic Weighting)

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Not every word in a document is equally helpful for describing what it's about!
- If a 10-page document uses the word `"the"` 300 times, that tells you **nothing** (everyone uses `"the"`).
- If a document mentions `"quantum"` 8 times—and `"quantum"` only appears in 5 out of 1,000 books—that's a **huge clue**!
**Index Term Weighting** scores how important each term $t$ is inside each document $d$, combining **how often $t$ appears inside $d$ (TF)** with **how rare $t$ is across the whole library (IDF / Probabilistic RSJ Weight)**.

### Deeper Technical Level
Instead of treating all terms equally (like binary weights $w \in \{0, 1\}$), **Term Weighting** assigns continuous positive weights $w_{t,d} \ge 0$ to capture **term-resolving power** (Luhn's Significance Curve):
1. **TF-IDF Weighting (Heuristic / Algebraic):** Product of local Term Frequency and global Inverse Document Frequency, optionally normalized for document length.
2. **Probabilistic Weighting (BIM / Robertson–Sparck Jones):** Derives optimal term weights mathematically from the log-odds ratio of term presence in relevant vs. non-relevant documents.

---

## 2. Real-World Intuition & Luhn's Principle

- **Luhn's Resolving Power Curve (1958):**
  - **Ultra-high-frequency words** (`the, is, of`) appear everywhere $\to$ **low resolving power** (too broad).
  - **Ultra-low-frequency words** (typos, single-occurrence jargon) appear almost nowhere $\to$ **low resolving power** (for general matching, though high IDF if exact-matched).
  - **Medium-frequency content words** have the **highest resolving power** for separating topics!
- **Why Length Normalization Matters:** A 5,000-word Wikipedia article naturally has higher raw $\text{tf}$ counts than a 100-word abstract simply because it's 50× longer—length normalization (**cosine norm**, **pivoted normalization**, or **augmented TF**) fixes that unfair advantage.

---

## 3. Key Formulas & Weighting Schemes

### A. Term Frequency (TF) Variants
1. **Binary:** $1$ if $\text{tf}_{t,d} > 0$, else $0$.
2. **Raw TF:** $\text{tf}_{t,d}$ (vulnerable to term repetition spam).
3. **Sublinear (Log) TF:**
   $$\text{wf}_{t,d} = \begin{cases} 1 + \log_{10}(\text{tf}_{t,d}) & \text{if } \text{tf}_{t,d} > 0 \\ 0 & \text{otherwise} \end{cases}$$
4. **Augmented (Max-Normalized) TF** *(prevents long-doc bias, keeps value in $[0.5, 1.0]$ for present terms)*:
   $$\text{tf}^{\text{aug}}_{t,d} = 0.5 + 0.5 \cdot \frac{\text{tf}_{t,d}}{\max_{t' \in d} \text{tf}_{t',d}}$$

### B. Inverse Document Frequency (IDF)
Measures term specificity across $N$ documents where $\text{df}_t$ contain term $t$:
$$\text{idf}_t = \log_{10}\!\left(\frac{N}{\text{df}_t}\right) \qquad \Bigl(\text{or smoothed: } \log_{10}\!\left(1 + \frac{N}{\text{df}_t}\right)\Bigr)$$
- **Combined TF-IDF Weight:** $w_{t,d} = \text{tf}_{t,d} \times \text{idf}_t$.

### C. Pivoted Document Length Normalization
Standard cosine normalization can over-penalize long multi-topic documents; **Pivoted Length Normalization** (Singhal et al.) adjusts length penalty around average length `piv`:
$$\text{norm}(d) = (1 - s) \cdot \text{piv} + s \cdot |d| \qquad (s \in [0, 1] \text{ is slope})$$

### D. Probabilistic Term Weighting (Robertson–Sparck Jones / RSJ Weight)
Derived from log-odds in the **Binary Independence Model**:
$$w^{\text{prob}}_t = \log \frac{p_t (1 - u_t)}{u_t (1 - p_t)}$$
where $p_t = P(t \in d \mid R=1)$ and $u_t = P(t \in d \mid R=0)$.
1. **With NO relevance feedback (initial pass, assuming $p_t \approx 0.5$, $u_t \approx \text{df}_t / N$):**
   $$w^{\text{RSJ}}_t = \ln\!\left(\frac{N - \text{df}_t + 0.5}{\text{df}_t + 0.5}\right)$$
2. **WITH relevance feedback ($R$ known relevant docs, $r_t$ containing $t$):**
   $$w^{\text{RSJ}}_t = \ln\!\left(\frac{(r_t + 0.5)(N - R - \text{df}_t + r_t + 0.5)}{(R - r_t + 0.5)(\text{df}_t - r_t + 0.5)}\right)$$
   *(The $+0.5$ smoothing prevents division by zero!)*

### E. TF-IDF vs. Probabilistic Weighting
| Aspect | TF-IDF Weighting | Probabilistic Weighting (RSJ / BM25) |
| :--- | :--- | :--- |
| **Foundation** | Heuristic / Empirical Zipfian intuition | Bayes' theorem & log-odds ratios |
| **IDF Formula** | $\log(N / \text{df}_t) \ge 0$ | $\ln\!\left(\frac{N - \text{df}_t + 0.5}{\text{df}_t + 0.5}\right)$ *(can be $<0$ if $\text{df}_t > N/2$)* |
| **Relevance Feedback** | Indirect (via Rocchio vector shift) | **Built directly** into $p_t, u_t$ estimates via $r_t, R$ |
| **TF Handling** | Raw, $\log$, or augmented TF | Binary (BIM) or **saturating** via $k_1$ (BM25) |

---

## 4. Step-by-Step Worked Example

Suppose $N = 100$ documents. In **Doc A**, the most frequent word occurs $\max_{t'} \text{tf} = 20$ times, and our target term `"retrieval"` has:
- Local frequency in Doc A: $\text{tf} = 10$
- Document frequency across corpus: $\text{df} = 10$

**Step 1: Compute IDF**
$$\text{idf} = \log_{10}\!\left(\frac{100}{10}\right) = \log_{10}(10) = \mathbf{1.000}$$

**Step 2: Compare Three TF-IDF Variants**
- **Raw TF-IDF:** $10 \times 1.000 = \mathbf{10.000}$
- **Log-Scaled TF-IDF:** $(1 + \log_{10} 10) \times 1.000 = (1 + 1) \times 1.000 = \mathbf{2.000}$
- **Augmented TF-IDF:** $\left(0.5 + 0.5 \cdot \frac{10}{20}\right) \times 1.000 = (0.5 + 0.25) \times 1.000 = \mathbf{0.750}$

**Step 3: Compute RSJ Probabilistic Weight (Initial Pass, No Feedback)**
$$w^{\text{RSJ}} = \ln\!\left(\frac{100 - 10 + 0.5}{10 + 0.5}\right) = \ln\!\left(\frac{90.5}{10.5}\right) = \ln(8.619) \approx \mathbf{2.154}$$

*(Now suppose user marks $R = 4$ relevant docs and `"retrieval"` appears in $r_t = 3$ of them! RSJ immediately updates using the feedback formula to boost `"retrieval"`'s weight further!)*

---

## 5. Quick Revision Bullets
- **TF** captures local term importance inside a document; **IDF** ($\log(N/\text{df}_t)$) captures global rarity across the collection.
- **Log TF** ($1 + \log \text{tf}$) and **Augmented TF** ($0.5 + 0.5 \frac{\text{tf}}{\max \text{tf}}$) dampen keyword repetition spam and length bias.
- **Luhn's Significance Curve:** Medium-frequency terms possess maximum resolving power.
- **Probabilistic RSJ weight** derives from Bayesian log-odds $\ln\frac{N-\text{df}+0.5}{\text{df}+0.5}$ and incorporates user relevance feedback ($R, r_t$) natively.
- Both TF-IDF and RSJ form the mathematical backbone of **VSM** and **Okapi BM25**.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why do we take the logarithm in IDF ($\log(N / \text{df}_t)$) instead of using raw $N / \text{df}_t$?**
- **Answer:** Without a logarithm, a rare word appearing in 1 out of 1,000,000 docs would get weight `1,000,000` vs. `10,000` for a word in 100 docs—a 100× explosion that lets a single rare typo overpower matching 4 normal query terms. Taking $\log$ compresses the dynamic range smoothly (`6` vs. `4`).

**Q2. What problem does Augmented Term Frequency ($0.5 + 0.5 \cdot \text{tf} / \max \text{tf}$) solve?**
- **Answer:** It prevents long documents (which naturally repeat every word more often) from getting inflated TF scores compared to short documents, normalizing all present terms inside $[0.5, 1.0]$ relative to each document's own maximum term count.

**Q3. What happens to the unadjusted RSJ probabilistic weight $\ln\frac{N - \text{df}_t + 0.5}{\text{df}_t + 0.5}$ when a term appears in 80 out of 100 documents ($\text{df}_t > N/2$), and why?**
- **Answer:** The numerator ($20.5$) becomes smaller than the denominator ($80.5$), making the weight **negative** ($\ln(0.255) < 0$). Probabilistically, because the term occurs in 80% of all docs (mostly non-relevant), its presence slightly lowers odds vs. background—though in practical search engines (like Lucene BM25) negative weights are clamped or prevented with `+ 1`.

---

### Practical / Problem-Solving Question & Solution

**Q4. Given $N = 1000$ documents, term `"neural"` has $\text{df} = 100$. In Doc X, `"neural"` appears $\text{tf} = 4$ times and the document's maximum term frequency is $\max \text{tf} = 8$.**
- **(a)** Compute **Augmented TF-IDF** weight of `"neural"` in Doc X.
- **(b)** Given another small corpus of $N = 50$ docs where term `"bm25"` has $\text{df} = 10$, compute its initial **RSJ Probabilistic weight** ($\ln(3.857) \approx 1.350$).

**Step-by-Step Solution:**
- **(a) Augmented TF-IDF:**
  - $\text{aug\_tf} = 0.5 + 0.5\left(\frac{4}{8}\right) = 0.5 + 0.25 = \mathbf{0.75}$
  - $\text{idf} = \log_{10}\left(\frac{1000}{100}\right) = \log_{10}(10) = \mathbf{1.00}$
  - $w = 0.75 \times 1.00 = \mathbf{0.75}$
- **(b) Initial RSJ Probabilistic Weight ($N = 50, \text{df} = 10$):**
  $$w^{\text{RSJ}} = \ln\!\left(\frac{50 - 10 + 0.5}{10 + 0.5}\right) = \ln\!\left(\frac{40.5}{10.5}\right) = \ln(3.857) \approx \mathbf{1.350}$$

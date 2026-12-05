# Module 2 • Topic 7: Language Models for IR

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Suppose every document is a **word-spinning lottery machine**. A recipe page spins out words like *"butter, bake, oven, sugar"* very often; a Python page spins out *"loop, list, def"*. When you type a query like `"bake sugar"`, instead of asking *"Is this page about baking?"*, the **Language Model** asks in reverse:
> *"If Document X's lottery machine randomly generated 2 words, how likely is it to spit out **`bake sugar`**?"*
Whichever document has the highest probability of generating your query wins Rank 1!

### Deeper Technical Level
Introduced by **Ponte & Croft (1998)**, statistical **Language Models (LM) for IR** model each document $d$ as a probabilistic **unigram language model** $M_d$ (a multinomial distribution over the vocabulary). Using Bayes' rule with uniform document prior $P(d)$, ranking by $P(d \mid q)$ is equivalent to ranking by the **Query Likelihood** $P(q \mid M_d)$:
$$P(q \mid M_d) = \prod_{t \in q} P(t \mid M_d)$$
*(In practice, we sum logs to prevent floating-point underflow: $\log P(q \mid M_d) = \sum_{t \in q} \log P(t \mid M_d)$.)*

---

## 2. Real-World Intuition & Why Smoothing Is Mandatory

- **The Zero-Probability Disaster:**
  Suppose a 5-word query is `"fast python web search engine"`. Under raw Maximum Likelihood Estimation ($P_{\text{MLE}}(t \mid M_d) = \frac{\text{tf}_{t,d}}{|d|}$), if Document A has `"fast"`, `"python"`, `"web"`, `"search"` 20 times each—but lacks `"engine"`—then $P(\text{engine} \mid M_A) = 0$, causing the **entire product to collapse to `0`**!
- **Two Reasons Smoothing Fixes This:**
  1. **Eliminates zeros:** Reserves a tiny non-zero probability mass from observed words and assigns it to missing words using the **background collection model** $P(t \mid M_C)$.
  2. **Acts like automatic IDF:** Missing a *rare* word (tiny $P(t \mid M_C)$) hurts a document much more than missing a *common* word (large $P(t \mid M_C)$), and matching a rare word boosts the ratio $\frac{P(t \mid M_d)}{P(t \mid M_C)}$!

---

## 3. Key Formulas & Smoothing Methods

### A. Unsmoothed MLE vs. Collection Background Model
- **Document MLE:**
  $$P_{\text{MLE}}(t \mid M_d) = \frac{\text{tf}_{t,d}}{|d|}$$
- **Collection Background Model ($M_C$):**
  $$P(t \mid M_C) = \frac{\text{cf}_t}{T}$$
  where $\text{cf}_t$ is total occurrences of $t$ in the corpus and $T = \sum_{d} |d|$ is total tokens in the corpus.

### B. Jelinek–Mercer (Linear Interpolation) Smoothing
Blends document MLE and collection probability with fixed weight $\lambda \in (0, 1)$:
$$P_{\text{JM}}(t \mid M_d) = (1 - \lambda)\frac{\text{tf}_{t,d}}{|d|} + \lambda \, P(t \mid M_C)$$
- **Intuition:** Good for **long / verbose queries** (where $\lambda \approx 0.7$ filters noise); simple linear mix regardless of document length.

### C. Dirichlet Prior (Bayesian) Smoothing
Adds $\mu$ "pseudo-tokens" drawn from the background collection prior ($\mu > 0$, typically $\mu \approx 1000\text{--}2000$):
$$P_{\text{Dir}}(t \mid M_d) = \frac{\text{tf}_{t,d} + \mu \, P(t \mid M_C)}{|d| + \mu}$$
- **Intuition (Must-Remember!):** Notice how $|d|$ adapts the balance automatically:
  - **Short doc** ($|d| \ll \mu$): Relies heavily on collection prior (conservative).
  - **Long doc** ($|d| \gg \mu$): Trusts the document's own $\text{tf}_{t,d}/|d|$ more!
  - Works best for **short web queries** (2–4 words).

### D. KL-Divergence Retrieval Model (Generalization)
Instead of only scoring exact query strings, estimate a **Query Language Model $\theta_Q$** and rank documents by negative **KL-Divergence** (distance between query and document distributions):
$$-D_{\text{KL}}(\theta_Q \,\|\, \theta_D) = -\sum_{t \in V} P(t \mid \theta_Q) \log \frac{P(t \mid \theta_Q)}{P(t \mid \theta_D)} \stackrel{\text{rank}}{=} \sum_{t \in V} P(t \mid \theta_Q) \log P(t \mid \theta_D)$$
*(When $\theta_Q$ is the empirical query count $\text{tf}_{t,q}/|q|$, KL-divergence gives the **exact same ranking** as Query Likelihood—and also enables pseudo-relevance feedback like **RM3**!)*

### E. Jelinek–Mercer vs. Dirichlet Comparison
| Property | Jelinek–Mercer (JM) | Dirichlet Smoothing |
| :--- | :--- | :--- |
| **Formula** | $(1-\lambda)\frac{\text{tf}_{t,d}}{|d|} + \lambda P(t \mid M_C)$ | $\frac{\text{tf}_{t,d} + \mu P(t \mid M_C)}{|d| + \mu}$ |
| **Hyperparameter** | $\lambda \in (0, 1)$ | $\mu > 0$ (pseudo-length) |
| **Effect of Doc Length $|d|$** | Fixed interpolation weight $\lambda$ | Adaptive weight $\frac{\mu}{|d|+\mu}$ shrinks as $|d|$ grows |
| **Best Query Type** | Long / verbose queries | Short keyword queries (standard web search) |

---

## 4. Step-by-Step Worked Example

Suppose **Doc 1** has length $|d_1| = 100$ tokens, with $\text{tf}(\text{ir}, d_1) = 4$ and $\text{tf}(\text{neural}, d_1) = 0$.
Collection background probabilities: $P(\text{ir} \mid M_C) = 0.01$, $P(\text{neural} \mid M_C) = 0.005$.
Query: $q = \text{"ir neural"}$.

**Step 1: Try Unsmoothed MLE**
- $P_{\text{MLE}}(\text{ir} \mid M_{d_1}) = \frac{4}{100} = 0.04$
- $P_{\text{MLE}}(\text{neural} \mid M_{d_1}) = \frac{0}{100} = 0$
- $P(q \mid M_{d_1}) = 0.04 \times 0 = \mathbf{0}$ ❌ *(Zero-probability failure!)*

**Step 2: Apply Jelinek–Mercer Smoothing ($\lambda = 0.2 \implies 1-\lambda = 0.8$)**
- $P_{\text{JM}}(\text{ir} \mid M_{d_1}) = 0.8\left(\frac{4}{100}\right) + 0.2(0.01) = 0.032 + 0.002 = \mathbf{0.034}$
- $P_{\text{JM}}(\text{neural} \mid M_{d_1}) = 0.8(0) + 0.2(0.005) = \mathbf{0.001}$
- $P_{\text{JM}}(q \mid M_{d_1}) = 0.034 \times 0.001 = \mathbf{3.4 \times 10^{-5}}$ ($\log_{10} = -4.469$) ✅

**Step 3: Apply Dirichlet Smoothing ($\mu = 100$)**
- $P_{\text{Dir}}(\text{ir} \mid M_{d_1}) = \frac{4 + 100(0.01)}{100 + 100} = \frac{5}{200} = \mathbf{0.025}$
- $P_{\text{Dir}}(\text{neural} \mid M_{d_1}) = \frac{0 + 100(0.005)}{100 + 100} = \frac{0.5}{200} = \mathbf{0.0025}$
- $P_{\text{Dir}}(q \mid M_{d_1}) = 0.025 \times 0.0025 = \mathbf{6.25 \times 10^{-5}}$ ($\log_{10} = -4.204$) ✅

---

## 5. Quick Revision Bullets
- **Query Likelihood Model:** Ranks documents by $P(q \mid M_d) = \prod_{t \in q} P(t \mid M_d)$ (probability that document $d$'s language model generated query $q$).
- **Zero-probability problem:** Missing a single query word forces raw MLE products to `0`; **smoothing** is mandatory.
- **Jelinek–Mercer** mixes document MLE and collection model using constant $\lambda$; **Dirichlet** adds $\mu$ background pseudo-counts so smoothing adapts dynamically to document length $|d|$.
- **Implicit IDF behavior:** Smoothing naturally assigns higher relative credit for matching rare terms than common terms.
- **KL-Divergence model** generalizes Query Likelihood to support query expansion / pseudo-relevance feedback (e.g., RM3).

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. How does the Query Likelihood Model flip the traditional question asked by IR models?**
- **Answer:** Traditional models ask *"How relevant is document $d$ to query $q$?"* (or match $q$ inside $d$). The **Query Likelihood Model** models each document as a generative language model $M_d$ and asks the reverse: *"What is the probability that $M_d$ generated the query $q$?"*

**Q2. Why does Dirichlet smoothing usually outperform Jelinek–Mercer smoothing on short keyword queries?**
- **Answer:** On short queries, estimating word probabilities from a very short document ($|d|$ small) is noisy, whereas a long document ($|d|$ large) has reliable statistics. Dirichlet's smoothing factor $\frac{\mu}{|d| + \mu}$ automatically applies stronger smoothing to short documents and trusts long documents more, whereas JM applies a fixed $\lambda$ regardless of document length.

**Q3. Explain why Query Likelihood is normally computed using sums of logarithms ($\sum \log P(t \mid M_d)$) rather than raw products.**
- **Answer:** Multiplying many small probabilities (e.g., $10^{-4} \times 10^{-5} \times \dots$) quickly causes **floating-point underflow** to `0.0` in computer hardware. Since $\log$ is monotonically increasing, summing $\log P(t \mid M_d)$ preserves the exact same document ranking without numerical underflow—and maps cleanly to inverted index term-at-a-time scoring.

---

### Practical / Problem-Solving Question & Solution

**Q4. Given query $q = \text{"data science"}$, collection probabilities $P(\text{data} \mid M_C) = 0.02$ and $P(\text{science} \mid M_C) = 0.005$, and two documents:**
- **Doc A:** $|d_A| = 50$, $\text{tf}(\text{data}, d_A) = 2$, $\text{tf}(\text{science}, d_A) = 1$
- **Doc B:** $|d_B| = 50$, $\text{tf}(\text{data}, d_B) = 5$, $\text{tf}(\text{science}, d_B) = 0$

Using **Jelinek–Mercer smoothing with $\lambda = 0.5$**, compute $P(q \mid M_{d_A})$ and $P(q \mid M_{d_B})$ and determine which document ranks higher.

**Step-by-Step Solution:**
1. **Doc A ($\lambda = 0.5 \implies 1-\lambda = 0.5$):**
   - $P(\text{data} \mid M_{d_A}) = 0.5\left(\frac{2}{50}\right) + 0.5(0.02) = 0.5(0.04) + 0.01 = 0.02 + 0.01 = \mathbf{0.030}$
   - $P(\text{science} \mid M_{d_A}) = 0.5\left(\frac{1}{50}\right) + 0.5(0.005) = 0.5(0.02) + 0.0025 = 0.01 + 0.0025 = \mathbf{0.0125}$
   - $P(q \mid M_{d_A}) = 0.030 \times 0.0125 = \mathbf{0.000375} = 3.75 \times 10^{-4}$
2. **Doc B:**
   - $P(\text{data} \mid M_{d_B}) = 0.5\left(\frac{5}{50}\right) + 0.5(0.02) = 0.5(0.10) + 0.01 = 0.05 + 0.01 = \mathbf{0.060}$
   - $P(\text{science} \mid M_{d_B}) = 0.5(0) + 0.5(0.005) = \mathbf{0.0025}$
   - $P(q \mid M_{d_B}) = 0.060 \times 0.0025 = \mathbf{0.000150} = 1.50 \times 10^{-4}$
3. **Result:** **Doc A ($3.75 \times 10^{-4}$) > Doc B ($1.50 \times 10^{-4}$)** — matching both query terms (conjunctive preference!) beats repeating `"data"` 5 times while missing `"science"`.

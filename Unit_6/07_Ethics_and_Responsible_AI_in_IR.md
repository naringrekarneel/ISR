# Unit VI • Topic 7: Ethics & Responsible AI in IR

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Modern AI search engines and recommenders decide **what news you read, which job candidates get seen, and which doctors or products you trust**. With that much power, being "accurate on average" isn't enough!
**Ethics & Responsible AI in IR** asks 4 big questions:
1. **Is the ranking fair?** (Does it amplify stereotypes or shut out qualified minorities?)
2. **Are users trapped in a bubble?** (Does personalization show only one extreme viewpoint?)
3. **Can users see why and verify?** (Do AI answers explain themselves honestly instead of hiding ads or fake sources?)
4. **Is user data respected?** (Did the user clearly consent, can they opt out, and is their personal search history protected?)

### Deeper Technical Level
**Responsible AI in Information Retrieval** addresses systemic societal, epistemic, and privacy risks introduced by large-scale ranking, personalization, and generative search systems—combining **fairness auditing**, **diversity optimization**, **explainability**, and **consent-driven data governance**.

---

## 2. Four Core Ethical Pillars in Modern IR

### Pillar 1: Bias & Fairness in Search and Ranking
- **Sources of Bias:** Skewed training corpora, societal stereotypes in pretrained embeddings/LLMs, **position bias**, and **popularity feedback loops**.
- **Two-Sided Fairness:**
  - **Consumer Fairness:** Equal search quality across user demographics, dialects, or accessibility needs.
  - **Provider Fairness:** Merit-proportional exposure ($\frac{\text{Exposure}(G_1)}{\text{Merit}(G_1)} = \frac{\text{Exposure}(G_2)}{\text{Merit}(G_2)}$) so qualified creators/candidates aren't starved of visibility.

### Pillar 2: Filter Bubbles, Radicalization & Diversity
- **The Filter Bubble (Pariser):** Pure engagement/click optimization narrows what users see over time, reinforcing existing beliefs or pushing sensational extremes (especially in recommendation feeds!).
- **Measuring Diversity — Intra-List Diversity (ILD):**
  Average pairwise dissimilarity across a top-$k$ list $S$:
  $$\text{ILD}(S) = \frac{2}{k(k - 1)} \sum_{i < j \in S} \bigl(1 - \text{sim}(d_i, d_j)\bigr)$$
  Controlled alongside relevance via **MMR** or **xQuAD** (explicit subtopic diversification) plus **calibrated exploration / serendipity injection**.

### Pillar 3: Algorithmic Transparency, Explainability & Generative Risks
- **Organic vs. Sponsored Separation:** Clear visual distinction between paid ads and organic relevance rankings.
- **Explainable IR & RAG Grounding:** Cite primary sources clearly, surface confidence/uncertainty warnings on medical/legal queries, and avoid sycophantic or fabricated generative summaries.
- **Documentation & Governance:** **Model Cards**, **Datasheets**, and compliance with **EU AI Act / EU Digital Services Act (DSA)** transparency rules (requiring platforms to offer a **non-personalized feed option**!).

### Pillar 4: Data Privacy, User Consent & Responsible Personalization
- **Informed Consent & Data Minimization:** Collect only necessary interaction signals under explicit **opt-in** (GDPR principles: *purpose limitation*, *storage limitation*, *right to erasure / "right to be forgotten"*).
- **Avoid Dark Patterns:** Never trick users into sharing history with confusing toggles or default-on tracking.
- **Technical Safeguards:** **On-device personalization**, **Federated Learning**, **$\epsilon$-Differential Privacy** on telemetry, and auto-expiring session profiles.

---

## 3. Responsible AI Checklist Table
| Ethical Risk | Root Cause in IR | Technical & Policy Mitigation |
| :--- | :--- | :--- |
| **Exposure Disparity** | Position bias + feedback loops | Stochastic fair ranking, IPS debiasing, FA*IR |
| **Filter Bubbles / Echo Chambers** | Pure click/engagement maximization | **MMR / ILD diversity**, serendipity, non-personalized option |
| **Opaque / Hallucinated AI Search** | Black-box vectors & unconstrained LLMs | Grounded **RAG citations**, E-E-A-T, Model Cards |
| **Privacy Intrusion / Dark Patterns** | Indefinite raw query-log retention | **Opt-in consent**, TTL deletion, $\epsilon$-DP, on-device storage |

---

## 4. Step-by-Step Worked Example (Measuring Echo Chambers with ILD)

Compare two top-3 recommendation lists ($k = 3$, $\binom{3}{2} = 3$ pairs) where pairwise semantic similarities $\text{sim}(d_i, d_j)$ are known:
- **List A (Echo Chamber — 3 near-duplicate articles):** $\text{sim}(1,2) = 0.90$, $\text{sim}(1,3) = 0.90$, $\text{sim}(2,3) = 0.90$
- **List B (Diversified via MMR):** $\text{sim}(1,2) = 0.80$, $\text{sim}(1,3) = 0.20$, $\text{sim}(2,3) = 0.20$

**Compute Intra-List Diversity ($\text{ILD} = \frac{\sum (1 - \text{sim})}{3}$):**
- **List A:** Distances $= (0.10, 0.10, 0.10) \implies \text{ILD}(A) = \frac{0.10 + 0.10 + 0.10}{3} = \mathbf{0.100}$ *(severe echo chamber!)*
- **List B:** Distances $= (0.20, 0.80, 0.80) \implies \text{ILD}(B) = \frac{0.20 + 0.80 + 0.80}{3} = \frac{1.80}{3} = \mathbf{0.600}$ *(6× higher diversity!)*

---

## 5. Quick Revision Bullets
- **Responsible IR** balances relevance utility against **fairness, diversity, transparency, privacy, and user consent**.
- **Two-sided fairness** protects both **consumers** (equal quality) and **providers** (merit-proportional exposure).
- **Intra-List Diversity (ILD)** and **MMR** measure and counteract **Filter Bubbles** caused by engagement optimization.
- **GDPR / Responsible Personalization** mandates **explicit opt-in consent**, **purpose limitation**, **right to erasure**, and **non-personalized alternatives** (EU DSA).
- **Explainable AI + RAG citations** combat hallucination and blind over-trust in generative search.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. How can optimizing purely for short-term Click-Through Rate / Watch Time create Filter Bubbles and Radicalization?**
- **Answer:** Sensational, extreme, or confirmatory items attract higher immediate clicks than balanced viewpoints. An engagement-only optimizer feeds users even narrower versions of what they already clicked, driving a feedback loop that eliminates exposure to diverse perspectives (**filter bubble**).

**Q2. What are 4 core principles of Responsible Personalization under modern privacy frameworks like GDPR and EU DSA?**
- **Answer:** (1) **Explicit Opt-In Consent** without deceptive dark patterns, (2) **Data Minimization & Purpose Limitation** (don't repurpose health searches for ad targeting), (3) **Right to Erasure & Control** (easy history deletion & profile reset), and (4) **Non-Personalized Fallback** (allowing users to turn profiling off cleanly).

**Q3. Distinguish Consumer Fairness from Provider Fairness in a job or marketplace search system.**
- **Answer:** **Consumer Fairness** ensures all searchers receive equally accurate, unbiased results regardless of their identity or dialect. **Provider Fairness** ensures that equally qualified job applicants, authors, or small businesses receive fair **ranking exposure** so market opportunities aren't unfairly monopolized.

---

### Practical / Problem-Solving Question & Solution

**Q4. A responsible recommender evaluates a top-3 list $\{d_1, d_2, d_3\}$ where pairwise topic similarities are:**
$\text{sim}(d_1, d_2) = 0.50$, $\text{sim}(d_1, d_3) = 0.30$, $\text{sim}(d_2, d_3) = 0.40$.

Compute the **Intra-List Diversity ($\text{ILD}$)** using distance $1 - \text{sim}(d_i, d_j)$. If the platform requires $\text{ILD} \ge 0.55$ to prevent filter bubbles, does this list pass?

**Step-by-Step Solution:**
1. **Pairwise distances ($1 - \text{sim}$):**
   - $d(1, 2) = 1 - 0.50 = 0.50$
   - $d(1, 3) = 1 - 0.30 = 0.70$
   - $d(2, 3) = 1 - 0.40 = 0.60$
2. **Compute ILD ($\binom{3}{2} = 3$ pairs):**
   $$\text{ILD} = \frac{0.50 + 0.70 + 0.60}{3} = \frac{1.80}{3} = \mathbf{0.600}$$
3. **Compliance Check:** Since $0.600 \ge 0.55$, **yes—the list passes** the diversity threshold.

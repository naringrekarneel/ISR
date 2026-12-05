# Unit IV • Topic 7: Trust, Transparency, Explainability & Fairness

> *Covers `"Trust & ..."` in Human-Centered Retrieval: Trust, Explainability, Fairness & Privacy.*

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Suppose a search engine always gives you fast answers—but you never know *who wrote them*, *why the #1 link beat #2*, whether it's hiding competing viewpoints, or if it's spying on your health searches!
**Trust & Explainability in IR** means making search engines **honest, transparent, fair, and privacy-respecting**: showing reliable sources, explaining *why* results matched, giving fair visibility to diverse voices, and protecting user data.

### Deeper Technical Level
**Human-Centered Trustworthy IR** addresses four interconnected pillars beyond raw accuracy:
1. **Source Credibility & Epistemic Trust:** Evaluating authority, expertise, evidence quality, and spam/misinformation resistance.
2. **Transparency & Explainability (Explainable IR / XAI):** Helping users understand *why* a document was retrieved/ranked (crucial for black-box BERT/Dense/RAG systems).
3. **Fairness & Diversity in Ranking:** Ensuring equitable **exposure** across content creators/groups and preventing redundant echo chambers (**MMR**).
4. **Privacy & Control:** Protecting sensitive behavioral profiles via differential privacy, on-device storage, and user-controlled personalization toggles.

---

## 2. Real-World Intuition & Exam Context

- **Why Black-Box Neural IR Increases the Need for Trust:**
  With BM25, users see bolded exact keywords in the snippet and immediately understand why a result appeared. With **Dense Embeddings / BERT / RAG**, a page may rank #1 with *zero* matching keywords—if the engine gives no explanation or citation, users distrust it, especially in **high-stakes domains** (healthcare, law, finance).
- **The Exposure Fairness Problem:** Because Rank 1 gets ~30–50% of clicks while Rank 10 gets ~2%, tiny score differences (or bias in training clicks) create **winner-take-all exposure inequality** among qualified candidates (e.g., job search, academic search, e-commerce sellers).

---

## 3. Key Concepts, Principles & Formulas

### A. Pillars of Credibility & Explainable IR (XAI)
- **Credibility Signals (E-E-A-T):** **E**xperience, **E**xpertise, **A**uthoritativeness, **T**rustworthiness—plus provenance, HTTPS/domain reputation, citation graphs, and freshness.
- **Explainable Search Techniques:**
  1. **Highlighted Query-Biased Snippets / Semantic Passage Highlights** (linking query concepts to matched sentences).
  2. **Feature Attribution** (*"Ranked high because: published by WHO · exact topic match · peer-reviewed"*).
  3. **Grounded Citations in RAG / AI Search:** Verifiable inline clickable sources + explicit uncertainty warnings when evidence conflicts or is missing.

### B. Fairness in Ranking (Exposure vs. Merit)
Let $v_k$ be the **attention/exposure** of rank position $k$ (decreasing rapidly with $k$, e.g., $v_k \propto \frac{1}{\log_2(k+1)}$).
- **Merit-Based Exposure Fairness:** Two items or groups ($G_1, G_2$) with equal average relevance merit should receive **proportional expected exposure**:
  $$\frac{\text{Exposure}(G_1)}{\text{Merit}(G_1)} = \frac{\text{Exposure}(G_2)}{\text{Merit}(G_2)}$$
- **Stochastic / Amortized Fairness:** Because only *one* item can sit at Rank 1 for a single query, fair rankers can randomize ties or balance exposure across repeated queries (**amortized fairness**).

### C. Diversity & Escaping Filter Bubbles — Maximal Marginal Relevance (MMR)
To prevent redundant results or narrow filter bubbles, **MMR** greedily selects the next document $d_i$ from remaining candidates $R \setminus S$ that maximizes relevance to query $q$ while minimizing similarity to already-selected documents $S$:
$$\text{MMR}(d_i) = \arg\max_{d_i \in R \setminus S} \Bigl[\lambda \, \text{Sim}_1(d_i, q) - (1 - \lambda)\max_{d_j \in S} \text{Sim}_2(d_i, d_j)\Bigr]$$
- **$\lambda = 1$:** Pure relevance ranking (ignores redundancy).
- **$\lambda = 0$:** Pure diversity (ignores relevance).
- **$\lambda \in [0.5, 0.7]$:** Balances relevance and diverse viewpoints.

### D. Privacy-Preserving Retrieval
- **On-Device Personalization:** Store user profiles locally instead of centralized logs.
- **Differential Privacy (DP):** Add calibrated noise before aggregating click logs so individual users cannot be re-identified.
- **User Agency:** Explicit *"Clear history"*, *"Turn off personalization"*, and *"Why am I seeing this?"* controls.

---

## 4. Step-by-Step Worked Example (MMR Diversity Reranking)

Suppose a user searches `"electric car impact"` and Top-1 is already selected: $S = \{d_1\}$ ($S(d_1, q) = 0.90$).
Two remaining candidates compete for **Rank 2** using **MMR with $\lambda = 0.6$** ($1 - \lambda = 0.4$):
- **$d_2$** *(nearly identical rewrite of $d_1$)*: $\text{Sim}_1(d_2, q) = 0.85$, $\text{Sim}_2(d_2, d_1) = 0.80$
- **$d_3$** *(covers battery recycling & grid impact)*: $\text{Sim}_1(d_3, q) = 0.75$, $\text{Sim}_2(d_3, d_1) = 0.20$

**Step 1: Compute MMR for $d_2$**
$$\text{MMR}(d_2) = 0.6(0.85) - 0.4(0.80) = 0.510 - 0.320 = \mathbf{0.190}$$

**Step 2: Compute MMR for $d_3$**
$$\text{MMR}(d_3) = 0.6(0.75) - 0.4(0.20) = 0.450 - 0.080 = \mathbf{0.370}$$

**Step 3: Select Rank 2**
**$d_3$ (`0.370`) beats $d_2$ (`0.190`)!** Even though $d_2$ had higher raw query relevance (`0.85 > 0.75`), MMR promotes $d_3$ because it brings fresh, non-redundant perspective—improving diversity and reducing echo-chamber bias.

---

## 5. Quick Revision Bullets
- **Trustworthy IR** spans **credibility (E-E-A-T)**, **explainability (XAI)**, **ranking fairness**, and **privacy**.
- **Black-box neural/dense retrieval** needs explainable snippets, feature attributions, and verifiable citations to earn user trust.
- **Exposure bias** means tiny rank differences cause huge disparities in clicks; **fairness** aligns expected exposure with true merit.
- **Maximal Marginal Relevance (MMR)** balances query relevance ($\lambda$) against inter-document redundancy ($1-\lambda$).
- **Privacy & agency** (differential privacy, local profiles, personalization opt-outs) keep personalization ethical and transparent.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why do modern Dense Retrieval and RAG (LLM-based search) systems pose a bigger Explainability & Trust challenge than classical BM25?**
- **Answer:** BM25 matches exact visible keywords that can simply be highlighted in snippets. Dense vectors encode opaque 768-dimensional semantic representations with no transparent word alignment, and LLM-generated answers can hallucinate plausible-sounding claims—requiring explicit passage citations, provenance badges, and semantic explanation highlights to maintain user trust.

**Q2. Explain the difference between "Equal Outcome" and "Exposure Proportional to Merit" in Fair Ranking.**
- **Answer:** Equal outcome blindly forces 50/50 top positions regardless of relevance quality, harming user utility. **Merit-proportional exposure** ensures that equally qualified candidates or content groups receive equal expected user attention (calibrated by rank position decay), correcting bias without sacrificing relevance.

**Q3. How does MMR help break Filter Bubbles in personalized search?**
- **Answer:** By penalizing candidates highly similar to already-ranked results ($\max_{d_j \in S} \text{Sim}_2(d_i, d_j)$), **MMR** prevents the top-10 SERP from being filled with 10 slight variations of the exact same viewpoint, surfacing diverse perspectives alongside the user's primary intent.

---

### Practical / Problem-Solving Question & Solution

**Q4. Given $S = \{d_1\}$ already selected, evaluate candidates $d_2$ and $d_3$ for Rank 2 using $\text{MMR} = \lambda \, \text{Sim}_1(d_i, q) - (1 - \lambda)\max_{d_j \in S}\text{Sim}_2(d_i, d_j)$:**
- $d_2$: $\text{Sim}_1 = 0.90$, $\text{Sim}_2(d_2, d_1) = 0.85$
- $d_3$: $\text{Sim}_1 = 0.72$, $\text{Sim}_2(d_3, d_1) = 0.15$

**(a)** Which document wins at **$\lambda = 0.5$**?
**(b)** Which document wins at **$\lambda = 0.9$** (almost pure relevance)?

**Step-by-Step Solution:**
- **(a) At $\lambda = 0.5$ ($1 - \lambda = 0.5$):**
  - $\text{MMR}(d_2) = 0.5(0.90) - 0.5(0.85) = 0.450 - 0.425 = \mathbf{0.025}$
  - $\text{MMR}(d_3) = 0.5(0.72) - 0.5(0.15) = 0.360 - 0.075 = \mathbf{0.285}$
  - **Winner: $d_3$** (diversity wins!).
- **(b) At $\lambda = 0.9$ ($1 - \lambda = 0.1$):**
  - $\text{MMR}(d_2) = 0.9(0.90) - 0.1(0.85) = 0.810 - 0.085 = \mathbf{0.725}$
  - $\text{MMR}(d_3) = 0.9(0.72) - 0.1(0.15) = 0.648 - 0.015 = \mathbf{0.633}$
  - **Winner: $d_2$** (when redundancy penalty drops to $0.1$, raw relevance dominates!).

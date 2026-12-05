# 📚 Unit IV Master Revision Sheets, Connections & Mini Quizzes

---

## 🔗 How Unit IV Topics Connect (Human-Centered Retrieval Loop)

```text
1. Offline Benchmarks (Topics 1–2): P, R, F_beta, MRR, MAP, NDCG
   └─► Measure topical accuracy on static Cranfield test sets
          │
          ▼
2. Search UX & Visualization (Topic 4): QAC, Facets, KWIC Snippets, TileBars
   └─► Help humans formulate queries & inspect matches quickly
          │
          ▼
3. Behavioral Logs & Debiasing (Topic 5): Dwell Time, Pogo-sticking, PBM, IPS
   └─► Turn passive clicks into clean relevance signals (removing Position Bias)
          │
          ▼
4. Personalization & Trust (Topics 6–7): User Profiles + XAI + Fairness + MMR
   └─► Tailor rankings to user intent safely without echo chambers or privacy leaks
          │
          ▼
5. Online User-Centric Evaluation (Topic 3): A/B Testing, Interleaving, SUS
   └─► Validate real user satisfaction & task success in production!
```

---

# 🧠 Checkpoint A: Performance Evaluation Revision Sheet (Topics 1–3)

### Core Formulas
1. **Precision, Recall & $F_\beta$:**
   $$P = \frac{TP}{TP + FP}, \quad R = \frac{TP}{TP + FN}, \quad F_\beta = \frac{(1+\beta^2)PR}{\beta^2 P + R}, \quad F_1 = \frac{2PR}{P+R}$$
   *(Note: $F_2$ favors Recall; $F_{0.5}$ favors Precision.)*
2. **R-Precision & Interpolated Precision:**
   - **R-Precision** = $P@|\text{Rel}|$ (at this cutoff, $P = R$).
   - $P_{\text{interp}}(r) = \max_{r' \ge r} P(r')$.
3. **MRR (First hit only):** $\text{MRR} = \frac{1}{|Q|}\sum_{i=1}^{|Q|}\frac{1}{\text{rank}_i}$.
4. **AP & MAP (Binary ranked lists):** $\text{AP}(q) = \frac{1}{|\text{Rel}_q|}\sum_{k=1}^n P@k \cdot \text{rel}(k)$.
5. **NDCG@k (Graded relevance):**
   $$\text{DCG}@k = \sum_{i=1}^{k} \frac{2^{rel_i} - 1}{\log_2(i+1)}, \qquad \text{NDCG}@k = \frac{\text{DCG}@k}{\text{IDCG}@k}$$
6. **Online Evaluation:**
   - **A/B Test:** Separate user buckets (`Control` vs. `Treatment`).
   - **Team-Draft Interleaving:** Same user sees merged A+B list; needs **10×–100× fewer queries**; score $\Delta = \frac{\text{wins}(A)-\text{wins}(B)}{\text{non-tied queries}}$.

## 📝 Mini Quiz A (Topics 1–3)
1. Why is Classification Accuracy useless for evaluating web search?
2. Given $P = 0.60$ and $R = 0.30$, compute **$F_1$**.
3. Over 4 queries, first relevant docs appear at `[Rank 1, Rank 4, Rank 2, None]`. Compute **MRR**.
4. Which metric handles **graded** relevance (`0, 1, 2, 3`), and why divide DCG by IDCG?
5. Explain **"Good Abandonment"** in online user evaluation.

### Mini Quiz A — Answer Key
1. Because 99.9%+ of docs are irrelevant (`TN` is huge), returning **zero** results still scores ~99.9% accuracy.
2. $F_1 = \frac{2(0.60)(0.30)}{0.60 + 0.30} = \frac{0.36}{0.90} = \mathbf{0.40}$.
3. $\text{MRR} = \frac{1 + 0.25 + 0.50 + 0}{4} = \frac{1.75}{4} = \mathbf{0.4375}$.
4. **NDCG@k**; dividing by **IDCG@k** normalizes every query's best score to `1.0`, making scores comparable across queries with different numbers of relevant docs.
5. Zero clicks when a **direct answer card** on the SERP already satisfied the user immediately.

---

# 🧠 Checkpoint B: UX, Behavioral Analytics, Personalization & Trust (Topics 4–7)

### Core Concepts & Formulas
1. **Search UX:** **QAC** + **Noisy Channel Spelling** ($w^* = \arg\max_w P(w)P(x \mid w)$) + **Facets** (recognition over recall) + **KWIC Snippets** + **TileBars** (passage-level term density/overlap).
2. **Behavioral Signals:** **Long dwell time (SAT click)** vs. **Quick-back / Pogo-sticking** (dissatisfaction).
3. **Click Models & Debiasing:**
   - **PBM:** $P(C = 1 \mid d, k) = e_k \cdot r_d \implies \hat{r}_d = \text{CTR} / e_k$.
   - **Cascade Model:** Linear top-down scan stopping at first satisfying hit.
   - **IPS:** Weights each click by **$1 / e_k$** to remove **Position Bias**.
4. **Personalization & User Modeling:**
   - $\vec{u}_{\text{new}} = \alpha e^{-\lambda \Delta t}\vec{u}_{\text{old}} + \beta \vec{d}_{\text{clicked}}$ (exponential decay).
   - $S_{\text{final}} = (1 - \gamma) S_{\text{global}} + \gamma S_{\text{user}}$ (higher $\gamma$ on ambiguous queries).
5. **Trust, Explainability & Fairness:**
   - **E-E-A-T**, verifiable RAG citations, feature attributions, **merit-proportional exposure**, differential privacy.
   - **MMR (Diversity):** $\arg\max_{d_i \in R \setminus S} [\lambda\,\text{Sim}_1(d_i, q) - (1-\lambda)\max_{d_j \in S}\text{Sim}_2(d_i, d_j)]$.

## 📝 Mini Quiz B (Topics 4–7)
1. What visual insight do **TileBars** provide that a standard text snippet hides?
2. Why does a high CTR + very short dwell time (<5 sec) indicate a **bad** result?
3. At Rank 5 (examination propensity $e_5 = 0.15$), a doc achieves $\text{CTR} = 0.12$. What is its PBM/IPS unbiased relevance $\hat{r}$?
4. When should personalization weight $\gamma$ be near `0`, and what is the **Cold-Start problem**?
5. Compute **MMR** ($\lambda = 0.5$) for candidate $d_2$ with $\text{Sim}_1(d_2, q) = 0.80$ and $\max_{d_j \in S}\text{Sim}_2(d_2, d_j) = 0.60$.

### Mini Quiz B — Answer Key
1. **Document length** and **where** multiple query concepts co-occur in the same passage inside a long document.
2. It signals **pogo-sticking / clickbait**: the snippet tricked users into clicking, and they immediately bounced back unsatisfied.
3. $\hat{r} = \frac{0.12}{0.15} = \mathbf{0.80}$ (very high true relevance suppressed by position bias!).
4. Keep $\gamma \approx 0$ on **unambiguous queries** (where everyone wants the same canonical page); **Cold-Start** is having zero history for brand-new users (mitigated via popularity + session + context).
5. $\text{MMR}(d_2) = 0.5(0.80) - 0.5(0.60) = 0.40 - 0.30 = \mathbf{0.10}$.

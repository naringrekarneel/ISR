# Unit III • Topic 2: Relevance Feedback & Pseudo-Relevance Feedback

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Imagine telling a friend: *"Find me cool sci-fi books!"* Your friend brings back 5 books. You point to 2 of them and say: **"More like these two—and definitely NOT like #4!"** Your friend immediately learns what words you love (*"cyberpunk, space"*), what words you hate (*"romance"*), and brings back a way better list!
- **Explicit Relevance Feedback (Rocchio):** *You* click thumbs-up / thumbs-down on the first batch of results.
- **Pseudo-Relevance Feedback (PRF / Blind RF):** You don't click anything! The search engine simply **assumes** the top 5 results are good, extracts their best words, and silently re-runs the search automatically!

### Deeper Technical Level
**Relevance Feedback (RF)** is a local, iterative query refinement cycle in which relevance judgments on an initial retrieval pass $D_{\text{init}}$ modify the query representation ($\vec{q}_0 \to \vec{q}_m$) to improve **Recall** and **Precision** in a second retrieval pass:
1. **Explicit Relevance Feedback:** Uses direct human relevance labels (e.g., **Rocchio Algorithm** in VSM; **RSJ Weight Update** in Probabilistic IR).
2. **Implicit Feedback:** Infers positive/negative feedback passively from clicks and long dwell times.
3. **Pseudo-Relevance Feedback (PRF / Blind RF):** Automates RF without user effort by treating the top-$k$ initial documents as a pseudo-relevant set (e.g., **Rocchio PRF** or **RM3 Relevance Model**).

---

## 2. Real-World Intuition & Exam Context

- **Why Users Rarely Use Explicit Feedback:** On the web, users want instant answers on pass #1 and hate ticking checkboxes (`[✓] Relevant`). That is why **Pseudo-Relevance Feedback (PRF)** (automated, zero user effort) and **Implicit Click Feedback** dominate modern search!
- **When PRF Works vs. When PRF Crashes:**
  - **Works brilliantly** when the top-$k$ initial docs are mostly on-topic (e.g., 8 of top 10 are relevant)—PRF discovers rich domain synonyms (`"car"` $\to$ `"vehicle, engine, highway"`).
  - **Crashes (Topic Drift!)** when the initial query retrieves garbage at Ranks 1–5 (e.g., an ambiguous query)—PRF amplifies the garbage on pass #2!

---

## 3. Algorithms & Formulas (Exam Favorites!)

### A. The Rocchio Algorithm (Vector Space Relevance Feedback)
Finds the optimal modified query vector $\vec{q}_m$ maximizing similarity to relevant documents $D_r$ while minimizing similarity to non-relevant documents $D_{nr}$:
$$\vec{q}_m = \alpha \vec{q}_0 + \frac{\beta}{|D_r|} \sum_{\vec{d}_j \in D_r} \vec{d}_j - \frac{\gamma}{|D_{nr}|} \sum_{\vec{d}_k \in D_{nr}} \vec{d}_k$$
*(Any resulting negative component is clamped to `0`: $q_{m,i} = \max(0,\; q_{m,i})$.)*

**Role of Parameters ($\alpha, \beta, \gamma$):**
- **$\alpha$** (e.g., `1.0`): Anchors the query near the user's original words $\vec{q}_0$ (prevents drift!).
- **$\beta$** (e.g., `0.75`): Pulls the query toward the **centroid of relevant docs** (**Positive feedback is more valuable than negative feedback, so $\beta > \gamma$!**).
- **$\gamma$** (e.g., `0.15`–`0.25`): Pushes the query away from the **centroid of non-relevant docs** (Ide Dec-Hi uses only the single highest-ranked non-relevant doc!).

### B. Pseudo-Relevance Feedback (Blind RF)
1. Run initial query $q_0$ (e.g., BM25 / VSM) $\to$ retrieve ranked list.
2. **Assume** top-$k$ documents (typically $k = 5\text{--}10$) are relevant ($D_r = \text{Top-}k$, $D_{nr} = \emptyset$).
3. Extract top-$m$ expansion terms (by TF-IDF or Rocchio centroid weight) and add them to $q_0$ (no negative subtraction).
4. Re-execute the expanded query for the final ranking.

### C. RM3 (Relevance Model 3 for Language Models)
In Language Modeling IR (Lavrenko & Croft), estimates a feedback query model $P(w \mid \theta_{\text{RM1}})$ weighted by initial document likelihoods $P(q_0 \mid M_d)$ over the top-$k$ docs, then interpolates with original query MLE:
$$P(w \mid \theta_{\text{RM3}}) = (1 - \lambda) P_{\text{MLE}}(w \mid q_0) + \lambda \, P(w \mid \theta_{\text{RM1}})$$
*(RM3 + BM25 is one of the strongest classical sparse baselines in modern IR benchmarks!)*

### D. Comparison Table
| Method | User Effort | Uses Non-Relevant Docs? | Latency | Major Failure Mode |
| :--- | :---: | :---: | :--- | :--- |
| **Explicit Rocchio** | High (manual clicks) | Yes ($\gamma$) | Multi-turn | Users skip giving explicit feedback |
| **Implicit Feedback** | Zero (logs) | Indirect (pogo-sticking) | Continuous | Position bias & noisy clicks |
| **Pseudo-RF (PRF / RM3)** | **Zero** | No ($D_{nr} = \emptyset$) | 2× query pass | **Topic drift** if top-$k$ initial docs are off-topic |

---

## 4. Step-by-Step Worked Example (Rocchio Update)

Over vocabulary `(neural, search, noise)`, suppose parameters are **$\alpha = 1.0,\; \beta = 0.75,\; \gamma = 0.25$**:
- Original query: $\vec{q}_0 = (1.0, 1.0, 0.0)$
- Marked **Relevant** ($|D_r| = 2$): $\vec{d}_1 = (2.0, 2.0, 0.0)$, $\vec{d}_2 = (4.0, 0.0, 0.0)$
- Marked **Non-Relevant** ($|D_{nr}| = 1$): $\vec{d}_3 = (0.0, 1.0, 4.0)$

**Step 1: Compute Relevant & Non-Relevant Centroids**
- $\vec{\mu}_r = \frac{(2+4,\; 2+0,\; 0+0)}{2} = \mathbf{(3.0,\; 1.0,\; 0.0)}$
- $\vec{\mu}_{nr} = \frac{(0.0,\; 1.0,\; 4.0)}{1} = \mathbf{(0.0,\; 1.0,\; 4.0)}$

**Step 2: Apply Rocchio Formula Component by Component**
- `neural`: $1.0(1.0) + 0.75(3.0) - 0.25(0.0) = 1.0 + 2.25 - 0 = \mathbf{3.25}$
- `search`: $1.0(1.0) + 0.75(1.0) - 0.25(1.0) = 1.0 + 0.75 - 0.25 = \mathbf{1.50}$
- `noise`: $1.0(0.0) + 0.75(0.0) - 0.25(4.0) = -1.00 \xrightarrow{\text{clamp } \ge 0} \mathbf{0.00}$

**Step 3: Resulting Modified Query Vector**
$$\vec{q}_m = \mathbf{(3.25,\; 1.50,\; 0.00)}$$
Notice how `neural` gets boosted strongly (`1.0 → 3.25`) while `noise` stays clamped at `0.00`!

---

## 5. Quick Revision Bullets
- **Rocchio Algorithm** shifts $\vec{q}_0$ toward the **relevant centroid** ($\beta$) and away from the **non-relevant centroid** ($\gamma$), clamping negative weights to `0`.
- Typically **$\beta > \gamma$** because relevant documents cluster tightly around one topic while non-relevant documents scatter everywhere.
- **Pseudo-Relevance Feedback (PRF)** automates feedback by assuming top-$k$ initial hits are relevant—zero user effort, two retrieval passes.
- **RM3** interpolates the original query with top-$k$ pseudo-relevant language model term probabilities.
- **PRF Risk:** Severe **query drift** when initial top-$k$ results fail (common on ambiguous or difficult queries).

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why is $\beta$ almost always chosen larger than $\gamma$ in the Rocchio formula (e.g., $\beta = 0.75, \gamma = 0.15$)?**
- **Answer:** Relevant documents generally cluster tightly around a specific coherent topic, making their centroid an accurate representation of what the user wants. Non-relevant documents can be irrelevant for completely unrelated reasons—so subtracting a broad non-relevant centroid too aggressively ($\gamma$ large) can accidentally erase useful query dimensions.

**Q2. Explain how Pseudo-Relevance Feedback (PRF) works and identify the exact condition under which it hurts search performance.**
- **Answer:** PRF executes the initial query $q_0$, blindly treats the **top-$k$** returned documents as relevant without any user input, adds their highest-weighted terms to $q_0$, and re-runs the search. It **hurts performance** whenever the initial top-$k$ results contain mostly irrelevant or off-topic documents (e.g., for an ambiguous or rare query), amplifying noise in pass #2 (**query drift**).

**Q3. Why do we clamp negative term weights to `0` after subtracting the non-relevant centroid in Rocchio?**
- **Answer:** Standard VSM / BM25 term spaces assume non-negative term importance ($w \ge 0$). Allowing a negative weight like `-1.0` for `"noise"` would actively penalize long documents mentioning `"noise"` even once in passing, distorting cosine angles unpredictably.

---

### Practical / Problem-Solving Question & Solution

**Q4. In a 2-term space `(term1, term2)`, given $\alpha = 1.0, \beta = 0.8, \gamma = 0.2$:**
- $\vec{q}_0 = (2.0,\; 0.0)$
- Relevant docs: $\vec{d}_1 = (2.0,\; 4.0)$, $\vec{d}_2 = (0.0,\; 2.0)$
- Non-relevant doc: $\vec{d}_3 = (5.0,\; 0.0)$

Compute the updated **Rocchio query vector $\vec{q}_m$**.

**Step-by-Step Solution:**
1. **Relevant centroid ($|D_r| = 2$):** $\vec{\mu}_r = \left(\frac{2+0}{2},\; \frac{4+2}{2}\right) = (1.0,\; 3.0)$
2. **Non-relevant centroid ($|D_{nr}| = 1$):** $\vec{\mu}_{nr} = (5.0,\; 0.0)$
3. **Update components:**
   - $q_{m,1} = 1.0(2.0) + 0.8(1.0) - 0.2(5.0) = 2.0 + 0.8 - 1.0 = \mathbf{1.8}$
   - $q_{m,2} = 1.0(0.0) + 0.8(3.0) - 0.2(0.0) = 0 + 2.4 - 0 = \mathbf{2.4}$
4. **Result:** $\vec{q}_m = \mathbf{(1.8,\; 2.4)}$ *(automatically discovered expansion term `term2` with weight `2.4`!)*.

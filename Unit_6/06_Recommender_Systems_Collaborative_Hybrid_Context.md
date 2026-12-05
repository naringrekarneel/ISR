# Unit VI • Topic 6: Recommender Systems — Collaborative, Hybrid & Context-Aware Basics

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Search engines are **Pull Retrieval** (you type what you want). **Recommender Systems** are **Push Discovery** (Netflix or Spotify suggests what you'll love *before* you even ask!):
- **Collaborative Filtering:** *"Find people who rated movies just like you—and suggest what they loved!"* (or *"People who bought Item A also loved Item B"*).
- **Content-Based Filtering:** *"You liked 3 sci-fi space movies directed by Nolan, so here's another sci-fi space movie!"*
- **Hybrid Filtering:** Mixes both so new movies (**cold-start**) still get recommended!
- **Context-Aware:** Recommends **upbeat workout music** on Friday at 7 AM, and **calm lo-fi** on Sunday at 11 PM!

### Deeper Technical Level
**Recommender Systems** estimate utility $R(u, i) \to \hat{r}_{u,i}$ for unobserved `(User u, Item i)` pairs inside a sparse interaction matrix $R \in \mathbb{R}^{|U| \times |I|}$, extending beyond static user–item pairs to **Context-Aware Recommendation Systems (CARS)** over $(u, i, c) \in U \times I \times C$.

---

## 2. Core Recommendation Paradigms

### A. Collaborative Filtering (CF — "Wisdom of the Crowd")
Relies purely on interaction logs (ratings, clicks, watches) **without needing item text/attributes**:
1. **Memory-Based (Neighborhood) CF:**
   - **User-Based CF:** Find $k$ similar users $v \in N_u$ (via Pearson Correlation or Cosine) and predict using **mean-centered weighted averages** (removes bias between generous 5-star raters vs. harsh 3-star raters!):
     $$\hat{r}_{u,i} = \bar{r}_u + \frac{\sum_{v \in N_u} \text{sim}(u, v)\,(r_{v,i} - \bar{r}_v)}{\sum_{v \in N_u} |\text{sim}(u, v)|}$$
   - **Item-Based CF (Amazon classic):** Find items similar to those $u$ liked using **Adjusted Cosine Similarity** (subtracts each user's average rating $\bar{r}_u$). Usually faster and more stable than User-CF when $|U| \gg |I|$.
2. **Model-Based CF — Matrix Factorization (SVD / ALS):**
   Factorizes sparse matrix $R$ into low-rank latent user vectors $\vec{p}_u \in \mathbb{R}^k$ and item vectors $\vec{q}_i \in \mathbb{R}^k$ (typically $k \approx 32\text{--}256$):
   $$\hat{r}_{u,i} = \mu + b_u + b_i + \vec{p}_u \cdot \vec{q}_i$$
   Trained by minimizing regularized squared error over observed ratings $(u, i) \in \mathcal{K}$:
   $$\min_{p, q, b} \sum_{(u, i) \in \mathcal{K}} \bigl(r_{u,i} - \mu - b_u - b_i - \vec{p}_u \cdot \vec{q}_i\bigr)^2 + \lambda\bigl(\|\vec{p}_u\|^2 + \|\vec{q}_i\|^2 + b_u^2 + b_i^2\bigr)$$

### B. Hybrid Filtering (Solving Cold-Start & Sparsity!)
Pure CF fails completely on **brand-new items** or **brand-new users** (**Cold-Start Problem**), whereas pure Content-Based fails to create cross-genre **serendipity**. **Hybrid Systems** (Robin Burke's taxonomy) combine both:
- **Weighted:** Blend CF score and Content score linearly ($0.7 \cdot S_{\text{CF}} + 0.3 \cdot S_{\text{CB}}$).
- **Switching:** Use Content-Based when a user/item is cold-start; switch to CF once $>10$ interactions exist.
- **Cascade:** One ranker filters/orders coarse candidates, the second refines ties.
- **Feature Augmentation / Two-Tower Deep Models:** Feed content embeddings + collaborative IDs into neural layers (**Factorization Machines / Two-Tower Neural RecSys**).

### C. Context-Aware Recommendation Systems (CARS — Adomavicius & Tuzhilin)
Incorporates **Context $C$** (time of day, weather, location, companion, device):
1. **Contextual Pre-Filtering:** Filter data to the matching context *first* (e.g., use only `"weekend"` logs), then run standard 2D CF. *(Risk: data sparsity!)*
2. **Contextual Post-Filtering:** Run standard 2D CF ignoring context, then filter/re-rank results afterward (e.g., drop `"heavy horror movies"` if context is `"watching with kids"`).
3. **Contextual Modeling:** Embed context directly into the predictive model $f(u, i, c)$ (Tensor Factorization / Factorization Machines / Transformers).

---

## 3. Comparison Table
| Method | Needs Item Content? | Handles Cold-Start? | Cross-Topic Serendipity? | Context-Sensitive? |
| :--- | :---: | :---: | :---: | :---: |
| **Pure Collaborative (CF)** | ❌ No | ❌ Fails on new users/items | ✅ Yes | ❌ (2D only) |
| **Content-Based (CB)** | ✅ Yes | ✅ Handles new **items** | ❌ Narrow bubble | ❌ |
| **Hybrid Filtering** | ✅ Yes | ✅ Yes | ✅ Yes | Optional |
| **CARS (Context-Aware)** | Optional | With hybrid features | ✅ Yes | **✅ Core focus** |

---

## 4. Step-by-Step Worked Examples

### Example 1: User-Based Mean-Centered Collaborative Filtering
Predict User $u$'s rating for Movie $i$. User $u$ has average rating $\bar{r}_u = 3.0$.
Two nearest neighbors rated Movie $i$:
- **Neighbor $v_1$:** $\text{sim}(u, v_1) = 0.80$, $\bar{r}_{v_1} = 3.5$, $r_{v_1, i} = 5.0$ (deviation $= +1.5$)
- **Neighbor $v_2$:** $\text{sim}(u, v_2) = 0.40$, $\bar{r}_{v_2} = 4.0$, $r_{v_2, i} = 3.0$ (deviation $= -1.0$)

**Compute Mean-Centered Prediction:**
$$\hat{r}_{u,i} = 3.0 + \frac{0.80(+1.5) + 0.40(-1.0)}{|0.80| + |0.40|} = 3.0 + \frac{1.20 - 0.40}{1.20} = 3.0 + \frac{0.80}{1.20} = \mathbf{3.667}$$

---

## 5. Quick Revision Bullets
- **Search = Pull; RecSys = Push** (predicts unobserved preferences in a sparse $U \times I$ matrix).
- **Mean-centered User-CF** and **Adjusted Cosine Item-CF** correct for generous vs. strict rating scales.
- **Matrix Factorization** learns latent user/item vectors $\vec{p}_u, \vec{q}_i$ with global, user, and item biases ($\mu + b_u + b_i + \vec{p}_u \cdot \vec{q}_i$).
- **Hybrid Filtering** (Weighted, Switching, Cascade, Two-Tower) combines CF + Content to cure **Cold-Start** and sparsity.
- **CARS** adds Context via **Pre-Filtering**, **Post-Filtering**, or **Contextual Modeling**.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why is Item-Based Collaborative Filtering generally preferred over User-Based CF in huge e-commerce catalogs?**
- **Answer:** E-commerce platforms typically have tens of millions of users whose tastes change frequently, versus a much smaller, more stable catalog of items. Item–item similarity matrices are cheaper to maintain, change slowly over time, and can be pre-computed offline cleanly.

**Q2. Explain the Cold-Start problem for (a) new items and (b) new users, and state which Hybrid strategy fixes it.**
- **Answer:** New items have zero ratings/clicks so pure CF can never recommend them; new users have zero history. **Switching** or **Weighted Hybrid** models use **Content-Based** features (genres, text/CLIP embeddings, popularity + demographics) for cold-start items/users and transition smoothly to CF as interaction logs accumulate.

**Q3. Contrast Contextual Pre-Filtering vs. Contextual Post-Filtering in CARS.**
- **Answer:** **Pre-filtering** slices the interaction dataset to match the current context (e.g., `"Friday night"`) *before* training/running 2D CF—high accuracy if data is dense, but risks severe sparsity. **Post-filtering** computes 2D recommendations over *all* data first, then removes or re-weights results incompatible with the context.

---

### Practical / Problem-Solving Question & Solution

**Q4. A Biased Matrix Factorization model has global mean $\mu = 3.5$, user bias $b_u = +0.2$, item bias $b_i = -0.3$, user latent vector $\vec{p}_u = (1.0, 0.5)$, and item latent vector $\vec{q}_i = (0.8, 0.4)$.**
Compute the predicted rating $\hat{r}_{u,i} = \mu + b_u + b_i + \vec{p}_u \cdot \vec{q}_i$.

**Step-by-Step Solution:**
1. **Latent dot product:** $\vec{p}_u \cdot \vec{q}_i = 1.0(0.8) + 0.5(0.4) = 0.8 + 0.2 = \mathbf{1.00}$
2. **Add biases:**
   $$\hat{r}_{u,i} = 3.5 + 0.2 - 0.3 + 1.0 = \mathbf{4.40}$$

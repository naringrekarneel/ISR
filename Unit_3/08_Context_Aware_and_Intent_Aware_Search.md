# Unit III • Topic 8: Context-Aware & Intent-Aware Search

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Suppose someone searches **`"hospital"`** at **2:00 AM** on a mobile phone vs. **`"hospital"`** at **2:00 PM** on a desktop while researching medical history:
- On mobile at 2 AM (**Context**), they probably need an **emergency room map within 5 km right now**!
- On a desktop during research, they might want Wikipedia or health info.
And if someone types an ambiguous word like **`"apple"`**, **Intent-Aware Search** figures out whether they want to *visit apple.com*, *learn about the company/fruit*, or *buy an iPhone*—and shows a smart mix if unsure!

### Deeper Technical Level
**Intent-Aware Search** infers the user's underlying goal (goal classification + sub-intent diversification via **xQuAD / IA-Select**), while **Context-Aware Search** conditions retrieval and ranking on dynamic environmental and situational signals $C = (\text{location}, \text{time}, \text{device}, \text{session}, \text{task})$.

---

## 2. Broder's Query Intent Taxonomy (Classic Exam Favorite!)

Andrei Broder (2002) classified web search queries into **three core intents** (often extended with Local/Temporal):

| Intent Type | User Goal | Example Query | Ideal SERP Response |
| :--- | :--- | :--- | :--- |
| **1. Navigational** | Reach one specific known website | `"github login"`, `"sppu official site"` | Exact homepage at **Rank 1** (MRR matters!) |
| **2. Informational** | Learn/understand a topic (open-ended) | `"how does BM25 work"`, `"symptoms of flu"` | Diverse, authoritative guides, snippets, RAG summary |
| **3. Transactional** | Perform an action (buy, download, book) | `"buy mechanical keyboard"`, `"download python 3.12"` | Product cards, prices, download links, local store availability |

*(Modern search adds **Local / "Know Simple"** intents like `"coffee near me"` or `"USD to INR"`.)*

---

## 3. Context Signals & Intent-Aware Diversification

### A. Key Context Dimensions
1. **Spatial / Geolocation Context:** Latitude/longitude, city (`"weather"`, `"plumber"` $\to$ geo-distance ranking boost!).
2. **Temporal Context (Time-Sensitive Queries):**
   - **Recency-sensitive:** `"election results"`, `"stock price"` (heavily boost fresh docs!).
   - **Time-of-day / Seasonality:** `"breakfast open now"`, `"IPL schedule"`.
3. **Device & Modality Context:** Mobile users prefer concise quick answers, click-to-call buttons, and mobile-friendly pages; desktop users read long technical tutorials.
4. **Session / Task Context:** Preceding queries (`"python error"` $\to$ `"installation"` means Python setup, not plumbing!).

### B. Intent-Aware Result Diversification — xQuAD (Santos et al.)
When a query $q$ is **ambiguous or multi-faceted**, showing 10 links for *only one* sub-intent risks failing half of all users!
**xQuAD (Explicit Query Aspect Diversification)** greedily builds top-$k$ set $S$ by trading off overall query relevance $P(d \mid q)$ against coverage of distinct **sub-intents / query aspects** $q_i \in Q_{\text{sub}}$ weighted by their likelihood $P(q_i \mid q)$:
$$\text{xQuAD}(d) = (1 - \lambda)\, P(d \mid q) + \lambda \sum_{q_i \in Q_{\text{sub}}} P(q_i \mid q) \cdot P(d \mid q_i) \prod_{d_j \in S} \bigl(1 - P(d_j \mid q_i)\bigr)$$
*(Look at the product $\prod_{d_j \in S} (1 - P(d_j \mid q_i))$: once an aspect $q_i$ is already well covered by $d_j \in S$, its remaining uncovered weight drops sharply—forcing Rank 2/3 to cover **other** missing sub-intents!)*

---

## 4. Step-by-Step Worked Example (xQuAD Sub-Intent Diversification)

Query $q = \text{"jaguar"}$ has two major sub-intents:
- $q_1$ (`"Jaguar car"`): $P(q_1 \mid q) = \mathbf{0.60}$
- $q_2$ (`"Jaguar animal"`): $P(q_2 \mid q) = \mathbf{0.40}$

Suppose **Rank 1** is already filled with **$S = \{d_1\}$** (official Jaguar Cars website): $P(d_1 \mid q_1) = 0.90$, $P(d_1 \mid q_2) = 0.00$.
Now pick **Rank 2** between two candidates using **xQuAD with $\lambda = 0.50$**:
- **$d_2$ (Car dealer review):** $P(d_2 \mid q) = 0.80$, $P(d_2 \mid q_1) = 0.85$, $P(d_2 \mid q_2) = 0.00$
- **$d_3$ (National Geographic big-cat guide):** $P(d_3 \mid q) = 0.60$, $P(d_3 \mid q_1) = 0.00$, $P(d_3 \mid q_2) = 0.90$

**Step 1: Score $d_2$ (Car page)**
$$\text{xQuAD}(d_2) = 0.5(0.80) + 0.5\Bigl[0.60(0.85)(1 - 0.90) + 0\Bigr] = 0.40 + 0.5(0.051) = \mathbf{0.4255}$$

**Step 2: Score $d_3$ (Animal page)**
$$\text{xQuAD}(d_3) = 0.5(0.60) + 0.5\Bigl[0 + 0.40(0.90)(1 - 0.00)\Bigr] = 0.30 + 0.5(0.360) = \mathbf{0.4800}$$

**Step 3: Result**
**$d_3$ (`0.4800`) beats $d_2$ (`0.4255`) for Rank 2!** Even though $d_2$ had higher standalone relevance (`0.80 > 0.60`), xQuAD boosts $d_3$ because sub-intent `"Jaguar animal"` was completely uncovered at Rank 1!

---

## 5. Quick Revision Bullets
- **Broder's 3 Intents:** **Navigational** (reach a specific site), **Informational** (learn), **Transactional** (buy/act)—each needs a different SERP design and metric (MRR vs. NDCG vs. conversion).
- **Context-Aware Search** incorporates **location**, **time/freshness**, **device**, and **active session history** into ranking.
- **Time-sensitive queries** boost recent documents; **location-sensitive queries** boost nearby entities.
- **xQuAD / Intent-Aware Diversification** covers multiple sub-intents on ambiguous queries, preventing one interpretation from monopolizing all top-10 spots.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Classify Broder's three query intents and match each to its ideal evaluation metric / SERP design.**
- **Answer:** (1) **Navigational** (go to a known URL) $\to$ **MRR / Success@1**; (2) **Informational** (research a topic) $\to$ **NDCG@10 / MAP** with rich snippets & diverse sources; (3) **Transactional** (buy/download/book) $\to$ **Conversion / Click satisfaction** with product cards, prices, or action buttons.

**Q2. How does Context-Aware Search differ from Long-Term Personalization?**
- **Answer:** **Long-Term Personalization** builds persistent user interest vectors over months, whereas **Context-Aware Search** adapts immediately to *situational conditions right now*—your GPS location, time of day, mobile screen size, or the last 2 queries in your current session—working effectively even for anonymous cold-start users!

**Q3. How does xQuAD differ from MMR (Maximal Marginal Relevance) in result diversification?**
- **Answer:** **MMR** diversifies *implicitly* by penalizing raw text/vector similarity between candidate $d_i$ and already-selected docs $S$. **xQuAD** diversifies *explicitly* over **predicted query sub-intents** $Q_{\text{sub}}$ weighted by their intent probabilities $P(q_i \mid q)$, ensuring popular sub-intents get proportional top-rank representation.

---

### Practical / Problem-Solving Question & Solution

**Q4. Ambiguous query `"python"` has sub-intents $q_1$ (`"Python programming"`, $P=0.50$) and $q_2$ (`"Python snake"`, $P=0.50$). Rank 1 is $S = \{d_1\}$ with $P(d_1 \mid q_1) = 0.80$, $P(d_1 \mid q_2) = 0.00$.**
Using **xQuAD ($\lambda = 0.60$, $1 - \lambda = 0.40$)**, pick Rank 2 between:
- $d_2$: $P(d_2 \mid q) = 0.70,\; P(d_2 \mid q_1) = 0.90,\; P(d_2 \mid q_2) = 0.00$
- $d_3$: $P(d_3 \mid q) = 0.50,\; P(d_3 \mid q_1) = 0.00,\; P(d_3 \mid q_2) = 0.80$

**Step-by-Step Solution:**
- **Score $d_2$:**
  $$\text{xQuAD}(d_2) = 0.40(0.70) + 0.60\bigl[0.50(0.90)(1 - 0.80) + 0\bigr] = 0.280 + 0.60(0.090) = 0.280 + 0.054 = \mathbf{0.334}$$
- **Score $d_3$:**
  $$\text{xQuAD}(d_3) = 0.40(0.50) + 0.60\bigl[0 + 0.50(0.80)(1 - 0.00)\bigr] = 0.200 + 0.60(0.400) = 0.200 + 0.240 = \mathbf{0.440}$$
- **Winner:** **$d_3$ (`0.440`)** beats $d_2$ (`0.334`) to give `"Python snake"` fair representation at Rank 2!

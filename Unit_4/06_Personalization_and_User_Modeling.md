# Unit IV • Topic 6: Personalization & User Modeling

## 1. Simple Explanation

### ELI5 (Intuitive Level)
If a chef, a software engineer, and a farmer all type the single word **`"python"`** or **`"apple"`** into Google:
- The chef probably wants *apple pie recipes*.
- The software engineer probably wants *Python code or MacBooks*.
- The farmer probably wants *apple orchard care*.
**Personalization & User Modeling** acts like a helpful librarian who remembers what you were just reading (and what you usually read) so ambiguous searches immediately surface *your* meaning at Rank 1.

### Deeper Technical Level
**Personalized IR** tailors retrieval, query expansion, and reranking to an individual user's **User Model ($U$)** and **Search Context ($C$)** rather than treating every query in isolation. A user model maintains structured representations of user interests, expertise, and preferences derived from historical and real-time interaction signals.

---

## 2. Real-World Intuition & Key Dimensions of User Modeling

### A. Short-Term vs. Long-Term User Profiles
| Profile Type | Source Signals | Lifetime | Best For |
| :--- | :--- | :--- | :--- |
| **Short-Term (Session)** | Current queries, just-clicked docs, reformulations | Minutes (1 session) | Disambiguating immediate task intent (*"Jaguar"` after `"SUV reviews"`*) |
| **Long-Term** | Historical searches, clicked domains, bookmarks | Weeks–Months (decayed) | Persistent expertise, language, preferred topics |
| **Contextual** | Geolocation, time of day, mobile vs. desktop | Real-time | Local queries (*"coffee near me"*), mobile quick answers |

### B. Classic Pitfalls & Challenges (Exam Favorites!)
1. **Cold-Start Problem:** Brand-new users (or incognito users) have zero history—fallback to global popularity + short-term session + geolocation.
2. **Topic Contamination / Context Switching:** Searching a medical symptom once for a relative shouldn't permanently hijack long-term health search results; **exponential time decay** and session isolation mitigate this.
3. **Filter Bubbles & Echo Chambers:** Over-personalizing traps users in narrow viewpoints, blocking serendipity and diverse perspectives.
4. **Shared Devices & Privacy:** Multiple family members sharing one browser confuse user profiles; personal data storage raises GDPR/privacy risks.

---

## 3. Techniques, Algorithms & Formulas

### A. Content-Based User Profile Vector (Rocchio-Style Update)
Represent the user's long-term profile as a TF-IDF or dense interest vector $\vec{u}$ updated dynamically from clicked documents $\vec{d}_t$ with **exponential time decay** ($\lambda > 0$):
$$\vec{u}_{\text{new}} = \alpha \, e^{-\lambda \Delta t} \, \vec{u}_{\text{old}} + \beta \, \vec{d}_{\text{clicked}}$$
*(Older interests fade exponentially unless reinforced by recent clicks!)*

### B. Collaborative Filtering / Cohort Reranking
Instead of using only a user's own history, leverage behavioral similarity across **cohorts of similar users**: *"Users with similar query/click histories also found document $d$ helpful."* Helps solve sparse individual history.

### C. Personalized Reranking Score Fusion
Blend global query-document relevance $S_{\text{global}}(q, d)$ (e.g., BM25 / LTR) with user-profile similarity $S_{\text{user}}(u, d) = \cos(\vec{u}, \vec{d})$:
$$S_{\text{final}}(q, d, u) = (1 - \gamma) \, S_{\text{global}}(q, d) + \gamma \, S_{\text{user}}(u, d)$$
where personalization weight $\gamma \in [0, 1]$ should increase when the query is **ambiguous** (high query entropy, e.g., `"apple"`) and shrink near `0` when the query is **unambiguous** (e.g., `"python pandas merge dataframe"`!).

---

## 4. Step-by-Step Worked Example

### Example 1: Ambiguity-Aware Personalized Reranking
A user searches the ambiguous query **`"java"`**.
Global ranker returns two strong pages:
- **Doc A** (*"Best Ethiopian & Java Coffee Beans"*): $S_{\text{global}}(q, A) = 0.80$
- **Doc B** (*"Java 21 Concurrency & Virtual Threads"*): $S_{\text{global}}(q, B) = 0.70$

The user's long-term developer profile vector gives:
- $S_{\text{user}}(u, A) = 0.10$
- $S_{\text{user}}(u, B) = 0.90$

Blend using personalization weight $\gamma = 0.30$ ($1 - \gamma = 0.70$):
- **Doc A:** $S_{\text{final}}(A) = 0.70(0.80) + 0.30(0.10) = 0.56 + 0.03 = \mathbf{0.59}$
- **Doc B:** $S_{\text{final}}(B) = 0.70(0.70) + 0.30(0.90) = 0.49 + 0.27 = \mathbf{0.76}$

**Result:** **Doc B** jumps ahead of **Doc A** (`0.76 > 0.59`), matching the programmer's true intent!

### Example 2: Exponential Time Decay on User Interest
Suppose interest weight in topic *"tax filing"* was $1.00$ six months ago, with monthly decay factor $e^{-\lambda} = 0.5$ per month ($\Delta t = 2$ months gives $0.5^2 = 0.25$):
- After 2 months without tax searches: $1.00 \times 0.25 = \mathbf{0.25}$ (gracefully fades away!).

---

## 5. Quick Revision Bullets
- **User Modeling** combines **short-term session intent**, **long-term historical profiles**, and **real-time context** (location, time, device).
- **Short-term session signals** usually outweigh stale long-term history when resolving immediate query intent.
- **Personalization helps most on ambiguous queries** (`"apple"`, `"jaguar"`), and should stay minimal ($\gamma \approx 0$) on crystal-clear queries.
- **Exponential time decay** prevents outdated or one-off searches from polluting long-term profiles.
- Key risks: **Cold-start**, **filter bubbles**, **shared-device noise**, and **user privacy**.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why should personalization weight $\gamma$ depend on query ambiguity rather than staying fixed for every query?**
- **Answer:** For an unambiguous query like `"stanford cs224n syllabus"`, virtually every user wants the exact same authoritative page—heavy personalization risks hiding the canonical result. For an ambiguous query like `"mercury"` (planet vs. element vs. car), strong personalization using user history resolves the intended meaning accurately.

**Q2. Compare Short-Term (Session) vs. Long-Term User Profiles when a software engineer searches for "pizza" right after searching "best Italian restaurants".**
- **Answer:** Their **long-term profile** reflects coding and tech interests, which cannot help with `"pizza"`. Their **short-term session profile** immediately captures their dining task and location context, surfacing local pizzerias instead of programming jokes or recipes.

**Q3. State the Cold-Start problem in Personalized IR and two practical ways to mitigate it.**
- **Answer:** The **Cold-Start problem** occurs when a new user (or unauthenticated session) has no prior click/query history to build a profile. Mitigation: (1) rely on **global popularity + real-time contextual signals** (location, device, language), and (2) adapt rapidly within the first 1–2 interactions using **short-term session modeling** and **cohort/demographic defaults**.

---

### Practical / Problem-Solving Question & Solution

**Q4. A personalized search engine uses $S_{\text{final}} = (1 - \gamma) S_{\text{global}} + \gamma S_{\text{user}}$ with $\gamma = 0.40$. For query `"spark"`:**
- Doc 1 (*Apache Spark docs*): $S_{\text{global}} = 0.75$, $S_{\text{user}} = 0.90$
- Doc 2 (*Spark ignition coil*): $S_{\text{global}} = 0.85$, $S_{\text{user}} = 0.20$

**(a)** Compute $S_{\text{final}}$ for both documents. **(b)** What is the minimum value of $\gamma \in [0, 1]$ where Doc 1 overtakes Doc 2?

**Step-by-Step Solution:**
- **(a) Final Scores ($\gamma = 0.40$):**
  - $S_{\text{final}}(D_1) = 0.60(0.75) + 0.40(0.90) = 0.45 + 0.36 = \mathbf{0.81}$
  - $S_{\text{final}}(D_2) = 0.60(0.85) + 0.40(0.20) = 0.51 + 0.08 = \mathbf{0.59}$
  - **Doc 1 wins (`0.81 > 0.59`).**
- **(b) Crossover threshold for $\gamma$** *(solve $S_{\text{final}}(D_1) > S_{\text{final}}(D_2)$)*:
  $$(1-\gamma)(0.75) + \gamma(0.90) > (1-\gamma)(0.85) + \gamma(0.20)$$
  $$0.75 + 0.15\gamma > 0.85 - 0.65\gamma$$
  $$0.80\gamma > 0.10 \implies \gamma > \frac{0.10}{0.80} = \mathbf{0.125}$$
  *(Any $\gamma > 0.125$ flips Doc 1 to Rank 1!)*

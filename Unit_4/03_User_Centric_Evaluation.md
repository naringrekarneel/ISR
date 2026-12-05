# Unit IV • Topic 3: User-Centric Evaluation

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Offline metrics (like MAP and NDCG) are like testing a new car on a **lab treadmill**: you can measure horsepower cleanly, but you have no idea if real drivers find the seats uncomfortable, the buttons confusing, or the dashboard distracting!
**User-Centric Evaluation** tests the search engine with **real humans**—either quietly in the live app (**A/B Testing & Interleaving**) or inside a usability lab (**Task completion time, Eye-tracking, Satisfaction surveys**).

### Deeper Technical Level
**User-Centric Evaluation** measures how effectively real users accomplish real information tasks using the full search system (ranking algorithm + UI + latency + snippets). It complements offline Cranfield benchmarks through:
1. **Online Controlled Experiments:** **A/B Testing** and **Interleaving** on live user traffic.
2. **Controlled User Studies (Lab Evaluation):** Measuring human behavioral, perceptual, and cognitive metrics (**Task Success**, **Time-on-Task**, **SUS**, **NASA-TLX**, **Eye-Tracking**).
3. **Session-Based Evaluation:** Evaluating multi-query interactions (reformulations, effort, cumulative utility) rather than single isolated queries.

---

## 2. Real-World Intuition & Exam Context

- **Why Offline NDCG Can Disagree with Live Users:**
  Suppose Model B beats Model A on offline NDCG@10, **but** Model B takes 800 ms longer to run or picks ugly snippets. Real users bounce away before reading results! Online evaluation catches these real-world failures immediately.
- **Why Interleaving Revolutionized Search Testing (Microsoft/Google/Netflix):**
  In an **A/B test**, User 1 sees System A and User 2 sees System B—huge variation between users requires **millions of queries** to reach statistical significance. **Interleaving** mixes results from A and B into *one combined list* shown to the **same user** (`within-subject` comparison), cutting required traffic by **10× to 100×**!

---

## 3. Key Methods, Metrics & Algorithms

### A. Online Evaluation Techniques
1. **A/B Testing (Randomized Controlled Bucket Test):**
   - Split live traffic randomly into **Control (A)** and **Treatment (B)** buckets (e.g., 95% / 5% or 50% / 50%).
   - Compare **Online KPIs**:
     - **CTR / Max-Reciprocal-Rank of Clicks**
     - **Abandonment Rate:** Fraction of queries with *zero* clicks (caution: *good abandonment* happens when a direct answer box already answers `"weather tomorrow"`!).
     - **Time-to-First-Click (TTFC)** & **Query Reformulation Rate** (lower reformulation often signals first-try success).
     - **Session Success Rate:** Did the user finish their task satisfactorily?
2. **Interleaving (Team-Draft Interleaving — Joachims / Radlinski):**
   - Combines ranked lists $L_A$ and $L_B$ into a single unbiased list $I$ without telling the user which engine produced which item.
   - **Team-Draft Algorithm:** Flip a coin to decide who picks first (`A` or `B`). Each round, the picking system adds its highest remaining unpicked doc to $I$ and takes credit for it (like picking captains for sports teams!).
   - **Preference Scoring:** Count clicks attributed to Team A ($C_A$) vs. Team B ($C_B$); compute win margin:
     $$\Delta_{AB} = \frac{\text{wins}(A) - \text{wins}(B)}{\text{total non-tied queries}}$$

### B. Lab / Human-Centered Metrics
- **Task Completion / Success Rate:** % of participants who correctly complete a simulated work task.
- **Time-on-Task / Search Effort:** Total time or number of query reformulations needed to find the answer.
- **System Usability Scale (SUS):** Standard 10-question Likert survey scored from **0 to 100** (score $> 68$ = above-average usability).
- **NASA-TLX:** Measures subjective **cognitive workload** (mental demand, frustration, effort).
- **Eye-Tracking (F-Pattern & Fixations):** Tracks gaze fixations and scanpaths—proving users scan the top 2–3 results heavily on the left (**F-shaped reading pattern**) and rarely inspect below the fold.

### C. Offline vs. Online vs. Lab User Studies
| Dimension | Offline (Cranfield/NDCG) | Online A/B & Interleaving | Lab User Study |
| :--- | :--- | :--- | :--- |
| **Scale** | Fixed test set (50–1,000 queries) | **Millions of real queries** | Small (15–50 participants) |
| **Speed & Reproducibility** | Instant & 100% repeatable | Takes days–weeks; non-repeatable | Slow & expensive |
| **Captures Real UX & Latency?** | ❌ No | ✅ Yes (behavioral signals) | ✅ Yes (deep *"why"* insights) |
| **Risk to Real Users** | Zero | Can hurt UX if B is buggy | Controlled lab only |

---

## 4. Step-by-Step Worked Example (Team-Draft Interleaving)

Suppose for query `"best neural retriever"`:
- **System A ranks:** `[D1, D2, D3, D4]`
- **System B ranks:** `[D2, D4, D5, D1]`

**Step 1: Flip Coin for Round 1**
Suppose coin chooses **Team B first** (alternates `B → A` each round, or re-flips per round). Let's trace alternating `B, A`:
- **Round 1:**
  - **B picks** top unchosen doc from $L_B$: **`D2`** (credited to **B**).
  - **A picks** top unchosen doc from $L_A$: **`D1`** (credited to **A**).
- **Round 2:**
  - **B picks** next unchosen from $L_B$: **`D4`** (credited to **B**).
  - **A picks** next unchosen from $L_A$: **`D3`** (`D2` already picked!) (credited to **A**).

**Step 2: Display Interleaved SERP to User**
`[Rank 1: D2 (B),  Rank 2: D1 (A),  Rank 3: D4 (B),  Rank 4: D3 (A)]`

**Step 3: User Clicks `D2` (Rank 1) and `D4` (Rank 3)**
- Clicks on **B** = 2 (`D2, D4`), Clicks on **A** = 0.
- For this query, **System B wins!** Over 10,000 queries, we compute statistical preference $\Delta_{BA}$ with 10×–100× higher sensitivity than an A/B split test.

---

## 5. Quick Revision Bullets
- **User-Centric Evaluation** closes the gap between offline topical relevance and actual human satisfaction, effort, and UI quality.
- **A/B Testing** compares full live experiences across separate user groups; measures CTR, reformulation rate, TTFC, and abandonment.
- **Good Abandonment:** Zero clicks can actually mean *success* if a SERP direct answer card satisfied the user immediately.
- **Team-Draft Interleaving** merges A and B into one list for the *same* user, needing **10×–100× fewer queries** than A/B tests.
- **Lab metrics** (**SUS**, **NASA-TLX**, **Task Success**, **Eye-tracking**) reveal *why* users struggle, not just *what* they clicked.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why does Interleaving require far fewer queries than A/B testing to detect a ranking improvement?**
- **Answer:** A/B testing compares *different* users on *different* queries (**between-subject variance** is huge). **Interleaving** exposes the **exact same user on the exact same query** to both systems simultaneously (`within-subject` paired comparison), eliminating user/query variance and giving 10×–100× greater statistical sensitivity.

**Q2. Explain what "Good Abandonment" is and why high SERP abandonment isn't always bad.**
- **Answer:** Traditional abandonment assumes zero clicks = failure. **Good abandonment** happens when a user's information need is answered directly on the SERP—such as weather widgets, currency conversion, definitions, or AI overview cards—so the user leaves completely satisfied without needing to click any blue link.

**Q3. When would you run a controlled Lab User Study instead of an Online A/B Test?**
- **Answer:** When testing a **completely new UI paradigm** (risky on live traffic), studying **complex multi-step exploratory tasks** where clicks alone don't explain user confusion, or collecting qualitative diagnostics like **think-aloud feedback**, **SUS usability scores**, **NASA-TLX workload**, and **eye-tracking scanpaths**.

---

### Practical / Problem-Solving Question & Solution

**Q4. In an online Team-Draft Interleaving experiment across 1,000 queries comparing Ranker A and Ranker B:**
- **420 queries** had ties (either 0 clicks or equal clicks for A and B)
- **Ranker B won 360 queries**
- **Ranker A won 220 queries**

Compute: **(a)** Total non-tied queries, **(b)** Win-preference margin $\Delta_{BA}$ for B over A, and **(c)** Explain why ties are excluded from the denominator.

**Step-by-Step Solution:**
- **(a) Non-tied queries:** $1{,}000 - 420 = \mathbf{580\text{ queries}}$ (Check: $360 + 220 = 580$ ✅).
- **(b) Preference margin $\Delta_{BA}$:**
  $$\Delta_{BA} = \frac{\text{wins}(B) - \text{wins}(A)}{\text{non-tied queries}} = \frac{360 - 220}{580} = \frac{140}{580} \approx \mathbf{+0.2414\text{ (+24.14\% net win for B)}}$$
- **(c) Why exclude ties:** Queries where a user made zero clicks or clicked equally on A and B provide no comparative preference signal between the two rankers; excluding ties isolates directional preference (while tracking tie rate separately checks whether the two rankers are nearly identical).

# Unit IV • Topic 5: Behavioral Analytics & Implicit Feedback

## 1. Simple Explanation

### ELI5 (Intuitive Level)
If you ask 100 shoppers *"Did you like our store?"*, maybe 2 fill out the survey (**Explicit Feedback**). Instead, a smart store manager watches silently: Did shoppers walk straight to aisle 3, stay there reading a box for 2 minutes, and buy it (**Good Signal**)? Or did they glance at shelf 1, walk out in 3 seconds, and immediately search elsewhere (**Bad Signal**)?
**Behavioral Analytics & Implicit Feedback** turns everyday clicks, dwell times, scrolls, and re-searches into massive free relevance training signals—while carefully correcting for traps like **"Position Bias"** (people clicking Rank 1 purely out of habit!).

### Deeper Technical Level
**Implicit Feedback** infers document relevance and user satisfaction passively from **search interaction logs (clickstreams)** without interrupting the user. Unlike explicit human annotations (costly, slow, tiny scale), implicit logs generate billions of events daily—but are **noisy and biased**, requiring statistical **Click Models** and **Counterfactual Debiasing (IPS)** before training rankers (LTR / Neural IR).

---

## 2. Real-World Intuition & Key Behavioral Signals

### A. Explicit vs. Implicit Feedback
| Aspect | Explicit Feedback | Implicit Feedback |
| :--- | :--- | :--- |
| **Examples** | 1–5 star ratings, thumbs up/down, Rocchio checkboxes | Clicks, dwell time, scroll depth, reformulations |
| **User Effort** | High (interrupts workflow) | **Zero** (collected passively) |
| **Scale & Freshness** | Very small; expensive to update | **Massive**; continuously real-time |
| **Noise & Bias** | Clean & direct | **Noisy** (must model position/trust bias!) |

### B. Core Behavioral Signals (Exam Favorites!)
1. **Dwell Time (Landing Page Time):**
   - **Long Click (>30–60 sec)** or no return to SERP → strong indicator of **Satisfaction (SAT click)**.
   - **Quick-Back / Bounce (<10 sec)** followed by clicking another result (**Pogo-sticking**) → strong indicator of **Dissatisfaction** (clickbait / misleading snippet!).
2. **Click-Through Rate (CTR):** $\frac{\text{Clicks}}{\text{Impressions}}$ — useful baseline, **dangerous alone** because clickbait titles get high CTR and terrible dwell time!
3. **Query Reformulation Patterns:**
   - *Specialization* (`shoes` $\to$ `running shoes men`), *Generalization*, *Spelling fix*, or *Abandonment*.
4. **Conversion / Downstream Actions:** Bookmarking, copying code, adding to cart, downloading PDF.

---

## 3. Click Biases, Click Models & Debiasing Formulas

### A. Major Biases in Click Data
- **Position Bias:** Higher ranks receive dramatically more clicks regardless of true relevance (users examine Rank 1 ~80–90% of the time vs. Rank 5 ~15–20%).
- **Trust / Presentation Bias:** Familiar brand names, bolded snippets, or rich cards pull extra clicks even when less relevant.
- **Caption / Snippet Bias:** Clicks actually judge the **snippet**; true document relevance is only revealed *after* the click (via dwell time!).

### B. Fundamental Click Models
1. **Position-Based Model (PBM):** Assumes a click occurs iff the user **examines** rank $k$ AND the document is **relevant** (independent of earlier docs):
   $$P(C = 1 \mid d, k) = \underbrace{P(E = 1 \mid k)}_{\text{Examination Propensity } e_k} \cdot \underbrace{P(R = 1 \mid d)}_{\text{True Relevance } r_d}$$
2. **Cascade Model (Craswell et al.):** Assumes users scan linearly top-down (`1 → 2 → 3...`) and **stop immediately** after clicking the first satisfying result:
   $$P(E_k = 1) = \prod_{j=1}^{k-1} \bigl(1 - P(C_j = 1)\bigr)$$
   *(Explains why a great Rank 1 result steals clicks from Rank 2!)*
3. **Dynamic Bayesian Network (DBN):** Separates **Attractiveness** (did the snippet win a click?) from **Satisfaction** (did the landing page stop the search?).

### C. Inverse Propensity Scoring (IPS) for Unbiased LTR
Given known examination propensity $e_k = P(E = 1 \mid k)$ (estimated via **result randomization** experiments), debiased click loss weights each clicked sample by $1 / e_k$:
$$\hat{\Delta}_{\text{IPS}} = \sum_{d : C_d = 1} \frac{\text{loss}(d)}{e_{\text{rank}(d)}}$$
*(Intuition: A click all the way down at Rank 5 where $e_5 = 0.20$ gets weight $1/0.20 = \mathbf{5\times}$ compared to a lazy click at Rank 1 where $e_1 = 1.0$!)*

---

## 4. Step-by-Step Worked Example (PBM & IPS Debiasing)

Suppose examination propensities are measured as:
- Rank 1: $e_1 = 0.80$
- Rank 3: $e_3 = 0.20$

Over 100 impressions of a query:
- **Doc A (shown at Rank 1):** Receives **40 clicks** ($\text{CTR}_A = 40/100 = 0.40$).
- **Doc B (shown at Rank 3):** Receives **15 clicks** ($\text{CTR}_B = 15/100 = 0.15$).

**Step 1: Naive Raw-CTR Interpretation (Wrong!)**
Raw CTR says Doc A ($0.40$) is more than $2.6\times$ better than Doc B ($0.15$).

**Step 2: Apply PBM / IPS Relevance Estimation** ($\hat{r}_d = \frac{\text{CTR}}{e_k}$)
- **Doc A:** $\hat{r}_A = \frac{0.40}{0.80} = \mathbf{0.50}$
- **Doc B:** $\hat{r}_B = \frac{0.15}{0.20} = \mathbf{0.75}$

**Step 3: Unbiased Decision**
**Doc B ($\hat{r}_B = 0.75$)** actually has **50% higher true relevance** than Doc A ($\hat{r}_A = 0.50$)! Its lower raw CTR was purely an artifact of being buried at Rank 3. Swapping Doc B to Rank 1 will boost user satisfaction.

---

## 5. Quick Revision Bullets
- **Implicit feedback** mines clicks, dwell time, pogo-sticking, and reformulations passively at massive scale.
- **SAT click (long dwell time)** = satisfied; **quick-back / pogo-sticking** = dissatisfied / clickbait.
- **Position bias** causes top-ranked results to collect clicks regardless of true relevance.
- **PBM** models $P(\text{Click}) = P(\text{Examine at } k) \times P(\text{Relevant})$; **Cascade / DBN** models sequential top-down scanning.
- **Inverse Propensity Scoring (IPS)** debiases clicks by weighting each click at rank $k$ by **$1 / e_k$**.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why is raw Click-Through Rate (CTR) dangerous as the sole optimization metric for a search engine?**
- **Answer:** Raw CTR suffers from **position bias** (Rank 1 gets clicks out of habit), **caption/clickbait bias** (sensational titles attract clicks even when the page is useless), and ignores **good abandonment** (direct-answer cards satisfying users with 0 clicks). Optimizing raw CTR alone rewards clickbait over genuine satisfaction.

**Q2. Distinguish between a SAT click and Pogo-sticking in behavioral analytics.**
- **Answer:** A **SAT (Satisfied) click** occurs when a user clicks a result and spends substantial **dwell time** reading it without immediately returning to search again. **Pogo-sticking** occurs when a user clicks a result, bounces back to the SERP within seconds, and clicks another result—signaling that the snippet misled them.

**Q3. How does the Cascade Model differ from the Position-Based Model (PBM)?**
- **Answer:** **PBM** assumes a fixed examination probability $e_k$ per rank independent of the quality of results above rank $k$. The **Cascade Model** assumes sequential top-down scanning where reaching rank $k$ depends directly on **not** being satisfied by Ranks $1 \dots (k-1)$.

---

### Practical / Problem-Solving Question & Solution

**Q4. In a search log with 200 impressions, examination propensities are $e_1 = 0.80$ (Rank 1) and $e_4 = 0.15$ (Rank 4).**
- Document $X$ at Rank 1 receives **80 clicks**
- Document $Y$ at Rank 4 receives **21 clicks**

Compute **(a)** raw CTRs, **(b)** PBM/IPS debiased relevance estimates $\hat{r}_X, \hat{r}_Y$, and **(c)** which document should rank #1.

**Step-by-Step Solution:**
- **(a) Raw CTRs:**
  - $\text{CTR}_X = \frac{80}{200} = \mathbf{0.400}$
  - $\text{CTR}_Y = \frac{21}{200} = \mathbf{0.105}$
- **(b) Debiased Relevance ($\hat{r} = \text{CTR} / e_k$):**
  - $\hat{r}_X = \frac{0.400}{0.80} = \mathbf{0.50}$
  - $\hat{r}_Y = \frac{0.105}{0.15} = \mathbf{0.70}$
- **(c) Decision:** **Document $Y$** should rank #1 because its unbiased relevance ($0.70$) clearly exceeds Document $X$'s ($0.50$).

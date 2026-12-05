# Unit V • Topic 5: Privacy-Aware Search & Anonymization

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Every time you type a search (`"chest pain symptoms"`, `"bankruptcy lawyer near me"`, `"your own full name"`), the search engine writes down a diary of your secrets!
Even if the company deletes your name and replaces it with `"User #4417"`, a stranger reading User #4417's diary (`ZIP code + dog breed + ego-search`) can still figure out **exactly who you are**!
**Privacy-Aware Search & Anonymization** hides individuals in a crowd (**$k$-Anonymity**), blurs aggregate statistics with calibrated mathematical noise (**Differential Privacy**), or runs searches without the server ever knowing what you asked (**PIR / Local Search**).

### Deeper Technical Level
Search logs are among the most sensitive personal datasets on the Internet. Simply stripping usernames/IPs (**pseudonymization**) fails catastrophically—famously demonstrated by the **2006 AOL Search Log Leak**, where researchers re-identified `"User 4417749"` from her ZIP code, age, and self-searches within days!
**Privacy-Aware Retrieval** protects users across two stages:
1. **Privacy-Preserving Log Publishing:** **$k$-Anonymity**, **$l$-Diversity**, **$t$-Closeness**, and **$\epsilon$-Differential Privacy**.
2. **Privacy-Preserving Query Execution:** **Private Information Retrieval (PIR)**, **On-Device / Federated Search**, and **Query Obfuscation / Tor proxies**.

---

## 2. Real-World Intuition & Anonymization Failures

### Why Simple Query-Log Scrubbing Fails
- **Explicit Identifiers (Name, Email, IP):** Removing these is **necessary but NOT sufficient**!
- **Quasi-Identifiers (QIs):** Combinations like `(Age, Gender, ZIP Code)`—or a user's unique sequence of queries (`"lilburn georgia"`, `"60 year old single"`, `"Jarrett Arnold"`)—uniquely fingerprint individuals!
- **Linking Attacks:** Joining "anonymized" logs with public voter rolls or social profiles breaks pseudonymization immediately.

---

## 3. Privacy Models, Architectures & Formulas

### A. Syntactic Anonymization Models (Table / Log Publishing)
1. **$k$-Anonymity (Sweeney):**
   Every record in a released table is **indistinguishable from at least $k - 1$ other records** with respect to all **Quasi-Identifiers (QIs)**—creating equivalence classes of size $\ge k$.
   - *Techniques:* **Generalization** (replace exact ZIP `411001` $\to$ `411***`, Age `24` $\to$ `20–29`) and **Suppression** (delete outlier rows).
   - *Fatal Flaws:*
     - **Homogeneity Attack:** If all $k$ users in a group searched `"diabetes"`, the attacker learns the target's condition with **100% certainty**!
     - **Background Knowledge Attack:** Attacker eliminates $k-1$ options using outside facts.
2. **$l$-Diversity:**
   Requires every equivalence class to contain at least **$l$ "well-represented" distinct values** for each sensitive attribute (defeats Homogeneity Attack).
   - *Weakness:* Vulnerable to **Skewness Attack** (e.g., if 50% of a class has a rare cancer vs. 1% globally, attacker still learns huge risk!).
3. **$t$-Closeness:**
   Requires the distribution of sensitive values inside *every* equivalence class to stay within distance **$t$** (via Earth Mover's Distance) of the **global dataset distribution**—blocking skewness and attribute-disclosure attacks.

### B. $\epsilon$-Differential Privacy ($\epsilon$-DP — Gold Standard!)
Provides **provable mathematical guarantees** independent of what outside knowledge an attacker possesses:
A randomized algorithm $\mathcal{M}$ satisfies **$\epsilon$-Differential Privacy** iff for any two adjacent datasets $D_1, D_2$ differing by **one single user's data**, and any output set $S$:
$$\Pr[\mathcal{M}(D_1) \in S] \le e^{\epsilon} \cdot \Pr[\mathcal{M}(D_2) \in S]$$
- **$\epsilon$ (Privacy Budget):** Smaller $\epsilon$ = **stronger privacy** (outputs look almost identical whether you're in the dataset or not!). Larger $\epsilon$ = higher accuracy, weaker privacy.
- **Laplace Mechanism (for numeric queries like click/query counts):**
  Add zero-mean Laplace noise $\text{Lap}(b)$ with scale:
  $$b = \frac{\Delta f}{\epsilon}$$
  where $\Delta f = \max_{D_1, D_2} |f(D_1) - f(D_2)|$ is the **global sensitivity** (for counting users/queries, $\Delta f = 1$).

### C. Privacy-Preserving Retrieval Architectures
- **Private Information Retrieval (PIR):** Cryptographic protocol allowing a client to fetch item $i$ from a server database **without the server learning anything about $i$** (computationally heavy; avoided via client-side caching/ORAM optimizations).
- **On-Device & Federated Search:** Personal ranking profiles never leave the user's phone; only differentially private gradient updates are aggregated centrally.
- **Mix Networks / Dummy Queries:** Injecting decoy queries or routing through onion relays (Tor) hides user IP + session linkability.

### D. Comparison Table: Privacy Guarantees
| Method | Protects Against | Key Vulnerability / Cost | Typical IR Application |
| :--- | :--- | :--- | :--- |
| **Pseudonymization** | Direct name/ID reading | **Broken by linkage/ego-search** | Insufficient alone |
| **$k$-Anonymity** | Re-identification via QIs | Homogeneity & background attacks | Coarse aggregate user tables |
| **$l$-Diversity / $t$-Closeness** | Attribute homogeneity & skew | Hard to satisfy for high-dim text logs | Structured demographic logs |
| **$\epsilon$-Differential Privacy** | **Arbitrary attacker knowledge** | Noise hurts rare/tail query counts | **Publishing top query stats & click models** |
| **PIR / On-Device** | Server seeing user query/profile | Crypto compute or local storage limits | Sensitive health/legal search |

---

## 4. Step-by-Step Worked Examples

### Example 1: Spotting $k$-Anonymity vs. $l$-Diversity Failure
Suppose a released search summary has **1 equivalence class of 6 users**:
- Quasi-Identifiers (generalized): `Age = 20–29, ZIP = 411***`
- Sensitive Query Topics: `[Oncology, Oncology, Oncology, Oncology, Oncology, Oncology]`

**Check:**
- **$k$-Anonymity:** Class size = $6 \implies$ satisfies **$k = 6$** ($k \ge 5$ ✅).
- **$l$-Diversity:** Number of distinct sensitive values = **$1$** (`Oncology` only) $\implies$ **Fails $l = 2$!**
- **Attack:** Even though an attacker cannot tell *which* of the 6 rows belongs to Alice, knowing Alice is in `20–29, 411***` reveals with **100% certainty** she searched `Oncology` (**Homogeneity Attack**!).

### Example 2: Laplace Noise Scale in $\epsilon$-Differential Privacy
We want to publish how many unique users searched `"depression help"` ($\Delta f = 1$):
- **High-privacy setting ($\epsilon = 0.2$):** $b = \frac{1}{0.2} = \mathbf{5.0}$ (wide Laplace noise distribution protects individual users strongly).
- **Low-privacy setting ($\epsilon = 2.0$):** $b = \frac{1}{2.0} = \mathbf{0.5}$ (tiny noise preserves accuracy on small counts, but reveals more about single users).

---

## 5. Quick Revision Bullets
- **Pseudonymization fails** (e.g., 2006 AOL leak) because **Quasi-Identifiers** and query sequences re-identify users.
- **$k$-Anonymity** hides each user in a group of $\ge k$ via generalization/suppression, but fails against **Homogeneity Attacks**.
- **$l$-Diversity** requires $\ge l$ distinct sensitive values per group; **$t$-Closeness** keeps group distributions within distance $t$ of the global distribution.
- **$\epsilon$-Differential Privacy** guarantees output probabilities shift by at most $e^\epsilon$ when one user is added/removed; Laplace noise scale is **$b = \Delta f / \epsilon$**.
- **PIR** & **On-Device Personalization** protect real-time queries and profiles from ever being exposed to central servers.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Using the 2006 AOL Search Log incident as context, explain why simply replacing user names/IPs with random numeric IDs does not guarantee privacy.**
- **Answer:** Search queries themselves contain **Quasi-Identifiers** (local landmarks, ZIP codes, rare hobbies, medical conditions, and ego-searches for one's own name). Linking all queries under one persistent random ID allows attackers to cross-reference public directories and uniquely identify the real person behind that ID.

**Q2. Compare $k$-Anonymity, $l$-Diversity, and $t$-Closeness: what flaw in the previous model does each fix?**
- **Answer:** **$k$-Anonymity** prevents identity disclosure via QIs, but fails if all $k$ rows share one sensitive value (**Homogeneity Attack**). **$l$-Diversity** fixes homogeneity by enforcing $\ge l$ distinct sensitive values per class, but still fails if the class distribution heavily skews toward one sensitive value (**Skewness Attack**). **$t$-Closeness** fixes skewness by bounding the distance between each class's sensitive distribution and the overall population distribution.

**Q3. Why is $\epsilon$-Differential Privacy stronger than syntactic methods ($k$-anonymity / $l$-diversity) for releasing search query analytics?**
- **Answer:** Syntactic methods fail if an attacker acquires unexpected external background knowledge. **$\epsilon$-Differential Privacy** provides a worst-case mathematical bound ($e^\epsilon$) independent of whatever side information an attacker holds, ensuring no individual user's presence significantly changes the published query statistics.

---

### Practical / Problem-Solving Question & Solution

**Q4. An engine publishes daily query counts using the Laplace Mechanism ($\Delta f = 1$) with privacy budget $\epsilon = 0.25$.**
- **(a)** Compute the Laplace scale parameter $b$.
- **(b)** Why does Differential Privacy struggle more with **long-tail rare queries** (true count = 3) than **head queries** (true count = 500,000)?
- **(c)** Suppose a dataset has an equivalence class of 4 users sharing `(Gender=F, ZIP=560***)` with queries `[Tax, Tax, Heart, Heart]`. What is the exact $k$-anonymity and distinct-$l$-diversity achieved by this class?

**Step-by-Step Solution:**
- **(a) Laplace Scale:** $b = \frac{\Delta f}{\epsilon} = \frac{1}{0.25} = \mathbf{4.0}$.
- **(b) Tail vs. Head Utility:** Adding random noise of magnitude $\sim \pm 4$ barely affects `500,000` (0.0008% relative error), whereas on a rare tail query of count `3`, noise of $\pm 4$ completely overwhelms the true signal (133% relative error) or turns counts negative.
- **(c) Syntactic Check:** Class has 4 rows $\implies k = \mathbf{4}$; distinct sensitive queries = `{Tax, Heart}` $\implies l = \mathbf{2}$.

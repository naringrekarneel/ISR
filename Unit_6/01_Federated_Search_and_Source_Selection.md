# Unit VI • Topic 1: Federated Search & Source Selection

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Suppose you want the best flight ticket, and instead of owning every airline's database yourself, you must ask **20 independent airline websites** (`IndiGo`, `Air India`, `Delta`, `Emirates`, ...).
Asking all 20 airlines every second is too slow and expensive! So a **Federated Search** broker acts like a smart travel agent doing 3 jobs:
1. **Know what each airline sells** (*"Delta flies US routes; IndiGo flies India domestic"*) (**Resource Representation**).
2. **Pick only the best 2–3 airlines** to ask (**Source / Resource Selection**).
3. **Blend the returned prices and times into one clean ranked list** (**Result Merging**).

### Deeper Technical Level
**Federated Search (Distributed Information Retrieval over Uncooperative/Autonomous Sources)** searches across multiple separate, independently indexed search engines—often behind APIs whose full raw indexes cannot be merged centrally (e.g., enterprise silos, Deep Web databases, PubMed + arXiv + IEEE).
It decomposes into **three classical sub-problems**:
1. **Resource Representation** (building summaries of each remote source).
2. **Resource Selection** (routing a query to the top-$k$ most promising sources).
3. **Result Merging** (calibrating incomparable local scores into one unified ranked list).

---

## 2. Real-World Intuition & Cooperative vs. Uncooperative Sources

- **Distributed IR (Single Organization Shards):** All shards belong to one engine (e.g., Google shards)—global $\text{idf}$ and raw scores are shared directly (**Cooperative**).
- **Federated IR (Multiple Independent Engines):** Sources do **not** share raw postings, vocabulary sizes, or scoring formulas (**Uncooperative**):
  - **Problem 1:** Source A returns BM25 scores (`14.2`), Source B returns cosine (`0.89`), Source C returns uncalibrated ranks (`#1, #2`). You **cannot** sort `14.2` vs `0.89` directly!
  - **Problem 2:** Querying 1,000 sources wastes bandwidth and hits API rate limits.

---

## 3. Three Core Stages, Algorithms & Formulas

### Stage 1: Resource Representation
- **Cooperative:** Source exports vocabulary frequencies (`STARTS` protocol).
- **Uncooperative (Query-Based Sampling — Callan & Connell):** The broker sends ~50–100 random probe queries to each remote engine and downloads sample documents to estimate its topic vocabulary and collection size (**Capture–Recapture estimation**).

### Stage 2: Resource Selection (Which Sources to Query?)
1. **CORI (Collection Retrieval Inference):** Treats each entire collection $C_i$ as a single "super-document" and scores collections using a modified **$\text{df} \cdot \text{icf}$ (Inverse Collection Frequency)** formula (like TF-IDF at collection level!).
2. **ReDDE (Relevant Document Distribution Estimation):** Uses the sampled central index to estimate the **actual number of relevant documents** sitting inside each remote source!
3. **Taily / Rank-S:** Estimates tail distributions of scores per shard/source to pick only sources likely to contribute top-$k$ global hits.

### Stage 3: Result Merging (How to Combine Returned Lists?)
1. **Score Normalization + Collection Weighting (CORI Merging):**
   Normalize each source's returned document score $D$ into $[0, 1]$:
   $$D_{\text{norm}} = \frac{D - D_{\min}}{D_{\max} - D_{\min}}$$
   Then weight by the source's normalized collection score $C' \in [0, 1]$:
   $$S_{\text{merged}} = D_{\text{norm}} \cdot \frac{1 + 0.4 \cdot C'}{1.4}$$
2. **Semi-Supervised Learning (SSL) Merging:** Re-scores downloaded snippets/docs using a small sampled central index to map local scores onto a common global scale.
3. **Score-Free Merging (Round-Robin / Reciprocal Rank Fusion — RRF):** Useful when sources expose *no* numerical scores, only ranks (`1, 2, 3...`).

### Summary Table
| Stage | Goal | Key Algorithms | Main Challenge |
| :--- | :--- | :--- | :--- |
| **1. Representation** | Know what each source contains | `STARTS` (coop.), **Query-Based Sampling** (uncoop.) | Remote engines hide full indexes |
| **2. Source Selection** | Pick top-$k$ sources for query $q$ | **CORI**, **ReDDE**, **Taily** | Balancing latency/API cost vs. Recall |
| **3. Result Merging** | Fuse results into 1 global ranking | **CORI Merge**, **SSL**, **RRF**, Round-Robin | Incomparable local scores & unknown global $\text{idf}$ |

---

## 4. Step-by-Step Worked Example (CORI Result Merging)

A federated medical broker routes `"insulin resistance"` to two selected databases:
- **Source A (PubMed):** Normalized collection score $C'_A = \mathbf{0.80}$. Top returned doc $d_1$ has local normalized score $D_{\text{norm}}(d_1) = \mathbf{0.70}$.
- **Source B (General Blog Archive):** Normalized collection score $C'_B = \mathbf{0.30}$. Top returned doc $d_2$ has local normalized score $D_{\text{norm}}(d_2) = \mathbf{0.90}$.

**Step 1: Compute Merged Score for $d_1$ (from PubMed)**
$$S_{\text{merged}}(d_1) = 0.70 \times \frac{1 + 0.4(0.80)}{1.4} = 0.70 \times \frac{1.32}{1.40} = 0.50 \times 1.32 = \mathbf{0.660}$$

**Step 2: Compute Merged Score for $d_2$ (from General Blog)**
$$S_{\text{merged}}(d_2) = 0.90 \times \frac{1 + 0.4(0.30)}{1.4} = 0.90 \times \frac{1.12}{1.40} = 0.90 \times 0.80 = \mathbf{0.720}$$

*(Notice: Even though PubMed's stronger collection authority $C'_A = 0.80$ gives $d_1$ a much larger multiplier $0.943$ vs. $0.800$, $d_2$'s high local match $0.90$ keeps it slightly ahead at `0.720` vs `0.660`—whereas if $d_1$ and $d_2$ tied locally at `0.80`, PubMed would cleanly beat the general blog!)*

---

## 5. Quick Revision Bullets
- **Federated Search** queries multiple autonomous search engines in 3 steps: **Representation $\to$ Source Selection $\to$ Result Merging**.
- **Query-Based Sampling** builds a topic profile of an uncooperative remote engine using ~50–100 sample probes.
- **CORI** ranks sources via $\text{df}\cdot\text{icf}$; **ReDDE** estimates expected relevant document counts per source.
- **Result Merging** solves the **incomparable local score** problem (via CORI normalization, SSL, or rank-based RRF).
- Essential for **Enterprise Search** (Slack + Drive + Jira + Confluence) and **Deep Web** meta-search.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why can't a Federated Search broker simply sort documents returned from Source A (BM25) and Source B (VSM Cosine) by their raw scores?**
- **Answer:** Each independent engine computes scores using completely different scales (BM25 spans `[0, 30+]` while cosine sits in `[0, 1]`) and different local $\text{idf}$ statistics. Raw scores are **incomparable across collections**, so Source A would always unfairly crush Source B unless normalized or re-scored via **CORI merging** or **SSL**.

**Q2. How does Query-Based Sampling work when a remote database refuses to share its vocabulary statistics?**
- **Answer:** The broker acts like a normal user and sends random probe queries (picking initial terms from a dictionary, then picking new terms from returned sample documents). Downloading just ~200–300 sampled documents gives an accurate statistical estimate of the source's topical coverage and size without needing cooperation.

**Q3. Contrast CORI vs. ReDDE for Source Selection.**
- **Answer:** **CORI** treats each entire collection as one giant merged document and scores it using collection-level term frequency and inverse collection frequency ($\text{icf}$)—which can over-favor small, overly focused collections. **ReDDE** uses a sampled centralized index to explicitly estimate *how many relevant documents* each source actually contains, performing better when source sizes vary wildly.

---

### Practical / Problem-Solving Question & Solution

**Q4. Two federated sources return documents scoring identically at $D_{\text{norm}} = 0.70$ locally:**
- **Source 1** (specialized academic archive): collection score $C'_1 = 1.00$
- **Source 2** (general news archive): collection score $C'_2 = 0.25$

Compute the **CORI merged score** $S_{\text{merged}} = D_{\text{norm}} \cdot \frac{1 + 0.4 \cdot C'}{1.4}$ for both documents.

**Step-by-Step Solution:**
- **Doc from Source 1:**
  $$S_{\text{merged},1} = 0.70 \times \frac{1 + 0.4(1.00)}{1.4} = 0.70 \times \frac{1.40}{1.40} = \mathbf{0.700}$$
- **Doc from Source 2:**
  $$S_{\text{merged},2} = 0.70 \times \frac{1 + 0.4(0.25)}{1.4} = 0.70 \times \frac{1.10}{1.40} = 0.50 \times 1.10 = \mathbf{0.550}$$
- **Result:** The document from **Source 1 (`0.700`)** ranks clearly ahead of Source 2 (`0.550`) because Source 1 has higher topical authority for the query.

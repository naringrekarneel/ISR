# Unit III • Topic 3: Query Optimization

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Suppose a search engine only needs the **top 10** best web pages for `"best pizza recipe"`, and `"recipe"` appears in **50 million** web pages!
If the engine carefully calculates the exact BM25 score for all 50 million pages before picking the top 10, your browser will freeze for minutes!
**Query Optimization** uses smart shortcuts to find the **exact same top 10** while skipping 99% of the work:
- Check the **rarest words first** (**Smallest-$\text{df}$ merge**).
- Keep a VIP list of top docs per word (**Champion Lists**).
- Keep track of the **minimum score $\theta$ needed to enter the top 10**, and instantly jump past any document whose *maximum possible* score is lower than $\theta$ (**WAND / Block-Max WAND**)!

### Deeper Technical Level
**Query Optimization** reduces query latency and I/O/CPU cost without sacrificing retrieval effectiveness (safe **exact** dynamic pruning like WAND/BMW) or via controlled approximate **inexact** pruning (Champion Lists, Cluster Pruning). It spans Boolean intersection ordering, **TAAT vs. DAAT** evaluation, **Dynamic Pruning**, and **Caching**.

---

## 2. Evaluation Strategies: TAAT vs. DAAT (Classic Exam Question!)

| Strategy | How It Traverses Postings | Memory Requirement | Supports Dynamic Pruning (WAND)? |
| :--- | :--- | :--- | :--- |
| **Term-at-a-Time (TAAT)** | Scores all docs of term 1 completely, then accumulates term 2, term 3... | **High** (needs accumulator hash/array for active docs) | Weak (must store partial accumulators) |
| **Document-at-a-Time (DAAT)** | Advances cursors across all query posting lists simultaneously in `docID` order | **Tiny** ($O(k)$ min-heap for top-$k$ only!) | **Yes — ideal for WAND & Block-Max WAND!** |

---

## 3. Core Query Optimization Techniques

### A. Boolean Query Ordering & Skip Pointers
1. **Smallest-$\text{df}$ First Rule:** For `t1 AND t2 AND ... AND tk`, sort terms by increasing document frequency $\text{df}_t$ and intersect the two shortest lists first so intermediate sets stay tiny.
2. **Skip Pointers:** Add jump pointers every $\approx \sqrt{L}$ nodes on a postings list of length $L$ to skip large non-matching `docID` blocks in sub-linear steps.

### B. Static / Inexact Top-$k$ Pruning
1. **Champion Lists (Fancy Lists):** Pre-compute offline the top-$r$ highest-weight documents for each term $t$. At query time, score **only** the union of champion lists! (Fast, slight recall risk if a multi-term winner sits just outside a single term's champion list.)
2. **Cluster Pruning:** Pick $\sqrt{N}$ random "leader" docs offline, assign followers to nearest leaders; at query time, search only the nearest leader's cluster.
3. **Impact-Ordered Postings:** Sort postings by decreasing term impact (`tf` / quantized weight) instead of `docID` so TAAT stops early once remaining impacts are tiny.

### C. Safe Dynamic Pruning — WAND & Block-Max WAND (Industry Standard!)
**WAND (Weak AND — Broder et al., 2003)** guarantees the **exact same top-$k$** as exhaustive scoring while skipping hopeless documents!
- **Pre-computed Metadata:** Store each query term $t$'s global **maximum possible score** $UB_t = \max_d \text{score}(t, d)$ in the dictionary.
- **Runtime Threshold $\theta$:** Maintain a min-heap of the top-$k$ results seen so far; $\theta$ is the $k$-th best score currently in the heap.
- **WAND Pivot Rule:**
  1. Sort query term cursors by their current `docID`: $d_{t_1} \le d_{t_2} \le \dots \le d_{t_m}$.
  2. Accumulate upper bounds $UB_{t_1} + UB_{t_2} + \dots + UB_{t_p}$ until the sum **strictly exceeds $\theta$**—let $t_p$ be the **pivot term** at `docID` $d_{\text{pivot}}$.
  3. If $d_{t_1} == d_{\text{pivot}}$, all terms $t_1 \dots t_p$ point to the same doc—fully score $d_{\text{pivot}}$ and update the heap!
  4. **Otherwise**, any document `< d_pivot` cannot accumulate enough upper-bound score to beat $\theta$! **Skip cursor $t_1$ directly forward to `>= d_pivot`** without evaluating intermediate docs!
- **Block-Max WAND (BMW — Ding & Suel):** Stores a tight **local upper bound per 128-doc block** inside postings instead of one loose global $UB_t$, skipping 5×–10× more blocks!

### D. Multi-Level Caching
- **Query Result Cache:** Stores final top-10 SERP HTML/IDs for frequent head queries (Zipf distribution means ~30–50% of queries repeat!).
- **Postings List Cache:** Keeps compressed postings of hot terms in RAM to avoid SSD reads.

---

## 4. Step-by-Step Worked Examples

### Example 1: Optimal Boolean Merge Order
Evaluate `(data AND machine AND quantum)` where $\text{df}(\text{data}) = 500{,}000$, $\text{df}(\text{machine}) = 40{,}000$, $\text{df}(\text{quantum}) = 1{,}500$:
1. Sort by $\text{df}$: **`quantum` (`1,500`) $\to$ `machine` (`40,000`) $\to$ `data` (`500,000`)**.
2. First merge `quantum AND machine`: worst-case comparisons $\le 1{,}500 + 40{,}000 = 41{,}500$, producing **at most `1,500` surviving `docID`s**.
3. Merge that $\le 1{,}500$ list with `data` (`500,000`) using skip pointers—skipping huge stretches of `data` instead of scanning half a million entries first!

### Example 2: WAND Dynamic Pruning Step
Query `"neural retrieval"` has upper bounds $UB_{\text{neural}} = 3.0$, $UB_{\text{retrieval}} = 2.0$.
Our top-$k$ heap already holds a minimum threshold **$\theta = 3.5$**.
Current cursor positions:
- `retrieval` sits at **`doc 12`**
- `neural` sits at **`doc 80`**

1. Sort cursors by `docID`: `(retrieval @ 12, neural @ 80)`.
2. Sum upper bounds from left:
   - `retrieval` alone: $UB_{\text{retrieval}} = 2.0 \not> 3.5$ (not enough!)
   - Add `neural`: $2.0 + 3.0 = 5.0 > 3.5$ $\implies$ **pivot is `neural` at `doc 80`!**
3. Notice `12 != 80`: **Doc 12** (and docs 13–79 if they only have `retrieval`) can score at most `2.0 < 3.5`, so it **can NEVER enter the top-$k$**!
4. WAND **advances `retrieval`'s cursor straight to `>= 80`**, skipping Docs 12–79 with zero score computation!

---

## 5. Quick Revision Bullets
- **Boolean `AND` optimization:** Always intersect terms in **increasing order of $\text{df}_t$** (rarest terms first) + use **skip pointers**.
- **TAAT** scans 1 term at a time (needs accumulator memory); **DAAT** advances all term cursors together in `docID` order (tiny $O(k)$ heap, enables dynamic pruning).
- **WAND / Block-Max WAND** are **safe** exact optimizations: they guarantee the exact same top-$k$ results while skipping documents whose upper-bound score $\le \theta$.
- **Champion Lists** and **Cluster Pruning** are **inexact** optimizations trading slight recall for speed.
- **Query Result Caching** exploits Zipf's Law to serve popular repeat queries in $<1\text{ ms}$.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Compare Term-at-a-Time (TAAT) vs. Document-at-a-Time (DAAT) query evaluation in memory usage and pruning capability.**
- **Answer:** **TAAT** processes one entire postings list before moving to the next, requiring a large memory table of partial document accumulators for every document seen so far. **DAAT** moves pointers across all query terms in lockstep `docID` order, maintaining only a tiny $O(k)$ min-heap of the top-$k$ winners and enabling **WAND / Block-Max WAND** to skip low-scoring documents mid-scan.

**Q2. What is the difference between a "Safe" optimization (like WAND) and an "Inexact" optimization (like Champion Lists)?**
- **Answer:** A **safe** optimization mathematically guarantees returning the **exact same top-$k$ ranking** as exhaustive brute-force evaluation over the full index (just faster). An **inexact** optimization discards low-impact postings offline (like Champion Lists), risking minor recall loss if a multi-term matching document fell outside single-term top-$r$ lists.

**Q3. How does Block-Max WAND (BMW) improve upon original WAND?**
- **Answer:** Original WAND stores one single global maximum score $UB_t$ per term across the *entire* corpus—so one outlier document with high TF inflates $UB_t$ and prevents skipping. **BMW** stores tighter per-block max scores (e.g., per 128 postings), allowing whole blocks with low local scores to be skipped directly!

---

### Practical / Problem-Solving Question & Solution

**Q4. In a WAND execution for query `"fast vector search"`, term global upper bounds are:**
- $UB(\text{fast}) = 1.5$
- $UB(\text{vector}) = 2.5$
- $UB(\text{search}) = 3.0$

The current top-$k$ heap threshold is **$\theta = 4.2$**, and the term cursors currently sit at:
- `fast` @ `doc 10`
- `vector` @ `doc 25`
- `search` @ `doc 60`

Identify the **pivot term**, the **pivot `docID`**, and state which cursor(s) can safely jump forward.

**Step-by-Step Solution:**
1. **Sorted cursors by `docID`:** `fast` (`10`) $\le$ `vector` (`25`) $\le$ `search` (`60`).
2. **Accumulate $UB$s until sum $> \theta = 4.2$:**
   - `fast`: $1.5 \not> 4.2$
   - `fast + vector`: $1.5 + 2.5 = 4.0 \not> 4.2$
   - `fast + vector + search`: $4.0 + 3.0 = 7.0 > 4.2$ ✅
3. **Pivot Term & Pivot `docID`:** **`search`** at **`doc 60`**.
4. **Action:** Since `fast` (`10`) $< 60$, any document before `doc 60` lacks `"search"` and can score at most $1.5 + 2.5 = 4.0 \le 4.2$. **`fast` (or `vector`) safely skips forward directly to `>= 60`**!

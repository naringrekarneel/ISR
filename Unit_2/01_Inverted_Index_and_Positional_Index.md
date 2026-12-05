# Module 1 • Topic 1: Inverted Index & Positional Index

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Suppose you have 1,000 books and want every book containing the word **"algorithm"**.
- If your catalog lists *Book 1 → [all words in Book 1]* (**Forward Index**), you still have to open and check every single book.
- An **Inverted Index** flips the map around, just like the **index at the back of a textbook**: look up `"algorithm"` once, and it immediately hands you the page/book list (`[Book 4, Book 19, Book 82]`).
- A **Positional Index** also records *where on the page* the word appears (`Book 4 at word #12, #45`), so you can tell whether two words appear **next to each other** as an exact phrase.

### Deeper Technical Level
After **text preprocessing** (tokenization, lowercasing, optional stop-word removal, stemming), an **Inverted Index** maps each distinct vocabulary term $t$ to a **postings list** of documents containing $t$. It consists of two structures:
1. **Dictionary (Vocabulary / Lexicon):** Stores unique sorted terms $t$, **document frequency** ($\text{df}_t$), and a pointer to $t$'s postings list. Typically kept in **RAM** (using a sorted array, B-tree, or hash table) for millisecond lookup.
2. **Postings List (Inverted List):** Stores sorted document IDs (`docID`) where term $t$ occurs, often paired with **term frequency** ($\text{tf}_{t,d}$). Usually stored on **disk/SSD**.

A **Positional Index** extends every posting entry from `docID` to:
$$\text{Posting}(t, d) = \bigl(\text{docID},\; \text{tf}_{t,d},\; [\text{pos}_1, \text{pos}_2, \dots]\bigr)$$
storing the sorted 1-based token offsets of $t$ inside document $d$.

---

## 2. Real-World Intuition & Exam Trade-offs

- **Inverted Index in Search Engines:** Searching `python sorting` across 10 million web pages does not scan 10 million pages—it fetches the postings lists for `python` and `sorting` and intersects two sorted integer lists.
- **Why Positional Index Matters:** Searching `"new york"` on a standard inverted index returns a page containing *"a **new** airport in **York**"* because both words exist in the document. A positional index checks adjacency (`pos("york") - pos("new") == 1`) and rejects false phrase matches.
- **Must-Remember Space Trade-off:** Storing word positions makes a positional index **2× to 4× larger** than a non-positional inverted index (typically ~35–50% of the raw text size before compression), because every term occurrence adds a position integer.

---

## 3. Key Concepts & Algorithms

### A. Core Variables & Construction Steps
- $N$: Total number of documents in the collection.
- $\text{df}_t$: **Document frequency** — number of documents containing term $t$ (= length of $t$'s postings list).
- $\text{tf}_{t,d}$: **Term frequency** — number of times $t$ appears in document $d$.
- **Construction pipeline:**
  1. Parse documents into `(term, docID)` or `(term, docID, pos)` tuples.
  2. Sort tuples by `(term, docID, pos)` (in large-scale systems, using **SPIMI** — Single-Pass In-Memory Indexing — per memory block, then multi-way merging blocks on disk).
  3. Group identical terms into the **Dictionary** and sorted **Postings Lists**.

### B. Boolean `AND` Postings Intersection — $O(|p_1| + |p_2|)$
Two-pointer merge on sorted `docID` lists $p_1$ and $p_2$:
```text
INTERSECT(p1, p2):
  answer = []
  while p1 != NIL and p2 != NIL:
    if docID(p1) == docID(p2):
      append docID(p1) to answer
      p1 = next(p1); p2 = next(p2)
    else if docID(p1) < docID(p2):
      p1 = next(p1)
    else:
      p2 = next(p2)
  return answer
```
- **Must-Remember Query Optimization:** For $k$-term queries (`t1 AND t2 AND ... AND tk`), always process terms in **increasing order of $\text{df}_t$** (smallest postings list first!) to minimize intermediate candidate sizes.
- **Skip Pointers:** Extra forward pointers added every $\approx \sqrt{L}$ nodes on a postings list of length $L$, allowing the merge to jump over large non-matching segments in sub-linear time.

### C. Positional Proximity & Phrase Intersection
When `docID(p1) == docID(p2)`, scan the sorted position lists `pos(p1)` and `pos(p2)` with two pointers:
- **Exact phrase `"t1 t2"`:** Check $\text{pos}_2 - \text{pos}_1 = 1$.
- **Proximity query `t1 /k t2`** *(within $k$ words)*: Check $|\text{pos}_1 - \text{pos}_2| \le k$ (or $1 \le \text{pos}_2 - \text{pos}_1 \le k$ if order matters).

### D. Quick Comparison Table
| Feature | Forward Index | Standard Inverted Index | Positional Inverted Index |
| :--- | :--- | :--- | :--- |
| **Mapping** | `docID` → terms | `term` → `docID`s | `term` → `(docID, [positions])` |
| **Keyword Search** | Slow $O(N)$ scan | Fast $O(|p_1| + |p_2|)$ merge | Fast $O(|p_1| + |p_2|)$ merge |
| **Phrase / Proximity** | Possible but slow | **Not supported** | **Supported directly** |
| **Space Overhead** | High | Moderate (~10–30% of text) | Higher (2–4× standard inverted) |

---

## 4. Step-by-Step Worked Example

Suppose our collection has **3 documents** (lowercase, keeping all tokens at 1-based positions):
- **Doc 1:** `"data retrieval uses inverted index"` *(1:data, 2:retrieval, 3:uses, 4:inverted, 5:index)*
- **Doc 2:** `"inverted index speeds up retrieval"` *(1:inverted, 2:index, 3:speeds, 4:up, 5:retrieval)*
- **Doc 3:** `"index design helps data retrieval"` *(1:index, 2:design, 3:helps, 4:data, 5:retrieval)*

**Step 1 — Built Positional Index (Dictionary + Postings):**
- `data` ($\text{df}=2$) → `[(Doc1, tf=1, [1]), (Doc3, tf=1, [4])]`
- `design` ($\text{df}=1$) → `[(Doc3, tf=1, [2])]`
- `helps` ($\text{df}=1$) → `[(Doc3, tf=1, [3])]`
- `index` ($\text{df}=3$) → `[(Doc1, tf=1, [5]), (Doc2, tf=1, [2]), (Doc3, tf=1, [1])]`
- `inverted` ($\text{df}=2$) → `[(Doc1, tf=1, [4]), (Doc2, tf=1, [1])]`
- `retrieval` ($\text{df}=3$) → `[(Doc1, tf=1, [2]), (Doc2, tf=1, [5]), (Doc3, tf=1, [5])]`
- `speeds` ($\text{df}=1$) → `[(Doc2, tf=1, [3])]`
- `up` ($\text{df}=1$) → `[(Doc2, tf=1, [4])]`
- `uses` ($\text{df}=1$) → `[(Doc1, tf=1, [3])]`

**Step 2 — Run Boolean Query: `inverted AND data`**
- Intersect `inverted` `[Doc1, Doc2]` and `data` `[Doc1, Doc3]` → **`Doc 1`**.

**Step 3 — Run Phrase Query: `"inverted index"`**
1. Intersect `docID`s of `inverted` (`[1, 2]`) and `index` (`[1, 2, 3]`) → `{Doc 1, Doc 2}` (`Doc 3` eliminated immediately).
2. Verify $\text{pos}(\text{index}) - \text{pos}(\text{inverted}) = 1$:
   - **Doc 1:** $5 - 4 = 1$ ✅ Match!
   - **Doc 2:** $2 - 1 = 1$ ✅ Match!
3. **Output:** `Doc 1, Doc 2`.

**Step 4 — Run Phrase Query: `"index retrieval"`**
1. Common `docID`s for `index` and `retrieval` → `{Doc 1, Doc 2, Doc 3}`.
2. Check $\text{pos}(\text{retrieval}) - \text{pos}(\text{index}) = 1$:
   - **Doc 1:** $2 - 5 = -3 \ne 1$ ❌
   - **Doc 2:** $5 - 2 = 3 \ne 1$ ❌
   - **Doc 3:** $5 - 1 = 4 \ne 1$ ❌
3. **Output:** **Empty** — all 3 documents contain both words, yet *none* contain the phrase.

---

## 5. Quick Revision Bullets
- **Inverted Index** = **Dictionary** (in RAM, sorted terms + $\text{df}_t$) + **Postings Lists** (on disk, sorted `docID`s).
- **Intersecting two sorted postings lists** runs in **$O(|p_1| + |p_2|)$** time; optimize multi-term `AND` queries by starting with the **smallest $\text{df}_t$**.
- **Skip pointers** (placed roughly every $\sqrt{L}$ entries) accelerate postings list intersection by skipping non-matching `docID` blocks.
- **Positional Index** stores word offsets inside each posting entry to support **phrase** ($\text{pos}_2 - \text{pos}_1 = 1$) and **proximity** ($|\text{pos}_1 - \text{pos}_2| \le k$) queries.
- **Trade-off:** Positional indexes enable exact phrase/proximity matching at the cost of **2×–4× higher storage space** and slightly slower list merges.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why should a search engine evaluate `rare_term AND common_term` starting with `rare_term` rather than `common_term`?**
- **Answer:** Because `rare_term` has a much smaller document frequency ($\text{df}$), so its postings list is short. Processing the smallest postings lists first keeps the intermediate intersection result small, reducing both memory usage and pointer comparisons in subsequent intersections (and enabling effective skip-pointer jumps into the larger list).

**Q2. Why does a standard (non-positional) inverted index fail on exact phrase queries like `"computer science"`, and what extra data does a positional index store to solve it?**
- **Answer:** A standard inverted index only records *which documents* contain each term (`docID`), so it cannot tell whether `"computer"` and `"science"` appear adjacent to each other or paragraphs apart in reverse order. A **positional index** stores the sorted token offsets `[pos_1, pos_2, ...]` for every term inside each document, allowing the engine to verify $\text{pos}(\text{science}) - \text{pos}(\text{computer}) = 1$.

**Q3. What is the purpose of skip pointers in a postings list, and why don't we put a skip pointer on *every* node?**
- **Answer:** **Skip pointers** let the intersection algorithm jump over blocks of non-matching `docID`s when merging a short list with a long list, avoiding linear traversal of skipped nodes. We do not place them on every node because each skip pointer consumes extra memory/disk space and adds pointer-comparison overhead; placing them roughly every $\sqrt{L}$ nodes balances jump size against comparison overhead.

---

### Practical / Problem-Solving Question & Solution

**Q4. Given these two positional postings lists:**
- `machine`: `[(D1, [2, 10]), (D3, [5]), (D5, [1, 8]), (D8, [4])]`
- `learning`: `[(D1, [3, 15]), (D2, [7]), (D5, [12]), (D8, [3, 5])]`

Find the matching documents for:
- **(a)** `machine AND learning`
- **(b)** Exact phrase `"machine learning"` (with positions)
- **(c)** Proximity query `machine /3 learning` ($|\text{pos}_1 - \text{pos}_2| \le 3$)

**Step-by-Step Solution:**
- **(a) `machine AND learning`:**
  - `docID`s for `machine`: `[D1, D3, D5, D8]`
  - `docID`s for `learning`: `[D1, D2, D5, D8]`
  - Intersection: **`D1, D5, D8`** (`D3` lacks `learning`; `D2` lacks `machine`).
- **(b) Exact phrase `"machine learning"`** *(require $\text{pos}_{\text{learning}} - \text{pos}_{\text{machine}} = 1$)*:
  - **D1:** `machine` `[2, 10]`, `learning` `[3, 15]` → $3 - 2 = 1$ ✅ Match at **positions `(2, 3)`**.
  - **D5:** `machine` `[1, 8]`, `learning` `[12]` → $12 - 1 = 11 \ne 1$, $12 - 8 = 4 \ne 1$ ❌.
  - **D8:** `machine` `[4]`, `learning` `[3, 5]` → $3 - 4 = -1$ (wrong order), $5 - 4 = 1$ ✅ Match at **positions `(4, 5)`**.
  - **Result:** **`D1` (pos 2–3), `D8` (pos 4–5)**.
- **(c) Proximity `machine /3 learning`** *(require $|\text{pos}_{\text{machine}} - \text{pos}_{\text{learning}}| \le 3$)*:
  - **D1:** $|2 - 3| = 1 \le 3$ ✅
  - **D5:** $|1 - 12| = 11 > 3$, $|8 - 12| = 4 > 3$ ❌ *(difference is 4, so outside distance 3)*
  - **D8:** $|4 - 3| = 1 \le 3$ and $|4 - 5| = 1 \le 3$ ✅
  - **Result:** **`D1, D8`**.

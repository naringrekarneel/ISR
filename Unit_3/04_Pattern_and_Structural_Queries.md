# Unit III • Topic 4: Pattern & Structural Queries

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Normal inverted indexes are picky: they only match whole words (`"network"`). What if you want:
- **Pattern / Wildcard Queries:** `"comp*ter"` (forgotten middle letters) or `"*logy"` (all words ending in `logy`)?
- **Structural Queries:** *"Find `"neural"` ONLY inside the `<title>` tag—not in the footer or `<bibliography>`!"*
To answer these fast without scanning the whole dictionary, IR uses **Permuterm Rotations**, **$k$-Gram Indexes**, and **Fielded / XML Indexes**!

### Deeper Technical Level
**Pattern Queries** match sub-lexical character patterns (prefixes, suffixes, infixes, wildcards, regular expressions) over the vocabulary using **B-Trees/Tries**, **Permuterm Indexes**, or **$k$-Gram Character Indexes**.
**Structural Queries** leverage document markup (**HTML fields**, **XML DOM hierarchies**, **XPath**) via **Fielded Indexes** or **XML Region-Algebra / Dewey Labeling** to constrain matches to specific structural elements.

---

## 2. Real-World Intuition & Exam Context

- **Why a Sorted Dictionary Alone Isn't Enough:**
  - **Prefix query `algo*`:** Easy! Binary search or B-tree range scan finds `algorithm, algorithmic, ...` in $O(\log V)$.
  - **Trailing/Suffix query `*logy` or Infix `m*n`:** Fails in a forward dictionary because words are sorted by their *first* letters!
- **Structural Search in Practice:** Searching `author:Manning AND title:retrieval` or searching XML legal/medical databases (`//article/abstract[contains(., "CRISPR")]`) prevents irrelevant body/citation noise!

---

## 3. Data Structures & Algorithms (Exam Favorites!)

### A. Permuterm Index (Cyclic Rotation Trick)
Appends end-of-word sentinel `` `$` `` to every dictionary term and indexes **all cyclic rotations** pointing back to the original term!
- Example term `"hello"` $\to$ `"hello$"` produces **6 rotations** in the Permuterm B-tree:
  `hello$`, `ello$h`, `llo$he`, `lo$hel`, `o$hell`, `$hello`.
- **Wildcard Evaluation Rule:** Append `` `$` `` to the query pattern, then **cyclically rotate until `*` sits at the rightmost end**!
  - Suffix `*tion` $\to$ `*tion$` $\to$ rotate to **`tion$*`** (single prefix lookup!).
  - Middle wildcard `m*n` $\to$ `m*n$` $\to$ rotate to **`n$m*`** (single prefix lookup!).
  - Multiple wildcards `a*b*c` $\to$ `a*b*c$` $\to$ rotate to `c$a*b*`, look up prefix **`c$a*`**, then filter matches containing `b`!
- **Trade-off:** Fast single-prefix lookup, **but expands dictionary space by ~5×–8×** (average word length)!

### B. $k$-Gram Character Index (Space-Efficient Alternative!)
Indexes overlapping substrings of $k$ characters (using `` `$` `` as start/end boundary markers) mapped to lists of matching vocabulary words!
- Example 3-grams (`k = 3`) for `"castle"`: `$ca`, `cas`, `ast`, `stl`, `tle`, `le$`.
- **Wildcard Query Execution (`re*al`):**
  1. Extract intact $k$-grams from the query: **`$re`**, **`al$`**.
  2. Intersect their vocabulary lists in the $k$-gram index $\to$ candidate terms (e.g., `real`, `rental`, `retrieval`, `areal`?).
  3. **Post-Filtering Step (Mandatory!):** Test surviving candidates against the exact regex `^re.*al$` (eliminates false matches like `rebal`? No, keeps `real`, `rental`, `retrieval`; eliminates words where `$re` and `al$` overlapped badly on shorter wildcards!).
- **Trade-off:** Much smaller than Permuterm (~2×–3× vocab size), requires post-filter verification.

### C. Structural & XML Queries
1. **Fielded Indexes (Parametric / Zone Indexes):**
   Index terms prefixed by zone/field (`title.search`, `author.manning`) or store field bitmasks inside postings (`docID, field_mask`), enabling `title:retrieval AND year:2025`.
2. **XML / Tree-Structured Retrieval (XPath & Region Algebra):**
   Documents are trees of nested elements (`<book><chapter><section>...`).
   - **Interval / Region Encoding `(start_pos, end_pos, depth)`:** A node $A$ is an **ancestor** of node $B$ iff:
     $$A.\text{start} < B.\text{start} \quad \text{AND} \quad B.\text{end} < A.\text{end}$$
   - **Dewey / Path Indexing:** Encodes tree path directly in node IDs (`1.3.2`) for fast ancestor-descendant checks!

---

## 4. Step-by-Step Worked Examples

### Example 1: Permuterm Index Rotations & Lookup
Suppose dictionary contains `"moon"` and `"monsoon"`.
- `"moon$"` rotations: `moon$`, `oon$m`, `on$mo`, `n$moo`, `$moon`
- `"monsoon$"` rotations: `monsoon$`, `onsoon$m`, `nsoon$mo`, `soon$mon`, `oon$mons`, `on$monso`, `n$monsoo`, `$monsoon`

**Query: `mo*n`**
1. Append `` `$` ``: `mo*n$`
2. Rotate `*` to the end: **`n$mo*`**
3. B-tree prefix scan on `n$mo*` matches:
   - `n$moon` $\to$ `"moon"` ✅
   - `n$monsoon` $\to$ `"monsoon"` ✅
Both retrieved in **one single prefix search**!

### Example 2: 3-Gram Index + Post-Filtering
Query: **`comp*er`**
1. Boundary-padded pattern: `$comp*er$`
2. Extract valid 3-grams without `*`: **`$co`**, **`com`**, **`omp`**, **`er$`**
3. Intersect vocab postings for `($co AND com AND omp AND er$)`.
4. Suppose candidate `"computer"` and `"composter"` and false candidate `"comper"` (if `comp` + `er` overlapped in `"comper"`, length ok) survive—say for `"re*er"` (`$re`, `er$`), `"reservoir"`? No (`er$`), `"reader"` ✅, `"rer"`? (fails overlap check!). Post-filtering with regex `^comp.*er$` confirms exact match!

---

## 5. Quick Revision Bullets
- **Forward B-tree/Trie** solves `prefix*` directly, but fails on `*suffix` and `in*fix` wildcards.
- **Permuterm Index** stores all cyclic rotations of `term$`—solves any single-wildcard query via **1 prefix lookup**, at ~5×–8× dictionary memory cost.
- **$k$-Gram Index** stores character $k$-grams pointing to vocab terms—much more compact than Permuterm, requires **regex post-filtering** to eliminate false candidates.
- **Structural Queries** use **Fielded Indexes** (`title:ir`) or **XML Interval Encoding** ($A.\text{start} < B.\text{start}$ and $B.\text{end} < A.\text{end}$) to check containment cleanly.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Compare Permuterm Index vs. $k$-Gram Index on memory overhead and need for post-filtering.**
- **Answer:** A **Permuterm Index** blows up dictionary size by storing every cyclic rotation of every word (~5×–8× space), **but** answers any single-wildcard query with **zero post-filtering**. A **$k$-Gram Index** uses far less space, **but** intersection of $k$-grams can return false candidates whose $k$-grams appear out of order/overlapping, requiring a **regex post-filtering pass**.

**Q2. Why do we append the sentinel symbol `` `$` `` in Permuterm and $k$-gram indexes?**
- **Answer:** `` `$` `` marks exact word start/end boundaries. Without `` `$` ``, rotating `"hello"` wouldn't distinguish suffix `*lo` from middle substring `*lo*`, and a 3-gram query `er` wouldn't distinguish words *ending* in `er` (`er$`) from words containing `er` in the middle (`certain`).

**Q3. How does `(start_pos, end_pos)` Region Encoding check whether XML tag `<abstract>` contains the word `"bm25"` in $O(1)$ time?**
- **Answer:** Every XML tag records its opening and closing token offsets `(start, end)`, and every term records its token offset `pos`. `"bm25"` lies inside `<abstract>` iff `abstract.start < bm25.pos < abstract.end`—checked via simple integer comparisons without parsing the XML DOM tree!

---

### Practical / Problem-Solving Question & Solution

**Q4. Given the wildcard query `re*al`:**
- **(a)** Write the exact **Permuterm Index** prefix lookup string.
- **(b)** List all **3-grams** (`$`-padded) used to query a **3-gram index**.
- **(c)** Which of `["real", "rental", "reveal", "recall", "referral"]` survive 3-gram intersection, and which survive regex post-filtering?

**Step-by-Step Solution:**
- **(a) Permuterm Lookup:** Append `` `$` `` $\to$ `re*al$`, rotate `*` to end $\to$ **`al$re*`**.
- **(b) 3-Grams from `$re*al$`:** **`$re`**, **`al$`** (only two complete length-3 slices without `*`).
- **(c) Candidate Filtering:**
  - Words containing both `$re` (starts with `re`) and `al$` (ends with `al`):
    - `real` ✅, `rental` ✅, `reveal` ✅, `recall` ❌ (ends in `ll$`), `referral` ✅!
  - Regex `^re.*al$` post-filter confirms all 4 (`real, rental, reveal, referral`) match! *(Note: for a shorter query `re*l` extracting `$re` and `l$`—if 2-grams were used—words like `"rel"` could overlap on `e` unless checked by post-filtering!)*

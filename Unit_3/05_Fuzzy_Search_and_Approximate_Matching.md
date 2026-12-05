# Unit III • Topic 5: Fuzzy Search & Approximate Matching

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Humans make typos (`"machien lerning"`), spell names differently (`"Katherine"` vs. `"Catherine"`, `"Smith"` vs. `"Smythe"`), and type fast on tiny phone keyboards!
If a search engine demands exact letter matches, typos return **zero results**.
**Fuzzy Search & Approximate Matching** gives the engine two superpowers:
1. **Counting character typos** (**Edit Distance**): `"machien"` is only 2 tiny swaps away from `"machine"`!
2. **Matching how words *sound*** (**Soundex**): `"Smith"` and `"Smythe"` sound identical, so they get the exact same phonetic code (`S530`)!

### Deeper Technical Level
**Fuzzy Search** retrieves terms or records matching a query within a bounded dissimilarity threshold ($d(q, w) \le k$) despite spelling errors, OCR noise, or phonetic variations. Key techniques include **String Edit Metrics (Levenshtein / Damerau–Levenshtein)**, **Phonetic Hashing (Soundex / Metaphone)**, **Fast Candidate Pruning ($k$-gram Jaccard, BK-Trees, SymSpell)**, and **Probabilistic Spelling Correction (Noisy Channel)**.

---

## 2. Real-World Intuition & Exam Context

- **Why You Can't Run Edit Distance Against All 1,000,000 Dictionary Words:**
  Computing a Dynamic Programming matrix takes $O(|q| \cdot |w|)$ per word—running it across 1,000,000 dictionary words per keystroke is too slow!
  **Two-Stage Solution:**
  1. **Fast Pruning:** Use a **$k$-Gram Overlap Index**, **BK-Tree** (metric tree using triangle inequality), or **SymSpell** (pre-computed delete variants) to narrow 1M words down to ~50 close candidates.
  2. **Exact Scoring:** Run **Levenshtein DP** + **Noisy Channel probability** on only those ~50 candidates!

---

## 3. Algorithms & Formulas (Exam Core!)

### A. Edit Distance (Levenshtein Distance)
Minimum number of single-character **Insertions**, **Deletions**, or **Substitutions** needed to transform string $s_1$ (length $m$) into $s_2$ (length $n$).
**Dynamic Programming Recurrence:**
- Base cases: $D(i, 0) = i$, $D(0, j) = j$.
- Transition ($1 \le i \le m$, $1 \le j \le n$):
  $$D(i, j) = \min \begin{cases} D(i-1, j) + 1 & \text{(Delete)} \\ D(i, j-1) + 1 & \text{(Insert)} \\ D(i-1, j-1) + \mathbb{I}[s_1[i] \ne s_2[j]] & \text{(Match=0 / Sub=1)} \end{cases}$$
- **Damerau–Levenshtein Extension:** Adds a 4th operation—**adjacent character transposition** (`"eh"` $\leftrightarrow$ `"he"`) at cost `1` (catches ~80% of real human typing errors!).
- **Hamming Distance:** Counts substitutions only—defined **only** for equal-length strings.

### B. Soundex (Phonetic Indexing Algorithm)
Maps English names/words that *sound* alike to a fixed **4-character code** (`Letter + 3 digits`, e.g., `R163`):
1. **Keep the first letter** (uppercase).
2. Map remaining letters to digits (and drop vowels/weak letters `A, E, I, O, U, H, W, Y` after collapsing adjacent identical digit codes):
   - **`1`**: `B, F, P, V`
   - **`2`**: `C, G, J, K, Q, S, X, Z`
   - **`3`**: `D, T`
   - **`4`**: `L`
   - **`5`**: `M, N`
   - **`6`**: `R`
3. Truncate to **4 characters** or pad trailing zeros (`0`) if shorter!
*(Note: **Metaphone / Double Metaphone** improve on Soundex by handling non-English spelling rules like `ph → f` or `kn → n`.)*

### C. Fast Fuzzy Indexing Structures
- **BK-Tree (Burkhard–Keller Tree):** Uses the **triangle inequality** of Levenshtein distance ($|d(A, C) - d(B, C)| \le d(A, B)$) to prune whole branches of vocabulary far from the query!
- **SymSpell:** Stores all 1-edit and 2-edit *deletions* of dictionary words—instead of generating inserts+subs+deletes for the query, only generate deletions of the query and look up directly in $O(1)$ hash time!

---

## 4. Step-by-Step Worked Examples

### Example 1: Levenshtein Edit Distance DP Table (`"fast"` $\to$ `"cats"`)
Compute $D(\text{"fast"}, \text{"cats"})$ ($m = 4, n = 4$):

| | `""` | `c` | `a` | `t` | `s` |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **`""`** | `0` | `1` | `2` | `3` | `4` |
| **`f`** | `1` | `1` | `2` | `3` | `4` |
| **`a`** | `2` | `2` | **`1`** | `2` | `3` |
| **`s`** | `3` | `3` | `2` | `2` | **`2`** |
| **`t`** | `4` | `4` | `3` | **`2`** | **`3`** |

- **Key cell checks:**
  - `(a, a)` matches: `diag + 0 = 1`.
  - `(s, s)` matches: `diag + 0 = 2`.
  - `(t, s)` differs: $\min(\text{del } 2+1,\; \text{ins } 2+1,\; \text{sub } 2+1) = \mathbf{3}$.
- **Levenshtein Distance = `3`** (`fast` $\to$ `cast` [sub] $\to$ `cat` [del] $\to$ `cats` [ins]).
- *(Note: **Damerau–Levenshtein** scores only **2**: sub `f→c` + transpose `st→ts`!)*

### Example 2: Soundex Code (`"Robert"` vs. `"Rupert"`)
- **`"Robert"`:** Keep `R`. Remaining: `o(-), b(1), e(-), r(6), t(3)` $\to$ **`R163`**.
- **`"Rupert"`:** Keep `R`. Remaining: `u(-), p(1), e(-), r(6), t(3)` $\to$ **`R163`**.
Both hash to **`R163`**—indexing by Soundex lets `"Robert"` find `"Rupert"` automatically!

---

## 5. Quick Revision Bullets
- **Levenshtein Edit Distance** computes minimum Insert/Delete/Substitute cost in $O(mn)$ DP; **Damerau–Levenshtein** adds adjacent **transpositions** (cost 1).
- **Soundex** converts names into a 4-char `Letter + 3 digits` phonetic code (`Robert`, `Rupert` $\to$ `R163`).
- **$k$-Gram Overlap + Jaccard**, **BK-Trees**, and **SymSpell** prune the vocabulary first so expensive DP only runs on top candidates.
- **Noisy Channel** breaks ties among equal-edit-distance candidates using word frequency priors $P(w)$ and error likelihood $P(x \mid w)$.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why is Damerau–Levenshtein preferred over standard Levenshtein for human keyboard spell-checking?**
- **Answer:** A huge share of human typing errors are adjacent letter swaps (`"teh"` $\to$ `"the"`, `"recieve"` $\to$ `"receive"`). Standard Levenshtein penalizes a transposition as **2 operations** (1 delete + 1 insert), whereas **Damerau–Levenshtein** counts it as **1 single transposition**, ranking the intended correction much higher.

**Q2. What limitation of Edit Distance does Soundex solve, and what type of queries is Soundex best suited for?**
- **Answer:** Edit Distance fails when two spellings sound identical yet differ in 3+ characters (e.g., `"Catherine"` vs. `"Kathryn"`, `"Smith"` vs. `"Smythe"`). **Soundex** maps words by phonetic pronunciation, making it ideal for **proper-name, person, and census record searches** (though poorly suited for general semantic search!).

**Q3. How does a BK-Tree avoid scanning the entire vocabulary during fuzzy matching with threshold $k$?**
- **Answer:** Because Levenshtein distance satisfies the **triangle inequality**, if a tree node $u$ has edit distance $d = \text{dist}(q, u)$ from query $q$, any match within distance $k$ of $q$ can **only** live in child subtrees labeled in range **$[d - k,\; d + k]$**—pruning all other branches immediately!

---

### Practical / Problem-Solving Question & Solution

**Q4. (a) Build the Levenshtein Edit Distance DP table between `"book"` and `"back"`. (b) Compute the Soundex codes for `"Smith"` and `"Smythe"`.**

**Step-by-Step Solution:**
- **(a) Levenshtein DP Table (`"book"` $\to$ `"back"`):**

| | `""` | `b` | `a` | `c` | `k` |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **`""`** | `0` | `1` | `2` | `3` | `4` |
| **`b`** | `1` | **`0`** | `1` | `2` | `3` |
| **`o`** | `2` | `1` | **`1`** | `2` | `3` |
| **`o`** | `3` | `2` | `2` | **`2`** | `3` |
| **`k`** | `4` | `3` | `3` | `3` | **`2`** |

  *(Verify: `b`==`b` (`0`), `o→a` (`1`), `o→c` (`2`), `k`==`k` (`2`).)*
  **Levenshtein Distance = `2`**.

- **(b) Soundex Codes:**
  - **`"Smith"`:** Keep `S`. Remaining: `m(5), i(-), t(3), h(-)` $\to$ digits `53` $\to$ pad with `0` $\to$ **`S530`**.
  - **`"Smythe"`:** Keep `S`. Remaining: `m(5), y(-), t(3), h(-), e(-)` $\to$ digits `53` $\to$ pad with `0` $\to$ **`S530`**.
  - **Both produce `S530`!**

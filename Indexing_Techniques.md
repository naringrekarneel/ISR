# Information Storage & Retrieval (ISR) • Indexing Techniques

## Previous topic recall – Text Preprocessing & Document Representation
- **Tokenization, stop-word removal, and stemming/lemmatization** convert raw unstructured text into normalized **index terms** (vocabulary tokens).
- **Document representation** captures which terms occur in each document (and how often), creating the raw term–document data that an index must organize for fast lookup.

---

## 1. 🎯 Hook
Imagine looking for every page mentioning *"neural networks"* inside a 1,000-page textbook. Reading every page from start to finish takes hours (**sequential scan**), whereas flipping to the **back-of-the-book index** tells you the exact page numbers in two seconds. Indexing techniques in Information Retrieval build that smart lookup map—or compact fingerprint—for millions of documents.

---

## 2. 📘 Explanation

### A. Definition
**Indexing techniques** are data structures and text-organization methods that map terms, bit patterns, or substrings to their locations across a document collection. They exist to decouple query response time from total collection size by avoiding full-text scans at query time.

**Core purposes:**
- **Speed up retrieval:** Reduce search latency from linear collection scans to sub-linear or constant-time lookups.
- **Support rich queries:** Enable Boolean (`AND`/`OR`/`NOT`), phrase, proximity, prefix, and wildcard queries.
- **Store ranking statistics:** Hold term frequencies (`tf`) and document frequencies (`df`) needed for scoring models such as TF-IDF and BM25.

### B. Why are Indexing Techniques Required?
Without an index, a search system must rely on **online sequential (linear) text scanning**, running string-matching algorithms (e.g., Knuth–Morris–Pratt or Boyer–Moore) over every document for every query.

- **Limitation of sequential scanning:** Query time scales as $O(N)$ with the total text size $N$, creating severe disk I/O and CPU bottlenecks for large collections and concurrent users.
- **Concrete example:** Searching `"inverted index"` across 1,000,000 documents (5 GB of text) via sequential scan forces the system to read all 5 GB from disk on every single query. With an **inverted index**, the engine looks up only two dictionary entries and intersects their compact posting lists in milliseconds.

### C. Architecture / Key Components
ISR systems use four primary indexing structures depending on query type, memory budget, and update frequency:

- **1. Inverted Files (Inverted Index):** Maps each unique term to the documents containing it (the industry standard for search engines).
  - **Dictionary (Vocabulary / Lexicon):** Stores distinct sorted terms, document frequency ($df_t$), and a pointer to the postings list (kept in memory via sorted arrays, B-trees, or tries).
  - **Postings Lists (Inverted Lists):** Stores occurrences for each term—typically `docID`, term frequency ($tf_{t,d}$), and optionally word offsets (**positional index**) for phrase/proximity queries, or **block addresses** (mapping to fixed text blocks to shrink index size).
  - *Example:* `"search"` → `[(Doc1, tf=2, pos=[3, 14]), (Doc4, tf=1, pos=[8])]`.

- **2. Signature Files (Superimposed Coding):** Uses fixed-length bitstrings as fast probabilistic document filters.
  - **Word Signature:** A hash function maps each content word to an $F$-bit vector with $m$ bits set to `1`.
  - **Document / Block Signature:** All word signatures in a document (or text block) are combined using bitwise `OR` (**superimposed coding**).
  - **Partitioning variants:** **Horizontal partitioning** groups signatures into blocks; **vertical (bit-sliced) partitioning** stores bit position $i$ across all signatures together so queries read only relevant bit slices.
  - *Example:* Query signature `1010` matches candidate signature `1110` via `(Q & D) == Q`; candidates are then verified against raw text to eliminate **false drops** (false positives from hash collisions).

- **3. Suffix Trees, PAT Trees, and Suffix Arrays:** Character/substring-level structures indexing every suffix of the text.
  - **Suffix Tree:** A compressed trie containing all suffixes of text $T$ (terminated by sentinel `` `$` ``), where edges hold substrings and leaves hold start positions. Ideal for wildcard and substring queries.
  - **PAT Tree (Patricia Tree):** A compact binary digital tree built over **sistrings** (semi-infinite strings) of the text, storing only the bit position where branches diverge.
  - **Suffix Array:** A lexicographically sorted array of all suffix starting indices of $T$, replacing bulky tree pointers with simple integer offsets.

- **4. Scatter Storage / Hash Addressing:** Maps index terms directly to storage buckets using a hash function $h(\text{term})$.
  - **Collision handling:** Resolves hash collisions via chaining or open addressing.
  - *Example:* Great for $O(1)$ exact keyword lookup, but cannot answer prefix (`comp*`) or range queries because hashing destroys alphabetical order.

### D. Mathematical / Technical Details

1. **Vocabulary Growth (Heaps' Law):** Estimates the number of unique terms $V$ (dictionary size) in a collection of $N$ total tokens:
   $$V = K \cdot N^{\beta}$$
   where $K$ is a collection constant (typically $10 \le K \le 100$) and $\beta \in (0, 1)$ (typically $0.4 \le \beta \le 0.6$).

2. **Term Frequency Skew (Zipf's Law):** Frequency $f_r$ of the $r$-th most common term is inversely proportional to its rank:
   $$f_r = \frac{c}{r^{\alpha}} \quad (\text{with } \alpha \approx 1 \implies r \cdot f_r \approx c)$$
   This heavy skew explains why a small set of stop words dominates raw postings and why gap/delta compression greatly reduces index size.

3. **Term Weighting in Weighted Indexes (TF-IDF):** Assigns an importance weight $w_{t,d}$ to term $t$ in document $d$:
   $$w_{t,d} = \text{tf}_{t,d} \times \log_{10}\!\left(\frac{N_d}{\text{df}_t}\right)$$
   where $\text{tf}_{t,d}$ is term frequency in $d$, $N_d$ is total documents, and $\text{df}_t$ is the number of documents containing $t$.

4. **Signature File False Drop Probability:** For a block of $D$ distinct words, signature width $F$ bits, and $m$ bits set per word, the probability $p_1$ that a given signature bit is `1` and the resulting **false drop probability** $P_{\text{fd}}$ are:
   $$p_1 = 1 - \left(1 - \frac{1}{F}\right)^{mD} \approx 1 - e^{-mD/F}$$
   $$P_{\text{fd}} = p_1^{m} \approx \left(1 - e^{-mD/F}\right)^{m}$$
   False drops are minimized when half the signature bits are `1` ($p_1 = 0.5$):
   $$m_{\text{opt}} = \frac{F \ln 2}{D}, \qquad P_{\text{fd, min}} = \left(\frac{1}{2}\right)^{m_{\text{opt}}}$$

5. **Asymptotic Search & Build Bounds:**
   - **Inverted Index:** Dictionary lookup in $O(\log V)$ (binary search/B-tree) or $O(1)$ (hash); merging two posting lists of lengths $L_1, L_2$ takes $O(L_1 + L_2)$.
   - **Suffix Tree:** Build time $O(n)$ (e.g., Ukkonen's algorithm); pattern search of length $p$ takes $O(p)$ regardless of corpus size $n$.
   - **Suffix Array:** Pattern search of length $p$ takes $O(p \log n)$ via binary search (or $O(p + \log n)$ with an LCP array).
   - **Signature File:** Filtering $N_d$ signatures takes $O(N_d)$ fast bitwise checks plus verification of matched candidates.

### E. Step-by-Step Working
Consider a tiny two-document collection and the phrase query `"text indexing"`:
- **Doc 1:** `"data mining and text indexing"`
- **Doc 2:** `"text search uses inverted indexing"`

1. **Preprocess text:** Tokenize, lowercase, and remove stop word `"and"`:
   - Doc 1 tokens (with positions): `(data, 1), (mining, 2), (text, 3), (indexing, 4)`
   - Doc 2 tokens (with positions): `(text, 1), (search, 2), (uses, 3), (inverted, 4), (indexing, 5)`
2. **Build Inverted Index (Sort & Merge):** Emit `(term, docID, pos)` pairs, sort alphabetically by `term`, and merge into:
   - `data` → `[(Doc1, [1])]`
   - `indexing` → `[(Doc1, [4]), (Doc2, [5])]`
   - `inverted` → `[(Doc2, [4])]`
   - `mining` → `[(Doc1, [2])]`
   - `search` → `[(Doc2, [2])]`
   - `text` → `[(Doc1, [3]), (Doc2, [1])]`
   - `uses` → `[(Doc2, [3])]`
3. **Evaluate Query via Inverted Index:**
   - Look up `text` (`[Doc1, Doc2]`) and `indexing` (`[Doc1, Doc2]`); intersect `docID` lists → candidates `{Doc1, Doc2}`.
   - Check positional adjacency ($\text{pos}_{\text{indexing}} = \text{pos}_{\text{text}} + 1$): in Doc 1, $4 = 3 + 1$ (match); in Doc 2, $5 \ne 1 + 1$ (rejected). Return **Doc 1**.
4. **Contrast with Signature File (if used instead):**
   - Suppose 4-bit hashes give `text = 0101` and `indexing = 1001`.
   - Doc 1 signature ORs all its word hashes (containing `0101 | 1001 = 1101`); query signature is `1101`.
   - Bitwise check `(Query & DocSig) == Query` passes both Doc 1 and Doc 2 (since both contain both words), so a **sequential verification scan** of Doc 1 and Doc 2 runs next to confirm only Doc 1 has them adjacent.
5. **Contrast with Suffix Array / Tree (for wildcard `"index*"`):**
   - Suffixes of the text are sorted lexicographically, so binary search jumps directly to all suffixes starting with `"index"` without requiring a predefined word vocabulary.

### F. Advantages
1. **Drastic query speedup:** Eliminates full-corpus scans, delivering millisecond latency on gigabytes or terabytes of text.
2. **Supports complex query semantics:** Positional inverted indexes handle phrase and proximity queries; suffix structures handle arbitrary substrings and wildcards.
3. **High compression potential:** Gap-encoded posting lists (e.g., Variable-Byte or Elias Gamma codes) and suffix arrays keep storage compact.
4. **Direct relevance scoring:** Storing `tf` and `df` inside the index enables instant ranking (TF-IDF / BM25) without re-reading documents.
5. **Low-memory filtering option:** Signature files offer predictable, fixed-width space overhead (~10–20% of text) well suited to sequential media or streaming filters.

### G. Limitations
1. **Storage overhead:** Full positional inverted indexes can consume 20–50% (or more) of raw text size; suffix trees can consume 5–20× the raw text size due to pointer overhead.
2. **Dynamic update cost:** Inserting, modifying, or deleting documents requires rebuilding or merging posting lists and updating sorted suffix arrays.
3. **False drops in signature files:** Bit collisions force an expensive secondary text scan on false-positive candidates, degrading performance on very large texts.
4. **Vocabulary mismatch in word indexes:** Standard inverted indexes struggle with arbitrary mid-word substrings, typos, or unsegmented text unless paired with n-grams or suffix structures.
5. **Loss of order in hash addressing:** Scatter storage cannot answer prefix, wildcard, or range queries directly.

---

## 3. 🖼️ Diagram / Table

### A. Architecture / Flow Diagram
```text
                    +-------------------------------+
                    |    Raw Document Collection    |
                    +---------------+---------------+
                                    |
                                    v
                    +-------------------------------+
                    |      Text Preprocessing       |
                    |  (Tokenize, Stopwords, Stem)  |
                    +---------------+---------------+
                                    |
          +-------------------------+-------------------------+
          |                         |                         |
          v                         v                         v
+-------------------+   +-----------------------+   +--------------------+
|   Inverted File   |   |    Signature File     |   | Suffix Tree/Array  |
| Term -> Postings  |   | Word Hash -> Bitmask  |   | All Text Suffixes  |
| (Dict + DocIDs)   |   | (Bitwise OR / Block)  |   | (Trie / SortedIdx) |
+---------+---------+   +-----------+-----------+   +---------+----------+
          |                         |                         |
          v                         v                         v
   Fast Keyword &            Bitwise Screening          Exact Substring,
   Phrase Search             (+ Text Verification       Prefix & Wildcard
                              for False Drops)               Search
```

**Interpretation:**
- Raw text is first normalized by preprocessing into clean index terms (or passed as raw character streams for suffix structures).
- The IR system builds one primary index: **Inverted Files** for general keyword/phrase search, **Signature Files** for compact bitmask filtering, or **Suffix Trees/Arrays** for substring/wildcard queries.
- At query time, inverted and suffix lookups directly locate matching positions, whereas signature files filter candidates first and verify raw text afterward.

### B. Comparison Table (Indexing Techniques vs Sequential Scanning)
| Dimension | Sequential Scan (Baseline) | Inverted File | Signature File | Suffix Tree / Suffix Array |
| :--- | :--- | :--- | :--- | :--- |
| **Core Mechanism** | Online linear string matching on raw text | Maps vocabulary terms to posting lists | Superimposed bitwise `OR` hashes per block | Indexes all text suffixes via trie or sorted array |
| **Search Complexity** | $O(N)$ across entire text size $N$ | $O(\log V)$ lookup + $O(L_1 + L_2)$ merge | $O(N_d)$ bitwise checks + verification | $O(p)$ for tree; $O(p \log n)$ for array |
| **Space Overhead** | Zero extra index space | Moderate (10–30%+; higher with positions) | Low (10–20% of text size) | High for tree (5–20×); moderate for array (~4n bytes) |
| **Substring / Wildcard** | Supported (slow linear scan) | Weak (needs n-grams or lexicon scan) | Weak (word-hash dependent) | Excellent (native substring & prefix support) |
| **False Positives** | None | None | Yes (**false drops** possible) | None |
| **Dynamic Update Cost** | Trivial (append raw text) | Moderate–High (merge/update postings) | Low (append new block signatures) | High (recomputing tree/sorted suffixes) |
| **Best Use Case** | Small, volatile, or unindexed streams | Web search engines, ranked & Boolean IR | Write-once media, fast pre-filtering | Bioinformatics (DNA), code search, phrases |

### C. Components / Summary Table
| Component / Technique | Main Function | Key Detail / Example |
| :--- | :--- | :--- |
| **Dictionary (Vocabulary)** | Stores unique index terms, `df_t`, and posting pointers | Often stored in RAM as a B-tree or sorted array |
| **Postings List** | Lists `docID`s (plus `tf_{t,d}` and positions) for a term | `cloud` → `[(Doc2, 3), (Doc9, 1)]` |
| **Block Addressing** | Points to fixed-size text blocks instead of exact words | Shrinks inverted index size at the cost of local scanning |
| **Superimposed Signature** | Combines word bitmasks via bitwise `OR` | Fixed $F$-bit vector per document/block |
| **Bit-Sliced Signature** | Stores bit $i$ across all documents contiguously | Reduces disk reads for sparse multi-term queries |
| **Suffix Tree / PAT Tree** | Compressed trie of all suffixes (or binary sistrings) | Answers substring queries in $O(p)$ time |
| **Suffix Array** | Lexicographically sorted array of suffix offsets | Saves memory vs suffix tree; searched via binary search |
| **Hash Addressing** | Direct key-to-bucket address mapping | $O(1)$ exact term lookup; no range/prefix ordering |

---

## 4. 📝 How to Write This in the Exam

**Expected question forms:**
1. *Explain different indexing techniques used in Information Storage and Retrieval (Inverted File, Signature File, Suffix Trees/Arrays).*
2. *Define an Inverted Index. Explain its structure, construction steps, and query evaluation with a suitable example.*
3. *Compare Inverted Files, Signature Files, and Suffix Arrays on space complexity, search speed, and update overhead.*
4. *What is a Signature File? Explain superimposed coding, false drops, and bit-sliced partitioning.*
5. *Write short notes on: (a) Suffix Trees vs. Suffix Arrays, (b) Block Addressing, (c) Heaps' Law and Zipf's Law.*

**Answer structure for 10 marks:**
| Section | What to write |
| :--- | :--- |
| **Introduction** | Define indexing in ISR and state its goal (fast, scalable document and term lookup). |
| **Need** | Contrast with $O(N)$ sequential scanning; highlight disk I/O and response-time limits on large corpora. |
| **Architecture** | Explain the core techniques: **Inverted File** (Dictionary + Postings), **Signature File** (Superimposed Coding), **Suffix Tree/Array**, and **Hash Addressing**. |
| **Equations/Details** | Write **Heaps' Law**, **Zipf's Law**, signature **false drop probability** $P_{\text{fd}}$, and search time complexities ($O(\log V)$, $O(p)$, $O(p \log n)$). |
| **Working** | Trace a 2-document mini-example showing tokenization, inverted index creation, posting intersection, and signature/suffix handling. |
| **Diagram** | Draw the clean block diagram linking Preprocessing → Inverted / Signature / Suffix structures → Query outputs, plus a compact comparison table. |
| **Advantages** | List 3–4 strengths (sub-linear query speed, ranking stats support, wildcard handling in suffix structures, compact signature filtering). |
| **Limitations** | List 3–4 constraints (index space overhead, costly updates/deletions, signature false drops, suffix tree pointer bloat). |
| **Conclusion** | Conclude that **Inverted Files** dominate general IR/search engines, while **Suffix Arrays** and **Signature Files** serve specialized substring and filtering workloads. |

**Keywords to underline:**
- **Inverted File / Inverted Index**
- **Dictionary (Vocabulary)** and **Postings List**
- **Positional Index** and **Block Addressing**
- **Signature File** and **Superimposed Coding**
- **False Drop (False Positive)** and **Bit-Sliced Partitioning**
- **Suffix Tree**, **Suffix Array**, and **PAT Tree**
- **Scatter Storage / Hash Addressing**
- **Heaps' Law**, **Zipf's Law**, and **TF-IDF**

**Quick 5-mark / 7-mark version:**
- **Include:** 2-line definition + need vs sequential scan, brief bullets on **Inverted File**, **Signature File**, and **Suffix Tree/Array**, one neat block diagram, a 4-row comparison table, and 3 advantages/limitations.
- **Trim:** Full 2-document positional trace (keep just a 2-term inverted index snippet), detailed false-drop derivation, and Heaps'/Zipf's law equations unless specifically asked.

---
Indexing Techniques completed.

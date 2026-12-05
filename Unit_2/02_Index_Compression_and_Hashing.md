# Module 1 • Topic 2: Index Compression & Hashing

## 1. Simple Explanation

### ELI5 (Intuitive Level)
- **Gap Encoding:** Instead of writing down full street house numbers like `10001, 10003, 10007`, you write `10001`, then just `+2, +4`. Smaller numbers take far less paper!
- **Variable-Length Codes:** Why spend a big 4-byte box to write the tiny number `2` when 1 byte (or 3 bits!) is enough?
- **Hashing:** Instead of scanning an alphabetical phonebook from A to Z to find `"zebra"`, a **hash function** turns `"zebra"` directly into locker `#417` so you open it in **one step**.

### Deeper Technical Level
Index compression shrinks both the **Dictionary** (so it fits completely in RAM) and the **Postings Lists** (so fewer bytes travel from SSD/disk to CPU). Counterintuitively, **compression improves query speed too**: modern CPUs decompress integer codes in nanoseconds, whereas uncompressed disk reads are orders of magnitude slower.

Meanwhile, **Hashing (Scatter Storage)** provides $O(1)$ average-time vocabulary lookup for exact terms, trading away alphabetical order for constant-time slot addressing.

---

## 2. Real-World Intuition & Exam Trade-offs

- **Disk I/O vs. CPU Speed:** A search engine reading 10 MB of compressed postings from disk and spending 2 ms decompressing them in CPU cache finishes much faster than reading 40 MB of raw 32-bit integers.
- **Why Common Terms Compress Best:** Under **Zipf's Law**, frequent terms appear in almost every document (`docID`s like `1, 2, 3, 5, 6`), producing tiny **d-gaps** of `1` or `2` that compress down to just a few bits each.
- **Must-Remember Trade-off (Hashing vs. B-Tree Dictionary):**
  - **Hash Table:** $O(1)$ exact term lookup (`"apple"`), **cannot** support prefix/wildcard queries (`"app*"`) or range queries.
  - **B-Tree / Trie / Sorted Array:** $O(\log V)$ lookup, **preserves lexicographical order** so prefix/wildcard queries work naturally.

---

## 3. Key Formulas, Concepts & Algorithms

### A. Collection Growth Laws (Why Compression Matters)
1. **Heaps' Law (Vocabulary Size $V$ from $N$ tokens):**
   $$V = K \cdot N^{\beta}$$
   Typically $10 \le K \le 100$ and $0.4 \le \beta \le 0.6$ for English text (vocabulary keeps growing, though sublinearly).
2. **Zipf's Law (Term Frequency $f_r$ at rank $r$):**
   $$f_r = \frac{c}{r^{\alpha}} \quad (\alpha \approx 1 \implies r \cdot f_r \approx c)$$
   The 2nd most frequent word occurs ~$\frac{1}{2}$ as often as the 1st; the $r$-th word occurs ~$\frac{1}{r}$ as often.

### B. Dictionary Compression Techniques
- **Fixed-Width Array (Uncompressed):** Reserving 20 bytes/term wastes massive RAM on short words.
- **Dictionary-as-a-String:** Concatenate all terms into one byte stream and store term pointers.
- **Blocked Storage ($k$-blocking):** Store only **1 pointer per $k$ terms** (e.g., $k=4$), prefixing each term with its length byte (`4auto8automata...`).
- **Front Coding:** Since sorted terms share prefixes (`automata`, `automate`, `automatic`), encode the shared prefix once (`8automata*4a*3e*3ic`).

### C. Postings List Compression
1. **Gap (d-gap) Encoding:** Replace sorted `docID`s $[d_1, d_2, d_3, \dots]$ with:
   $$g_1 = d_1, \qquad g_i = d_i - d_{i-1} \quad (i \ge 2)$$
   *(The same gap trick compresses sorted word positions inside a document!)*

2. **Variable-Byte (VB) Encoding (Byte-aligned):**
   - Split gap $g$ into 7-bit payloads from right to left.
   - Use the high-order bit (**MSB**) as a **continuation/termination bit**:
     - `0` = more bytes follow
     - `1` = **final byte** of this integer
   - **Rule of thumb:** Any integer $0 \le g < 128$ fits in **1 byte**; $128 \le g < 16{,}384$ takes **2 bytes**.

3. **Elias Gamma ($\gamma$) Encoding (Bit-aligned, prefix-free for $g \ge 1$):**
   Represent $g$ as `(length, offset)`:
   - Let $k = \lfloor \log_2 g \rfloor$.
   - **`length`:** Unary representation of $k$ = **$k$ ones followed by a `0`** (e.g., $k=3 \rightarrow \text{`1110`}$).
   - **`offset`:** Binary representation of $g$ with its leading `1` removed (exact length $k$ bits).
   - **Total bits used:**
     $$L_{\gamma}(g) = 2\lfloor \log_2 g \rfloor + 1$$
   - *(Note: **Elias Delta ($\delta$)** encodes $k+1$ with $\gamma$ instead of unary, giving $\lfloor \log_2 g \rfloor + 2\lfloor \log_2(\lfloor \log_2 g \rfloor + 1) \rfloor + 1$ bits—better for very large gaps.)*

### D. Hashing & Scatter Storage
- **Hash Addressing:** $slot = h(\text{term}) \bmod M$ gives **$O(1)$ average** lookup.
- **Collision Resolution:**
  - **Separate Chaining:** Linked list / bucket of colliding entries per slot.
  - **Open Addressing:** Linear probing, quadratic probing, or double hashing inside the table.
- **Bloom Filters (Probabilistic Membership):** An $m$-bit array with $k$ independent hash functions used to test if a term/document is *possibly present* or *definitely absent* before hitting disk (zero false negatives; tunable false-positive rate).

### E. Comparison Table: VB vs. Elias Gamma vs. Hashing
| Method | Granularity | Decoding Speed | Compression Ratio | Best Use |
| :--- | :--- | :--- | :--- | :--- |
| **Variable-Byte (VB)** | Byte-aligned | **Very Fast** (byte ops) | Good | Production postings (CPU-friendly) |
| **Elias Gamma ($\gamma$)** | Bit-aligned | Slower (bit shifts) | **Higher** for small gaps | Tight disk/memory budgets |
| **Hash Table** | Bucket / slot | **$O(1)$ lookup** | N/A (needs load factor $<0.75$) | Exact dictionary lookup (no wildcards) |

---

## 4. Step-by-Step Worked Example

Suppose term `"neural"` has raw `docID` list: `[12, 17, 841, 850]`.

### Step 1: Convert `docID`s to d-gaps
$$g_1 = 12, \quad g_2 = 17 - 12 = 5, \quad g_3 = 841 - 17 = 824, \quad g_4 = 850 - 841 = 9$$
Gap list: **`[12, 5, 824, 9]`**.

### Step 2: Variable-Byte (VB) Encode `824` and `5`
- **For $g_2 = 5$** ($< 128$): binary is `0000101` (7 bits). Since it is the last (and only) byte, prepend `1` → **`10000101`** (1 byte).
- **For $g_3 = 824$**:
  1. Convert to binary: $824 = 512 + 256 + 32 + 16 + 8 = 1100111000_2$.
  2. Split from right into 7-bit groups:
     - Lower 7 bits: `0111000` ($= 56$)
     - Upper bits (padded to 7): `0000110` ($= 6$; check: $6 \times 128 + 56 = 824$ ✅)
  3. Set MSB `0` on the non-final byte and `1` on the final byte:
     - Byte 1: **`00000110`**
     - Byte 2: **`10111000`**
  *(Uncompressed 32-bit needs 4 bytes; VB needs 2 bytes!)*

### Step 3: Elias Gamma ($\gamma$) Encode `9` and `5`
- **For $g_4 = 9$:**
  1. Binary of $9$ is `1001`, so $k = \lfloor \log_2 9 \rfloor = 3$.
  2. `length` = unary($3$) = **`1110`**.
  3. `offset` = `1001` minus leading `1` = **`001`**.
  4. $\gamma(9)$ = **`1110001`** ($2(3) + 1 = 7$ bits!).
- **For $g_2 = 5$:**
  1. Binary of $5$ is `101`, so $k = \lfloor \log_2 5 \rfloor = 2$.
  2. `length` = unary($2$) = **`110`**; `offset` = **`01`**.
  3. $\gamma(5)$ = **`11001`** ($2(2) + 1 = 5$ bits!).
- **Decode check on `1110001`:** Count `1`s before first `0` → $3$. Read next $3$ bits (`001`), prepend leading `1` → `1001`$_2$ = **$9$** ✅.

---

## 5. Quick Revision Bullets
- **Gap encoding** stores differences ($d_i - d_{i-1}$) instead of raw `docID`s; smaller integers compress drastically better.
- **Dictionary compression** packs terms into a single string with **k-blocking** and **front coding** so the vocabulary stays in RAM.
- **Variable-Byte (VB)** uses 7-bit chunks + 1 continuation/stop MSB per byte—fast decoding because operations stay byte-aligned.
- **Elias Gamma ($\gamma$)** uses $2\lfloor \log_2 g \rfloor + 1$ bits (unary length + binary offset)—near-optimal for tiny gaps, slower due to bit manipulation.
- **Hashing (Scatter Storage)** gives **$O(1)$ average** exact-term lookup, but breaks alphabetical order (no prefix/wildcard/range queries).

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why does compressing a postings list often make query evaluation *faster* rather than slower?**
- **Answer:** Disk/SSD I/O is far slower than CPU operations. Compressing postings shrinks the number of disk blocks that must be read into memory, and modern CPUs can decompress Variable-Byte or SIMD-packed integers much faster than the time saved avoiding extra disk seeks and transfers.

**Q2. Compare Variable-Byte (VB) encoding and Elias Gamma ($\gamma$) encoding in terms of space efficiency and decoding speed.**
- **Answer:** **Elias Gamma** achieves better compression for small gaps (e.g., $g=1$ takes just 1 bit vs. 8 bits in VB), making it more space-efficient overall on dense posting lists. However, **VB encoding** is faster to decode in software because it operates on whole bytes instead of arbitrary bit boundaries and bit-shifting.

**Q3. Why do production search engines rarely rely *solely* on a hash table for the dictionary if they must support wildcard queries like `algo*`?**
- **Answer:** Hashing scatters keys pseudo-randomly across buckets, destroying lexicographical order. A hash table cannot efficiently enumerate all terms starting with `"algo"`. To support prefix and wildcard queries, engines use ordered structures like **B-trees**, **tries**, or **permuterm/k-gram indexes**.

---

### Practical / Problem-Solving Question & Solution

**Q4. A term's sorted `docID` list is `[4, 7, 15, 145]`.**
- **(a)** Compute the d-gap list.
- **(b)** Encode the full gap list using **Variable-Byte (VB)** encoding (`0` = continue, `1` = last byte). How many bytes total vs. uncompressed 32-bit integers?
- **(c)** Encode the gap `8` using **Elias Gamma ($\gamma$)** encoding.

**Step-by-Step Solution:**
- **(a) d-gaps:**
  - $g_1 = 4$
  - $g_2 = 7 - 4 = 3$
  - $g_3 = 15 - 7 = 8$
  - $g_4 = 145 - 15 = 130$
  - **Gap list:** **`[4, 3, 8, 130]`**.
- **(b) Variable-Byte encoding:**
  - `4` ($< 128$): **`10000100`** (1 byte)
  - `3` ($< 128$): **`10000011`** (1 byte)
  - `8` ($< 128$): **`10001000`** (1 byte)
  - `130`: $130 = 128 + 2 = 10000010_2$. Lower 7 bits = `0000010`, upper bits = `0000001` ($1 \times 128 + 2 = 130$).
    - Byte 1: **`00000001`**, Byte 2: **`10000010`** (2 bytes)
  - **Total VB size:** $1 + 1 + 1 + 2 =$ **5 bytes** (vs. $4 \times 4 =$ **16 bytes** uncompressed — a **68.75% space reduction**).
- **(c) Elias Gamma encoding of `8`:**
  - $8 = 1000_2 \implies k = \lfloor \log_2 8 \rfloor = 3$.
  - `length` (unary $3$) = `1110`.
  - `offset` (`1000` without leading `1`) = `000`.
  - **$\gamma(8)$ = `1110000`** (7 bits).

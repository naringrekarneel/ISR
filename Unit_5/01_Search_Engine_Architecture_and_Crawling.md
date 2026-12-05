# Unit V • Topic 1: Search Engine Architecture & Crawling

## 1. Simple Explanation

### ELI5 (Intuitive Level)
How does a search engine build a library of the entire internet when nobody mails it the books?
It sends out robot spiders (**Web Crawlers**) starting from a few famous pages (**Seeds**). Every time a spider visits a page, it:
1. Checks the door sign (`robots.txt`) to see which rooms are off-limits and waits politely between knocks (**Politeness**).
2. Saves a copy of the page and checks if it's an exact clone of another page (**Deduplication**).
3. Collects every link on that page and drops new links into a giant to-do list (**URL Frontier**) before moving on!

### Deeper Technical Level
A web-scale search engine splits into two decoupled subsystems:
1. **Offline Acquisition & Indexing Pipeline:** Distributed Web Crawling $\to$ Parsing & Deduplication $\to$ Link Graph Extraction $\to$ Sharded Inverted Index Construction (often via MapReduce).
2. **Online Query Serving Pipeline:** Query Parser $\to$ Distributed Index Shards (scatter-gather) $\to$ Scoring/Reranking (BM25 + PageRank + LTR/Neural) $\to$ Snippet Generation & Cache.

---

## 2. Real-World Intuition & Must-Know Crawler Challenges

Unlike static library corpora, the Web is **massive, dynamic, decentralized, and adversarial**. A crawler must satisfy four hard requirements:
1. **Politeness (Do Not DDoS Sites):** Never overwhelm a single web server with rapid parallel requests. Enforce per-host rate limits (`Crawl-delay`) and obey **`robots.txt`** (Robots Exclusion Protocol).
2. **Robustness:** Handle infinite URL traps (e.g., dynamically generated calendars `/cal/2026/01/02/...`), broken HTML, and redirect loops.
3. **Freshness vs. Coverage:** Re-crawl fast-changing news sites hourly while discovering new pages via **priority queues** (BFS favors high-PageRank pages early).
4. **Scale & Deduplication:** ~30–40% of web pages are exact or **near-duplicates** (mirrors, boilerplate templates, tracking parameters)—indexing duplicates wastes massive storage and annoys users.

---

## 3. Architecture, Algorithms & Formulas

### A. Web Search Engine Architecture
```text
Seed URLs ─► [URL Frontier (Priority + Host Politeness Queues)]
                  │
                  ▼
             [Fetchers + DNS Cache] ◄── Check robots.txt
                  │
                  ▼
             [Parser + URL Extractor] ──► Normalized New URLs ──► Seen-URL Filter (Bloom) ──► Frontier
                  │
                  ▼
             [Deduplicator (MD5 / Shingling + SimHash)]
                  │
                  ▼
             [Sharded Inverted Index + Link Graph Store]
```

### B. Inside the URL Frontier (Mercator Architecture — Classic Exam Topic!)
To balance **Importance (Priority)** and **Politeness**, the frontier uses **two stages of queues**:
1. **Front Queues ($F_1 \dots F_k$):** Prioritize URLs by estimated importance (PageRank, change rate, freshness).
2. **Back Queues ($B_1 \dots B_m$):** **One queue per host/domain**, paired with a min-heap keyed by **earliest allowed next fetch time** (`t_last + delay`). A fetcher thread only pops from a host whose cooldown timer has expired!

### C. Duplicate & Near-Duplicate Detection
1. **Exact Duplicates:** Cryptographic hash (MD5 / SHA-256) of normalized page content.
2. **Near-Duplicates — $k$-Shingling + Jaccard Similarity:**
   Break text into overlapping sequences of $k$ words (**$k$-shingles**, e.g., $k=5$). Compare documents $A, B$ via Jaccard similarity of their shingle sets $S(A), S(B)$:
   $$J(A, B) = \frac{|S(A) \cap S(B)|}{|S(A) \cup S(B)|}$$
   *(At web scale, comparing all shingle sets is slow, so **MinHash** reduces each set to a small integer sketch, or **SimHash** builds a 64-bit locality-sensitive fingerprint where near-duplicates differ in $\le 3$ Hamming bits!)*

### D. Distributed Indexing Shards (Document vs. Term Partitioning)
| Strategy | How Index Is Split | Pros | Cons |
| :--- | :--- | :--- | :--- |
| **Document-Partitioned** *(Standard)* | Each node holds a subset of docs and its own local inverted index | Query broadcasts to all nodes in parallel (**scatter-gather**); easy node scaling & fault tolerance | Every query hits every shard |
| **Term-Partitioned** | Each node holds full postings for a subset of vocabulary terms | Only shards owning query terms are contacted | Hot-term bottlenecks; expensive multi-node posting intersections |

---

## 4. Step-by-Step Worked Example

### Example 1: Near-Duplicate Detection via 2-Shingles & Jaccard
- **Doc A:** `"fast web search engine"`
- **Doc B:** `"fast web search crawler"`

**Step 1: Generate Word 2-Shingles**
- $S(A) = \{\text{"fast web"},\; \text{"web search"},\; \text{"search engine"}\}$ ($|S(A)| = 3$)
- $S(B) = \{\text{"fast web"},\; \text{"web search"},\; \text{"search crawler"}\}$ ($|S(B)| = 3$)

**Step 2: Compute Intersection & Union**
- $S(A) \cap S(B) = \{\text{"fast web"},\; \text{"web search"}\}$ $\implies$ size = **2**
- $S(A) \cup S(B) = \{\text{"fast web"},\; \text{"web search"},\; \text{"search engine"},\; \text{"search crawler"}\}$ $\implies$ size = **4**

**Step 3: Jaccard Similarity**
$$J(A, B) = \frac{2}{4} = \mathbf{0.50}$$
*(If threshold is $\ge 0.80$, Doc B is kept; if $J = 0.92$, Doc B is dropped as a near-duplicate!)*

### Example 2: Crawler Politeness Timing
Suppose `example.com` specifies `Crawl-delay: 2` seconds in `robots.txt` and has **1,500 URLs** queued:
- Minimum crawl time for `example.com` alone = $1{,}500 \times 2\text{ s} = 3{,}000\text{ s} = \mathbf{50\text{ minutes}}$.
- Because the **Back Queue** isolates `example.com` into its own per-host queue, all other worker threads continue crawling thousands of *other* websites in parallel without stalling!

---

## 5. Quick Revision Bullets
- **Web Crawler loop:** Seed URLs $\to$ Frontier $\to$ DNS & `robots.txt` check $\to$ Fetch $\to$ Parse & Deduplicate $\to$ Extract normalized URLs $\to$ Seen-URL Bloom filter $\to$ Frontier.
- **Mercator URL Frontier:** **Front queues** enforce **priority/freshness**; **Back queues** (1 per host + min-heap timer) enforce **politeness**.
- **URL Normalization** prevents crawling the same page twice (`HTTP` vs `https`, trailing `/`, sorting query params, stripping `#fragment`).
- **Deduplication:** Exact via SHA-256; Near-duplicates via **$k$-Shingling + MinHash** or **SimHash** (Hamming distance).
- **Document-partitioned sharding** (scatter-gather) is preferred over term-partitioned sharding in distributed search engines.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why does the Mercator URL Frontier separate Front Queues from Back Queues instead of using a single global FIFO queue?**
- **Answer:** A single queue either crawls important pages quickly while hammering one host (**impolite**) or waits on one slow host's `Crawl-delay` while blocking the entire crawler (**low throughput**). Separating **Front Queues** (priority by importance/freshness) from **Back Queues** (one queue per host scheduled by cooldown timers) achieves *both* high priority and strict politeness simultaneously.

**Q2. What is the difference between `robots.txt` and a `noindex` meta tag?**
- **Answer:** **`robots.txt`** sits at the domain root and tells crawlers which paths they **must not fetch/crawl** (note: a disallowed URL can still appear in search results if other sites link to it!). A **`<meta name="robots" content="noindex">`** tag allows crawling the page so the engine sees the directive, then instructs it **not to store/show the page in the search index**.

**Q3. Why do distributed search engines prefer Document-Partitioned (Local) indexes over Term-Partitioned (Global) indexes?**
- **Answer:** In document partitioning, each shard handles a balanced subset of documents and runs intersections locally in parallel (**scatter-gather**), avoiding uneven hot-term load (like `"the"` or `"news"` hitting one server) and eliminating massive network transfers of huge postings lists across nodes during multi-word `AND` queries.

---

### Practical / Problem-Solving Question & Solution

**Q4. Two scraped web pages have 3-shingle sets $S(P_1)$ and $S(P_2)$ of size 6 each, sharing 5 identical shingles.**
- **(a)** Compute their **Jaccard Similarity** $J(P_1, P_2)$.
- **(b)** If the deduplication threshold is $J \ge 0.70$, should $P_2$ be indexed as a new document or flagged as a near-duplicate?
- **(c)** Name one hashing technique that scales this comparison to billions of pages without computing $O(N^2)$ exact pairs.

**Step-by-Step Solution:**
- **(a) Jaccard Similarity:**
  - $|S(P_1) \cap S(P_2)| = 5$
  - $|S(P_1) \cup S(P_2)| = |S(P_1)| + |S(P_2)| - |S(P_1) \cap S(P_2)| = 6 + 6 - 5 = 7$
  - $J(P_1, P_2) = \frac{5}{7} \approx \mathbf{0.714}$
- **(b) Deduplication Decision:** Since $0.714 \ge 0.70$, **$P_2$ is flagged as a near-duplicate** and skipped (or merged with $P_1$).
- **(c) Scalable Technique:** **MinHash + LSH (Locality-Sensitive Hashing)** or **SimHash** (64-bit fingerprint checked by Hamming distance).

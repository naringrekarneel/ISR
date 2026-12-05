# 📚 Unit V Master Revision Sheets, Connections & Mini Quizzes

---

## 🔗 End-to-End Web Search Ecosystem (Topics 1–6)

```text
[1] Crawling & Architecture
     └─► Frontier (Priority Front + Politeness Back queues) + Deduplication (Shingling/SimHash)
           │
           ▼
[2] Link Analysis (PageRank / HITS)  +  [3] Web Mining & SEO Signals
     └─► Extracts global authority, Hub/Authority scores & Content/Structure/Usage features
           │
           ▼
[4] Spam & Misinformation Detection (TrustRank, SpamMass, Fact-Checking NLI)
     └─► Filters link farms, keyword stuffing, cloaking & false claims
           │
           ▼
[5] Privacy Protection ($k$-Anon, $\epsilon$-DP, PIR)  +  [6] Fair Ranking & Transparency
     └─► Protects user search logs + guarantees merit-proportional exposure & auditability!
```

---

# 🧠 Master Formula & Concept Cheat Sheet (Unit V)

### 1. Crawling & Deduplication (Topic 1)
- **Mercator Frontier:** Front queues = **Priority**; Back queues (1 per host + timer) = **Politeness**.
- **Near-Duplicates ($k$-Shingles):** $J(A, B) = \frac{|S(A) \cap S(B)|}{|S(A) \cup S(B)|}$ (scaled via **MinHash** or 64-bit **SimHash**).
- **Document-partitioned sharding** (scatter-gather) beats term-partitioned sharding for parallel search.

### 2. Link Analysis (Topic 2)
- **PageRank (Offline, Global):**
  $$PR(u) = \frac{1 - d}{N} + d \sum_{v \in B_u} \frac{PR(v)}{L(v)} \qquad (d \approx 0.85)$$
  *(Teleportation fixes **spider traps**; dangling mass redistribution fixes **dead ends**.)*
- **HITS (Query-time Base Set):** $a(u) \leftarrow \sum_{v \to u} h(v)$, $h(u) \leftarrow \sum_{u \to w} a(w)$ + $L_2$-normalize each step.

### 3. Web Mining, SEO & Spam (Topics 3–4)
- **3 Web Mining Branches:** **Content** (DOM/text), **Structure** (link graph), **Usage** (clickstreams).
- **Core Web Vitals:** **LCP** (load), **INP** (interactivity), **CLS** (visual stability).
- **TrustRank:** Biased PageRank teleporting only to vetted **good seeds**.
- **SpamMass:** $\text{SpamMass}(u) = \frac{PR(u) - PR_{\text{trusted}}(u)}{PR(u)}$ ($\approx 1 \implies$ link spam).
- **Misinformation Pipeline:** Claim Extraction $\to$ Evidence Retrieval $\to$ NLI (`Supports` / `Refutes` / `NEI`).

### 4. Privacy & Fair Ranking (Topics 5–6)
- **$k$-Anonymity:** Each record matches $\ge k-1$ others on **Quasi-Identifiers** (vulnerable to Homogeneity Attack).
- **$l$-Diversity:** $\ge l$ distinct sensitive values per class; **$t$-Closeness:** class distribution within $t$ of global.
- **$\epsilon$-Differential Privacy:** $\Pr[\mathcal{M}(D_1) \in S] \le e^\epsilon \Pr[\mathcal{M}(D_2) \in S]$; Laplace scale **$b = \frac{\Delta f}{\epsilon}$**.
- **Fair Exposure:** $\frac{\text{Exposure}(G_1)}{\text{Merit}(G_1)} = \frac{\text{Exposure}(G_2)}{\text{Merit}(G_2)}$; achieved via **amortized stochastic policies** (Birkhoff–von Neumann) or **FA*IR**.

---

## 📝 Unit V Mini Quiz (6 Mixed Exam & Numerical Questions)

1. *(Topic 1)* Why does a Mercator crawler maintain **separate per-host Back Queues** instead of one giant priority queue?
2. *(Topic 2)* Given $N = 2$ nodes with $A \to B$ and $B \to B$ (a spider trap!), $d = 0.80$, and $PR_0 = [0.5, 0.5]$, compute **1 iteration** of $PR_1(A)$ and $PR_1(B)$.
3. *(Topic 4)* A page has global $PR(u) = 0.050$ and TrustRank mass $PR_{\text{trusted}}(u) = 0.010$. Compute **$\text{SpamMass}(u)$** and interpret it.
4. *(Topic 5)* Compute the **Laplace noise scale $b$** required for a query with sensitivity $\Delta f = 2$ under $\epsilon = 0.50$.
5. *(Topic 5)* Which attack breaks $k$-anonymity when every user in a 10-person equivalence class searched `"chemotherapy"`, and which model fixes it?
6. *(Topic 6)* Why is a **stochastic (randomized)** ranking policy sometimes necessary to guarantee **Merit-Proportional Exposure Fairness**?

---

### Mini Quiz — Complete Answer Key

1. **To enforce politeness without blocking throughput:** Each host gets its own queue governed by a cooldown timer (`Crawl-delay`), preventing one slow domain from stalling threads that could crawl thousands of other domains in parallel.
2. Base teleport $= \frac{1 - 0.80}{2} = 0.10$.
   - $PR_1(A) = 0.10 + 0 = \mathbf{0.10}$ (no incoming links!).
   - $PR_1(B) = 0.10 + 0.80(0.5 + 0.5) = 0.10 + 0.80 = \mathbf{0.90}$.
   *(Notice $B$ steals almost all rank, while teleportation keeps $A$ at $\ge 0.10$!)*
3. $\text{SpamMass}(u) = \frac{0.050 - 0.010}{0.050} = \frac{0.040}{0.050} = \mathbf{0.80}$ (80% of its PageRank comes from untrusted nodes $\to$ strong **link-spam** suspect!).
4. $b = \frac{\Delta f}{\epsilon} = \frac{2}{0.50} = \mathbf{4.0}$.
5. **Homogeneity Attack**; fixed by **$l$-Diversity** (requiring $\ge l$ well-represented distinct sensitive values inside every equivalence class).
6. Because only one candidate can sit at Rank 1 in a single static list; if multiple candidates share equal merit, randomizing across valid permutations gives each item **equal expected exposure** across repeated queries (**amortized fairness**).

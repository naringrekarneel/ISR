# Unit V • Topic 2: Link Analysis (PageRank & HITS)

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Before Google, search engines ranked pages mostly by how often words appeared inside the page—making it trivial to cheat by writing *"free laptop"* 500 times in tiny white text!
**Link Analysis** treats **hyperlinks as votes of trust**:
- **PageRank (Global Popularity):** Imagine a random web surfer clicking links forever. Popular pages pointed to by *other* popular pages get visited most often! Every once in a while (`1 - d`), the surfer gets bored and teleports to a random page so they never get stuck.
- **HITS (Query-Specific Hubs & Authorities):** Splits important pages into two roles for a specific topic: **Authorities** (the best encyclopedias/sources) and **Hubs** (great curated link directories pointing to the best Authorities).

### Deeper Technical Level
Link Analysis extracts global or query-specific importance scores from the directed **Web Graph** $G = (V, E)$, where vertices $V$ are pages and directed edges $(u \to v) \in E$ represent hyperlinks (plus **anchor text** describing $v$).
- **PageRank (Brin & Page, 1998):** Computes the **stationary distribution** of an ergodic Markov Chain (**Random Surfer Model**) offline across the entire web graph.
- **HITS — Hyperlink-Induced Topic Search (Kleinberg, 1999):** Computes mutually reinforcing **Authority ($a_u$)** and **Hub ($h_u$)** vectors on a query-dependent **Base Set** subgraph using power iteration (equivalent to principal eigenvectors of $M^\top M$ and $M M^\top$).

---

## 2. Real-World Intuition & Graph Traps

### Two Classic PageRank Pathologies Solved by Teleportation ($d$)
1. **Dead Ends (Dangling Nodes):** Pages with **zero outlinks** ($L(v) = 0$) leak total probability mass out of the graph, collapsing PageRank scores to `0`.
   - *Fix:* Distribute a dangling node's PageRank equally across all $N$ pages (or remove dangling nodes iteratively during preprocessing).
2. **Spider Traps:** A group of pages with **no outlinks outside the group** (e.g., $X \leftrightarrow Y$) absorbs 100% of random surfer traffic over time.
   - *Fix:* **Teleportation (Damping Factor $d \approx 0.85$)** lets the surfer jump to any random page with probability $1 - d = 0.15$ at every step, guaranteeing a unique, positive stationary distribution!

---

## 3. Key Formulas & Algorithms

### A. PageRank Equation (Power Iteration)
For page $u$ in an $N$-node graph with damping factor $d \in (0, 1)$ (standard $d = 0.85$), incoming neighbor set $B_u$, and out-degree $L(v)$:
$$PR(u) = \frac{1 - d}{N} + d \sum_{v \in B_u} \frac{PR(v)}{L(v)}$$
*(Initialize $PR_0(u) = \frac{1}{N}$ for all $u$; iterate until $\|PR_{t+1} - PR_t\|_1 < \epsilon$. Note: $\sum_{u=1}^N PR(u) = 1$ at every step if dangling nodes distribute uniformly!)*

- **Topic-Sensitive / Personalized PageRank:** Instead of teleporting uniformly to $\frac{1-d}{N}$ across all pages, teleport only to a **topic-specific seed set** $S$ (gives higher weight to pages trusted in that topic!).

### B. HITS Algorithm (Query-Time Subgraph)
1. **Build Subgraph:** Fetch top keyword results (**Root Set** $R$), then expand 1 hop along incoming and outgoing links to form the **Base Set** $B$.
2. **Initialize:** $a_0(u) = 1$, $h_0(u) = 1$ for all $u \in B$.
3. **Mutually Reinforcing Updates (iterate & $L_2$-normalize):**
   $$a(u) \leftarrow \sum_{v \to u} h(v) \quad \text{(Authority = sum of pointing Hubs)}$$
   $$h(u) \leftarrow \sum_{u \to w} a(w) \quad \text{(Hub = sum of pointed Authorities)}$$
   Normalize after each step: $a \leftarrow \frac{a}{\|a\|_2}$, $h \leftarrow \frac{h}{\|h\|_2}$.

### C. PageRank vs. HITS Comparison (Classic Exam Table!)
| Feature | PageRank | HITS |
| :--- | :--- | :--- |
| **Scope** | **Entire Web Graph** (Global) | **Query-Specific Base Set** (Local) |
| **Computation Time** | **Offline** (pre-computed once) | **Online / Query-time** (slower!) |
| **Node Scores** | Single importance score $PR(u)$ | Two scores: **Authority $a(u)$** & **Hub $h(u)$** |
| **Main Weakness** | Query-independent (can favor generic giants); link spam | Vulnerable to **topic drift** & mutually reinforcing spam cliques |

---

## 4. Step-by-Step Worked Examples

### Example 1: PageRank (2 Iterations on a 3-Node Graph)
Graph edges ($N = 3$, $d = 0.85$):
- $A \to B,\; A \to C$ ($L(A) = 2$)
- $B \to C$ ($L(B) = 1$)
- $C \to A$ ($L(C) = 1$)

Base teleport term: $\frac{1 - 0.85}{3} = \mathbf{0.05}$.
Initialize: $PR_0(A) = PR_0(B) = PR_0(C) = \frac{1}{3} \approx 0.3333$.

- **Iteration 1:**
  - $PR_1(A) = 0.05 + 0.85\left(\frac{0.3333}{1}\right) = 0.05 + 0.2833 = \mathbf{0.3333}$
  - $PR_1(B) = 0.05 + 0.85\left(\frac{0.3333}{2}\right) = 0.05 + 0.1417 = \mathbf{0.1917}$
  - $PR_1(C) = 0.05 + 0.85\left(\frac{0.3333}{2} + \frac{0.3333}{1}\right) = 0.05 + 0.4250 = \mathbf{0.4750}$
  *(Check sum: $0.3333 + 0.1917 + 0.4750 = 1.0000$ ✅)*

- **Iteration 2:**
  - $PR_2(A) = 0.05 + 0.85(0.4750) = \mathbf{0.4538}$
  - $PR_2(B) = 0.05 + 0.85\left(\frac{0.3333}{2}\right) = \mathbf{0.1917}$
  - $PR_2(C) = 0.05 + 0.85\left(\frac{0.3333}{2} + 0.1917\right) = 0.05 + 0.3046 = \mathbf{0.3546}$
  *(Steady state converges to $PR(C) \approx 0.397 > PR(A) \approx 0.388 > PR(B) \approx 0.215$!)*

### Example 2: HITS (1 Iteration on the Same Graph)
Initialize $h_0 = [1, 1, 1]^\top$:
1. **Authority Update ($a_1 = M^\top h_0$):**
   - $a_1(A) = h_0(C) = 1$, $a_1(B) = h_0(A) = 1$, $a_1(C) = h_0(A) + h_0(B) = 2$.
   - Raw $a_1 = [1, 1, 2]$, $\|a_1\|_2 = \sqrt{1 + 1 + 4} = \sqrt{6} \approx 2.449$.
   - Normalized $a_1 = [0.408,\; 0.408,\; \mathbf{0.816}]$ (**C is top Authority!**).
2. **Hub Update ($h_1 = M a_1^{\text{raw}}$, equivalently normalized):**
   - $h_1(A) = 1 + 2 = 3$, $h_1(B) = 2$, $h_1(C) = 1$.
   - Raw $h_1 = [3, 2, 1]$, $\|h_1\|_2 = \sqrt{9 + 4 + 1} = \sqrt{14} \approx 3.742$.
   - Normalized $h_1 = [\mathbf{0.802},\; 0.535,\; 0.267]$ (**A is top Hub!**).

---

## 5. Quick Revision Bullets
- **PageRank** simulates a **random surfer** with damping factor $d \approx 0.85$; computed **offline** globally.
- **Teleportation ($1 - d$)** prevents **spider traps** from absorbing all rank and keeps the Markov chain irreducible/aperiodic.
- **Dead ends (dangling nodes)** must redistribute their PageRank across all pages so total rank stays `1`.
- **HITS** computes **Hub** and **Authority** scores **at query time** over a topic **Base Set**, using $L_2$ normalization every iteration.
- **Anchor text** on incoming links acts as a powerful human-written summary of the target page!

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why is the teleportation probability $(1 - d)$ essential in PageRank?**
- **Answer:** Without teleportation ($d = 1$), a **spider trap** (a strongly connected subgraph with no outgoing links to the rest of the web) traps the random surfer forever, draining PageRank from the rest of the web to zero. Teleportation ensures every page is reachable from any other page, guaranteeing a unique positive steady-state PageRank vector.

**Q2. Explain why HITS is rarely used directly as a standalone real-time ranker for massive commercial web search.**
- **Answer:** Unlike PageRank (computed once offline), HITS must fetch a query-specific **Root Set**, expand links into a **Base Set**, and run iterative matrix multiplications **at query time**—adding unacceptable query latency—and is vulnerable to **topic drift** when unrelated high-degree pages (like `facebook.com`) enter the Base Set.

**Q3. Why is Anchor Text often even more useful for retrieval than text inside the target page itself?**
- **Answer:** Anchor text is a concise, human-authored description written by *independent* external authors summarizing what the target page is about (often capturing synonyms or entity names missing from the page itself, e.g., linking to `apple.com` with `"iPhone maker"`).

---

### Practical / Problem-Solving Question & Solution

**Q4. Given a 4-node graph ($N = 4$) with damping factor $d = 0.80$ (so $\frac{1-d}{N} = 0.05$), links are:**
- Node 1 $\to$ `{2, 3}` ($L(1) = 2$)
- Node 2 $\to$ `{3}` ($L(2) = 1$)
- Node 3 $\to$ `{1}` ($L(3) = 1$)
- Node 4 $\to$ `{1, 3}` ($L(4) = 2$)

Starting from $PR_0 = [0.25, 0.25, 0.25, 0.25]$, compute **1 iteration of PageRank** ($PR_1(1), PR_1(2), PR_1(3), PR_1(4)$).

**Step-by-Step Solution:**
- **$PR_1(1)$** (incoming from `3`, `4`):
  $$PR_1(1) = 0.05 + 0.80\left(\frac{0.25}{1} + \frac{0.25}{2}\right) = 0.05 + 0.80(0.375) = 0.05 + 0.30 = \mathbf{0.35}$$
- **$PR_1(2)$** (incoming from `1`):
  $$PR_1(2) = 0.05 + 0.80\left(\frac{0.25}{2}\right) = 0.05 + 0.10 = \mathbf{0.15}$$
- **$PR_1(3)$** (incoming from `1`, `2`, `4`):
  $$PR_1(3) = 0.05 + 0.80\left(\frac{0.25}{2} + \frac{0.25}{1} + \frac{0.25}{2}\right) = 0.05 + 0.80(0.50) = 0.05 + 0.40 = \mathbf{0.45}$$
- **$PR_1(4)$** (no incoming links):
  $$PR_1(4) = 0.05 + 0 = \mathbf{0.05}$$
- **Verification:** $0.35 + 0.15 + 0.45 + 0.05 = \mathbf{1.00}$ ✅. Ranking after 1 step: **Node 3 (0.45) > Node 1 (0.35) > Node 2 (0.15) > Node 4 (0.05)**.

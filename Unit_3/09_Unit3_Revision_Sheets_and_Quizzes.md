# 📚 Unit III Master Revision Sheets, Connections & Mini Quizzes

---

## 🔗 How Unit III Topics Connect (Intelligent Query Processing Pipeline)

```text
[6] CLIR (Query/Doc Translation, Pirkola, LaBSE)  +  [7] Conversational CQR / Voice ASR / QA
     └─► Understands multi-turn, spoken, cross-lingual & natural-language questions
           │
           ▼
[8] Intent & Context Classification (Nav/Info/Trans + Geo/Time + xQuAD)
     └─► Determines user goal & sub-intents
           │
           ▼
[5] Fuzzy Matching (Edit Dist., Soundex, BK-Trees) + [4] Pattern/Structural (Permuterm, k-gram, XML)
     └─► Handles typos, wildcards & document structure
           │
           ▼
[1–2] Query Expansion & Feedback (WordNet, Rocchio, PRF, RM3)
     └─► Bridges vocabulary mismatch (Synonymy) to boost Recall
           │
           ▼
[3] Query Optimization (Smallest-df, Skips, DAAT, WAND / BMW, Caching)
     └─► Executes everything fast enough for <100 ms search latency!
```

---

# 🧠 Master Formula & Concept Cheat Sheet (Unit III)

### 1. Query Expansion & Relevance Feedback (Topics 1–2)
- **Normalized Co-occurrence Association:** $s_{u,v} = \frac{c_{u,v}}{c_{u,u} + c_{v,v} - c_{u,v}}$ (query drift risk!).
- **Rocchio Formula:** $\vec{q}_m = \alpha\vec{q}_0 + \frac{\beta}{|D_r|}\sum_{d \in D_r}\vec{d} - \frac{\gamma}{|D_{nr}|}\sum_{d \in D_{nr}}\vec{d}$ (clamp negatives to `0`, $\beta > \gamma$).
- **PRF / RM3:** Assumes top-$k$ initial hits are relevant automatically (zero user effort, two retrieval passes).

### 2. Optimization, Pattern & Fuzzy Matching (Topics 3–5)
- **Optimization:** Smallest-$\text{df}$ first; **TAAT** vs. **DAAT**; **Champion Lists** (inexact) vs. **WAND / Block-Max WAND** (safe pruning when sum of upper bounds $\le \theta$).
- **Wildcards:** **Permuterm** appends `` `$` `` and rotates `*` to right end (~5×–8× space, zero post-filter); **$k$-Gram Index** intersects character slices + regex post-filters.
- **Structural XML:** Node $A$ contains $B$ iff $A.\text{start} < B.\text{start}$ and $B.\text{end} < A.\text{end}$.
- **Levenshtein DP:** Insert, Delete, Substitute (+ **Damerau** adds adjacent swap); **Soundex:** `Letter + 3 phonetic digits`.

### 3. CLIR, Conversational/QA & Intent Search (Topics 6–8)
- **CLIR:** Query vs. Doc Translation vs. Multilingual Dense Space (**LaBSE / BGE-M3**); **Pirkola's synset IDF** + **Transliteration** for OOV names.
- **Conversational / QA:** **CQR** resolves pronouns/ellipsis; **Extractive QA** maximizes $P_{\text{start}}(i) \cdot P_{\text{end}}(j)$ ($j \ge i$).
- **Intent & Context:** Broder's **Navigational / Informational / Transactional**; **xQuAD** diversifies across explicit sub-intents $q_i$.

---

## 📝 Unit III Mini Quiz (6 Mixed Exam & Numerical Questions)

1. *(Topic 2)* Given $\vec{q}_0 = (1.0, 1.0)$, 1 relevant doc $\vec{d}_1 = (3.0, 1.0)$, no non-relevant docs, $\alpha = 1.0$, $\beta = 0.5$, compute **Rocchio $\vec{q}_m$**.
2. *(Topic 3)* Explain why **DAAT** is required (instead of TAAT) to run **WAND / Block-Max WAND** dynamic pruning cleanly.
3. *(Topic 4)* What exact **Permuterm Index** prefix lookup string answers the wildcard query **`st*dy`**?
4. *(Topic 5)* What is the **Levenshtein Edit Distance** between **`"cat"`** and **`"cars"`**, and which extra edit operation does **Damerau–Levenshtein** allow?
5. *(Topic 6)* Why does naive `OR` translation in CLIR distort BM25 scores, and how does **Pirkola's structured query** fix it?
6. *(Topic 7–8)* Name the 3 intents in **Broder's Taxonomy** and explain what **Conversational Query Rewriting (CQR)** fixes across multi-turn chats.

---

### Mini Quiz — Complete Answer Key

1. $\vec{q}_m = 1.0(1.0, 1.0) + 0.5(3.0, 1.0) = (1.0 + 1.5,\; 1.0 + 0.5) = \mathbf{(2.5,\; 1.5)}$.
2. **DAAT** aligns all query term cursors in sorted `docID` order simultaneously and keeps only a tiny $O(k)$ top-$k$ heap (`threshold θ`), letting WAND inspect pivot upper bounds on the fly and skip hopeless `docID` ranges without allocating massive partial accumulator arrays.
3. Append `` `$` `` $\to$ `st*dy$`, rotate `*` to the end $\to$ **`dy$st*`**.
4. **Levenshtein = `2`** (`c==c`, `a==a`, `t→r` [substitute], insert `s` [insert]); **Damerau–Levenshtein** adds **adjacent character transposition** (`ab ↔ ba` at cost `1`).
5. Rare wrong-sense translations get inflated IDF weights and dominate ranking; **Pirkola's query** groups all translations of one query word into a single synset with one merged union $\text{df}$/IDF.
6. **Navigational, Informational, Transactional**; **CQR** resolves **coreference** (`"it"`, `"he"`) and **ellipsis** using earlier dialogue turns to form a standalone self-contained query.

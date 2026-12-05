# Unit III • Topic 1: Query Formulation & Query Expansion

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Suppose you type a short 2-word question like **`"heart attack"`** into a medical library, but the best doctor-written paper uses the words **`"myocardial infarction"`**. Because you didn't type those exact words, the search engine might miss it!
- **Query Formulation** helps users turn fuzzy thoughts into clean, effective search queries (with suggestions, operators, and clarifications).
- **Query Expansion** automatically tacks on closely related synonyms (`"heart attack"` $\to$ `"heart attack myocardial infarction cardiac arrest"`) so the search catches great documents even when words don't match literally!

### Deeper Technical Level
Because typical web queries average only **2–3 keywords**, **Vocabulary Mismatch (Synonymy)** severely limits **Recall**.
- **Query Formulation** covers the cognitive and UI steps bridging a user's **Information Need** to an executable query (keyword selection, Boolean/field operators, auto-completion, query reformulation chains).
- **Query Expansion (QE)** automatically or interactively augments the original query $q_0$ with semantically or statistically related terms $T_{\text{exp}}$ to form an expanded query $q'$ ($q' = q_0 \cup T_{\text{exp}}$).

---

## 2. Real-World Intuition & The Query Drift Risk

- **Why Expansion Boosts Recall (and Can Hurt Precision!):**
  Adding `"automobile"` to `"car"` finds valid documents missed before (**+Recall**).
  **Danger — Query Drift:** If you expand `"apple"` blindly with both `"pie"` and `"macbook"`, or expand `"java"` with `"coffee"` when the user wanted programming, irrelevant terms hijack the ranking and ruin **Precision**!
- **Mitigation:** Always give original user terms higher weight than expanded terms (e.g., $w_{\text{orig}} = 1.0$, $w_{\text{exp}} = 0.25$)!

---

## 3. Types of Query Expansion & Techniques

### A. Global Query Expansion (Independent of Initial Search Results)
Analyzes global knowledge bases or the entire corpus offline:
1. **Manual / Ontology Thesauri (e.g., WordNet, UMLS Medical Thesaurus):**
   Expand query terms with curated **synonyms** and **hyponyms** (`"car"` $\to$ `"car, automobile, sedan"`).
   - *Limitation:* Misses domain slang, new tech terms (`"RAG"`), and requires **Word Sense Disambiguation (WSD)** for polysemous words (`"bank"`).
2. **Global Co-occurrence / Association Thesaurus:**
   Automatically builds a term–term similarity matrix $C = M M^\top$ from the whole corpus (terms frequently co-occurring in documents/windows get linked).
3. **Static / Contextual Word Embeddings & Neural QE:**
   Find top-$k$ nearest neighbors in **Word2Vec / GloVe** space, or use **doc2query / T5 / LLM expansion** (e.g., **HyDE** or **Query2Doc** generates a synthetic pseudo-passage with an LLM and adds its weighted terms to BM25!).

### B. Local Query Expansion (Dependent on Initial Search Results)
Examines *only* the top documents retrieved by the initial query $q_0$ inside the current search session:
- **Relevance Feedback (Explicit)** & **Pseudo-Relevance Feedback (PRF / Blind)** (covered in full detail in Topic 2!).
- *Killer Advantage:* Automatically disambiguates polysemous terms using local query context (`"java tutorial"` retrieves coding docs, so local co-occurring terms are `"class, compiler"`, NOT `"espresso"`!).

### C. Global vs. Local Expansion Comparison
| Dimension | Global Expansion | Local Expansion (RF / PRF) |
| :--- | :--- | :--- |
| **Source** | WordNet, corpus-wide co-occurrence, embeddings | Top retrieved documents for *this* query |
| **Extra Query-Time Latency** | Low (pre-computed lookup) | Higher (requires 2-pass search!) |
| **Polysemy Disambiguation** | Weak without WSD | **Strong** (uses query-specific context) |
| **Main Risk** | Ambiguity drift on polysemous words | **Query drift** if initial top-$k$ docs are bad |

---

## 4. Step-by-Step Worked Example (Corpus Co-occurrence Expansion + Weighting)

Suppose a mini-corpus has 4 documents, and we want to expand query $q_0 = \text{"car"}$ using local **Association Cluster (Normalized Co-occurrence)** with threshold $\ge 0.50$:
- **D1:** `"car engine maintenance"`
- **D2:** `"automobile engine repair"`
- **D3:** `"car automobile insurance"`
- **D4:** `"python search engine"`

**Step 1: Compute Term Co-occurrence $c_{u,v}$ with `"car"`**
- `car` appears in `{D1, D3}` ($c_{\text{car},\text{car}} = 2$).
- `automobile` appears in `{D2, D3}` ($c_{\text{auto},\text{auto}} = 2$), co-occurs with `car` in `{D3}` ($c_{\text{car},\text{auto}} = 1$).
- `engine` appears in `{D1, D2, D4}` ($c_{\text{eng},\text{eng}} = 3$), co-occurs with `car` in `{D1}` ($c_{\text{car},\text{eng}} = 1$).

**Step 2: Normalize Association Score** $s_{u,v} = \frac{c_{u,v}}{c_{u,u} + c_{v,v} - c_{u,v}}$ (Jaccard over doc sets!):
- $s(\text{car}, \text{automobile}) = \frac{1}{2 + 2 - 1} = \frac{1}{3} \approx \mathbf{0.333}$
- $s(\text{car}, \text{engine}) = \frac{1}{2 + 3 - 1} = \frac{1}{4} = \mathbf{0.250}$

**Step 3: Form Weighted Expanded Query**
Pick top neighbor `automobile` with dampening factor `0.3`:
$$q' = 1.0 \cdot \text{"car"} + 0.3 \cdot \text{"automobile"}$$
Now searching `q'` retrieves **D2** (`"automobile engine repair"`) in addition to `D1, D3`, boosting Recall while keeping `D1, D3` ranked above `D2`!

---

## 5. Quick Revision Bullets
- **Query Formulation** translates a user's mental Information Need into an executable query string (often only 2–3 words long).
- **Query Expansion (QE)** improves **Recall** by adding synonyms/related terms to bridge vocabulary mismatch.
- **Global QE** uses static resources (WordNet, global co-occurrence, Word2Vec, LLM Query2Doc); **Local QE** extracts terms from initial retrieved results.
- **Query Drift** occurs when expanded terms shift search focus away from the user's original intent—prevented by keeping lower weights on expansion terms.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why can Global Thesaurus expansion (e.g., WordNet synonyms) actually *hurt* Precision on short queries?**
- **Answer:** Short queries lack context, so polysemous words expand into irrelevant senses—for example, expanding `"bank"` into `"depository, riverbank, tilt"` pulls in banking, geography, and aviation pages simultaneously, causing **Query Drift** and harming Precision.

**Q2. Compare Global Query Expansion vs. Local Query Expansion on latency and polysemy handling.**
- **Answer:** **Global QE** is fast at query time (pre-built dictionary/embedding table) but blind to multi-word query context unless WSD is applied. **Local QE** inspects the top-$k$ results of the full query (`"apple orchard"` retrieves farming docs, not MacBooks), handling polysemy far better at the cost of a second retrieval pass.

**Q3. How do modern LLMs enable "Query2Doc" expansion in sparse BM25 engines?**
- **Answer:** Given a short user query (e.g., `"why is the sky blue"`), an LLM generates a short pseudo-document mentioning related terms like `"Rayleigh scattering"`, `"wavelength"`, and `"atmosphere"`. Concatenating those generated terms (weighted lower than the original query) into BM25 improves Recall without changing the inverted index!

---

### Practical / Problem-Solving Question & Solution

**Q4. In a corpus, `"doctor"` appears in docs `{1, 2, 4}`, `"physician"` appears in `{2, 4, 5}`, and `"hospital"` appears in `{1, 3, 4, 6}`.**
Compute the **Normalized Association Score** $s(u, v) = \frac{|D_u \cap D_v|}{|D_u \cup D_v|}$ between `"doctor"` and both `"physician"` and `"hospital"`. Which term is the stronger expansion candidate?

**Step-by-Step Solution:**
- **`doctor` vs. `physician`:**
  - $D_{\text{doc}} \cap D_{\text{phys}} = \{2, 4\}$ (size 2)
  - $D_{\text{doc}} \cup D_{\text{phys}} = \{1, 2, 4, 5\}$ (size 4)
  - $s(\text{doctor}, \text{physician}) = \frac{2}{4} = \mathbf{0.500}$
- **`doctor` vs. `hospital`:**
  - $D_{\text{doc}} \cap D_{\text{hosp}} = \{1, 4\}$ (size 2)
  - $D_{\text{doc}} \cup D_{\text{hosp}} = \{1, 2, 3, 4, 6\}$ (size 5)
  - $s(\text{doctor}, \text{hospital}) = \frac{2}{5} = \mathbf{0.400}$
- **Decision:** **`"physician"` (`0.500`)** is the stronger expansion term for `"doctor"`.

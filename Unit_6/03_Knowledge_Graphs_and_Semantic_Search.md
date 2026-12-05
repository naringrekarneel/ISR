# Unit VI • Topic 3: Knowledge Graphs & Semantic Search

## 1. Simple Explanation

### ELI5 (Intuitive Level)
When you search `"Who founded SpaceX?"`, a traditional keyword engine treats `"SpaceX"` as a dumb string of 7 letters and hands you 10 links to read yourself.
A **Knowledge Graph** acts like a giant **mind-map of verified facts** (`[Elon Musk] —(founded)→ [SpaceX]`). **Semantic Search** understands **"Things, not strings"**—recognizing that `"Elon Musk"` is a person, `"SpaceX"` is an aerospace company, and jumping straight to the factual card on Rank 1!

### Deeper Technical Level
**Semantic Search** moves beyond lexical string matching to understand user intent, named entities, and structured relationships using **Knowledge Graphs (KGs)**, **Ontologies**, **RDF/SPARQL**, **Entity Linking**, and **Knowledge Graph Embeddings (KGEs)**.
A **Knowledge Graph** represents real-world facts as a labeled directed multi-graph of **triples**:
$$(h,\; r,\; t) = (\text{Subject / Head},\; \text{Predicate / Relation},\; \text{Object / Tail})$$

---

## 2. Real-World Intuition & Exam Context

- **Google's "Things, Not Strings" Shift:** Searching `"Apple CEO"` links the entity *Apple Inc.* (not the fruit!) $\xrightarrow{\text{CEO}}$ *Tim Cook*, surfacing a direct Knowledge Panel even if a document says *"Chief Executive Tim Cook"* without the word `"CEO"`.
- **Two Modes of KG Search:**
  1. **Direct Structured Lookup (SPARQL / Cypher):** Exact multi-hop reasoning (*"Movies directed by Nolan starring Cillian Murphy"*).
  2. **KG-Enhanced Document & Neural Search:** Expand queries with entity aliases, boost documents linked to matching KG entities (**Entity-Oriented Retrieval**), or ground LLM/RAG answers via **GraphRAG**!

---

## 3. Core Standards, Algorithms & Formulas

### A. Knowledge Graph Standards
- **RDF (Resource Description Framework):** Data model storing triples `(Subject, Predicate, Object)` identified by URIs.
- **OWL / RDFS Ontologies:** Define schemas, class hierarchies (`Dog rdfs:subClassOf Mammal`), and inference rules.
- **SPARQL:** Graph query language matching triple patterns over RDF graphs:
  ```sparql
  SELECT ?founder WHERE {
    :SpaceX :foundedBy ?founder .
  }
  ```

### B. Entity Linking (EL) & Query Understanding
Maps text mentions in queries or documents to canonical KG node IDs (`Wikidata QID`s):
1. **Mention Detection:** Spot spans like `"Jordan"`.
2. **Candidate Generation:** Retrieve possible entities (`Michael Jordan`, `Jordan (Country)`, `Michael I. Jordan`).
3. **Disambiguation:** Pick the right node using surrounding context + popularity priors!

### C. Knowledge Graph Embeddings (TransE — Bordes et al.)
Predicts missing facts (*Link Prediction*: `(Einstein, bornIn, ?)`) by learning low-dimensional vectors $\vec{h}, \vec{r}, \vec{t} \in \mathbb{R}^d$ where relations act as **translations**:
$$\vec{h} + \vec{r} \approx \vec{t}$$
- **Scoring / Distance Function:** Lower distance = higher triple plausibility:
  $$f_r(h, t) = \|\vec{h} + \vec{r} - \vec{t}\|_{L_1 / L_2}$$
- **Margin-Based Ranking Loss** (separating true triples $(h, r, t)$ from corrupted false triples $(h', r, t')$):
  $$\mathcal{L} = \sum_{(h,r,t)} \sum_{(h',r,t')} \max\!\Bigl(0,\; \gamma + f_r(h, t) - f_r(h', t')\Bigr)$$
*(Note: **DistMult** and **ComplEx** extend embeddings to handle 1-to-N and symmetric/antisymmetric relations cleanly.)*

### D. Text Search vs. Knowledge Graph Search
| Feature | Classical Text Search (BM25) | Knowledge Graph Semantic Search |
| :--- | :--- | :--- |
| **Core Unit** | Unstructured tokens / strings | **Canonical entities & typed relations** |
| **Multi-Hop Reasoning** | Very weak across separate docs | **Native** (`A → B → C` graph traversal) |
| **Ambiguity Handling** | Matches wrong sense (`Apple` fruit/company) | Disambiguates via Entity Linking |
| **Coverage** | Covers all messy free text | Incomplete (long-tail facts may be missing) |

---

## 4. Step-by-Step Worked Example (TransE Link Prediction)

Suppose trained 2D TransE vectors give:
- Head $h$ = `"Albert Einstein"`: $\vec{h} = (1.0, 2.0)$
- Relation $r$ = `"bornIn"`: $\vec{r} = (2.0, -1.0)$
- Candidate Tail 1 (`t1 = "Ulm"`): $\vec{t}_1 = (3.1, 0.9)$
- Candidate Tail 2 (`t2 = "Paris"`): $\vec{t}_2 = (0.0, 5.0)$

**Step 1: Compute Expected Tail Position ($\vec{h} + \vec{r}$)**
$$\vec{h} + \vec{r} = (1.0 + 2.0,\; 2.0 - 1.0) = \mathbf{(3.0,\; 1.0)}$$

**Step 2: Measure $L_2$ Distance to Candidate Entities**
- **For `"Ulm"`:**
  $$f_r(h, t_1) = \sqrt{(3.0 - 3.1)^2 + (1.0 - 0.9)^2} = \sqrt{(-0.1)^2 + (0.1)^2} = \sqrt{0.02} \approx \mathbf{0.141}$$
- **For `"Paris"`:**
  $$f_r(h, t_2) = \sqrt{(3.0 - 0.0)^2 + (1.0 - 5.0)^2} = \sqrt{3^2 + (-4)^2} = \sqrt{25} = \mathbf{5.000}$$

**Step 3: Select Answer**
**`"Ulm"`** (`distance = 0.141`) beats `"Paris"` (`5.000`) overwhelmingly, completing the factual triple `(Albert Einstein, bornIn, Ulm)`!

---

## 5. Quick Revision Bullets
- **Knowledge Graphs** model real-world entities and facts as directed triples **`(Subject, Predicate, Object)`** (RDF standard) queried via **SPARQL**.
- **"Things, not strings":** **Entity Linking** disambiguates text mentions (`"Apple"`) into canonical KG nodes.
- **TransE** models relations as vector translations $\vec{h} + \vec{r} \approx \vec{t}$, enabling link prediction and missing-fact completion.
- **Multi-hop queries** (`A → B → C`) and structured filters are vastly cleaner in KGs than in flat keyword indexes.
- Combining KGs with Dense Retrieval / RAG (**GraphRAG**) yields both broad unstructured text coverage and structured multi-hop reasoning.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. What does "Things, not strings" mean in Semantic Search, and which two technologies enable it?**
- **Answer:** Instead of matching raw character sequences (`"apple"` matching fruit and tech pages alike), the engine identifies real-world entities and their attributes. This is enabled by **(1) Knowledge Graphs / Ontologies** (storing canonical entities and typed relations) and **(2) Entity Linking & Disambiguation** (mapping noisy text spans in queries/docs to unique KG node IDs).

**Q2. Write the TransE score function and explain why TransE struggles with 1-to-N relations like `hasCitizen(Country, Person)`.**
- **Answer:** TransE scores triples by distance $f_r(h, t) = \|\vec{h} + \vec{r} - \vec{t}\|$. Because $\vec{h} + \vec{r}$ maps to a single point in space, forcing `(India, hasCitizen, Person_1)` and `(India, hasCitizen, Person_2)` to hold forces all citizens' embeddings to collapse toward the same vector! Models like **TransH** or **ComplEx** fix this limitation.

**Q3. Why combine a Knowledge Graph with Text/Vector Retrieval instead of replacing text search completely?**
- **Answer:** Knowledge Graphs have high precision on well-known structured facts, **but** suffer from **incompleteness**—new breaking events, nuanced opinions, and long-tail details live in unstructured text long before entering a curated KG. Hybrid KG + Text/Dense retrieval gets both structured accuracy and full-text coverage.

---

### Practical / Problem-Solving Question & Solution

**Q4. Given 2D TransE vectors $\vec{h} = (2.0, 3.0)$ and $\vec{r} = (1.0, -1.0)$, evaluate two candidate tails using $L_1$ (Manhattan) distance $\|\vec{h} + \vec{r} - \vec{t}\|_1$:**
- **Candidate A:** $\vec{t}_A = (3.2, 1.9)$
- **Candidate B:** $\vec{t}_B = (1.0, 0.0)$

**(a)** Compute $L_1$ distances for A and B. **(b)** Using margin $\gamma = 1.0$, compute the margin-ranking loss $\max(0,\; \gamma + f(A) - f(B))$ assuming A is the true tail and B is the corrupted negative.

**Step-by-Step Solution:**
- **Predicted tail:** $\vec{h} + \vec{r} = (2.0 + 1.0,\; 3.0 - 1.0) = \mathbf{(3.0,\; 2.0)}$.
- **(a) $L_1$ Distances:**
  - $f(A) = |3.0 - 3.2| + |2.0 - 1.9| = 0.2 + 0.1 = \mathbf{0.3}$
  - $f(B) = |3.0 - 1.0| + |2.0 - 0.0| = 2.0 + 2.0 = \mathbf{4.0}$
- **(b) Margin Loss ($\gamma = 1.0$):**
  $$\mathcal{L} = \max(0,\; 1.0 + 0.3 - 4.0) = \max(0,\; -2.7) = \mathbf{0}$$
  *(Loss is zero because true tail A is already separated from corrupted tail B by well over margin `1.0`!)*

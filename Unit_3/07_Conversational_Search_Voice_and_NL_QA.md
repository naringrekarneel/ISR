# Unit III • Topic 7: Conversational Search, Voice Queries & Natural Language QA

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Traditional search is like talking to a vending machine: press one keyword button, get a list of 10 blue links, start over. Modern search feels like talking to a **smart human assistant**:
- **Conversational Search:** You ask *"Who directed Inception?"* $\to$ *"When was **he** born?"* $\to$ *"Show **his** best-rated sci-fi films"*—the engine remembers `"he"` = Christopher Nolan!
- **Voice Search:** You speak out loud while driving (*"Hey, how long do I bake salmon at 400?"*). Words are longer, full sentences, sometimes slightly misheard by speech recognition (**ASR noise**), and you want **one clear spoken answer**, not 10 blue links!
- **Natural Language QA:** Instead of handing you a 20-page manual to read yourself, the system reads it and extracts or writes the **exact answer** (`"12 to 15 minutes"`).

### Deeper Technical Level
This topic unites three user-facing AI search interfaces:
1. **Conversational Information Retrieval (CIR):** Multi-turn dialogue tracking context, resolving **anaphora/coreference** (`"it"`, `"his"`) and **ellipsis**, and issuing **mixed-initiative clarification questions**.
2. **Voice Search & Spoken Retrieval:** Handles **Automatic Speech Recognition (ASR)** transcription errors, conversational filler, and **single-shot spoken answer** constraints.
3. **Natural Language Question Answering (QA):** Distinguishes **Factoid**, **List**, **Definition**, and **Complex/Multi-hop** questions using **Extractive Reading Comprehension** or **Generative RAG**.

---

## 2. Conversational Search & Voice Query Processing

### A. Multi-Turn Conversational Search Mechanisms
1. **Conversational Query Rewriting (CQR):**
   Uses sequence-to-sequence / LLM rewriters to convert context-dependent Turn $k$ into a **self-contained standalone query** before calling BM25/Vector search:
   - Turn 1: `"Tell me about Okapi BM25"`
   - Turn 2: `"What does b control in it?"` $\xrightarrow{\text{CQR}}$ `"What does b control in Okapi BM25?"`
2. **Conversational Dense Retrieval (CDR):** Fine-tunes the query encoder directly on `[Turn_1; SEP; Turn_2; ...; Turn_k]` without needing an explicit text rewrite step.
3. **Clarifying Questions:** When intent is ambiguous (*"Order Python"` $\to$ *"Do you mean Python programming books or Monty Python?"*), proactively asks a clarifying turn!

### B. Voice Queries vs. Typed Queries
| Dimension | Typed Text Search | Voice Search |
| :--- | :--- | :--- |
| **Query Length** | Short (2–3 keywords: `"weather pune"`) | **Longer & grammatical** (`"Will it rain in Pune today?"`) |
| **Input Errors** | Keyboard typos (edit distance) | **ASR phonetic errors** (`"write"` vs. `"right"`, `"new clear"` vs. `"nuclear"`) |
| **Output Expectation** | 10 links to skim visually | **1 concise spoken answer** (high Precision at Rank 1!) |

---

## 3. Natural Language Question Answering (QA) Architecture

### A. Question Types
- **Factoid QA:** Short entity/number answer (*"When was BERT published?"* $\to$ `"2018"`).
- **Non-Factoid / Procedural / Why QA:** Multi-sentence explanation (*"How does HNSW speed up vector search?"*).
- **Multi-Hop QA:** Requires chaining 2+ separate documents (*"Where was the director of Oppenheimer born?"*).

### B. Classic & Modern QA Pipeline (`Retriever → Reader`)
1. **Question Analysis (Classical):** Classify **Expected Answer Type (EAT)** (e.g., `PERSON`, `DATE`, `LOCATION`).
2. **Passage Retriever:** BM25 + Dense Bi-Encoder retrieves top-$k$ candidate passages.
3. **Reader Model:**
   - **Extractive QA (BERT Span Prediction):** Feeds `[CLS] Question [SEP] Passage [SEP]` into BERT and predicts **Start probability $P_{\text{start}}(i)$** and **End probability $P_{\text{end}}(j)$** for every passage token, selecting the highest-scoring valid span ($i \le j$, max span length):
     $$\text{Score}(i, j) = P_{\text{start}}(i) \cdot P_{\text{end}}(j) \quad (\text{or } \log P_{\text{start}}(i) + \log P_{\text{end}}(j))$$
   - **Generative QA (RAG / T5 / LLM):** Synthesizes fluent answers across multiple passages with inline citations.

---

## 4. Step-by-Step Worked Examples

### Example 1: Multi-Turn Coreference & Ellipsis Rewriting
- **Turn 1:** *"Compare BM25 and TF-IDF."*
- **Turn 2:** *"Which one handles document length better?"*
  - **CQR Rewrite:** `"Between BM25 and TF-IDF, which handles document length better?"`
- **Turn 3:** *"What about its $k_1$ parameter?"*
  - **CQR Rewrite:** `"What does the k1 parameter do in BM25?"`

### Example 2: BERT Extractive QA Span Scoring
Passage tokens: `[0: "BM25", 1: "uses", 2: "k1", 3: "and", 4: "b"]` for question `"What parameters does BM25 use?"`.
BERT outputs token probabilities:
- $P_{\text{start}}$ = `[0.05, 0.05, 0.70, 0.10, 0.10]`
- $P_{\text{end}}$   = `[0.05, 0.05, 0.10, 0.10, 0.70]`

Evaluate top valid candidate spans ($j \ge i$):
- Span `(2, 2)` (`"k1"`): $0.70 \times 0.10 = 0.07$
- Span `(2, 4)` (`"k1 and b"`): $0.70 \times 0.70 = \mathbf{0.49}$ ✅
- *(Note: Invalid reversed span `(4, 2)` is rejected because $j < i$!)*
**Extracted Answer:** **`"k1 and b"`**.

---

## 5. Quick Revision Bullets
- **Conversational Search** resolves **coreference** (`"it"`, `"he"`) and **ellipsis** across turns using **Conversational Query Rewriting (CQR)** or multi-turn dense encoders.
- **Voice Queries** are longer, natural-language sentences containing **ASR phonetic noise**, demanding **Rank-1 precision** for spoken readout.
- **QA Systems** follow a **Retriever + Reader** architecture (`Factoid`, `Non-Factoid`, `Multi-hop`).
- **Extractive QA** predicts start/end token boundaries inside retrieved text; **Generative QA (RAG)** synthesizes answers across passages.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Why do standard stateless search engines break during multi-turn conversational search, and how does CQR fix it?**
- **Answer:** A stateless engine treats Turn 2 (`"What are its limitations?"`) independently, having zero idea what `"its"` refers to! **Conversational Query Rewriting (CQR)** resolves pronouns and missing context from Turn 1 into a standalone explicit query before hitting the inverted/vector index.

**Q2. Explain how Voice Search errors differ from Typed Search errors and how IR systems adapt to them.**
- **Answer:** Typed queries suffer from **character typos** (handled by keyboard edit distance), whereas voice queries suffer from **phonetic ASR misrecognitions** (`"ice cream"` $\leftrightarrow$ `"I scream"`). Voice IR adapts via **phonetic matching (Soundex/Metaphone)**, **N-best ASR lattice hypotheses**, and **semantic dense embeddings**.

**Q3. Contrast Extractive QA vs. Generative QA (RAG) in hallucination risk and flexibility.**
- **Answer:** **Extractive QA** can *only* highlight an exact contiguous span from retrieved text—so it cannot invent fake facts (zero hallucination), **but** fails when an answer requires combining facts across two sentences or summarizing. **Generative QA** synthesizes fluent multi-passage answers cleanly, **but** requires faithfulness grounding to prevent hallucinations.

---

### Practical / Problem-Solving Question & Solution

**Q4. Given passage tokens `[0:"PageRank", 1:"uses", 2:"damping", 3:"factor", 4:"0.85"]` for query `"What is PageRank's damping factor?"`:**
- $P_{\text{start}} = [0.05,\; 0.05,\; 0.10,\; 0.10,\; 0.70]$
- $P_{\text{end}}   = [0.05,\; 0.05,\; 0.05,\; 0.05,\; 0.80]$

Find the **highest-scoring valid answer span $(i, j)$** ($j \ge i$) using $\text{Score}(i, j) = P_{\text{start}}(i) \cdot P_{\text{end}}(j)$ and extract the final answer string.

**Step-by-Step Solution:**
- Top candidate valid spans ($j \ge i$):
  - `(2, 4)` (`"damping factor 0.85"`): $0.10 \times 0.80 = 0.080$
  - `(3, 4)` (`"factor 0.85"`): $0.10 \times 0.80 = 0.080$
  - `(4, 4)` (`"0.85"`): $0.70 \times 0.80 = \mathbf{0.560}$ ✅
- **Winning Span:** `(4, 4)` $\to$ **`"0.85"`**!

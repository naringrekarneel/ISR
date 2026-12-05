# Unit I • Topic 7: Semantic Similarity Basics

## 1. Simple Explanation

### ELI5 (Intuitive Level)
- **Lexical Similarity** only checks whether two sentences use the **exact same spelling** (*"dog"* vs. *"cat"* = 0 match; *"car"* vs. *"automobile"* = 0 match).
- **Semantic Similarity** checks whether two words or sentences share **meaning**!
  - One way is using a **Family Tree of Words** (**WordNet**): *Car* and *Truck* share the close parent *Vehicle*, whereas *Car* and *Dog* only meet way back at *Object/Entity*.
  - The modern way is using **Meaning Maps (Dense Embeddings)**: place sentences as arrows in embedding space and measure their **Cosine angle** or **Word Mover's Distance**!

### Deeper Technical Level
**Semantic Similarity** quantifies conceptual closeness between words, phrases, or documents beyond surface lexical overlap. In IR, semantic similarity methods fall into two broad families:
1. **Knowledge-Based (Taxonomy / Ontology) Methods:** Exploit human-curated semantic graphs like **WordNet** using shortest path lengths, node depths (**Wu–Palmer**), or **Information Content (Resnik, Lin)**.
2. **Corpus / Distributional Vector Methods:** Compute similarity in learned semantic embedding spaces using **Dense Vector Cosine**, **Soft Cosine Measure**, **Word Mover's Distance (WMD)**, or **Sentence-Transformer (SBERT)** representations.

---

## 2. Real-World Intuition & Exam Context

- **Similarity vs. Relatedness (Classic Distinction!):**
  - **Semantic Similarity** (`"car"` $\leftrightarrow$ `"truck"`, `"doctor"` $\leftrightarrow$ `"physician"`): share *is-a* category traits / interchangeability.
  - **Semantic Relatedness** (`"car"` $\leftrightarrow$ `"highway"`, `"coffee"` $\leftrightarrow$ `"cup"`): co-occur in the same scenario/topic, even if not the same category!
- **Why Semantic Similarity Alone Isn't Always Enough in IR:**
  A query `"not working"` vs `"working"` has huge semantic word similarity yet **opposite intent**! Contextual Transformers (BERT/cross-encoders) and hybrid lexical+semantic search solve negation and exact entity matching.

---

## 3. Key Methods & Formulas

### A. Knowledge-Based Similarity (WordNet Taxonomy)
1. **Path Similarity:** Based on shortest path edge count $L(c_1, c_2)$ between synsets $c_1, c_2$:
   $$\text{Sim}_{\text{path}}(c_1, c_2) = \frac{1}{L(c_1, c_2) + 1}$$
2. **Wu–Palmer (WUP) Similarity** *(accounts for hierarchy depth of **Least Common Subsumer / LCS**, using 1-based root depth)*:
   $$\text{Sim}_{\text{WUP}}(c_1, c_2) = \frac{2 \cdot \text{depth}\bigl(\text{LCS}(c_1, c_2)\bigr)}{\text{depth}(c_1) + \text{depth}(c_2)} \in (0, 1]$$
   *(Intuition: Deeper shared ancestors mean more specific shared meaning!)*
3. **Resnik Similarity (Information Content):** Uses corpus frequency $P(c)$ where $\text{IC}(c) = -\log P(c)$:
   $$\text{Sim}_{\text{Resnik}}(c_1, c_2) = \text{IC}\bigl(\text{LCS}(c_1, c_2)\bigr)$$

### B. Corpus / Vector-Based Semantic Similarity
1. **Dense Embedding Cosine Similarity:**
   Encode sentence/document texts via BERT/SBERT into $\vec{u}, \vec{v} \in \mathbb{R}^d$ and compute $\frac{\vec{u} \cdot \vec{v}}{\|\vec{u}\|\|\vec{v}\|}$.
2. **Soft Cosine Measure (SCM):**
   Generalizes VSM Cosine by adding a term–term similarity matrix $M_{ij} = \text{sim}(w_i, w_j)$ (e.g., from Word2Vec) so non-identical synonyms still contribute non-zero dot products:
   $$\text{SoftCosine}(\vec{a}, \vec{b}) = \frac{\sum_{i,j} M_{ij} a_i b_j}{\sqrt{\sum_{i,j} M_{ij} a_i a_j} \sqrt{\sum_{i,j} M_{ij} b_i b_j}}$$
3. **Word Mover's Distance (WMD — Kusner et al.):**
   Formulates document distance as **Earth Mover's Distance (Optimal Transport)**: minimum total Euclidean travel distance needed to "move" the normalized word probability mass of Document A to match Document B in Word2Vec space!

### C. Knowledge-Based vs. Embedding-Based Comparison
| Dimension | Knowledge-Based (WordNet / WUP) | Embedding-Based (Word2Vec / BERT / WMD) |
| :--- | :--- | :--- |
| **Knowledge Source** | Curated human ontology (synsets, *is-a*) | Unsupervised / Contrastive corpus training |
| **Interpretability** | **High** (clear path via LCS) | Lower (dense latent dimensions) |
| **Coverage / Domain Adaptation** | Poor for new slang, brands, jargon | **High** (learns directly from target corpus) |
| **Handles Context & Sentences?** | Word/sense-level only | **Yes** (Sentence-BERT / Cross-Encoder) |

---

## 4. Step-by-Step Worked Examples

### Example 1: WordNet Wu–Palmer & Path Similarity
Consider a simplified taxonomy tree (root `entity` at depth `1`):
```text
             entity (depth 1)
            /                \
      artifact (2)        animal (2)
         |                    |
      vehicle (3)          mammal (3)
      /        \              |
  car (4)    truck (4)     dog (4)
```

1. **Compare `car` vs. `truck`:**
   - $\text{LCS}(\text{car}, \text{truck}) = \text{vehicle}$ (depth = **3**).
   - $\text{Sim}_{\text{WUP}}(\text{car}, \text{truck}) = \frac{2 \times 3}{4 + 4} = \frac{6}{8} = \mathbf{0.750}$
   - Shortest edge path (`car` $\to$ `vehicle` $\to$ `truck`): $L = 2 \implies \text{Sim}_{\text{path}} = \frac{1}{2 + 1} \approx \mathbf{0.333}$
2. **Compare `car` vs. `dog`:**
   - $\text{LCS}(\text{car}, \text{dog}) = \text{entity}$ (depth = **1**).
   - $\text{Sim}_{\text{WUP}}(\text{car}, \text{dog}) = \frac{2 \times 1}{4 + 4} = \frac{2}{8} = \mathbf{0.250}$
   - Shortest edge path: $L = 6 \implies \text{Sim}_{\text{path}} = \frac{1}{6 + 1} \approx \mathbf{0.143}$

Notice how **Wu–Palmer (`0.75` vs. `0.25`)** cleanly reflects shared taxonomy depth!

---

## 5. Quick Revision Bullets
- **Lexical similarity** checks exact surface tokens; **Semantic similarity** captures shared conceptual meaning.
- **WordNet methods** (Path length, **Wu–Palmer**, Resnik IC) leverage human *is-a* hierarchies and **Least Common Subsumer (LCS)**.
- **Semantic Similarity** (`car` $\leftrightarrow$ `truck`) differs from **Semantic Relatedness** (`car` $\leftrightarrow$ `garage`).
- **Soft Cosine** injects a word-similarity matrix into Bag-of-Words cosine; **WMD** measures optimal transport distance between word clouds.
- **Dense Sentence Embeddings (SBERT)** generalize semantic similarity cleanly to full queries, passages, and cross-lingual retrieval.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Distinguish between Semantic Similarity and Semantic Relatedness with one example pair each.**
- **Answer:** **Semantic Similarity** measures taxonomic interchangeability where items share properties (`"laptop"` $\leftrightarrow$ `"notebook"`). **Semantic Relatedness** measures broader topical or functional association (`"laptop"` $\leftrightarrow$ `"charger"` or `"software"`).

**Q2. Why does Wu–Palmer similarity prefer deep Least Common Subsumers (LCS) over shallow ones?**
- **Answer:** Two concepts sharing a deep LCS (e.g., `car` and `truck` sharing `vehicle` at depth 3) share far more specific defining attributes than two concepts sharing only a shallow root ancestor (`entity` at depth 1). Multiplying $\text{depth}(\text{LCS})$ by 2 in the numerator directly rewards deeper shared concepts.

**Q3. How does Soft Cosine Measure fix the zero-dot-product flaw of classical TF-IDF Cosine on synonyms?**
- **Answer:** Classical Cosine treats term axes as orthogonal ($M = I$, identity matrix), so `"car"` and `"automobile"` yield dot product `0`. **Soft Cosine** uses a non-diagonal similarity matrix $M_{ij} = \text{sim}(w_i, w_j)$ (e.g., `0.85` between `"car"` and `"automobile"`), allowing synonymous terms to contribute positive similarity cleanly.

---

### Practical / Problem-Solving Question & Solution

**Q4. In a WordNet hierarchy (1-based depth):**
- Concept $c_1$ has depth `5`
- Concept $c_2$ has depth `5`
- Their Least Common Subsumer ($\text{LCS}$) sits at depth `4`
- Shortest edge path between $c_1$ and $c_2$ is $L = 2$ edges

Compute **(a) Wu–Palmer Similarity** and **(b) Path Similarity**. Then compute **(c) Soft Cosine** between $\vec{a} = (1, 0)$ (doc `"car"`) and $\vec{b} = (0, 1)$ (query `"auto"`) if $M = \begin{bmatrix} 1 & 0.8 \\ 0.8 & 1 \end{bmatrix}$.

**Step-by-Step Solution:**
- **(a) Wu–Palmer Similarity:**
  $$\text{Sim}_{\text{WUP}} = \frac{2 \cdot 4}{5 + 5} = \frac{8}{10} = \mathbf{0.800}$$
- **(b) Path Similarity:**
  $$\text{Sim}_{\text{path}} = \frac{1}{2 + 1} = \frac{1}{3} \approx \mathbf{0.333}$$
- **(c) Soft Cosine:**
  - Numerator: $\vec{a}^\top M \vec{b} = [1, 0] \begin{bmatrix} 1 & 0.8 \\ 0.8 & 1 \end{bmatrix} \begin{bmatrix} 0 \\ 1 \end{bmatrix} = 0.8$.
  - Denominator norms: $\sqrt{\vec{a}^\top M \vec{a}} = \sqrt{1} = 1$, $\sqrt{\vec{b}^\top M \vec{b}} = \sqrt{1} = 1$.
  - $\text{SoftCosine}(\vec{a}, \vec{b}) = \frac{0.8}{1 \times 1} = \mathbf{0.800}$ (whereas standard TF-IDF cosine would have been **`0.000`**!).

# Unit I • Topic 6: Neural Text Representations & Word Embeddings

## 1. Simple Explanation

### ELI5 (Intuitive Level)
In classic IR, every word gets its own completely separate light switch (**One-Hot Encoding**): `[0,0,1,0,...]` for `"car"` and `[0,0,0,0,1,...]` for `"automobile"`. Because their switches sit in different slots, the computer thinks `"car"` and `"automobile"` are as unrelated as `"car"` and `"banana"`!
**Word Embeddings** instead place every word onto a **shared map of meaning** (say 300 coordinates): words used in similar sentences—like `"car"` and `"automobile"`—automatically end up **standing right next to each other**!

### Deeper Technical Level
Grounded in J.R. Firth's **Distributional Hypothesis** (*"You shall know a word by the company it keeps"*), **Neural Text Representations** replace ultra-sparse, orthogonal $|V|$-dimensional one-hot vectors with low-dimensional **dense continuous vectors** $\vec{v}_w \in \mathbb{R}^d$ ($d \approx 100\text{--}768$), learned via shallow neural networks or deep Transformers.

---

## 2. One-Hot vs. Static vs. Contextual Embeddings

### A. Why One-Hot & Bag-of-Words Struggle
- **Curse of Dimensionality:** $|V| = 100{,}000+$ dims with 99.99% zeros.
- **Zero Semantic Similarity:** Dot product between any two distinct one-hot words $\vec{e}_i \cdot \vec{e}_j = 0$!

### B. Static Word Embeddings (One Fixed Vector per Word)
1. **Word2Vec (Mikolov et al., 2013):**
   - **CBOW (Continuous Bag-of-Words):** Predicts the **center target word** from surrounding context words (faster, smooths frequent words).
   - **Skip-Gram:** Predicts **surrounding context words** from a single center word (better for **rare words**!).
   - **Negative Sampling:** Avoids computing a huge $|V|$-way Softmax by turning training into fast binary classification against $k$ random noise words:
     $$\mathcal{L}_{\text{SGNS}} = \log \sigma(\vec{v}_{c} \cdot \vec{v}_{w}) + \sum_{i=1}^{k} \mathbb{E}_{w_i \sim P_n}\!\bigl[\log \sigma(-\vec{v}_{w_i} \cdot \vec{v}_{w})\bigr]$$
   - **Famous Analogies:** $\vec{v}_{\text{king}} - \vec{v}_{\text{man}} + \vec{v}_{\text{woman}} \approx \vec{v}_{\text{queen}}$.
2. **GloVe (Global Vectors, Pennington et al., 2014):**
   Learns embeddings by factorizing the **global word–word co-occurrence matrix** $X_{ij}$ (weighted least squares on $\log X_{ij}$), combining local window efficiency with global corpus statistics.
3. **FastText (Bojanowski et al., 2017):**
   Represents every word as a **sum of character $n$-gram vectors** (e.g., `"search"` $\to$ `<se`, `sea`, `ear`, `arc`, `rch`, `ch>`).
   - **Killer Advantage:** Handles **Out-of-Vocabulary (OOV)** words, typos, and morphologically rich languages cleanly!

### C. Contextualized Embeddings (BERT / Transformers)
- **Fatal Flaw of Static Embeddings:** `"bank"` gets **one single vector** regardless of whether the sentence is *"river **bank**"* or *"savings **bank**"* (fails on **polysemy**!).
- **Contextual Encoders (ELMo, BERT):** Compute a **dynamic token vector** $\vec{h}_i = f(\text{entire sentence})$ using **bidirectional self-attention**, so `"bank"` in *"river bank"* points near `"water"` while `"bank"` in *"bank loan"* points near `"money"`!

### D. Building Document/Sentence Representations
- **Mean / IDF-Weighted Pooling:** Average word embeddings (weighting by $\text{idf}_w$ prevents stop words from diluting meaning!).
- **Doc2Vec / Paragraph Vector** or **Bi-Encoder `[CLS]` / Mean-Pooled BERT** (covered deeply in Unit II Topics 9–10).

### E. Comparison Table
| Model | Type | Training Signal | Handles OOV / Typos? | Handles Polysemy? |
| :--- | :--- | :--- | :---: | :---: |
| **One-Hot / TF-IDF** | Sparse | Exact term counts | ❌ | ❌ |
| **Word2Vec (CBOW/SG)** | Static dense | Local sliding window prediction | ❌ | ❌ |
| **GloVe** | Static dense | Global co-occurrence matrix | ❌ | ❌ |
| **FastText** | Static subword | Character $n$-grams + window | ✅ | ❌ |
| **BERT / Transformers** | **Contextual dense** | Masked LM + Self-Attention | ✅ (WordPiece/BPE) | ✅ |

---

## 4. Step-by-Step Worked Example

### Example 1: Matching Synonyms Without Keyword Overlap
Suppose trained 2D word embeddings give:
- Query `"cloud"`: $\vec{q} = (0.8, 0.6)$ ($\|\vec{q}\| = \sqrt{0.64 + 0.36} = 1.0$)
- Doc 1 `"server network"`: $\vec{v}_{\text{server}} = (0.9, 0.3)$, $\vec{v}_{\text{network}} = (0.7, 0.5)$

**Step 1: Mean-Pool Doc 1 into a Document Embedding**
$$\vec{d}_1 = \frac{(0.9, 0.3) + (0.7, 0.5)}{2} = \mathbf{(0.8, 0.4)}$$
Norm: $\|\vec{d}_1\| = \sqrt{0.8^2 + 0.4^2} = \sqrt{0.64 + 0.16} = \sqrt{0.80} \approx 0.8944$.

**Step 2: Compute Cosine Similarity**
$$\cos(\vec{q}, \vec{d}_1) = \frac{0.8(0.8) + 0.6(0.4)}{1.0 \times 0.8944} = \frac{0.64 + 0.24}{0.8944} = \frac{0.88}{0.8944} \approx \mathbf{0.984}$$
**Result:** Cosine similarity is **0.984** even though `"cloud"` never appears anywhere inside `"server network"`!

---

## 5. Quick Revision Bullets
- **Distributional Hypothesis:** Words appearing in similar contexts share similar meanings.
- **Word2Vec** learns dense vectors locally via **CBOW** (context $\to$ word) or **Skip-Gram** (word $\to$ context, better for rare words) using **Negative Sampling**.
- **GloVe** factorizes global co-occurrence counts; **FastText** sums **character $n$-grams** to handle **OOV words and typos**.
- **Static embeddings fail on polysemy** (one vector per spelling); **BERT contextual embeddings** generate context-aware vectors per occurrence.
- **IDF-weighted pooling** outperforms plain average pooling when building document vectors from static word embeddings.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Compare CBOW and Skip-Gram in Word2Vec: when does Skip-Gram outperform CBOW?**
- **Answer:** **CBOW** averages context vectors to predict the target word, making training fast and smooth on frequent words. **Skip-Gram** predicts each context word individually from the center word, generating multiple training pairs per occurrence—so it learns much better vectors for **rare words** and smaller datasets.

**Q2. What limitation of Word2Vec and GloVe does FastText solve, and how?**
- **Answer:** Word2Vec and GloVe assign vectors only to whole words seen in the training vocabulary—any unseen typo, rare compound, or OOV word fails completely. **FastText** decomposes words into **character $n$-grams** (subwords) and sums their vectors, enabling meaningful representations for unseen words and morphological variants.

**Q3. Why can't static embeddings like GloVe distinguish "river bank" from "bank account", and how does BERT fix this?**
- **Answer:** Static embeddings store one single fixed vector in a lookup table for the string `"bank"`, blending all its meanings together. **BERT** processes the entire surrounding sentence through **self-attention layers**, producing completely different contextualized vectors for `"bank"` depending on neighboring words (`"river"` vs. `"account"`).

---

### Practical / Problem-Solving Question & Solution

**Q4. A tiny document is `"the search"` with static embeddings $\vec{v}_{\text{the}} = (0.0, 1.0)$ ($\text{idf} = 0.1$) and $\vec{v}_{\text{search}} = (1.0, 0.0)$ ($\text{idf} = 2.0$).**
Compute the document vector using **(a) Simple Mean Pooling**, and **(b) IDF-Weighted Average Pooling**. Explain why **(b)** is better for IR.

**Step-by-Step Solution:**
- **(a) Simple Mean Pooling:**
  $$\vec{d}_{\text{mean}} = \frac{(0.0, 1.0) + (1.0, 0.0)}{2} = \mathbf{(0.500,\; 0.500)}$$
  *(Notice the meaningless stop word `"the"` pulls 50% of the document's semantic vector toward itself!)*
- **(b) IDF-Weighted Average Pooling:**
  $$\vec{d}_{\text{idf}} = \frac{0.1(0.0, 1.0) + 2.0(1.0, 0.0)}{0.1 + 2.0} = \frac{(2.0,\; 0.1)}{2.1} \approx \mathbf{(0.952,\; 0.048)}$$
- **Why (b) is better:** Weighting each word vector by its **IDF** downweights uninformative stop words and keeps the document vector tightly aligned with meaningful content terms (`"search"`).

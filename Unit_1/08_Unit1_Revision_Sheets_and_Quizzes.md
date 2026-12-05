# 📚 Unit I Master Revision Sheets, Connections & Mini Quizzes

---

## 🔗 How Unit I Topics Connect (Foundations of Modern IR)

```text
[1] IR vs. Data Retrieval
     └─► Defines unstructured, fuzzy, ranked search (Precision/Recall vs. exact SQL)
           │
           ▼
[2] IR System Architecture & Pipeline
     └─► Offline Indexing + Online Querying with symmetric preprocessing
           │
           ▼
[3] Text Processing (Tokenization → Case-folding → Stopwords → Stem/Lemmatize)
     └─► Converts raw text into clean canonical index terms
           │
           ├──► [4] Sparse Term Weighting: TF-IDF & Probabilistic RSJ
           │         └─► Measures local + global importance for keyword ranking
           │
           ├──► [5] Similarity & Clustering: Cosine, Jaccard, Dice, K-Means, HAC
           │         └─► Groups related docs (Cluster Hypothesis) & removes duplicates
           │
           └──► [6–7] Neural Embeddings (Word2Vec/GloVe/FastText/BERT) & Semantic Sim
                     └─► Solves synonymy & polysemy via dense semantic representations!
```

---

# 🧠 Master Formula & Concept Cheat Sheet (Unit I)

### 1. Foundations & Text Processing (Topics 1–3)
- **IR vs. DR:** Unstructured + partial best-match + ranked (IR) vs. structured schema + exact match + deterministic (DR).
- **Synonymy** hurts **Recall**; **Polysemy** hurts **Precision**.
- **Porter Stemmer:** Fast rule-based suffix chopping (risks **over-stemming** & **under-stemming**); **Lemmatization:** POS-aware dictionary root word.

### 2. Term Weighting & Similarity (Topics 4–5)
- **Sublinear TF:** $1 + \log_{10}(\text{tf})$; **Augmented TF:** $0.5 + 0.5\frac{\text{tf}}{\max \text{tf}}$.
- **IDF:** $\log_{10}(N/\text{df}_t)$; **TF-IDF:** $\text{tf} \times \text{idf}$.
- **RSJ Probabilistic Weight:** $\ln\!\left(\frac{N - \text{df}_t + 0.5}{\text{df}_t + 0.5}\right)$ *(initial pass without feedback)*.
- **Cosine:** $\frac{\vec{x} \cdot \vec{y}}{\|\vec{x}\|\|\vec{y}\|}$; **Jaccard:** $\frac{|A \cap B|}{|A \cup B|}$; **Dice:** $\frac{2|A \cap B|}{|A| + |B|}$.
- **Cluster Hypothesis:** Closely associated docs tend to be relevant to the same requests ($K$-Means = flat $O(IKNd)$; HAC = Dendrogram $O(N^2\log N)+$).

### 3. Neural Embeddings & Semantic Similarity (Topics 6–7)
- **Word2Vec:** CBOW (context $\to$ word) & Skip-Gram (word $\to$ context, better for rare words) + Negative Sampling.
- **GloVe:** Global co-occurrence factorization; **FastText:** character $n$-grams (solves **OOV/typos**).
- **BERT:** Contextual embeddings via self-attention (solves **polysemy**).
- **Wu–Palmer (WUP):** $\frac{2 \cdot \text{depth}(\text{LCS}(c_1, c_2))}{\text{depth}(c_1) + \text{depth}(c_2)}$; **Path Sim:** $\frac{1}{L + 1}$.

---

## 📝 Unit I Mini Quiz (6 Mixed Exam & Numerical Questions)

1. *(Topic 1)* Why is an Information Retrieval system evaluated with **Precision & Recall** instead of strict binary **Pass/Fail correctness** like an SQL database?
2. *(Topic 3–4)* Given $N = 1{,}000$, $\text{df}_t = 10$, and $\text{tf}_{t,d} = 10$, compute **Log-Scaled TF-IDF** weight $(1 + \log_{10} \text{tf}) \times \log_{10}(N / \text{df}_t)$.
3. *(Topic 3)* Give one example of **Over-stemming** and state whether it lowers Precision or Recall.
4. *(Topic 5)* Given sets $A$ (`|A|=4`) and $B$ (`|B|=4`) sharing **2** elements ($|A \cap B| = 2$), compute **Jaccard** and **Dice** similarities.
5. *(Topic 6)* Which embedding model solves **Out-of-Vocabulary (OOV)** words using subword character $n$-grams, and which solves **polysemy**?
6. *(Topic 7)* Two WordNet synsets $c_1, c_2$ both sit at **depth 5**, and their Least Common Subsumer sits at **depth 4**. Compute **Wu–Palmer similarity**.

---

### Mini Quiz — Complete Answer Key

1. Because IR operates on ambiguous natural-language queries over unstructured text where **relevance is subjective and graded**, so systems return ranked partial matches evaluated by Precision, Recall, MAP, and NDCG rather than exact binary table rows.
2. $\text{wf} = 1 + \log_{10}(10) = 1 + 1 = 2$; $\text{idf} = \log_{10}(1000/10) = \log_{10}(100) = 2 \implies w = 2 \times 2 = \mathbf{4.0}$.
3. Merging `"university"` and `"universe"` $\to$ `"univers"` (or `"police"`/`"policy"` $\to$ `"polic"`). Creates false matches, lowering **Precision**.
4. $|A \cup B| = 4 + 4 - 2 = 6$. **Jaccard** $= 2/6 \approx \mathbf{0.333}$; **Dice** $= \frac{2(2)}{4 + 4} = 4/8 = \mathbf{0.500}$.
5. **FastText** solves OOV words/typos via character $n$-grams; **BERT / Transformers** solve polysemy via context-dependent self-attention.
6. $\text{Sim}_{\text{WUP}} = \frac{2 \times 4}{5 + 5} = \frac{8}{10} = \mathbf{0.800}$.

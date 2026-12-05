# Unit III • Topic 6: Cross-Language Information Retrieval (CLIR)

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Suppose you speak only **English** and type `"climate change solutions"`, while the best research report on that topic was written in **Spanish** or **Japanese**!
In normal search, English words never match Spanish words (`"climate"` $\ne$ `"cambio"`).
**Cross-Language Information Retrieval (CLIR)** bridges the language barrier so a query in Language A finds relevant documents written in Language B—either by translating the query into Language B, translating all documents into Language A, or mapping **all languages onto one shared universal meaning map**!

### Deeper Technical Level
**CLIR** retrieves documents written in a target language $L_D$ in response to a user query written in a different source language $L_Q$ ($L_Q \ne L_D$). (Compare with **Multilingual IR**, where queries and collections span many languages simultaneously.)
CLIR systems must solve **lexical barrier crossing**, **translation ambiguity**, **Out-of-Vocabulary (OOV) named entities**, and **cross-lingual scoring calibration**.

---

## 2. Three Architectural Paradigms for CLIR

| Approach | How It Works | Pros | Cons |
| :--- | :--- | :--- | :--- |
| **1. Query Translation** *(Most Common Classical)* | Translate short query $q$ from $L_Q \to L_D$ at query time, search $L_D$ index | Fast, tiny storage (1 index per doc language) | Short queries lack context $\to$ **translation ambiguity**! |
| **2. Document Translation** | Machine-translate entire corpus $L_D \to L_Q$ offline during indexing | Rich full-sentence context gives accurate MT | **Massive compute & storage** (must re-translate for every query language!) |
| **3. Interlingual / Multilingual Dense Space** *(Modern)* | Encode $L_Q$ and $L_D$ into **one shared vector space** (mBERT, XLM-R, LaBSE, BGE-M3) | Zero explicit MT step; matches cross-lingual synonyms naturally | Needs heavy multilingual pre-training; weak on rare exact names |

*(Note: **Hybrid CLIR** combines Query Translation + BM25 with Multilingual Dense Retrieval via RRF for maximum accuracy!)*

---

## 3. Translation Challenges & Solutions (Exam Core!)

### A. Translation Ambiguity & Structured Query Translation
- **The Problem:** Bilingual dictionary translates English `"bank"` into Spanish `{"banco" (finance), "orilla" (riverbank)}`. Naive `OR` mixing all senses causes severe **query drift**!
- **Solutions:**
  1. **Parallel Corpus Statistical Translation (IBM Models / Neural MT):** Uses phrase context (`"river bank"` $\to$ `"orilla del río"`).
  2. **Structured Query (Pirkola's Synonymous Grouping):** Treats all translations of one query term as a *single combined pseudo-term* (summing their term frequencies and merging postings first!) instead of letting a frequent wrong translation hijack IDF!
  3. **Pre- and Post-Translation PRF (Query Expansion):** Expand query in $L_Q$ first to add disambiguating context, translate, then apply PRF again in $L_D$!

### B. Out-of-Vocabulary (OOV) Proper Nouns & Transliteration
Dictionaries rarely contain breaking person names, brands, or new drugs (`"ChatGPT"`, `"Pune"`).
- **Cognates:** Words sharing spelling roots across languages (`"university"` / `"universidad"`, `"information"` / `"información"`).
- **Machine Transliteration:** Maps phonetic spellings across scripts (`"Obama"` $\leftrightarrow$ Hindi `ओबामा` / Arabic `أوباما` / Japanese `オバマ`).

---

## 4. Step-by-Step Worked Examples

### Example 1: Pirkola Structured Query Weighting Intuition
Suppose English query `"bank"` translates to Spanish `banco` ($\text{df}=5000$) and `orilla` ($\text{df}=200$):
- **Naive Unstructured Query (`banco OR orilla`):** Gives huge IDF boost to rare `orilla` and low IDF to `banco`, distorting relevance!
- **Pirkola Structured Sum:** Combines their posting sets into one logical synset `#syn(banco, orilla)` with merged $\text{df} = |D_{\text{banco}} \cup D_{\text{orilla}}|$ so common and rare translations share one unified IDF weight!

### Example 2: Multilingual Dense Embedding CLIR (Zero-Translation Match)
A shared multilingual encoder (**LaBSE / BGE-M3**) maps English query and Spanish documents into normalized 2D vectors:
- English Query `"renewable energy"`: $\vec{q}_{\text{EN}} = (0.8, 0.6)$
- Spanish Doc 1 `"energía renovable"`: $\vec{d}_{1,\text{ES}} = (0.6, 0.8)$
- Spanish Doc 2 `"fútbol español"`: $\vec{d}_{2,\text{ES}} = (-0.6, 0.8)$

**Compute Cross-Lingual Cosine Similarity:**
- $\cos(\vec{q}_{\text{EN}}, \vec{d}_{1,\text{ES}}) = 0.8(0.6) + 0.6(0.8) = 0.48 + 0.48 = \mathbf{0.96}$ ✅
- $\cos(\vec{q}_{\text{EN}}, \vec{d}_{2,\text{ES}}) = 0.8(-0.6) + 0.6(0.8) = -0.48 + 0.48 = \mathbf{0.00}$ ❌

Doc 1 ranks #1 despite sharing **zero identical surface words**!

---

## 5. Quick Revision Bullets
- **CLIR** matches queries in language $L_Q$ against documents in a different language $L_D$.
- **Query Translation** is lightweight and scalable but suffers from **short-query ambiguity**; **Document Translation** gives better MT context at huge storage/compute cost.
- **Pirkola's Structured Query** merges all translations of a term under one unified $\text{df}$/IDF so rare wrong senses don't distort BM25.
- **Transliteration** handles OOV named entities across different writing scripts.
- **Multilingual Dense Embeddings (mBERT, XLM-R, LaBSE, BGE-M3)** project all languages into one shared vector space for direct cross-lingual retrieval.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Compare Query Translation vs. Document Translation in CLIR across compute cost, storage, and translation quality.**
- **Answer:** **Query Translation** stores only the native $L_D$ index and translates 2–4 query words on the fly (cheap storage, fast), **but** short queries lack context so translation ambiguity hurts precision. **Document Translation** gives Neural MT full paragraphs for clean disambiguation, **but** requires storing and indexing a separate translated copy of the whole corpus for every supported query language.

**Q2. How do Multilingual Dense Encoders (like LaBSE or BGE-M3) avoid the cascaded error of "Translate-then-Search"?**
- **Answer:** Instead of running an external MT translator (where one bad lexical choice ruins downstream BM25), multilingual contrastive models map semantically equivalent phrases across 100+ languages directly to nearby vectors in one shared embedding space, preserving soft semantic overlap across languages.

**Q3. Why is Machine Transliteration critical in CLIR alongside bilingual dictionaries?**
- **Answer:** Bilingual dictionaries miss proper nouns, new startups, people's names, and technical acronyms. **Transliteration** maps the *phonetic pronunciation* of unseen names across different scripts (e.g., English $\leftrightarrow$ Devanagari/Arabic/Cyrillic) so named-entity queries still match foreign news articles.

---

### Practical / Problem-Solving Question & Solution

**Q4. In a CLIR system translating French query `"avocat"` (ambiguous: *lawyer* OR *avocado*) into English:**
Suppose English corpus ($N = 10{,}000$) has $\text{df}(\text{lawyer}) = 1{,}000$ and $\text{df}(\text{avocado}) = 100$.
- **(a)** Compute separate $\text{idf} = \log_{10}(N / \text{df})$ values if treated as separate unstructured terms (`lawyer OR avocado`).
- **(b)** Assuming disjoint document sets ($\text{df}_{\text{union}} = 1{,}100$), compute Pirkola's unified structured $\text{idf}$. Explain why separate IDFs distort scoring!

**Step-by-Step Solution:**
- **(a) Separate IDFs:**
  - $\text{idf}(\text{lawyer}) = \log_{10}(10000 / 1000) = \log_{10}(10) = \mathbf{1.000}$
  - $\text{idf}(\text{avocado}) = \log_{10}(10000 / 100) = \log_{10}(100) = \mathbf{2.000}$
- **(b) Pirkola Unified IDF:**
  - $\text{idf}_{\text{union}} = \log_{10}(10000 / 1100) = \log_{10}(9.091) \approx \mathbf{0.959}$
- **Explanation:** Under naive `OR`, the rarer word `"avocado"` gets **2× the IDF weight** of `"lawyer"`, forcing documents about guacamole to outrank legal articles even if `"lawyer"` was the user's intended sense! Pirkola's unified synset IDF eliminates that unfair rarity bias.

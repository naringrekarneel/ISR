# Unit I • Topic 3: Text Processing — Tokenization, Stemming & Lemmatization

## 1. Simple Explanation

### ELI5 (Intuitive Level)
Before you file messy handwritten notes into a neat encyclopedia, you clean them up:
- **Tokenization:** Chop a sentence into individual words (*"Dr. Lee's AI-model"* $\to$ what should stay glued together vs. split?).
- **Stop-Word Removal:** Toss out ultra-common glue words like `"the"`, `"is"`, `"and"` that don't reveal the topic.
- **Stemming:** Use a quick pair of scissors to chop off word endings (`"running"`, `"runs"`, `"runner"` $\to$ `"run"`, though sometimes it clumsily chops `"university"` $\to$ `"univers"`!).
- **Lemmatization:** Look up the **real dictionary base word** using grammar context (`"better"` $\to$ `"good"`, `"mice"` $\to$ `"mouse"`).

### Deeper Technical Level
**Text Preprocessing** (Lexical Analysis & Normalization) transforms raw character sequences into canonical **index terms** to boost **Recall** (merging morphological variants) and compress the index vocabulary, while carefully preserving **Precision**.

---

## 2. Real-World Intuition & Challenges

- **Tokenization Edge Cases (Why `text.split(" ")` Fails!):**
  - **Punctuation & Abbreviations:** `"U.S.A."`, `"Ph.D."`, `"3.14"`, `"C++"` — naive dot-splitting destroys acronyms and decimals!
  - **Apostrophes:** `"O'Neill"`, `"student's"`, `"don't"` (contracted words vs. possessives).
  - **Hyphens:** `"state-of-the-art"`, `"co-operate"`, `"hold-up"` — split into 1 token or multiple tokens?
  - **Whitespace-free languages:** Chinese/Japanese/Thai have no spaces between words, requiring **word segmentation** or **character n-grams**.
- **Precision vs. Recall Trade-off of Normalization:**
  - Lowercasing `"US"` $\to$ `"us"` merges **U.S.** with the pronoun **us** (hurts Precision!).
  - Removing stop words shrinks index size, **but** breaks phrases like **`"to be or not to be"`** or **`"The Who"`**! *(Modern engines keep stop words in positional indexes and compress them heavily instead!)*

---

## 3. Techniques, Algorithms & Comparisons

### A. Core Preprocessing Steps
1. **Tokenization:** Segment character stream into discrete **tokens** (then normalize equivalence classes into **terms**).
2. **Case-Folding:** Lowercase text (e.g., `"Retrieval"` $\to$ `"retrieval"`), optionally preserving all-caps acronyms (`"AIDS"`, `"IT"`).
3. **Stop-Word Removal:** Filter highest-frequency closed-class words (`the, is, at, which, on`) using a stop list (justified by **Zipf's Law**).

### B. Stemming (Heuristic Suffix Stripping)
Crude rule-based chopping of prefixes/suffixes without knowing Part-of-Speech (POS) or dictionary meanings:
- **Porter Stemmer (Most Famous!):** Uses 5 sequential phases of deterministic suffix-rewrite rules based on **consonant–vowel measure $m$** (`[C](VC)^m[V]`):
  - Step 1a: `caresses → caress`, `ponies → poni`, `cats → cat`
  - Step 1b: `(*v*)ing → ""` (`walking → walk`, `sing → sing` because `s` lacks a vowel before `ing`!)
  - Step 2–5: `relational → relate`, `generalizations → general`
- **Two Classic Stemming Errors:**
  1. **Over-stemming (False Positive merge — hurts Precision):** Unrelated words chop to the same stem (`"university"` & `"universe"` $\to$ `"univers"`!).
  2. **Under-stemming (False Negative miss — hurts Recall):** Related words fail to merge (`"alumnus"` & `"alumni"`, `"ran"` & `"run"`).

### C. Lemmatization (Morphological Dictionary Analysis)
Uses **vocabulary + morphological analysis + Part-of-Speech (POS) tags** to return the valid dictionary headword (**lemma**):
- Requires POS tagging first! Look at `"saw"`:
  - Verb: *"I **saw** a bird"* $\to$ lemma **`"see"`**
  - Noun: *"Use a **saw**"* $\to$ lemma **`"saw"`**
- Handles irregular forms cleanly: `"was/were" → "be"`, `"geese" → "goose"`, `"better" → "good"`.

### D. Stemming vs. Lemmatization (Top Exam Question!)
| Dimension | Stemming (e.g., Porter, Snowball) | Lemmatization (e.g., WordNet / spaCy) |
| :--- | :--- | :--- |
| **Mechanism** | Fast heuristic suffix stripping rules | Dictionary lookup + POS morphological analysis |
| **Output** | May **not** be a real word (`"studi"`, `"univers"`) | Always a valid **dictionary lemma** (`"study"`, `"universe"`) |
| **Irregular Words** | Fails (`"ran"` vs `"run"`, `"good"` vs `"better"`) | **Handles accurately** (`"better" → "good"`) |
| **Speed** | **Very Fast** (microseconds, zero ML/POS model) | Slower (needs POS tagger + lexicon lookup) |
| **Primary IR Effect** | Increases Recall aggressively; risks over-stemming | Cleaner Precision; preserves semantic validity |

---

## 4. Step-by-Step Worked Example

Process this raw sentence:
> **`"The researchers' AI-driven models were running better experiments in 2026."`**

1. **Tokenization & Punctuation Cleanup:**
   `["The", "researchers", "AI", "driven", "models", "were", "running", "better", "experiments", "in", "2026"]`
   *(Wait: hyphenated `"AI-driven"` splits into `AI`, `driven` or stores both; apostrophe stripped from `"researchers'"`.)*
2. **Case-Folding:**
   `["the", "researchers", "ai", "driven", "models", "were", "running", "better", "experiments", "in", "2026"]`
3. **Stop-Word Removal** *(remove `the, were, in`)*:
   `["researchers", "ai", "driven", "models", "running", "better", "experiments", "2026"]`
4. **Compare Stemming vs. Lemmatization on Remaining Tokens:**
   | Token | Porter Stemmer Output | Lemmatizer (with POS) Output |
   | :--- | :--- | :--- |
   | `researchers` | `research` | `researcher` |
   | `driven` | `driven` | `drive` |
   | `models` | `model` | `model` |
   | `running` | `run` | `run` |
   | `better` | `better` | `good` *(or `well`)* |
   | `experiments` | `experi` *(not a real word!)* | `experiment` |

Notice how **Porter Stemmer** merges `"researchers"` with `"research"` (`experi` loses readability), whereas **Lemmatization** preserves valid dictionary words (`researcher`, `drive`, `good`, `experiment`).

---

## 5. Quick Revision Bullets
- **Tokenization** splits raw text into tokens; regex/rule-based tokenizers must carefully preserve abbreviations, decimals, and code tokens.
- **Stop-word removal** shrinks raw index size, though modern engines keep stop words in positional indexes to preserve exact phrase queries (`"to be or not to be"`).
- **Stemming (Porter)** uses fast suffix-chopping rules; risks **over-stemming** (reduces Precision) and **under-stemming** (reduces Recall).
- **Lemmatization** uses POS tags + vocabulary lookup to return valid dictionary root words (**lemmas**), handling irregular forms cleanly at higher CPU cost.
- Both documents and queries must use the **exact same normalization pipeline**!

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Differentiate Over-stemming and Under-stemming with one example each, and state how each affects Precision and Recall.**
- **Answer:** **Over-stemming** chops too aggressively, merging unrelated words into one stem (e.g., `"policy"` and `"police"` $\to$ `"polic"`), creating false matches and hurting **Precision**. **Under-stemming** fails to strip enough suffixes, leaving related variants unmerged (e.g., `"acquire"` vs. `"acquisition"`), causing missed documents and hurting **Recall**.

**Q2. Why do modern web search engines often skip aggressive stop-word removal during indexing?**
- **Answer:** Removing stop words breaks exact phrase queries (`"flights to London"` vs. `"flights from London"`, `"to be or not to be"`, `"The Who"`). With modern d-gap/VB index compression and query-term pruning, storing stop words costs very little while preserving exact phrase semantics.

**Q3. Why does a Lemmatizer need a Part-of-Speech (POS) tagger to resolve words like "meeting" or "leaves"?**
- **Answer:** A word's base lemma depends on its grammatical role: as a **noun**, `"leaves"` lemmatizes to **`"leaf"`** and `"meeting"` stays **`"meeting"`**; as a **verb**, `"leaves"` lemmatizes to **`"leave"`** and `"meeting"` to **`"meet"`**. Without POS tags, dictionary lookup cannot pick the right root.

---

### Practical / Problem-Solving Question & Solution

**Q4. Given two sentences:**
- **S1:** `"Dogs were chasing cats aggressively."`
- **S2:** `"A dog chased the cat with aggression."`

**(a)** Show the token lists after lowercasing and removing stop words `{a, the, were, with}`.
**(b)** Compare how a **Porter Stemmer** vs. a **WordNet Lemmatizer** matches `(chasing, chased)` and `(aggressively, aggression)` between S1 and S2.

**Step-by-Step Solution:**
- **(a) After lowercasing & stop-word removal:**
  - **S1:** `["dogs", "chasing", "cats", "aggressively"]`
  - **S2:** `["dog", "chased", "cat", "aggression"]`
- **(b) Stemmer vs. Lemmatizer comparison:**
  - **Porter Stemmer:**
    - `dogs`, `dog` $\to$ `dog` (matches ✅)
    - `cats`, `cat` $\to$ `cat` (matches ✅)
    - `chasing`, `chased` $\to$ `chase` (matches ✅)
    - `aggressively` $\to$ `aggress`, `aggression` $\to$ `aggress` (cross-POS match ✅!)
  - **Lemmatizer (preserving POS):**
    - `dogs`, `dog` $\to$ `dog` (matches ✅)
    - `cats`, `cat` $\to$ `cat` (matches ✅)
    - `chasing` (V), `chased` (V) $\to$ `chase` (matches ✅)
    - `aggressively` (ADV) $\to$ `aggressively` vs. `aggression` (N) $\to$ `aggression` (**does NOT merge** across POS categories unless derivationally linked!).
  - *Insight:* Stemming boosts Recall across parts of speech (`aggressively` $\leftrightarrow$ `aggression`), while Lemmatization stays stricter within POS!

# Unit V • Topic 3: Web Mining & SEO Signals

## 1. Simple Explanation

### ELI5 (Intuitive Level)
- **Web Mining** is how search engines read the messy internet to extract hidden gold: what words are on a page (**Content**), who links to whom (**Structure**), and how real visitors behave (**Usage**).
- **SEO (Search Engine Optimization) Signals** are the clues website owners tune—like clear titles, fast loading speed, and earning trustworthy backlinks—so a search engine understands the page and ranks it higher honestly (**White-Hat SEO**) rather than tricking the system (**Black-Hat SEO**).

### Deeper Technical Level
**Web Mining** applies data mining and machine learning to discover useful patterns across web resources, split into three branches: **Web Content Mining**, **Web Structure Mining**, and **Web Usage Mining**.
Search engines translate signals extracted from all three branches into ranking features (used in BM25F, PageRank, and Learning to Rank), forming the basis of modern **SEO signals**: **On-Page**, **Off-Page**, **Technical**, and **Behavioral**.

---

## 2. Real-World Intuition & Exam Context

- **Why Multi-Field Weighting Matters (BM25F):** A word matching inside a page's **`<title>`** or **`<h1>`** carries far more topical signal than matching once in a sidebar footer. Search engines assign separate field weights (`w_title > w_anchor > w_h1 > w_body`).
- **White-Hat vs. Black-Hat SEO (Crucial Distinction!):**
  - **White-Hat SEO:** Follows search quality guidelines—helpful content, clean semantic HTML, fast page speed, structured schema, natural editorial backlinks.
  - **Black-Hat SEO:** Violates guidelines to manipulate rankings—keyword stuffing, hidden text, cloaking, link farms, doorway pages (covered in Topic 4!).

---

## 3. Taxonomy, Key Signals & Formulas

### A. Three Pillars of Web Mining (Exam Core Table!)
| Branch | Data Analyzed | Key Techniques | Search Engine Output |
| :--- | :--- | :--- | :--- |
| **Web Content Mining** | Text, HTML DOM, images, JSON-LD metadata | NLP, TF-IDF, topic clustering, entity extraction | Topical relevance, featured snippets, Knowledge Graph facts |
| **Web Structure Mining** | Hyperlink graph & site hierarchy | PageRank, HITS, anchor text analysis | Authority, trust, site importance |
| **Web Usage Mining** | Server logs, clickstreams, dwell time, sessions | Sequential pattern mining, click models | Satisfaction signals, query suggestions, CTR features |

### B. Major SEO Signal Categories
1. **On-Page Signals (Content & HTML Structure):**
   - `<title>` tag, `<h1>`/`<h2>` hierarchy, clean descriptive URL slug (`/isr/pagerank-guide`).
   - **Keyword Density** (healthy topical focus vs. unnatural stuffing):
     $$\text{Keyword Density} = \frac{\text{Keyword Occurrences}}{\text{Total Word Count}} \times 100\%$$
   - **Structured Data (`Schema.org` / JSON-LD):** Helps engines extract rich results (star ratings, FAQs, recipes, prices).
   - **Duplicate Canonicalization (`<link rel="canonical">`):** Prevents splitting link equity across duplicate URLs.
2. **Off-Page Signals (External Authority):**
   - **Backlink Quality & Topical Relevance** (1 link from `mit.edu` outweighs 1,000 random directory links).
   - **Anchor Text Diversity:** Natural mix of branded, exact-match, and generic anchors.
   - `rel="nofollow"` / `rel="sponsored"` attributes (tell crawlers not to pass endorsement rank!).
3. **Technical & UX Signals (Core Web Vitals):**
   - **LCP (Largest Contentful Paint):** Loading speed ($\le 2.5\text{ s}$ good).
   - **INP (Interaction to Next Paint):** Interactivity responsiveness.
   - **CLS (Cumulative Layout Shift):** Visual stability (page doesn't jump while loading).
   - **HTTPS security** & **Mobile-friendliness** (mobile-first indexing).
4. **Behavioral / Usage Signals:** High dwell time, low pogo-sticking, branded search demand.

### C. Multi-Field Scoring Intuition (BM25F Concept)
Instead of treating a web page as one flat bag of words, weight term frequencies by HTML field $f \in \{\text{title}, \text{anchor}, \text{body}\}$:
$$\widetilde{\text{tf}}_{t,d} = \sum_{f} w_f \cdot \frac{\text{tf}_{t,d,f}}{1 - b_f + b_f \frac{|d_f|}{\text{avgdl}_f}}$$
before applying BM25 saturation!

---

## 4. Step-by-Step Worked Example

### Auditing Two Competing Pages for Query `"vector search"`
- **Page A (600 words):** `"vector search"` appears 9 times in body, **once in `<title>`**, **once in `<h1>`**, has **12 authoritative backlinks**, LCP = **1.8 s**, HTTPS enabled.
- **Page B (400 words):** `"vector search"` appears **48 times** in body, missing from `<h1>`, has **2 low-quality backlinks**, LCP = **4.2 s**, no canonical tag.

**Step 1: Compute Keyword Density**
- **Page A:** $\frac{9}{600} \times 100\% = \mathbf{1.5\%}$ *(natural, healthy coverage)*.
- **Page B:** $\frac{48}{400} \times 100\% = \mathbf{12.0\%}$ *(clear keyword stuffing—spam red flag!)*.

**Step 2: Evaluate Multi-Signal Profile**
- **On-Page & Content Mining:** Page A puts the concept prominently in `<title>` and `<h1>` with clean density (`1.5%`).
- **Structure Mining (Off-Page):** Page A holds 12 authoritative backlinks vs. 2 weak links.
- **Usage & Technical:** Page A loads fast (`1.8 s < 2.5 s`), whereas Page B fails Core Web Vitals (`4.2 s`), hurting user dwell time.
- **Outcome:** Page A dominates across Content, Structure, and Usage signals; Page B risks a **spam demotion**.

---

## 5. Quick Revision Bullets
- **Web Mining** has 3 branches: **Content** (text/DOM), **Structure** (hyperlink graph), and **Usage** (clickstreams/logs).
- **BM25F** weights matches in **`<title>`** and **anchor text** higher than matches buried in body text.
- **On-Page SEO** = titles, headings, Schema.org, canonical tags, natural keyword density; **Off-Page SEO** = quality backlinks + natural anchor text.
- **Technical SEO** relies on **HTTPS**, **mobile-first indexing**, and **Core Web Vitals (LCP, INP, CLS)**.
- **White-Hat** optimizes for human readability and authority; **Black-Hat** uses deceptive manipulation.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. Differentiate Web Content Mining, Web Structure Mining, and Web Usage Mining with one concrete IR feature produced by each.**
- **Answer:**
  - **Web Content Mining** analyzes page text, HTML tags, and structured markup $\to$ produces **BM25F field scores / entity tags**.
  - **Web Structure Mining** analyzes hyperlinks and domain graphs $\to$ produces **PageRank / HITS / anchor text signals**.
  - **Web Usage Mining** analyzes server logs, clicks, and dwell times $\to$ produces **click-through satisfaction and query suggestion signals**.

**Q2. What is the purpose of `<link rel="canonical">` in Technical SEO and Indexing?**
- **Answer:** The **canonical tag** tells search engines which single URL is the authoritative master version when identical or near-duplicate content exists across multiple URLs (e.g., `?sort=price` or UTM tracking links), consolidating backlink PageRank into one URL and saving crawl budget.

**Q3. Why did search engines move from simple body-text TF to multi-field scoring (like BM25F) plus Usage & Core Web Vitals signals?**
- **Answer:** Body-text TF alone is easily gamed by repeating keywords and ignores page quality. Weighting semantic fields (`<title>`, `<h1>`, anchor text) captures page focus, while Core Web Vitals and behavioral dwell signals verify that real humans actually enjoy loading and reading the page.

---

### Practical / Problem-Solving Question & Solution

**Q4. Given a simplified field-weighted pseudo-TF formula $\widetilde{\text{tf}} = 4 \cdot \text{tf}_{\text{title}} + 2 \cdot \text{tf}_{\text{h1}} + 1 \cdot \text{tf}_{\text{body}}$ (capped at $\widetilde{\text{tf}} \le 15$ to resist stuffing), score two 500-word pages for the term `"pagerank"`:**
- **Page 1:** `tf_title = 1`, `tf_h1 = 1`, `tf_body = 6`
- **Page 2:** `tf_title = 0`, `tf_h1 = 0`, `tf_body = 40`
Also compute each page's **keyword density** in the body.

**Step-by-Step Solution:**
- **Page 1:**
  - $\widetilde{\text{tf}}_1 = 4(1) + 2(1) + 1(6) = 4 + 2 + 6 = \mathbf{12}$ (within cap $\le 15$).
  - Body keyword density $= \frac{6}{500} \times 100\% = \mathbf{1.2\%}$ (healthy).
- **Page 2:**
  - Raw $\widetilde{\text{tf}}_2 = 4(0) + 2(0) + 1(40) = 40 \xrightarrow{\text{capped at } 15} \mathbf{15}$ (and triggers stuffing penalty!).
  - Body keyword density $= \frac{40}{500} \times 100\% = \mathbf{8.0\%}$ (spammy keyword stuffing).
- **Takeaway:** Without field weights and stuffing caps/penalties, Page 2's 40 body repeats would unfairly crush Page 1 despite lacking `"pagerank"` in its title or main heading!

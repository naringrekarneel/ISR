# Unit V • Topic 4: Spam Detection & Misinformation Retrieval

## 1. Simple Explanation

### ELI5 (Intuitive Level)
- **Web Spam** is like cheaters stuffing fake coupons or hiring fake fans so a bad restaurant shows up #1 on Maps: writing invisible keywords, building fake websites that all link to each other (**Link Farms**), or showing one clean page to the Google spider and a scam ad page to humans (**Cloaking**).
- **Misinformation Retrieval** goes one step deeper: a page can look super clean, fast, and popular—yet tell **convincing lies** (fake medical cures, fabricated quotes). Fact-checking systems extract claims, hunt down trustworthy evidence, and check whether reliable sources **Support** or **Refute** the claim!

### Deeper Technical Level
**Adversarial Information Retrieval** defends search quality against two threats:
1. **Web Spam (Spamdexing):** Deliberate manipulation of content or link topology to achieve undeserved ranking boosts—detected via **TrustRank**, **Anti-TrustRank**, **SpamMass**, and content/DOM classifiers.
2. **Misinformation & Disinformation Retrieval:** Identifying false, misleading, or unverified claims using **Automated Fact-Checking Pipelines** (Claim Detection $\to$ Evidence Retrieval $\to$ Stance/NLI Verification) and **Source Credibility Modeling**.

---

## 2. Taxonomy of Web Spam & Misinformation

### A. Web Spam Categories (Must-Know Exam Classification!)
1. **Content Spam (Term Spam):**
   - **Keyword Stuffing:** Unnatural repetition of trending terms.
   - **Hidden Text / Tiny Links:** White text on white background, `display:none`, or off-screen CSS positioning.
   - **Content Scraping / AI Spinning:** Mass-generating low-value stitched pages purely to capture ad clicks.
2. **Link Spam:**
   - **Link Farms:** Dense networks of fake sites interlinking exclusively to boost each other's PageRank.
   - **Comment / Forum / Wiki Spam:** Automated bots dropping links across unmoderated comment sections.
   - **Paid Link Schemes / PBNs (Private Blog Networks).**
3. **Cloaking & Redirection:**
   - **Cloaking:** Returning clean, keyword-rich HTML when `User-Agent == Googlebot`, while serving malware/gambling/ads to human browsers!
   - **Doorway Pages & Sneaky Redirects:** JavaScript/meta-refresh redirects funneling search visitors to unrelated commercial pages.

### B. Misinformation vs. Disinformation
- **Misinformation:** False or inaccurate information shared *without* malicious intent.
- **Disinformation:** Deliberately fabricated or manipulated information spread to deceive (propaganda, health scams, deepfake hoaxes).

---

## 3. Algorithms, Pipelines & Formulas

### A. Link-Spam Detection Algorithms
1. **TrustRank (Gyöngyi et al., 2004):**
   Exploits the principle of **approximate isolation of good pages** (*good sites rarely link to spam sites*).
   - Humans manually select a small **Good Seed Set $S$** (e.g., `.edu`, `.gov`, reputable encyclopedias).
   - Propagate trust like biased/personalized PageRank (teleporting *only* to seeds $\vec{s}$):
     $$\vec{t} = \alpha \, T \, \vec{t} + (1 - \alpha) \, \vec{s}$$
   - Pages many hops away from $S$ receive near-zero TrustRank!
2. **Anti-TrustRank:** Propagates **distrust** backward along incoming links starting from known **Spam Seeds** (pages pointing *to* spam farms are probably spammy themselves!).
3. **SpamMass:** Measures what fraction of a page $u$'s PageRank comes from **untrusted** link sources rather than trusted seeds:
   $$\text{SpamMass}(u) = \frac{PR(u) - PR_{\text{trusted}}(u)}{PR(u)} = 1 - \frac{PR_{\text{trusted}}(u)}{PR(u)}$$
   - **$\text{SpamMass} \approx 1$:** Almost all PageRank comes from untrusted nodes $\implies$ **Link Spam!**
   - **$\text{SpamMass} \approx 0$:** Backed heavily by trusted seeds $\implies$ **Legitimate Authority!**

### B. Content Spam & Cloaking Detection
- **Content Features:** Abnormal word-length distributions, fraction of visible text in anchor tags, high compression redundancy, abrupt topic entropy shifts.
- **Cloaking Detection:** Crawl the same URL twice—once as `Googlebot` and once as a regular residential browser—and flag large DOM/shingle divergence!

### C. Automated Fact-Checking & Misinformation Pipeline
1. **Claim Detection:** Identify check-worthy factual assertions inside text/social posts.
2. **Evidence Retrieval:** Query trusted knowledge bases/corpora (Wikipedia, PubMed, verified news) using BM25 + Dense Retrieval to fetch top-$k$ candidate evidence passages.
3. **Stance Detection / Veracity Verification (NLI):** Classify `(Claim, Evidence)` as **`SUPPORTS`**, **`REFUTES`**, or **`NOT ENOUGH INFO (NEI)`** (e.g., FEVER benchmark).
4. **Source Credibility Graph:** Combine domain authority, author E-E-A-T, retraction history, and cross-source corroboration.

---

## 4. Step-by-Step Worked Example (SpamMass Calculation)

Suppose two sites both manage to reach the exact same global **PageRank = `0.020`**:
- **Site $u$** (a hidden link farm boosted by 500 fake blogs): TrustRank-only contribution from good seeds is $PR_{\text{trusted}}(u) = 0.002$.
- **Site $v$** (a university research lab cited by `.edu` and `.gov` hubs): TrustRank-only contribution is $PR_{\text{trusted}}(v) = 0.016$.

**Step 1: Compute SpamMass for Site $u$**
$$\text{SpamMass}(u) = \frac{0.020 - 0.002}{0.020} = \frac{0.018}{0.020} = \mathbf{0.90}$$
*(90% of Site $u$'s rank comes from untrusted neighborhoods → **Flagged as Link Spam!**)*

**Step 2: Compute SpamMass for Site $v$**
$$\text{SpamMass}(v) = \frac{0.020 - 0.016}{0.020} = \frac{0.004}{0.020} = \mathbf{0.20}$$
*(80% of Site $v$'s rank flows directly from trusted seeds → **Legitimate Site!**)*

*(Note: Why filter SpamMass only on pages with relatively high $PR$? Because tiny innocent personal blogs with $PR \approx 0$ naturally sit far from `.edu` seeds too!)*

---

## 5. Quick Revision Bullets
- **Web Spam** splits into **Content Spam** (keyword stuffing, hidden text), **Link Spam** (link farms, PBNs), and **Cloaking / Doorways**.
- **Cloaking** serves one page to search crawlers and a different page to real users—caught via multi-agent browser/bot DOM diffing.
- **TrustRank** propagates trust forward from vetted **good seeds**; **Anti-TrustRank** propagates distrust backward from **spam seeds**.
- **SpamMass** $= \frac{PR(u) - PR_{\text{trusted}}(u)}{PR(u)}$ identifies high-PageRank pages propped up by untrusted link farms.
- **Misinformation retrieval** follows: **Claim Extraction $\to$ Evidence Retrieval $\to$ NLI Stance Verification (`Supports`/`Refutes`/`NEI`)**.

---

## 6. Practice Questions & Complete Solutions

### Conceptual Questions & Answers

**Q1. What core assumption about the web graph makes TrustRank work?**
- **Answer:** TrustRank relies on the **approximate isolation of good pages**: reputable, curated websites (like `.edu`, `.gov`, or major encyclopedias) rarely link directly to spam farms. While spam sites may link *to* good sites, trust flows only along **outgoing** edges from good seeds, leaving spam clusters isolated from trust mass.

**Q2. Why shouldn't a search engine blindly penalize every page that has a high SpamMass score?**
- **Answer:** Newly published or niche legitimate pages (e.g., a small hobby blog) naturally have few links from major `.edu`/`.gov` seeds, giving them a high relative SpamMass ratio despite having tiny overall PageRank. SpamMass is therefore applied primarily to pages with **high absolute PageRank** that look suspiciously well-ranked without trusted backing.

**Q3. Contrast Cloaking vs. Doorway Pages, and explain how crawlers detect Cloaking.**
- **Answer:** **Cloaking** inspects the requester's `User-Agent`/IP to serve clean SEO text to bots and spam/ads to human visitors at the *same* URL. **Doorway pages** are low-quality keyword-stuffed pages visible to everyone that immediately redirect visitors to another commercial site. Crawlers detect cloaking by fetching the URL as both a **search bot** and a **normal browser** and measuring DOM/content similarity.

---

### Practical / Problem-Solving Question & Solution

**Q4. Given global PageRank and Trusted-Seed PageRank for two high-rank domains:**
- **Domain X:** $PR(X) = 0.040$, $PR_{\text{trusted}}(X) = 0.004$
- **Domain Y:** $PR(Y) = 0.030$, $PR_{\text{trusted}}(Y) = 0.024$

Compute **$\text{SpamMass}(X)$** and **$\text{SpamMass}(Y)$**. If the spam flag threshold is $\text{SpamMass} \ge 0.75$, which domain is flagged?

**Step-by-Step Solution:**
- **Domain X:**
  $$\text{SpamMass}(X) = \frac{0.040 - 0.004}{0.040} = \frac{0.036}{0.040} = \mathbf{0.90}$$
- **Domain Y:**
  $$\text{SpamMass}(Y) = \frac{0.030 - 0.024}{0.030} = \frac{0.006}{0.030} = \mathbf{0.20}$$
- **Decision:** Since $0.90 \ge 0.75$, **Domain X is flagged** (90% of its PageRank originates from untrusted link sources), while Domain Y (`0.20`) passes cleanly.

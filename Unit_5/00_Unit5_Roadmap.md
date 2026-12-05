# 🗺️ Unit V • Web Search, Mining & Privacy-Aware Retrieval — Study Roadmap

This folder contains complete, exam-ready study notes for **Unit V: Web Search, Mining & Privacy-Aware Retrieval**, with ELI5 → deeper technical explanations, real-world intuition, formulas/algorithms, step-by-step worked numerical examples, quick revision bullets, and solved practice questions.

## Learning Sequence

| Order | Topic | Study File | Core Focus Area |
| :---: | :--- | :--- | :--- |
| **1** | **Search Engine Architecture & Crawling** | [01_Search_Engine_Architecture_and_Crawling.md](./01_Search_Engine_Architecture_and_Crawling.md) | Web crawl pipeline, frontier, politeness, deduplication (Shingling/SimHash) |
| **2** | **Link Analysis (PageRank & HITS)** | [02_Link_Analysis_PageRank_and_HITS.md](./02_Link_Analysis_PageRank_and_HITS.md) | Random surfer, damping $d$, dead ends/spider traps, Hub & Authority scores |
| **3** | **Web Mining & SEO Signals** | [03_Web_Mining_and_SEO_Signals.md](./03_Web_Mining_and_SEO_Signals.md) | Content/Structure/Usage mining, On-page, Off-page & Behavioral SEO |
| **4** | **Spam Detection & Misinformation Retrieval** | [04_Spam_Detection_and_Misinformation_Retrieval.md](./04_Spam_Detection_and_Misinformation_Retrieval.md) | Web spam taxonomy, TrustRank, SpamMass & fact-checking pipelines |
| **5** | **Privacy-Aware Search & Anonymization** | [05_Privacy_Aware_Search_and_Anonymization.md](./05_Privacy_Aware_Search_and_Anonymization.md) | Query log leaks, $k$-anonymity, $l$-diversity, $\epsilon$-Differential Privacy, PIR |
| **6** | **Fair Ranking & Algorithmic Transparency** | [06_Fair_Ranking_and_Algorithmic_Transparency.md](./06_Fair_Ranking_and_Algorithmic_Transparency.md) | Exposure fairness, disparate impact, amortized reranking, Model Cards |
| **—** | **Unit V Master Revision Sheets & Mini Quizzes** | [07_Unit5_Revision_Sheets_and_Quizzes.md](./07_Unit5_Revision_Sheets_and_Quizzes.md) | Formula cheat sheet, topic connections & solved quizzes |

## How Unit V Topics Connect (Web Search Ecosystem)

```text
[1] Crawling & Architecture (Frontier, Politeness, Shingling/SimHash)
     │   Discovers billions of web pages & removes near-duplicates
     ▼
[2] Link Analysis (PageRank & HITS)  +  [3] Web Mining & SEO Signals
     │   Computes page authority & extracts content/structure/usage signals
     ▼
[4] Spam Detection & Misinformation Retrieval (TrustRank, SpamMass, Fact-Checking)
     │   Filters link farms, keyword stuffing, cloaking & false claims
     ▼
[5] Privacy-Aware Search ($k$-Anonymity, $\epsilon$-DP, PIR) + [6] Fair Ranking & Transparency
     └─► Protects user search privacy & ensures fair, auditable exposure!
```

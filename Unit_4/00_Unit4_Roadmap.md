# 🗺️ Unit IV • Evaluation, UX & Human-Centered Retrieval — Study Roadmap

This folder contains complete, exam-focused study notes for **Unit IV: Evaluation, UX & Human-Centered Retrieval**, with ELI5 → technical explanations, real-world intuition, formulas/algorithms, worked numerical examples, quick revision bullets, and solved practice questions.

> *Note: The syllabus ended with `"Trust&"` (truncated at the end of the prompt), so Topic 7 covers **Trust, Transparency, Explainability & Fairness in IR**.*

## Learning Sequence

| Part | Topic # | Topic | Study File | Focus Area |
| :--- | :---: | :--- | :--- | :--- |
| **Part A: Performance Evaluation** | **1** | **Precision, Recall & F-Measure** | [01_Precision_Recall_and_F_Measure.md](./01_Precision_Recall_and_F_Measure.md) | Set-based metrics, $F_\beta$, $P@k$, R-Precision & 11-pt PR curves |
| | **2** | **Rank-Aware Metrics: MRR, MAP & NDCG** | [02_MRR_MAP_and_NDCG.md](./02_MRR_MAP_and_NDCG.md) | Cranfield offline eval, MRR, AP/MAP, DCG/IDCG/NDCG |
| | **3** | **User-Centric Evaluation** | [03_User_Centric_Evaluation.md](./03_User_Centric_Evaluation.md) | Online A/B tests, Interleaving, SUS, eye-tracking & task metrics |
| **Part B: IR Interface & Visualization** | **4** | **Search Interface, UX & Visualization** | [04_Search_Interface_UX_and_Visualization.md](./04_Search_Interface_UX_and_Visualization.md) | QAC, facets, query-biased snippets, TileBars & clustering |
| | **5** | **Behavioral Analytics & Implicit Feedback** | [05_Behavioral_Analytics_and_Implicit_Feedback.md](./05_Behavioral_Analytics_and_Implicit_Feedback.md) | Clicks, dwell time, pogo-sticking, position bias, PBM & IPS |
| | **6** | **Personalization & User Modeling** | [06_Personalization_and_User_Modeling.md](./06_Personalization_and_User_Modeling.md) | Short/long-term profiles, time decay, context & cold-start |
| | **7** | **Trust, Explainability & Fairness** | [07_Trust_Explainability_and_Fairness.md](./07_Trust_Explainability_and_Fairness.md) | Credibility, XAI explanations, exposure fairness, MMR & privacy |
| **All Unit IV** | **—** | **Unit IV Revision Sheets & Mini Quizzes** | [08_Unit4_Revision_Sheets_and_Quizzes.md](./08_Unit4_Revision_Sheets_and_Quizzes.md) | Formula cheat sheet, topic connections & solved quizzes |

## How Unit IV Topics Connect (Human-Centered Retrieval Loop)

```text
[1–2] Offline Evaluation (P, R, F1, MRR, MAP, NDCG)
   │   Measures system quality on static Cranfield test collections
   ▼
[4] Search Interface & Visualization (QAC, Facets, Snippets, TileBars)
   │   Helps users express information needs and inspect results visually
   ▼
[5] Behavioral Analytics & Implicit Feedback (Clicks, Dwell, PBM/IPS)
   │   Captures real user behavior and removes position bias
   ▼
[6] Personalization & User Modeling  +  [7] Trust, Explainability & Fairness
   │   Adapts ranking responsibly with transparency & diversity (MMR)
   ▼
[3] User-Centric Evaluation (A/B Testing, Interleaving, Task Success)
   └─► Validates real-world human satisfaction and closes the loop!
```

# Information Storage & Retrieval (ISR) — Study Notes & Web Study Hub

Complete, structured university exam preparation notes for **Information Storage & Retrieval (Units I–VI)** paired with an interactive **Documentation Study Hub** web application (`web/`).

## Repository Structure

- `Unit_1/` — **Unit I:** Introduction to Information Retrieval (9 files)
- `Unit_2/` — **Unit II:** Indexing, Classical & Neural IR Models (12 files)
- `Unit_3/` — **Unit III:** Query Processing & Intelligent Search (10 files)
- `Unit_4/` — **Unit IV:** Evaluation, UX & Human-Centered Retrieval (9 files)
- `Unit_5/` — **Unit V:** Web Search, Mining & Privacy-Aware Retrieval (8 files)
- `Unit_6/` — **Unit VI:** Advanced & Emerging Retrieval Systems (9 files)
- `Indexing_Techniques.md` — Standalone exam-revision reference on text indexing structures
- `web/` — Interactive Study Hub SPA (`index.html`, `styles.css`, `app.js`, `build_data.py`, `data/units_topics.json`)

## Web Study Hub Features

- **3-Column Reader UI:** Collapsible Unit/Topic sidebar, centered serif reader with dynamic per-unit accent themes, and right-side `ON THIS TOPIC` scroll-spy mini-TOC.
- **4 Reading Themes & Font Controls:** `Dark`, `OLED`, `Warm`, and `Light` modes plus `A-` / `A+` sizing (`localStorage` persisted).
- **Progress Tracking & Checklist Refresh:** Per-topic checkboxes, global + per-unit progress counters, `Mark Complete & Next →`, and safe inline reset (`This Unit` or `All Topics`).
- **Instant Full-Text Search:** `Ctrl+K` / `Cmd+K` search across titles and full content.
- **KaTeX Math & Interactive Solutions:** Crisp math rendering and collapsible `Show Answer` / `Show Step-by-Step Solution` / `Expand All Solutions` toggles.

## Run Locally

```bash
# Optional: rebuild web/data/units_topics.json after editing any .md file
python web/build_data.py

# Serve locally
python -m http.server 4173 --directory web
```

Then open `http://localhost:4173/`.

## Deploy to Vercel

The root `vercel.json` sets `"outputDirectory": "web"`, so importing this repository into Vercel deploys the Study Hub out of the box.

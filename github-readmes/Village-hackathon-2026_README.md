<!--
  Suggested README for github.com/kenkaneki132/Village-hackathon-2026
  It keeps your existing setup/API sections; paste those below "Quick start" where marked.
  Add a screenshot or GIF at docs/demo.gif (strongly recommended: recruiters skim visuals first).
-->

# 🔐 ID Verify AI

> **Notary Everyday × VillageHacks 2026 (ASU)**: built in 24 hours
> A four-level identity-document verification pipeline powered by a multimodal vision LLM.

![Python](https://img.shields.io/badge/Python-FastAPI-3776AB?logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=black)
![Claude](https://img.shields.io/badge/LLM-Claude%20Vision-D97757)

<!-- ![demo](docs/demo.gif) -->

## Why
Remote notarization depends on trusting an uploaded photo of an ID. Manual review is slow and inconsistent, and simple OCR misses tampering. ID Verify AI layers checks from "can we read it?" up to "does this look forged?" and shows reviewers *why* a document passed or failed.

## What it does
| Level | Check |
|---|---|
| **L1** | Field extraction: name, DOB, ID number, expiry, etc. from the ID image |
| **L2** | Field validation: formats, dates, expiry, internal consistency |
| **L3–L4** | Higher-level authenticity and fraud signals, reported per level in the dashboard |

- 📤 Drag-and-drop upload with an animated pipeline status
- 📊 **Results dashboard** with a panel per level so reviewers see exactly which check failed
- 🧪 **Synthetic test-ID generator** (Faker + Pillow): 30 labeled images across **6 fraud types** for repeatable testing without real PII

## Architecture
```
React (Vite) ──/verify──▶ FastAPI ──▶ Claude Vision API
   │                         │
   └── ResultsDashboard ◀────┘   per-level JSON results
backend/generate_test_ids.py ──▶ synthetic_data/  (labeled fraud samples)
```

## Quick start
```bash
# backend
cd backend && python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
export ANTHROPIC_API_KEY=...        # never commit this
uvicorn main:app --reload --port 8000

# frontend (new terminal)
cd frontend && npm install && npm run dev    # http://localhost:5173
```
<!-- paste your existing API reference section here -->

## What I'd do next
- Confidence calibration per field and a human-in-the-loop review queue
- An evaluation script that reports precision and recall per fraud type on the synthetic set
- Rate limiting and PII redaction in logs

## Team & role
Built at VillageHacks '26. **My role:** <!-- e.g. backend pipeline + prompt design + synthetic data generator -->

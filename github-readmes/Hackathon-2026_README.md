<!--
  Suggested README for github.com/kenkaneki132/Hackathon-2026
  Keep your existing detailed setup steps below "Run locally". Add screenshots to docs/.
  Also: set the repo's description and "Website" field on GitHub to the Vercel URL.
-->

# 🛡️ FinGuard AI: Emergency Financial Preparedness Coach

> Built for the **State Farm Financial Wellness** hackathon track
> **Live demo → https://hackathon-2026-gamma.vercel.app**

![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?logo=fastapi&logoColor=white)
![Vercel](https://img.shields.io/badge/deployed-Vercel-000?logo=vercel)

<!-- ![screenshot](docs/dashboard.png) -->

## The problem
Many households couldn't cover an unexpected $400 expense. Most finance apps track spending, but few help people prepare for emergencies like job loss, medical bills or natural disasters.

## The solution
FinGuard AI walks users through a short onboarding, computes a **preparedness score**, and pairs them with an **AI coach** that turns the score into specific next steps.

- 🧭 **Onboarding**: a few questions about income, savings, insurance and obligations
- 🎯 **Preparedness score**: shown on a dashboard with a score ring and a breakdown
- 💬 **AI coach chat**: personalized, actionable guidance based on the user's profile
- ⚡ **FastAPI backend** with auto-generated Swagger docs at `/docs`

## Architecture
```
frontend/ (React + Vite)                backend/ (FastAPI)
  pages: Landing → Onboarding  ──/api──▶  main.py: scoring + coach routes
         Dashboard, Chat                    requirements.txt
  components: Navbar, ScoreRing
  utils/api.js  (Vite proxy /api → :8000)
```

## Run locally
```bash
cd finguard/backend && python -m venv venv && source venv/bin/activate
pip install -r requirements.txt && uvicorn main:app --reload --port 8000
# new terminal
cd finguard/frontend && npm install && npm run dev   # http://localhost:5173
```
<!-- paste the rest of your existing setup/test instructions here -->

## What's next
- Persist user profiles and track score changes over time
- Scenario simulator ("what if I lose my job for 3 months?")
- Accessibility pass and mobile layout polish

## My role
<!-- e.g. full-stack: built the scoring API in FastAPI and the dashboard + chat UI in React -->

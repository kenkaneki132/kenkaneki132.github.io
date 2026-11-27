<!--
  Suggested README for github.com/kenkaneki132/Expense_Tracker
  Keep your existing setup steps (they're good) under "Run locally".
-->

# 📊 Expense Tracker (Full Stack)

A React and TypeScript single-page app for tracking expenses, backed by a **Node/Express REST API** and **PostgreSQL**.

![TypeScript](https://img.shields.io/badge/TypeScript-React-3178C6?logo=typescript&logoColor=white)
![Node](https://img.shields.io/badge/Node-Express-339933?logo=node.js&logoColor=white)
![Postgres](https://img.shields.io/badge/DB-PostgreSQL-4169E1?logo=postgresql&logoColor=white)

**▶ Try the browser edition with budgets, charts and CSV import/export:** PORTFOLIO_URL/projects/expense-tracker/

<!-- ![screenshot](docs/screenshot.png) -->

## Features
- Create, list and delete expenses with title, description, category and amount
- Categorized spending with a typed client (TypeScript) talking to a REST API
- Database-level validation (`amount >= 0`, `NOT NULL` constraints)

## Data model
```sql
CREATE TABLE expense (
  id          SERIAL PRIMARY KEY,
  title       TEXT NOT NULL,
  description TEXT,
  category    TEXT NOT NULL,
  amount      INTEGER NOT NULL CHECK (amount >= 0),
  created_at  TIMESTAMP DEFAULT NOW()
);
```

## API
| Method | Route | Description |
|---|---|---|
| `GET` | `/expenses` | List expenses |
| `POST` | `/expenses` | Create an expense `{title, category, amount, description?}` |
<!-- add PUT/DELETE rows if your backend implements them -->

## Run locally
```bash
cd backend && npm install
cp .env.example .env          # DATABASE_URL=postgres://user:pass@localhost:5432/expense_tracker
createdb expense_tracker && psql expense_tracker -f init.sql
npm run dev                   # API on :3001
# frontend: see the frontend/ folder
```

## Roadmap
- Monthly budgets and over-budget alerts *(done in the browser edition)*
- Category and month charts *(done in the browser edition)*
- Auth plus per-user data, and Docker Compose for one-command setup

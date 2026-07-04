# ⬡ Agent Forge — AI Agent Builder's Guide

A local desktop application that walks you, **step by step**, through creating an AI agent —
while recognizing that *"AI agent"* covers a whole spectrum of very different things.

Not every automation needs to be an agent, and not every agent needs to be a swarm.
Agent Forge helps you pick the **right kind** of automation first, then guides you through
a clear, interactive workflow to build it.

![Home screen](../Images/agent-forge/home.png)

![Step wizard](../Images/agent-forge/guide.png)

## The automation spectrum

The app recognizes **six kinds of automation & agents**, ordered from least to most autonomous:

| # | Approach | What it is | Autonomy |
|---|----------|-----------|----------|
| 1 | ⚙️ **Rule-Based Automation** | Scripts, cron jobs & RPA — fixed rules, no AI | ● |
| 2 | 🔗 **Workflow Automation** | Triggers & actions across apps (n8n, Zapier, Make…) | ● |
| 3 | ✨ **AI-Assisted Task** | A single LLM call — classify, extract, draft, summarize | ●● |
| 4 | 🧩 **LLM Workflow (Chain)** | Multiple model calls in fixed patterns — chains, routers, parallel steps | ●● |
| 5 | 🤖 **Tool-Using Agent** | An LLM in a loop — it decides, acts with tools, observes, repeats | ●●● |
| 6 | 🕸️ **Multi-Agent System** | Orchestrators & specialists working together | ●●●● |

Each kind gets its **own guided workflow of 8–10 steps**, and every step includes:

- 📝 a **brief description** of what to do and why
- ➜ a **clear mini-workflow** (the flow of actions inside that step)
- ✅ an **interactive checklist** you tick off as you go
- 💡 a **field-tested tip**

## Features

- 🧭 **"Find my approach" quiz** — 4 questions that recommend the right kind of automation
- 🗂 **Agent-type gallery** with autonomy/complexity meters and per-type progress bars
- 🪜 **Step wizard** — sidebar navigation, previous/next, "mark complete" with auto-advance
- 🗺 **Full workflow map** — a clickable, horizontal flow of every step with live done/current state
- 📊 **Comparison table** of all six approaches (click a row to open its guide)
- 💾 **Progress persistence** — steps and checklist ticks are saved locally on your device
- 🌙/☀️ **Dark & light themes**

## Run it

### Option A — as a desktop app (Electron)

```bash
cd agent-builder-guide
npm install
npm start
```

### Option B — zero-install

The UI is plain HTML/CSS/JS with no build step and no network access needed.
Just open the file directly in any browser:

```
agent-builder-guide/app/index.html
```

## Project structure

```
agent-builder-guide/
├── package.json        # Electron app manifest (npm start)
├── main.js             # Electron main process (creates the window)
└── app/
    ├── index.html      # App shell
    ├── styles.css      # Dark/light theming, layout, animations
    ├── data.js         # Content model: 6 agent types × ~9 steps, quiz, principles
    └── app.js          # Hash router, wizard, quiz, progress store (localStorage)
```

No runtime dependencies — Electron is the only (dev) dependency, and even that is optional
thanks to Option B. Progress is stored in `localStorage`; use **"Reset all progress"** in the
footer to start fresh.

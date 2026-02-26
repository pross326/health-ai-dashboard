# HealthAI Dashboard

> A sleek, AI-powered personal health analytics dashboard built with **Vue 3 + Vuetify 3 + Claude AI**.
> Connects Apple HealthKit data (via iOS Shortcuts) with Claude for intelligent trend analysis and personalized recommendations.

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend Framework | Vue 3 (Composition API) |
| UI Components | Vuetify 3 |
| State Management | Pinia (persisted to localStorage) |
| Charts | ApexCharts (vue3-apexcharts) |
| AI | Anthropic Claude (claude-opus-4-5) |
| Build Tool | Vite 5 |
| Data Source | Apple HealthKit via iOS Shortcuts |

---

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

The app runs at `http://localhost:5173` and loads with realistic demo data immediately — no setup needed.

---

## Adding Your Claude API Key

1. Open the app → go to **Settings**
2. Paste your Anthropic API key (`sk-ant-api03-...`)
3. Click **Save Key**
4. Navigate to **AI Insights** to start chatting with your data

Get your API key at: https://console.anthropic.com/settings/keys

---

## iOS Shortcut Setup (Import Real Apple Health Data)

This app accepts a JSON file exported from an iOS Shortcut. Follow these steps:

### Step 1 — Create the Shortcut

Open the **Shortcuts** app on your iPhone and create a new shortcut named **"Export Health Data"**.

### Step 2 — Add Health Actions

Add one **"Find Health Samples"** action for each of these metrics:

| Metric | HealthKit Type | Summarize By |
|--------|---------------|--------------|
| Steps | Step Count | Day |
| Active Calories | Active Energy Burned | Day |
| Exercise Minutes | Apple Exercise Time | Day |
| Resting Heart Rate | Heart Rate (Resting) | Day |
| HRV | Heart Rate Variability (SDNN) | Day |
| Sleep | Sleep Analysis | Day |
| Weight | Body Mass | Day |
| Body Fat | Body Fat Percentage | Day |

For each action, set:
- **Date range**: Last 90 Days
- **Sort**: Newest First

### Step 3 — Build the JSON

Add a **"Dictionary"** action with these exact keys mapping to each health result:

```
stepCount                → [Step Count result]
activeEnergyBurned       → [Active Energy result]
appleExerciseTime        → [Exercise Time result]
heartRate                → [Heart Rate result]
heartRateVariabilitySDNN → [HRV result]
sleepAnalysis            → [Sleep result]
bodyMass                 → [Body Mass result]
bodyFatPercentage        → [Body Fat result]
```

### Step 4 — Export to JSON

Add these actions after the Dictionary:
1. **"Get Text from Dictionary"** — set format to JSON
2. **"Save File"** — save to iCloud Drive as `health_export.json`

### Step 5 — Upload to the Dashboard

1. Run the Shortcut on your iPhone
2. Open the saved `health_export.json` from Files app
3. AirDrop or share it to your Mac
4. In the dashboard, click **"Import Health Data"** → drag & drop the file

> **Tip:** Run this Shortcut monthly to refresh your data.

---

## Data Schema

The app expects JSON matching this schema (Shortcut export format):

```json
{
  "stepCount": [
    { "date": "2024-01-15", "value": 8432 }
  ],
  "activeEnergyBurned": [
    { "date": "2024-01-15", "value": 523, "unit": "kcal" }
  ],
  "appleExerciseTime": [
    { "date": "2024-01-15", "value": 45, "unit": "min" }
  ],
  "heartRate": [
    { "date": "2024-01-15", "value": 58, "unit": "bpm" }
  ],
  "heartRateVariabilitySDNN": [
    { "date": "2024-01-15", "value": 42.5, "unit": "ms" }
  ],
  "sleepAnalysis": [
    { "date": "2024-01-15", "duration": 7.5, "rem": 1.8, "deep": 1.5, "core": 3.8, "awake": 0.4 }
  ],
  "bodyMass": [
    { "date": "2024-01-15", "value": 185.2, "unit": "lb" }
  ],
  "bodyFatPercentage": [
    { "date": "2024-01-15", "value": 18.5 }
  ]
}
```

---

## Privacy & Security

- **All health data is stored locally** in your browser (localStorage via Pinia)
- **Nothing is ever uploaded** to any server
- When you ask Claude a question, only a **numeric summary** of your data is sent (averages, trends) — never raw data points
- Your API key is stored in localStorage and never leaves your device
- This app has no backend, no database, no user accounts

---

## Deployment (Vercel / Netlify)

```bash
npm run build
# Drag the /dist folder to Vercel or Netlify — done!
```

Or use the Vercel CLI:
```bash
npx vercel --prod
```

> Note: Since this app makes direct browser calls to the Anthropic API, you may encounter CORS errors in some environments. If this happens, see `api/claude.js` for a simple Vercel serverless proxy option.

---

## Features

- **Dashboard** — Overview with live metrics, step count chart, sleep stages breakdown, and AI snapshot
- **Activity** — Goal rings, step/calorie/exercise charts with 30/60/90-day views
- **Sleep** — Duration trend, sleep stage breakdown (REM/Deep/Core/Awake), sleep quality insights
- **Heart Rate & HRV** — Resting HR trend, HRV trend, HRV zone explainer
- **Body Metrics** — Weight trend, body fat %, body composition reference zones
- **AI Insights** — Full Claude chat interface, quick analysis buttons, streaming responses
- **Settings** — API key management, data import, profile

---

Built by Paul Ross · Vue 3 + Vuetify 3 + Anthropic Claude

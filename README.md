# 🏋️ IronLog — Gym Tracker App

A mobile-first workout tracking app built with React + Supabase.

---

## Step 1 — Set up Supabase Database

1. Go to [supabase.com](https://supabase.com) → your project
2. Click **SQL Editor** in the left sidebar → **New query**
3. Paste the entire contents of `supabase_schema.sql`
4. Click **Run**

You should see all tables created and seeded with your exercises.

---

## Step 2 — Deploy to Vercel (free)

### Option A: Via GitHub (recommended)

1. Create a free account at [github.com](https://github.com) if you don't have one
2. Create a new repository called `gym-tracker`
3. Upload all files from this folder to the repo
4. Go to [vercel.com](https://vercel.com) → sign up with GitHub
5. Click **Add New Project** → import your `gym-tracker` repo
6. Click **Deploy** — Vercel detects React automatically
7. Your app will be live at `https://gym-tracker-xxx.vercel.app`

### Option B: Vercel CLI

```bash
npm install -g vercel
cd gym-tracker
npm install
vercel
```

Follow the prompts — your app will be live in ~60 seconds.

---

## Step 3 — Use the App

- **Session tabs (A / B / C)**: Switch between your training sessions
- **W9 / W10 / W11 / W12**: Select which week you're logging
- **Tap an exercise** to expand it and see sets
- **Fill in Reps, Weight, RIR** for each set and tap **LOG**
- A rest timer starts automatically after logging a set
- **📈 Progress tab**: Select any exercise to see weight/reps/RIR charts across weeks

---

## File Structure

```
gym-tracker/
├── public/
│   └── index.html
├── src/
│   ├── App.js           # Main app, navigation
│   ├── App.css          # All styles
│   ├── index.js         # Entry point
│   ├── lib/
│   │   └── supabase.js  # Supabase client
│   └── components/
│       ├── SessionView.js    # Workout logging UI
│       └── ProgressCharts.js # Progress charts
├── supabase_schema.sql  # Run this in Supabase first
├── vercel.json
└── package.json
```

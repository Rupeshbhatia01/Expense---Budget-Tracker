# HR Desk — Expense & Leave Tracker

A lightweight, browser-based HR and expense tracker I built with React, Vite, and Tailwind CSS. Everything runs on the client side using `localStorage`, so there's no backend or database setup needed to deploy and use it.

I originally started this as a personal INR expense and budget tracker, then expanded it into an HR desk tool to log vendor expenses, track employees on leave, keep quick HR notes, and export clean CSV files for Excel.

## What It Does

- **INR Budget & Expense Tracking:** Set a monthly spending limit in ₹, log income or expenses, and watch the net balance and budget progress bar update live. Adding income also prompts whether to add that amount to the monthly budget.
- **Merchant / Vendor & Custom Categories:** Tag transactions with a merchant or vendor name, pick from preset categories or type a custom one, and search across titles, vendors, and dates.
- **Employee Leave Tracker:** Record which employee is on leave, number of days, leave category (with custom categories), start date, and auto-calculated **Up To Date**.
- **Separate CSV Exports:** Download expense/income entries (`hr-desk-expenses-YYYY-MM-DD.csv`) and on-leave employee records (`hr-desk-on-leave-employees-YYYY-MM-DD.csv`) separately for Excel or reporting.
- **HR Notes:** Save quick notes and reminders with timestamps right alongside the leave list.
- **Liquid Glass UI & Theme Picker:** Includes light/dark mode and a color picker with presets plus any custom hex color, all saved in `localStorage`.

## Tech Stack

- React + Vite
- Tailwind CSS + custom CSS (`src/index.css`)
- `lucide-react` icons
- Browser `localStorage` (account-scoped data per login or shared guest login)
- Deployed on Vercel

## Running Locally

```bash
git clone [https://github.com/Rupeshbhatia01/Expense---Budget-Tracker.git](https://github.com/Rupeshbhatia01/Expense---Budget-Tracker.git)
cd Expense---Budget-Tracker
npm install
npm run dev

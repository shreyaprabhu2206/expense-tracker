# Expense Tracker

A responsive React + Vite expense tracker with an entry modal, category tags, date-sorted transaction table, delete confirmation, search/filter controls, and debounced localStorage persistence.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

## Features

- Add expenses with amount, category, date, and optional note.
- Validates that amount is greater than zero and category/date are provided.
- Defaults the date to today's local date.
- Displays expenses newest-first by date.
- Shows category-specific colored tags.
- Delete actions use a browser confirmation prompt.
- Search expenses by category or note and filter by category.
- Persists expenses and categories as JSON in localStorage with debounced writes.
- Responsive layout for desktop and mobile.

## Data storage

The app stores data in your browser under the localStorage keys `expenses` and `categories`. Data is local to the browser and device; it is not synced to an account or server. Clearing browser storage will remove the saved data.

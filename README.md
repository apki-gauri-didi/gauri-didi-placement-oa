# Gauri Didi Placement OA — V2

## What's fixed
The timer no longer decrements based on a chain of delayed `setInterval` callbacks. It stores an absolute `endAt = Date.now() + 30 minutes` and recalculates the remaining time from the real clock every 250ms. Displayed seconds therefore stay synchronized even if the browser throttles or delays callbacks.

## Backend included
- Node.js + Express API
- POST `/api/attempts` stores attempts in `data.json`
- GET `/api/admin/summary` returns aggregate stats
- Protected admin endpoint with `x-admin-key`
- CORS enabled
- UUID attempt IDs

## Run backend locally
1. Install Node.js.
2. In this folder run:
   `npm install`
3. Start:
   `ADMIN_KEY=your-secret-key npm start`
   On Windows PowerShell:
   `$env:ADMIN_KEY="your-secret-key"; npm start`
4. API runs at `http://localhost:3000`.

## Connect the frontend
In `index.html`, change:
`const API_BASE=""`
to your backend URL, for example:
`const API_BASE="https://your-api-domain.com"`

Then host the frontend as a static site.

## Admin analytics
Request:
`GET /api/admin/summary`
with header:
`x-admin-key: your-secret-key`

It returns:
- total attempts
- average score
- average score by year
- category accuracy
- latest attempts

## Production note
`data.json` is intentionally simple for an MVP. For a real public launch with hundreds/thousands of attempts, move storage to PostgreSQL/Supabase/Firebase/MongoDB and add rate limiting, stronger authentication, privacy/consent handling, and server-side validation.

## Important
The browser currently sends the candidate's optional email to the backend if provided. Add a clear privacy notice/consent before public launch if you intend to collect personal data.

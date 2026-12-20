# TimeTable – Goal & Productivity Planner (frontend)

Dark SaaS dashboard for a Data Scientist / AI Engineer roadmap. HTML + CSS + vanilla JS, data in `localStorage`, pre-filled with demo data (use **Reset** to reload it, **Export/Import** to back up).

Pages: Dashboard · My Goals · Daily Timetable · Learning Tracker · Daily Tasks · Analytics · Consistency. A focus timer in the header logs study hours.

```
public/index.html   public/css/style.css   public/js/{store,charts,app}.js
supabase/schema.sql (phase 2 backend)      vercel.json  render.yaml  server.js
```
Run: `npm start` → http://localhost:3000

**GitHub** `git init && git add . && git commit -m "TimeTable" && git remote add origin <url> && git push -u origin main`
**Vercel** import repo, no build command (output folder `public` is preset).
**Render** New → Blueprint (`render.yaml`, static site) or Web Service with `npm start`.
**Supabase** run `supabase/schema.sql`; keys go in `.env.example` copy (not wired yet).

# StudyOS — AI Study Planner
Open `index.html` in any modern browser. No install, server, internet or API key needed.
All data is stored in your browser's LocalStorage (`studyos_*` keys). Export/import backups from **Settings**.
Shortcuts: N new task · S start/pause timer · D dashboard · T tasks · A analytics · / search · Ctrl/⌘ K palette.
The "AI" planner and assistant are local rule-based algorithms that read your stored data.

## Database (Supabase) — optional
1. Create a project at supabase.com. In **SQL Editor**, run `supabase.sql`.
2. In **Project Settings → API**, copy the Project URL and `anon` key into `config.js`.
3. Serve the folder over http (e.g. `npx serve studyos`) and open it. You'll get a sign-in / sign-up screen; each user's data syncs to their own row.
If `config.js` is left empty, the app runs local-only as before. Sync is last-write-wins per user (the most recent save replaces the stored copy).

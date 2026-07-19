# DipDex — local server

Your Pokémon TCG market desk, running on your own machine.
Everything works as in Claude, plus real card images render (no sandbox).

## Run it (3 commands)
1. Install Node.js 18+ from nodejs.org if you don't have it.
2. In this folder:
   npm install
   npm run dev
3. Open http://localhost:5173

## API key (needed for live checks, search, brief, scanner)
First time you use a live feature, the app asks for an Anthropic API key.
Get one at console.anthropic.com → API keys. It's stored only in your
browser's localStorage. API usage bills to your key (each live check is
one small web-search-enabled call). To change/remove the key: browser
devtools → Application → Local Storage → delete "dipdex:anthropic-key".

## Notes
- Your cards/sales save to this browser's localStorage (per-browser).
- "Clear everything" in the app footer wipes app data (not the API key).
- Build for a permanent local install: npm run build, then npm run preview.

## Deploy to GitHub Pages (share it with others)
1. Create a new GitHub repo and push this folder to the `main` branch.
2. In the repo: Settings → Pages → Source: **GitHub Actions**.
3. Push (or run the "Deploy to GitHub Pages" workflow). Your app goes live at
   `https://<your-username>.github.io/<repo-name>/`.
(Vercel or Netlify also work: import the repo, framework = Vite, done.)

## How "profiles" work on a shared deployment
- Each visitor's portfolio lives in **their own browser's localStorage** —
  automatic, private, no accounts needed. Two people on the same link never
  see each other's cards.
- Live features ask each visitor for **their own Anthropic API key**, stored
  only in their browser. Each user pays for their own usage; your key is
  never shared.
- Limits of this model: no cross-device sync and no login. Clearing browser
  data clears the portfolio. Real accounts would need a small backend
  (e.g. Supabase) — a separate project.

## Honest notes before sharing widely
- Tell users plainly that the key prompt stores the key in their own browser
  and calls Anthropic directly — people should only paste keys into
  deployments they trust (yours, or their own fork).
- The pricing lookups read publicly visible data from TCGplayer, eBay,
  Card Ladder and PriceCharting via web search. That's reasonable for
  personal/small-circle use; a large public service should license data
  properly (e.g. PriceCharting's API) instead.

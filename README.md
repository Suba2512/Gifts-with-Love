# Santa's Workshop — AI-Powered Personalized Gift Finder

> *"Some gifts are bought. The best ones are felt."*

Santa's Workshop is a full-stack AI gift discovery application powered by Google Gemini, Express, React, Vite, Tailwind CSS, Framer Motion, and Supabase.

## Features
- **Immersive North Pole Workshop**: Continuous HTML Canvas snowfall, frozen spark particles, animated Santa, and a Claymorphism dark-evergreen editorial aesthetic.
- **Multi-Step Gift Discovery**: Collects recipient relationship, occasion, budget (INR default + multi-currency), interests, practical needs, and desired emotional impact.
- **Real Gemini AI Engine**: Generates 3 distinct, budget-respecting gift recommendations, a 3-elf debate (Pip, Jingle, Noel), and Santa's final selection—all validated with Zod.
- **The Elves' Workshop**: Actionable pathways for **Make It Yourself** (materials checklist, interactive steps, YouTube tutorial discovery), **Buy It** (product discovery), and **Experience** (location-aware experience discovery), with clearly labeled search fallbacks when optional APIs are not configured.
- **Ask the Elves Again**: Regenerates 3 fresh ideas while preserving recipient info and excluding previous suggestions.
- **Persistence**: Guest Mode via `localStorage` and authenticated persistence via Supabase PostgreSQL with Row Level Security.

## Setup
1. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` (required for AI generation) and optional keys (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `YOUTUBE_API_KEY`, `SEARCH_PROVIDER_API_KEY`).
2. Install dependencies:
   ```bash
   npm install
   npm --prefix server install
   npm --prefix client install
   ```
3. Run development servers:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend: `http://localhost:4000`

## Testing & Verification
- TypeScript checks: `npm run typecheck`
- Unit & API integration tests: `npm test`
- Production build: `npm run build`
- Playwright E2E tests: `npm run test:e2e`

## Deployment
- **Database**: Run `database/migrations/001_init.sql` in your Supabase SQL editor.
- **Backend**: Deploy `server/` to Render or Railway with `npm run build` and `npm start`.
- **Frontend**: Deploy `client/` to Vercel or Netlify with `npm run build` and `VITE_API_URL` pointing to your backend.

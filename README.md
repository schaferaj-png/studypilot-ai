# StudyPilot AI

A study assistant website for high school and college students.
Built with React, TypeScript, Vite and Tailwind CSS. Deployed on Vercel.

## Stages
- [x] Stage 1: dashboard and navigation, sample data
- [x] Stage A: standalone website: real page addresses, Tailwind, landing page, Vercel settings
- [ ] Stage B: student sign-up and login (Supabase)
- [ ] Stage C: each student's data saved privately in Supabase
- [ ] Stage D: subjects and assignments (create, edit, delete)
- [ ] Stage E: flashcard decks and study mode
- [ ] Stage F: quizzes and scores
- [ ] Stage G: study planner

Right now data is saved in the browser with localStorage. Stage C moves it to Supabase.

## Run it on your own computer
1. Install Node.js from nodejs.org (the LTS version).
2. Open a terminal in this folder and run `npm install` (only needed once).
3. Run `npm run dev` and open the address it prints (usually http://localhost:5173).
4. `npm run build` checks the TypeScript and creates the finished website in `dist/`.

## Pages
- `/` landing page
- `/app` dashboard
- `/app/subjects`, `/app/flashcards`, `/app/quizzes`, `/app/planner`

## Where things live
- `src/App.tsx`: which screen shows for which address
- `src/pages/`: one file per screen (`Landing.tsx`, `AppLayout.tsx`, `Dashboard.tsx`, …)
- `src/components/`: navigation, cards, dashboard pieces
- `src/lib/`: saving (`storage.ts`), the data hook (`useStudyData.ts`), page list (`pages.ts`), date helpers
- `src/data/sampleData.ts`: example courses, assignments, cards and schedule
- `src/types.ts`: the shape of all data
- `src/styles.css`: Tailwind plus the original app design
- `vercel.json`: tells Vercel to send every address to the app, so links like /app/quizzes work

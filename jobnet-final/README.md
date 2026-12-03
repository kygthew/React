# JobNet — jobs, resumes & applications

JobNet helps students and juniors find internships and first jobs. Users search 160 vacancies, build several resumes, see a **match score** between each resume and a vacancy, apply in one click and track every application from *applied* to *offer*. It is an installable PWA that keeps working offline.

**Live demo:** `https://<your-project>.vercel.app`
**Repository:** `https://github.com/<you>/jobnet`

## Features

- **React Router 7**: nested routes, shared `RootLayout`, dynamic `/jobs/:jobId`, protected and guest-only routes, custom 404 page, 10 pages lazy-loaded with `React.lazy` + `Suspense`
- **Jobs (primary entity)**: 160 records, API-level search with debounce, 7 filters, 5 sort fields with asc/desc, pagination with page size 6/12/24/48. Everything is synced with the URL via `useSearchParams`, so it survives refresh and Back/Forward
- **Request handling**: `AbortController`, request ids against out-of-order responses, in-memory cache with TTL and invalidation, de-duplication of identical requests
- **Resumes (secondary entity)**: full CRUD in Firestore with validation, loading, error and success feedback
- **Applications (business feature)**: links a job with a resume, calculates a match score, increments the job's applicants counter, simulates the employer's decision, and supports withdraw, delete and note editing
- **Auth**: Firebase sign up (email validation, password confirmation, 8+ chars / number / special character), log in, log out, persistent session, `AuthContext`
- **Personal data**: favorites with notes (guests use localStorage, which is merged into the account on login), profile with account info and activity. Firestore rules isolate each user's data
- **Dashboard**: 6 market statistics and 4 breakdowns from API data, a personal pipeline with 4 statistics, interactive filters, and links to matching jobs
- **PWA**: manifest with icons, service worker with precached app shell and build files, stale-while-revalidate for API data, cache-first for assets, network-first for pages, `offline.html` plus an in-app `/offline` page, online/offline indicator, install button, and Firestore offline persistence

## Pages

| Route | Page | Access |
|---|---|---|
| `/` | Home | public |
| `/about` | About | public |
| `/jobs` | Jobs list | public |
| `/jobs/:jobId` | Job details + apply | public (apply needs login) |
| `/dashboard` | Dashboard | public (personal part needs login) |
| `/login`, `/signup` | Auth | guests only |
| `/profile` | Profile, favorites, activity | 🔒 |
| `/resumes` | Resume management (CRUD) | 🔒 |
| `/applications` | Application tracker | 🔒 |
| `/offline` | Offline page | public |
| `*` | 404 | public |

## Project structure

```
src/
  app/            App.jsx (providers), router.jsx (routes + lazy pages)
  layouts/        RootLayout (NavBar, Outlet, Footer, Suspense, ErrorBoundary)
  pages/          one component per page
  components/
    ui/           StatePanel, Spinner, Modal, ConfirmDialog, FormField, Pagination, Toasts, ErrorBoundary, MatchMeter
    layout/       NavBar, Footer, OfflineBanner
    auth/         ProtectedRoute, GuestRoute, AuthLayout, PasswordChecklist
    jobs/         JobCard, JobFilters, SearchInput, FavoriteButton, ApplyPanel, MatchDetails
    resumes/      ResumeForm, ResumeCard, SkillsInput
    applications/ ApplicationCard, StatusBadge
  context/        AuthProvider, FavoritesProvider, ToastProvider
  hooks/          useDebounce, useFetch, useJobsApi, useJobSearch, useResumes, useApplications,
                  useAuth, useFavorites, useToast, useOnlineStatus, useInstallPrompt, useDocumentTitle
  services/       api/ (fake Jobs API + client), jobsService, authService, resumesService,
                  applicationsService, favoritesService, storageService, pwaService, firebase
  utils/          constants, query, matching, validators, format
  pwa/            sw-template.js (service worker source)
  styles/         tokens, base, layout, components, pages
public/
  api/jobs.json   Jobs API database (160 records)
  manifest.webmanifest, offline.html, icons/
docs/API.md       API and data models
firestore.rules   Firestore security rules
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a Firebase project at https://console.firebase.google.com:
   - **Authentication → Sign-in method** → enable **Email/Password**
   - **Firestore Database** → create a database
   - **Firestore → Rules** → paste the contents of `firestore.rules` and publish
   - **Project settings → Your apps → Web app** → copy the config
3. Copy `.env.example` to `.env` and fill it in.
4. Run:
   ```bash
   npm run dev       # development
   npm run build     # production build, generates dist/sw.js
   npm run preview   # test PWA and offline mode locally
   ```

The service worker is registered only in production builds (`npm run build` + `npm run preview`, or the deployed site).

## Environment variables

| Name | Description |
|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | `<project>.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project id |
| `VITE_FIREBASE_STORAGE_BUCKET` | `<project>.appspot.com` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Sender id |
| `VITE_FIREBASE_APP_ID` | Web app id |

## Deployment (Vercel)

1. Push the repository to GitHub and import it in Vercel (framework: Vite).
2. Add all `VITE_FIREBASE_*` variables in **Settings → Environment Variables**.
3. Deploy. `vercel.json` rewrites routes to `index.html` (SPA) and disables caching for `sw.js`.
4. In Firebase **Authentication → Settings → Authorized domains**, add your `*.vercel.app` domain.

Netlify also works: `public/_redirects` and `public/_headers` are included.

## API

See [docs/API.md](docs/API.md) for endpoints, query parameters, caching and data models.

## How to test offline mode

1. Open the deployed site, visit a few pages and log in.
2. DevTools → Application → Service Workers: check that it is *activated*.
3. DevTools → Network → **Offline**, then reload. The app still opens, the status changes to *Offline*, the banner appears, and cached jobs and your Firestore data stay visible.
4. Switch back to Online: you see *Back online*, and changes sync.

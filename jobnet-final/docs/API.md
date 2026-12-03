# JobNet API documentation

JobNet uses three related resources:

| Resource | Storage | Operations |
|---|---|---|
| **Jobs** (primary entity, 160 records) | JobNet Jobs API — async fake API (`src/services/api/fakeJobsServer.js`), data in `public/api/jobs.json` | list with search/filters/sort/pagination, details, facets, stats, register/unregister application |
| **Resumes** (secondary entity, full CRUD) | Cloud Firestore `users/{uid}/resumes/{resumeId}` | create, read (live), update, delete |
| **Applications** (business feature: Job + Resume) | Cloud Firestore `users/{uid}/applications/{jobId}` | apply, employer response simulation, edit note, withdraw, delete |
| Favorites (personalized) | Firestore `users/{uid}/favorites/{jobId}`; guests — localStorage | add, edit note, remove, merge guest → account on login |
| Users | Firebase Authentication + Firestore `users/{uid}` | sign up, log in, log out, session |

---

## Jobs API

All calls go through `apiClient` (`src/services/api/apiClient.js`). Every call returns a Promise, waits a random 250–900 ms (to simulate the network and out-of-order responses) and supports `AbortSignal`.

### `GET /jobs`

Query parameters (the same names are used in the page URL):

| Param | Type | Description |
|---|---|---|
| `q` | string | Full-text search in title, company, industry, city, country, category and skills. Several words = all must match |
| `category` | `frontend` \| `backend` \| `mobile` \| `data` \| `devops` \| `design` \| `qa` \| `product` \| `marketing` | Filter 1 |
| `type` | `full_time` \| `part_time` \| `contract` \| `internship` | Filter 2 |
| `level` | `intern` \| `junior` \| `middle` \| `senior` | Filter 3 |
| `workMode` | `remote` \| `hybrid` \| `onsite` | Filter 4 |
| `country` | string | Filter 5 |
| `salaryMin` | number | Filter 6 — jobs whose `salaryMax` ≥ value |
| `postedWithin` | `1` \| `7` \| `14` \| `30` | Filter 7 — days since posting |
| `sort` | `postedAt` \| `salary` \| `title` \| `company` \| `applicants` | Sort field (default `postedAt`) |
| `order` | `asc` \| `desc` | Sort direction (default `desc`) |
| `page` | number ≥ 1 | Page number, clamped to the last page |
| `limit` | `6` \| `12` \| `24` \| `48` | Page size (default `12`, server max 48) |

Response:

```json
{
  "data": [JobCard],
  "meta": { "total": 21, "page": 1, "limit": 12, "totalPages": 2 }
}
```

### `GET /jobs/:id`

Returns a full `Job`. Unknown id → `ApiError` with `status: 404`.

### `GET /jobs/facets`

`{ total, countries: string[], skills: string[], categories: [{ key, count }] }`

### `GET /jobs/stats`

Accepts the same filters as `/jobs`. Returns
`{ total, companies, remoteShare, avgSalary, newThisWeek, internships, totalApplicants, byCategory, byLevel, byWorkMode, byCountry, topSkills, mostWanted }`.

### `POST /jobs/:id/applications` / `DELETE /jobs/:id/applications`

Increments / decrements the vacancy's `applicants` counter and returns the updated `Job`. Called when a user applies or withdraws.

### Errors

`ApiError { status, message }` — `404` not found, `405` unsupported method, `503` database unreachable (offline).

### Caching

`jobsService` keeps an in-memory cache (TTL 60 s) keyed by the normalized query string, and reuses an in-flight request for the same key. `invalidateJobsCache(jobId)` clears list/stats and the job after an application changes data. The service worker caches `/api/jobs.json` with **stale-while-revalidate**.

---

## Data models

### Job

```ts
{
  id: string;              // "job-001"
  title: string;
  company: string;
  industry: string;
  companySize: string;     // "51-200"
  category: Category;
  categoryLabel: string;
  type: JobType;
  level: Level;
  workMode: WorkMode;
  city: string;
  country: string;
  salaryMin: number;       // USD per month
  salaryMax: number;
  currency: "USD";
  skills: string[];
  experience: string;
  languages: string[];
  openings: number;
  applicants: number;
  postedAt: string;        // ISO date
  deadline: string;        // ISO date
  summary: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
}
```

`JobCard` is a `Job` without `summary`, `responsibilities`, `requirements` and `benefits`.

### Resume — `users/{uid}/resumes/{resumeId}`

```ts
{
  title: string;           // 3–60 chars
  fullName: string;
  category: Category;
  level: Level;
  workMode: WorkMode | "any";
  expectedSalary: number;  // 0–50000, 0 = open
  skills: string[];        // 1–15
  summary: string;         // ≤ 500 chars
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### Application — `users/{uid}/applications/{jobId}`

```ts
{
  jobId: string;
  job: { title, company, city, country, level, category, workMode, salaryMin, salaryMax };
  resumeId: string;
  resumeTitle: string;
  matchScore: number;      // 0–100
  matchBreakdown: { skills: 0–50, level: 0–20, category: 0–15, workMode: 0–10, salary: 0–5 };
  matchedSkills: string[];
  missingSkills: string[];
  coverNote: string;       // ≤ 300 chars
  status: "applied" | "interview" | "offer" | "rejected" | "withdrawn";
  history: { status, note, at }[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

**Match score** (`src/utils/matching.js`): skills overlap 50 + level 20 (exact) / 10 (one step away) + field 15 + work mode 10 + salary expectation 5.

**Employer response**: `applied → interview` with probability `0.15 + 0.8 × score/100`, otherwise `rejected`; `interview → offer` with probability `0.1 + 0.7 × score/100`, otherwise `rejected`.

### Favorite — `users/{uid}/favorites/{jobId}`

```ts
{ jobId: string; job: JobSnapshot; note: string; createdAt: Timestamp }
```

Guests store the same shape in localStorage (`jobnet-guest-favorites`). After login they are merged into the account.

### Security

`firestore.rules` allows each user to read and write only `users/{their uid}/**` and validates resume and application fields on the server.

import { ApiError } from "./ApiError";
import { readJSON, writeJSON } from "../storageService";

const DB_URL = `${import.meta.env?.BASE_URL ?? "/"}api/jobs.json`;
const APPLICANTS_KEY = "jobnet-api-applicants";
const DAY = 86400000;
const MAX_LIMIT = 48;

let dbPromise = null;

async function loadDb() {
  if (!dbPromise) {
    dbPromise = fetch(DB_URL)
      .then((response) => {
        if (!response.ok) throw new ApiError(response.status, "Job database is unavailable");
        return response.json();
      })
      .then((rows) => {
        const today = new Date();
        today.setHours(9, 0, 0, 0);
        return rows.map((row) => ({
          ...row,
          postedAt: new Date(today.getTime() - row.postedDaysAgo * DAY).toISOString(),
          deadline: new Date(today.getTime() + row.deadlineDays * DAY).toISOString(),
        }));
      })
      .catch((error) => {
        dbPromise = null;
        throw error instanceof ApiError ? error : new ApiError(503, "Network error: job database could not be reached");
      });
  }
  return dbPromise;
}

function withApplicants(job) {
  const extra = readJSON(APPLICANTS_KEY, {})[job.id] ?? 0;
  const { postedDaysAgo, deadlineDays, ...rest } = job;
  return { ...rest, applicants: job.applicants + extra };
}

function matchesText(job, q) {
  if (!q) return true;
  const haystack = [job.title, job.company, job.industry, job.city, job.country, job.categoryLabel, ...job.skills]
    .join(" ")
    .toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

function applyFilters(jobs, query) {
  const salaryMin = Number(query.salaryMin) || 0;
  const days = Number(query.postedWithin) || 0;
  const now = Date.now();

  return jobs.filter(
    (job) =>
      matchesText(job, query.q) &&
      (!query.category || job.category === query.category) &&
      (!query.type || job.type === query.type) &&
      (!query.level || job.level === query.level) &&
      (!query.workMode || job.workMode === query.workMode) &&
      (!query.country || job.country === query.country) &&
      (!salaryMin || job.salaryMax >= salaryMin) &&
      (!days || now - new Date(job.postedAt).getTime() <= days * DAY)
  );
}

const comparators = {
  postedAt: (a, b) => new Date(a.postedAt) - new Date(b.postedAt),
  salary: (a, b) => a.salaryMax - b.salaryMax,
  title: (a, b) => a.title.localeCompare(b.title),
  company: (a, b) => a.company.localeCompare(b.company),
  applicants: (a, b) => a.applicants - b.applicants,
};

function countBy(items, getKey) {
  const counts = new Map();
  items.forEach((item) => {
    const key = getKey(item);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  return [...counts.entries()].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count);
}

async function listJobs(query) {
  const db = (await loadDb()).map(withApplicants);
  const filtered = applyFilters(db, query);
  const compare = comparators[query.sort] ?? comparators.postedAt;
  const direction = query.order === "asc" ? 1 : -1;
  const sorted = [...filtered].sort((a, b) => compare(a, b) * direction || a.id.localeCompare(b.id));
  const limit = Math.min(Math.max(Number(query.limit) || 12, 1), MAX_LIMIT);
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(Math.max(Number(query.page) || 1, 1), totalPages);
  const data = sorted.slice((page - 1) * limit, page * limit).map(({ responsibilities, requirements, benefits, summary, ...card }) => card);

  return { data, meta: { total, page, limit, totalPages } };
}

async function getJob(id) {
  const job = (await loadDb()).find((item) => item.id === id);
  if (!job) throw new ApiError(404, `Job "${id}" was not found`);
  return withApplicants(job);
}

async function getFacets() {
  const db = await loadDb();
  return {
    total: db.length,
    countries: [...new Set(db.map((job) => job.country))].sort(),
    skills: [...new Set(db.flatMap((job) => job.skills))].sort(),
    categories: countBy(db, (job) => job.category),
  };
}

async function getStats(query) {
  const db = applyFilters((await loadDb()).map(withApplicants), query);
  const now = Date.now();
  const total = db.length;
  const remote = db.filter((job) => job.workMode === "remote").length;
  const avgSalary = total ? Math.round(db.reduce((sum, job) => sum + (job.salaryMin + job.salaryMax) / 2, 0) / total) : 0;

  return {
    total,
    companies: new Set(db.map((job) => job.company)).size,
    remoteShare: total ? Math.round((remote / total) * 100) : 0,
    avgSalary,
    newThisWeek: db.filter((job) => now - new Date(job.postedAt).getTime() <= 7 * DAY).length,
    internships: db.filter((job) => job.type === "internship").length,
    totalApplicants: db.reduce((sum, job) => sum + job.applicants, 0),
    byCategory: countBy(db, (job) => job.category),
    byLevel: countBy(db, (job) => job.level),
    byWorkMode: countBy(db, (job) => job.workMode),
    byCountry: countBy(db, (job) => job.country).slice(0, 8),
    topSkills: countBy(db.flatMap((job) => job.skills), (skill) => skill).slice(0, 12),
    mostWanted: [...db].sort((a, b) => b.applicants - a.applicants).slice(0, 5).map(({ id, title, company, applicants }) => ({ id, title, company, applicants })),
  };
}

async function changeApplicants(id, delta) {
  await getJob(id);
  const overlay = readJSON(APPLICANTS_KEY, {});
  overlay[id] = Math.max(0, (overlay[id] ?? 0) + delta);
  writeJSON(APPLICANTS_KEY, overlay);
  return getJob(id);
}

export async function handleRequest(method, path, { query = {} } = {}) {
  const parts = path.split("/").filter(Boolean);

  if (parts[0] !== "jobs") throw new ApiError(404, `Unknown endpoint ${path}`);

  if (method === "GET" && parts.length === 1) return listJobs(query);
  if (method === "GET" && parts[1] === "facets") return getFacets();
  if (method === "GET" && parts[1] === "stats") return getStats(query);
  if (method === "GET" && parts.length === 2) return getJob(decodeURIComponent(parts[1]));
  if (parts[2] === "applications" && method === "POST") return changeApplicants(decodeURIComponent(parts[1]), 1);
  if (parts[2] === "applications" && method === "DELETE") return changeApplicants(decodeURIComponent(parts[1]), -1);

  throw new ApiError(405, `${method} ${path} is not supported`);
}

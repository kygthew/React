import { apiClient } from "./api/apiClient";
import { toQueryString } from "../utils/query";
import { abortError } from "./api/ApiError";

const TTL = 60_000;
const cache = new Map();
const inflight = new Map();

function withSignal(promise, signal) {
  if (!signal) return promise;
  if (signal.aborted) return Promise.reject(abortError());
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(abortError());
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener("abort", onAbort));
  });
}

function cached(key, loader, { force = false, signal } = {}) {
  const hit = cache.get(key);
  if (!force && hit && Date.now() - hit.time < TTL) return Promise.resolve(hit.value);
  if (!force && inflight.has(key)) return withSignal(inflight.get(key), signal);

  const promise = loader()
    .then((value) => {
      cache.set(key, { value, time: Date.now() });
      return value;
    })
    .finally(() => {
      if (inflight.get(key) === promise) inflight.delete(key);
    });

  inflight.set(key, promise);
  return withSignal(promise, signal);
}

export function invalidateJobsCache(jobId) {
  inflight.clear();
  [...cache.keys()].forEach((key) => {
    if (!jobId || key.startsWith("list:") || key.startsWith("stats:") || key === `job:${jobId}`) {
      cache.delete(key);
    }
  });
}

export function fetchJobs(query, { signal, force } = {}) {
  const key = `list:${toQueryString(query, { keepDefaults: true })}`;
  return cached(key, () => apiClient.get("/jobs", { params: query }), { force, signal });
}

export function fetchJobById(id, { signal, force } = {}) {
  return cached(`job:${id}`, () => apiClient.get(`/jobs/${encodeURIComponent(id)}`), { force, signal });
}

export function fetchJobFacets({ signal, force } = {}) {
  return cached("facets", () => apiClient.get("/jobs/facets"), { force, signal });
}

export function fetchJobStats(filters = {}, { signal, force } = {}) {
  const key = `stats:${toQueryString(filters, { keepDefaults: true })}`;
  return cached(key, () => apiClient.get("/jobs/stats", { params: filters }), { force, signal });
}

export async function registerApplication(jobId) {
  const job = await apiClient.post(`/jobs/${encodeURIComponent(jobId)}/applications`);
  invalidateJobsCache(jobId);
  return job;
}

export async function unregisterApplication(jobId) {
  const job = await apiClient.delete(`/jobs/${encodeURIComponent(jobId)}/applications`);
  invalidateJobsCache(jobId);
  return job;
}

export function toJobSnapshot(job) {
  return {
    title: job.title,
    company: job.company,
    city: job.city,
    country: job.country,
    level: job.level,
    category: job.category,
    workMode: job.workMode,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
  };
}

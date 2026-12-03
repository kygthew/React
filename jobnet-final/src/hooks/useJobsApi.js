import { fetchJobById, fetchJobFacets, fetchJobs, fetchJobStats } from "../services/jobsService";
import { toQueryString } from "../utils/query";
import { useFetch } from "./useFetch";

export function useJobsList(query) {
  const key = `jobs?${toQueryString(query, { keepDefaults: true })}`;
  return useFetch(key, (options) => fetchJobs(query, options));
}

export function useJob(id) {
  return useFetch(id ? `job:${id}` : null, (options) => fetchJobById(id, options));
}

export function useJobFacets() {
  return useFetch("facets", (options) => fetchJobFacets(options));
}

export function useJobStats(filters) {
  const key = `stats?${toQueryString(filters, { keepDefaults: true })}`;
  return useFetch(key, (options) => fetchJobStats(filters, options));
}

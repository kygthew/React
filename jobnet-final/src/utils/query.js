import { CATEGORIES, JOB_TYPES, LEVELS, PAGE_SIZES, POSTED_WITHIN, SORT_FIELDS, WORK_MODES } from "./constants";

export const DEFAULT_JOB_QUERY = {
  q: "",
  category: "",
  type: "",
  level: "",
  workMode: "",
  country: "",
  salaryMin: "",
  postedWithin: "",
  sort: "postedAt",
  order: "desc",
  page: 1,
  limit: 12,
};

const allowed = (list, value) => (list.some((item) => item.value === value) ? value : "");

export function parseJobQuery(source) {
  const get = (key) => (source.get(key) ?? "").trim();
  const page = Number.parseInt(get("page"), 10);
  const limit = Number.parseInt(get("limit"), 10);
  const salary = Number.parseInt(get("salaryMin"), 10);
  const sort = allowed(SORT_FIELDS, get("sort"));
  const order = get("order");

  return {
    q: get("q").slice(0, 80),
    category: allowed(CATEGORIES, get("category")),
    type: allowed(JOB_TYPES, get("type")),
    level: allowed(LEVELS, get("level")),
    workMode: allowed(WORK_MODES, get("workMode")),
    country: get("country"),
    salaryMin: Number.isFinite(salary) && salary > 0 ? String(salary) : "",
    postedWithin: allowed(POSTED_WITHIN, get("postedWithin")),
    sort: sort || DEFAULT_JOB_QUERY.sort,
    order: order === "asc" || order === "desc" ? order : DEFAULT_JOB_QUERY.order,
    page: Number.isFinite(page) && page > 0 ? page : 1,
    limit: PAGE_SIZES.includes(limit) ? limit : DEFAULT_JOB_QUERY.limit,
  };
}

export function toQueryString(query, { keepDefaults = false } = {}) {
  const params = new URLSearchParams();
  Object.keys(query)
    .sort()
    .forEach((key) => {
      const value = query[key];
      if (value === "" || value === null || value === undefined) return;
      if (!keepDefaults && String(DEFAULT_JOB_QUERY[key]) === String(value)) return;
      params.set(key, String(value));
    });
  return params.toString();
}

export function countActiveFilters(query) {
  return ["category", "type", "level", "workMode", "country", "salaryMin", "postedWithin"].filter((key) => query[key]).length;
}

import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";
import { DEFAULT_JOB_QUERY, countActiveFilters, parseJobQuery, toQueryString } from "../utils/query";

export function useJobSearch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = useMemo(() => parseJobQuery(searchParams), [searchParams]);

  const update = useCallback(
    (changes, { replace = false } = {}) => {
      setSearchParams(
        (previous) => {
          const next = { ...parseJobQuery(previous), ...changes };
          if (!("page" in changes)) next.page = 1;
          return toQueryString(next);
        },
        { replace }
      );
    },
    [setSearchParams]
  );

  const reset = useCallback(() => {
    setSearchParams((previous) => toQueryString({ ...DEFAULT_JOB_QUERY, limit: parseJobQuery(previous).limit }));
  }, [setSearchParams]);

  return { query, update, reset, activeFilters: countActiveFilters(query) };
}

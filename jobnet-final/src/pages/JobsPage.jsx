import { useCallback, useState } from "react";
import JobCard, { JobCardSkeleton } from "../components/jobs/JobCard";
import JobFilters from "../components/jobs/JobFilters";
import SearchInput from "../components/jobs/SearchInput";
import Pagination from "../components/ui/Pagination";
import StatePanel, { ErrorState } from "../components/ui/StatePanel";
import OfflineNotice from "../components/ui/OfflineNotice";
import { useJobSearch } from "../hooks/useJobSearch";
import { useJobFacets, useJobsList } from "../hooks/useJobsApi";
import { useAuth } from "../hooks/useAuth";
import { useApplications } from "../hooks/useApplications";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { PAGE_SIZES, SORT_FIELDS } from "../utils/constants";

function JobsPage() {
  useDocumentTitle("Jobs");
  const { query, update, reset, activeFilters } = useJobSearch();
  const { data, error, loading, isStale, reload } = useJobsList(query);
  const facets = useJobFacets();
  const { user } = useAuth();
  const { findByJob } = useApplications(user?.uid);
  const online = useOnlineStatus();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const handleSearch = useCallback((q) => update({ q }, { replace: true }), [update]);

  function changePage(page) {
    update({ page });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const meta = data?.meta;
  const from = meta && meta.total ? (meta.page - 1) * meta.limit + 1 : 0;
  const to = meta ? Math.min(meta.page * meta.limit, meta.total) : 0;

  let content;
  if (error && !online) {
    content = <OfflineNotice />;
  } else if (error) {
    content = <ErrorState title="We couldn't load vacancies" error={error} onRetry={reload} />;
  } else if (!data) {
    content = (
      <div className="job-grid">
        {Array.from({ length: Math.min(query.limit, 6) }, (_, index) => <JobCardSkeleton key={index} />)}
      </div>
    );
  } else if (data.data.length === 0) {
    content = (
      <StatePanel title="No jobs match your search" text="Try another keyword or remove some filters.">
        <button type="button" className="button button-primary" onClick={reset}>Clear search and filters</button>
      </StatePanel>
    );
  } else {
    content = (
      <>
        <div className={`job-grid ${loading || isStale ? "is-refreshing" : ""}`} aria-busy={loading}>
          {data.data.map((job) => (
            <JobCard key={job.id} job={job} applied={Boolean(findByJob(job.id))} />
          ))}
        </div>
        <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={changePage} />
      </>
    );
  }

  return (
    <div className="page">
      <header className="page-header">
        <span className="eyebrow">THE OPPORTUNITY BOARD</span>
        <h1 className="page-title">Explore opportunities<span className="brand-dot">.</span></h1>
        <SearchInput value={query.q} onSearch={handleSearch} />
      </header>

      <div className="jobs-layout">
        <aside className={`jobs-sidebar ${filtersOpen ? "is-open" : ""}`}>
          <JobFilters
            query={query}
            countries={facets.data?.countries ?? []}
            onChange={update}
            onReset={reset}
            activeCount={activeFilters}
          />
        </aside>

        <section className="jobs-results" aria-live="polite">
          <div className="toolbar">
            <button type="button" className="button button-ghost button-small filters-toggle" onClick={() => setFiltersOpen((open) => !open)} aria-expanded={filtersOpen}>
              ☰ Filters {activeFilters > 0 && `(${activeFilters})`}
            </button>

            <p className="results-count">
              {meta ? (
                <>
                  <strong>{meta.total}</strong> jobs · showing {from}–{to}
                </>
              ) : (
                "Searching…"
              )}
              {loading && data && <span className="inline-spinner" aria-label="Updating" />}
            </p>

            <div className="toolbar-controls">
              <label className="inline-field">
                <span>Sort</span>
                <select value={query.sort} onChange={(event) => update({ sort: event.target.value })}>
                  {SORT_FIELDS.map((field) => <option key={field.value} value={field.value}>{field.label}</option>)}
                </select>
              </label>
              <button
                type="button"
                className="icon-button"
                onClick={() => update({ order: query.order === "asc" ? "desc" : "asc" })}
                aria-label={query.order === "asc" ? "Ascending, switch to descending" : "Descending, switch to ascending"}
                title={query.order === "asc" ? "Ascending" : "Descending"}
              >
                {query.order === "asc" ? "↑" : "↓"}
              </button>
              <label className="inline-field">
                <span>Per page</span>
                <select value={query.limit} onChange={(event) => update({ limit: Number(event.target.value) })}>
                  {PAGE_SIZES.map((size) => <option key={size} value={size}>{size}</option>)}
                </select>
              </label>
            </div>
          </div>

          {content}
        </section>
      </div>
    </div>
  );
}

export default JobsPage;

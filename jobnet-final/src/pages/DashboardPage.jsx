import { useMemo, useState } from "react";
import { Link } from "react-router";
import { ErrorState, LoadingState } from "../components/ui/StatePanel";
import { useJobStats } from "../hooks/useJobsApi";
import { useAuth } from "../hooks/useAuth";
import { useApplications } from "../hooks/useApplications";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { APPLICATION_STATUSES, CATEGORIES, LEVELS, WORK_MODES, labelOf } from "../utils/constants";
import { formatMoney } from "../utils/format";
import { toQueryString } from "../utils/query";

function BarList({ title, items, max, getLabel, getLink }) {
  return (
    <section className="panel">
      <h3>{title}</h3>
      {items.length === 0 ? (
        <p className="muted">No data for this selection.</p>
      ) : (
        <ul className="bar-list">
          {items.map((item) => (
            <li key={item.key}>
              <Link className="bar-row" to={getLink(item.key)}>
                <span className="bar-label">{getLabel(item.key)}</span>
                <span className="bar-track"><span className="bar-fill" style={{ width: `${Math.max(4, (item.count / max) * 100)}%` }} /></span>
                <span className="bar-value">{item.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function StatCard({ label, value, note, to }) {
  const body = (
    <>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      {note && <span className="stat-note">{note}</span>}
    </>
  );
  return to ? <Link className="stat-card" to={to}>{body}</Link> : <div className="stat-card">{body}</div>;
}

function DashboardPage() {
  useDocumentTitle("Dashboard");
  const { user } = useAuth();
  const [category, setCategory] = useState("");
  const [workMode, setWorkMode] = useState("");
  const filters = useMemo(() => ({ category, workMode }), [category, workMode]);
  const { data: stats, error, loading, reload } = useJobStats(filters);
  const { applications, stats: mine } = useApplications(user?.uid);

  const jobsLink = (extra = {}) => {
    const qs = toQueryString({ ...filters, ...extra });
    return qs ? `/jobs?${qs}` : "/jobs";
  };

  const statusItems = APPLICATION_STATUSES.map((status) => ({
    key: status.value,
    count: applications.filter((item) => item.status === status.value).length,
  })).filter((item) => item.count > 0);

  return (
    <div className="page">
      <header className="page-header">
        <span className="eyebrow">MARKET OVERVIEW</span>
        <h1 className="page-title">Dashboard<span className="brand-dot">.</span></h1>
        <p className="page-lead">Numbers are calculated from live API data. Filter the market or click any bar to open the matching jobs.</p>
      </header>

      <section className="panel dashboard-filters" aria-label="Dashboard filters">
        <div className="filter-group">
          <label className="filter-label" htmlFor="dash-category">Category</label>
          <select id="dash-category" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
        <fieldset className="filter-group">
          <legend className="filter-label">Work mode</legend>
          <div className="chip-group">
            {[{ value: "", label: "All" }, ...WORK_MODES].map((mode) => (
              <button type="button" key={mode.value || "all"} className={`chip ${workMode === mode.value ? "chip-active" : ""}`} aria-pressed={workMode === mode.value} onClick={() => setWorkMode(mode.value)}>
                {mode.label}
              </button>
            ))}
          </div>
        </fieldset>
        <Link className="button button-primary" to={jobsLink()}>Open these jobs →</Link>
      </section>

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !stats ? (
        <LoadingState title="Crunching the numbers..." />
      ) : (
        <div className={loading ? "is-refreshing" : ""}>
          <section className="stats-grid">
            <StatCard label="Open positions" value={stats.total} note={`${stats.companies} companies hiring`} to={jobsLink()} />
            <StatCard label="Average salary" value={formatMoney(stats.avgSalary)} note="per month, mid-range" to={jobsLink({ sort: "salary" })} />
            <StatCard label="Remote share" value={`${stats.remoteShare}%`} note="fully remote roles" to={jobsLink({ workMode: "remote" })} />
            <StatCard label="New this week" value={stats.newThisWeek} note="posted in the last 7 days" to={jobsLink({ postedWithin: "7" })} />
            <StatCard label="Internships" value={stats.internships} note="for students & graduates" to={jobsLink({ type: "internship" })} />
            <StatCard label="Applicants" value={stats.totalApplicants.toLocaleString("en-US")} note="across all positions" to={jobsLink({ sort: "applicants" })} />
          </section>

          <div className="breakdown-grid">
            <BarList title="By category" items={stats.byCategory} max={stats.byCategory[0]?.count ?? 1} getLabel={(key) => labelOf(CATEGORIES, key)} getLink={(key) => jobsLink({ category: key })} />
            <BarList title="By level" items={stats.byLevel} max={stats.byLevel[0]?.count ?? 1} getLabel={(key) => labelOf(LEVELS, key)} getLink={(key) => jobsLink({ level: key })} />
            <BarList title="Top countries" items={stats.byCountry} max={stats.byCountry[0]?.count ?? 1} getLabel={(key) => key} getLink={(key) => jobsLink({ country: key })} />

            <section className="panel">
              <h3>Most requested skills</h3>
              <div className="skill-row">
                {stats.topSkills.map((item) => (
                  <Link key={item.key} className="skill skill-link" to={jobsLink({ q: item.key })}>
                    {item.key} <span className="skill-count">{item.count}</span>
                  </Link>
                ))}
              </div>
              <h3 className="panel-subtitle">Most popular vacancies</h3>
              <ol className="rank-list">
                {stats.mostWanted.map((job) => (
                  <li key={job.id}>
                    <Link to={`/jobs/${job.id}`}>{job.title}</Link>
                    <span className="muted small">{job.company} · {job.applicants} applicants</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      )}

      <section className="section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">PERSONAL</span>
            <h2>My job search<span className="brand-dot">.</span></h2>
          </div>
          {user && <Link className="button button-ghost" to="/applications">All applications →</Link>}
        </div>

        {!user ? (
          <div className="panel center">
            <p className="muted">Log in to see statistics about your own applications.</p>
            <Link className="button button-primary" to="/login" state={{ from: { pathname: "/dashboard" } }}>Log in</Link>
          </div>
        ) : (
          <>
            <section className="stats-grid">
              <StatCard label="Applications" value={mine.total} note={`${mine.active} still active`} to="/applications" />
              <StatCard label="Interviews" value={mine.interview} to="/applications?status=interview" />
              <StatCard label="Offers" value={mine.offer} note={`${mine.successRate}% success rate`} to="/applications?status=offer" />
              <StatCard label="Average match" value={`${mine.avgMatch}%`} note="resume vs job" />
            </section>
            {statusItems.length > 0 && (
              <BarList title="Applications by status" items={statusItems} max={Math.max(...statusItems.map((item) => item.count))} getLabel={(key) => labelOf(APPLICATION_STATUSES, key)} getLink={(key) => `/applications?status=${key}`} />
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default DashboardPage;

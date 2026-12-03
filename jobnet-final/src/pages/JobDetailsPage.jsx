import { useCallback } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import ApplyPanel from "../components/jobs/ApplyPanel";
import FavoriteButton from "../components/jobs/FavoriteButton";
import StatePanel, { ErrorState, LoadingState } from "../components/ui/StatePanel";
import OfflineNotice from "../components/ui/OfflineNotice";
import { useJob } from "../hooks/useJobsApi";
import { useAuth } from "../hooks/useAuth";
import { useResumes } from "../hooks/useResumes";
import { useApplications } from "../hooks/useApplications";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { CATEGORIES, JOB_TYPES, LEVELS, WORK_MODES, labelOf } from "../utils/constants";
import { daysLeft, formatDate, formatSalary, initials, timeAgo } from "../utils/format";

function JobDetailsPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const online = useOnlineStatus();
  const { user } = useAuth();
  const { data: job, error, loading, isStale, reload } = useJob(jobId);
  const { resumes, loading: resumesLoading } = useResumes(user?.uid);
  const { findByJob, apply } = useApplications(user?.uid);

  useDocumentTitle(job && !isStale ? job.title : "Job details");

  const handleApply = useCallback(
    async (target, resume, note) => {
      const result = await apply(target, resume, note);
      reload();
      return result;
    },
    [apply, reload]
  );

  const goBack = () => (location.key !== "default" ? navigate(-1) : navigate("/jobs"));

  const nav = (
    <div className="back-row">
      <button type="button" className="button button-ghost button-small" onClick={goBack}>← Back</button>
      <Link className="button button-ghost button-small" to="/jobs">All jobs</Link>
    </div>
  );

  if (error?.status === 404) {
    return (
      <div className="page">
        {nav}
        <StatePanel variant="error" icon="?" title="Vacancy not found" text={`There is no vacancy with id “${jobId}”. It may have been closed or the link is wrong.`}>
          <Link className="button button-primary" to="/jobs">Browse all jobs</Link>
        </StatePanel>
      </div>
    );
  }

  if (error) {
    return !online ? <OfflineNotice /> : (
      <div className="page">
        {nav}
        <ErrorState title="We couldn't load this vacancy" error={error} onRetry={reload} />
      </div>
    );
  }

  if (!job || isStale) {
    return (
      <div className="page">
        {nav}
        <LoadingState title="Loading vacancy..." />
      </div>
    );
  }

  const existing = findByJob(job.id);

  const facts = [
    ["Salary", `${formatSalary(job)} / month`],
    ["Location", `${job.city}, ${job.country}`],
    ["Work mode", labelOf(WORK_MODES, job.workMode)],
    ["Job type", labelOf(JOB_TYPES, job.type)],
    ["Level", labelOf(LEVELS, job.level)],
    ["Experience", job.experience],
    ["Category", labelOf(CATEGORIES, job.category)],
    ["Languages", job.languages.join(", ")],
    ["Openings", job.openings],
    ["Applicants", `${job.applicants}${loading ? " …" : ""}`],
    ["Posted", `${formatDate(job.postedAt)} (${timeAgo(job.postedAt)})`],
    ["Deadline", `${formatDate(job.deadline)} · ${daysLeft(job.deadline)}`],
  ];

  return (
    <div className="page">
      {nav}

      <div className="details-layout">
        <article className="details-main">
          <div className="details-cover">
            <span>OPPORTUNITY SPOTLIGHT</span>
            <span className="cover-star" aria-hidden="true">✳</span>
          </div>

          <div className="details-body">
            <span className="details-company-mark" aria-hidden="true">{initials(job.company)}</span>
            <div className="details-heading">
              <div>
                <h1>{job.title}</h1>
                <p className="company-name">
                  {job.company} · {job.industry} · {job.companySize} employees
                </p>
              </div>
              <FavoriteButton job={job} variant="button" />
            </div>

            <div className="skill-row">
              {job.skills.map((skill) => (
                <Link key={skill} className="skill skill-link" to={`/jobs?q=${encodeURIComponent(skill)}`}>{skill}</Link>
              ))}
            </div>

            <section className="details-section">
              <h2>About the role</h2>
              <p>{job.summary}</p>
            </section>

            <section className="details-section">
              <h2>What you will do</h2>
              <ul className="check-list">{job.responsibilities.map((item) => <li key={item}>{item}</li>)}</ul>
            </section>

            <section className="details-section">
              <h2>Requirements</h2>
              <ul className="check-list">{job.requirements.map((item) => <li key={item}>{item}</li>)}</ul>
            </section>

            <section className="details-section">
              <h2>Benefits</h2>
              <div className="tag-row">{job.benefits.map((item) => <span className="tag" key={item}>{item}</span>)}</div>
            </section>
          </div>
        </article>

        <aside className="details-side">
          <ApplyPanel
            key={job.id}
            job={job}
            user={user}
            resumes={resumes}
            resumesLoading={resumesLoading}
            existing={existing}
            onApply={handleApply}
          />

          <section className="panel">
            <h3>Key details</h3>
            <dl className="facts">
              {facts.map(([label, value]) => (
                <div className="fact" key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default JobDetailsPage;

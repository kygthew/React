import { Link } from "react-router";
import FavoriteButton from "./FavoriteButton";
import { JOB_TYPES, LEVELS, WORK_MODES, labelOf } from "../../utils/constants";
import { formatSalary, initials, timeAgo } from "../../utils/format";

function JobCard({ job, applied = false }) {
  return (
    <article className="job-card">
      <div className="job-card-head">
        <span className="company-mark" aria-hidden="true">{initials(job.company)}</span>
        <div className="job-card-title">
          <Link to={`/jobs/${job.id}`} className="job-link">
            <h3>{job.title}</h3>
          </Link>
          <p className="company-name">{job.company} · {job.city}, {job.country}</p>
        </div>
        <FavoriteButton job={job} />
      </div>

      <div className="tag-row">
        <span className={`tag tag-mode-${job.workMode}`}>{labelOf(WORK_MODES, job.workMode)}</span>
        <span className="tag">{labelOf(JOB_TYPES, job.type)}</span>
        <span className="tag">{labelOf(LEVELS, job.level)}</span>
        {applied && <span className="tag tag-applied">✓ Applied</span>}
      </div>

      <div className="job-card-foot">
        <strong className="salary">{formatSalary(job)}</strong>
        <span className="job-meta">◷ {timeAgo(job.postedAt)} · {job.applicants} applicants</span>
      </div>

      <div className="skill-row">
        {job.skills.slice(0, 4).map((skill) => (
          <span className="skill" key={skill}>{skill}</span>
        ))}
      </div>
    </article>
  );
}

export function JobCardSkeleton() {
  return (
    <div className="job-card job-card-skeleton" aria-hidden="true">
      <div className="skeleton skeleton-title" />
      <div className="skeleton skeleton-line" />
      <div className="skeleton skeleton-line short" />
    </div>
  );
}

export default JobCard;

import { CATEGORIES, LEVELS, WORK_MODES, labelOf } from "../../utils/constants";
import { formatDate, formatMoney } from "../../utils/format";

function ResumeCard({ resume, applicationsCount, onEdit, onDelete }) {
  return (
    <article className="resume-card">
      <div className="resume-card-head">
        <div>
          <h3>{resume.title}</h3>
          <p className="muted">{resume.fullName}</p>
        </div>
        <span className="tag">{labelOf(LEVELS, resume.level)}</span>
      </div>

      <dl className="mini-facts">
        <div><dt>Field</dt><dd>{labelOf(CATEGORIES, resume.category)}</dd></div>
        <div><dt>Work mode</dt><dd>{resume.workMode === "any" ? "Any" : labelOf(WORK_MODES, resume.workMode)}</dd></div>
        <div><dt>Expected</dt><dd>{resume.expectedSalary ? formatMoney(resume.expectedSalary) : "Open"}</dd></div>
        <div><dt>Used in</dt><dd>{applicationsCount} application{applicationsCount === 1 ? "" : "s"}</dd></div>
      </dl>

      <div className="skill-row">
        {resume.skills.map((skill) => <span className="skill" key={skill}>{skill}</span>)}
      </div>

      {resume.summary && <p className="resume-summary">{resume.summary}</p>}

      <div className="card-actions">
        <span className="muted small">Updated {formatDate(resume.updatedAt)}</span>
        <div>
          <button type="button" className="button button-ghost button-small" onClick={() => onEdit(resume)}>Edit</button>
          <button type="button" className="button button-ghost button-small danger-text" onClick={() => onDelete(resume)}>Delete</button>
        </div>
      </div>
    </article>
  );
}

export default ResumeCard;

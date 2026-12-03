import { useState } from "react";
import { Link } from "react-router";
import StatusBadge from "./StatusBadge";
import MatchMeter from "../ui/MatchMeter";
import { canProgress } from "../../utils/matching";
import { formatDate, formatSalary } from "../../utils/format";

function ApplicationCard({ application, onRespond, onWithdraw, onDelete, onSaveNote }) {
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(application.coverNote ?? "");
  const open = canProgress(application.status);

  async function run(action) {
    setBusy(true);
    try {
      await action();
    } catch {
      return;
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className={`application-card is-${application.status}`}>
      <div className="application-head">
        <MatchMeter score={application.matchScore} />
        <div className="application-title">
          <Link to={`/jobs/${application.jobId}`}><h3>{application.job.title}</h3></Link>
          <p className="muted">
            {application.job.company} · {application.job.city} · {formatSalary(application.job)}
          </p>
        </div>
        <StatusBadge status={application.status} />
      </div>

      <ol className="timeline">
        {application.history.map((entry, index) => (
          <li key={`${entry.at}-${index}`} className={`timeline-${entry.status}`}>
            <span className="timeline-dot" />
            <div>
              <strong>{entry.note}</strong>
              <span className="muted small">{formatDate(entry.at)}</span>
            </div>
          </li>
        ))}
      </ol>

      <p className="muted small">Resume: “{application.resumeTitle}”</p>

      {editing ? (
        <div className="note-editor">
          <textarea rows={2} value={note} maxLength={300} onChange={(event) => setNote(event.target.value)} aria-label="Note to employer" />
          <div className="card-actions-inline">
            <button type="button" className="button button-ghost button-small" onClick={() => { setNote(application.coverNote ?? ""); setEditing(false); }}>Cancel</button>
            <button type="button" className="button button-primary button-small" disabled={busy} onClick={() => run(async () => { await onSaveNote(application, note); setEditing(false); })}>Save note</button>
          </div>
        </div>
      ) : (
        application.coverNote && <p className="cover-note">“{application.coverNote}”</p>
      )}

      <div className="card-actions">
        <div className="card-actions-inline">
          {open && (
            <button type="button" className="button button-primary button-small" disabled={busy} onClick={() => run(() => onRespond(application))}>
              {busy ? "Waiting..." : application.status === "applied" ? "Get employer response" : "Get interview result"}
            </button>
          )}
          {open && !editing && (
            <button type="button" className="button button-ghost button-small" onClick={() => setEditing(true)}>Edit note</button>
          )}
        </div>
        <div className="card-actions-inline">
          {open && (
            <button type="button" className="button button-ghost button-small" disabled={busy} onClick={() => onWithdraw(application)}>Withdraw</button>
          )}
          <button type="button" className="button button-ghost button-small danger-text" disabled={busy} onClick={() => onDelete(application)}>Delete</button>
        </div>
      </div>
    </article>
  );
}

export default ApplicationCard;

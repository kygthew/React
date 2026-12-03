import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router";
import MatchDetails from "./MatchDetails";
import StatusBadge from "../applications/StatusBadge";
import Spinner from "../ui/Spinner";
import { computeMatch, pickBestResume } from "../../utils/matching";
import { useToast } from "../../hooks/useToast";

function ApplyPanel({ job, user, resumes, resumesLoading, existing, onApply }) {
  const location = useLocation();
  const { notify } = useToast();
  const [selectedId, setSelectedId] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const best = useMemo(() => pickBestResume(job, resumes), [job, resumes]);
  const resume = resumes.find((item) => item.id === selectedId) ?? best?.resume ?? null;
  const match = useMemo(() => (resume ? computeMatch(job, resume) : null), [job, resume]);

  if (!user) {
    return (
      <section className="panel apply-panel">
        <h3>Apply with JobNet</h3>
        <p className="muted">Log in to check how well your resume matches this job and apply in one click.</p>
        <Link className="button button-primary button-block" to="/login" state={{ from: location }}>
          Log in to apply
        </Link>
      </section>
    );
  }

  if (existing) {
    return (
      <section className="panel apply-panel">
        <h3>Your application</h3>
        <div className="applied-row">
          <StatusBadge status={existing.status} />
          <span className="muted">{existing.matchScore}% match · resume “{existing.resumeTitle}”</span>
        </div>
        <Link className="button button-ghost button-block" to="/applications">
          Track application →
        </Link>
      </section>
    );
  }

  if (resumesLoading) {
    return (
      <section className="panel apply-panel center">
        <Spinner />
      </section>
    );
  }

  if (resumes.length === 0) {
    return (
      <section className="panel apply-panel">
        <h3>Apply with JobNet</h3>
        <p className="muted">You need a resume to apply. It takes a minute and you can reuse it for every job.</p>
        <Link className="button button-primary button-block" to={`/resumes?new=1&returnTo=/jobs/${job.id}`}>
          + Create a resume
        </Link>
      </section>
    );
  }

  async function handleApply(event) {
    event.preventDefault();
    if (note.length > 300) {
      setError("The note must be 300 characters or less.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await onApply(job, resume, note);
      notify(`Application sent! Your match score is ${result.score}%.`);
      setNote("");
    } catch (applyError) {
      setError(applyError.message || "Could not send the application.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel apply-panel" onSubmit={handleApply}>
      <h3>Apply with JobNet</h3>

      <div className="form-field">
        <label htmlFor="apply-resume">Resume</label>
        <select id="apply-resume" value={resume?.id ?? ""} onChange={(event) => setSelectedId(event.target.value)}>
          {resumes.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}{item.id === best?.resume.id ? " (best match)" : ""}
            </option>
          ))}
        </select>
      </div>

      {match && <MatchDetails match={match} />}

      <div className="form-field">
        <label htmlFor="apply-note">Note to employer <span className="muted">(optional)</span></label>
        <textarea id="apply-note" rows={3} value={note} maxLength={300} onChange={(event) => setNote(event.target.value)} placeholder="Why are you a good fit?" />
        <span className="field-hint">{note.length}/300</span>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}

      <button type="submit" className="button button-primary button-block" disabled={busy}>
        {busy ? "Sending..." : "Apply now →"}
      </button>
    </form>
  );
}

export default ApplyPanel;

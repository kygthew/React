import { useState } from "react";
import { Link, useNavigate } from "react-router";
import StatusBadge from "../components/applications/StatusBadge";
import StatePanel, { LoadingState } from "../components/ui/StatePanel";
import MatchMeter from "../components/ui/MatchMeter";
import { useAuth } from "../hooks/useAuth";
import { useFavorites } from "../hooks/useFavorites";
import { useResumes } from "../hooks/useResumes";
import { useApplications } from "../hooks/useApplications";
import { useToast } from "../hooks/useToast";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { formatDate, formatSalary, initials } from "../utils/format";

function FavoriteRow({ favorite, onSave, onRemove }) {
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(favorite.note ?? "");

  async function save() {
    await onSave(favorite.jobId, note);
    setEditing(false);
  }

  return (
    <li className="favorite-row">
      <div className="favorite-main">
        <Link to={`/jobs/${favorite.jobId}`} className="favorite-title">{favorite.job.title}</Link>
        <span className="muted small">{favorite.job.company} · {favorite.job.city} · {formatSalary(favorite.job)}</span>
        {editing ? (
          <div className="note-editor">
            <textarea rows={2} maxLength={200} value={note} onChange={(event) => setNote(event.target.value)} aria-label={`Note for ${favorite.job.title}`} placeholder="e.g. Ask a friend who works there" />
            <div className="card-actions-inline">
              <button type="button" className="button button-ghost button-small" onClick={() => { setNote(favorite.note ?? ""); setEditing(false); }}>Cancel</button>
              <button type="button" className="button button-primary button-small" onClick={save}>Save note</button>
            </div>
          </div>
        ) : (
          favorite.note && <p className="cover-note">{favorite.note}</p>
        )}
      </div>
      {!editing && (
        <div className="card-actions-inline">
          <button type="button" className="button button-ghost button-small" onClick={() => setEditing(true)}>{favorite.note ? "Edit note" : "Add note"}</button>
          <button type="button" className="button button-ghost button-small danger-text" onClick={() => onRemove(favorite.jobId)}>Remove</button>
        </div>
      )}
    </li>
  );
}

function ProfilePage() {
  useDocumentTitle("Profile");
  const { user, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const { favorites, loading: favoritesLoading, updateNote, remove } = useFavorites();
  const { resumes } = useResumes(user.uid);
  const { applications, stats, loading: applicationsLoading } = useApplications(user.uid);

  async function handleLogout() {
    try {
      await logout();
      notify("You have been logged out.", "info");
      navigate("/");
    } catch {
      notify("Could not log out.", "error");
    }
  }

  return (
    <div className="page">
      <section className="profile-hero">
        <span className="avatar avatar-large">{initials(user.displayName)}</span>
        <div className="profile-info">
          <span className="eyebrow">MY ACCOUNT</span>
          <h1>{user.displayName}</h1>
          <dl className="profile-meta">
            <div><dt>Email</dt><dd>{user.email}</dd></div>
            <div><dt>Member since</dt><dd>{formatDate(user.createdAt)}</dd></div>
            <div><dt>Last login</dt><dd>{formatDate(user.lastLoginAt)}</dd></div>
          </dl>
        </div>
        <button type="button" className="button button-ghost" onClick={handleLogout}>Log out</button>
      </section>

      <section className="stats-grid">
        <Link className="stat-card" to="#favorites"><span className="stat-label">Saved jobs</span><strong className="stat-value">{favorites.length}</strong></Link>
        <Link className="stat-card" to="/resumes"><span className="stat-label">Resumes</span><strong className="stat-value">{resumes.length}</strong></Link>
        <Link className="stat-card" to="/applications"><span className="stat-label">Applications</span><strong className="stat-value">{stats.total}</strong><span className="stat-note">{stats.active} active</span></Link>
        <Link className="stat-card" to="/applications?status=offer"><span className="stat-label">Offers</span><strong className="stat-value">{stats.offer}</strong><span className="stat-note">{stats.interview} interviews</span></Link>
      </section>

      <div className="profile-grid">
        <section className="panel" id="favorites">
          <div className="panel-head">
            <h2>Saved jobs</h2>
            <Link className="link-button" to="/jobs">Find more</Link>
          </div>
          {favoritesLoading ? (
            <LoadingState title="Loading saved jobs..." />
          ) : favorites.length === 0 ? (
            <StatePanel title="No saved jobs" text="Tap ♡ on any vacancy to keep it here." />
          ) : (
            <ul className="favorite-list">
              {favorites.map((favorite) => (
                <FavoriteRow key={favorite.jobId} favorite={favorite} onSave={updateNote} onRemove={remove} />
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Recent activity</h2>
            <Link className="link-button" to="/applications">See all</Link>
          </div>
          {applicationsLoading ? (
            <LoadingState title="Loading activity..." />
          ) : applications.length === 0 ? (
            <StatePanel title="No applications yet" text="Your applications will appear here.">
              <Link className="button button-primary button-small" to="/jobs">Browse jobs</Link>
            </StatePanel>
          ) : (
            <ul className="activity-list">
              {applications.slice(0, 5).map((item) => (
                <li key={item.id}>
                  <MatchMeter score={item.matchScore} size="sm" />
                  <div>
                    <Link to={`/jobs/${item.jobId}`}>{item.job.title}</Link>
                    <span className="muted small">{item.job.company} · {formatDate(item.updatedAt)}</span>
                  </div>
                  <StatusBadge status={item.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default ProfilePage;

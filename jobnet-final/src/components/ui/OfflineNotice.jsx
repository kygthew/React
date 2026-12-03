import { Link } from "react-router";
import { useOnlineStatus } from "../../hooks/useOnlineStatus";

function OfflineNotice() {
  const online = useOnlineStatus();

  return (
    <div className="page">
      <section className="offline-card">
        <span className="offline-icon" aria-hidden="true">⌁</span>
        <span className="eyebrow">{online ? "BACK ONLINE" : "YOU ARE OFFLINE"}</span>
        <h1>{online ? "Connection restored." : "No connection right now."}</h1>
        <p>
          {online
            ? "You can reload the page to get fresh data."
            : "This page needs the network and was not saved yet. Pages and vacancies you opened before are still available."}
        </p>
        <div className="state-actions">
          <button type="button" className="button button-primary" onClick={() => window.location.reload()}>
            {online ? "Reload" : "Try again"}
          </button>
          <Link className="button button-ghost" to="/jobs">Saved job list</Link>
          <Link className="button button-ghost" to="/profile">My profile</Link>
        </div>
      </section>
    </div>
  );
}

export default OfflineNotice;

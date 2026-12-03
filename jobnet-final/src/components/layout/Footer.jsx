import { Link } from "react-router";
import { useInstallPrompt } from "../../hooks/useInstallPrompt";

function Footer() {
  const { canInstall, install } = useInstallPrompt();

  return (
    <footer className="footer">
      <div className="footer-inner">
        <span className="footer-brand">✳ JobNet</span>
        <nav className="footer-links" aria-label="Footer">
          <Link to="/jobs">Jobs</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/about">About</Link>
        </nav>
        {canInstall ? (
          <button type="button" className="button button-ghost button-small" onClick={install}>
            ⤓ Install app
          </button>
        ) : (
          <span>Built to help your next chapter begin.</span>
        )}
      </div>
    </footer>
  );
}

export default Footer;

import { Link, useLocation } from "react-router";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

function NotFoundPage() {
  useDocumentTitle("Page not found");
  const { pathname } = useLocation();

  return (
    <div className="page">
      <section className="hero hero-compact">
        <div className="hero-orb orb-one" />
        <div className="hero-orb orb-two" />
        <div className="hero-text">
          <span className="eyebrow eyebrow-light">ERROR 404</span>
          <h1>
            This page took
            <br />
            <span>another career path.</span>
          </h1>
          <p>
            We couldn't find <code>{pathname}</code>. The link may be broken or the page was moved.
          </p>
          <div className="state-actions left">
            <Link className="button button-primary" to="/">Go home</Link>
            <Link className="button button-light" to="/jobs">Browse jobs</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default NotFoundPage;

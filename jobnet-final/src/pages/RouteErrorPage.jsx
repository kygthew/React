import { Link, useRouteError } from "react-router";

function RouteErrorPage() {
  const error = useRouteError();

  return (
    <div className="page">
      <div className="state-panel state-error" role="alert">
        <span className="state-icon">!</span>
        <h3>Something broke on this page</h3>
        <p>{error?.statusText || error?.message || "Unexpected error."}</p>
        <div className="state-actions">
          <Link className="button button-primary" to="/" reloadDocument>Go home</Link>
        </div>
      </div>
    </div>
  );
}

export default RouteErrorPage;

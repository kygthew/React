import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { LoadingState } from "../ui/StatePanel";

function GuestRoute() {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <div className="page">
        <LoadingState title="Checking your session..." />
      </div>
    );
  }

  if (user) {
    const from = location.state?.from;
    const target = from ? `${from.pathname}${from.search ?? ""}${from.hash ?? ""}` : "/profile";
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}

export default GuestRoute;

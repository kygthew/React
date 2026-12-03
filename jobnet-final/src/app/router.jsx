import { lazy } from "react";
import { createBrowserRouter } from "react-router";
import RootLayout from "../layouts/RootLayout";
import ProtectedRoute from "../components/auth/ProtectedRoute";
import GuestRoute from "../components/auth/GuestRoute";
import HomePage from "../pages/HomePage";
import JobsPage from "../pages/JobsPage";
import RouteErrorPage from "../pages/RouteErrorPage";

const AboutPage = lazy(() => import("../pages/AboutPage"));
const LoginPage = lazy(() => import("../pages/LoginPage"));
const SignupPage = lazy(() => import("../pages/SignupPage"));
const JobDetailsPage = lazy(() => import("../pages/JobDetailsPage"));
const DashboardPage = lazy(() => import("../pages/DashboardPage"));
const ResumesPage = lazy(() => import("../pages/ResumesPage"));
const ApplicationsPage = lazy(() => import("../pages/ApplicationsPage"));
const ProfilePage = lazy(() => import("../pages/ProfilePage"));
const OfflinePage = lazy(() => import("../pages/OfflinePage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));

export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "about", element: <AboutPage /> },
      {
        path: "jobs",
        children: [
          { index: true, element: <JobsPage /> },
          { path: ":jobId", element: <JobDetailsPage /> },
        ],
      },
      { path: "dashboard", element: <DashboardPage /> },
      {
        element: <GuestRoute />,
        children: [
          { path: "login", element: <LoginPage /> },
          { path: "signup", element: <SignupPage /> },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "profile", element: <ProfilePage /> },
          { path: "resumes", element: <ResumesPage /> },
          { path: "applications", element: <ApplicationsPage /> },
        ],
      },
      { path: "offline", element: <OfflinePage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

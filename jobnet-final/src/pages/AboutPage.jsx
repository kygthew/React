import { Link } from "react-router";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const FEATURES = [
  ["⌕", "Smart search", "Debounced search, 7 filters, 5 sort fields and pagination — all kept in the URL."],
  ["▤", "Resumes", "Create, edit and delete resumes stored in your account."],
  ["✦", "Match score", "Each resume is compared with a vacancy: skills, level, field, work mode and salary."],
  ["➜", "Application tracker", "Apply in one click and move applications from applied to offer."],
  ["♥", "Saved jobs", "Save vacancies with notes. Guests save locally, accounts sync everywhere."],
  ["⌁", "Works offline", "Installable PWA with cached pages, data and an offline mode."],
];

const STACK = ["React 19", "React Router 7", "Vite", "Firebase Auth", "Cloud Firestore", "Context API", "Service Worker", "Web App Manifest"];

function AboutPage() {
  useDocumentTitle("About");

  return (
    <div className="page">
      <header className="page-header">
        <span className="eyebrow">ABOUT THE PROJECT</span>
        <h1 className="page-title">Why JobNet<span className="brand-dot">.</span></h1>
        <p className="page-lead">
          JobNet helps students and juniors find internships and first jobs. Instead of sending the same CV everywhere,
          you keep several resumes, see how well each one fits a vacancy and follow every application in one place.
        </p>
      </header>

      <section className="feature-grid">
        {FEATURES.map(([icon, title, text]) => (
          <div className="feature-card" key={title}>
            <span className="feature-icon" aria-hidden="true">{icon}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </section>

      <section className="about-columns">
        <div className="panel">
          <h3>How the data works</h3>
          <p className="muted">
            Vacancies come from the JobNet Jobs API — an asynchronous fake API with 160 records that supports search, filters,
            sorting and pagination through query parameters. Accounts, resumes, applications and saved jobs are stored in Cloud
            Firestore and are visible only to their owner.
          </p>
        </div>
        <div className="panel">
          <h3>Tech stack</h3>
          <div className="tag-row">{STACK.map((item) => <span className="tag" key={item}>{item}</span>)}</div>
        </div>
      </section>

      <div className="state-actions left">
        <Link className="button button-primary" to="/jobs">Start exploring →</Link>
        <Link className="button button-ghost" to="/signup">Create an account</Link>
      </div>
    </div>
  );
}

export default AboutPage;

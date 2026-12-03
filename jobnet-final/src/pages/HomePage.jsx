import { useState } from "react";
import { Link, useNavigate } from "react-router";
import JobCard, { JobCardSkeleton } from "../components/jobs/JobCard";
import { ErrorState } from "../components/ui/StatePanel";
import { useJobFacets, useJobsList } from "../hooks/useJobsApi";
import { useAuth } from "../hooks/useAuth";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { CATEGORIES, labelOf } from "../utils/constants";
import { DEFAULT_JOB_QUERY } from "../utils/query";
import heroImage from "../assets/hero-illustration.svg";

const LATEST_QUERY = { ...DEFAULT_JOB_QUERY, limit: 6 };

function HomePage() {
  useDocumentTitle("");
  const navigate = useNavigate();
  const { user } = useAuth();
  const [text, setText] = useState("");
  const facets = useJobFacets();
  const latest = useJobsList(LATEST_QUERY);

  function handleSearch(event) {
    event.preventDefault();
    const q = text.trim();
    navigate(q ? `/jobs?q=${encodeURIComponent(q)}` : "/jobs");
  }

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-orb orb-one" />
        <div className="hero-orb orb-two" />

        <div className="hero-text">
          <span className="eyebrow eyebrow-light">YOUR NEXT CHAPTER STARTS HERE</span>
          <h1>
            Find work that feels
            <br />
            <span>like your future.</span>
          </h1>
          <p>
            Internships and jobs from {facets.data?.total ?? "100+"} vacancies. Build resumes, see how well you match
            every role and track your applications from first click to offer.
          </p>

          <form className="hero-search" onSubmit={handleSearch} role="search">
            <div className="search-box search-box-dark">
              <span className="search-icon" aria-hidden="true">⌕</span>
              <input type="search" value={text} onChange={(event) => setText(event.target.value)} placeholder="Job title, company, skill or city..." aria-label="Search jobs" />
            </div>
            <button type="submit" className="button button-primary button-large">Search</button>
          </form>

          <div className="hero-actions">
            {user ? (
              <Link to="/applications" className="hero-link">Continue with my applications →</Link>
            ) : (
              <Link to="/signup" className="hero-link">Create a free account →</Link>
            )}
          </div>
        </div>

        <img className="hero-image" src={heroImage} alt="" />
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">BROWSE BY FIELD</span>
            <h2>Popular categories<span className="brand-dot">.</span></h2>
          </div>
          <Link className="button button-ghost" to="/jobs">All jobs →</Link>
        </div>
        <div className="category-grid">
          {(facets.data?.categories ?? CATEGORIES.map((item) => ({ key: item.value, count: null }))).map((item) => (
            <Link key={item.key} to={`/jobs?category=${item.key}`} className="category-card">
              <strong>{labelOf(CATEGORIES, item.key)}</strong>
              <span>{item.count ?? "…"} jobs</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">JUST POSTED</span>
            <h2>Latest opportunities<span className="brand-dot">.</span></h2>
          </div>
        </div>
        {latest.error ? (
          <ErrorState error={latest.error} onRetry={latest.reload} />
        ) : (
          <div className="job-grid">
            {latest.data
              ? latest.data.data.map((job) => <JobCard key={job.id} job={job} />)
              : Array.from({ length: 6 }, (_, index) => <JobCardSkeleton key={index} />)}
          </div>
        )}
      </section>

      <section className="steps">
        {[
          ["1", "Create a resume", "Add your skills, level and expectations once."],
          ["2", "Check your match", "Every job shows how well it fits your resume."],
          ["3", "Apply and track", "Follow each application from applied to offer."],
        ].map(([number, title, text]) => (
          <div className="step" key={number}>
            <span className="step-number">{number}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

export default HomePage;

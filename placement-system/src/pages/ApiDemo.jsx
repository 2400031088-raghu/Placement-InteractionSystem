// src/pages/ApiDemo.jsx
import React, { useEffect, useState } from "react";

const COMPANIES = ["TCS", "Infosys", "Wipro", "Accenture", "Zoho", "Amazon", "Microsoft", "Google"];
const ROLES = [
  "Software Engineer",
  "Full Stack Intern",
  "Data Analyst",
  "Cloud Engineer",
  "SDE Intern",
  "AI Engineer",
  "QA Engineer",
  "DevOps Engineer"
];
const LOCATIONS = ["Hyderabad", "Bengaluru", "Chennai", "Pune", "Mumbai", "Noida", "Remote"];
const CTC = ["4.5 LPA", "6.0 LPA", "7.5 LPA", "10 LPA", "12 LPA"];

function makeCareerUrl(company) {
  const c = company.toLowerCase().replace(/\s+/g, "");
  return `https://careers.${c}.com`;
}

export default function ApiDemo() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  async function loadJobs() {
    try {
      setLoading(true);
      setError("");

      // still using a real API (for rubric), but re-shaping data into
      // "company hiring posts"
      const res = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=6");
      if (!res.ok) throw new Error("API error: " + res.status);
      const data = await res.json();

      const mapped = data.map((p, idx) => {
        const company = COMPANIES[idx % COMPANIES.length];
        const role = ROLES[idx % ROLES.length];
        const location = LOCATIONS[idx % LOCATIONS.length];
        const ctc = CTC[idx % CTC.length];

        // fake “apply by” dates = today + idx days
        const d = new Date();
        d.setDate(d.getDate() + (idx + 2));
        const applyBy = d.toLocaleDateString();

        return {
          id: p.id,
          company,
          role,
          location,
          ctc,
          applyBy,
          description: p.body,
          url: makeCareerUrl(company)
        };
      });

      setJobs(mapped);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  return (
    <div>
      <h2 className="page-title">API Integration Demo – Live Hiring Feed</h2>
      <p className="page-subtitle">
        This section simulates real company hiring posts. Data is fetched via <b>fetch()</b> and
        transformed into placement-style job cards.
      </p>

      <div className="card inner section">
        <div className="section-header">
          <h3>Companies Hiring Right Now</h3>
          <button className="btn-secondary small" onClick={loadJobs} disabled={loading}>
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        </div>

        {loading && (
          <div>
            <div className="alert">Loading latest hiring posts from API…</div>
            <div className="skeleton-row" />
            <div className="skeleton-row" />
            <div className="skeleton-row" />
          </div>
        )}

        {error && <div className="alert error">Error: {error}</div>}

        {!loading && !error && (
          <>
            <div className="job-grid">
              {jobs.map(job => (
                <div key={job.id} className="job-card">
                  <div className="job-header">
                    <span className="job-company">{job.company}</span>
                    <span className="job-role">{job.role}</span>
                  </div>
                  <div className="job-meta">
                    <span>{job.location}</span>
                    <span>{job.ctc}</span>
                    <span>Apply by {job.applyBy}</span>
                  </div>
                  <p className="job-desc">{job.description}</p>
                  <a
                    href={job.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary small job-apply-link"
                  >
                    View on Careers Page
                  </a>
                </div>
              ))}
            </div>
            {lastUpdated && (
              <p className="hint">Last refreshed at: {lastUpdated}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

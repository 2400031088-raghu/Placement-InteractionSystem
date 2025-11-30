import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import {
  getJobs,
  applyForJob,
  getApplicationsForStudent
} from "../utils/storage.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

const CGPA_KEY = "placement_student_cgpa";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const [cgpa, setCgpa] = useState("");
  const [cgpaError, setCgpaError] = useState("");

  useEffect(() => {
    setJobs(getJobs());
    if (user) setApps(getApplicationsForStudent(user.id));

    const savedCgpa = localStorage.getItem(CGPA_KEY);
    if (savedCgpa) setCgpa(savedCgpa);
  }, [user]);

  function handleApply(jobId) {
    try {
      applyForJob(jobId, user.id);
      setApps(getApplicationsForStudent(user.id));
      setMessage("Applied successfully!");
      setTimeout(() => setMessage(""), 2000);
    } catch (e) {
      setMessage(e.message);
      setTimeout(() => setMessage(""), 2000);
    }
  }

  function getStatusForJob(jobId) {
    const app = apps.find(a => a.jobId === jobId);
    return app ? app.status : null;
  }

  // ---- CGPA & eligibility ----
  function handleCgpaChange(e) {
    const value = e.target.value;
    setCgpa(value);

    if (!value) {
      setCgpaError("");
      localStorage.removeItem(CGPA_KEY);
      return;
    }

    const num = parseFloat(value);
    if (isNaN(num) || num < 0 || num > 10) {
      setCgpaError("Enter CGPA between 0 and 10");
    } else {
      setCgpaError("");
      localStorage.setItem(CGPA_KEY, value);
    }
  }

  function getEligibility(job) {
    if (!cgpa || cgpaError) return "-";
    const min = parseFloat(job.minCgpa);
    const current = parseFloat(cgpa);
    if (isNaN(min) || isNaN(current)) return "-";
    return current >= min ? "Eligible" : "Not Eligible";
  }

  // Job is “New” if created within last 3 days
  function isNewJob(job) {
    if (!job.createdAt) return false;
    const created = new Date(job.createdAt);
    const now = new Date();
    const diffMs = now - created;
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    return diffDays <= 3;
  }

  // ---- Stats for cards ----
  const stats = useMemo(() => {
    const total = apps.length;
    const shortlisted = apps.filter(a => a.status === "Shortlisted").length;
    const selected = apps.filter(a => a.status === "Selected").length;
    return { total, shortlisted, selected };
  }, [apps]);

  // Companies currently hiring (jobs with status Open)
  const hiringCompanies = useMemo(() => {
    const map = {};
    jobs.forEach(job => {
      const status = job.status || "Open";
      if (status !== "Open") return;
      if (!map[job.company]) map[job.company] = 0;
      map[job.company]++;
    });
    return Object.entries(map).map(([name, count]) => ({ name, count }));
  }, [jobs]);

  // Filtered jobs: only open + search
  const filteredJobs = useMemo(() => {
    const term = search.trim().toLowerCase();
    return jobs
      .filter(j => (j.status || "Open") === "Open")
      .filter(j => {
        if (!term) return true;
        return (
          j.company.toLowerCase().includes(term) ||
          j.role.toLowerCase().includes(term)
        );
      });
  }, [jobs, search]);

  return (
    <div>
      <h2 className="page-title">Student Dashboard</h2>
      <p className="page-subtitle">
        Welcome, {user.name}. Explore companies currently hiring and see where you are eligible.
      </p>
      {message && <div className="alert">{message}</div>}

      {/* My CGPA card */}
      <div className="card inner section">
        <h3>My Profile Snapshot</h3>
        <label>Current CGPA (for eligibility check)</label>
        <input
          type="number"
          step="0.1"
          value={cgpa}
          onChange={handleCgpaChange}
          placeholder="e.g. 8.2"
        />
        {cgpaError && <p className="error-text">{cgpaError}</p>}
        <p className="hint">
          We only use this locally in your browser to highlight which roles you are eligible for.
        </p>
      </div>

      {/* Stats row */}
      <div className="stats-row">
        <div className="stat-card">
          <h4>Total Applications</h4>
          <p>{stats.total}</p>
        </div>
        <div className="stat-card">
          <h4>Shortlisted</h4>
          <p>{stats.shortlisted}</p>
        </div>
        <div className="stat-card">
          <h4>Selected</h4>
          <p>{stats.selected}</p>
        </div>
      </div>

      {/* Companies currently hiring */}
      {hiringCompanies.length > 0 && (
        <div className="card inner section">
          <h3>Companies Currently Hiring</h3>
          <p className="hint">
            These companies have at least one <b>open</b> role available.
          </p>
          <div className="chip-row">
            {hiringCompanies.map(c => (
              <div key={c.name} className="company-chip">
                <span className="company-name">{c.name}</span>
                <span className="chip-count">
                  {c.count} role{c.count > 1 ? "s" : ""}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid-2">
        <div>
          <div className="card inner section">
            <div className="section-header">
              <h3>Open Job Roles</h3>
              <input
                type="text"
                placeholder="Search by company or role…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Package</th>
                  <th>Min CGPA</th>
                  <th>Eligibility</th>
                  <th>Drive Date</th>
                  <th>Action / Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.length === 0 && (
                  <tr>
                    <td colSpan="7">No open roles match your search.</td>
                  </tr>
                )}
                {filteredJobs.map(job => {
                  const status = getStatusForJob(job.id);
                  const eligibility = getEligibility(job);
                  return (
                    <tr key={job.id}>
                      <td>
                        {job.company}
                        {isNewJob(job) && <span className="pill-new">New</span>}
                      </td>
                      <td>{job.role}</td>
                      <td>{job.pkg}</td>
                      <td>{job.minCgpa}</td>
                      <td>
                        {eligibility === "Eligible" && (
                          <span className="elig-yes">Eligible</span>
                        )}
                        {eligibility === "Not Eligible" && (
                          <span className="elig-no">Not Eligible</span>
                        )}
                        {eligibility === "-" && <span className="elig-na">-</span>}
                      </td>
                      <td>{job.date || "-"}</td>
                      <td>
                        {status ? (
                          <StatusBadge status={status} />
                        ) : (
                          <button
                            className="btn-primary small"
                            onClick={() => handleApply(job.id)}
                          >
                            Apply
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <div className="card inner section">
            <h3>My Applications</h3>
            <table className="table">
              <thead>
                <tr>
                  <th>Job ID</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {apps.length === 0 && (
                  <tr>
                    <td colSpan="2">No applications yet.</td>
                  </tr>
                )}
                {apps.map(a => (
                  <tr key={a.jobId}>
                    <td>{a.jobId}</td>
                    <td>
                      <StatusBadge status={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="hint">
              Only <b>Open</b> jobs are shown above. Closed drives will automatically disappear
              from the list.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useMemo, useState } from "react";
import {
  getJobs,
  createJob,
  updateJob,
  deleteJob,
  getApplicationsForJob,
  getUserById,
  updateApplicationStatus

} from "../utils/storage.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

export default function TpoDashboard() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [apps, setApps] = useState([]);
  const [form, setForm] = useState({
    id: "",
    company: "",
    role: "",
    pkg: "",
    minCgpa: "",
    date: "",
    status: "Open"        // NEW
  });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState("");

  useEffect(() => {
    refreshJobs();
  }, []);

  useEffect(() => {
    if (selectedJobId) {
      setApps(getApplicationsForJob(selectedJobId));
    } else {
      setApps([]);
    }
  }, [selectedJobId]);

  function refreshJobs() {
    const j = getJobs();
    setJobs(j);
    if (j.length && !selectedJobId) {
      setSelectedJobId(j[0].id);
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  }

  function validate() {
    const err = {};
    if (!form.company.trim()) err.company = "Company is required";
    if (!form.role.trim()) err.role = "Role is required";
    if (!form.pkg) err.pkg = "Package is required";
    if (!form.minCgpa) err.minCgpa = "Min CGPA is required";
    return err;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const err = validate();
    if (Object.keys(err).length) {
      setErrors(err);
      return;
    }

    const jobData = {
      id: form.id,
      company: form.company,
      role: form.role,
      pkg: form.pkg,
      minCgpa: form.minCgpa,
      date: form.date,
      status: form.status || "Open"   // NEW
    };

    if (form.id) {
      updateJob(jobData);
      setMsg("Job updated");
    } else {
      const newJob = createJob(jobData);
      setSelectedJobId(newJob.id);
      setMsg("Job created");
    }
    setTimeout(() => setMsg(""), 2000);
    clearForm();
    refreshJobs();
  }

  function clearForm() {
    setForm({
      id: "",
      company: "",
      role: "",
      pkg: "",
      minCgpa: "",
      date: "",
      status: "Open"
    });
    setErrors({});
  }

  function handleEdit(job) {
    setForm({
      ...job,
      status: job.status || "Open"   // default if old jobs had no status
    });
  }

  function handleDelete(jobId) {
    if (!window.confirm("Delete this job and its applications?")) return;
    deleteJob(jobId);
    if (selectedJobId === jobId) setSelectedJobId("");
    refreshJobs();
  }

  function changeStatus(jobId, studentId, status) {
    updateApplicationStatus(jobId, studentId, status);
    setApps(getApplicationsForJob(jobId));
  }

  // Stats for currently selected job
  const jobStats = useMemo(() => {
    const total = apps.length;
    const shortlisted = apps.filter(a => a.status === "Shortlisted").length;
    const selected = apps.filter(a => a.status === "Selected").length;
    return { total, shortlisted, selected };
  }, [apps]);

  const currentJob = jobs.find(j => j.id === selectedJobId);

  return (
    <div>
      <h2 className="page-title">TPO Dashboard</h2>
      <p className="page-subtitle">
        Manage placement drives, track applications and update shortlists & selections.
      </p>
      {msg && <div className="alert">{msg}</div>}

      <div className="grid-2">
        <div>
          <div className="card inner section">
            <h3>{form.id ? "Edit Job" : "Add New Job"}</h3>
            <form onSubmit={handleSubmit}>
              <label>Company</label>
              <input name="company" value={form.company} onChange={handleChange} />
              {errors.company && <p className="error-text">{errors.company}</p>}

              <label>Role</label>
              <input name="role" value={form.role} onChange={handleChange} />
              {errors.role && <p className="error-text">{errors.role}</p>}

              <label>Package (LPA)</label>
              <input
                name="pkg"
                type="number"
                value={form.pkg}
                onChange={handleChange}
              />
              {errors.pkg && <p className="error-text">{errors.pkg}</p>}

              <label>Min CGPA</label>
              <input
                name="minCgpa"
                type="number"
                step="0.1"
                value={form.minCgpa}
                onChange={handleChange}
              />
              {errors.minCgpa && <p className="error-text">{errors.minCgpa}</p>}

              <label>Drive Date</label>
              <input
                name="date"
                type="date"
                value={form.date}
                onChange={handleChange}
              />

              {/* NEW: job status */}
              <label>Status</label>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="Open">Open (Hiring)</option>
                <option value="Closed">Closed</option>
              </select>

              <div className="flex">
                <button type="submit" className="btn-primary">
                  {form.id ? "Update Job" : "Create Job"}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={clearForm}
                >
                  Clear
                </button>
              </div>
            </form>
          </div>
        </div>

        <div>
          <div className="card inner section">
            <h3>All Jobs</h3>
            <table className="table">
              <thead>
                <tr>
                  <th>Select</th>
                  <th>Company</th>
                  <th>Role</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.length === 0 && (
                  <tr>
                    <td colSpan="6">No jobs yet</td>
                  </tr>
                )}
                {jobs.map(job => (
                  <tr key={job.id}>
                    <td>
                      <input
                        type="radio"
                        checked={selectedJobId === job.id}
                        onChange={() => setSelectedJobId(job.id)}
                      />
                    </td>
                    <td>{job.company}</td>
                    <td>{job.role}</td>
                    <td>{job.date || "-"}</td>
                    <td>
                      <StatusBadge status={job.status || "Open"} />
                    </td>
                    <td>
                      <button
                        className="btn-secondary small"
                        onClick={() => handleEdit(job)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-danger small"
                        onClick={() => handleDelete(job.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {currentJob && (
              <>
                <h4 style={{ marginTop: "16px" }}>
                  Current Job: {currentJob.company} – {currentJob.role}
                </h4>
                <div className="stats-row">
                  <div className="stat-card">
                    <h4>Applications</h4>
                    <p>{jobStats.total}</p>
                  </div>
                  <div className="stat-card">
                    <h4>Shortlisted</h4>
                    <p>{jobStats.shortlisted}</p>
                  </div>
                  <div className="stat-card">
                    <h4>Selected</h4>
                    <p>{jobStats.selected}</p>
                  </div>
                </div>
              </>
            )}

            <h3 style={{ marginTop: "20px" }}>Applications for Selected Job</h3>
            {!selectedJobId && <p>Select a job to view applications.</p>}
            {selectedJobId && (
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Change</th>
                  </tr>
                </thead>
                <tbody>
                  {apps.length === 0 && (
                    <tr>
                      <td colSpan="4">No applications yet.</td>
                    </tr>
                  )}
                  {apps.map(a => {
                    const s = getUserById(a.studentId);
                    return (
                      <tr key={a.studentId}>
                        <td>{s ? s.name : a.studentId}</td>
                        <td>{s ? s.email : "-"}</td>
                        <td>
                          <StatusBadge status={a.status} />
                        </td>
                        <td>
                          <select
                            value={a.status}
                            onChange={e =>
                              changeStatus(
                                selectedJobId,
                                a.studentId,
                                e.target.value
                              )
                            }
                          >
                            <option>Applied</option>
                            <option>Shortlisted</option>
                            <option>Selected</option>
                            <option>Rejected</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

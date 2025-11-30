// src/utils/storage.jsx
const STORAGE_KEY = "placement_system_data";

export function getData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial = {
      users: [
        // default TPO account
        { id: "tpo1", name: "TPO Admin", email: "tpo@college.com", password: "tpo123", role: "tpo" }
      ],
      jobs: [],
      applications: [] // { jobId, studentId, status }
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(raw);
}


export function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// ---------- Users ----------
export function registerUser({ name, email, password, role }) {
  const data = getData();
  const exists = data.users.find(u => u.email === email);
  if (exists) throw new Error("User with this email already exists");
  const newUser = {
    id: Date.now().toString(),
    name,
    email,
    password,
    role
  };
  data.users.push(newUser);
  saveData(data);
  return newUser;
}

export function loginUser({ email, password }) {
  const data = getData();
  const user = data.users.find(u => u.email === email && u.password === password);
  if (!user) throw new Error("Invalid credentials");
  return user;
}

// ---------- Jobs ----------
export function getJobs() {
  return getData().jobs;
}

export function createJob(job) {
  const data = getData();
  const newJob = {
    ...job,
    id: Date.now().toString(),
    createdAt: new Date().toISOString()   // 👈 NEW: creation time
  };
  data.jobs.push(newJob);
  saveData(data);
  return newJob;
}


export function updateJob(updatedJob) {
  const data = getData();
  data.jobs = data.jobs.map(j => (j.id === updatedJob.id ? updatedJob : j));
  saveData(data);
}

export function deleteJob(jobId) {
  const data = getData();
  data.jobs = data.jobs.filter(j => j.id !== jobId);
  data.applications = data.applications.filter(a => a.jobId !== jobId);
  saveData(data);
}

// ---------- Applications ----------
export function applyForJob(jobId, studentId) {
  const data = getData();
  const already = data.applications.find(a => a.jobId === jobId && a.studentId === studentId);
  if (already) throw new Error("Already applied");
  data.applications.push({ jobId, studentId, status: "Applied" });
  saveData(data);
}

export function updateApplicationStatus(jobId, studentId, status) {
  const data = getData();
  const app = data.applications.find(a => a.jobId === jobId && a.studentId === studentId);
  if (app) {
    app.status = status;
    saveData(data);
  }
}

export function getApplicationsForStudent(studentId) {
  return getData().applications.filter(a => a.studentId === studentId);
}

export function getApplicationsForJob(jobId) {
  return getData().applications.filter(a => a.jobId === jobId);
}

export function getUserById(userId) {
  return getData().users.find(u => u.id === userId);
}
export function getUsers() {
  return getData().users;
}
  


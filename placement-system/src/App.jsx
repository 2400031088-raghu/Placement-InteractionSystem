// src/App.jsx
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";

import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import StudentDashboard from "./pages/StudentDashboard.jsx";
import TpoDashboard from "./pages/TpoDashboard.jsx";
import ApiDemo from "./pages/ApiDemo.jsx";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="main">
          <Routes>
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={["student", "tpo"]}>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/tpo"
              element={
                <ProtectedRoute allowedRoles={["tpo"]}>
                  <TpoDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/api-demo"
              element={
                <ProtectedRoute>
                  <ApiDemo />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<div>404 - Not Found</div>} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}

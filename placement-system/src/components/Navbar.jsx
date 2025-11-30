import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();

  function linkClass({ isActive }) {
    return isActive ? "nav-link active" : "nav-link";
  }

  return (
    <nav className="nav">
      <div className="nav-left">
        <span className="logo">Placement Interaction System</span>

        {user && (
          <>
            {/* Student dashboard link - visible to BOTH student and TPO */}
            <NavLink to="/student" className={linkClass}>
              Student
            </NavLink>

            {/* TPO dashboard link - ONLY when logged in as TPO */}
            {user.role === "tpo" && (
              <NavLink to="/tpo" className={linkClass}>
                TPO
              </NavLink>
            )}

            {/* API demo - visible to both */}
            <NavLink to="/api-demo" className={linkClass}>
              API Demo
            </NavLink>
          </>
        )}
      </div>

      <div className="nav-right">
        {!user ? (
          <>
            <NavLink to="/login" className={linkClass}>
              Login
            </NavLink>
            {/* NOTE: Register removed from navbar */}
          </>
        ) : (
          <>
            <span className="user-name">
              {user.name} ({user.role})
            </span>
            <button onClick={logout} className="btn-secondary">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { loginUser, registerUser } from "../utils/storage.jsx";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // load current user from localStorage on refresh
  useEffect(() => {
    const raw = localStorage.getItem("placement_current_user");
    if (raw) setUser(JSON.parse(raw));
  }, []);

  function handleLogin(credentials) {
    const u = loginUser(credentials);
    setUser(u);
    localStorage.setItem("placement_current_user", JSON.stringify(u));
  }

  function handleRegister(data) {
    const u = registerUser(data);
    setUser(u);
    localStorage.setItem("placement_current_user", JSON.stringify(u));
  }

  function logout() {
    setUser(null);
    localStorage.removeItem("placement_current_user");
  }

  return (
    <AuthContext.Provider value={{ user, login: handleLogin, register: handleRegister, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
function handleLogin(credentials) {
  const u = loginUser(credentials);
  setUser(u);
  localStorage.setItem("placement_current_user", JSON.stringify(u));
  return u; // 👈 important so LoginPage can redirect based on role
}

export function useAuth() {
  return useContext(AuthContext);
}

import React, { useMemo, useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useGetAllEmployees } from "../../hooks/useGetAllEmployees";
import Spinner from "../Spinner";
import EmployeeTable from "./EmployeeTable";
import StatsCards from "./StatsCards";
import LeavesTable from "./LeavesTable";
import "./Dashboard.css";

function DashboardA() {
  const navigate = useNavigate();
  const location = useLocation();
  const { employees, loading, fetchEmployees } = useGetAllEmployees();
  
  /* =======================
     Toast states
  ======================= */
  const params = new URLSearchParams(window.location.search);
  const [successMessage, setSuccessMessage] = useState(
    location.state?.successMessage || params.get("successMessage") || null
  );
  const [errorMessage, setErrorMessage] = useState("");
  const errorMessageRef = useRef("");

  /* =======================
     Auto-hide success toast
  ======================= */
  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => setSuccessMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [successMessage]);

  /* =======================
     Auto-hide error toast
  ======================= */
  useEffect(() => {
    if (!errorMessage) return;
    const timer = setTimeout(() => {
      setErrorMessage("");
      errorMessageRef.current = "";
    }, 5000);
    return () => clearTimeout(timer);
  }, [errorMessage]);

  useEffect(() => {
    if (!errorMessage && errorMessageRef.current) {
      setErrorMessage(errorMessageRef.current);
    }
  }, [errorMessage]);
  
  // Stats calculation
  const totalEmployees = employees.length;
  const activeCount = employees.filter(e => e.employmentStatus === "active").length;
  const inLeaveCount = employees.filter(e => e.employmentStatus === "inLeave").length;
  const suspendedCount = employees.filter(e => e.employmentStatus === "suspended").length;
  const cdiCount = employees.filter(e => e.employmentType === "CDI").length;
  const cddCount = employees.filter(e => e.employmentType === "CDD").length;
  const probationCount = employees.filter(e => e.employmentType === "Probation").length;
  const lastUpdated = [...employees].sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))[0];

  const formatDateSafe = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
  };

  return (
    <main className="dashboard-container">
      {/* ================= Toasts (Portal) ================= */}
      {ReactDOM.createPortal(
        <div className="toast-portal">
          {successMessage && (
            <div className="toast toast-success" role="status">
              <span className="toast-icon">✅</span>
              <span className="toast-body">{successMessage}</span>
              <button className="toast-close" onClick={() => setSuccessMessage(null)}>
                ✕
              </button>
            </div>
          )}

          {errorMessage && (
            <div className="toast toast-error" role="alert">
              <span className="toast-icon">❌</span>
              <span className="toast-body">{errorMessage}</span>
              <button className="toast-close" onClick={() => { setErrorMessage(""); errorMessageRef.current = ""; }}>
                ✕
              </button>
            </div>
          )}
        </div>,
        document.body
      )}

      <header className="dashboard-header">
        <div className="dashboard-title">
          <h1>Dashboard Admin</h1>
          <p>Vue globale des employés</p>
        </div>
        <div className="header-actions">
          <button className="btn-primary" onClick={() => navigate("/CreateEmployee")}>+ Ajouter un employé</button>
          <button className="btn-secondary" onClick={() => navigate("/NonWorkingDays")}>📅 Jours non ouvrables</button>
        </div>
      </header>

      <StatsCards
        totalEmployees={totalEmployees}
        activeCount={activeCount}
        inLeaveCount={inLeaveCount}
        suspendedCount={suspendedCount}
        cdiCount={cdiCount}
        cddCount={cddCount}
        probationCount={probationCount}
        lastUpdated={lastUpdated}
        formatDateSafe={formatDateSafe}
      />

      {loading ? <Spinner /> : <EmployeeTable employees={employees} fetchEmployees={fetchEmployees} onSuccess={setSuccessMessage} onError={setErrorMessage} />}
      <LeavesTable onSuccess={setSuccessMessage} onError={setErrorMessage} />
      {/* Floating send-message action (bottom-right) - admin */}
      <Link to="/SendMessage" className="fab-send btn btn-primary shadow-lg" title="Envoyer une notification" aria-label="Envoyer une notification">
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="fabGradAdmin" x1="0" x2="1">
              <stop offset="0" stopColor="#4fd1ff" />
              <stop offset="1" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
          <path fill="url(#fabGradAdmin)" d="M2 21l21-9L2 3l4 9 11-5-11 5-4 9z" />
        </svg>
      </Link>
    </main>
  );
}

export default DashboardA;

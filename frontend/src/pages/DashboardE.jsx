import React, { useEffect, useState, useRef, useMemo } from "react";
import ReactDOM from "react-dom";
import { Link, useLocation } from "react-router-dom";
import useMyLeaves from "../hooks/useGetMyLeaves";
import { useDeleteLeave } from "../hooks/useDeleteLeave";
import Spinner from "./Spinner";
import "./DashboardE.css";

function EmployeeDashboard() {
  /* =======================
     Data hooks
  ======================= */
  const { leaves, loading, error, fetchLeaves } = useMyLeaves();

  const {
    submit: deleteLeave,
    loading: deleteLoading
  } = useDeleteLeave();

  /* =======================
     Search & Filters
  ======================= */
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  const filteredLeaves = useMemo(() => {
    return leaves.filter(leave => {
      const searchLower = search.toLowerCase();
      const matchesSearch = !search ||
        leave.type?.toLowerCase().includes(searchLower) ||
        leave.employeeComment?.toLowerCase().includes(searchLower) ||
        leave.managerComment?.toLowerCase().includes(searchLower);
      
      const matchesStatus = !statusFilter || leave.status?.toLowerCase() === statusFilter.toLowerCase();
      const matchesType = !typeFilter || leave.type === typeFilter;
      
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [leaves, search, statusFilter, typeFilter]);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setTypeFilter("");
  };

  /* =======================
     Stats
  ======================= */
  const stats = useMemo(() => {
    const pending = leaves.filter(l => l.status?.toLowerCase() === 'pending').length;
    const approved = leaves.filter(l => l.status?.toLowerCase() === 'approved').length;
    const rejected = leaves.filter(l => l.status?.toLowerCase() === 'rejected').length;
    return { total: leaves.length, pending, approved, rejected };
  }, [leaves]);

  /* =======================
     Toast states
  ======================= */
  const location = useLocation();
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

    const timer = setTimeout(() => {
      setSuccessMessage(null);
    }, 3000);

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

  /* =======================
     Delete action
  ======================= */
  const handleDelete = async (id) => {
    setErrorMessage("");
    setSuccessMessage(null);
    errorMessageRef.current = "";
    
    const result = await deleteLeave(id);
    
    if (result.ok) {
      fetchLeaves();
      setSuccessMessage(result.message);
    } else {
      errorMessageRef.current = result.message;
      setErrorMessage(result.message);
    }
  };
  
  useEffect(() => {
    if (!errorMessage && errorMessageRef.current) {
      setErrorMessage(errorMessageRef.current);
    }
  }, [errorMessage]);

  /* =======================
     Format date
  ======================= */
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  /* =======================
     Render
  ======================= */
  return (
    <div className="dashboard-page">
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

      {/* ================= Header ================= */}
      <header className="dashboard-header-e">
        <div className="header-content">
          <div className="header-text">
            <h1>Mon Espace Congés</h1>
            <p>Gérez vos demandes de congés en toute simplicité</p>
          </div>
          <div className="header-actions">
            <Link to="/RequestLeave" className="btn-primary-e">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14"/>
              </svg>
              Nouvelle demande
            </Link>
            <Link to="/NonWorkingDays" className="btn-secondary-e">
              📅 Jours non ouvrables
            </Link>
            <button className="btn-refresh" onClick={fetchLeaves} disabled={loading}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={loading ? 'spinning' : ''}>
                <path d="M23 4v6h-6M1 20v-6h6"/>
                <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* ================= Stats Cards ================= */}
      <div className="stats-grid-e">
        <div className="stat-card-e stat-total">
          <div className="stat-icon">📋</div>
          <div className="stat-info">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total demandes</span>
          </div>
        </div>
        <div className="stat-card-e stat-pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <span className="stat-value">{stats.pending}</span>
            <span className="stat-label">En attente</span>
          </div>
        </div>
        <div className="stat-card-e stat-approved">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <span className="stat-value">{stats.approved}</span>
            <span className="stat-label">Approuvées</span>
          </div>
        </div>
        <div className="stat-card-e stat-rejected">
          <div className="stat-icon">❌</div>
          <div className="stat-info">
            <span className="stat-value">{stats.rejected}</span>
            <span className="stat-label">Refusées</span>
          </div>
        </div>
      </div>

      {/* ================= Filters ================= */}
      <div className="filters-section">
        <div className="filters-bar-e">
          <div className="search-input-wrapper">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/>
              <path d="M21 21l-4.35-4.35"/>
            </svg>
            <input
              type="text"
              placeholder="Rechercher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="approved">Approuvé</option>
            <option value="rejected">Refusé</option>
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">Tous les types</option>
            <option value="Congé annuel">Congé annuel</option>
            <option value="Congé maladie">Congé maladie</option>
            <option value="Congé sans solde">Congé sans solde</option>
            <option value="Congé maternité">Congé maternité</option>
            <option value="Congé paternité">Congé paternité</option>
          </select>
          {(search || statusFilter || typeFilter) && (
            <button className="btn-clear-e" onClick={clearFilters}>
              ✕ Réinitialiser
            </button>
          )}
        </div>
        <span className="results-count">
          {filteredLeaves.length} / {leaves.length} demande{leaves.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* ================= Loading ================= */}
      {loading && <Spinner />}

      {/* ================= Global error ================= */}
      {error && (
        <div className="error-banner" role="alert">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 8v4M12 16h.01"/>
          </svg>
          <p>{error}</p>
        </div>
      )}

      {/* ================= Leaves list ================= */}
      {!loading && !error && filteredLeaves.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>Aucune demande trouvée</h3>
          <p>
            {leaves.length === 0 
              ? "Vous n'avez pas encore fait de demande de congés."
              : "Aucun résultat ne correspond à vos filtres."}
          </p>
          {leaves.length === 0 && (
            <Link to="/RequestLeave" className="btn-primary-e">
              Faire une demande
            </Link>
          )}
        </div>
      ) : (
        <div className="leaves-grid">
          {filteredLeaves.map((leave, index) => (
            <div 
              key={leave._id} 
              className={`leave-card-e status-border-${leave.status?.toLowerCase()}`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              {/* Card Header */}
              <div className="card-header-e">
                <span className={`type-badge type-${leave.type?.replace(/\s+/g, '-')}`}>
                  {leave.type}
                </span>
                <span className={`status-pill status-${leave.status?.toLowerCase()}`}>
                  {leave.status === 'pending' && '⏳ '}
                  {leave.status === 'approved' && '✓ '}
                  {leave.status === 'rejected' && '✗ '}
                  {leave.status}
                </span>
              </div>

              {/* Card Body */}
              <div className="card-body-e">
                <div className="date-range">
                  <div className="date-item">
                    <span className="date-label">Début</span>
                    <span className="date-value">{formatDate(leave.startDate)}</span>
                  </div>
                  <div className="date-arrow">→</div>
                  <div className="date-item">
                    <span className="date-label">Fin</span>
                    <span className="date-value">{formatDate(leave.endDate)}</span>
                  </div>
                </div>

                {leave.employeeComment && (
                  <div className="comment-section">
                    <span className="comment-label">💬 Mon commentaire</span>
                    <p className="comment-text">{leave.employeeComment}</p>
                  </div>
                )}

                {leave.managerComment && (
                  <div className="comment-section manager">
                    <span className="comment-label">👔 Réponse du manager</span>
                    <p className="comment-text">{leave.managerComment}</p>
                  </div>
                )}
              </div>

              {/* Card Footer */}
              <div className="card-footer-e">
                <span className="created-date">
                  Créée le {formatDate(leave.createdAt || leave.startDate)}
                </span>
                <button
                  className="btn-delete-e"
                  onClick={() => handleDelete(leave._id)}
                  disabled={deleteLoading}
                  title="Supprimer"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                    <line x1="10" y1="11" x2="10" y2="17"/>
                    <line x1="14" y1="11" x2="14" y2="17"/>
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= Floating Action Button ================= */}
      <Link
        to="/SendMessage"
        className="fab-send"
        title="Envoyer un message"
        aria-label="Envoyer un message"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
        </svg>
      </Link>
    </div>
  );
}

export default EmployeeDashboard;

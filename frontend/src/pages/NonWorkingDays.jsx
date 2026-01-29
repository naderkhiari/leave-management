import React, { useState, useMemo, useEffect } from "react";
import ReactDOM from "react-dom";
import { useNavigate } from "react-router-dom";
import useGetNonWorkingDays from "../hooks/useGetNonWorkingDays";
import { getMe } from "../services/auth.service";
import "./NonWorkingDays.css";

function NonWorkingDays() {
  const navigate = useNavigate();
  const { nonWorkingDays, loading, error } = useGetNonWorkingDays();
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const fetchRole = async () => {
      try {
        const res = await getMe();
        setUserRole(res.data?.role || null);
      } catch {
        setUserRole(null);
      }
    };
    fetchRole();
  }, []);
  
  // Search and filters
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");

  // Get unique years from data
  const years = useMemo(() => {
    const uniqueYears = [...new Set(nonWorkingDays.map(day => new Date(day.date).getFullYear()))];
    return uniqueYears.sort((a, b) => b - a);
  }, [nonWorkingDays]);

  // Filtered data
  const filteredDays = useMemo(() => {
    return nonWorkingDays.filter(day => {
      const searchLower = search.toLowerCase();
      const matchesSearch = !search ||
        day.name?.toLowerCase().includes(searchLower) ||
        day.description?.toLowerCase().includes(searchLower);
      
      const matchesType = !typeFilter || day.type === typeFilter;
      
      const dayYear = new Date(day.date).getFullYear().toString();
      const matchesYear = !yearFilter || dayYear === yearFilter;
      
      return matchesSearch && matchesType && matchesYear;
    });
  }, [nonWorkingDays, search, typeFilter, yearFilter]);

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("");
    setYearFilter("");
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  const getTypeLabel = (type) => {
    const labels = {
      Official : "Jour Officiel",
      Exceptional : "Jour Exceptionnel"
    };
    return labels[type] || type;
  };

  return (
    <div className="nwd-page">
      <div className="nwd-container">
        <div className="nwd-header">
          <div className="nwd-header-content">
            <h1>📅 Jours Non Ouvrables</h1>
            <p>Liste des jours fériés, weekends et fermetures</p>
          </div>
          <div className="nwd-header-actions">
            <button className="btn-secondary" onClick={() => navigate(-1)}>
              ← Retour
            </button>
            {userRole === "manager" && (
              <button className="btn-primary" onClick={() => navigate("/CreateNonWorkingDay")}>
                + Ajouter
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="nwd-filters">
          <input
            type="text"
            placeholder="🔍 Rechercher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">Tous les types</option>
            <option value="official">Jour Officiel</option>
            <option value="exceptional">Jour Exceptionnel</option>
          </select>
          <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
            <option value="">Toutes les années</option>
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          {(search || typeFilter || yearFilter) && (
            <button className="btn-clear" onClick={clearFilters}>
              ✕ Réinitialiser
            </button>
          )}
        </div>

        {/* Stats */}
        <div className="nwd-stats">
          <div className="stat-item">
            <span className="stat-number">{filteredDays.length}</span>
            <span className="stat-label">Résultats</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{nonWorkingDays.filter(d => d.type === "official").length}</span>
            <span className="stat-label">Jours Officiels</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{nonWorkingDays.filter(d => d.type === "exceptional").length}</span>
            <span className="stat-label">Jours Exceptionnels</span>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="nwd-loading">
            <div className="spinner"></div>
            <p>Chargement...</p>
          </div>
        ) : error ? (
          <div className="nwd-error">
            <span>⚠️</span>
            <p>{error}</p>
          </div>
        ) : filteredDays.length === 0 ? (
          <div className="nwd-empty">
            <span>📭</span>
            <p>Aucun jour non ouvrable trouvé</p>
          </div>
        ) : (
          <div className="nwd-grid">
            {filteredDays.map((day) => (
              <div key={day._id} className={`nwd-card nwd-card-${day.type}`}>
                <div className="nwd-card-header">
                  <span className={`nwd-badge nwd-badge-${day.type}`}>
                    {getTypeLabel(day.type)}
                  </span>
                </div>
                <h3 className="nwd-card-title">{day.name}</h3>
                <p className="nwd-card-date">{formatDate(day.date)}</p>
                {day.description && (
                  <p className="nwd-card-desc">{day.description}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default NonWorkingDays;

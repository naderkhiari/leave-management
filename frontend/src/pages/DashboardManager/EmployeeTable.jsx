import React, { useState, useMemo } from "react";
import ReactDOM from 'react-dom';
import { useUpdateEmployee } from "../../hooks/useUpdateEmployee";
import Spinner from "../Spinner";
import "./Dashboard.css";

function EmployeeTable({ employees, fetchEmployees, onSuccess, onError }) {
  const { submit: updateEmployee, loading } = useUpdateEmployee();
  const [editModal, setEditModal] = useState({ open: false, employee: null, field: "", value: "" });
  
  // Search and filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  // Filtered employees
  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      // Search filter (name, email, position, department)
      const searchLower = search.toLowerCase();
      const matchesSearch = !search || 
        emp.firstName?.toLowerCase().includes(searchLower) ||
        emp.lastName?.toLowerCase().includes(searchLower) ||
        emp.email?.toLowerCase().includes(searchLower) ||
        emp.position?.toLowerCase().includes(searchLower) ||
        emp.department?.toLowerCase().includes(searchLower);
      
      // Status filter
      const matchesStatus = !statusFilter || emp.employmentStatus === statusFilter;
      
      // Type filter
      const matchesType = !typeFilter || emp.employmentType === typeFilter;
      
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [employees, search, statusFilter, typeFilter]);

  const openModal = (employee, field, value) => {
    setEditModal({ open: true, employee, field, value });
  };

  const closeModal = () => setEditModal({ open: false, employee: null, field: "", value: "" });

  const handleSave = async () => {
    if (!editModal.employee) return;
    const result = await updateEmployee(editModal.employee._id, { [editModal.field]: editModal.value });
    if (result.ok) {
      closeModal();
      if (typeof fetchEmployees === 'function') fetchEmployees();
      onSuccess?.(null);
      setTimeout(() => onSuccess?.(result.message), 0);
    } else {
      onError?.(null);
      setTimeout(() => onError?.(result.message), 0);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setTypeFilter("");
  };

  return (
    <div className="table-card">
      <div className="table-header-row">
        <h3>Employés</h3>
        <span className="table-sub">{filteredEmployees.length} / {employees.length} employés</span>
      </div>

      {/* Search and Filters */}
      <div className="filters-bar">
        <input
          type="text"
          placeholder="🔍 Rechercher (nom, email, poste...)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="active">Actif</option>
          <option value="inLeave">En congé</option>
          <option value="suspended">Suspendu</option>
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">Tous les types</option>
          <option value="CDI">CDI</option>
          <option value="CDD">CDD</option>
          <option value="Probation">Période d'essai</option>
        </select>
        {(search || statusFilter || typeFilter) && (
          <button className="btn-clear-filters" onClick={clearFilters}>
            ✕ Réinitialiser
          </button>
        )}
      </div>

      <table className="employees-table">
        <thead>
          <tr>
            <th>Prénom</th>
            <th>Nom</th>
            <th>Email</th>
            <th>Poste</th>
            <th>Département</th>
            <th>Type d'emploi</th>
            <th>Statut</th>
            <th>Date de fin de contrat</th>
          </tr>
        </thead>
        <tbody>
          {filteredEmployees.length === 0 ? (
            <tr>
              <td colSpan="8" style={{ textAlign: 'center', padding: '30px', color: '#9ca3af' }}>
                Aucun employé trouvé
              </td>
            </tr>
          ) : (
            filteredEmployees.map(emp => (
              <tr key={emp._id}>
                <td>{emp.firstName}</td>
                <td>{emp.lastName}</td>
                <td>
                  {emp.email}{" "}
                  <button className="edit-pencil-btn" title="Modifier l'email" onClick={() => openModal(emp, "email", emp.email)}>
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M3 17.25V14.75C3 14.1977 3.44772 13.75 4 13.75H16C16.5523 13.75 17 14.1977 17 14.75V17.25" stroke="#a855f7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M12.5 6.5L15.5 9.5M16.3284 5.67157C16.7189 6.0621 16.7189 6.69526 16.3284 7.08579L8.08579 15.3284C7.89543 15.5188 7.64118 15.625 7.37868 15.625H4.375V12.6213C4.375 12.3588 4.48122 12.1046 4.67157 11.9142L12.9142 3.67157C13.3047 3.28105 13.9379 3.28105 14.3284 3.67157L16.3284 5.67157Z" stroke="#a855f7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </td>
                <td>
                  {emp.position}{" "}
                  <button className="edit-pencil-btn" title="Modifier le poste" onClick={() => openModal(emp, "position", emp.position)}>
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M3 17.25V14.75C3 14.1977 3.44772 13.75 4 13.75H16C16.5523 13.75 17 14.1977 17 14.75V17.25" stroke="#a855f7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M12.5 6.5L15.5 9.5M16.3284 5.67157C16.7189 6.0621 16.7189 6.69526 16.3284 7.08579L8.08579 15.3284C7.89543 15.5188 7.64118 15.625 7.37868 15.625H4.375V12.6213C4.375 12.3588 4.48122 12.1046 4.67157 11.9142L12.9142 3.67157C13.3047 3.28105 13.9379 3.28105 14.3284 3.67157L16.3284 5.67157Z" stroke="#a855f7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </td>
                <td>
                  {emp.department}{" "}
                  <button className="edit-pencil-btn" title="Modifier le département" onClick={() => openModal(emp, "department", emp.department)}>
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M3 17.25V14.75C3 14.1977 3.44772 13.75 4 13.75H16C16.5523 13.75 17 14.1977 17 14.75V17.25" stroke="#a855f7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M12.5 6.5L15.5 9.5M16.3284 5.67157C16.7189 6.0621 16.7189 6.69526 16.3284 7.08579L8.08579 15.3284C7.89543 15.5188 7.64118 15.625 7.37868 15.625H4.375V12.6213C4.375 12.3588 4.48122 12.1046 4.67157 11.9142L12.9142 3.67157C13.3047 3.28105 13.9379 3.28105 14.3284 3.67157L16.3284 5.67157Z" stroke="#a855f7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </td>
                <td>
                  <span className={`badge ${emp.employmentType}`}>{emp.employmentType}</span>
                  {" "}
                  <button className="edit-pencil-btn" title="Modifier le type d'emploi" onClick={() => openModal(emp, "employmentType", emp.employmentType)}>
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M3 17.25V14.75C3 14.1977 3.44772 13.75 4 13.75H16C16.5523 13.75 17 14.1977 17 14.75V17.25" stroke="#a855f7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M12.5 6.5L15.5 9.5M16.3284 5.67157C16.7189 6.0621 16.7189 6.69526 16.3284 7.08579L8.08579 15.3284C7.89543 15.5188 7.64118 15.625 7.37868 15.625H4.375V12.6213C4.375 12.3588 4.48122 12.1046 4.67157 11.9142L12.9142 3.67157C13.3047 3.28105 13.9379 3.28105 14.3284 3.67157L16.3284 5.67157Z" stroke="#a855f7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </td>
                <td>
                  <span className={`badge ${emp.employmentStatus}`}>{emp.employmentStatus}</span>
                  {" "}
                  <button className="edit-pencil-btn" title="Modifier le statut" onClick={() => openModal(emp, "employmentStatus", emp.employmentStatus)}>
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M3 17.25V14.75C3 14.1977 3.44772 13.75 4 13.75H16C16.5523 13.75 17 14.1977 17 14.75V17.25" stroke="#a855f7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M12.5 6.5L15.5 9.5M16.3284 5.67157C16.7189 6.0621 16.7189 6.69526 16.3284 7.08579L8.08579 15.3284C7.89543 15.5188 7.64118 15.625 7.37868 15.625H4.375V12.6213C4.375 12.3588 4.48122 12.1046 4.67157 11.9142L12.9142 3.67157C13.3047 3.28105 13.9379 3.28105 14.3284 3.67157L16.3284 5.67157Z" stroke="#a855f7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </td>
                <td>
                  {emp.contractEndDate ? new Date(emp.contractEndDate).toLocaleDateString() : "—"}{" "}
                  <button className="edit-pencil-btn" title="Modifier la date de fin" onClick={() => openModal(emp, "contractEndDate", emp.contractEndDate ? new Date(emp.contractEndDate).toISOString().split('T')[0] : "")}> 
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M3 17.25V14.75C3 14.1977 3.44772 13.75 4 13.75H16C16.5523 13.75 17 14.1977 17 14.75V17.25" stroke="#a855f7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M12.5 6.5L15.5 9.5M16.3284 5.67157C16.7189 6.0621 16.7189 6.69526 16.3284 7.08579L8.08579 15.3284C7.89543 15.5188 7.64118 15.625 7.37868 15.625H4.375V12.6213C4.375 12.3588 4.48122 12.1046 4.67157 11.9142L12.9142 3.67157C13.3047 3.28105 13.9379 3.28105 14.3284 3.67157L16.3284 5.67157Z" stroke="#a855f7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {editModal.open && ReactDOM.createPortal(
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Modifier {editModal.field}</h3>
              <button className="modal-close" onClick={closeModal} type="button">✕</button>
            </div>
            <div className="modal-body">
              {editModal.field === "employmentType" ? (
                <select
                  value={editModal.value}
                  onChange={e => setEditModal(prev => ({ ...prev, value: e.target.value }))}
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.2)', color: '#fff' }}
                >
                  <option value="CDI">CDI</option>
                  <option value="CDD">CDD</option>
                  <option value="Probation">Période d'essai</option>
                </select>
              ) : editModal.field === "employmentStatus" ? (
                <select
                  value={editModal.value}
                  onChange={e => setEditModal(prev => ({ ...prev, value: e.target.value }))}
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.2)', color: '#fff' }}
                >
                  <option value="active">Actif</option>
                  <option value="inLeave">En congé</option>
                  <option value="suspended">Suspendu</option>
                </select>
              ) : (
                <input
                  type="text"
                  value={editModal.value}
                  onChange={e => setEditModal(prev => ({ ...prev, value: e.target.value }))}
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)', background: 'rgba(0,0,0,0.2)', color: '#fff' }}
                />
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={closeModal}>Annuler</button>
              <button className="btn-primary" onClick={handleSave} disabled={loading}>{loading ? "En cours..." : "Enregistrer"}</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

export default EmployeeTable;
import React, { useMemo, useState } from 'react';
import ReactDOM from 'react-dom';
import { useGetAllLeaves } from '../../hooks/useGetAllLeaves';
import { useGetAllEmployees } from '../../hooks/useGetAllEmployees';
import { useUpdateLeave } from '../../hooks/useUpdateLeave';
import { useDeleteLeave } from '../../hooks/useDeleteLeave';
import Spinner from '../Spinner';
import './Dashboard.css';

export default function LeavesTable({ onSuccess, onError }) {
  const { leaves, loading, error, fetchLeaves } = useGetAllLeaves();
  const { employees } = useGetAllEmployees();

  const [leaveSearch, setLeaveSearch] = useState('');
  const [leaveStatus, setLeaveStatus] = useState('all');

  const formatDateSafe = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
  };

  const filteredLeaves = useMemo(() => {
    const term = leaveSearch.toLowerCase().trim();
    return leaves.filter(leave => {
      const emp = typeof leave.employeeId === 'object' ? leave.employeeId : employees.find(e => e._id === leave.employeeId);
      const empName = emp ? `${emp.firstName} ${emp.lastName}`.toLowerCase() : '';
      const matchesText = !term ||
        leave.type?.toLowerCase().includes(term) ||
        (leave.status || 'pending').toLowerCase().includes(term) ||
        empName.includes(term);
      const matchesStatus = leaveStatus === 'all' || (leave.status || 'pending') === leaveStatus;
      return matchesText && matchesStatus;
    });
  }, [leaves, leaveSearch, leaveStatus, employees]);

  const { submit: updateLeave, loading: updating, error: updateError } = useUpdateLeave();
  const { submit: deleteLeave, loading: deleting, error: deleteError } = useDeleteLeave();

  // Modal state for manager comment when changing status
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [managerComment, setManagerComment] = useState('');

  if (loading) return <Spinner />;

  return (
    <section className="table-card">
      <h3>Demandes de congés</h3>
      {error && <p className="error-message">{error}</p>}

      <div className="leaves-filters">
        <input
          type="text"
          placeholder="Rechercher (type, statut, nom)"
          value={leaveSearch}
          onChange={e => setLeaveSearch(e.target.value)}
        />
        <select value={leaveStatus} onChange={e => setLeaveStatus(e.target.value)}>
          <option value="all">Tous</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <table className="leaves-table">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Type</th>
            <th>Début</th>
            <th>Fin</th>
            <th>Commentaire employé</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
          {filteredLeaves.map(leave => {
            const emp = typeof leave.employeeId === 'object' ? leave.employeeId : employees.find(e => e._id === leave.employeeId);
            const empName = emp ? `${emp.firstName} ${emp.lastName}` : '—';
            const commentPreview = leave.employeeComment ? leave.employeeComment.substring(0, 30) + (leave.employeeComment.length > 30 ? '...' : '') : '—';
            return (
              <tr key={leave._id}>
                <td>{empName}</td>
                <td>{leave.type}</td>
                <td>{formatDateSafe(leave.startDate)}</td>
                <td>{formatDateSafe(leave.endDate)}</td>
                <td className="comment-cell" title={leave.employeeComment || ''}>{commentPreview}</td>
                <td><span className={`badge ${leave.status}`}>{leave.status || 'pending'}</span></td>
                <td className="actions-cell">
                  <button
                    className="pill"
                    disabled={updating || (leave.status === 'approved')}
                    onClick={() => { setSelectedLeave(leave); setActionType('approved'); setManagerComment(''); }}
                  >
                    Approuver
                  </button>
                  <button
                    className="pill"
                    disabled={updating || (leave.status === 'rejected')}
                    onClick={() => { setSelectedLeave(leave); setActionType('rejected'); setManagerComment(''); }}
                  >
                    Refuser
                  </button>
                  <button
                    className="pill pill-delete"
                    disabled={deleting || (leave.status !== 'pending')}
                    onClick={async () => {
                      const result = await deleteLeave(leave._id);
                      if (result.ok) {
                        fetchLeaves();
                        onSuccess?.(null);
                        setTimeout(() => onSuccess?.(result.message || 'Demande supprimée'), 0);
                      } else {
                        onError?.(null);
                        setTimeout(() => onError?.(result.message), 0);
                      }
                    }}
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Manager comment modal for approve/reject */}
      {selectedLeave && ReactDOM.createPortal(
        <div className="modal-overlay" onClick={() => setSelectedLeave(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{actionType === 'approved' ? 'Approuver la demande' : 'Refuser la demande'}</h3>
              <button className="modal-close" onClick={() => setSelectedLeave(null)} type="button">✕</button>
            </div>
            <div className="modal-body">
              <p><strong>Employé:</strong> {typeof selectedLeave.employeeId === 'object' ? `${selectedLeave.employeeId.firstName} ${selectedLeave.employeeId.lastName}` : '—'}</p>
              <p><strong>Période:</strong> {formatDateSafe(selectedLeave.startDate)} - {formatDateSafe(selectedLeave.endDate)}</p>
              <label style={{display:'block', marginTop:12}}>Commentaire du manager (optionnel)</label>
              <textarea
                value={managerComment}
                onChange={e => setManagerComment(e.target.value)}
                rows={4}
                className="comment-textarea"
                placeholder="Ex: motif du refus ou précision pour l'employé"
              />
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setSelectedLeave(null)}>Annuler</button>
              <button 
                className="btn-primary"
                onClick={async () => {
                  if (!selectedLeave) return;
                  const result = await updateLeave(selectedLeave._id, { status: actionType, managerComment: managerComment.trim() });
                  if (result.ok) {
                    setSelectedLeave(null);
                    fetchLeaves();
                    onSuccess?.(null);
                    setTimeout(() => onSuccess?.(result.message), 0);
                  } else {
                    onError?.(null);
                    setTimeout(() => onError?.(result.message), 0);
                  }
                }}
                disabled={updating}
              >
                {updating ? 'Mise à jour...' : 'Confirmer'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}

import { useEffect } from 'react';
import { useRequestLeave } from '../hooks/useRequestLeave';
import './RequestLeave.css';
import Spinner from './Spinner.jsx';
import { useNavigate } from 'react-router-dom';

function RequestLeave() {
  const { form, handleChange, submit, loading, error, success} = useRequestLeave();
  const navigate = useNavigate();
  const handleSubmit = async (e) => {
    e.preventDefault();
    await submit();
  };
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        navigate('/dashboardE', {
          state: { successMessage: success }
        });
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [success, navigate]);

  return (
    <div className="request-leave-page">
      {loading && <Spinner />}
      <div className="request-leave-glow" aria-hidden="true"></div>

      <div className="request-leave-container">
        <div className="request-leave-card">
          <div className="request-leave-header">
            <h1>Demande de Congés</h1>
            <p>Soumettre une nouvelle demande de congés</p>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <span className="alert-icon">⚠️</span>
              {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success" role="alert">
              <span className="alert-icon">✅</span>
              {success}
            </div>
          )}

          <form className="request-leave-form" onSubmit={handleSubmit}>
            <div className="form-section">
              <label className="field">
                <span className="label-text">Type de Congé *</span>
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  className="field-input"
                  required
                >
                  <option value="annual">Congés Annuels</option>
                  <option value="sick">Congés Maladie</option>
                  <option value="unpaid">Congés Non Payés</option>
                </select>
              </label>

              <div className="form-grid">
                <label className="field">
                  <span className="label-text">Date de Début *</span>
                  <input
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleChange}
                    className="field-input"
                    required
                  />
                </label>

                <label className="field">
                  <span className="label-text">Date de Fin *</span>
                  <input
                    type="date"
                    name="endDate"
                    value={form.endDate}
                    onChange={handleChange}
                    className="field-input"
                    required
                  />
                </label>
              </div>

              <label className="field full-width">
                <span className="label-text">Commentaire (optionnel)</span>
                <textarea
                  name="employeeComment"
                  value={form.employeeComment}
                  onChange={handleChange}
                  className="field-textarea"
                  placeholder="Raison ou détails supplémentaires..."
                  rows="4"
                />
              </label>
            </div>
            <button type="submit" className="request-leave-button" disabled={loading}>
              {loading ? 'Envoi...' : 'Soumettre la Demande'}
            </button>
          </form>

          <div className="request-leave-footer">
            <p className="footer-note">
              <strong>Important :</strong> Votre demande sera examinée par votre responsable. Vous recevrez une notification concernant l'approbation ou le rejet de votre demande.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RequestLeave;

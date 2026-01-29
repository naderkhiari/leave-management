import React from "react";
import ReactDOM from "react-dom";
import { useNavigate } from "react-router-dom";
import { useCreateNonWorkingDay } from "../hooks/useCreateNonWorkingDay";
import "./CreateNonWorkingDay.css";
import Spinner from "./Spinner";
function CreateNonWorkingDay() {
  const navigate = useNavigate();
  const { form, handleChange, submit, loading, error, success } = useCreateNonWorkingDay();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await submit();
    if (ok) {
      setTimeout(() => navigate("/dashboardA"), 2000);
    }
  };

  return (
    <div className="create-nwd-page">
      {loading && <Spinner />}
      {/* ================= Toasts (Portal) ================= */}
      {ReactDOM.createPortal(
        <div className="toast-portal">
          {success && (
            <div className="toast toast-success" role="status">
              <span className="toast-icon">✅</span>
              <span className="toast-body">{success}</span>
            </div>
          )}

          {error && (
            <div className="toast toast-error" role="alert">
              <span className="toast-icon">❌</span>
              <span className="toast-body">{error}</span>
            </div>
          )}
        </div>,
        document.body
      )}

      <div className="create-nwd-card">
        <h1>Créer un jour non ouvrable</h1>
        <p className="subtitle">Ajoutez un jour férié ou un jour de fermeture</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="date">Date</label>
            <input
              type="date"
              id="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="name">Nom</label>
            <input
              type="text"
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Ex: Jour de l'An"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="type">Type</label>
            <select
              id="type"
              name="type"
              value={form.type}
              onChange={handleChange}
              required
            >
              <option value="">Sélectionner un type</option>
              <option value="official">official</option>
              <option value="exceptional">exceptional</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description (optionnel)</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Description..."
              rows="3"
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
              Annuler
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Création..." : "Créer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateNonWorkingDay;

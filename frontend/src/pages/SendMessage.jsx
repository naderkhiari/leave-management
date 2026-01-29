import { useEffect, useState } from "react";
import { useSendMessage } from "../hooks/useSendMessage";
import "./SendMessage.css";
import Spinner from "./Spinner.jsx";
import { getMe } from "../services/auth.service";
function SendMessage() {
  const { form, loading, error, success, handleChange, addReceiver, removeReceiver, submit, resetForm } = useSendMessage();
  const [showSuccess, setShowSuccess] = useState(false);
  const [newEmail, setNewEmail] = useState("");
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
  const handleAddReceiver = () => {
    if (addReceiver(newEmail)) {
      setNewEmail("");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddReceiver();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await submit();
    if (ok) {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 5000);
    }
  };

  return (
    <div className="send-message-container">
      {loading && <Spinner />}
      <div className="send-message-header">
        <h1>Envoyer une notification</h1>
        <p>Communiquez avec vos employés ou avec tout le département</p>
      </div>

      <form className="send-message-form" onSubmit={handleSubmit}>
        {/* Type Selection */}
        <div className="form-group">
          <label htmlFor="type" className="form-label">Type de message *</label>
          <select
            id="type"
            name="type"
            value={form.type}
            onChange={handleChange}
            className="form-control"
            required
          >
            {/* Afficher les options 1 et 2 seulement si l'utilisateur est manager */}
            <option value="">-- Sélectionner un type --</option>
            {userRole === "manager" && (
              <>
              <option value="all">Envoyer à tous les employés</option>
              <option value="department">Envoyer à un département</option>
              </>
            )}
            <option value="individual">Envoyer à des personnes spécifiques</option>
          </select>
        </div>

        {/* Department Field (Conditional) */}
        {form.type === "department" && (
          <div className="form-group animate-in">
            <label htmlFor="department" className="form-label">Département *</label>
            <input
              id="department"
              type="text"
              name="department"
              value={form.department}
              onChange={handleChange}
              className="form-control"
              placeholder="Ex: IT, HR, Finance"
              required
            />
          </div>
        )}

        {/* Receivers Field (Conditional) */}
        {form.type === "individual" && (
          <div className="form-group animate-in">
            <label className="form-label">Ajouter des destinataires *</label>
            
            {/* Email Input */}
            <div className="receiver-input-group">
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                onKeyDown={handleKeyDown}
                className="form-control"
                placeholder="Entrez un email (ex: john@example.com)"
              />
              <button
                type="button"
                onClick={handleAddReceiver}
                className="btn btn-add"
                disabled={!newEmail.trim()}
              >
                + Ajouter
              </button>
            </div>

            {/* Receivers List */}
            {form.receivers.length > 0 && (
              <div className="receivers-list">
                <p className="receivers-count">{form.receivers.length} destinataire{form.receivers.length > 1 ? "s" : ""}</p>
                <div className="receiver-tags">
                  {form.receivers.map((email) => (
                    <div key={email} className="receiver-tag">
                      <span>{email}</span>
                      <button
                        type="button"
                        onClick={() => removeReceiver(email)}
                        className="tag-remove"
                        title="Supprimer"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {form.receivers.length === 0 && (
              <div className="receivers-empty">
                <p>Aucun destinataire ajouté</p>
              </div>
            )}
          </div>
        )}

        {/* Title Field */}
        <div className="form-group">
          <label htmlFor="title" className="form-label">Titre *</label>
          <input
            id="title"
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            className="form-control"
            placeholder="Ex: Réunion importante"
            required
          />
        </div>

        {/* Message Field */}
        <div className="form-group">
          <label htmlFor="message" className="form-label">Message *</label>
          <textarea
            id="message"
            name="message"
            value={form.message}
            onChange={handleChange}
            className="form-control textarea"
            placeholder="Entrez votre message..."
            rows="6"
            required
          ></textarea>
        </div>

        {/* Error Message */}
        {error && (
          <div className="alert alert-error">
            <span className="alert-icon">⚠️</span>
            <p>{error}</p>
          </div>
        )}

        {/* Success Message */}
        {showSuccess && success && (
          <div className="alert alert-success">
            <span className="alert-icon">✅</span>
            <p>{success}</p>
          </div>
        )}

        {/* Form Actions */}
        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || !form.type || !form.title || !form.message}
          >
            {loading ? (
              <>
                <span className="spinner-small"></span>
                Envoi en cours...
              </>
            ) : (
              <>
                <span className="btn-icon">📤</span>
                Envoyer le message
              </>
            )}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={resetForm}
            disabled={loading}
          >
            <span className="btn-icon">↻</span>
            Réinitialiser
          </button>
        </div>

        {/* Help Text */}
        <div className="form-info">
          <h4>📋 Remarques importantes :</h4>
          <ul>
            <li>Vous devez être gestionnaire pour envoyer des messages à tous ou un département</li>
            <li>Les destinataires recevront une notification immédiatement</li>
            <li>Les champs marqués * sont obligatoires</li>
          </ul>
        </div>
      </form>
    </div>
  );
}

export default SendMessage;

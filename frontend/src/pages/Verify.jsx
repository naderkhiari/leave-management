import { useVerify } from "../hooks/useVerify";
import { useLocation } from "react-router-dom";
import "./verify.css";
import Spinner from "./Spinner.jsx";
function Verify() {
  const location = useLocation();

  const { form, loading, error, success, handleChange, submit } = useVerify(
    location.state?.email || ""
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    submit();
  };

  return (
    <div className="verify-page">
      {loading && <Spinner />}

      <div className="verify-glow" aria-hidden="true"></div>
      <div className="verify-card">
        <div className="verify-header">
          <h1>Vérification</h1>
          <p>Validez votre email avec le code reçu</p>
        </div>

        {error && <p className="verify-message error">{error}</p>}
        {success && (
          <p className="verify-message success">
            Email vérifié avec succès ! Vous pouvez maintenant vous connecter.
          </p>
        )}

        {!success && (
          <form className="verify-form" onSubmit={handleSubmit}>
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                name="email"
                placeholder="email@exemple.com"
                value={form.email}
                onChange={handleChange}
                required
                readOnly
              />
            </label>

            <label className="field">
              <span>Code de vérification</span>
              <input
                type="text"
                name="code"
                placeholder="Code à 6 chiffres"
                value={form.code}
                onChange={handleChange}
                required
                maxLength="6"
              />
            </label>

            <button type="submit" className="verify-button" disabled={loading}>
              {loading ? "Vérification..." : "Valider"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default Verify;

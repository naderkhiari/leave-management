import { useState } from "react";
import { useRegister } from "../hooks/useRegister";
import { useNavigate } from "react-router-dom";
import "./Register.css";
import Spinner from "./Spinner.jsx";
function Register() {
  const navigate = useNavigate();
  const {
    form,
    loading,
    error,
    hint,
    success,
    handleChange,
    submit
  } = useRegister();


  // State for confirm password field
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMismatch, setPasswordMismatch] = useState(false);

  const handleConfirmChange = (e) => {
    setConfirmPassword(e.target.value);
    setPasswordMismatch(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== confirmPassword) {
      setPasswordMismatch(true);
      return;
    }

    const ok = await submit();
    if (ok) {
      navigate("/verify", {
        state: { email: form.email }
      });
    }
  };

  return (
    <div className="register-page">
      <div className="register-glow" aria-hidden="true"></div>
      {loading && <Spinner />}
      <div className="register-card">
        <div className="register-header">
          <h1>Créer un compte</h1>
          <p>Renseignez votre email et définissez votre mot de passe</p>
        </div>

        {error && <p className="register-message error">{error}</p>}
        {hint && <p className="register-message hint">{hint}</p>}
        {passwordMismatch && (
          <p className="register-message error">Les mots de passe ne correspondent pas</p>
        )}
        {success && (
          <p className="register-message success">
            Compte créé ! Vérifiez votre boîte mail pour le code de validation.
          </p>
        )}

        {!success && (
          <form className="register-form" onSubmit={handleSubmit}>
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                name="email"
                placeholder="email@exemple.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </label>

            <label className="field">
              <span>Mot de passe</span>
              <input
                type="password"
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
              />
            </label>

            <label className="field">
              <span>Confirmer le mot de passe</span>
              <input
                type="password"
                name="confirmPassword"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={handleConfirmChange}
                required
              />
            </label>

            <button type="submit" className="register-button" disabled={loading}>
              {loading ? "Création..." : "Créer le compte"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default Register;

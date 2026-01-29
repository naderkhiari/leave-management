import { useLogin } from "../hooks/useLogin";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import "./login.css";
import { AuthContext } from "../Context/AuthContext";
import Spinner from "./Spinner";
import { getMe } from "../services/auth.service";
function Login() {
  const navigate = useNavigate();
  const { form, handleChange, submit, loading, error, hint, success } = useLogin();
  const { setIsLoggedIn } = useContext(AuthContext);
  const query = new URLSearchParams(window.location.search);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await submit();
    if (ok) {
      const userRoleResponse = await getMe();
      const userRole = userRoleResponse.data.role;
      setIsLoggedIn(true);
      if (userRole === "employee") {
        window.location.href = "/dashboardE?successMessage=Connexion+réussie!";
      } else {
        window.location.href = "/dashboardA?successMessage=Connexion+réussie!";
      }
    }
  };

  return (
    
    <div className="login-page">
      {loading && <Spinner />}
      <div className="login-glow" aria-hidden="true"></div>
      <div className="login-card">
        <div className="login-header">
          <h1>Connexion</h1>
          <p>Connectez-vous pour accéder à votre compte</p>
        </div>
        {query.get('message') && <p className="login-message hint">{query.get('message')}</p>}

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="email@exemple.com"
              required
            />
          </label>

          <label className="field">
            <span>Mot de passe</span>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
            />
          </label>

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? "Connexion..." : "Se connecter"}
          </button>

          {error && <p className="login-message error">{error}</p>}
          {success && <p className="login-message success">{success}</p>}
          {hint && <p className="login-message hint">{hint}</p>}
        </form>
      </div>
    </div>
  );
}

export default Login;

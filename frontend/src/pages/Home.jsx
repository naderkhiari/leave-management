import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <div className="home-page">
      <div className="home-glow" aria-hidden="true"></div>
      
      <main className="home-hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Gérez vos <span className="highlight">congés</span> en toute simplicité
          </h1>
          <p className="hero-subtitle">
            Une plateforme moderne pour gérer les demandes de congés, suivre les absences et optimiser la planification de votre équipe.
          </p>
          <div className="hero-actions">
            <Link to="/Signup" className="btn-primary-home">
              Commencer gratuitement
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </Link>
            <Link to="/Signin" className="btn-secondary-home">
              Se connecter
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-card card-1">
            <span className="card-icon">✅</span>
            <span className="card-text">Demande approuvée</span>
          </div>
          <div className="visual-card card-2">
            <span className="card-icon">📊</span>
            <span className="card-text">Tableau de bord</span>
          </div>
          <div className="visual-card card-3">
            <span className="card-icon">🔔</span>
            <span className="card-text">Notifications</span>
          </div>
        </div>
      </main>

      <section className="home-features">
        <h2 className="features-title">Fonctionnalités</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📝</div>
            <h3>Demandes simples</h3>
            <p>Soumettez vos demandes de congés en quelques clics</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">👥</div>
            <h3>Gestion d'équipe</h3>
            <p>Visualisez et gérez les absences de votre équipe</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📅</div>
            <h3>Calendrier intégré</h3>
            <p>Consultez les jours fériés et non ouvrables</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🔔</div>
            <h3>Notifications</h3>
            <p>Restez informé des mises à jour en temps réel</p>
          </div>
        </div>
      </section>

      <footer className="home-footer">
        <p>© 2026 LeaveManager. Tous droits réservés.</p>
      </footer>
    </div>
  );
}

export default Home;

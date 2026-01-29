import React from "react";
import "./Dashboard.css";
function StatsCards({ totalEmployees, activeCount, inLeaveCount, suspendedCount, cdiCount, cddCount, probationCount, lastUpdated, formatDateSafe }) {
  return (
    <section className="stats-grid">
      <div className="stat-card primary"><p>Total employés</p><h2>{totalEmployees}</h2></div>
      <div className="stat-card success"><p>Actifs</p><h2>{activeCount}</h2></div>
      <div className="stat-card warning"><p>En congé</p><h2>{inLeaveCount}</h2></div>
      <div className="stat-card danger"><p>Suspendus</p><h2>{suspendedCount}</h2></div>
      <div className="stat-card info"><p>CDI / CDD / Période</p><h2>{cdiCount} / {cddCount} / {probationCount}</h2></div>
      {lastUpdated && (
        <div className="stat-card highlight">
          <p>Dernière mise à jour</p>
          <h2>{lastUpdated.firstName} {lastUpdated.lastName}</h2>
          <p>{formatDateSafe(lastUpdated.updatedAt || lastUpdated.createdAt)} — {lastUpdated.employmentStatus}</p>
        </div>
      )}
    </section>
  );
}

export default StatsCards;

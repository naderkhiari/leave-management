import React from "react";
import { useCreateEmployee } from "../hooks/useCreateEmployee.js";
import "./CreateEmployee.css";
import {useGetAllEmployees} from "../hooks/useGetAllEmployees.js";
import Spinner from "./Spinner.jsx";
function CreateEmployee() {
  const { form, handleChange, submit, loading, error, success } = useCreateEmployee();
  const { employees } = useGetAllEmployees();

  if (loading) {
    return (
      <Spinner />
    );
  }
  const handleSubmit = async (e) => {
    e.preventDefault();
    await submit();
  };



  return (
    <div className="create-page">
      <div className="create-glow" aria-hidden="true"></div>
      {loading && <Spinner />}
      <div className="create-card">
        <div className="create-header">
          <h1>Créer un nouvel employé</h1>
          <p>Complétez les informations principales et le contrat</p>
        </div>

        {error && <p className="create-message error">{error}</p>}
        {success && <p className="create-message success">{success}</p>}

        <form className="create-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="field">
              <span>Prénom</span>
              <input type="text" name="firstName" placeholder="Ex: Alice" value={form.firstName} onChange={handleChange} required />
            </label>
            <label className="field">
              <span>Nom</span>
              <input type="text" name="lastName" placeholder="Ex: Martin" value={form.lastName} onChange={handleChange} required />
            </label>
            <label className="field">
              <span>Email</span>
              <input type="email" name="email" placeholder="email@exemple.com" value={form.email} onChange={handleChange} required />
            </label>
            <label className="field">
              <span>Poste</span>
              <input type="text" name="position" placeholder="Ex: Développeur" value={form.position} onChange={handleChange} required />
            </label>
            <label className="field">
              <span>Département</span>
              <input type="text" name="department" placeholder="Ex: IT" value={form.department} onChange={handleChange} required />
            </label>
            <label className="field">
              <span>Date de naissance</span>
              <input type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={handleChange} required />
            </label>
            <label className="field">
              <span>Début de contrat</span>
              <input type="date" name="contractStartDate" value={form.contractStartDate} onChange={handleChange} required />
            </label>
            <label className="field">
              <span>Type d'emploi</span>
              <select name="employmentType" value={form.employmentType} onChange={handleChange}>
                <option value="Probation">Période d'essai</option>
                <option value="CDD">CDD</option>
                <option value="CDI">CDI</option>
              </select>
            </label>
          </div>

          {form.employmentType !== "CDI" && (
            <label className="field">
              <span>Fin de contrat</span>
              <input type="date" name="contractEndDate" value={form.contractEndDate} onChange={handleChange} />
            </label>
          )}

          {form.employmentType === "CDD" && (
            <div className="section-card">
              <p className="section-title">Détails CDD</p>
              <div className="form-grid">
                <label className="field">
                  <span>Cause</span>
                  <select name="causeOfCDD" value={form.causeOfCDD} onChange={handleChange} required>
                    <option value="">Sélectionnez</option>
                    <option value="Replacement">Remplacement</option>
                    <option value="Expansion">Expansion</option>
                  </select>
                </label>

                {form.causeOfCDD === "Replacement" && (
                  <label className="field">
                    <span>Employé remplacé</span>
                    <select name="replacesEmployee" value={form.replacesEmployee} onChange={handleChange} required>
                      <option value="">Sélectionnez un employé</option>
                      {employees.map((emp) => (
                        <option key={emp._id} value={emp._id}>
                          {emp.firstName} {emp.lastName} ({emp.position})
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            </div>
          )}

          <button type="submit" className="create-button" disabled={loading}>
            {loading ? "Création..." : "Créer l'employé"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateEmployee;

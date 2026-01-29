import { useState } from "react";
import { createEmployee } from "../services/employee.service";

export function useCreateEmployee() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    position: "",
    department: "",
    contractStartDate: "",
    contractEndDate: "",
    employmentType: "Probation",
    dateOfBirth: "",
    causeOfCDD: "",
    replacesEmployee: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      
      // Reset causeOfCDD and replacesEmployee if not CDD
      if (name === "employmentType" && value !== "CDD") {
        updated.causeOfCDD = "";
        updated.replacesEmployee = "";
      }
      
      // Reset replacesEmployee if causeOfCDD is not Replacement
      if (name === "causeOfCDD" && value !== "Replacement") {
        updated.replacesEmployee = "";
      }
      
      return updated;
    });
  };

  const submit = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      
      // Clean payload: only send causeOfCDD/replacesEmployee for CDD
      const payload = { ...form };
      if (form.employmentType !== "CDD") {
        delete payload.causeOfCDD;
        delete payload.replacesEmployee;
      } else if (form.causeOfCDD !== "Replacement") {
        delete payload.replacesEmployee;
      }
      
      const res = await createEmployee(payload);
      setSuccess(res.data.message);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Erreur serveur");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    handleChange,
    submit,
    loading,
    error,
    success
  };
}

import { updateEmployee } from "../services/employee.service";
import { useState } from "react";

export function useUpdateEmployee() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    position: "",
    department: "",
    dateOfBirth: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const submit = async (id, payload = null) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const body = payload || form;
      const res = await updateEmployee(id, body);
      const msg = res.data?.message || "Employé mis à jour avec succès";
      setSuccess(msg);
      return { ok: true, message: msg };
    } catch (err) {
      const errMsg = err?.response?.data?.message || "Erreur lors de la mise à jour";
      setError(errMsg);
      return { ok: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  return { form, handleChange, submit, loading, error, success };
}

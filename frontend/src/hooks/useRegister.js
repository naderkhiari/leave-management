import { useState } from "react";
import { register } from "../services/auth.service";

export function useRegister() {
  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hint, setHint] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const submit = async () => {
    setLoading(true);
    setError("");
    setHint("");

    try {
      const res = await register(form);
      setSuccess(true);
      setHint(res.data.hint);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Erreur serveur");
      setHint(err.response?.data?.hint || "");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    loading,
    error,
    hint,
    success,
    handleChange,
    submit
  };
}

import { useState } from "react";
import { Signin } from "../services/auth.service"; // Assure-toi d'avoir cette fonction

export function useLogin() {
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
      const res = await Signin(form); // Appel à endpoint 
      setHint(`Vous avez ${res.data.unreadCount} notifications non lues`);

      setSuccess(true);
      setHint(`Vous avez ${res.data.unreadCount} notifications non lues`);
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
    loading,
    error,
    hint,
    success,
    handleChange,
    submit
  };
}

import { useState } from "react";
import { verifyEmail } from "../services/auth.service";

export const useVerify = (initialEmail = "") => {
  const [form, setForm] = useState({
    email: initialEmail,
    code: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const submit = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await verifyEmail(form);
      setSuccess(true);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || "Verification failed");
      setLoading(false);
    }
  };

  return {
    form,
    loading,
    error,
    success,
    handleChange,
    submit
  };
};

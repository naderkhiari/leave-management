import { sendMessage as sendMessageService } from "../services/messages.service";
import { useState } from "react";

export function useSendMessage() {
  const [form, setForm] = useState({
    type: "",          // all, department, individual
    department: "",    // département si type === "department"
    receivers: [],     // emails des destinataires si type === "individual"
    title: "",
    message: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: value
    });
  };

  const addReceiver = (email) => {
    const normalized = email?.trim().toLowerCase();
    if (normalized && !form.receivers.includes(normalized)) {
      setForm({
        ...form,
        receivers: [...form.receivers, normalized]
      });
      return true;
    }
    return false;
  };

  const removeReceiver = (email) => {
    setForm({
      ...form,
      receivers: form.receivers.filter(r => r !== email)
    });
  };

  const resetForm = () => {
    setForm({
      type: "",
      department: "",
      receivers: [],
      title: "",
      message: ""
    });
  };

  const submit = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Front validations to avoid useless requests
      if (form.type === "department" && !form.department.trim()) {
        setError("Veuillez indiquer un département");
        setLoading(false);
        return false;
      }

      if (form.type === "individual" && form.receivers.length === 0) {
        setError("Ajoutez au moins un destinataire valide");
        setLoading(false);
        return false;
      }

      const res = await sendMessageService(form);
      setSuccess(res.data.message);
      resetForm(); 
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
    success,
    handleChange,
    addReceiver,
    removeReceiver,
    submit,
    resetForm
  };
}

import { useState } from "react";
import { deleteLeave } from "../services/leave.service";

export function useDeleteLeave() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const submit = async (leaveId) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await deleteLeave(leaveId);
      const msg = res.data.message || "Congé supprimé avec succès";
      setSuccess(msg);
      return { ok: true, message: msg };
    } catch (err) {
      const errMsg = err.response?.data?.message || "Error deleting leave request";
      setError(errMsg);
      return { ok: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };
  
  return {
    submit,
    loading,
    error,
    success
  };
}
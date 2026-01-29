import {updateLeave} from '../services/leave.service';
import { useState } from 'react';
export function useUpdateLeave() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const submit = async (leaveId, payload) => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await updateLeave(leaveId, payload);
      const msg = res.data?.message || 'Demande mise à jour avec succès';
      setSuccess(msg);
      return { ok: true, message: msg };
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Erreur lors de la mise à jour';
      setError(errMsg);
      return { ok: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };
  return { loading, error, success, submit };
}
import { useState } from 'react';
import { createLeave } from '../services/leave.service';

export function useRequestLeave() {
  const [form, setForm] = useState({
    type: 'annual',
    startDate: '',
    endDate: '',
    employeeComment: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const submit = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        type: form.type,
        startDate: form.startDate,
        endDate: form.endDate,
        employeeComment: form.employeeComment || ''
      };

      const res = await createLeave(payload);
      setSuccess('Votre demande de congé a été soumise avec succès.');
      setForm({
        type: 'annual',
        startDate: '',
        endDate: '',
        employeeComment: ''
      });
      
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Error submitting leave request');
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
    success,
  };
}

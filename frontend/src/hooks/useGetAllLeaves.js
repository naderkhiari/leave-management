import {getAllLeaves} from "../services/leave.service";
import {useEffect, useState} from "react";
export function useGetAllLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const fetchLeaves = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getAllLeaves();
      setLeaves(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching leaves');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchLeaves();
  }, []);
  return {
    leaves,
    loading,
    error,
    fetchLeaves
  };
}
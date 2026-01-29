import { useEffect, useState } from "react";
import { getMyLeaves } from "../services/leave.service";
export function useMyLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fetchLeaves = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getMyLeaves();
      setLeaves(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Server error");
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
export default useMyLeaves;

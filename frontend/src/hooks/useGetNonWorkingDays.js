import {getNonWorkingDays} from "../services/nonWorkingDay.service";
import { useState, useEffect } from "react";
export function useGetNonWorkingDays() {
  const [nonWorkingDays, setNonWorkingDays] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fetchNonWorkingDays = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getNonWorkingDays();
      setNonWorkingDays(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Error fetching non-working days");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchNonWorkingDays();
  }, []);

  return { nonWorkingDays, loading, error };
}
export default useGetNonWorkingDays;
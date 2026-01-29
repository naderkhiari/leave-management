import { useState, useEffect } from "react";
import { getMessages } from "../services/messages.service";

export function useGetMessages() {
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const fetchMessages = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getMessages();

      const msgs = res.data.messages || [];
      const unread = res.data.unreadCount || 0;
      setMessages(msgs);
      setUnreadCount(unread);
    } catch (err) {
      setError(err.response?.data?.message || "Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  return {
    messages,
    unreadCount,
    loading,
    error,
    setUnreadCount,
    fetchMessages
  };
}

export default useGetMessages;

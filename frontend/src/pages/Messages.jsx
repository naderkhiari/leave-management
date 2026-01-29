import { useGetMessages } from "../hooks/useGetMessages";
import { useMarkAsRead } from "../hooks/useMarkAsRead";
import { getMe } from "../services/auth.service";
import "./Messages.css";
import Spinner from "./Spinner";
import { useState, useEffect } from "react";

function Messages() {
  const { messages, loading, unreadCount, error, fetchMessages, setUnreadCount } = useGetMessages();
  const { submit: markAsRead, loading: marking, error: markError } = useMarkAsRead();
  const [currentUserId, setCurrentUserId] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await getMe();
        setCurrentUserId(res.data.id);
      } catch (err) {
        console.error("Error fetching current user:", err);
      }
    };
    fetchUser();
  }, []);

  // Check if message is unread for current user
  const isUnreadForUser = (message) => {
    if (!currentUserId || !Array.isArray(message.receivers) || !Array.isArray(message.isRead)) {
      return false;
    }
    const userIndex = message.receivers.findIndex(
      (receiverId) => receiverId === currentUserId || receiverId?._id === currentUserId
    );
    if (userIndex === -1) return false;
    return message.isRead[userIndex] === false;
  };

  if (error) {
    return (
      <div className="messages-container">
        {loading && <Spinner />}
        <div className="messages-error">
          <span className="error-icon">⚠️</span>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="messages-container">
      {loading && <Spinner />}
      <div className="messages-header">
        <h1>Notifications</h1>
        <span className="messages-count">{unreadCount} notification{messages.length !== 1 ? 's' : ''}</span>
      </div>

      {messages.length === 0 ? (
        <div className="messages-empty">
          <span className="empty-icon">📭</span>
          <h3>Aucune notification</h3>
          <p>Vous n'avez pas de nouvelles notifications pour le moment.</p>
        </div>
      ) : (
        <div className="messages-list">
          {messages.map((message) => (
            <div
              key={message._id}
              className={`message-card ${isUnreadForUser(message) ? 'unread' : ''}`}
            >
              <div className="message-header">
                <h3 className="message-title">{message.title}</h3>
                <span className="message-date">
                  {new Date(message.createdAt).toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              <p className="message-content">{message.message}</p>
              <div className="message-footer">
                <span className="message-source">
                  De: {message.sourceType} 
                </span>
                <span>
                  Email: {message.sender?.email || process.env.REACT_APP_DEFAULT_SENDER_EMAIL}
                </span>
                {/* Vérifier si ce message est non lu pour l'utilisateur actuel */}
                {isUnreadForUser(message) && (
                  <>
                    <span className="unread-badge">Nouveau</span>
                    <button
                      className="mark-read-eye"
                      onClick={async () => {
                        const res = await markAsRead(message._id);
                        if (res?.ok) {
                          setUnreadCount(prev => Math.max(prev - 1, 0));
                          await fetchMessages();
                        }
                      }}
                      disabled={marking}
                      title="Marquer comme lu"
                    >
                      {marking ? (
                        <span className="eye-loading"></span>
                      ) : (
                        <svg className="eye-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                          <circle cx="12" cy="12" r="3"/>
                        </svg>
                      )}
                    </button>
                  </>
                )}
                {markError && <div className="error-message">{markError}</div>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Messages;
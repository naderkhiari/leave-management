import Notification from '../models/Notification.js';

const createNotification = async ({ receivers, sender = null, sourceType, title, message }) => {
  return Notification.create({
    receivers,
    sender,
    sourceType,
    title,
    message,
    isRead: receivers.map(() => false),
  });
};


export { createNotification };

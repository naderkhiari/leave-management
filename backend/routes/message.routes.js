import express from 'express';
const router = express.Router();
import { createNotification } from '../services/notification.service.js';
import auth from '../middleware/auth.js';
import Employee from '../models/Employee.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// send a message/notification
router.post('/send', auth, async (req, res) => {
  try {
    const { type, department, receivers, title, message } = req.body;

    if (!type || !title || !message) {
      return res.status(400).json({ message: 'Type, title, and message are required' });
    }

    if ((type === 'all' || type === 'department') && req.user.role !== 'manager') {
      return res.status(403).json({ message: 'Only managers can send messages to all or a department' });
    }

    let targetUsers = [];
    if (type === 'all') {
      const employees = await Employee.find();
      targetUsers = employees.map(emp => emp.user);
    } else if (type === 'department') {
      if (!department) return res.status(400).json({ message: 'Department is required' });
      const employees = await Employee.find({ department });
      targetUsers = employees.map(emp => emp.user);
    } else if (type === 'individual') {
      if (!receivers || !Array.isArray(receivers)) {
        return res.status(400).json({ message: 'Receivers array is required' });
      }
      targetUsers = receivers;
    }else {
        return res.status(400).json({ message: 'Invalid type' });
    }
    const validUsers = [];
    const invalidUsers = [];
    if (targetUsers.length > 0 ) {
        // verify that all receiver IDs or emails are valid users
        for (let i = 0; i < targetUsers.length; i++) {
            const target = targetUsers[i];
            let user;

            // Detect email vs ID safely (ObjectId may not have includes)
            if (typeof target === 'string' && target.includes('@')) {
              // Search by email
              user = await User.findOne({ email: target.toLowerCase() }).select('_id');
            } else {
              // Treat as ObjectId / string id
              const id = target?.toString();
              if (id) {
                user = await User.findById(id).select('_id');
              }
            }

            if (!user) {
                invalidUsers.push(target);
            } else {
                validUsers.push(user._id);
            }
        }
        targetUsers = validUsers;

    }
    const sourceType = req.user.role;

    if (targetUsers.length === 0) {
      return res.status(400).json({ message: 'No valid receivers found' });
    }
    await createNotification({
        receivers: targetUsers,
        sender: req.user.id,
        sourceType,
        title,
        message,
        isRead: targetUsers.map(() => false)
    });
    
    res.status(201).json({ message: 'Message sent successfully', sentTo: targetUsers.length  , warning: invalidUsers.length > 0 ? `Some receiver IDs were invalid: ${invalidUsers.join(', ')}` : undefined });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'An error occurred while sending the message' });
  }
});





// mark notification as read
router.put('/notifications/:id/mark-read', auth, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    const userIndex = notification.receivers.findIndex(
      receiverId => receiverId.toString() === req.user.id.toString()
    );

    if (userIndex === -1) {
      return res.status(404).json({ message: 'User not found in notification receivers' });
    }

    // mark as read for this user
    notification.isRead[userIndex] = true;
    await notification.save();

    // compter les notifications non lues
    const unreadCount = await Notification.countDocuments({
      receivers: req.user.id,
      $expr: {
        $eq: [
          { $arrayElemAt: ["$isRead", { $indexOfArray: ["$receivers", req.user.id] }] },
          false
        ]
      }
    });

    res.json({ message: 'Notification marked as read', unreadCount });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

router.get('/notifications', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const notifications = await Notification.find({
      receivers: { $in: [userId] }
    }).populate('sender', 'firstName lastName email')
      .sort({ createdAt: -1 });

    const unreadCount = notifications.filter((notif) => {
      const index = notif.receivers.findIndex(
        r => r.toString() === userId.toString()
      );
      return index !== -1 && !notif.isRead[index];
    }).length;

    res.json({
      messages: notifications, 
      unreadCount      
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'An error occurred while fetching the messages' });
  }
});


export default router;

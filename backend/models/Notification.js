import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  receivers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  sourceType: {
    type: String,
    enum: ['system', 'manager', 'employee'],
    required: true
  },

  title: {
    type: String,
    required: true
  },

  message: {
    type: String,
    required: true
  },
  // lenghth should match receivers array
  isRead: [{
    type: Boolean,
    default: false, 
  }],
  sentAt: {
    type: Date,
    default: Date.now
  }

}, { timestamps: true });

export default mongoose.model('Notification', notificationSchema);

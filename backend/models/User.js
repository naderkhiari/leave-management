import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true , lowercase: true  },
  password: { type: String, required: true },
  role: { type: String, enum: ['employee', 'manager'], default: 'employee' , required: true },
  isVerified: { type: Boolean, default: false },
  verificationCode: { type: Number },
  verificationCodeExpires: { type: Date },
}, { timestamps: true });

export default mongoose.model('User', userSchema);

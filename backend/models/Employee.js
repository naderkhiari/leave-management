import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  dateOfBirth: { type: Date , required: true },
  position: { type: String, required: true },
  department: { type: String, required: true },
  employmentType: {
    type: String,
    enum: ['CDI', 'CDD', 'Probation'],
    required: true
  },
  employmentStatus: {
    type: String,
    enum: ['active', 'inLeave', 'suspended' ],
    default: 'suspended',
    required: true
  },
  contractStartDate:{
    type: Date,
    required: true
  },
  contractEndDate:{
    type: Date,
    required: function () {return (this.employmentType === 'CDD' || this.employmentType === 'Probation');}
  },
  causeOfCDD:{
    type: String,
    enum: ['Replacement', 'Expansion'],
    required: function () {return (this.employmentType === 'CDD');}
  },
  replacesEmployee: { 
    type: mongoose.Schema.Types.ObjectId, ref: 'Employee',
    required: function () {return (this.causeOfCDD === 'Replacement');}
  },
  contractUpdateCount: { type: Number, default: 0, required: true },
  paidWorkingDay: { type: Number, default: 0 ,required: true },
  bonusWorkingDay: { type: Number, default: 0 ,required: true }

}, { timestamps: true });


export default mongoose.model('Employee', employeeSchema);
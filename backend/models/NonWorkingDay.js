import mongoose from 'mongoose';

const nonWorkingDaySchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
      unique: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    type: {
      type: String,
      enum: ['official', 'exceptional'],
      default: 'official'
    },

    description: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Ensure the date is stored without time component
nonWorkingDaySchema.pre('save', function (next) {
  this.date.setHours(0, 0, 0, 0);
});

export default mongoose.model('NonWorkingDay', nonWorkingDaySchema);

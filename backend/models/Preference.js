const mongoose = require('mongoose');

const preferenceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    budget_min: {
      type: Number,
      required: [true, 'Minimum budget is required'],
      min: 0,
    },
    budget_max: {
      type: Number,
      required: [true, 'Maximum budget is required'],
      min: 0,
    },
    food_habit: {
      type: String,
      enum: ['veg', 'non-veg', 'both'],
      default: 'both',
    },
    smoking: {
      type: String,
      enum: ['yes', 'no', 'prefer_not'],
      default: 'no',
    },
    drinking: {
      type: String,
      enum: ['yes', 'no', 'prefer_not'],
      default: 'prefer_not',
    },
    sleep_schedule: {
      type: String,
      enum: ['early', 'flexible', 'late'],
      default: 'flexible',
    },
    cleanliness: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Preference', preferenceSchema);

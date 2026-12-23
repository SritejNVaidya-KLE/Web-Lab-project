const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: 16,
      max: 100,
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      trim: true,
      maxlength: 20,
    },
    occupation: {
      type: String,
      required: [true, 'Occupation is required'],
      trim: true,
      maxlength: 50,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: 100,
    },
    stay_type: {
      type: String,
      enum: ['room', 'flat', 'pg'],
      default: 'flat',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Profile', profileSchema);

const mongoose = require('mongoose');

const roomListingSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Listing title is required'],
      trim: true,
      maxlength: 120,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: 100,
    },
    rent: {
      type: Number,
      required: [true, 'Monthly rent is required'],
      min: 0,
    },
    stay_type: {
      type: String,
      enum: ['room', 'flat', 'pg', 'building'],
      default: 'flat',
    },
    gender_preference: {
      type: String,
      enum: ['any', 'male', 'female'],
      default: 'any',
    },
    contact_info: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 800,
      default: '',
    },
    amenities: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RoomListing', roomListingSchema);

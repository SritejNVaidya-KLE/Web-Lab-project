const mongoose = require('mongoose');

const favouriteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    profile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile',
      required: true,
    },
  },
  { timestamps: { createdAt: 'saved_at', updatedAt: false } }
);

favouriteSchema.index({ user: 1, profile: 1 }, { unique: true });

module.exports = mongoose.model('Favourite', favouriteSchema);

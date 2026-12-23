const express = require('express');
const Favourite = require('../models/Favourite');
const Preference = require('../models/Preference');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const favs = await Favourite.find({ user: req.user._id })
      .populate({ path: 'profile', populate: { path: 'user', select: 'name role' } })
      .sort({ saved_at: -1 });

    const userIds = favs.map((f) => f.profile?.user?._id).filter(Boolean);
    const prefs = await Preference.find({ user: { $in: userIds } });
    const prefMap = new Map(prefs.map((p) => [p.user.toString(), p]));

    const items = favs
      .filter((f) => f.profile && f.profile.user)
      .map((f) => ({
        favouriteId: f._id,
        saved_at: f.saved_at,
        profileId: f.profile._id,
        user: { id: f.profile.user._id, name: f.profile.user.name, role: f.profile.user.role },
        age: f.profile.age,
        gender: f.profile.gender,
        occupation: f.profile.occupation,
        bio: f.profile.bio,
        location: f.profile.location,
        stay_type: f.profile.stay_type,
        preferences: prefMap.get(f.profile.user._id.toString()) || null,
      }));

    res.json({ favourites: items });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch favourites' });
  }
});

router.post('/:profileId', protect, async (req, res) => {
  try {
    const existing = await Favourite.findOne({ user: req.user._id, profile: req.params.profileId });
    if (existing) return res.json({ favourite: existing });
    const fav = await Favourite.create({ user: req.user._id, profile: req.params.profileId });
    res.status(201).json({ favourite: fav });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to save profile' });
  }
});

router.delete('/:profileId', protect, async (req, res) => {
  try {
    await Favourite.findOneAndDelete({ user: req.user._id, profile: req.params.profileId });
    res.json({ message: 'Removed from favourites' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to remove favourite' });
  }
});

module.exports = router;

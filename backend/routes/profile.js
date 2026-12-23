const express = require('express');
const Profile = require('../models/Profile');
const Preference = require('../models/Preference');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/me', protect, async (req, res) => {
  try {
    const [profile, preference] = await Promise.all([
      Profile.findOne({ user: req.user._id }),
      Preference.findOne({ user: req.user._id }),
    ]);
    res.json({
      user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role },
      profile,
      preference,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load profile' });
  }
});

router.put('/me', protect, async (req, res) => {
  try {
    const {
      name, role, age, gender, occupation, bio, location, stay_type,
      budget_min, budget_max, food_habit, smoking, drinking, sleep_schedule, cleanliness,
    } = req.body;

    if (!age || !gender || !occupation || !location) {
      return res.status(400).json({ message: 'Age, gender, occupation, and location are required' });
    }
    if (budget_min === undefined || budget_max === undefined || Number(budget_min) > Number(budget_max)) {
      return res.status(400).json({ message: 'Please provide a valid budget range (min <= max)' });
    }

    if (name || role) {
      await User.findByIdAndUpdate(req.user._id, {
        ...(name ? { name: name.trim() } : {}),
        ...(role ? { role } : {}),
      });
    }

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { user: req.user._id, age: Number(age), gender: gender.trim(), occupation: occupation.trim(), bio: (bio || '').trim(), location: location.trim(), stay_type: stay_type || 'flat' },
      { new: true, upsert: true, runValidators: true }
    );

    const preference = await Preference.findOneAndUpdate(
      { user: req.user._id },
      { user: req.user._id, budget_min: Number(budget_min), budget_max: Number(budget_max), food_habit: food_habit || 'both', smoking: smoking || 'no', drinking: drinking || 'prefer_not', sleep_schedule: sleep_schedule || 'flexible', cleanliness: cleanliness || 'medium' },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ profile, preference });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update profile' });
  }
});

module.exports = router;

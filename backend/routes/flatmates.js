const express = require('express');
const Profile = require('../models/Profile');
const Preference = require('../models/Preference');
const ConnectionRequest = require('../models/ConnectionRequest');
const Favourite = require('../models/Favourite');
const { protect } = require('../middleware/auth');
const { calculateCompatibility } = require('../utils/matching');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const { minAge, maxAge, location, maxBudget, foodHabit, smoking, drinking, sleepSchedule, cleanliness, stayType, gender, search } = req.query;

    const profileQuery = { user: { $ne: req.user._id } };
    if (minAge || maxAge) {
      profileQuery.age = {};
      if (minAge) profileQuery.age.$gte = Number(minAge);
      if (maxAge) profileQuery.age.$lte = Number(maxAge);
    }
    if (location) profileQuery.location = { $regex: location.trim(), $options: 'i' };
    if (stayType) profileQuery.stay_type = stayType;
    if (gender) profileQuery.gender = { $regex: `^${gender.trim()}$`, $options: 'i' };

    const [viewerProfile, viewerPref, candidateProfiles, allPreferences, connections, favourites] = await Promise.all([
      Profile.findOne({ user: req.user._id }),
      Preference.findOne({ user: req.user._id }),
      Profile.find(profileQuery).populate('user', 'name email role'),
      Preference.find({}),
      ConnectionRequest.find({ $or: [{ sender: req.user._id }, { receiver: req.user._id }] }),
      Favourite.find({ user: req.user._id }),
    ]);

    const prefByUser = new Map(allPreferences.map((p) => [p.user.toString(), p]));
    const favProfileIds = new Set(favourites.map((f) => f.profile.toString()));

    const connByOtherUser = new Map();
    for (const c of connections) {
      const otherId = c.sender.toString() === req.user._id.toString() ? c.receiver.toString() : c.sender.toString();
      connByOtherUser.set(otherId, {
        id: c._id,
        status: c.status,
        direction: c.sender.toString() === req.user._id.toString() ? 'sent' : 'received',
      });
    }

    const results = [];
    for (const prof of candidateProfiles) {
      if (!prof.user) continue;
      const uid = prof.user._id.toString();
      const pref = prefByUser.get(uid);

      if (search) {
        const q = search.trim().toLowerCase();
        const hay = `${prof.user.name} ${prof.occupation} ${prof.location} ${prof.bio}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      if (maxBudget && (!pref || pref.budget_min > Number(maxBudget))) continue;
      if (foodHabit && (!pref || (pref.food_habit !== foodHabit && pref.food_habit !== 'both'))) continue;
      if (smoking && (!pref || pref.smoking !== smoking)) continue;
      if (drinking && (!pref || pref.drinking !== drinking)) continue;
      if (sleepSchedule && (!pref || pref.sleep_schedule !== sleepSchedule)) continue;
      if (cleanliness && (!pref || pref.cleanliness !== cleanliness)) continue;

      results.push({
        profileId: prof._id,
        user: { id: prof.user._id, name: prof.user.name, role: prof.user.role },
        age: prof.age,
        gender: prof.gender,
        occupation: prof.occupation,
        bio: prof.bio,
        location: prof.location,
        stay_type: prof.stay_type,
        preferences: pref || null,
        compatibility: calculateCompatibility(viewerProfile, viewerPref, prof, pref),
        isFavourite: favProfileIds.has(prof._id.toString()),
        connection: connByOtherUser.get(uid) || null,
      });
    }

    results.sort((a, b) => b.compatibility.score - a.compatibility.score);
    res.json({ flatmates: results });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to search flatmates' });
  }
});

module.exports = router;

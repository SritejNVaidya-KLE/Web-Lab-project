const express = require('express');
const RoomListing = require('../models/RoomListing');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const { location, maxRent, stayType } = req.query;
    const query = {};
    if (location) query.location = { $regex: location.trim(), $options: 'i' };
    if (maxRent) query.rent = { $lte: Number(maxRent) };
    if (stayType) query.stay_type = stayType;

    const rooms = await RoomListing.find(query).populate('owner', 'name role').sort({ createdAt: -1 });
    res.json({ rooms });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load room listings' });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { title, location, rent, stay_type, gender_preference, contact_info, description, amenities } = req.body;
    if (!title || !location || rent === undefined) {
      return res.status(400).json({ message: 'Title, location, and rent are required' });
    }
    const room = await RoomListing.create({
      owner: req.user._id,
      title: title.trim(),
      location: location.trim(),
      rent: Number(rent),
      stay_type: stay_type || 'flat',
      gender_preference: gender_preference || 'any',
      contact_info: (contact_info || '').trim(),
      description: (description || '').trim(),
      amenities: Array.isArray(amenities)
        ? amenities
        : typeof amenities === 'string'
        ? amenities.split(',').map((a) => a.trim()).filter(Boolean)
        : [],
    });
    res.status(201).json({ room: await room.populate('owner', 'name role') });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to create listing' });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const room = await RoomListing.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Listing not found' });
    if (room.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this listing' });
    }
    await room.deleteOne();
    res.json({ message: 'Listing deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete listing' });
  }
});

module.exports = router;

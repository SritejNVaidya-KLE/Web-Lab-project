const express = require('express');
const ConnectionRequest = require('../models/ConnectionRequest');
const Profile = require('../models/Profile');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    })
      .populate('sender', 'name email role')
      .populate('receiver', 'name email role')
      .sort({ requested_at: -1 });

    const userIds = new Set();
    requests.forEach((r) => {
      if (r.sender) userIds.add(r.sender._id.toString());
      if (r.receiver) userIds.add(r.receiver._id.toString());
    });

    const profiles = await Profile.find({ user: { $in: Array.from(userIds) } });
    const profileByUser = new Map(profiles.map((p) => [p.user.toString(), p]));

    const enriched = requests.map((r) => {
      const isSender = r.sender._id.toString() === req.user._id.toString();
      const other = isSender ? r.receiver : r.sender;
      return {
        id: r._id,
        status: r.status,
        direction: isSender ? 'sent' : 'received',
        requested_at: r.requested_at,
        otherUser: {
          id: other._id,
          name: other.name,
          role: other.role,
          profile: profileByUser.get(other._id.toString()) || null,
        },
      };
    });

    res.json({ connections: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load connections' });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { receiverId } = req.body;
    if (!receiverId) return res.status(400).json({ message: 'receiverId is required' });
    if (receiverId === req.user._id.toString()) return res.status(400).json({ message: 'Cannot connect with yourself' });

    const existing = await ConnectionRequest.findOne({
      $or: [
        { sender: req.user._id, receiver: receiverId },
        { sender: receiverId, receiver: req.user._id },
      ],
    });
    if (existing) {
      return res.status(409).json({ message: `Connection request already ${existing.status}`, connection: existing });
    }

    const created = await ConnectionRequest.create({ sender: req.user._id, receiver: receiverId, status: 'pending' });
    res.status(201).json({ connection: created });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to send request' });
  }
});

router.patch('/:id', protect, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be accepted or rejected' });
    }
    const request = await ConnectionRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Connection request not found' });
    if (request.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the recipient can respond to this request' });
    }
    request.status = status;
    await request.save();
    res.json({ connection: request });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update request' });
  }
});

module.exports = router;

const express = require('express');
const Message = require('../models/Message');
const ConnectionRequest = require('../models/ConnectionRequest');
const { protect } = require('../middleware/auth');

const router = express.Router();

async function ensureConnected(userA, userB) {
  return ConnectionRequest.findOne({
    status: 'accepted',
    $or: [{ sender: userA, receiver: userB }, { sender: userB, receiver: userA }],
  });
}

router.get('/:userId', protect, async (req, res) => {
  try {
    if (!(await ensureConnected(req.user._id, req.params.userId))) {
      return res.status(403).json({ message: 'You can only chat with accepted connections' });
    }
    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: req.params.userId },
        { sender: req.params.userId, receiver: req.user._id },
      ],
    }).sort({ createdAt: 1 });
    res.json({ messages });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load messages' });
  }
});

router.post('/:userId', protect, async (req, res) => {
  try {
    if (!(await ensureConnected(req.user._id, req.params.userId))) {
      return res.status(403).json({ message: 'You can only chat with accepted connections' });
    }
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ message: 'Message text is required' });
    const message = await Message.create({ sender: req.user._id, receiver: req.params.userId, text: text.trim() });
    res.status(201).json({ message });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to send message' });
  }
});

module.exports = router;

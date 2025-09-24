import { Router } from 'express';
import { auth } from '../middleware/auth';
import { Chat } from '../models/Chat';

const router = Router();

// Get chat history for a room
router.get('/:roomId', auth, async (req, res) => {
  try {
    const messages = await Chat.find({ roomId: req.params.roomId })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(messages.reverse());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's chat rooms
router.get('/rooms/user', auth, async (req, res) => {
  try {
    const rooms = await Chat.aggregate([
      {
        $match: {
          $or: [
            { from: req.user._id },
            { to: req.user._id }
          ]
        }
      },
      {
        $group: {
          _id: '$roomId',
          lastMessage: { $last: '$message' },
          updatedAt: { $max: '$createdAt' },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$to', req.user._id] },
                    { $eq: ['$read', false] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      },
      { $sort: { updatedAt: -1 } }
    ]);
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark messages as read
router.patch('/read/:roomId', auth, async (req, res) => {
  try {
    await Chat.updateMany(
      {
        roomId: req.params.roomId,
        to: req.user._id,
        read: false
      },
      { read: true }
    );
    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

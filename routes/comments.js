const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router({ mergeParams: true });
const prisma = new PrismaClient();

/**
 * GET /api/cards/:cardId/comments
 * Returns all comments for a card, newest-first.
 */
router.get('/', async (req, res) => {
  const { cardId } = req.params;

  try {
    const comments = await prisma.comment.findMany({
      where: { cardId },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, name: true },
        },
      },
    });

    res.json(comments);
  } catch (err) {
    console.error('GET /comments error:', err);
    res.status(500).json({ error: 'Failed to retrieve comments.' });
  }
});

/**
 * POST /api/cards/:cardId/comments
 * Body: { text: string, userId: string }
 * Creates a new comment and returns it with user info.
 */
router.post('/', async (req, res) => {
  const { cardId } = req.params;
  const { text, userId } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Comment text is required.' });
  }
  if (!userId) {
    return res.status(400).json({ error: 'userId is required.' });
  }

  try {
    const comment = await prisma.comment.create({
      data: {
        text: text.trim(),
        cardId,
        userId,
      },
      include: {
        user: {
          select: { id: true, name: true },
        },
      },
    });

    res.status(201).json(comment);
  } catch (err) {
    console.error('POST /comments error:', err);
    res.status(500).json({ error: 'Failed to create comment.' });
  }
});

module.exports = router;

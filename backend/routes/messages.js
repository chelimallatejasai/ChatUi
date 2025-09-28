const express = require('express');
const router = express.Router();
const db = require('../models/db');

router.get('/:groupId', async (req, res) => {
  const [rows] = await db.query(
    `SELECT m.content, m.timestamp, 
            IF(u.is_anonymous, 'Anonymous', u.username) AS sender
     FROM messages m
     JOIN users u ON m.user_id = u.id
     WHERE m.group_id = ? ORDER BY m.timestamp ASC`,
    [req.params.groupId]
  );
  res.json(rows);
});

router.post('/', async (req, res) => {
  const { group_id, user_id, content } = req.body;
  await db.query(
    `INSERT INTO messages (group_id, user_id, content) VALUES (?, ?, ?)`,
    [group_id, user_id, content]
  );
  res.sendStatus(201);
});

module.exports = router;

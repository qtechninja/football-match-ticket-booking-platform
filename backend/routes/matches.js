const express = require('express');
const Match = require('../models/Match');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const matches = Match.getAll(req.app.locals.db);
    res.json({ data: matches });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const match = Match.getById(req.app.locals.db, req.params.id);
    if (!match) return res.status(404).json({ error: 'Match not found' });
    res.json({ data: match });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

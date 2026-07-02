const express = require('express');
const Seat = require('../models/Seat');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const { match_id } = req.query;
    if (!match_id) return res.status(400).json({ error: 'match_id is required' });

    const seats = Seat.getByMatch(req.app.locals.db, match_id);
    res.json({ data: seats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

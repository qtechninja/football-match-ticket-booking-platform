const express = require('express');
const Booking = require('../models/Booking');

const router = express.Router();

router.get('/bookings', (req, res) => {
  try {
    const result = Booking.getAll(req.app.locals.db);
    res.json({ data: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

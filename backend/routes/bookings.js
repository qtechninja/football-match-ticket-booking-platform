const express = require('express');
const Booking = require('../models/Booking');

const router = express.Router();

router.post('/', (req, res) => {
  try {
    const { match_id, attendee_name, attendee_email, seat_ids } = req.body;

    if (!match_id) return res.status(400).json({ error: 'match_id is required' });
    if (!attendee_name || attendee_name.trim().length < 2) return res.status(400).json({ error: 'attendee_name must be at least 2 characters' });
    if (!attendee_email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(attendee_email)) return res.status(400).json({ error: 'A valid attendee_email is required' });
    if (!Array.isArray(seat_ids) || seat_ids.length === 0) return res.status(400).json({ error: 'seat_ids must be a non-empty array' });

    const db = req.app.locals.db;
    const seats = db.prepare(`SELECT id, price, status FROM seats WHERE id IN (${seat_ids.map(() => '?').join(',')}) AND match_id = ?`).all(...seat_ids, match_id);

    if (seats.length !== seat_ids.length) return res.status(400).json({ error: 'One or more seat IDs are invalid for this match' });

    const unavailable = seats.filter(s => s.status !== 'available');
    if (unavailable.length > 0) return res.status(409).json({ error: 'One or more selected seats are no longer available' });

    const totalPrice = seats.reduce((sum, s) => sum + s.price, 0);

    const booking = Booking.create(db, {
      matchId: match_id,
      attendeeName: attendee_name.trim(),
      attendeeEmail: attendee_email.trim().toLowerCase(),
      seatIds: seat_ids,
      totalPrice,
    });

    res.status(201).json({ data: booking });
  } catch (err) {
    if (err.message.includes('no longer available')) {
      return res.status(409).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
});

router.get('/:ref', (req, res) => {
  try {
    const booking = Booking.getByRef(req.app.locals.db, req.params.ref);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json({ data: booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

function generateRef() {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TKT-${ts}${rand}`;
}

function create(db, { matchId, attendeeName, attendeeEmail, seatIds, totalPrice }) {
  const ref = generateRef();

  const run = db.transaction(() => {
    const lockSeat = db.prepare(`UPDATE seats SET status = 'booked' WHERE id = ? AND status = 'available'`);
    for (const seatId of seatIds) {
      const result = lockSeat.run(seatId);
      if (result.changes === 0) throw new Error(`Seat ${seatId} is no longer available`);
    }

    const { lastInsertRowid: bookingId } = db.prepare(`
      INSERT INTO bookings (booking_ref, match_id, attendee_name, attendee_email, total_price, payment_status)
      VALUES (?, ?, ?, ?, ?, 'paid')
    `).run(ref, matchId, attendeeName, attendeeEmail, totalPrice);

    const insertBs = db.prepare('INSERT INTO booking_seats (booking_id, seat_id) VALUES (?, ?)');
    for (const seatId of seatIds) {
      insertBs.run(bookingId, seatId);
    }

    return bookingId;
  });

  const bookingId = run();
  return getByRef(db, ref);
}

function getByRef(db, ref) {
  const booking = db.prepare(`
    SELECT b.*, m.home_team, m.away_team, m.stadium, m.match_date
    FROM bookings b
    JOIN matches m ON b.match_id = m.id
    WHERE b.booking_ref = ?
  `).get(ref);

  if (!booking) return null;

  const seats = db.prepare(`
    SELECT s.zone, s.row, s.number, s.price
    FROM booking_seats bs
    JOIN seats s ON bs.seat_id = s.id
    WHERE bs.booking_id = ?
    ORDER BY s.zone, s.row, s.number
  `).all(booking.id);

  return { ...booking, seats };
}

function getAll(db) {
  const bookings = db.prepare(`
    SELECT b.*,
           m.home_team, m.away_team, m.stadium, m.match_date,
           COUNT(bs.id) as seat_count
    FROM bookings b
    JOIN matches m ON b.match_id = m.id
    LEFT JOIN booking_seats bs ON b.id = bs.booking_id
    GROUP BY b.id
    ORDER BY b.created_at DESC
  `).all();

  const stats = db.prepare(`
    SELECT
      COUNT(DISTINCT b.id) as total_bookings,
      COALESCE(SUM(b.total_price), 0) as total_revenue,
      COUNT(bs.id) as total_seats
    FROM bookings b
    LEFT JOIN booking_seats bs ON b.id = bs.booking_id
  `).get();

  const zoneRevenue = db.prepare(`
    SELECT s.zone, COALESCE(SUM(s.price), 0) as revenue, COUNT(s.id) as seats
    FROM booking_seats bs
    JOIN seats s ON bs.seat_id = s.id
    GROUP BY s.zone
  `).all();

  return { bookings, stats, zoneRevenue };
}

module.exports = { create, getByRef, getAll };

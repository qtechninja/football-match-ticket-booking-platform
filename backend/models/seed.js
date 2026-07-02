const VIP_ROWS = ['A', 'B', 'C'];
const STD_ROWS = ['D', 'E', 'F', 'G'];
const ECO_ROWS = ['H', 'I', 'J', 'K', 'L'];
const VIP_COUNT = 12;
const STD_COUNT = 18;
const ECO_COUNT = 24;

const MATCHES = [
  { home_team: 'Manchester City', away_team: 'Arsenal', stadium: 'Etihad Stadium', match_date: '2026-08-15T15:00:00', price_vip: 250, price_standard: 120, price_economy: 55 },
  { home_team: 'Chelsea', away_team: 'Liverpool', stadium: 'Stamford Bridge', match_date: '2026-08-22T17:30:00', price_vip: 220, price_standard: 110, price_economy: 50 },
  { home_team: 'Manchester United', away_team: 'Tottenham Hotspur', stadium: 'Old Trafford', match_date: '2026-08-29T12:30:00', price_vip: 230, price_standard: 115, price_economy: 52 },
  { home_team: 'Real Madrid', away_team: 'FC Barcelona', stadium: 'Santiago Bernabéu', match_date: '2026-09-05T20:00:00', price_vip: 380, price_standard: 180, price_economy: 90 },
  { home_team: 'Bayern Munich', away_team: 'Borussia Dortmund', stadium: 'Allianz Arena', match_date: '2026-09-12T18:30:00', price_vip: 300, price_standard: 150, price_economy: 70 },
  { home_team: 'Paris Saint-Germain', away_team: 'Olympique Lyonnais', stadium: 'Parc des Princes', match_date: '2026-09-19T21:00:00', price_vip: 270, price_standard: 130, price_economy: 60 },
  { home_team: 'Juventus', away_team: 'AC Milan', stadium: 'Allianz Stadium', match_date: '2026-09-26T20:45:00', price_vip: 240, price_standard: 120, price_economy: 55 },
  { home_team: 'Ajax', away_team: 'PSV Eindhoven', stadium: 'Johan Cruyff Arena', match_date: '2026-10-03T18:00:00', price_vip: 180, price_standard: 90, price_economy: 40 },
];

const SEED_BOOKINGS = [
  { match_idx: 0, name: 'James Wilson', email: 'james.wilson@email.com', seats: [{ zone: 'VIP', row: 'A', num: 5 }, { zone: 'VIP', row: 'A', num: 6 }], ref: 'TKT-SEED0001' },
  { match_idx: 0, name: 'Sarah Thompson', email: 'sarah.t@email.com', seats: [{ zone: 'Standard', row: 'D', num: 10 }, { zone: 'Standard', row: 'D', num: 11 }, { zone: 'Standard', row: 'D', num: 12 }], ref: 'TKT-SEED0002' },
  { match_idx: 1, name: 'Michael Chen', email: 'mchen@gmail.com', seats: [{ zone: 'VIP', row: 'B', num: 3 }], ref: 'TKT-SEED0003' },
  { match_idx: 1, name: 'Emma Davis', email: 'emma.davis@outlook.com', seats: [{ zone: 'Economy', row: 'H', num: 15 }, { zone: 'Economy', row: 'H', num: 16 }], ref: 'TKT-SEED0004' },
  { match_idx: 3, name: 'Carlos Rodriguez', email: 'carlos.r@email.es', seats: [{ zone: 'VIP', row: 'A', num: 1 }, { zone: 'VIP', row: 'A', num: 2 }, { zone: 'VIP', row: 'B', num: 1 }], ref: 'TKT-SEED0005' },
  { match_idx: 3, name: 'Isabela Ferreira', email: 'isabela@email.com', seats: [{ zone: 'Standard', row: 'E', num: 8 }, { zone: 'Standard', row: 'E', num: 9 }], ref: 'TKT-SEED0006' },
  { match_idx: 4, name: 'Hans Müller', email: 'hans.mueller@web.de', seats: [{ zone: 'Economy', row: 'I', num: 5 }, { zone: 'Economy', row: 'I', num: 6 }, { zone: 'Economy', row: 'I', num: 7 }], ref: 'TKT-SEED0007' },
  { match_idx: 6, name: 'Marco Rossi', email: 'marco.rossi@gmail.it', seats: [{ zone: 'VIP', row: 'C', num: 7 }, { zone: 'VIP', row: 'C', num: 8 }], ref: 'TKT-SEED0008' },
];

function shouldSeed(db) {
  const row = db.prepare('SELECT COUNT(*) as cnt FROM matches').get();
  return row.cnt === 0;
}

function runSeed(db) {
  if (!shouldSeed(db)) return;

  const insertMatch = db.prepare(`
    INSERT INTO matches (home_team, away_team, stadium, match_date, price_vip, price_standard, price_economy)
    VALUES (@home_team, @away_team, @stadium, @match_date, @price_vip, @price_standard, @price_economy)
  `);

  const insertSeat = db.prepare(`
    INSERT OR IGNORE INTO seats (match_id, zone, row, number, status, price)
    VALUES (?, ?, ?, ?, 'available', ?)
  `);

  const updateSeatStatus = db.prepare(`UPDATE seats SET status = 'booked' WHERE match_id = ? AND zone = ? AND row = ? AND number = ?`);

  const insertBooking = db.prepare(`
    INSERT INTO bookings (booking_ref, match_id, attendee_name, attendee_email, total_price, payment_status)
    VALUES (?, ?, ?, ?, ?, 'paid')
  `);

  const insertBookingSeat = db.prepare(`INSERT INTO booking_seats (booking_id, seat_id) VALUES (?, ?)`);

  const getSeatId = db.prepare(`SELECT id FROM seats WHERE match_id = ? AND zone = ? AND row = ? AND number = ?`);

  const seed = db.transaction(() => {
    const matchIds = [];
    for (const m of MATCHES) {
      const { lastInsertRowid } = insertMatch.run(m);
      matchIds.push(lastInsertRowid);

      for (const row of VIP_ROWS) {
        for (let n = 1; n <= VIP_COUNT; n++) {
          insertSeat.run(lastInsertRowid, 'VIP', row, n, m.price_vip);
        }
      }
      for (const row of STD_ROWS) {
        for (let n = 1; n <= STD_COUNT; n++) {
          insertSeat.run(lastInsertRowid, 'Standard', row, n, m.price_standard);
        }
      }
      for (const row of ECO_ROWS) {
        for (let n = 1; n <= ECO_COUNT; n++) {
          insertSeat.run(lastInsertRowid, 'Economy', row, n, m.price_economy);
        }
      }
    }

    for (const b of SEED_BOOKINGS) {
      const matchId = matchIds[b.match_idx];
      const match = MATCHES[b.match_idx];
      let total = 0;

      for (const s of b.seats) {
        const price = s.zone === 'VIP' ? match.price_vip : s.zone === 'Standard' ? match.price_standard : match.price_economy;
        total += price;
      }

      const { lastInsertRowid: bookingId } = insertBooking.run(b.ref, matchId, b.name, b.email, total);

      for (const s of b.seats) {
        updateSeatStatus.run(matchId, s.zone, s.row, s.num);
        const seat = getSeatId.get(matchId, s.zone, s.row, s.num);
        if (seat) insertBookingSeat.run(bookingId, seat.id);
      }
    }
  });

  seed();
  console.log('Database seeded successfully');
}

module.exports = { runSeed };

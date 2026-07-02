function getByMatch(db, matchId) {
  return db.prepare('SELECT * FROM seats WHERE match_id = ? ORDER BY zone, row, number').all(matchId);
}

function getByIds(db, ids) {
  const placeholders = ids.map(() => '?').join(',');
  return db.prepare(`SELECT * FROM seats WHERE id IN (${placeholders})`).all(...ids);
}

module.exports = { getByMatch, getByIds };

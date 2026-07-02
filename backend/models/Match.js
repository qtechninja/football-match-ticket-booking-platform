function getAll(db) {
  return db.prepare('SELECT * FROM matches ORDER BY match_date ASC').all();
}

function getById(db, id) {
  return db.prepare('SELECT * FROM matches WHERE id = ?').get(id);
}

module.exports = { getAll, getById };

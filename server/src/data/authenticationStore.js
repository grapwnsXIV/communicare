const pool = require('../config/database');

// Attempts to find if a given user exists from a username. If not then null
async function findByUsername(username) {
  const rows = await pool.query(
    'SELECT id, username, password_hash FROM clinicians WHERE username = ? LIMIT 1',
    [username]
  );
  return rows[0] || null;
}

// Creates a new clinician in the database with a supplied username and hashed password
async function create(username, passwordHash) {
  const result = await pool.query(
    'INSERT INTO clinicians (username, password_hash) VALUES (?, ?)',
    [username, passwordHash]
  );
  return Number(result.insertId);
}

module.exports = { 
  findByUsername, 
  create
};
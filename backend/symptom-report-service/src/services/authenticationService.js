const bcrypt = require('bcryptjs');

const store = require('../data/authenticationStore');

// Attempt login
async function login(body) {
  // Check for valid body format
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
      const error = new Error('A username/password is required');
      error.status = 400;
      throw error;
  }

  const { username, password } = body;

  // Check for valid username and password
  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
    const error = new Error('A username/password is required');
    error.status = 400;
    throw error;
  }

  const user = await store.findByUsername(username);
  if (!user) {
    return false;
  }

  return bcrypt.compare(String(password), user.password_hash)
}

// Creates the clinician only if the username is not taken.
async function createClinician(body) {
  // Check for valid body format
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
      const error = new Error('A username/password pair is required to create a new clinician');
      error.status = 400;
      throw error;
  }

  const { username, password } = body;

  // Check for valid username and password
  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
    const error = new Error('A username/password pair is required to create a new clinician');
    error.status = 400;
    throw error;
  }

  // If username already exists, fail
  if (await store.findByUsername(username)) {
    return false;
  }

  const passwordHash = await generateHash(String(password));
  return store.create(username, passwordHash);
}

function generateHash(password) {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

module.exports = {
    login,
    createClinician
};
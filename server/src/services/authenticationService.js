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


  if (String(generateHash(password)) === String(user.password_hash)) {
      return true;
  } else {
      return false;
  }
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

  const passwordHash = generateHash(password);
  return store.create(username, passwordHash);
}

/**
 * TODO, TEMP HASH FUNCTION TO BE REPLACED, NOT SECURE
 * 
 * Hash function taken from: 
 * https://stackoverflow.com/questions/7616461/generate-a-hash-from-string-in-javascript
 * @param {String} string 
 * @returns 
 */
function generateHash(string) {
  let hash = 0;
  for (const char of string) {
      hash = (hash << 5) - hash + char.charCodeAt(0);
      hash |= 0; // Constrain to 32bit integer
  }
  return hash;
};

module.exports = {
    login,
    createClinician
};
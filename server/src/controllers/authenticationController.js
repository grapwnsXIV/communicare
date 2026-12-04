const service = require('../services/authenticationService');

// Attempt login
async function login(req, res) {
  try {
    const result = await service.login(req.body);
    if (!result) {
      return res.status(401).json({ error: 'Incorrect username or password' });
    } else {
      return res.json({ message: 'Login successful' });
    }
    
  } catch (error) {
    if (error.status === 400) { 
      return res.status(400).json({ error: error.message });
    }

    console.error('Login error:', error);
    return res.status(500).json({ error: 'Unable to log in' });
  }
}

// Create a new authorized clinician
async function createClinician(req, res) {
  try {
      const clinician = await service.createClinician(req.body);
      if (clinician) {
        return res.status(201).json({message: 'Clinician created'});
      } else {
        return res.status(400).json({error: "Clinician already exists"})
      }
      
    } catch (error) {
      if (error.status === 400) {
          return res.status(400).json({
              error: error.message
          });
      }

      console.error('Error creating clinician:', error);
      return res.status(500).json({
          error: 'Unable to create new clinician'
      });
  }
}

module.exports = { 
  login,
  createClinician
};
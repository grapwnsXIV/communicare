const express = require("express");
const router = express.Router();

const symptomController = require("../controllers/symptomController");

// Submit new symptom report.
router.post("/", symptomController.createReport);

// Retrieve reports for professional readout.
// Local demo only until clinician authorization is implemented.
router.get("/readout", symptomController.getProfessionalReadout);

// Retrieve all symptom reports.
router.get("/", symptomController.getReports);


module.exports = router;
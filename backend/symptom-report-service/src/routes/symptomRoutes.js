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


 // Retrieve one symptom report by ID.
router.get("/:id", symptomController.getReport);

// Update an existing report's status.
router.patch("/:id", symptomController.updateReport);

// Delete a symptom report.
router.delete("/:id", symptomController.deleteReport);



module.exports = router;
const symptomService = require("../services/symptomService");

// Handle new symptom report
async function createReport(req, res) {
    try {
        const report = await symptomService.createReport(req.body);

        res.status(201).json({
            message: 'Symptom report created',
            report
        });
    } catch (error) {
        if (error.status === 400) {
            return res.status(400).json({
                error: error.message
            });
        }
        console.error('Error creating report:', error);

        return res.status(500).json({
            error: 'Unable to create symptom report'
        });
    }
}

// Retrieve stored demo reports
async function getReports(req, res) {
    try {
        const reports = await symptomService.getReports();
        res.json(reports);
    } catch (error) {
        console.error('Error retrieveing reports:', error);
        return res.status(500).json({
            error: 'Unable to retrieve symptom reports'
        });
    }
}

// Retrieve reports for progessional review.
// Dev/demo endopoint; clinician authorization is not implemented.
async function getProfessionalReadout(req, res) {
    try {
        const result = await symptomService.getProfessionalReports(req.query);

        return res.status(200).json(result);
    } catch (error) {
        if (error.status === 400) {
            return res.status(400).json({
                error: error.message
            });
        }

        console.error('Error retrieving professional readout:', error);

        return res.status(500).json({
            error: 'Unable to retrieve professional readout'
        });
    }
}

async function getInternalReport(req, res) {
    try {
        const expectedKey = process.env.INTERNAL_SERVICE_KEY;

        if (
            !expectedKey ||
            req.get('X-Service-Key') !== expectedKey
        ) {
            return res.status(401).json({
                error: 'Forbidden'
            });
        }

        const report = await symptomService.getReportById(req.params.id);

        if (!report) {
            return res.status(404).json({
                error: 'Report not found'
            });
        }

        return res.status(200).json( {report} );
    } catch (error) {
        if (error.status === 400) {
            return res.status(400).json({
                error: error.message
            });
        }

        console.error('Internal report retrieval failed:', error);

        return res.status(500).json({
            error: 'Unable to retrieve report'
        });
    }
}


async function updateReport(req, res) {
    try {
        const { status } = req.body ?? {};

        const report = await symptomService.updateReportStatus(
            req.params.id,
            status
        );

        if (!report) {
            return res.status(404).json({
                error: 'Report not found'
            });
        }

        return res.status(200).json({
            message: 'Symptom report updated',
            report
        });
    } catch (error) {
        if (error.status === 400) {
            return res.status(400).json({
                error: error.message
            });
        }

        console.error('Error updating report:', error);

        return res.status(500).json({
            error: 'Unable to update symptom report'
        });
    }
}



async function deleteReport(req, res) {
    try {
        const deleted = await symptomService.deleteReport(
            req.params.id
        );

        if (!deleted) {
            return res.status(404).json({
                error: 'Report not found'
            });
        }

        return res.status(200).json({
            message: 'Symptom report deleted'
        });
    } catch (error) {
        if (error.status === 400) {
            return res.status(400).json({
                error: error.message
            });
        }

        console.error('Error deleting report:', error);

        return res.status(500).json({
            error: 'Unable to delete symptom report'
        });
    }
}


async function getReport(req, res) {
    try {
        const report = await symptomService.getReportById(
            req.params.id
        );

        if (!report) {
            return res.status(404).json({
                error: 'Report not found'
            });
        }

        return res.status(200).json({ report });
    } catch (error) {
        if (error.status === 400) {
            return res.status(400).json({
                error: error.message
            });
        }

        console.error('Error retrieving report:', error);

        return res.status(500).json({
            error: 'Unable to retrieve symptom report'
        });
    }
}


module.exports = {
    createReport,
    getReports,
    getProfessionalReadout,
    getInternalReport,
    getReport,
    updateReport,
    deleteReport
};

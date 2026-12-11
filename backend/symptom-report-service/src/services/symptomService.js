const symptomStore = require("../data/symptomStore");
const validSeverities = ["mild", "moderate", "severe"];


async function createReport(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        const error = new Error('A symptom report is required');
        error.status = 400;
        throw error;
    }

    const { bodyPart, symptomType, severity } = data;

    if (
        typeof bodyPart !== 'string' ||
        typeof symptomType !== 'string' ||
        typeof severity !== 'string' ||
        !bodyPart.trim() || !symptomType.trim()
    ) {
        const error = new Error('Valid symptom details are required');
        error.status = 400;
        throw error;
    }

    const normalizedSeverity = severity.toLowerCase();

    if (!validSeverities.includes(normalizedSeverity)) {
        const error = new Error('Invalid severity level');
        error.status = 400;
        throw error;
    }

    return await symptomStore.save({
        bodyPart: bodyPart.trim(),
        symptomType: symptomType.trim(),
        severity: normalizedSeverity
    });
}

async function getReports() {
    return await symptomStore.getAll();
}

async function getReportById(id) {
    const reportId = Number(id);
    if (!Number.isSafeInteger(reportId) || reportId < 1) {
        const error = new Error('Invalid report ID');
        error.status = 400;
        throw error;
    }
    return await symptomStore.getById(reportId);
}

const validStatuses = ['pending', 'reviewed', 'resolved'];

async function getProfessionalReports(query = {}) {
    const { status, severity, bodyPart } = query;

    const filters = {};

    if (status !== undefined) {
        if (typeof status !== 'string' || !validStatuses.includes(status)) {
            const error = new Error('Invalid report status');
            error.status = 400;
            throw error;
        }
        filters.status = status;
    }

    if (severity !== undefined) {
        if (typeof severity !== 'string' || !validSeverities.includes(severity)) {
            const error = new Error('Invalid severity level');
            error.status = 400;
            throw error;
        }
        filters.severity = severity;
    }

    if (bodyPart !== undefined) {
        if (typeof bodyPart !== 'string' || !bodyPart.trim()) {
            const error = new Error('Invalid body part');
            error.status = 400;
            throw error;
        }
        filters.bodyPart = bodyPart.trim();
    }

    try {
        return await symptomStore.getPaginatedReports(filters, {
            page: query.page ?? 1,
            limit: query.limit ?? 5
        });
    } catch (error) {
        if (error instanceof RangeError) {
            error.status = 400;
        }
        throw error;
    }
}

async function updateReportStatus(id, status) {
    const reportId = Number(id);

    if (!Number.isSafeInteger(reportId) || reportId < 1) {
        const error = new Error('Invalid report ID');
        error.status = 400;
        throw error;
    }

    if (typeof status !== 'string' || !validStatuses.includes(status)) {
        const error = new Error('Invalid report status');
        error.status = 400;
        throw error;
    }
    return await symptomStore.updateStatus(reportId, status);
}

async function deleteReport(id) {
    const reportId = Number(id);

    if (!Number.isSafeInteger(reportId) || reportId < 1) {
        const error = new Error('Invalid report ID');
        error.status = 400;
        throw error;
    }

    return await symptomStore.deleteById(reportId);
}

module.exports = {
    createReport,
    getReports,
    getProfessionalReports,
    getReportById,
    updateReportStatus,
    deleteReport
};
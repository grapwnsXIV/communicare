-- Migration 002: link symptom reports to clinicians.
-- Apply once to an existing Communicare database.

USE communicare;

ALTER TABLE symptom_reports
    ADD COLUMN clinician_id INT NULL AFTER status,
    ADD INDEX idx_symptom_reports_clinician_id (clinician_id),
    ADD CONSTRAINT fk_symptom_reports_clinician
        FOREIGN KEY (clinician_id)
        REFERENCES clinicians(id)
        ON UPDATE CASCADE
        ON DELETE SET NULL;
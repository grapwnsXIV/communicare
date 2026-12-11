-- Communicare database schema
-- Creates database, authentication table, and symptom reports table
-- A clinician may be assigned multiple reports.

CREATE DATABASE IF NOT EXISTS communicare;

USE communicare;

CREATE TABLE IF NOT EXISTS clinicians (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(64)  NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS symptom_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    body_part VARCHAR(50) NOT NULL,
    symptom_type VARCHAR(50) NOT NULL,
    severity ENUM('mild', 'moderate', 'severe') NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status ENUM('pending', 'reviewed', 'resolved')
        NOT NULL DEFAULT 'pending',
    clinician_id  INT NULL,

    INDEX idx_symptom_reports_clinician_id (clinician_id),

    CONSTRAINT fk_symptom_reports_clinician
        FOREIGN KEY (clinician_id)
        REFERENCES clinicians(id)
        ON UPDATE CASCADE
        ON DELETE SET NULL
) ENGINE=InnoDB;
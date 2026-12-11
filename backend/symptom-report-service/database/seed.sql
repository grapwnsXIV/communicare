-- Communicare development seed data
-- Fictional reports for testing only.

USE communicare;

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'head', 'headache', 'moderate', 'pending'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'head'
      AND symptom_type = 'headache'
      AND severity = 'moderate'
      AND status = 'pending'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'stomach', 'cramping', 'severe', 'reviewed'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'stomach'
      AND symptom_type = 'cramping'
      AND severity = 'severe'
      AND status = 'reviewed'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'arm', 'numbness', 'mild', 'pending'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'arm'
      AND symptom_type = 'numbness'
      AND severity = 'mild'
      AND status = 'pending'
);


-- Additional fictional reports for Phase III demonstration.
-- These reports are for development and testing only.

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'head', 'dizziness', 'mild', 'reviewed'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'head'
      AND symptom_type = 'dizziness'
      AND severity = 'mild'
      AND status = 'reviewed'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'head', 'pressure', 'severe', 'resolved'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'head'
      AND symptom_type = 'pressure'
      AND severity = 'severe'
      AND status = 'resolved'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'neck', 'stiffness', 'moderate', 'pending'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'neck'
      AND symptom_type = 'stiffness'
      AND severity = 'moderate'
      AND status = 'pending'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'shoulder', 'aching', 'mild', 'reviewed'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'shoulder'
      AND symptom_type = 'aching'
      AND severity = 'mild'
      AND status = 'reviewed'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'arm', 'tingling', 'moderate', 'resolved'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'arm'
      AND symptom_type = 'tingling'
      AND severity = 'moderate'
      AND status = 'resolved'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'hand', 'swelling', 'severe', 'pending'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'hand'
      AND symptom_type = 'swelling'
      AND severity = 'severe'
      AND status = 'pending'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'chest', 'tightness', 'severe', 'reviewed'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'chest'
      AND symptom_type = 'tightness'
      AND severity = 'severe'
      AND status = 'reviewed'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'back', 'aching', 'moderate', 'pending'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'back'
      AND symptom_type = 'aching'
      AND severity = 'moderate'
      AND status = 'pending'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'lower back', 'sharp pain', 'severe', 'resolved'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'lower back'
      AND symptom_type = 'sharp pain'
      AND severity = 'severe'
      AND status = 'resolved'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'stomach', 'bloating', 'mild', 'pending'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'stomach'
      AND symptom_type = 'bloating'
      AND severity = 'mild'
      AND status = 'pending'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'abdomen', 'aching', 'moderate', 'reviewed'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'abdomen'
      AND symptom_type = 'aching'
      AND severity = 'moderate'
      AND status = 'reviewed'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'hip', 'stiffness', 'mild', 'resolved'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'hip'
      AND symptom_type = 'stiffness'
      AND severity = 'mild'
      AND status = 'resolved'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'leg', 'cramping', 'moderate', 'pending'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'leg'
      AND symptom_type = 'cramping'
      AND severity = 'moderate'
      AND status = 'pending'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'knee', 'swelling', 'severe', 'reviewed'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'knee'
      AND symptom_type = 'swelling'
      AND severity = 'severe'
      AND status = 'reviewed'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'ankle', 'aching', 'mild', 'pending'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'ankle'
      AND symptom_type = 'aching'
      AND severity = 'mild'
      AND status = 'pending'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'foot', 'numbness', 'moderate', 'resolved'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'foot'
      AND symptom_type = 'numbness'
      AND severity = 'moderate'
      AND status = 'resolved'
);

INSERT INTO symptom_reports
    (body_part, symptom_type, severity, status)
SELECT 'wrist', 'sharp pain', 'severe', 'pending'
WHERE NOT EXISTS (
    SELECT 1 FROM symptom_reports
    WHERE body_part = 'wrist'
      AND symptom_type = 'sharp pain'
      AND severity = 'severe'
      AND status = 'pending'
);


-- Add a demo clinician if it doesn't already exist.
-- Demo-only password: DemoOnly123!
INSERT INTO clinicians (username, password_hash)
SELECT
    'seed_clinician',
    '$2b$10$2w1JxNUQ.4jVvXN0.eK1jO9ibbi8aQUTk.6oxNwWQzjBdqslTD4cC'
WHERE NOT EXISTS (
    SELECT 1
    FROM clinicians
    WHERE username = 'seed_clinician'
);

-- Find that clinician and assign the seeded headache report.
SET @seed_clinician_id = (
    SELECT id
    FROM clinicians
    WHERE username = 'seed_clinician'
    LIMIT 1
);

UPDATE symptom_reports
SET clinician_id = @seed_clinician_id
WHERE body_part = 'head'
  AND symptom_type = 'headache'
  AND severity = 'moderate'
  AND status = 'pending'
ORDER BY id
LIMIT 1;
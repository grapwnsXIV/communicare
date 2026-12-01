import { useEffect, useState } from 'react';
import { getProfessionalReadout } from '../services/api';

function ProfessionalReadout() {
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadReports() {
      try {
        const savedReports = await getProfessionalReadout();

        if (active) {
          setReports(savedReports);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load reports'
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadReports();

    return () => {
      active = false;
    };
  }, []);

  if (isLoading) {
    return <p>Loading symptom reports...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  return (
    <section>
      <h1>Symptom Reports</h1>
      <p>Saved symptom reports for professional review.</p>

      {reports.length === 0 ? (
        <p>No symptom reports have been submitted.</p>
      ) : (
        reports.map((report) => (
          <article key={report.id}>
            <h2>Report #{report.id}</h2>
            <p>Where: {report.bodyPart}</p>
            <p>Symptom: {report.symptomType}</p>
            <p>Severity: {report.severity}</p>
            <p>Status: {report.status}</p>
            <p>
              Submitted: {new Date(report.createdAt).toLocaleString()}
            </p>
          </article>
        ))
      )}
    </section>
  );
}

export default ProfessionalReadout;
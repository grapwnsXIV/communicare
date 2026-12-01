
import { useEffect, useState } from 'react';
import { getProfessionalReadout } from '../services/api';

function ProfessionalReadout() {
  const [reports, setReports] = useState([]);
  const [status, setStatus] = useState('');
  const [severity, setSeverity] = useState('');
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadReports() {
      setIsLoading(true);
      setError('');

      try {
        const result = await getProfessionalReadout({
          status,
          severity,
          page,
          limit: 5
        });

        if (active) {
          setReports(result.reports);
          setPagination(result.pagination);
        }
      } catch (err) {
        if (active) {
          setReports([]);
          setPagination(null);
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
  }, [status, severity, page]);

  function handleStatusChange(event) {
    setStatus(event.target.value);
    setPage(1);
  }

  function handleSeverityChange(event) {
    setSeverity(event.target.value);
    setPage(1);
  }

  return (
    <section className="professional-readout">
      <h1>Symptom Reports</h1>
      <p>Saved symptom reports for professional review.</p>

      <div className="readout-filters">
        <label htmlFor="status-filter">Status</label>
        <select
          id="status-filter"
          value={status}
          onChange={handleStatusChange}
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
        </select>

        <label htmlFor="severity-filter">Severity</label>
        <select
          id="severity-filter"
          value={severity}
          onChange={handleSeverityChange}
        >
          <option value="">All severities</option>
          <option value="mild">Mild</option>
          <option value="moderate">Moderate</option>
          <option value="severe">Severe</option>
        </select>
      </div>

      {isLoading ? (
        <p role="status">Loading symptom reports...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : (
        <>
          <p>
            {pagination?.total ?? 0} matching reports
          </p>

          {reports.length === 0 ? (
            <p>No reports match the selected filters.</p>
          ) : (
            reports.map((report) => (
              <article key={report.id} className="readout-report">
                <h2>Report #{report.id}</h2>
                <p>Where: {report.bodyPart}</p>
                <p>Symptom: {report.symptomType}</p>
                <p>Severity: {report.severity}</p>
                <p>Status: {report.status}</p>
                <p>
                  Submitted:{' '}
                  {new Date(report.createdAt).toLocaleString()}
                </p>
              </article>
            ))
          )}

          {pagination && pagination.totalPages > 0 && (
            <div className="readout-pagination">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
              >
                Previous
              </button>

              <span>
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage(p => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default ProfessionalReadout;


import { useEffect, useState } from 'react';
import {
  getProfessionalReadout,
  generateAISummary,
  updateSymptomStatus,
  deleteSymptomReport
} from '../services/api';

function ProfessionalReadout() {
  const [reports, setReports] = useState([]);
  const [status, setStatus] = useState('');
  const [severity, setSeverity] = useState('');
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [aiSummaries, setAiSummaries] = useState({});
  const [aiLoading, setAiLoading] = useState({});
  const [aiErrors, setAiErrors] = useState({});


  const [selectedStatuses, setSelectedStatuses] = useState({});
  const [updatingReports, setUpdatingReports] = useState({});
  const [updateErrors, setUpdateErrors] = useState({});
  const [refreshKey, setRefreshKey] = useState(0);

  const [deletingReports, setDeletingReports] = useState({});
  const [deleteErrors, setDeleteErrors] = useState({});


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
  }, [status, severity, page, refreshKey]);

  function handleStatusChange(event) {
    setStatus(event.target.value);
    setPage(1);
  }

  function handleSeverityChange(event) {
    setSeverity(event.target.value);
    setPage(1);
  }

  async function handleGenerateSummary(report) {
    const reportId = report.id;

    setAiLoading(prev => ({
      ...prev,
      [reportId]:true
    }));

    setAiErrors(prev => ({
      ...prev,
      [reportId]: ''
    }));

    try {
      const summary = await generateAISummary(report);

      setAiSummaries(prev => ({
        ...prev,
        [reportId]: summary
      }));
    } catch (err) {
      setAiErrors(prev => ({
        ...prev,
        [reportId]: err instanceof Error ? err.message : 'Unable to generate AI summary'
      }));
    } finally {
      setAiLoading(prev => ({
        ...prev,
        [reportId]: false
      }));
    }
  }

  async function handleUpdateStatus(report) {
    const reportId = report.id;
    const newStatus = selectedStatuses[reportId] ?? report.status;

    if (newStatus === report.status) {
      return;
    }

    setUpdatingReports(prev => ({
      ...prev,
      [reportId]: true
    }));

    setUpdateErrors(prev => ({
      ...prev,
      [reportId]: ''
    }));

    try {
      await updateSymptomStatus(reportId, newStatus);
      setRefreshKey(prev => prev + 1);
    } catch (err) {
      setUpdateErrors(prev => ({
        ...prev,
        [reportId]:
          err instanceof Error ? err.message : 'Unable to update report status'
      }));
    } finally {
      setUpdatingReports(prev => ({
        ...prev,
        [reportId]: false
      }));
    }
  }


async function handleDeleteReport(report) {
  const confirmed = window.confirm(
    `Are you sure you want to delete Report #${report.id}? This cannot be undone.`
  );

  if (!confirmed) {
    return;
  }

  const reportId = report.id;

  setDeletingReports(prev => ({
    ...prev,
    [reportId]: true
  }));

  setDeleteErrors(prev => ({
    ...prev,
    [reportId]: ''
  }));

  try {
    await deleteSymptomReport(reportId);

    setReports(prev =>
      prev.filter(item => item.id !== reportId)
    );

    setAiSummaries(prev => {
      const next = { ...prev };
      delete next[reportId];
      return next;
    });

    if (page > 1 && reports.length === 1) {
      setPage(prev => prev - 1);
    } else {
      setRefreshKey(prev => prev + 1);
    }
  } catch (err) {
    setDeleteErrors(prev => ({
      ...prev,
      [reportId]:
        err instanceof Error
          ? err.message
          : 'Unable to delete report'
    }));
  } finally {
    setDeletingReports(prev => ({
      ...prev,
      [reportId]: false
    }));
  }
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
                <div className="readout-status-controls">
                  <label htmlFor={`report-status-${report.id}`}>
                    Change Status
                  </label>

                  <select
                    id={`report-status-${report.id}`}
                    value={selectedStatuses[report.id] ?? report.status}
                    onChange={(event) =>
                      setSelectedStatuses(prev => ({
                        ...prev,
                        [report.id]: event.target.value
                      }))
                    }
                    disabled={Boolean(updatingReports[report.id])}>
                      <option value="pending">Pending</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="resolved">Resolved</option>
                    </select>

                    <button
                      type="button"
                      disabled={
                        Boolean(updatingReports[report.id]) || (selectedStatuses[report.id] ?? report.status) === report.status
                      }
                      onClick={() => handleUpdateStatus(report)}>
                        {updatingReports[report.id] ? 'Updating...' : 'Update Status'}
                      </button>

                      {updateErrors[report.id] && (
                        <p role="alert">{updateErrors[report.id]}</p>
                      )}
                </div>

                <div className="readout-delete-controls">
                  <button
                    type="button"
                    disabled={Boolean(deletingReports[report.id])}
                    onClick={() => handleDeleteReport(report)}>
                      {deletingReports[report.id] ? 'Deleting...' : 'Delete Report'}
                    </button>
                    {deleteErrors[report.id] && (
                      <p role="alert">{deleteErrors[report.id]}</p>
                    )}
                </div>
                <p>
                  Submitted:{' '}
                  {new Date(report.createdAt).toLocaleString()}
                </p>

                <div className="readout-ai-summary">
                  <button
                    type="button"
                    disabled={Boolean(aiLoading[report.id])}
                    onClick={() => handleGenerateSummary(report)}
                    >
                      {aiLoading[report.id] ? 'Generating Summary...' : 'Generate AI Summary'}
                    </button>

                    {aiErrors[report.id] && (
                      <p role="alert">
                        {aiErrors[report.id]}
                      </p>
                    )}

                  
                  {aiSummaries[report.id] && (
                    <div className="ai-summary-result">
                      <h3>AI-Assisted Summary</h3>

                      <p>{aiSummaries[report.id].summary}</p>

                      <p>
                        <strong>Execution mode:</strong>{' '}
                        {aiSummaries[report.id].mode}
                      </p>

                      <details>
                        <summary>How this summary was produced</summary>

                        <p>Tools used:</p>
                        <ul>
                          {aiSummaries[report.id].toolsUsed.map((tool, index) => (
                            <li key={`${tool}-${index}`}>
                              {tool === 'get_symptom_report'
                                ? 'Retrieved the saved symptom report'
                                : tool === 'search_symptom_terms'
                                  ? 'Searched external symptom terminology'
                                  : tool}
                            </li>
                          ))}
                        </ul>

                        <p>
                          <strong>Terminology source:</strong>{' '}
                          {aiSummaries[report.id].referenceSource}
                        </p>

                        {aiSummaries[report.id].references.length > 0 ? (
                          <ul>
                            {aiSummaries[report.id].references.map(reference => (
                              <li key={reference.id}>
                                {reference.name} ({reference.id})
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p>No matching terminology references were returned.</p>
                        )}
                      </details>

                      <small>
                        AI-generated content for informational purposes.
                        Not a medical diagnosis.
                      </small>
                    </div>
                  )}

                </div>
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

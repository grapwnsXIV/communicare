const GATEWAY_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/$/, '');

const API_URL = `${GATEWAY_URL}/api`;

export async function submitSymptomReport(report) {
  const response = await fetch(`${API_URL}/symptoms`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(report)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Failed to submit report');
  }

  return data;
}

export async function getProfessionalReadout(filters = {}) {
  const params = new URLSearchParams();

  if (filters.status) {
    params.set('status', filters.status);
  }

  if (filters.severity) {
    params.set('severity', filters.severity);
  }

  params.set('page', String(filters.page ?? 1));
  params.set('limit', String(filters.limit ?? 5));

  const response = await fetch(
    `${API_URL}/symptoms/readout?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error('Unable to retrieve professional readout');
  }

  return await response.json();
}

export async function loginClinician(username, password) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ username, password })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Login failed');
  }

  return data;
}

export async function createClinician(username, password) {
  const response = await fetch(`${API_URL}/auth/create_clinician`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ username, password })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Clinician creation failed');
  }

  return data;
}


export async function generateAISummary(report) {
  const response = await fetch(`${API_URL}/ai/summarize-report`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      reportId: report.id
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Unable to generate AI summary');
  }

  return data;
}


export async function updateSymptomStatus(reportId, status) {
    const response = await fetch(
      `${API_URL}/symptoms/${reportId}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Unable to update report status');
    }
    return data.report;
  }

  export async function deleteSymptomReport(reportId) {
    const response = await fetch(
      `${API_URL}/symptoms/${reportId}`,
      {
        method: 'DELETE'
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Unable to delete report');
    }

    return data;
  }
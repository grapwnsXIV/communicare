const API_URL = 'http://localhost:3000/api';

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

  const response = await fetch(`${API_URL}/symptoms/readout?${params.toString()}`);
  
  if (!response.ok) {
    throw new Error('Unable to retrieve professional readout');
  }

  return await response.json();
}

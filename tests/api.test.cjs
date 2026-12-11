const { test } = require('node:test');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');

const GATEWAY_URL = 'http://127.0.0.1:3000';
const REFERENCE_URL = 'http://127.0.0.1:4300';

test('Gateway hea;th returns 200', async () => {
    const response = await fetch(`${GATEWAY_URL}/gateway/health`);

    assert.equal(response.status, 200);

    const data = await response.json();
    assert.equal(data.status, 'ok');
});

test('Reference Service health returns 200', async () => {
    const response = await fetch(`${REFERENCE_URL}/health`);

    assert.equal(response.status, 200);

    const data = await response.json();
    assert.equal(data.status, 'ok');
});


test('Reference search rejects a missing term', async () => {
    const response = await fetch(
        `${GATEWAY_URL}/api/references/search`
    );

    assert.equal(response.status, 400);

    const data = await response.json();
    assert.equal(data.error, 'A valid search term is required');
});

test('Reference Service rejects requests without an API key', async () => {
    const response = await fetch(
        `${REFERENCE_URL}/api/references/search?term=headache`
    );

    assert.equal(response.status, 401);

    const data = await response.json();
    assert.equal(data.error, 'Unauthorized service request');
});

test('Symptom creation rejects invalid severity', async () => {
    const response = await fetch(
        `${GATEWAY_URL}/api/symptoms`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                bodyPart: 'wrist',
                symptomType: 'stiffness',
                severity: 'extreme'
            })
        }
    );

    assert.equal(response.status, 400);

    const data = await response.json();
    assert.equal(data.error, 'Invalid severity level');
});


test('Complete symptom CRUD workflow', async () => {
    let reportId;

    try {
        // CREATE
        const createResponse = await fetch(
            `${GATEWAY_URL}/api/symptoms`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    bodyPart: 'wrist',
                    symptomType: 'test stiffness',
                    severity: 'mild'
                })
            }
        );

        assert.equal(createResponse.status, 201);

        const created = await createResponse.json();
        reportId = created.report.id;

        assert.ok(Number.isSafeInteger(reportId));
        assert.equal(created.report.status, 'pending');

        // READ
        const readResponse = await fetch(
            `${GATEWAY_URL}/api/symptoms/${reportId}`
        );

        assert.equal(readResponse.status, 200);

        const retrieved = await readResponse.json();
        assert.equal(retrieved.report.id, reportId);
        assert.equal(retrieved.report.bodyPart, 'wrist');

        // UPDATE
        const updateResponse = await fetch(
            `${GATEWAY_URL}/api/symptoms/${reportId}`,
            {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    status: 'reviewed'
                })
            }
        );

        assert.equal(updateResponse.status, 200);

        const updated = await updateResponse.json();
        assert.equal(updated.report.status, 'reviewed');

        // DELETE
        const deleteResponse = await fetch(
            `${GATEWAY_URL}/api/symptoms/${reportId}`,
            {
                method: 'DELETE'
            }
        );

        assert.equal(deleteResponse.status, 200);

        // READ AFTER DELETE
        const missingResponse = await fetch(
            `${GATEWAY_URL}/api/symptoms/${reportId}`
        );

        assert.equal(missingResponse.status, 404);

        // Report was successfully deleted.
        reportId = undefined;

    } finally {
        // Clean up the test record if an assertion failed.
        if (reportId !== undefined) {
            const cleanupResponse = await fetch(
                `${GATEWAY_URL}/api/symptoms/${reportId}`,
                { method: 'DELETE' }
            );

            if (![200, 404].includes(cleanupResponse.status)) {
                console.error(
                    `Cleanup failed for test report ${reportId}: ` +
                    `HTTP ${cleanupResponse.status}`
                );
            }
        }
    }
});


test('Retrieving a nonexistent report returns 404', async () => {
    const response = await fetch(
        `${GATEWAY_URL}/api/symptoms/999999999`
    );

    assert.equal(response.status, 404);

    const data = await response.json();
    assert.equal(data.error, 'Report not found');
});

test('Updating a report with invalid status returns 400', async () => {
    const response = await fetch(
        `${GATEWAY_URL}/api/symptoms/999999999`,
        {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                status: 'completed'
            })
        }
    );

    assert.equal(response.status, 400);

    const data = await response.json();
    assert.equal(data.error, 'Invalid report status');
});

test('AI mock mode returns a structured summary', async () => {
    const response = await fetch(
        `${GATEWAY_URL}/api/ai/summarize`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                bodyPart: 'shoulder',
                symptomType: 'aching',
                severity: 'mild'
            })
        }
    );

    assert.equal(response.status, 200);

    const data = await response.json();

    assert.equal(data.mode, 'mock');
    assert.equal(data.report.bodyPart, 'shoulder');
    assert.equal(data.report.symptomType, 'aching');
    assert.equal(data.report.severity, 'mild');
    assert.ok(typeof data.summary === 'string');
    assert.ok(data.summary.length > 0);
});



test('Gateway aggregates all microservice health checks', async () => {
    const response = await fetch(
        `${GATEWAY_URL}/api/health`
    );

    assert.equal(response.status, 200);

    const data = await response.json();

    assert.equal(data.status, 'ok');

    assert.equal(data.services.symptoms.status, 'ok');
    assert.equal(data.services.aiAgent.status, 'ok');
    assert.equal(data.services.references.status, 'ok');
});


test('Gateway returns 502 when a downstream service is unavailable', async () => {
    const port = 13001;
    const testGatewayUrl = `http://127.0.0.1:${port}`;

    const gateway = spawn(
        process.execPath,
        ['server.js'],
        {
            cwd: 'backend/api-gateway',
            env: {
                ...process.env,
                PORT: String(port),
                SYMPTOM_SERVICE_URL: 'http://127.0.0.1:4999'
            },
            stdio: 'ignore'
        }
    );

    try {
        let ready = false;

        for (let attempt = 0; attempt < 40; attempt++) {
            try {
                const response = await fetch(
                    `${testGatewayUrl}/gateway/health`,
                    { signal: AbortSignal.timeout(500) }
                );

                if (response.ok) {
                    ready = true;
                    break;
                }
            } catch {
                // The test Gateway may still be starting.
            }

            await new Promise(resolve => setTimeout(resolve, 100));
        }

        assert.ok(ready, 'Test Gateway failed to start');

        const response = await fetch(
            `${testGatewayUrl}/api/symptoms`
        );

        assert.equal(response.status, 502);

        const data = await response.json();

        assert.equal(
            data.error,
            'Symptom report service unavailable'
        );

        const healthResponse = await fetch(
            `${testGatewayUrl}/api/health`
        );

        assert.equal(healthResponse.status, 503);

        const health = await healthResponse.json();

        assert.equal(health.status, 'degraded');
        assert.equal(health.services.symptoms.status, 'unavailable');
    } finally {
        gateway.kill('SIGTERM');
    }
});


test('Saved-report AI mock mode returns a two-tool trace', async () => {
  // Use a report created specifically for this test.
  const createResponse = await fetch(
    'http://127.0.0.1:3000/api/symptoms',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        bodyPart: 'wrist',
        symptomType: 'aching',
        severity: 'mild'
      })
    }
  );

  assert.equal(createResponse.status, 201);

  const created = await createResponse.json();
  const reportId = created.report.id;

  try {
    const response = await fetch(
      'http://127.0.0.1:3000/api/ai/summarize-report',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ reportId })
      }
    );

    assert.equal(response.status, 200);

    const result = await response.json();

    assert.equal(result.reportId, reportId);
    assert.equal(result.mode, 'mock');
    assert.equal(typeof result.summary, 'string');
    assert.ok(result.summary.length > 0);

    assert.deepEqual(result.toolsUsed, [
      'get_symptom_report',
      'search_symptom_terms'
    ]);

    assert.ok(Array.isArray(result.references));
    assert.equal(typeof result.referenceSource, 'string');
    assert.equal(result.report.id, reportId);
  } finally {
    await fetch(
      `http://127.0.0.1:3000/api/symptoms/${reportId}`,
      { method: 'DELETE' }
    );
  }
});


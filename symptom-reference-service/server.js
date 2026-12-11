require('dotenv').config();


const swaggerUi = require('swagger-ui-express');
const YAML = require('yaml');
const fs = require('node:fs');
const path = require('node:path');


const express = require('express');


const openApiPath = path.join(__dirname, 'openapi.yaml');

const openApiDocument = YAML.parse(
    fs.readFileSync(openApiPath, 'utf8')
);

const app = express();

const PORT = process.env.PORT || 4300;
const NLM_URL =
  'https://clinicaltables.nlm.nih.gov/api/hpo/v3/search';


function requireServiceKey(req, res, next) {
    const expectedKey = process.env.SERVICE_API_KEY;
    const providedKey = req.get('x-api-key');

    if (!expectedKey) {
        return res.status(503).json({
            error: 'Service authentication is not configured'
        });
    }

    if (!providedKey || providedKey !== expectedKey) {
        return res.status(401).json({
            error: 'Unauthorized service request'
        });
    }

    next();
}


// Interactive API documentation.
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

// Raw OpenAPI specification.
app.get('/openapi.json', (req, res) => {
    res.json(openApiDocument);
});


app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Communicare Symptom Reference'
  });
});

app.get('/api/references/search', requireServiceKey, async (req, res) => {
  const term = req.query.term;

  if (
    typeof term !== 'string' ||
    !term.trim() ||
    term.length > 100
  ) {
    return res.status(400).json({
      error: 'A valid search term is required'
    });
  }

  try {
    const url = new URL(NLM_URL);
    url.searchParams.set('terms', term.trim());
    url.searchParams.set('maxList', '5');
    url.searchParams.set('df', 'id,name');

    const response = await fetch(url, {
      signal: AbortSignal.timeout(5000)
    });

    if (!response.ok) {
      return res.status(502).json({
        error: 'External reference API unavailable'
      });
    }

    const data = await response.json();

    if (!Array.isArray(data) || !Array.isArray(data[3])) {
      return res.status(502).json({
        error: 'Unexpected reference API response'
      });
    }

    return res.json({
      searchTerm: term.trim(),
      total: data[0],
      results: data[3].map(([id, name]) => ({
        id,
        name
      })),
      source: 'NLM Human Phenotype Ontology'
    });
  } catch (error) {
    console.error('Reference lookup failed:', error.message);

    return res.status(503).json({
      error: 'Symptom reference lookup is temporarily unavailable'
    });
  }
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Symptom Reference Service running on port ${PORT}`);
});

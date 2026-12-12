require('dotenv').config();

const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yaml');
const fs = require('node:fs');
const path = require('node:path');

const app = express();

const openApiDocument = YAML.parse(
    fs.readFileSync(
        path.join(__dirname, 'openapi.yaml'),
        'utf8'
    )
);

const PORT = Number(process.env.PORT || 3000);
const SYMPTOM_SERVICE = process.env.SYMPTOM_SERVICE_URL || "http://127.0.0.1:4000";
const AUTHENT_SERVICE = "http://localhost:4000";
const AI_SERVICE = process.env.AI_SERVICE_URL || "http://127.0.0.1:4100";

const REFERENCE_SERVICE = process.env.REFERENCE_SERVICE_URL || "http://127.0.0.1:4300";
const SERVICE_API_KEY = process.env.SERVICE_API_KEY;
const INTERNAL_SERVICE_KEY = process.env.INTERNAL_SERVICE_KEY;

app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:5174"
    ]
}));

app.use((req, res, next) => { console.log(req.method, req.originalUrl); next(); });
app.use(express.json({ limit: "10kb" }));

// Interactive API documentation.
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

// Machine-readable OpenAPI specification.
app.get('/openapi.json', (req, res) => {
    res.json(openApiDocument);
});

// check that gateway itself is running
app.get("/gateway/health", (req, res) => {
    res.json({
        status: "ok",
        service: "Communicare API Gateway"
    });
});

// forward requests to the symptom report service
async function proxyToSymptomService(req, res) {
    if (!INTERNAL_SERVICE_KEY) {
        return res.status(503).json({
            error: "Report service key is not configured"
        });
    }

    try {
        const targetUrl = `${SYMPTOM_SERVICE}${req.originalUrl}`;
        const headers = {
            "x-api-key": INTERNAL_SERVICE_KEY
        };

        const options = {
            method: req.method,
            headers,
            signal: AbortSignal.timeout(5000)
        };

        if (req.method !== "GET" && req.method !== "HEAD") {
            headers["Content-Type"] = "application/json";
            options.body = JSON.stringify(req.body ?? {});
        }

        const response = await fetch(targetUrl, options);
        const data = await response.text();

        res.status(response.status);
        res.set(
            "Content-Type",
            response.headers.get("content-type") || "application/json"
        );

        return res.send(data);
    } catch (error) {
        console.error("Symptom service unavailable:", error.message);

        return res.status(502).json({
            error: "Symptom report service unavailable"
        });
    }
}


// forward requests to the symptom report service
async function proxyToAuthentService(req, res) {
    try {
        const targetUrl = `${AUTHENT_SERVICE}${req.originalUrl}`;
        if (!INTERNAL_SERVICE_KEY) {
            return res.status(503).json({
                error: "Report service key is not configured"
            });
        }

        const headers = {
            "x-api-key": INTERNAL_SERVICE_KEY
        };

        const options = {
            method: req.method,
            headers,
            signal: AbortSignal.timeout(5000)
        };

        if (req.method !== "GET" && req.method !== "HEAD") {
            headers["Content-Type"] = "application/json";
            options.body = JSON.stringify(req.body ?? {});
        }

        const response = await fetch(targetUrl, options);
        const data = await response.text();

        res.status(response.status);

        res.set(
            "Content-Type",
            response.headers.get("content-type") || "application/json"
        );

        return res.send(data);
    } catch (error) {
        console.error("Authentication service unavailable:", error.message);

        return res.status(502).json({
            error: "Authentication report service unavailable"
        });
    }
}

// Forward symptom reporting request
app.use("/api/symptoms", proxyToSymptomService);


app.get("/api/health", async (req, res) => {
    const services = {
        symptoms: `${SYMPTOM_SERVICE}/health`,
        aiAgent: `${AI_SERVICE}/health`,
        references: `${REFERENCE_SERVICE}/health`
    };

    const results = await Promise.all(
        Object.entries(services).map(async ([name, url]) => {
            try {
                const response = await fetch(url, {
                    signal: AbortSignal.timeout(3000)
                });

                return [
                    name,
                    {
                        status: response.ok ? 'ok' : 'unhealthy',
                        httpStatus: response.status
                    }
                ];
            } catch (error) {
                return [
                    name,
                    {
                        status: 'unavailable',
                        error: error.name === 'TimeoutError'
                            ? 'Health check timed out'
                            : 'Service unreachable'
                    }
                ];
            }
        })
    );

    const serviceStatuses = Object.fromEntries(results);
    const values = Object.values(serviceStatuses);

    const allHealthy = values.every(
        service => service.status === 'ok'
    );

    return res.status(allHealthy ? 200 : 503).json({
    status: allHealthy ? 'ok' : 'degraded',
    services: serviceStatuses
});
});


// Forward backend health checks
app.use("/api/auth", proxyToAuthentService);

// Forward fictional structured symptom summaries to the AI agent.
app.post("/api/ai/summarize", async (req, res) => {
    if (!SERVICE_API_KEY) {
        return res.status(503).json({
            error: 'AI Agent Service is not configured'
        });
    }

    try {
        const response = await fetch(
            `${AI_SERVICE}/api/ai/summarize`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-api-key": SERVICE_API_KEY
                },
                body: JSON.stringify(req.body ?? {}),
                signal: AbortSignal.timeout(15000)
            }
        );

        const data = await response.text();

        return res
            .status(response.status)
            .type("json")
            .send(data);
    } catch (error) {
        console.error("AI Agent unavailable:", error.message);

        return res.status(502).json({
            error: "AI Agent Service unavailable"
        });
    }
});


 // Forward saved-report AI summaries to the AI Agent Service.
app.post("/api/ai/summarize-report", async (req, res) => {
    const reportId = req.body?.reportId;

    if (!Number.isSafeInteger(reportId) || reportId < 1) {
        return res.status(400).json({
            error: "A valid report ID is required"
        });
    }

    if (!SERVICE_API_KEY) {
        return res.status(503).json({
            error: "AI Agent Service is not configured"
        });
    }

    try {
        const response = await fetch(
            `${AI_SERVICE}/api/ai/summarize-report`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-api-key": SERVICE_API_KEY
                },
                body: JSON.stringify({ reportId }),
                signal: AbortSignal.timeout(60000)
            }
        );

        const data = await response.text();

        return res
            .status(response.status)
            .type("json")
            .send(data);
    } catch (error) {
        console.error("Saved-report AI unavailable:", error.message);

        return res.status(502).json({
            error: "AI Agent Service unavailable"
        });
    }
});


// Forward terminology searches to Symptom Reference Service
app.get("/api/references/search", async (req, res) => {
    if (!SERVICE_API_KEY) {
        return res.status(503).json({
            error: "Reference service is not configured"
        });
    }

    try {
        const targetUrl = new URL(
            "/api/references/search",
            REFERENCE_SERVICE
        );

        if (typeof req.query.term === "string") {
            targetUrl.searchParams.set("term", req.query.term);
        }

        const response = await fetch(targetUrl, {
            method: "GET",
            headers: {
                "x-api-key": SERVICE_API_KEY
            },
            signal: AbortSignal.timeout(7000)
        });

        const data = await response.text();

        return res
            .status(response.status)
            .type("json")
            .send(data);
    } catch (error) {
        console.error(
            "Reference service unavailable:",
            error.message
        );

        return res.status(502).json({
            error: "Symptom Reference Service unavailable"
        });
    }
});

//Unknown gateway routes
app.use((req, res) => {
    res.status(404).json({
        error: "Gateway route not found"
    });
});



app.listen(PORT, () => {
    console.log(`Communicare API Gateway running on port ${PORT}`);
});
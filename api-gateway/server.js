const express = require('express');
const cors = require('cors');

const app = express();

const PORT = 3000;
const SYMPTOM_SERVICE = "http://localhost:4000";
const AUTHENT_SERVICE = "http://localhost:4000";
const AI_SERVICE = process.env.AI_SERVICE_URL || "http://127.0.0.1:4100";

app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:5174"
    ]
}));

app.use((req, res, next) => { console.log(req.method, req.originalUrl); next(); });
app.use(express.json({ limit: "10kb" }));

// check that gateway itself is running
app.get("/gateway/health", (req, res) => {
    res.json({
        status: "ok",
        service: "Communicare API Gateway"
    });
});

// forward requests to the symptom report service
async function proxyToSymptomService(req, res) {
    try {
        const targetUrl = `${SYMPTOM_SERVICE}${req.originalUrl}`;
        const options = {
            method: req.method,
            signal: AbortSignal.timeout(5000)
        };

        if (req.method !== "GET" && req.method  !== "HEAD") {
            options.headers = {
                "Content-Type": "application/json"
            };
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
        const options = {
            method: req.method,
            signal: AbortSignal.timeout(5000)
        };

        if (req.method !== "GET" && req.method  !== "HEAD") {
            options.headers = {
                "Content-Type": "application/json"
            };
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

// Forward backend health checks
app.get("/api/health", proxyToSymptomService);

// Forward backend health checks
app.use("/api/auth", proxyToAuthentService);

// Forward fictional structured symptom summaries to the AI agent.
app.post("/api/ai/summarize", async (req, res) => {
    try {
        const response = await fetch(
            `${AI_SERVICE}/api/ai/summarize`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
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

//Unknown gateway routes
app.use((req, res) => {
    res.status(404).json({
        error: "Gateway route not found"
    });
});

app.listen(PORT, () => {
    console.log(`Communicare API Gateway running on port ${PORT}`);
});
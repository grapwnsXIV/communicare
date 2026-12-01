const express = require('express');
const cors = require('cors');

const app = express();

const PORT = 3000;
const SYMPTOM_SERVICE = "http://localhost:4000";

app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:5174"
    ]
}));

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

// Forward symptom reporting request
app.use("/api/symptoms", proxyToSymptomService);

// Forward backend health checks
app.get("/api/health", proxyToSymptomService);

//Unknown gateway routes
app.use((req, res) => {
    res.status(404).json({
        error: "Gateway route not found"
    });
});

app.listen(PORT, () => {
    console.log(`Communicare API Gateway running on port ${PORT}`);
});
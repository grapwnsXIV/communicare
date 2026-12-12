const express = require("express");
const cors = require("cors");
require("dotenv").config();
const swaggerUi = require("swagger-ui-express");
const YAML = require("yaml");
const path = require("node:path");
const fs = require("node:fs");

const symptomRoutes = require("./routes/symptomRoutes");
const authenticationRoutes = require("./routes/authenticationRoutes");

const app = express();
const PORT = process.env.PORT || 4000;

const openApiDocument = YAML.parse(
    fs.readFileSync(
        path.join(__dirname, "../openapi.yaml"),
        "utf8"
    )
);

function requireInternalServiceKey(req, res, next) {
    const expectedKey = process.env.INTERNAL_SERVICE_KEY;
    const providedKey = req.get("x-api-key");

    if (!expectedKey) {
        return res.status(503).json({
            error: "Internal service key is not configured"
        });
    }

    if (providedKey !== expectedKey) {
        return res.status(401).json({
            error: "Missing or invalid service key"
        });
    }

    next();
}

// Allow React frontend to communicate with Express
app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5174"
  ]
}));

// Parse JSON request bodies
app.use(express.json({ limit: "10kb" }));

// Interactive API documentation.
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));

// Machine-readable OpenAPI specification.
app.get("/openapi.json", (req, res) => {
    res.json(openApiDocument);
});

// Check the server is running.
function sendHealthStatus(req, res) {
    res.json({
        status: "ok",
        message: "Communicare backend is running"
    });
}

app.get("/health", sendHealthStatus);

// Register symtom API endpoints.
app.use("/api/symptoms", requireInternalServiceKey, symptomRoutes);

// Register authentication API endpoints
app.use("/api/auth", requireInternalServiceKey, authenticationRoutes);

const symptomController = require('./controllers/symptomController');

// Internal service-to-service report retrieval.
app.get(
    '/internal/reports/:id',
    requireInternalServiceKey,
    symptomController.getInternalReport
);

// Unknown API routes.
app.use((req, res) =>  {
    res.status(404).json({ error: "Route not found"});
});


// Start backend server
app.listen(PORT, () => {
    console.log(`Communicare server is running on port ${PORT}`);
});
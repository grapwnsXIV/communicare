
# 'Communicare' by CommuniCareGivers (Tifanie Ngo, Grant Koenig, Jace Hamblin)

Communicare is a patient symptom-reporting application developed
for TCSS 460 at the University of Washington Tacoma.

Patients can submit symptom reports through a React interface.
A professional readout allows reviewers to view, filter, update,
and delete saved fictional symptom reports.

Communicare also includes an AI agent powered by Groq that
generates non-diagnostic symptom summaries and uses external
reference information to provide supporting medical terminology.

This project is an educational prototype and is not intended
for real patient data or clinical decision-making.

## Architecture

Communicare uses a microservices architecture with an API Gateway,
two application services, an AI agent, a reference service, and
a persistent MariaDB database.

| Component | Port | Responsibility |
|-----------|------|----------------|
| React Frontend | 5173 | Patient reporting and professional readout |
| API Gateway | 3000 | Routes requests and monitors backend services |
| Symptom Report Service | 4000 | Report validation, CRUD, and database access |
| AI Agent Service | 4100 | AI-assisted summaries and tool calling |
| Symptom Reference Service | 4300 | Symptom terminology searches through the HPO Clinical Tables API |
| MariaDB | 3306 | Persistent symptom reports and clinician records |


### System Architecture Diagram

```mermaid
flowchart TD
    React["React Frontend - Port 5173"]
    Gateway["API Gateway - Port 3000"]
    Symptoms["Symptom Service - Port 4000"]
    AI["AI Agent Service - Port 4100"]
    Reference["Reference Service - Port 4300"]
    DB[("MariaDB - Port 3306")]
    Groq["Groq API"]
    HPO["HPO Clinical Tables API"]

    React --> Gateway
    Gateway --> Symptoms
    Gateway --> AI
    Gateway --> Reference
    Symptoms --> DB
    AI --> Groq
    AI -->|"Internal report retrieval"| Symptoms
    AI -->|"Symptom terminology search"| Reference
    Reference --> HPO
```


### Patient Report Workflow

React Frontend → API Gateway → Symptom Report Service → MariaDB

### Professional Review Workflow

React Frontend → API Gateway → Symptom Report Service → MariaDB

The professional readout supports filtering, pagination,
status updates, and report deletion.

### AI Summarization Workflow

React Frontend → API Gateway → AI Agent Service → Groq

### AI Tool Calling Workflow

The AI agent supports two tools:

1. `get_symptom_report` retrieves a saved fictional report
   through the internal Symptom Service endpoint.
2. `search_symptom_terms` searches symptom terminology
   using the Symptom Reference Service.

The reference service communicates with the external
Human Phenotype Ontology (HPO) Clinical Tables API.


The saved-report AI workflow is available through the public
API Gateway at `POST /api/ai/summarize-report`.

Clinicians can generate a summary directly from Professional
Readout. The React frontend sends the saved report ID to the
API Gateway, which forwards the request to the AI Agent Service.

The AI Agent Service uses two tools to retrieve report information
and related HPO terminology. It returns a validated structured
response containing the summary, report details, terminology
references, execution mode, and `toolsUsed` trace.

The Professional Readout displays the AI-generated summary and
provides an expandable section explaining how it was produced.



#### AI Tool-Calling Sequence Diagram

```mermaid
sequenceDiagram
    actor User as Clinician
    participant React as React Frontend
    participant Gateway as API Gateway
    participant Agent as AI Agent Service
    participant Groq as Groq LLM
    participant Symptoms as Symptom Service
    participant DB as MariaDB
    participant Reference as Reference Service
    participant HPO as HPO Clinical Tables API

    User->>React: Generate AI Summary
    React->>Gateway: POST /api/ai/summarize-report
    Gateway->>Agent: Forward report ID

    Agent->>Groq: Request summary with tools

    Groq-->>Agent: Call get_symptom_report
    Agent->>Symptoms: Retrieve saved report
    Symptoms->>DB: Query report
    DB-->>Symptoms: Report data
    Symptoms-->>Agent: Return report
    Agent->>Groq: Return report tool result

    Groq-->>Agent: Call search_symptom_terms
    Agent->>Reference: Search symptom terminology
    Reference->>HPO: Query HPO terminology
    HPO-->>Reference: Matching terms
    Reference-->>Agent: Return reference results
    Agent->>Groq: Return terminology tool result

    Groq-->>Agent: Generate descriptive summary
    Agent-->>Gateway: Validated JSON and toolsUsed
    Gateway-->>React: Structured AI response
    React-->>User: Display summary and tool trace
```




## Prerequisites

Before running Communicare, install:

- Node.js and npm
- MariaDB
- Git

Verify Node.js and npm:

```bash
node -v
npm -v
```

## Installation

Clone the repository:

```bash
git clone https://github.com/grapwnsXIV/communicare.git
cd communicare
```

Install the root dependencies:

```bash
npm install
```

Install dependencies for all five application components:

```bash
npm run install-all
```

This installs dependencies for:

- `api-gateway/`
- `server/`
- `ai-agent-service/`
- `symptom-reference-service/`
- `client/`

## Starting Communicare

Before starting, ensure MariaDB is running, the database
schema has been initialized, and the required environment
variables have been configured for each backend service.

From the project root:

```bash
npm start
```

This starts all five application components:

| Component | Local URL |
|-----------|-----------|
| React Frontend | http://localhost:5173 |
| API Gateway | http://localhost:3000 |
| Symptom Report Service | http://localhost:4000 |
| AI Agent Service | http://localhost:4100 |
| Symptom Reference Service | http://localhost:4300 |

The React frontend communicates with backend services through
the API Gateway.

To stop the application, press `Ctrl+C` in the terminal
running `npm start`.

## Manual API Testing

Your existing curl commands for:
- Backend health checks
- Report retrieval
- Report submission
- Input validation
- Frontend build verification

## Automated Integration Testing

Communicare uses Node.js's built-in test runner to verify
the API Gateway, microservices, and database operations.

Run the tests from the project root while the application
services and MariaDB are running:

```bash
npm test
```

### Test Coverage

The automated suite includes 11 tests:

1. API Gateway health returns HTTP 200.
2. Symptom Reference Service health returns HTTP 200.
3. Reference search rejects missing terms.
4. Reference Service rejects requests without an API key.
5. Symptom creation rejects invalid severity.
6. Complete symptom report CRUD workflow.
7. Nonexistent report retrieval returns HTTP 404.
8. Invalid report status updates return HTTP 400.
9. AI mock mode returns a structured summary.
10. API Gateway aggregates microservice health checks.
11. Gateway returns HTTP 502 when a downstream service is unavailable.

### Verified Results

During Phase III testing:

- **Tests:** 11
- **Passed:** 11
- **Failed:** 0
- **Skipped:** 0

The CRUD test creates and removes a fictional report.

The downstream-failure test launches a separate Gateway
instance to simulate an unavailable Symptom Service.

### OpenAPI Validation

Each backend service includes an OpenAPI specification.

Run:

```bash
npm run lint:api
```

All four API specifications passed Redocly validation.

### Interactive API Documentation

Swagger UI is available for each backend service.

| Service | Swagger UI |
|---------|------------|
| API Gateway | http://localhost:3000/docs/ |
| Symptom Report Service | http://localhost:4000/docs/ |
| AI Agent Service | http://localhost:4100/docs/ |
| Symptom Reference Service | http://localhost:4300/docs/ |

Each service also provides its OpenAPI description
through `/openapi.json`.



## Database Setup (MariaDB)

Communicare uses MariaDB to store persistent symptom reports and clinician account records.

### 1. Install MariaDB

#### Arch Linux / CachyOS

Install MariaDB:

```bash
sudo pacman -S mariadb
```

For a new installation, initialize the database directory:

```bash
sudo mariadb-install-db --user=mysql --basedir=/usr --datadir=/var/lib/mysql
```

Start and enable MariaDB:

```bash
sudo systemctl enable --now mariadb
sudo systemctl status mariadb
```

#### Ubuntu / Debian / Linux Mint

```bash
sudo apt update
sudo apt install mariadb-server mariadb-client
sudo systemctl enable --now mariadb
sudo systemctl status mariadb
```

#### macOS

Install MariaDB using Homebrew:

```bash
brew install mariadb
brew services start mariadb
```

Verify installation:

```bash
mariadb --version
brew services list
```

#### Windows

1. Visit https://mariadb.org/download/.
2. Download the 64-bit Windows MSI installer.
3. Run the installer and accept the license agreement.
4. Select the database server components.
5. Create a secure password for the MariaDB root account.
6. Choose to install MariaDB as a Windows service.
7. Keep the default TCP port of 3306 unless already occupied.
8. Complete the installation.

Connect using the administrative account:

```bash
mariadb -u root -p
```

### 2. Initialize the Communicare Database

From the project root, execute the database schema using an administrative MariaDB account.

On Linux systems configured for socket authentication:

```bash
sudo mariadb < server/database/schema.sql
```

On systems using password authentication:

```bash
mariadb -u root -p < server/database/schema.sql
```

On Windows, connect to MariaDB and execute:

```sql
SOURCE C:/path/to/communicare/server/database/schema.sql;
```

Replace the example path with the actual repository location.

The schema creates:

- The `communicare` database.
- The `symptom_reports` table.
- Auto-generated report IDs.
- Required symptom fields.
- Severity options: `mild`, `moderate`, and `severe`.
- Report statuses: `pending`, `reviewed`, and `resolved`.
- Automatic creation timestamps.
- The `clinicians` table containing usernames, password hashes, and creation timestamps.

The schema uses `IF NOT EXISTS` to avoid recreating existing tables or the database.

### 3. Create the Database Application Account

Using an administrative MariaDB connection, execute:

```sql
CREATE USER IF NOT EXISTS 'communicare_app'@'127.0.0.1'
IDENTIFIED BY 'REPLACE_WITH_A_STRONG_PASSWORD';

GRANT SELECT, INSERT, UPDATE, DELETE
ON communicare.symptom_reports
TO 'communicare_app'@'127.0.0.1';

GRANT SELECT, INSERT
ON communicare.clinicians
TO 'communicare_app'@'127.0.0.1';
```

Replace the example password with a strong local password.

These permissions support report creation, retrieval, updates, and deletion, as well as the prototype's clinician account operations.

Exit the administrative console:

```sql
EXIT;
```

Test the application account:

```bash
mariadb --protocol=TCP -h 127.0.0.1 \
  -u communicare_app -p communicare
```

Once connected:

```sql
SELECT COUNT(*) FROM symptom_reports;
```

### 4. Configure Backend Environment Variables

Navigate to the backend directory:

```bash
cd server
```

Create the local environment file:

```bash
cp .env.example .env
```

Configure the database connection:

```dotenv
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=communicare_app
DB_PASSWORD=YOUR_LOCAL_DATABASE_PASSWORD
DB_NAME=communicare
INTERNAL_SERVICE_KEY=YOUR_GENERATED_SERVICE_KEY
```

Replace placeholder values with your local credentials. Configure the remaining backend services using their respective `.env.example` files.

**Security:** Never commit `.env` files, API keys, or real database passwords to GitHub.

### 5. Load Fictional Seed Data

Communicare includes 20 representative fictional symptom reports in:

`server/database/seed.sql`

The data covers different body parts, symptom types, severity levels, and review statuses.

From the project root, run:

```bash
mariadb -h 127.0.0.1 -P 3306 \
  -u communicare_app -p communicare \
  < server/database/seed.sql
```

The seed script uses conditional inserts to avoid creating an additional record when the same body part, symptom type, severity, and status already exist.

### 6. Verify the Database

Check the total number of reports:

```bash
mariadb -h 127.0.0.1 -P 3306 \
  -u communicare_app -p communicare \
  -e "SELECT COUNT(*) AS total_reports FROM symptom_reports;"
```

During Phase III development, Communicare was verified with 29 fictional reports.

The seed script was executed twice, and the total remained at 29 after the second import.

The exact total may differ depending on previously saved development records.

**Note:** Communicare currently uses fictional development data. Clinician login is a prototype and does not enforce authorization on the report CRUD endpoints. Do not use the application with real patient information.



## Backend Development

### Install Backend Dependencies

Dependencies for all services can be installed from the
project root using:

```bash
npm run install-all
```

To run only the Symptom Service during development:

```bash
cd server
npm run dev
```

The Symptom Service runs at http://localhost:4000.

### Verify Database Integration

Retrieve saved symptom reports:

```bash
curl -i http://localhost:4000/api/symptoms
```

Expected: HTTP 200 with a JSON array. An empty array is normal
for a newly initialized database without seed data.

Submit a fictional symptom report:

```bash
curl -i -X POST http://localhost:4000/api/symptoms \
  -H "Content-Type: application/json" \
  -d '{"bodyPart":"head","symptomType":"aching","severity":"mild"}'
```

Expected: HTTP 201 with a saved report ID and creation timestamp.

## AI Agent Environment Variables

Create the AI Agent environment file from the project root:

```bash
cp ai-agent-service/.env.example ai-agent-service/.env
```

Configure the relevant variables in `ai-agent-service/.env`:

```dotenv
GROQ_API_KEY=YOUR_GROQ_API_KEY
PORT=4100
INTERNAL_SERVICE_KEY=YOUR_GENERATED_SERVICE_KEY
SYMPTOM_SERVICE_URL=http://127.0.0.1:4000
```

The `INTERNAL_SERVICE_KEY` must match the key configured
in `server/.env`.

Generate a service key:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Groq API keys are available from:
https://console.groq.com/keys

The Symptom Reference Service and API Gateway also require
their own environment configuration. Refer to their
`.env.example` files.

Never commit actual API keys, passwords, or `.env` files.

## Additional API Testing

### API Gateway Health Check

```bash
curl -i http://localhost:3000/gateway/health
```

Expected: HTTP 200 OK.

### Aggregated Microservice Health

```bash
curl -i http://localhost:3000/api/health
```

Expected: HTTP 200 when all monitored microservices are healthy.

### Professional Readout

```bash
curl -i "http://localhost:3000/api/symptoms/readout?page=1&limit=5"
```

Expected: HTTP 200 with saved reports and pagination information.

### Invalid Pagination

```bash
curl -i "http://localhost:3000/api/symptoms/readout?page=0"
```

Expected: HTTP 400 Bad Request.

### AI Agent Health Check

```bash
curl -i http://127.0.0.1:4100/health
```

Expected: HTTP 200 OK.

### Groq AI Summary

```bash
curl -i -X POST http://localhost:3000/api/ai/summarize \
  -H "Content-Type: application/json" \
  -d '{"bodyPart":"shoulder","symptomType":"aching","severity":"mild"}'
```

Expected: HTTP 200 with a non-diagnostic symptom summary.

### Invalid AI Input

```bash
curl -i -X POST http://localhost:3000/api/ai/summarize \
  -H "Content-Type: application/json" \
  -d '{"bodyPart":"shoulder","symptomType":"aching","severity":"invalid"}'
```

Expected: HTTP 400 Bad Request.

### Saved-Report AI Tool Calling

Use the ID of an existing fictional report:

```bash
curl -i -X POST http://127.0.0.1:4100/api/ai/summarize-report \
  -H "Content-Type: application/json" \
  -d '{"reportId":12}'
```

Expected: HTTP 200 with report information, a non-diagnostic
summary, and supporting reference information.

The example assumes report #12 exists. Replace the ID with
an actual saved report ID in your local database.

## Troubleshooting

### Access Denied (MariaDB)

Confirm that the database username, password, host,
and port match the configuration in `server/.env`.

The application account connects through `127.0.0.1`,
rather than the default Unix socket.

### Connection Refused

Ensure MariaDB is running and listening on port 3306.
Also verify that the required application services have started.

### Database Does Not Exist

Initialize `server/database/schema.sql` using an
administrative database account.

### Missing Environment Variables

Verify that each backend service has its required
local `.env` configuration.

### External AI or Reference API Failures

Check the relevant backend logs, API keys, network
connectivity, and external provider availability.

## Security Notes

Communicare is an educational prototype that uses
fictional symptom information.

Database passwords and API keys must remain private,
and local development services should not be exposed
directly to the public internet.

Clinician authentication does not currently enforce
authorization on symptom report CRUD endpoints.

The saved-report AI endpoint is available for local
development and is not exposed through the public
API Gateway.

The application is not suitable for real patient
information or production clinical use.

## Phase I Feedback and Improvements

### Feedback Received

The project received feedback about the risks of
AI-generated diagnoses and the importance of defining
a useful tool for the AI agent.

### Improvements Implemented

In response, the team:

- Focused the AI feature on non-diagnostic symptom summaries.
- Implemented `get_symptom_report` for retrieving fictional reports.
- Implemented `search_symptom_terms` for reference terminology searches.
- Added the Symptom Reference Service using the HPO Clinical Tables API.
- Added validation of AI API response structures.
- Documented the limitations of the educational prototype.


## AI Integration

Communicare integrates a Groq-powered AI agent to generate
non-diagnostic symptom summaries for professional review.

The AI functionality runs in a dedicated backend microservice.
The React frontend does not communicate directly with Groq.

### AI Configuration

- **Provider:** Groq
- **Model:** `openai/gpt-oss-120b`
- **Service:** AI Agent Service, port `4100`
- **API key:** Stored in the local backend environment file
- **Mock mode:** Available for testing without live AI requests

### AI Summary Endpoint

`POST /api/ai/summarize`

This endpoint accepts body part, symptom type, and severity
information and returns an AI-assisted summary.

The API Gateway forwards these requests to the AI Agent Service.

### AI Tool Calling

The AI agent implements two tools:

**1. `get_symptom_report`**

Retrieves an existing fictional symptom report by ID.

The tool communicates with the Symptom Report Service through
a protected internal endpoint.

**2. `search_symptom_terms`**

Searches medical terminology related to the reported symptom.

This tool communicates with the Symptom Reference Service,
which queries the external HPO Clinical Tables API.

### Saved-Report AI Workflow

`POST /api/ai/summarize-report`

1. The AI Agent receives a saved report ID.
2. Groq requests the `get_symptom_report` tool.
3. The AI Agent retrieves the fictional report from the Symptom Service.
4. The Symptom Service validates the internal service key.
5. MariaDB provides the saved report details.
6. Groq requests the `search_symptom_terms` tool.
7. The Reference Service queries the HPO Clinical Tables API.
8. The retrieved terminology is returned to the AI Agent.
9. Groq generates a non-diagnostic symptom summary.
10. The AI Agent returns the summary and supporting reference information.

### AI Output Validation

The AI Agent uses Zod schemas to validate the structure
of its API responses in both live and mock modes.

This ensures that responses follow the expected application
format before being returned to callers.

### AI Safety and Limitations

AI-generated summaries are informational and are not
medical diagnoses or treatment recommendations.

The saved-report AI endpoint is available directly through
the AI Agent Service for local development and testing.

It is not exposed through the public API Gateway because
clinician authorization has not yet been implemented.

Communicare must not be used with real patient information
in its current prototype state.




## Team

### Sprint 3 — Final Sprint Review

**Team Status:** On track for final submission, pending demonstration recording, submission packaging, and final verification.

**Sprint Goal:** Complete the integration of the React frontend, microservices, MariaDB persistence, and AI Agent Service. Resolve outstanding interface issues, verify application functionality, and prepare the final documentation and demonstration.

#### Service Status

| Component | Status |
|-----------|--------|
| API Gateway | Working and documented |
| Symptom Report Service | Working and documented |
| AI Agent Service | Working in mock and live modes; documented |
| Symptom Reference Service | Working and documented |
| React Frontend | Integrated; final browser checks in progress |
| MariaDB | Persistent storage operational |

#### Summary of Progress

- Integrated the patient symptom-reporting workflow with persistent database storage.
- Completed the Professional Readout with report viewing, filtering, status updates, and deletion.
- Integrated the clinician login prototype.
- Merged navigation, accessibility, and interactive body-map improvements.
- Integrated saved-report AI summaries through the API Gateway using two tool calls.
- Verified the Groq AI workflow in live mode.
- Passed all 12 automated integration tests in mock mode.
- Validated all four OpenAPI specifications.

#### Challenges and Solutions

**Git Merge Conflicts**

Resolved overlapping React and CSS changes while preserving contributions from multiple branches.

**Microservice Availability**

Diagnosed connection-refused errors and verified service health through the API Gateway.

**AI Execution Modes**

Used mock mode for repeatable automated testing and live mode to verify actual Groq tool calling.

**Frontend Integration**

Connected the saved-report AI endpoint to Professional Readout and improved the readability of structured results.

#### Remaining Work

- Complete final interactive body-map verification.
- Verify project setup using the README instructions.
- Finish the presentation slides and demonstration recording.
- Package and submit the project ZIP.

#### Sprint Retrospective

The microservices architecture made it possible to develop and test individual components independently. However, integrating parallel frontend changes required careful coordination and additional merge-resolution work.

Automated testing and mock AI responses helped identify configuration problems without repeatedly consuming live AI requests.

In future development, the team would establish shared frontend interfaces earlier, integrate feature branches more frequently, and expand automated UI coverage before the final sprint.

---

### AI Assistance

ChatGPT was used to support debugging, code review, documentation, and test development. AI assistance helped identify potential issues and suggest implementation approaches.


---

### Known Limitations and Future Work

- **Authentication:** Clinician authentication requires production-grade session management and backend authorization.
- **Educational Use:** The application uses fictional symptom reports and is not intended for clinical use.
- **AI Limitations:** AI summaries are descriptive and must not be treated as diagnoses or medical advice.
- **Testing:** Automated frontend interaction tests and more comprehensive deployment testing would improve reliability.
- **Security:** A production deployment would require stronger security, operational monitoring, and privacy protections.

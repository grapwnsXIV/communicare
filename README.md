# Communicare

![Communicare logo](frontend/src/assets/communicare-logo-cropped.png)

**Course:** TCSS 460, University of Washington Tacoma  
**Team:** CommuniCareGivers (Group 5)  
**Members:** Tifanie Ngo, Grant Koenig, Jace Hamblin

Repo link: https://github.com/grapwnsXIV/communicare

Communicare is a patient symptom-reporting application developed
for TCSS 460 at the University of Washington Tacoma.

Patients can submit symptom reports through a React interface.
A professional readout allows reviewers to view, filter, update,
and delete saved fictional symptom reports.

Communicare also includes an AI agent powered by Groq that
generates non-diagnostic symptom summaries and uses external
reference information to provide supporting medical terminology.

This project is an educational prototype and is not intended
for real patient data or clinical decision-making. Do not enter real patient information or use its output for clinical decisions.

**Demonstration video:** [docs/CommuniCareGivers_demo.mp4](docs/CommuniCareGivers_demo.mp4)  
**Slides:** [docs/CommuniCareGivers_slides.pdf](docs/CommuniCareGivers_slides.pdf)

## 1. Overview

## Phase II Feedback and Responses

| Feedback | Response | Verification |
|---|---|---|
| Merge the Phase III work into `main`, which still contained the November 2 skeleton. | Updated the remote `main` branch to the Phase III integration branch’s commit. | `main` and `integration/phase3-team-updates` both pointed to commit `7e2a7eb` after the update. |
| Run the fresh-clone check from `main`, not from a feature branch. | Cloned the repository from `main`, created local environment files from the `.env.example` files, installed dependencies, seeded the database, and started the application. | The application started from the fresh clone, and `GET http://localhost:3000/api/health` reported the symptom, AI, and reference services as `ok`. |
| Groq does not count as the external API; the clinical terminology lookup does. | Integrated the NLM Human Phenotype Ontology (HPO) Clinical Tables API through the Symptom Reference Service. Groq is documented as the AI model provider, while HPO is the external terminology API. | `GET http://localhost:3000/api/references/search?term=dyspnea` returned 5 results, including `Dyspnea` (`HP:0002094`), with `"source": "NLM Human Phenotype Ontology"`. |

### MVP workflows

- Submit a fictional symptom report through the React application.
- Review, filter, update, and delete saved reports in the professional readout.
- Generate a non-diagnostic summary of a new or saved report. Saved-report summaries include the tool trace and HPO terminology results.

Clinician login is a prototype credential check. It does not issue a session or access token and does not authorize access to report routes.

### Final feature status

| Feature | Status | Notes |
|---|---|---|
| Patient report submission | Implemented | Browser requests go through the API Gateway. |
| Professional readout | Implemented | Includes filters, pagination, status updates, deletion, and saved-report summaries. |
| API Gateway plus three backend services | Implemented | Report/data service, terminology integration service, and AI Agent Service. |
| MariaDB persistence and related entities | Implemented | `clinicians` and `symptom_reports` are related by a foreign key; seed data links a demo clinician to a report. |
| HPO terminology integration | Implemented | The Reference Service queries NLM's HPO Clinical Tables API. |
| AI mock and live modes | Implemented | Mock mode works without a Groq key; live mode uses Groq. AI/provider errors are mapped to 429 or 503 by the AI service. |
| Internal service-key checks | Implemented | Protected service routes use `x-api-key`; keep keys in local environment files. |
| Clinician login and authorization | Partially Implemented | Login verifies credentials but does not issue a session/token or authorize report access by clinician identity. |
| Automated frontend interaction coverage | Deferred | The project has backend/API tests; browser interaction tests are future work. |


### Feedback and changes

The following items were raised during project review and addressed in the implementation. Confirm this list against the team's formal Phase II feedback and add any omitted feedback before submission.

| Review item | Change made |
|---|---|
| Keep AI output descriptive rather than diagnostic | The AI prompt and UI identify summaries as non-diagnostic and not medical advice. |
| Demonstrate useful agent tool calls | The agent retrieves a saved report and searches standardized symptom terminology. |
| Protect internal service calls | Backend-to-backend requests use configured API keys; the report service checks the key on protected routes. |
| Make health checks describe service availability consistently | The gateway health endpoint reports all three backend services and returns 503 when any is unavailable. |

## 2. Architecture

The system has an API Gateway, three backend services, a React frontend, and MariaDB. The browser sends application API requests through the gateway. The AI Agent calls the report and reference services through their APIs; services do not access another service's database.

### Service catalog

| Component | Port | Responsibility and owned data | Calls | Owner |
|---|---:|---|---|---|
| React frontend | 5173 | Patient intake and professional readout UI; no database | API Gateway | Tifanie Ngo |
| API Gateway | 3000 | Public API, request routing, aggregated health check; no database | Report, AI, and Reference services | Grant Koenig |
| Symptom Report Service | 4000 | Report CRUD, clinician credential prototype; MariaDB report and clinician tables | MariaDB | Grant Koenig/Jace Hamblin |
| AI Agent Service | 4100 | Non-diagnostic summaries and agent tool orchestration; no database | Groq when live, Report Service, Reference Service | Grant Koenig |
| Symptom Reference Service | 4300 | Search standardized terminology; no database | NLM HPO Clinical Tables API | Jace Hamblin |
| MariaDB | 3306 | Persistent fictional reports and clinician records | Symptom Report Service | Grant Koenig |

### System architecture

![System architecture diagram](docs/diagrams/architecture.png)

### AI tool-calling sequence
![AI tool-calling diagram](docs/diagrams/ai-agent-sequence-clear.png)

## 3. Data

The Symptom Report Service is the data service and owns the MariaDB database named communicare. The database has two related entities:

| Entity | Main fields |
|---|---|
| clinicians | id, username, password_hash, created_at |
| symptom_reports | id, body_part, symptom_type, severity, status, clinician_id, created_at |

The nullable symptom_reports.clinician_id foreign key references clinicians.id. Deleting a clinician sets the linked report's clinician_id to null. The seed creates 20 fictional report records and a demo clinician, then assigns the seeded headache report to that clinician. The seed is designed to avoid duplicate sample reports when run again.

Representative seeded data:

| Entity | Example records |
|---|---|
| symptom_reports | (head, headache, moderate, pending, clinician_id linked to seed_clinician); (stomach, cramping, severe, reviewed); (arm, numbness, mild, pending) |
| clinicians | (seed_clinician, bcrypt password hash, created timestamp) |

MariaDB is used because reports and clinicians are related records; relational constraints and a foreign key preserve that relationship. Only the Symptom Report Service connects to this database. The AI Agent and Reference services do not own databases: they retrieve report data through the Report Service API and terminology from the NLM HPO Clinical Tables API.

## 4. API

The Gateway is the browser-facing API and documents the public routes below. The current Gateway OpenAPI file also documents request/response schemas and error codes.

| Method | Gateway path | Purpose |
|---|---|---|
| GET | `/gateway/health` | Check the Gateway process. |
| GET | `/api/health` | Check the Gateway's three downstream services; returns 503 when any is unavailable. |
| GET, POST | `/api/symptoms` | List reports; create a report. |
| GET | `/api/symptoms/readout` | Filter and paginate reports. |
| GET, PATCH, DELETE | `/api/symptoms/{id}` | Retrieve, update review status, or delete a report. |
| POST | `/api/auth/login` | Verify demo clinician credentials. |
| POST | `/api/auth/create_clinician` | Create a demo clinician account. |
| POST | `/api/ai/summarize` | Summarize submitted symptom details. |
| POST | `/api/ai/summarize-report` | Summarize a saved report and return references/tool trace. |
| GET | `/api/references/search` | Search terminology. |

### Swagger UI

| Service | Interactive documentation |
|---|---|
| Gateway | [http://localhost:3000/docs/](http://localhost:3000/docs/) |
| Symptom Report Service | [http://localhost:4000/docs/](http://localhost:4000/docs/) |
| AI Agent Service | [http://localhost:4100/docs/](http://localhost:4100/docs/) |
| Symptom Reference Service | [http://localhost:4300/docs/](http://localhost:4300/docs/) |

All specifications are also served at `/openapi.json` on their service. Use `localhost` consistently in these local browser URLs. The Gateway adds the internal `x-api-key` header when it forwards protected requests; do not put service keys in browser code. AI provider rate limits map to 429; other provider failures map to 503; Gateway network failures to the AI service map to 502.

## 5. AI Agent

The AI Agent Service generates non-diagnostic summaries. `AI_MODE=mock` produces schema-validated demonstration output without calling Groq or requiring a Groq key. `AI_MODE=live` uses the configured Groq model (`openai/gpt-oss-120b`).

### Tools and task

The saved-report task is: retrieve one fictional report, look up related standardized terminology, and return a readable summary with provenance.

| Tool | Purpose | Arguments | Service called |
|---|---|---|---|
| `get_symptom_report` | Fetch a saved report by ID | `reportId`: positive integer | Report Service `GET /internal/reports/{id}` |
| `search_symptom_terms` | Search HPO terms for a symptom | `term`: non-empty string, maximum 100 characters | Reference Service `GET /api/references/search` |

The JSON response includes `summary`, `report`, `references`, `referenceSource`, `mode`, `reportId`, and `toolsUsed`. Example trace:

```json
{
  "reportId": 42,
  "mode": "mock",
  "toolsUsed": ["get_symptom_report", "search_symptom_terms"],
  "references": [{"id": "HP:0002094", "name": "Dyspnea"}],
  "referenceSource": "NLM Human Phenotype Ontology"
}
```

Guardrails include request validation, a 10 KB JSON body limit, a bounded tool flow, service-call timeouts, response-schema validation, internal API keys, and non-diagnostic wording. A terminology match is not a diagnosis. Generated text can still be incomplete, biased, or misleading; do not use it for treatment decisions or real patient information. Users should not over-rely on generated text. Only fictional records should be used; do not submit identifying or sensitive health data.

## 6. Setup and Run

### Prerequisites

- Node.js 24 or newer and npm
- MariaDB running on TCP port 3306
- Git

Check Node and npm:

~~~sh
node -v
npm -v
~~~

### Clone and install

~~~sh
git clone https://github.com/grapwnsXIV/communicare.git
cd communicare
npm run install-all
~~~

The root install-all command installs root tools and dependencies for the Gateway, Report, AI Agent, Reference, and frontend packages.

### Configure environment files

Create local environment files from the examples. In PowerShell:

~~~powershell
Copy-Item backend/api-gateway/.env.example backend/api-gateway/.env
Copy-Item backend/symptom-report-service/.env.example backend/symptom-report-service/.env
Copy-Item backend/ai-agent-service/.env.example backend/ai-agent-service/.env
Copy-Item backend/symptom-reference-service/.env.example backend/symptom-reference-service/.env
Copy-Item frontend/.env.example frontend/.env
~~~

On macOS or Linux, use cp with the same source and destination paths. Edit the new .env files locally; never commit them.

Set AI_MODE=mock in backend/ai-agent-service/.env. Mock mode does not need GROQ_API_KEY. For live mode, provide a valid Groq key. Configure a random INTERNAL_SERVICE_KEY consistently in the Gateway, Report Service, and AI Agent Service. Configure a random SERVICE_API_KEY consistently in the Gateway, AI Agent Service, and Reference Service. Keep both values private. The frontend uses VITE_API_URL=http://localhost:3000.

### Initialize and seed MariaDB

Initialize the schema from the repository root using a MariaDB administrative account:

~~~sh
mariadb -u root -p < backend/symptom-report-service/database/schema.sql
~~~

Create the application account and grant the permissions required by report CRUD and prototype clinician login. Replace the example password with a local password:

~~~sql
CREATE USER IF NOT EXISTS 'communicare_app'@'127.0.0.1'
IDENTIFIED BY 'REPLACE_WITH_A_LOCAL_PASSWORD';

GRANT SELECT, INSERT, UPDATE, DELETE
ON communicare.symptom_reports
TO 'communicare_app'@'127.0.0.1';

GRANT SELECT, INSERT
ON communicare.clinicians
TO 'communicare_app'@'127.0.0.1';
~~~

Put the same password in backend/symptom-report-service/.env as DB_PASSWORD. If the account already exists, an administrator may need to run ALTER USER and repeat the GRANT statements to update its credentials and permissions.

Load the fictional seed data from the project root:

~~~sh
npm run seed
~~~

The command prompts for the MariaDB application-account password. For a clean database, the seed inserts 20 reports and links one report to the seeded demo clinician. Existing development records can make the total larger.

### Start the application

~~~sh
npm start
~~~

| Component | Local URL |
|---|---|
| React frontend | http://localhost:5173/ |
| API Gateway | http://localhost:3000/ |
| Symptom Report Service | http://localhost:4000/ |
| AI Agent Service | http://localhost:4100/ |
| Symptom Reference Service | http://localhost:4300/ |

Stop all services with Ctrl+C in the terminal running npm start.

### How to try the main features

1. Open the frontend at http://localhost:5173/ and submit a fictional report.
2. Open the clinician readout and confirm the report appears; try a filter and a status update.
3. Generate a saved-report AI summary and expand its tool-trace section. With AI_MODE=mock, no Groq key is needed.
4. Visit each Swagger UI from Section 4 and execute its GET /health operation.

## 7. Testing

### Automated tests and OpenAPI lint

After installation, start MariaDB, configure the `.env` files, load seed data, and start the app in a separate terminal. From the repository root run:

```sh
npm test
npm run lint:api
```

The ZIP contains 12 Node.js built-in `node:test` cases covering service health, reference validation/authentication, report validation and CRUD, AI mock output/tool calls, and Gateway health/failure handling. This is useful supporting verification. 

**Final command results for the submitted revision (from actual terminal output):**

| Command | Actual result |
|---|---|
| `npm test` | 12 tests, 12 passed, 0 failed, 0 skipped (1.69 seconds). |
| `npm run lint:api` | All four specifications validated with no errors. |

### Documented manual tests

These manual checks were run against the submission revision. Tests 2–5 used throwaway report ID 47; it was deleted and the follow-up request returned 404. Test 7 intentionally called the Report Service directly without a key. The app database account has the `DELETE` permission needed for test 5.

| # | Request/action | Expected | Actual observed | Result |
|---:|---|---|---|---|
| 1 | `GET http://localhost:3000/api/health` with all services running | 200; overall `ok`; `symptoms`, `aiAgent`, and `references` are `ok` | HTTP 200 with all three services `ok` | PASS |
| 2 | `POST http://localhost:3000/api/symptoms` with `{"bodyPart":"shoulder","symptomType":"aching","severity":"mild"}` | 201; created report and ID returned | 201; report ID - 47 | PASS |
| 3 | `GET /api/symptoms/{id}` using the ID from test 2 | 200; same report is returned | 200, report 47 is returned | PASS |
| 4 | `PATCH /api/symptoms/{id}` with `{"status":"reviewed"}` | 200; report status becomes `reviewed` | 200; report 47's status is marked as 'reviewed' | PASS |
| 5 | `DELETE /api/symptoms/{id}`, then `GET` that ID | Delete succeeds; subsequent GET is 404 | 200, report 47 successfully deleted; 404, report 47 not found | PASS |
| 6 | `POST /api/symptoms` with `{"bodyPart":"head","symptomType":"ache","severity":"invalid"}` | 400; validation error returned | 400; "error": "Invalid severity level" | PASS |
| 7 | Direct service request: `GET http://localhost:4000/internal/reports/42` without an `x-api-key` header | 401 Unauthorized | 401 Unauthorized | PASS |
| 8 | Stop the Symptom Report Service; call `GET http://localhost:3000/api/symptoms` | 502 from Gateway because the proxied service is unreachable | 502, Symptom report service unavailable | PASS |
| 9 | With `AI_MODE=mock` and no Groq key, `POST /api/ai/summarize` through port 3000 using valid symptom details - {"bodyPart":"head","symptomType":"aching","severity":"mild"} sent | 200 JSON; `mode` is `mock`; non-diagnostic summary | returned with 200, JSON-structured non-diagnostic summary with 'mock' mode | PASS |
| 10 | With mock mode, `POST /api/ai/summarize-report` through port 3000 using an existing report ID | 200; `mode` is `mock`; `toolsUsed` includes both tools | 200; `mode` is `mock`; `toolsUsed` includes 'get_symptom_report', 'search_symptom_terms' | PASS |

All 10 manual checks passed. Tests 2–5 verified the report CRUD workflow; test 5 also confirmed the deleted report returns 404. Tests 6–8 verified the 400, direct-service 401, and stopped-service 502 responses. Tests 9–10 verified mock summaries, including both saved-report tools.

### Swagger smoke checks

**Swagger smoke results:** The Gateway and all three service Swagger pages loaded using `localhost`. Gateway `/gateway/health` and `/api/health` returned 200, with all downstream services healthy. The Report, AI Agent, and Reference Services’ `/health` operations each returned 200. No Swagger page showed “Failed to fetch.” Gateway operation results are recorded in the manual-test table above.

## 8. Team

### Contributions

| Member | Phase III contributions |
|---|---|
| Tifanie Ngo | React patient workflow, professional readout, accessibility/body-map UI, and frontend integration. |
| Grant Koenig | Gateway/service integration, database and report-service work, root scripts. |
| Jace Hamblin | Reference-service integration and login-authentication. |

### Final sprint review

**Sprint goal:** integrate the React patient and professional workflows with the Gateway, three backend services, MariaDB, and AI Agent Service; verify the main paths and prepare project documentation and a demonstration.

**Delivered:** report submission and review workflows; MariaDB persistence with a related clinician entity; three backend services behind a Gateway; HPO terminology lookup; live and mock AI summaries with tool trace; four OpenAPI specifications and Swagger pages; root install, start, seed, test, and lint commands.

**Observed during development:** team testing confirmed the Gateway health response when all services were up, mock saved-report summaries with both tools, live Groq summarization, HPO search, and a friendly UI message when AI was unavailable. 

**Challenges and response:** the fresh-clone check exposed root dependency installation and MariaDB authentication setup issues. The root install script now installs the root dependencies, and setup instructions explain creating local `.env` files from examples. Hostnames and internal API-key header names were aligned. Mock mode supports repeatable testing without a Groq key.

**Future Work:**
- **Authentication:** Clinician authentication requires production-grade session management and backend authorization.
- **Educational Use:** The application uses fictional symptom reports and is not intended for clinical use.
- **AI Limitations:** AI summaries are descriptive and must not be treated as diagnoses or medical advice.
- **Testing:** Automated frontend interaction tests and more comprehensive deployment testing would improve reliability.
- **Security:** A production deployment would require stronger security, operational monitoring, and privacy protections.

### AI Assistance

ChatGPT was used to support debugging, code review, documentation, and test development. AI assistance helped identify potential issues and suggest implementation approaches.

### Final packaging checks

- Verify project setup using the README instructions.
- Finish the presentation slides and demonstration recording.
- Package and submit the project ZIP without `.git/`, `node_modules/`, `dist/`, or local `.env` files; keep all `.env.example` files.
- Include the repository URL above and add the instructor as a collaborator if the repository is private.

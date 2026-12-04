Communicare
Communicare is a patient symptom-reporting application developed for TCSS 460. Patients can submit symptom reports, while the professional readout provides a view of saved reports with filtering and pagination.
The application also integrates a Groq-powered AI Agent that generates non-diagnostic symptom summaries.

ARCHITECTURE
Component | Port | Responsibility
React Frontend | 5173 | Paient reporting workflow and professional readout
API Gateway | 3000 | Routes API requests to backend services
Symptom Report Service | 4000 | Validates, saves, and retrieves reports
AI Agent Service | 4100 | Generates symptom summaries using Groq
MariaDB | 3306 | Stores persistent symptom reports

Patient Submissions:
React -> API Gateway -> Symptom Service -> MariaDB

AI Summarization:
API Gateway -> AI Agent Service -> Groq

Report retrieval for AI tool calling:
AI Agent Service -> Internal Symptom Servive Endpoint -> MariaDB

Before running, install:
- Node.js
- npm
- MariaDB
- Git

Verify Node.js and npm are installed
- node -v
- npm -v

Installation:

Clone repository:
git clone https://github.com/grapwnsXIV/communicare.git
cd communicare

Install root dependencies:
npm install

Install dependencies for all four components:
npm run install-all

This installs dependecies for:
api-gateway/
server/
ai-agent-service/
client/

Start Communicare
Make sure MariaDB is running before starting the application.
From Communicare project root, run:
npm start
This starts all four services:

-React Frontend: http://localhost:5173

-API Gateway: http://localhost:3000

-Symptom Report Service: http://localhost:4000

-AI Agent Service: http://127.0.0.1:4100

The frontend communicates with backend services through the API Gateway.
To stop all  services, press Ctrl+C in the terminal running npm start.


Testing
Backend Health Check: curl -i http://localhost:4000/api/health
Expected result: HTTP 200 OK.

Retrieve Symptom Reports: curl -i http://localhost:4000/api/symptoms
Expected result: HTTP 200 OK and JSON array.

Submit Test Report:
  curl -i -X POST http://localhost:4000/api/symptoms \
  -H "Content-Type: application/json" \
  -d '{"bodyPart":"head","symptomType":"aching","severity":"moderate"}'
Expected result: HTTP 201 Created with saved report ID and timestamp.

Test Input Validation:
  curl -i -X POST http://localhost:4000/api/symptoms \
  -H "Content-Type: application/json" \
  -d '{"severity":"mild"}'
Expected result: HTTP 400 Bad Request, fields missing.

Test Frontend:
  cd client
  npm run build
Successful build confirms frontend compiles without build-time errors.

Database Setup (MariaDB)
Install MariaDB:

ARCH LINUX: sudo pacman -S mariadb
for new installation, initialize database directory: sudo mariadb-install-db --user=mysql --basedir=/usr --datadir=/var/lib/mysql
verify: systemctl status mariadb
sudo systemctl enable --now mariadb

UBUNTU/DEBIAN/LINUX MINT:
sudo apt update
sudo apt install mariadb-server mariadb-client
verify: sudo systemctl status mariadb
sudo systemctl enable --now mariadb

For Linux, open MariaDB in terminal
sudo mariadb

macOS: brew install mariadb
verify:
mariadb --version
brew services list
brew services start mariadb

On macOS with homebrew: mariadb

Windows
1.Visit the official MariaDB download page: https://mariadb.org/download/
2.Download the 64-bit Windows MSI installer.
3.Run the installer and accept the license agreement.
4.Select the database server components.
5.Create a secure password for the MariaDB root account.
6.Choose to install MariaDB as a Windows service.
7.Keep the default TCP port of 3306 unless it is already occupied.
8.Complete the installation.

On Windows, connect using the administrative account and the password configured during installation:
mariadb -u root -p




Initialize communicare database
Linux: sudo mariadb < server/database/schema.sql
macOS: mariadb < server/database/schema.sql
Windows: mariadb -u root -p

Then execute the schema using an absolute path:

SOURCE C:/path/to/communicare/server/database/schema.sql;

Replace the example path with the actual location of the repository.

The SQL file creates the following:

-communicare database

-symptom_reports table

-Auto-generated report IDs

-Required symptom fields

-Severity options: mild, moderate, severe

-Automatic creation timestamps

-clinicians authentication table

-clinician username/password pairings with creation timestamps

The schema uses IF NOT EXISTS to avoid recreating an existing database or table.

Create Database Application Account
execute:

CREATE USER IF NOT EXISTS 'communicare_app'@'127.0.0.1'
IDENTIFIED BY 'REPLACE_WITH_A_STRONG_PASSWORD';

GRANT SELECT, INSERT
ON communicare.symptom_reports
TO 'communicare_app'@'127.0.0.1';

GRANT UPDATE (status)
ON communicare.symptom_reports
TO 'communicare_app'@'127.0.0.1';

replace example password with secure local password.
Exit the administrative console: EXIT;

Test application account:
mariadb --protocol=TCP -h 127.0.0.1 -u communicare_app -p communicare
Once connected, verify access:
SELECT * FROM symptom_reports;

Configure Backend Evniroment Variables
navigate to backend directory: cd server
Create local environment file:
cp .env.example .env

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=communicare_app
DB_PASSWORD=YOUR_LOCAL_DATABASE_PASSWORD
DB_NAME=communicare
INTERNAL_SERVICE_KEY=YOUR_GENERATED_SERVICE_KEY

open .env and configure the placeholder password with password created in 'Create Database Application Account' step.
WARNING: NEVER COMMIT .env or actual database passwords to GitHub. The repo includes the example file to document the expected environment variables.

Install Backend Dependencies
From server directory, run: npm install
Start Express: npm run dev
Backend should start at: http://localhost:4000

Verify Database Integration
Retrieve saved symptom reports: curl -i http://localhost:4000/api/symptoms
Should return HTTP 200 OK, followed by JSON array. Empty array is normal for new database.
Submit example symptom report:
curl -i -X POST http://localhost:4000/api/symptoms \
  -H "Content-Type: application/json" \
  -d '{"bodyPart":"head","symptomType":"aching","severity":"mild"}'

Should return HTTP 201 Created, including report ID and creation timestamp.


AI Agent Environment Variables
Create the AI Agent environment file:
cp ai-agent-service/.env.example ai-agent-service/.env

Configure ai-agent-service/.env with:

GROQ_API_KEY=YOUR_GROQ_API_KEY
PORT=4100
INTERNAL_SERVICE_KEY=YOUR_GENERATED_SERVICE_KEY
SYMPTOM_SERVICE_URL=http://127.0.0.1:4000

The INTERNAL_SERVICE_KEY must be the same in both server/.env and ai-agent-service/.env.

To generate a service key, run:

node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"

Groq API keys can be obtained at:
https://console.groq.com/keys

Never commit actual API keys or environment files to GitHub.


Additional API Testing
API Gateway Health Check:

curl -i http://localhost:3000/gateway/health

Expected result: HTTP 200 OK.

Professional Readout:

curl -i "http://localhost:3000/api/symptoms/readout?page=1&limit=5"

Expected result: HTTP 200 OK with saved reports and pagination information.

Test Invalid Pagination:

curl -i "http://localhost:3000/api/symptoms/readout?page=0"

Expected result: HTTP 400 Bad Request.

AI Agent Health Check:

curl -i http://127.0.0.1:4100/health

Expected result: HTTP 200 OK.

Groq AI Summary:

curl -i -X POST http://localhost:3000/api/ai/summarize 
-H "Content-Type: application/json" 
-d '{"bodyPart":"shoulder","symptomType":"aching","severity":"mild"}'

Expected result: HTTP 200 OK with a non-diagnostic symptom summary.

Invalid AI Input:

curl -i -X POST http://localhost:3000/api/ai/summarize 
-H "Content-Type: application/json" 
-d '{"bodyPart":"shoulder","symptomType":"aching","severity":"invalid"}'

Expected result: HTTP 400 Bad Request.

AI Tool Calling Test:

curl -i -X POST http://127.0.0.1:4100/api/ai/summarize-report 
-H "Content-Type: application/json" 
-d '{"reportId":12}'

Expected result: HTTP 200 OK with a retrieved fictional report and an AI-generated summary.

Note: Report #12 must exist in the local database for this example to succeed.




Troubleshooting

Access denied (ERROR 1045)

Confirm that the database username, password, and host match the .env configuration. The application account in these instructions uses 127.0.0.1, not localhost.

Connection refused

Make sure MariaDB is running and listening on the expected port (3306). Check that no other database service is using that port.

Database does not exist

Reimport server/database/schema.sql using an administrative database account.

Missing environment variables

Confirm that server/.env exists and contains all five required database settings.


Security Notes

Database passwords must remain private, and the database should not be exposed to the public internet during local development.


Phase 1 Feedback and Improvements
Feedback received:
"AI-suggested diagnoses carry real risk, so frame the AI as summarizing symptoms for the clinician and give it a defined tool (for example, saving a structured symptom record or looking up a symptom reference)."

Changes implemented:
Changes implemented: We decided to use AI-generated symptom summaries instead of medical diagnoses. We also implemented the get_symptom_report tool, allowing the AI Agent to retrieve structured fictional symptom reports from the backend.

AI Integration
Communicare now incorporates Groq-powered AI-generated symptom summaries to assist with presenting symptom information for professional review.
The AI integration operates through the backend rather than directly calling Groq from React.
AI Provider: Groq
Model: openai/gpt-oss-120b
API Key Storage: Backend environment variables.
Defined Tool: get_symptom_report
The AI Agent uses get_symptom_report to retrieve an existing fictional symptom report using its report ID.

AI Tool Calling Process:

1. The AI Agent receives a request containing a report ID.

2. Groq requests the get_symptom_report tool.

3. Node.js validates the requested report ID.

4. The AI Agent contacts the internal Symptom Service endpoint.

5. The Symptom Service verifies the internal service key.

6. MariaDB retrieves the saved report.

7. Node.js returns the report information to Groq.

8. Groq generates a non-diagnostic summary.

9. The AI Agent returns the summary in its API response.

The retrieved report contains the body part, symptom type, severity, report status, and creation timestamp.
This functionality was implemented and successfully tested during Phase III.
The saved-report AI endpoint is currently restricted to direct local development use and is not exposed through the API Gateway because clinician authorization has not yet been implemented.
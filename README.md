# UpDownMonitoringApplication

A lightweight Uptime Monitoring API that lets users create, manage, and check HTTP/HTTPS endpoints. The service records check results, runs background workers to perform checks, and can send SMS alerts on status changes (via Twilio). The project uses a simple file-based datastore for demonstration and learning purposes.

## Features
- Create, read, update, delete (CRUD) users, tokens and checks
- Background workers to run periodic endpoint checks
- File-based datastore in `.data/` for simplicity
- SMS alerts via Twilio when a check's status changes

## Requirements
- Node.js (v16+ recommended)
- npm or yarn

## Install

```bash
npm install
# or
yarn install
```

## Configuration
1. Copy the example environments file:

```bash
cp helpers/environments.example.js helpers/environments.js
```

2. Edit `helpers/environments.js` and fill in real values (port, secrets, Twilio credentials).

Note: Do NOT commit `helpers/environments.js` if it contains real credentials. Use the provided `.gitignore`.

## Run

Start the server in development (nodemon recommended):

```bash
npm start
# or
yarn start
```

The API will listen on the port set in `helpers/environments.js` (default `3000` for staging).

## Data
- Local runtime data lives in the `.data/` directory (users, tokens, checks). This folder is ignored by Git and should not be uploaded to a public repo.

## Notes
- For production use replace the file-based datastore with a proper database and store secrets in environment variables or a secret manager.

## License
MIT (add a LICENSE file if you want to publish under this license)

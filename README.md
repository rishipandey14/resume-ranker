# Resume Ranker

This service handles resume upload, parsing, candidate extraction, and scoring for the WorkSphere hiring flow.

It runs as a separate service so the main HRMS backend can delegate document processing and candidate ranking to a dedicated component.

## What it does

- Accepts resume uploads.
- Parses candidate details.
- Maintains a simple queue for ranking work.
- Exposes scoring and ranking endpoints used by the main backend.

## Main routes

- `POST /upload` - upload a resume.
- `GET /candidates` - list parsed candidates.
- `GET /rank` - rank candidates.
- `GET /queue` - inspect queued work.
- `GET /score` - score a resume or candidate.

## How to run locally

### Prerequisites

- Node.js 18+ recommended
- npm

### Install and start

```bash
cd resume-ranker
npm install
npm start
```

The service listens on port `5000` by default.

## Run with Docker

You can also run the resume-ranker service with Docker.

### Full stack from the workspace root

```bash
docker-compose up --build
```

### Resume-ranker container only

```bash
cd resume-ranker
docker build -t worksphere-resume-ranker .
docker run -p 5000:5000 worksphere-resume-ranker
```

## How it connects to WorkSphere

The main backend points these environment variables at this service:

- `RESUME_RANKER_UPLOAD_URL`
- `RESUME_RANKER_SCORE_URL`

The backend uses those URLs to hand off hiring-related processing while WorkSphere keeps the user interface and hiring workflow unified.

## Contributing

1. Create a feature branch.
2. Keep changes focused on the upload, parsing, ranking, or scoring flow.
3. Test the relevant endpoint before opening a pull request.
4. Update the README if you add new routes or environment variables.

### Useful script

```bash
npm start
```

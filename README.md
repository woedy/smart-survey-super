# Smart Survey Super

This repo implements a self-hosted outbound IVR survey system using Django, React, Celery/Redis, Postgres, and host-installed Asterisk.

## What is included
- **Django REST API** with survey/campaign management, call enqueueing, response capture, and results reporting.
- **Celery worker** for outbound call origination with scheduling guardrails.
- **React + Tailwind** admin UI scaffold.
- **Docker Compose** for the web stack (Asterisk stays on the host).
- **Sample Asterisk dialplan configs** under `asterisk/`.

## Quick start

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

docker compose up --build
```

API runs at `http://localhost:8000/api/` and the admin UI at `http://localhost:5173`.

## Key endpoints

- `GET /api/surveys`, `GET /api/questions`, `GET /api/campaigns` for admin lists.
- `POST /api/calls/enqueue` to enqueue a call.
- `POST /api/surveys/response` to record responses.
- `GET /api/surveys/<id>/results` to fetch results.

## Asterisk notes

1. Install Asterisk on the host.
2. Copy `asterisk/extensions.conf` and `asterisk/pjsip.conf` into `/etc/asterisk/`.
3. Ensure your SIP trunk credentials and dialplan variables match your environment.
4. Asterisk should reach the Django API at `http://127.0.0.1:8000`.

## Compliance checklist
- Caller identification and organization announcement.
- Voluntary participation prompt.
- Opt-out handling.
- Rate limiting and DNC enforcement in application logic.

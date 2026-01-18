# Django Outbound IVR Survey System

## Architecture & Implementation Guide
*(Asterisk + Django + React + Docker + Coolify)*

---

## 1. Purpose & Constraints

This document defines how to build a self-hosted outbound IVR survey system using:

- **Django** (REST API)
- **React + Tailwind** (Admin UI)
- **Redis + Celery** (queues & scheduling)
- **PostgreSQL** (data storage)
- **Asterisk** (host-installed, telephony)
- **Docker(docker compose) + Coolify** (application hosting)

### Explicit constraints

✅ **Clear caller identification**  
✅ **Voluntary participation**  
✅ **Opt-out support**  


This system reuses the technical orchestration concepts (IVR, backend-triggered calls, queues) from the referenced PDF, repurposed exclusively for surveys.

## 2. High-Level Architecture

### Overview

Ubuntu 22.04 VPS
│
├── Asterisk (host-installed)
│   ├── SIP trunk (verified provider)
│   ├── IVR survey dialplans
│   ├── Audio prompts
│   └── RTP media
│
└── Coolify (Docker/docker compose)
    ├── Django API (REST)
    ├── Celery Worker
    ├── Redis
    ├── PostgreSQL
    └── React + Tailwind Admin UI

### Design principles

* **Asterisk** = telephony only
* **Django** = orchestration & data
* **React** = human control
* **Redis/Celery** = timing & scale
* **Coolify** = deployment & ops

## 3. Responsibilities by Component

### 3.1 Asterisk (Host)

#### Responsibilities

* Place outbound calls
* Play survey prompts
* Collect DTMF input
* POST survey responses to Django

#### Not responsible for

* Authentication
* Business logic
* Data storage
* Campaign rules

### 3.2 Django API (Docker)

#### Responsibilities

* Survey definitions
* Campaign management
* Call scheduling
* Rate limiting
* Opt-out tracking
* Receiving IVR responses
* Reporting & exports

#### Framework

* Django 4+
* Django REST Framework

### 3.3 Celery + Redis

#### Responsibilities

* Call queueing
* Retry logic
* Time-window enforcement
* Throttling outbound calls

### 3.4 React + Tailwind (Admin UI)

#### Responsibilities

* Create/edit surveys
* Upload audio prompts or TTS text
* Upload call lists
* Start / pause campaigns
* View analytics & exports

## 4. Data Model (Django)

### Core models

**Survey**
- `id`
- `name`
- `description`
- `active`

**Question**
- `id`
- `survey_id`
- `prompt_audio`
- `order`
- `max_digits`

**Campaign**
- `id`
- `survey_id`
- `start_time`
- `end_time`
- `status`

**CallTarget**
- `id`
- `phone_number`
- `campaign_id`
- `opted_out`

**CallAttempt**
- `id`
- `target_id`
- `status`
- `started_at`
- `ended_at`

**SurveyResponse**
- `id`
- `call_attempt_id`
- `question_id`
- `response_value`

## 5. Call Flow (End-to-End)

```
Admin (React)
   ↓
Django API (create campaign)
   ↓
Celery enqueues calls (Redis)
   ↓
Celery triggers Asterisk originate
   ↓
Asterisk IVR runs survey
   ↓
DTMF responses collected
   ↓
Asterisk POSTs responses to Django
   ↓
Django saves to Postgres
```

## 6. Django API Endpoints

### Enqueue a call
```
POST /api/calls/enqueue

{
  "campaign_id": 12,
  "phone_number": "+15551234567"
}
```

### Receive IVR responses
```
POST /api/surveys/response

{
  "call_attempt_id": 99,
  "question_id": 3,
  "response": "4"
}
```

### Fetch results
```
GET /api/surveys/{id}/results
```

## 7. Celery Call Worker

### Purpose
- Decouple web requests from telephony
- Control pacing & retries

### Worker logic (conceptual)
1. Fetch next call from Redis
2. Validate calling window
3. Trigger Asterisk originate
4. Mark call as "in_progress"
5. Handle failures/retries

## 8. Asterisk Configuration (Survey-Only)

### SIP trunk (example)

**/etc/asterisk/pjsip.conf**

```ini
[survey_trunk]
type=endpoint
context=survey-ivr
disallow=all
allow=ulaw
outbound_auth=survey_auth
aors=survey_aor
```

### Dialplan

**/etc/asterisk/extensions.conf**

```ini
[survey-ivr]
exten => start,1,Answer()
 same => n,Playback(custom/intro)
 same => n,Read(Q1,custom/q1,1,,3,5)
 same => n,Read(Q2,custom/q2,1,,3,5)
 same => n,System(curl -X POST http://127.0.0.1:8000/api/surveys/response \
      -d "q1=${Q1}&q2=${Q2}")
 same => n,Playback(custom/thank_you)
 same => n,Hangup()
```

## 9. Audio Prompt Guidelines

### Location

```
/var/lib/asterisk/sounds/custom/
```

### Format

- `.gsm`
- 8kHz, mono

### Example intro

> "Hello. This is an automated survey conducted by Acme Research.
> Participation is voluntary.
> Press 1 to continue, or hang up to opt out."

## 10. Docker & Coolify Setup

### Containerized
- Django API
- Celery worker
- Redis
- PostgreSQL
- React UI

### Not containerized
- **Asterisk**

### Reason:
- SIP + RTP stability
- Easier debugging
- Predictable networking

## 11. Networking & Firewall

```bash
ufw allow 443/tcp
ufw allow 5060/udp
ufw allow 10000:20000/udp
```

### Architecture notes
- Django listens internally
- Asterisk posts to Django over localhost
- Coolify handles HTTPS

## 12. Compliance Requirements (Mandatory)

- Identify caller & organization
- Opt-out support
- Rate limiting
- DNC list respect
- Secure storage of responses

## 13. Scaling Strategy

- Multiple Asterisk hosts → same Django API
- Redis-backed queues
- Horizontal Django scaling
- Campaign isolation

## 14. Summary (For Humans & AI Agents)

This system:
- Uses Django as the orchestration brain
- Uses Asterisk purely for voice
- Uses Celery/Redis for control & scale
- Uses React for safe human operation
- Is Docker & Coolify compatible
- Is lawful, auditable, and production-grade

### AI Agent Guidance
- Treat Asterisk as a stateless executor
- Treat Django as the source of truth
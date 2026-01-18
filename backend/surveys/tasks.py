from __future__ import annotations

import datetime
import logging
from typing import Any

import requests
from celery import shared_task
from django.conf import settings
from django.utils import timezone

from surveys.models import CallAttempt

logger = logging.getLogger(__name__)


@shared_task
def originate_call(call_attempt_id: int) -> dict[str, Any]:
    call_attempt = CallAttempt.objects.select_related("target", "target__campaign").get(
        id=call_attempt_id
    )
    now = timezone.localtime()
    if not _is_within_call_window(now):
        call_attempt.status = "failed"
        call_attempt.failure_reason = "Outside permitted calling window"
        call_attempt.ended_at = now
        call_attempt.save(update_fields=["status", "failure_reason", "ended_at"])
        return {"status": "skipped"}

    call_attempt.status = "in_progress"
    call_attempt.started_at = now
    call_attempt.save(update_fields=["status", "started_at"])

    payload = {
        "endpoint": f"PJSIP/{call_attempt.target.phone_number}@survey_trunk",
        "extension": settings.ASTERISK_EXTEN,
        "context": settings.ASTERISK_CONTEXT,
        "priority": 1,
        "callerId": "SurveySystem <1000>",
        "variables": {
            "CALL_ATTEMPT_ID": str(call_attempt.id),
        },
    }

    try:
        response = requests.post(
            settings.ASTERISK_ORIGINATE_ENDPOINT,
            json=payload,
            auth=(
                settings.ASTERISK_ORIGINATE_USERNAME,
                settings.ASTERISK_ORIGINATE_PASSWORD,
            ),
            timeout=10,
        )
        response.raise_for_status()
    except requests.RequestException as exc:
        call_attempt.status = "failed"
        call_attempt.failure_reason = str(exc)
        call_attempt.ended_at = timezone.localtime()
        call_attempt.save(update_fields=["status", "failure_reason", "ended_at"])
        logger.exception("Failed to originate call")
        return {"status": "failed"}

    return {"status": "initiated", "call_attempt_id": call_attempt.id}


def _is_within_call_window(current: datetime.datetime) -> bool:
    start = settings.CALL_WINDOW_START_HOUR
    end = settings.CALL_WINDOW_END_HOUR
    return start <= current.hour < end

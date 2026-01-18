from django.db import models


class Survey(models.Model):
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    active = models.BooleanField(default=True)

    def __str__(self) -> str:
        return self.name


class Question(models.Model):
    survey = models.ForeignKey(Survey, on_delete=models.CASCADE, related_name="questions")
    prompt_audio = models.CharField(max_length=255)
    order = models.PositiveIntegerField()
    max_digits = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["order"]

    def __str__(self) -> str:
        return f"{self.survey.name} Q{self.order}"


class Campaign(models.Model):
    STATUS_CHOICES = [
        ("draft", "Draft"),
        ("scheduled", "Scheduled"),
        ("running", "Running"),
        ("paused", "Paused"),
        ("completed", "Completed"),
    ]

    survey = models.ForeignKey(Survey, on_delete=models.PROTECT, related_name="campaigns")
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="draft")

    def __str__(self) -> str:
        return f"{self.survey.name} ({self.status})"


class CallTarget(models.Model):
    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE, related_name="targets")
    phone_number = models.CharField(max_length=32)
    opted_out = models.BooleanField(default=False)

    def __str__(self) -> str:
        return f"{self.phone_number}"


class CallAttempt(models.Model):
    STATUS_CHOICES = [
        ("queued", "Queued"),
        ("in_progress", "In Progress"),
        ("completed", "Completed"),
        ("failed", "Failed"),
        ("opted_out", "Opted Out"),
    ]

    target = models.ForeignKey(CallTarget, on_delete=models.CASCADE, related_name="attempts")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="queued")
    started_at = models.DateTimeField(null=True, blank=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    failure_reason = models.CharField(max_length=255, blank=True)

    def __str__(self) -> str:
        return f"{self.target.phone_number} ({self.status})"


class SurveyResponse(models.Model):
    call_attempt = models.ForeignKey(
        CallAttempt, on_delete=models.CASCADE, related_name="responses"
    )
    question = models.ForeignKey(Question, on_delete=models.PROTECT)
    response_value = models.CharField(max_length=32)

    def __str__(self) -> str:
        return f"Response {self.id}"

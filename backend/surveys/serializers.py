from rest_framework import serializers

from surveys.models import (
    CallAttempt,
    CallTarget,
    Campaign,
    Question,
    Survey,
    SurveyResponse,
)


class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ["id", "survey", "prompt_audio", "order", "max_digits"]


class SurveySerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)

    class Meta:
        model = Survey
        fields = ["id", "name", "description", "active", "questions"]


class CampaignSerializer(serializers.ModelSerializer):
    survey = SurveySerializer(read_only=True)
    survey_id = serializers.PrimaryKeyRelatedField(
        queryset=Survey.objects.all(), source="survey", write_only=True
    )

    class Meta:
        model = Campaign
        fields = ["id", "survey", "survey_id", "start_time", "end_time", "status"]


class CallTargetSerializer(serializers.ModelSerializer):
    class Meta:
        model = CallTarget
        fields = ["id", "phone_number", "campaign", "opted_out"]


class CallAttemptSerializer(serializers.ModelSerializer):
    class Meta:
        model = CallAttempt
        fields = [
            "id",
            "target",
            "status",
            "started_at",
            "ended_at",
            "failure_reason",
        ]


class SurveyResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = SurveyResponse
        fields = ["id", "call_attempt", "question", "response_value"]


class EnqueueCallSerializer(serializers.Serializer):
    campaign_id = serializers.IntegerField()
    phone_number = serializers.CharField(max_length=32)

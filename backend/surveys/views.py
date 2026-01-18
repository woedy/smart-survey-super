from django.db.models import Prefetch
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from surveys.models import CallAttempt, CallTarget, Campaign, Question, Survey, SurveyResponse
from surveys.serializers import (
    CampaignSerializer,
    CallAttemptSerializer,
    CallTargetSerializer,
    EnqueueCallSerializer,
    QuestionSerializer,
    SurveyResponseSerializer,
    SurveySerializer,
)
from surveys.tasks import originate_call


class SurveyViewSet(viewsets.ModelViewSet):
    queryset = Survey.objects.all().prefetch_related("questions")
    serializer_class = SurveySerializer


class QuestionViewSet(viewsets.ModelViewSet):
    queryset = Question.objects.select_related("survey")
    serializer_class = QuestionSerializer


class CampaignViewSet(viewsets.ModelViewSet):
    queryset = Campaign.objects.select_related("survey")
    serializer_class = CampaignSerializer


class CallTargetViewSet(viewsets.ModelViewSet):
    queryset = CallTarget.objects.select_related("campaign")
    serializer_class = CallTargetSerializer


class CallAttemptViewSet(viewsets.ModelViewSet):
    queryset = CallAttempt.objects.select_related("target", "target__campaign")
    serializer_class = CallAttemptSerializer


class SurveyResponseViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = SurveyResponse.objects.select_related("question", "call_attempt")
    serializer_class = SurveyResponseSerializer


class EnqueueCallView(APIView):
    def post(self, request, *args, **kwargs):
        serializer = EnqueueCallSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        campaign = get_object_or_404(Campaign, id=serializer.validated_data["campaign_id"])
        target, _ = CallTarget.objects.get_or_create(
            campaign=campaign,
            phone_number=serializer.validated_data["phone_number"],
            defaults={"opted_out": False},
        )
        if target.opted_out:
            return Response(
                {"detail": "Target has opted out."}, status=status.HTTP_409_CONFLICT
            )

        call_attempt = CallAttempt.objects.create(target=target, status="queued")
        originate_call.delay(call_attempt.id)

        return Response(
            {"call_attempt_id": call_attempt.id, "status": call_attempt.status},
            status=status.HTTP_201_CREATED,
        )


class SurveyResponseView(APIView):
    def post(self, request, *args, **kwargs):
        serializer = SurveyResponseSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        response = serializer.save()

        call_attempt = response.call_attempt
        if request.data.get("opt_out"):
            call_attempt.target.opted_out = True
            call_attempt.target.save(update_fields=["opted_out"])
            call_attempt.status = "opted_out"
        else:
            call_attempt.status = "completed"
        call_attempt.ended_at = timezone.localtime()
        call_attempt.save(update_fields=["status", "ended_at"])

        return Response(
            {"detail": "Response recorded", "response_id": response.id},
            status=status.HTTP_201_CREATED,
        )


class SurveyResultsView(APIView):
    def get(self, request, survey_id: int, *args, **kwargs):
        survey = get_object_or_404(
            Survey.objects.prefetch_related(
                Prefetch(
                    "questions",
                    queryset=Question.objects.all().prefetch_related(
                        "surveyresponse_set"
                    ),
                )
            ),
            id=survey_id,
        )

        responses = SurveyResponse.objects.filter(
            question__survey=survey
        ).select_related("question", "call_attempt")

        payload = [
            {
                "question_id": response.question.id,
                "call_attempt_id": response.call_attempt.id,
                "response_value": response.response_value,
            }
            for response in responses
        ]

        return Response({"survey": survey.name, "responses": payload})

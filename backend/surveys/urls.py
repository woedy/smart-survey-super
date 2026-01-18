from django.urls import include, path
from rest_framework.routers import DefaultRouter

from surveys.views import (
    CampaignViewSet,
    CallAttemptViewSet,
    CallTargetViewSet,
    EnqueueCallView,
    QuestionViewSet,
    SurveyResponseView,
    SurveyResultsView,
    SurveyViewSet,
    SurveyResponseViewSet,
)

router = DefaultRouter()
router.register("surveys", SurveyViewSet)
router.register("questions", QuestionViewSet)
router.register("campaigns", CampaignViewSet)
router.register("targets", CallTargetViewSet)
router.register("call-attempts", CallAttemptViewSet)
router.register("survey-responses", SurveyResponseViewSet)

urlpatterns = [
    path("", include(router.urls)),
    path("calls/enqueue", EnqueueCallView.as_view(), name="enqueue-call"),
    path("surveys/response", SurveyResponseView.as_view(), name="survey-response"),
    path("surveys/<int:survey_id>/results", SurveyResultsView.as_view(), name="survey-results"),
]

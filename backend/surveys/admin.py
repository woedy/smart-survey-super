from django.contrib import admin

from surveys.models import CallAttempt, CallTarget, Campaign, Question, Survey, SurveyResponse

admin.site.register(Survey)
admin.site.register(Question)
admin.site.register(Campaign)
admin.site.register(CallTarget)
admin.site.register(CallAttempt)
admin.site.register(SurveyResponse)

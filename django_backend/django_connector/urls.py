from django.urls import path
from . import views

urlpatterns = [
    path("", views.index_page),
    path("login/", views.login_page),
    path("signup-page/", views.signup_page),
    path("user-details-page/", views.user_details_page),
    path("dashboard/", views.dashboard_page),
    path("exercises-page/", views.exercises_page),
    path("diet-page/", views.diet_page),

    # APIs
    path("signup/", views.signup_api),
    path("login-api/", views.login_api),
    path("user-details/", views.user_details_api),
    path("dashboard-api/", views.dashboard_api),
    path("activity-options/", views.activity_options_api),
    path("complete-onboarding/", views.complete_onboarding_api),
    path("stress-check/", views.stress_check_api),
    path("medical-history/", views.medical_history_api),
    path("plan-setup/", views.plan_setup_api),
    path("plan-api/", views.plan_api),
    path("profile-api/", views.profile_api),
    path("exercise-api/", views.exercise_api),
    path("diet-api/", views.diet_api),
]

from django.urls import path
from . import views

urlpatterns = [
    path("", views.index_page),
    path("login/", views.login_page),
    path("signup-page/", views.signup_page),
    path("user-details-page/", views.user_details_page),
    path("dashboard/", views.dashboard_page),

    # APIs
    path("signup/", views.signup_api),
    path("login-api/", views.login_api),
    path("user-details/", views.user_details_api),
]

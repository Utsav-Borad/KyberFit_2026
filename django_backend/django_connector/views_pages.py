from django.shortcuts import render

from .models import Activity, HealthRecord, User
from .views_shared import build_index_impact


def login_page(request):
    return render(request, "login.html")


def index_page(request):
    impact = build_index_impact(User, Activity, HealthRecord)
    return render(request, "index.html", {"impact": impact})


def signup_page(request):
    return render(request, "signup.html")


def user_details_page(request):
    return render(request, "user_details.html")


def dashboard_page(request):
    return render(request, "dashboard.html")


def exercises_page(request):
    return render(request, "exercises.html")


def diet_page(request):
    return render(request, "diet.html")


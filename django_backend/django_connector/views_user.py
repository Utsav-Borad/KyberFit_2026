import json
import re
from datetime import date

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from backend.analytics.bmi import BMIAnalyzer
from .models import Activity, HealthRecord, MedicalHistory, User
from .views_shared import derive_input_flags


def _validate_signup_credentials(username, password):
    u = str(username or "").strip()
    p = str(password or "")

    if len(u) < 3 or len(u) > 20:
        return "Username must be 3-20 characters."

    if len(p) < 8 or len(p) > 20:
        return "Password must be 8-20 characters long."
    if len(re.findall(r"[A-Z]", p)) < 1:
        return "Password must include at least 1 uppercase letter."
    if len(re.findall(r"[a-z]", p)) < 3:
        return "Password must include at least 3 lowercase letters."
    if len(re.findall(r"[0-9]", p)) < 2:
        return "Password must include at least 2 digits."
    if len(re.findall(r"[^A-Za-z0-9]", p)) < 1:
        return "Password must include at least 1 special character."
    return None


@csrf_exempt
def signup_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        data = request.POST

    username = str(data.get("username", "")).strip()
    password = str(data.get("password", "")).strip()
    age = data.get("age")
    gender = str(data.get("gender", "")).strip()
    dob = data.get("dob")
    height = data.get("height")
    weight = data.get("weight")

    if not all([username, password, age, gender, dob, height, weight]):
        return JsonResponse({"status": "failed", "message": "Missing required fields"}, status=400)

    cred_error = _validate_signup_credentials(username, password)
    if cred_error:
        return JsonResponse({"status": "failed", "message": cred_error}, status=400)

    if User.objects.filter(username=username).exists():
        return JsonResponse({"status": "failed", "message": "Username already exists"}, status=409)

    last_user = User.objects.order_by("-participant_id").first()
    next_participant_id = 1 if not last_user else last_user.participant_id + 1

    user = User.objects.create(
        participant_id=next_participant_id,
        username=username,
        password=password,
        age=int(age),
        gender=gender[:1].upper(),
        dob=dob,
    )

    MedicalHistory.objects.create(user=user, health_condition="none")

    height_val = float(height)
    weight_val = float(weight)
    bmi_calc = BMIAnalyzer(weights=[weight_val], heights=[height_val]).calculate_bmi()[0]

    HealthRecord.objects.create(
        user=user,
        record_date=date.today(),
        height_cm=height_val,
        weight_kg=weight_val,
        bmi=float(bmi_calc),
        sleep_hours=0,
        stress_level=0,
        hydration_level=0,
    )

    return JsonResponse({"status": "success", "user_id": user.participant_id})


@csrf_exempt
def login_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"status": "failed", "message": "Invalid JSON"}, status=400)

    username = data.get("username")
    password = data.get("password")

    try:
        user = User.objects.get(username=username, password=password)
        health = list(HealthRecord.objects.filter(user=user).order_by("record_date"))
        activity = list(Activity.objects.filter(user=user).order_by("record_date"))
        flags = derive_input_flags(health, activity)
        return JsonResponse(
            {
                "status": "success",
                "user_id": user.participant_id,
                "is_new_user": flags["is_onboarding"],
            }
        )
    except User.DoesNotExist:
        return JsonResponse({"status": "failed", "message": "Invalid credentials"}, status=401)


@csrf_exempt
def user_details_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    data = json.loads(request.body)
    user = User.objects.get(username=data["username"])

    height = float(data["height_cm"])
    weight = float(data["weight_kg"])

    bmi_analyzer = BMIAnalyzer(weights=[weight], heights=[height])
    bmi_value = float(bmi_analyzer.calculate_bmi()[0])
    bmi_category = bmi_analyzer.bmi_category(bmi_value)

    HealthRecord.objects.update_or_create(
        user=user,
        record_date=date.today(),
        defaults={
            "height_cm": height,
            "weight_kg": weight,
            "bmi": bmi_value,
            "sleep_hours": 0,
            "stress_level": 0,
            "hydration_level": 0,
        },
    )

    return JsonResponse({"bmi": bmi_value, "category": bmi_category})


@csrf_exempt
def profile_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    data = json.loads(request.body)
    username = data.get("username")

    if not username:
        return JsonResponse({"error": "username is required"}, status=400)

    try:
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        return JsonResponse({"error": "User not found"}, status=404)

    latest_health = HealthRecord.objects.filter(user=user).order_by("-record_date").first()
    latest_activity = Activity.objects.filter(user=user).order_by("-record_date").first()
    medical = MedicalHistory.objects.filter(user=user).first()

    return JsonResponse(
        {
            "participant_id": user.participant_id,
            "username": user.username,
            "age": user.age,
            "gender": user.gender,
            "dob": user.dob,
            "height_cm": latest_health.height_cm if latest_health else None,
            "weight_kg": latest_health.weight_kg if latest_health else None,
            "bmi": latest_health.bmi if latest_health else None,
            "sleep_hours": latest_health.sleep_hours if latest_health else None,
            "stress_level": latest_health.stress_level if latest_health else None,
            "hydration_level": latest_health.hydration_level if latest_health else None,
            "daily_steps": latest_activity.daily_steps if latest_activity else None,
            "heart_rate": latest_activity.avg_heart_rate if latest_activity else None,
            "calories_burned": latest_activity.calories_burned if latest_activity else None,
            "health_condition": medical.health_condition if medical else "none",
        }
    )

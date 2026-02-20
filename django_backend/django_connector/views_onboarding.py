import json
from datetime import date

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from backend.analytics.bmi import BMIAnalyzer
from .models import Activity, HealthRecord, MedicalHistory, User


def _parse_number(data, key, cast_type=float):
    value = data.get(key)
    if value is None or str(value).strip() == "":
        raise ValueError(f"{key} is required")
    try:
        return cast_type(value)
    except (TypeError, ValueError):
        raise ValueError(f"{key} must be a valid number")


def activity_options():
    db_values = list(
        Activity.objects.exclude(activity_type__isnull=True)
        .exclude(activity_type__exact="")
        .values_list("activity_type", flat=True)
        .distinct()
    )
    seed_values = [
        "Brisk Walking",
        "Running",
        "Cycling",
        "Yoga",
        "HIIT",
        "Strength",
        "Functional Core",
        "Recovery",
        "Restorative Yoga",
        "Full Body",
        "Cardio and Core",
        "Mobility",
        "Strength",
        "Intervals",
        "Endurance",
        "Functional Power",
        "Recovery",
        "Upper Body",
        "Lower Body",
        "Leg Day",
        "Full Body Circuit",
        "Bodyweight Strength",
    ]
    allowed = {v.lower(): v for v in seed_values}
    for name in db_values:
        label = str(name or "").strip()
        if not label:
            continue
        key = label.lower()
        if key in allowed:
            continue
    return sorted(allowed.values(), key=lambda x: x.lower())


@csrf_exempt
def complete_onboarding_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"status": "failed", "errors": {"form": "Invalid JSON payload"}}, status=400)

    username = str(data.get("username", "")).strip()
    activity_type = str(data.get("activity_type", "")).strip()
    intensity = str(data.get("intensity", "")).strip().lower()
    errors = {}

    if not username:
        errors["username"] = "Username is required."

    allowed_activity_types = {opt.lower() for opt in activity_options()}
    if not activity_type:
        errors["activity_type"] = "Activity type is required."
    elif activity_type.lower() not in allowed_activity_types:
        errors["activity_type"] = "Please choose activity from the dropdown options."

    if intensity not in {"low", "medium", "high"}:
        errors["intensity"] = "Select intensity: low, medium, or high."

    try:
        duration_min = _parse_number(data, "duration_min", int)
        if duration_min < 5 or duration_min > 240:
            errors["duration_min"] = "Duration must be between 5 and 240 minutes."
    except ValueError as exc:
        errors["duration_min"] = str(exc)

    try:
        daily_steps = _parse_number(data, "daily_steps", int)
        if daily_steps < 0 or daily_steps > 150000:
            errors["daily_steps"] = "Daily steps must be between 0 and 150000."
    except ValueError as exc:
        errors["daily_steps"] = str(exc)

    try:
        avg_heart_rate = _parse_number(data, "avg_heart_rate", int)
        if avg_heart_rate < 30 or avg_heart_rate > 220:
            errors["avg_heart_rate"] = "Heart rate must be between 30 and 220 bpm."
    except ValueError as exc:
        errors["avg_heart_rate"] = str(exc)

    try:
        calories_burned = _parse_number(data, "calories_burned", float)
        if calories_burned < 0 or calories_burned > 5000:
            errors["calories_burned"] = "Calories must be between 0 and 5000."
    except ValueError as exc:
        errors["calories_burned"] = str(exc)

    try:
        sleep_hours = _parse_number(data, "sleep_hours", float)
        if sleep_hours < 0 or sleep_hours > 16:
            errors["sleep_hours"] = "Sleep hours must be between 0 and 16."
    except ValueError as exc:
        errors["sleep_hours"] = str(exc)

    try:
        hydration_level = _parse_number(data, "hydration_level", float)
        if hydration_level < 0 or hydration_level > 8:
            errors["hydration_level"] = "Hydration must be between 0 and 8 liters."
    except ValueError as exc:
        errors["hydration_level"] = str(exc)

    if errors:
        return JsonResponse({"status": "failed", "errors": errors}, status=400)

    try:
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        return JsonResponse({"status": "failed", "errors": {"username": "User not found"}}, status=404)

    latest_health = HealthRecord.objects.filter(user=user).order_by("-record_date").first()
    height_cm = float(latest_health.height_cm) if latest_health else 170.0
    weight_kg = float(latest_health.weight_kg) if latest_health else 70.0
    bmi_val = float(latest_health.bmi) if latest_health else float(BMIAnalyzer(weights=[weight_kg], heights=[height_cm]).calculate_bmi()[0])

    HealthRecord.objects.update_or_create(
        user=user,
        record_date=date.today(),
        defaults={
            "height_cm": height_cm,
            "weight_kg": weight_kg,
            "bmi": bmi_val,
            "sleep_hours": float(sleep_hours),
            "stress_level": int(latest_health.stress_level) if latest_health else 0,
            "hydration_level": float(hydration_level),
        },
    )

    Activity.objects.update_or_create(
        user=user,
        record_date=date.today(),
        defaults={
            "activity_type": activity_type,
            "duration_min": float(duration_min),
            "intensity": intensity,
            "calories_burned": float(calories_burned),
            "daily_steps": int(daily_steps),
            "avg_heart_rate": int(avg_heart_rate),
        },
    )

    return JsonResponse({"status": "success", "message": "Onboarding completed successfully."})


def activity_options_api(request):
    if request.method != "GET":
        return JsonResponse({"error": "GET required"}, status=400)
    return JsonResponse({"status": "success", "options": activity_options()})


@csrf_exempt
def stress_check_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"status": "failed", "message": "Invalid JSON payload"}, status=400)

    username = str(data.get("username", "")).strip()
    score = data.get("stress_level")
    if not username:
        return JsonResponse({"status": "failed", "message": "Username is required"}, status=400)

    try:
        score = int(score)
    except (TypeError, ValueError):
        return JsonResponse({"status": "failed", "message": "Stress level must be an integer"}, status=400)
    if score < 1 or score > 10:
        return JsonResponse({"status": "failed", "message": "Stress level must be between 1 and 10"}, status=400)

    try:
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        return JsonResponse({"status": "failed", "message": "User not found"}, status=404)

    today = date.today()
    latest_health = HealthRecord.objects.filter(user=user).order_by("-record_date").first()

    defaults = {
        "height_cm": float(latest_health.height_cm) if latest_health else 170.0,
        "weight_kg": float(latest_health.weight_kg) if latest_health else 70.0,
        "bmi": float(latest_health.bmi) if latest_health else float(BMIAnalyzer(weights=[70.0], heights=[170.0]).calculate_bmi()[0]),
        "sleep_hours": float(latest_health.sleep_hours) if latest_health else 0.0,
        "stress_level": score,
        "hydration_level": float(latest_health.hydration_level) if latest_health else 0.0,
    }

    record, created = HealthRecord.objects.get_or_create(
        user=user,
        record_date=today,
        defaults=defaults,
    )
    if not created and int(record.stress_level or 0) > 0:
        return JsonResponse({"status": "failed", "message": "Stress check already submitted for today."}, status=409)

    if not created:
        record.stress_level = score
        record.save(update_fields=["stress_level"])

    return JsonResponse({"status": "success", "message": "Stress score saved for today.", "stress_level": score})


@csrf_exempt
def medical_history_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"status": "failed", "message": "Invalid JSON payload"}, status=400)

    username = str(data.get("username", "")).strip()
    health_condition = str(data.get("health_condition", "")).strip().lower()

    if not username:
        return JsonResponse({"status": "failed", "message": "Username is required"}, status=400)

    allowed_conditions = {
        "none",
        "diabetes",
        "hypertension",
        "thyroid",
        "asthma",
        "pcos",
        "joint_pain",
        "heart_condition",
        "other",
    }
    if health_condition not in allowed_conditions:
        return JsonResponse({"status": "failed", "message": "Select a valid medical history option."}, status=400)

    try:
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        return JsonResponse({"status": "failed", "message": "User not found"}, status=404)

    MedicalHistory.objects.update_or_create(
        user=user,
        defaults={"health_condition": health_condition},
    )
    return JsonResponse({"status": "success", "health_condition": health_condition})


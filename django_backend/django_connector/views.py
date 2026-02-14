import json
from django.http import JsonResponse
from backend.exceptions.validation_errors import InvalidUserDataError
from django_connector.models import User, HealthRecord, Activity
from backend.analytics.bmi import BMIAnalyzer
from backend.analytics.sleep import SleepAnalyzer
from backend.analytics.stress import StressAnalyzer
from backend.analytics.activity_analysis import DashboardAnalyzer
from backend.models.exercise_recommender import ExerciseRecommender
from backend.ai.diet_ai import DietPlanner
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from datetime import date
from .models import MedicalHistory, User, HealthRecord, Activity
from django.shortcuts import render

def login_page(request):
    return render(request, "login.html")

def index_page(request):
    return render(request, "index.html")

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

def dashboard_api(request, participant_id):
    user = User.objects.get(participant_id=participant_id)

    records = HealthRecord.objects.filter(user=user).order_by("record_date")
    activities = Activity.objects.filter(user=user)

    weights = [r.weight_kg for r in records]
    heights = [r.height_cm for r in records]
    sleep_hours = [r.sleep_hours for r in records]
    stress_levels = [r.stress_level for r in records]
    dates = [str(r.record_date) for r in records]

    # PURE PYTHON ANALYTICS
    bmi_analyzer = BMIAnalyzer(weights, heights)
    sleep_analyzer = SleepAnalyzer(sleep_hours)
    stress_analyzer = StressAnalyzer()

    for s in stress_levels:
        stress_analyzer.add_response(s)

    data = {
        "username": user.username,
        "avg_bmi": sum(bmi_analyzer.calculate_bmi()) / len(weights),
        "sleep_quality": sleep_analyzer.sleep_quality(),
        "stress_level": stress_analyzer.stress_label()
    }

    return JsonResponse(data)

@csrf_exempt
def exercise_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    try:
        data = json.loads(request.body)

        user = User.objects.get(username=data["username"])

        medical = MedicalHistory.objects.get(user=user).health_condition

        recommender = ExerciseRecommender(
            goal=data["goal"],
            intensity=data["intensity"],
            health_condition=medical
        )

        exercises = recommender.recommend()

        return JsonResponse({
            "recommended_exercises": exercises
        })

    except InvalidUserDataError as e:
        return JsonResponse({"error": str(e)}, status=400)

    except Exception as e:
        return JsonResponse({"error": "Server error"}, status=500)


@csrf_exempt
def diet_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    try:
        data = json.loads(request.body)

        user = User.objects.get(username=data["username"])
        medical = MedicalHistory.objects.get(user=user).health_condition

        planner = DietPlanner(
            goal=data["goal"],
            health_condition=medical
        )

        diet_plan = planner.generate_plan()

        return JsonResponse({
            "diet_plan": diet_plan
        })

    except InvalidUserDataError as e:
        return JsonResponse({"error": str(e)}, status=400)

    except Exception as e:
        return JsonResponse({"error": "Server error"}, status=500)

@csrf_exempt
def signup_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    username = request.POST.get("username")
    password = request.POST.get("password")
    age = request.POST.get("age")
    gender = request.POST.get("gender")
    dob = request.POST.get("dob")
    height = request.POST.get("height")
    weight = request.POST.get("weight")

    # save to DB here

    return JsonResponse({"status": "success"})

@csrf_exempt
def login_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    data = json.loads(request.body)

    username = data.get("username")
    password = data.get("password")

    try:
        user = User.objects.get(username=username, password=password)
        return JsonResponse({
            "status": "success",
            "user_id": user.participant_id
        })
    except User.DoesNotExist:
        return JsonResponse({
            "status": "failed",
            "message": "Invalid credentials"
        }, status=401)
    
@csrf_exempt
def user_details_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    data = json.loads(request.body)

    # Fetch user
    user = User.objects.get(username=data["username"])

    # Convert inputs
    height = float(data["height_cm"])
    weight = float(data["weight_kg"])

    # ✅ Pass as LISTS to NumPy-based class
    bmi_analyzer = BMIAnalyzer(
        weights=[weight],
        heights=[height]
    )

    bmi_values = bmi_analyzer.calculate_bmi()
    bmi_value = float(bmi_values[0])  # extract from array
    bmi_category = bmi_analyzer.bmi_category(bmi_value)

    # Store in DB
    HealthRecord.objects.create(
        user=user,
        record_date=date.today(),
        height_cm=height,
        weight_kg=weight,
        bmi=bmi_value,
        sleep_hours=0,
        stress_level=0,
        hydration_level=0
    )

    return JsonResponse({
        "bmi": bmi_value,
        "category": bmi_category
    })

@csrf_exempt
def dashboard_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    data = json.loads(request.body)
    user = User.objects.get(username=data["username"])

    health = HealthRecord.objects.filter(user=user).order_by("record_date")
    activity = Activity.objects.filter(user=user).order_by("record_date")

    # BMI trend graph
    weights = [h.weight_kg for h in health]
    heights = [h.height_cm for h in health]
    dates = [h.record_date for h in health]

    bmi_analyzer = BMIAnalyzer(weights, heights)
    graph_path = f"media/graphs/bmi_{user.id}.png"
    bmi_analyzer.plot_bmi_trend(dates, graph_path)

    dashboard = DashboardAnalyzer(health, activity)

    return JsonResponse({
        "latest_bmi": health.last().bmi if health else 0,
        "avg_sleep": dashboard.average_sleep(),
        "avg_stress": dashboard.average_stress(),
        "total_steps": dashboard.total_steps_last_7_days(),
        "graph": "/" + graph_path
    })
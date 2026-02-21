import json

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from backend.planners.diet_planner import DietPlanner
from backend.exceptions.validation_errors import InvalidUserDataError
from backend.models.exercise_recommender import ExerciseRecommender
from .models import MedicalHistory, User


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
            health_condition=medical,
        )

        return JsonResponse({"recommended_exercises": recommender.recommend()})

    except InvalidUserDataError as e:
        return JsonResponse({"error": str(e)}, status=400)
    except Exception:
        return JsonResponse({"error": "Server error"}, status=500)


@csrf_exempt
def diet_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    try:
        data = json.loads(request.body)
        user = User.objects.get(username=data["username"])
        medical = MedicalHistory.objects.get(user=user).health_condition

        planner = DietPlanner(goal=data["goal"], health_condition=medical)
        return JsonResponse({"diet_plan": planner.generate_plan()})

    except InvalidUserDataError as e:
        return JsonResponse({"error": str(e)}, status=400)
    except Exception:
        return JsonResponse({"error": "Server error"}, status=500)


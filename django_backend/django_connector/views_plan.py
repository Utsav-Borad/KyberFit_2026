import json
from datetime import date

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from .models import Activity, HealthRecord, MedicalHistory, User, UserPreference


def normalize_goal(value):
    val = str(value or "").strip().lower().replace(" ", "_")
    mapping = {
        "muscle_gain": "muscle_gain",
        "fat_loss": "fat_loss",
        "weight_gain": "weight_gain",
        "maintain_fitness": "maintain_fitness",
        "improve_endurance": "maintain_fitness",
        "stress_reduction": "maintain_fitness",
    }
    return mapping.get(val, "maintain_fitness")


def normalize_intensity(value):
    val = str(value or "").strip().lower()
    if val in {"intense", "high"}:
        return "high"
    if val in {"low", "medium", "high"}:
        return val
    return "medium"


def diet_plan_text(diet_type):
    if diet_type == "Non-Vegetarian":
        return {
            "breakfast": "Scrambled eggs with whole wheat toast or chicken vegetable omelet.",
            "mid_morning_snack": "Boiled eggs with fruit or protein shake with nuts.",
            "lunch": "Grilled chicken/fish with quinoa and sauteed vegetables.",
            "evening_snack": "Cottage cheese with nuts or tuna salad.",
            "dinner": "Baked salmon with steamed broccoli or grilled chicken with sweet potato.",
            "tips": [
                "Prioritize lean proteins: chicken breast, fish, eggs.",
                "Include healthy fats from nuts, seeds and omega-3 fish.",
                "Stay hydrated with water and electrolyte-rich fluids.",
            ],
            "specials": [
                "Chicken tikka quinoa bowl with mint yogurt.",
                "Egg bhurji wrap with mixed salad.",
                "Grilled fish with lemon sauteed greens.",
                "Turkey/chicken stir-fry with brown rice.",
                "Tuna and avocado whole-wheat sandwich.",
                "Paneer-egg high-protein roll.",
                "Baked chicken with roasted vegetables.",
            ],
        }
    return {
        "breakfast": "Oats with fruits and nuts or paneer sandwich on whole wheat bread.",
        "mid_morning_snack": "Greek yogurt with honey or banana-almond smoothie.",
        "lunch": "Brown rice with dal, mixed vegetable curry and salad.",
        "evening_snack": "Roasted chana, peanut butter toast or dry fruits.",
        "dinner": "Grilled tofu with stir-fried vegetables or chapati with dal and curd.",
        "tips": [
            "Include protein-rich lentils, beans, tofu, paneer and quinoa.",
            "Add healthy fats from nuts, seeds and olive oil.",
            "Drink enough water and herbal teas.",
        ],
        "specials": [
            "Paneer wrap with salad and mint yogurt.",
            "Moong chilla with hung curd dip.",
            "Quinoa pulao with tofu and veggies.",
            "Soya chunk bhurji with millet roti.",
            "Sprouts chaat bowl with peanuts.",
            "Palak paneer with brown rice.",
            "Dal khichdi with cucumber raita.",
        ],
    }


def diet_restrictions(condition):
    restrictions = {
        "diabetes": [
            "Avoid sugary foods and high-glycemic items.",
            "Prefer complex carbs and high-fiber vegetables.",
        ],
        "hypertension": [
            "Avoid high-sodium and high-fat foods.",
            "Increase potassium-rich foods like spinach and bananas.",
        ],
        "thyroid": [
            "Prefer balanced iodine intake and high-protein meals.",
            "Avoid highly processed foods and excess sugar.",
        ],
        "asthma": [
            "Avoid processed foods and carbonated drinks.",
            "Prefer omega-3 and anti-inflammatory foods.",
        ],
        "pcos": [
            "Prefer low-glycemic meals and high-fiber foods.",
            "Avoid excess sugar and refined carbs.",
        ],
        "joint_pain": [
            "Prefer omega-3, leafy greens, turmeric and ginger.",
            "Avoid processed food and excess sugar.",
        ],
        "heart_condition": [
            "Avoid processed foods and excess sodium.",
            "Prefer whole grains, lean proteins and healthy fats.",
        ],
    }
    return restrictions.get(condition, ["None"])


WORKOUT_LIBRARY = {
    "muscle_gain": {
        "low": [
            ("Monday", "Light Upper Body", "Machine Press, Lat Pulldown, Bicep Curls", 40),
            ("Tuesday", "Light Lower Body", "Leg Press, Seated Leg Curl, Calf Raises", 40),
            ("Wednesday", "Active Recovery", "Walking, Yoga, Mobility", 30),
            ("Thursday", "Resistance Band Full Body", "Band Push/Pull + Squat", 35),
            ("Friday", "Cardio and Core", "Brisk Walk, Planks, Russian Twists", 35),
            ("Saturday", "Rest", "Recovery and stretching", 20),
            ("Sunday", "Rest", "Recovery and stretching", 20),
        ],
        "medium": [
            ("Monday", "Chest and Triceps", "Bench Press, Dips, Push-ups", 55),
            ("Tuesday", "Back and Biceps", "Pull-ups, Barbell Rows, Dumbbell Curls", 55),
            ("Wednesday", "Recovery", "Light stretching", 25),
            ("Thursday", "Leg Day", "Squats, Lunges, Leg Curls", 55),
            ("Friday", "Shoulders and Abs", "Overhead Press, Lateral Raises, Crunches", 50),
            ("Saturday", "Light Full Body Cardio", "Cycle + mobility", 35),
            ("Sunday", "Rest", "Recovery", 20),
        ],
        "high": [
            ("Monday", "Heavy Upper Body", "Bench Press, Deadlifts, Pull-ups", 65),
            ("Tuesday", "Heavy Lower Body", "Squats, RDL, Leg Press", 65),
            ("Wednesday", "HIIT and Core", "Burpees, Planks, Twists", 50),
            ("Thursday", "Chest and Arms", "Dumbbell Press, Curls, Dips", 60),
            ("Friday", "Back and Legs", "Pull-ups, Split Squats, RDL", 60),
            ("Saturday", "Full Body HIIT", "Jump rope, swings, sprints", 50),
            ("Sunday", "Rest", "Recovery", 20),
        ],
    },
    "fat_loss": {
        "low": [
            ("Monday", "Walking and Squats", "Walking + bodyweight squats", 35),
            ("Tuesday", "Light Cardio", "Brisk walk or cycling", 35),
            ("Wednesday", "Strength (Light)", "Low weight, high reps", 40),
            ("Thursday", "Rest", "Recovery", 20),
            ("Friday", "Active Recovery", "Yoga and stretching", 30),
            ("Saturday", "Cardio and Core", "Low intensity cardio + core", 35),
            ("Sunday", "Rest", "Recovery", 20),
        ],
        "medium": [
            ("Monday", "HIIT", "Jump squats, burpees, climbers", 45),
            ("Tuesday", "Cardio and Core", "Running, planks, twists", 45),
            ("Wednesday", "Strength", "Deadlift, squat, press", 50),
            ("Thursday", "Rest", "Recovery", 20),
            ("Friday", "HIIT and Cardio", "Sprints, jump rope", 45),
            ("Saturday", "Full Body Circuit", "Circuit training", 50),
            ("Sunday", "Rest", "Recovery", 20),
        ],
        "high": [
            ("Monday", "Advanced HIIT", "Battle ropes, plyo lunges", 55),
            ("Tuesday", "Strength and Core", "Power cleans, weighted planks", 55),
            ("Wednesday", "Rest", "Recovery", 20),
            ("Thursday", "Speed and Agility", "Sled push, hurdles", 50),
            ("Friday", "Strength and Cardio", "Heavy pulls + treadmill sprints", 55),
            ("Saturday", "CrossFit Circuit", "Full-body crossfit circuit", 55),
            ("Sunday", "Rest", "Recovery", 20),
        ],
    },
    "weight_gain": {
        "low": [
            ("Monday", "Basic Weight Lifting", "Machines and light dumbbells", 35),
            ("Tuesday", "Rest", "Recovery", 20),
            ("Wednesday", "Leg Day", "Bodyweight squats and lunges", 35),
            ("Thursday", "Rest", "Recovery", 20),
            ("Friday", "Upper Body Strength", "Push-ups and shoulder press", 35),
            ("Saturday", "Mobility and Cardio", "Light cardio + mobility", 30),
            ("Sunday", "Rest", "Recovery", 20),
        ],
        "medium": [
            ("Monday", "Upper Body Strength", "Bench, shoulder press, rows", 50),
            ("Tuesday", "Lower Body Strength", "Squats, lunges, deadlifts", 50),
            ("Wednesday", "Rest", "Recovery", 20),
            ("Thursday", "Chest and Arms", "Press, dips, curls", 50),
            ("Friday", "Back and Legs", "Pull-ups, RDL, leg press", 50),
            ("Saturday", "Functional Full Body", "Functional strength circuit", 45),
            ("Sunday", "Rest", "Recovery", 20),
        ],
        "high": [
            ("Monday", "Heavy Chest and Triceps", "Bench press, dips, skull crushers", 60),
            ("Tuesday", "Heavy Leg Day", "Squats, deadlifts, thrusts", 60),
            ("Wednesday", "HIIT and Core", "Intervals + planks", 45),
            ("Thursday", "Arms and Shoulders", "Overhead press + curls", 55),
            ("Friday", "Powerlifting Focus", "Squat, deadlift, clean", 60),
            ("Saturday", "Sprint and Agility", "Sprint drills", 45),
            ("Sunday", "Rest", "Recovery", 20),
        ],
    },
    "maintain_fitness": {
        "low": [
            ("Monday", "Mobility and Walk", "Mobility + brisk walk", 35),
            ("Tuesday", "Bodyweight Strength", "Push-ups, squats, plank", 35),
            ("Wednesday", "Yoga", "Recovery flow", 30),
            ("Thursday", "Cardio", "Cycle or walk", 35),
            ("Friday", "Core", "Planks, dead bug, bird dog", 30),
            ("Saturday", "Functional", "Light functional circuit", 35),
            ("Sunday", "Rest", "Recovery", 20),
        ],
        "medium": [
            ("Monday", "Upper Body", "Press, row, push-up", 45),
            ("Tuesday", "Cardio", "Run or cycle intervals", 40),
            ("Wednesday", "Lower Body", "Squat, lunge, hinge", 45),
            ("Thursday", "Recovery", "Stretch + walk", 30),
            ("Friday", "Full Body", "Compound circuit", 45),
            ("Saturday", "Cardio and Core", "Steady cardio + core", 40),
            ("Sunday", "Rest", "Recovery", 20),
        ],
        "high": [
            ("Monday", "Strength", "Heavy compound lifts", 55),
            ("Tuesday", "Intervals", "HIIT cardio", 45),
            ("Wednesday", "Strength", "Lower body strength", 55),
            ("Thursday", "Recovery", "Mobility and easy cardio", 30),
            ("Friday", "Functional Power", "Kettlebell and plyo", 50),
            ("Saturday", "Endurance", "Long cardio session", 50),
            ("Sunday", "Rest", "Recovery", 20),
        ],
    },
}


def medical_warnings(condition):
    warnings = {
        "diabetes": "Recommended: strength + moderate cardio. Avoid prolonged fasting workouts.",
        "hypertension": "Recommended: walking and light resistance. Avoid heavy lifting with breath-holding.",
        "thyroid": "Recommended: consistent moderate activity. Avoid sudden overtraining spikes.",
        "asthma": "Recommended: walking, yoga, warm-up-heavy routines. Avoid cold-trigger intense sessions.",
        "pcos": "Recommended: strength + low-impact cardio. Avoid irregular sleep and overtraining cycles.",
        "joint_pain": "Recommended: cycling/swimming/light strength. Avoid deep high-impact jumps.",
        "heart_condition": "Recommended: low-impact cardio under guidance. Avoid HIIT/heavy strain.",
    }
    return warnings.get(condition, "None")


def infer_preference_for_user(user, latest_health, latest_activity):
    pref = UserPreference.objects.filter(user=user).first()
    if pref:
        return pref
    bmi = float(latest_health.bmi) if latest_health else 22.0
    if bmi >= 27:
        goal = "fat_loss"
    elif bmi <= 18.5:
        goal = "weight_gain"
    else:
        goal = "maintain_fitness"
    intensity = normalize_intensity(latest_activity.intensity if latest_activity else "medium")
    return UserPreference(user=user, goal=goal, intensity=intensity, diet_type="Vegetarian")


@csrf_exempt
def plan_setup_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"status": "failed", "message": "Invalid JSON payload"}, status=400)

    username = str(data.get("username", "")).strip()
    goal = normalize_goal(data.get("goal"))
    intensity = normalize_intensity(data.get("intensity"))
    diet_type = str(data.get("diet_type", "")).strip()
    health_condition = str(data.get("health_condition", "")).strip().lower()

    if not username:
        return JsonResponse({"status": "failed", "message": "Username is required"}, status=400)
    if diet_type not in {"Vegetarian", "Non-Vegetarian"}:
        return JsonResponse({"status": "failed", "message": "Select a valid diet type."}, status=400)

    allowed_conditions = {"none", "diabetes", "hypertension", "thyroid", "asthma", "pcos", "joint_pain", "heart_condition", "other"}
    if health_condition not in allowed_conditions:
        return JsonResponse({"status": "failed", "message": "Select a valid medical history option."}, status=400)

    try:
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        return JsonResponse({"status": "failed", "message": "User not found"}, status=404)

    UserPreference.objects.update_or_create(
        user=user,
        defaults={"goal": goal, "intensity": intensity, "diet_type": diet_type},
    )
    MedicalHistory.objects.update_or_create(
        user=user,
        defaults={"health_condition": health_condition},
    )
    return JsonResponse({"status": "success"})


@csrf_exempt
def plan_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"status": "failed", "message": "Invalid JSON payload"}, status=400)

    username = str(data.get("username", "")).strip()
    if not username:
        return JsonResponse({"status": "failed", "message": "Username is required"}, status=400)
    try:
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        return JsonResponse({"status": "failed", "message": "User not found"}, status=404)

    latest_health = HealthRecord.objects.filter(user=user).order_by("-record_date").first()
    latest_activity = Activity.objects.filter(user=user).order_by("-record_date").first()
    pref_db = UserPreference.objects.filter(user=user).first()
    pref = pref_db or infer_preference_for_user(user, latest_health, latest_activity)
    condition = (
        MedicalHistory.objects.filter(user=user).first().health_condition
        if MedicalHistory.objects.filter(user=user).exists()
        else "none"
    )
    goal = normalize_goal(pref.goal)
    intensity = normalize_intensity(pref.intensity)
    workout_rows = WORKOUT_LIBRARY.get(goal, WORKOUT_LIBRARY["maintain_fitness"]).get(intensity, WORKOUT_LIBRARY["maintain_fitness"]["medium"])
    user_weight = float(latest_health.weight_kg) if latest_health else 70.0

    exercises = []
    schedule_events = []
    day_to_index = {
        "Sunday": 0,
        "Monday": 1,
        "Tuesday": 2,
        "Wednesday": 3,
        "Thursday": 4,
        "Friday": 5,
        "Saturday": 6,
    }
    for idx, (day_name, title, detail, duration) in enumerate(workout_rows):
        exercises.append(
            {
                "name": title,
                "subtitle": detail,
                "sets": 3 if duration >= 45 else 2,
                "reps": "12 repetitions" if "Cardio" not in title else "30 minutes",
                "rest": "60 Seconds",
                "weight": f"{round(float(user_weight), 1)} kg",
                "calories": int(max(80, min(420, duration * 5.2))),
                "status": "Not Started",
            }
        )
        day_index = day_to_index.get(day_name, idx % 7)
        hour = 6 + (idx % 5)
        minute = 30 if idx % 2 == 0 else 0
        schedule_events.append(
            {
                "title": title,
                "day": day_index,
                "hour": hour,
                "minute": minute,
                "duration": duration,
                "category": "Workout",
                "tone": "highlight" if idx == 0 else ("orange" if idx == 4 else ""),
            }
        )

    diet = diet_plan_text(pref.diet_type)
    restrictions = diet_restrictions(condition)
    warnings = medical_warnings(condition)
    special_pool = diet.get("specials", [])
    special_meal = special_pool[date.today().weekday() % len(special_pool)] if special_pool else "Balanced protein meal with fiber-rich vegetables."

    return JsonResponse(
        {
            "status": "success",
            "has_preference": bool(pref_db),
            "goal": goal,
            "intensity": intensity,
            "diet_type": pref.diet_type,
            "medical_history": condition,
            "exercise_plan": exercises,
            "schedule_events": schedule_events,
            "diet_plan": diet,
            "today_special_meal": special_meal,
            "diet_restrictions": restrictions,
            "medical_warnings": warnings,
        }
    )


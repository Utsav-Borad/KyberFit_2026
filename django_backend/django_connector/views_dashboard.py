import json
from datetime import date, timedelta

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from backend.analytics.activity_analysis import DashboardAnalyzer
from .models import Activity, HealthRecord, User
from .views_shared import derive_input_flags


def _save_graph(fig, out_path):
    fig.tight_layout()
    fig.savefig(out_path, bbox_inches="tight")
    plt.close(fig)


@csrf_exempt
def dashboard_api(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST required"}, status=400)

    data = json.loads(request.body)
    username = data.get("username")

    try:
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        return JsonResponse({"error": "User not found"}, status=404)

    health = list(HealthRecord.objects.filter(user=user).order_by("record_date"))
    activity = list(Activity.objects.filter(user=user).order_by("record_date"))
    input_flags = derive_input_flags(health, activity)

    dashboard = DashboardAnalyzer(health, activity)
    latest_health = health[-1] if health else None
    latest_activity = activity[-1] if activity else None
    latest_valid_health = health[-1] if health else None

    health_by_day = {h.record_date: h for h in health}
    activity_by_day = {a.record_date: a for a in activity}
    all_recorded_dates = sorted(set(health_by_day.keys()) | set(activity_by_day.keys()))
    day_axis = all_recorded_dates[-7:]
    if len(day_axis) < 7:
        today = date.today()
        if not day_axis:
            day_axis = [today - timedelta(days=i) for i in range(6, -1, -1)]
        else:
            pad_count = 7 - len(day_axis)
            anchor = day_axis[0]
            pad = [anchor - timedelta(days=i) for i in range(pad_count, 0, -1)]
            day_axis = pad + day_axis

    labels = [d.strftime("%a") for d in day_axis]
    steps = [int(activity_by_day[d].daily_steps) if d in activity_by_day else 0 for d in day_axis]
    sleep_hours = [float(health_by_day[d].sleep_hours) if d in health_by_day else 0 for d in day_axis]
    stress_values = [int(health_by_day[d].stress_level) if d in health_by_day else 0 for d in day_axis]
    heart_series = [int(activity_by_day[d].avg_heart_rate) if d in activity_by_day else 0 for d in day_axis]

    valid_sleep = [v for v in sleep_hours if v > 0]
    valid_stress = [v for v in stress_values if v > 0]
    valid_steps = [v for v in steps if v > 0]
    hydration_series = [float(health_by_day[d].hydration_level) if d in health_by_day else 0 for d in day_axis]
    valid_hydration = [v for v in hydration_series if v > 0]

    heart_samples = [a.avg_heart_rate for a in activity if (a.avg_heart_rate or 0) > 0]
    calorie_samples = [a.calories_burned for a in activity if (a.calories_burned or 0) > 0]
    latest_valid_heart = heart_samples[-1] if heart_samples else None
    latest_valid_calories = calorie_samples[-1] if calorie_samples else None

    graphs_dir = settings.MEDIA_ROOT / "graphs"
    graphs_dir.mkdir(parents=True, exist_ok=True)

    steps_graph_name = f"steps_{user.participant_id}.png"
    sleep_graph_name = f"sleep_{user.participant_id}.png"
    stress_graph_name = f"stress_{user.participant_id}.png"

    x = np.arange(7)
    fig1, ax1 = plt.subplots(figsize=(8, 3.2), dpi=130)
    fig1.patch.set_facecolor("#2f3237")
    ax1.set_facecolor("#2f3237")
    ax1.bar(x, steps, color="#a7b84d", alpha=0.88, width=0.55)
    if np.any(np.array(steps) > 0):
        z = np.polyfit(x, steps, 2)
        p = np.poly1d(z)
        xp = np.linspace(0, 6, 100)
        ax1.plot(xp, p(xp), color="#f48d4f", linewidth=2.2)
    ax1.set_xticks(x, labels, color="#e8edf1")
    ax1.tick_params(axis="y", colors="#c8d0d6")
    ax1.grid(axis="y", color="#5d6670", alpha=0.25)
    for s in ax1.spines.values():
        s.set_visible(False)
    _save_graph(fig1, graphs_dir / steps_graph_name)

    x2 = np.arange(7)
    fig2, ax2 = plt.subplots(figsize=(8, 3.2), dpi=130)
    fig2.patch.set_facecolor("#2f3237")
    ax2.set_facecolor("#2f3237")
    ax2.plot(x2, sleep_hours, color="#18c7a0", linewidth=2.5, marker="o")
    ax2.fill_between(x2, sleep_hours, color="#18c7a0", alpha=0.16)
    ax2.set_xticks(x2, labels, color="#e8edf1")
    ax2.tick_params(axis="y", colors="#c8d0d6")
    ax2.grid(axis="y", color="#5d6670", alpha=0.25)
    for s in ax2.spines.values():
        s.set_visible(False)
    _save_graph(fig2, graphs_dir / sleep_graph_name)

    x3 = np.arange(7)
    fig3, ax3 = plt.subplots(figsize=(8, 3.2), dpi=130)
    fig3.patch.set_facecolor("#2f3237")
    ax3.set_facecolor("#2f3237")
    ax3.plot(x3, stress_values, color="#f48d4f", linewidth=2.5, marker="o")
    ax3.fill_between(x3, stress_values, color="#f48d4f", alpha=0.2)
    ax3.set_ylim(0, 10)
    ax3.set_xticks(x3, labels, color="#e8edf1")
    ax3.tick_params(axis="y", colors="#c8d0d6")
    ax3.grid(axis="y", color="#5d6670", alpha=0.25)
    for s in ax3.spines.values():
        s.set_visible(False)
    _save_graph(fig3, graphs_dir / stress_graph_name)

    avg_sleep = round(float(np.mean(valid_sleep)), 2) if valid_sleep else 0
    avg_stress = round(float(np.mean(valid_stress)), 2) if valid_stress else 0
    total_steps = int(np.sum(steps)) if valid_steps else 0
    avg_daily_steps = int(round(float(np.mean(valid_steps)))) if valid_steps else 0
    avg_hydration = round(float(np.mean(valid_hydration)), 1) if valid_hydration else 0
    total_distance_km = round(total_steps * 0.000762, 2) if total_steps else 0
    workout_days_completed = sum(
        1 for d in day_axis
        if d in activity_by_day and (
            float(activity_by_day[d].duration_min or 0) > 0
            or int(activity_by_day[d].daily_steps or 0) > 0
        )
    )
    workout_completion_pct = int(round((workout_days_completed / 7) * 100))

    all_step_records = [int(a.daily_steps or 0) for a in activity if (a.daily_steps or 0) > 0]
    recent_sum = int(np.sum(all_step_records[-7:])) if all_step_records else 0
    prev_sum = int(np.sum(all_step_records[-14:-7])) if len(all_step_records) > 7 else 0
    step_change_pct = 0
    if prev_sum > 0:
        step_change_pct = int(round(((recent_sum - prev_sum) / prev_sum) * 100))
    has_sleep_data = bool(valid_sleep)
    has_stress_data = bool(valid_stress)
    has_activity_data = bool(valid_steps)

    sleep_quality = None
    sleep_trend = None
    if has_sleep_data:
        sleep_quality = int(max(0, min(100, round((avg_sleep / 8.0) * 100))))
        if len(valid_sleep) >= 2:
            prev_sleep = float(valid_sleep[-2])
            curr_sleep = float(valid_sleep[-1])
            sleep_trend = int(round(((curr_sleep - prev_sleep) / prev_sleep) * 100))

    health_score = 0
    if latest_valid_health and has_sleep_data and has_stress_data:
        bmi = float(latest_valid_health.bmi)
        bmi_score = max(0.0, 100.0 - abs(bmi - 22.0) * 7.0)
        sleep_score = max(0.0, min(100.0, (avg_sleep / 8.0) * 100.0))
        stress_score = max(0.0, min(100.0, 100.0 - (avg_stress * 10.0)))
        hydration_score = max(0.0, min(100.0, (avg_hydration / 3.0) * 100.0))
        step_score = max(0.0, min(100.0, (avg_daily_steps / 8000.0) * 100.0)) if avg_daily_steps else 0.0
        activity_score = (0.5 * step_score) + (0.5 * workout_completion_pct)
        health_score = int(round(
            (0.22 * sleep_score)
            + (0.22 * stress_score)
            + (0.18 * bmi_score)
            + (0.18 * hydration_score)
            + (0.20 * activity_score)
        ))

    stress_label = None
    if has_stress_data:
        stress_label = "Low Stress"
        if avg_stress > 6:
            stress_label = "High Stress"
        elif avg_stress > 3:
            stress_label = "Moderate Stress"

    return JsonResponse(
        {
            "latest_bmi": latest_health.bmi if latest_health else 0,
            "avg_sleep": avg_sleep if has_sleep_data else None,
            "avg_stress": avg_stress if has_stress_data else None,
            "total_steps": total_steps if has_activity_data else None,
            "avg_daily_steps": avg_daily_steps if has_activity_data else None,
            "total_distance_km": total_distance_km if has_activity_data else None,
            "step_change_pct": step_change_pct if has_activity_data else None,
            "avg_hydration": avg_hydration if valid_hydration else None,
            "hydration_series": hydration_series,
            "sleep_quality": sleep_quality,
            "sleep_trend": sleep_trend,
            "health_score": health_score,
            "workout_days_completed": workout_days_completed,
            "workout_completion_pct": workout_completion_pct,
            "stress_label": stress_label,
            "active_users": User.objects.count(),
            "latest_heart": latest_valid_heart,
            "latest_calories": latest_valid_calories,
            "labels": labels,
            "steps_series": steps,
            "sleep_series": sleep_hours,
            "stress_series": stress_values,
            "heart_series": heart_series,
            "steps_graph": settings.MEDIA_URL + "graphs/" + steps_graph_name,
            "sleep_graph": settings.MEDIA_URL + "graphs/" + sleep_graph_name,
            "stress_graph": settings.MEDIA_URL + "graphs/" + stress_graph_name,
            "has_any_input_data": input_flags["has_any_input"],
            "has_health_input_data": input_flags["has_health_input"],
            "has_activity_input_data": input_flags["has_activity_input"],
            "is_onboarding": input_flags["is_onboarding"],
        }
    )


from datetime import date


def derive_input_flags(health_records, activity_records):
    has_health_input = any(
        (float(h.sleep_hours or 0) > 0)
        or (int(h.stress_level or 0) > 0)
        or (float(h.hydration_level or 0) > 0)
        for h in health_records
    )
    has_activity_input = any(
        (int(a.daily_steps or 0) > 0)
        or (int(a.avg_heart_rate or 0) > 0)
        or (float(a.calories_burned or 0) > 0)
        for a in activity_records
    )
    has_any_input = has_health_input or has_activity_input
    has_setup_data = has_activity_input
    return {
        "has_health_input": has_health_input,
        "has_activity_input": has_activity_input,
        "has_any_input": has_any_input,
        "is_onboarding": not has_setup_data,
    }


def build_index_impact(User, Activity, HealthRecord):
    return {
        "active_users": User.objects.count(),
        "workouts_tracked": Activity.objects.count(),
        "health_records": HealthRecord.objects.count(),
        "years_growth": max(1, date.today().year - 2022),
    }


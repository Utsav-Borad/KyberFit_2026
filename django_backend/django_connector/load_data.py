import csv
from django_connector.models import User, MedicalHistory, HealthRecord, Activity
from datetime import date

def load_users():
    with open("data/users.csv") as f:
        reader = csv.DictReader(f)
        for row in reader:
            User.objects.create(
                participant_id=row["participant_id"],
                username=row["username"],
                password=row["password"],
                dob=row["dob"],
                age=row["age"],
                gender=row["gender"]
            )

def load_medical():
    with open("data/medical_history.csv") as f:
        reader = csv.DictReader(f)
        for row in reader:
            user = User.objects.get(participant_id=row["participant_id"])
            MedicalHistory.objects.create(
                user=user,
                health_condition=row["health_condition"]
            )

def load_health():
    with open("data/health_records.csv") as f:
        reader = csv.DictReader(f)
        for row in reader:
            user = User.objects.get(participant_id=row["participant_id"])
            HealthRecord.objects.create(
                user=user,
                record_date=row["date"],
                height_cm=row["height_cm"],
                weight_kg=row["weight_kg"],
                bmi=row["BMI"],
                sleep_hours=row["sleep_hours"],
                stress_level=row["stress_level"],
                hydration_level=row["hydration_level"]
            )

def load_activity():
    with open("data/activity.csv") as f:
        reader = csv.DictReader(f)
        for row in reader:
            user = User.objects.get(participant_id=row["participant_id"])
            Activity.objects.create(
                user=user,
                record_date=row["date"],
                activity_type=row["activity_type"],
                duration_min=row["duration_min"],
                intensity=row["intensity"],
                calories_burned=row["calories_burned"],
                daily_steps=row["daily_steps"],
                avg_heart_rate=row["avg_heart_rate"]
            )

def run():
    load_users()
    load_medical()
    load_health()
    load_activity()

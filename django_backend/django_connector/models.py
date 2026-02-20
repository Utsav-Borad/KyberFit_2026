from django.db import models

class User(models.Model):
    participant_id = models.IntegerField(primary_key=True)
    username = models.CharField(max_length=50, unique=True)
    password = models.CharField(max_length=100)
    dob = models.DateField()
    age = models.IntegerField()
    gender = models.CharField(max_length=1)

    def __str__(self):
        return self.username


class MedicalHistory(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    health_condition = models.CharField(max_length=100)


class UserPreference(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    goal = models.CharField(max_length=40, default="maintain_fitness")
    intensity = models.CharField(max_length=10, default="medium")
    diet_type = models.CharField(max_length=20, default="Vegetarian")
    updated_at = models.DateTimeField(auto_now=True)


class HealthRecord(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    record_date = models.DateField()
    height_cm = models.FloatField()
    weight_kg = models.FloatField()
    bmi = models.FloatField()
    sleep_hours = models.FloatField()
    stress_level = models.IntegerField()
    hydration_level = models.FloatField()

    class Meta:
        unique_together = ('user', 'record_date')


class Activity(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    record_date = models.DateField()
    activity_type = models.CharField(max_length=50)
    duration_min = models.FloatField()
    intensity = models.CharField(max_length=10)
    calories_burned = models.FloatField()
    daily_steps = models.IntegerField()
    avg_heart_rate = models.IntegerField()

import numpy as np

class DashboardAnalyzer:
    def __init__(self, health_records, activities):
        self.health = health_records
        self.activities = activities

    def average_sleep(self):
        sleep = np.array([r.sleep_hours for r in self.health])
        return round(np.mean(sleep), 2) if len(sleep) else 0

    def average_stress(self):
        stress = np.array([r.stress_level for r in self.health])
        return round(np.mean(stress), 2) if len(stress) else 0

    def total_steps_last_7_days(self):
        steps = np.array([a.daily_steps for a in self.activities[-7:]])
        return int(np.sum(steps)) if len(steps) else 0

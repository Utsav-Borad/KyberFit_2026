import numpy as np

class SleepAnalyzer:
    """
    Sleep quality analytics
    """

    def __init__(self, sleep_hours):
        self.sleep_hours = np.array(sleep_hours)

    def average_sleep(self):
        return round(np.mean(self.sleep_hours), 2)

    def sleep_quality(self):
        avg = self.average_sleep()
        if avg >= 7:
            return "Good"
        elif avg >= 5:
            return "Average"
        else:
            return "Poor"

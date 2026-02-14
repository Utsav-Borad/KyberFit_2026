class StressAnalyzer:
    """
    Stress analysis using stack-based logic
    """

    def __init__(self):
        self.stack = []

    def add_response(self, score):
        if not (1 <= score <= 10):
            raise ValueError("Stress score must be between 1 and 10")
        self.stack.append(score)

    def calculate_stress_level(self):
        if not self.stack:
            return 0

        avg = sum(self.stack) / len(self.stack)
        return round(avg, 2)

    def stress_label(self):
        avg = self.calculate_stress_level()
        if avg <= 3:
            return "Low Stress"
        elif avg <= 6:
            return "Moderate Stress"
        else:
            return "High Stress"

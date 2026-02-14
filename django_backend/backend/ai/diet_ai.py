from backend.data_structures.diet_library import DIET_LIBRARY
from backend.exceptions.validation_errors import InvalidUserDataError

class DietPlanner:
    """
    Rule-Based AI Diet Planner (Multi-goal)
    """

    def __init__(self, goal, health_condition):
        self.goal = goal.lower()
        self.health_condition = health_condition.lower()

        if self.goal not in DIET_LIBRARY:
            raise InvalidUserDataError("Invalid fitness goal")

    def _score_food(self, food):
        """
        AI scoring based on goal + medical condition
        """
        score = 0

        # GOAL-BASED LOGIC
        if self.goal == "weight_loss":
            score += max(0, 500 - food["cal"])     # lower calories preferred
            score += food["protein"] * 5

        elif self.goal == "weight_gain":
            score += food["cal"] * 0.5             # higher calories preferred
            score += food["protein"] * 3

        elif self.goal == "muscle_gain":
            score += food["protein"] * 20          # protein dominant
            score += food["cal"] * 0.2

        # MEDICAL PENALTIES
        if self.health_condition == "heart" and food["cal"] > 450:
            score -= 200
        if self.health_condition == "sugar" and food["cal"] > 400:
            score -= 250
        if self.health_condition == "bp" and food["cal"] > 500:
            score -= 150

        return score

    def generate_plan(self):
        plan = DIET_LIBRARY[self.goal]
        final_plan = {}

        for meal, foods in plan.items():
            ranked_foods = sorted(
                foods,
                key=lambda f: self._score_food(f),
                reverse=True
            )

            # Pick best 2 foods per meal
            final_plan[meal] = [f["food"] for f in ranked_foods[:2]]

        return final_plan

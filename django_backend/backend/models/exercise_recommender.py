from abc import ABC, abstractmethod

class ExerciseBase(ABC):
    """
    Abstract base class for exercise recommendation
    """

    @abstractmethod
    def recommend(self):
        pass

from backend.data_structures.exercise_library import EXERCISE_LIBRARY, MEDICAL_RESTRICTIONS
from backend.exceptions.validation_errors import InvalidUserDataError

class ExerciseRecommender(ExerciseBase):
    """
    Recommends exercises based on user profile
    """

    def __init__(self, goal, intensity, health_condition):
        self.goal = goal.lower()
        self.intensity = intensity.lower()
        self.health_condition = health_condition.lower()

    def recommend(self):
        if self.goal not in EXERCISE_LIBRARY:
            raise InvalidUserDataError("Invalid fitness goal")

        exercises = EXERCISE_LIBRARY[self.goal][self.intensity]

        # Apply medical restrictions
        if self.health_condition != "none":
            restricted = MEDICAL_RESTRICTIONS.get(self.health_condition, set())
            exercises = exercises - restricted

        return list(exercises)

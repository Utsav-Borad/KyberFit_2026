# Exercise library using dictionary + sets (Data Structures)

EXERCISE_LIBRARY = {
    "weight_loss": {
        "low": {"Walking", "Yoga", "Cycling"},
        "medium": {"Jogging", "HIIT", "Zumba"},
        "high": {"Running", "CrossFit", "Skipping"}
    },
    "muscle_gain": {
        "low": {"Resistance Band", "Bodyweight Squats"},
        "medium": {"Push-ups", "Pull-ups", "Dumbbell Curls"},
        "high": {"Deadlifts", "Bench Press", "Squats"}
    },
    "weight_gain": {
        "low": {"Yoga", "Stretching"},
        "medium": {"Light Weight Training"},
        "high": {"Heavy Weight Training"}
    }
}

# Exercises NOT allowed for medical conditions
MEDICAL_RESTRICTIONS = {
    "heart": {"Running", "HIIT", "CrossFit"},
    "bp": {"HIIT", "Deadlifts"},
    "sugar": {"High Intensity Cardio"},
    "pregnant": {"HIIT", "Deadlifts", "Running"},
    "injury": {"Squats", "Deadlifts"}
}
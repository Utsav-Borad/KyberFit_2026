# Diet options using dictionary + list (Data Structures)
DIET_LIBRARY = {
    "weight_loss": {
        "breakfast": [
            {"food": "Oats with fruits", "cal": 250, "protein": 8},
            {"food": "Boiled eggs", "cal": 300, "protein": 12}
        ],
        "mid_morning": [
            {"food": "Apple", "cal": 80, "protein": 0},
            {"food": "Green tea", "cal": 5, "protein": 0}
        ],
        "lunch": [
            {"food": "Grilled chicken salad", "cal": 350, "protein": 30},
            {"food": "Brown rice + veggies", "cal": 400, "protein": 10}
        ],
        "evening": [
            {"food": "Roasted nuts", "cal": 200, "protein": 6},
            {"food": "Fruit smoothie", "cal": 180, "protein": 4}
        ],
        "dinner": [
            {"food": "Soup", "cal": 150, "protein": 5},
            {"food": "Steamed vegetables", "cal": 120, "protein": 4}
        ]
    },

    "weight_gain": {
        "breakfast": [
            {"food": "Paratha + curd", "cal": 450, "protein": 12},
            {"food": "Banana milkshake", "cal": 500, "protein": 10}
        ],
        "mid_morning": [
            {"food": "Dry fruits", "cal": 300, "protein": 8},
            {"food": "Peanut chikki", "cal": 280, "protein": 6}
        ],
        "lunch": [
            {"food": "Rice + dal + ghee", "cal": 600, "protein": 15},
            {"food": "Chicken curry", "cal": 550, "protein": 35}
        ],
        "evening": [
            {"food": "Fruit juice", "cal": 250, "protein": 2},
            {"food": "Cheese sandwich", "cal": 400, "protein": 12}
        ],
        "dinner": [
            {"food": "Paneer curry + roti", "cal": 550, "protein": 25},
            {"food": "Vegetable pulao", "cal": 500, "protein": 10}
        ]
    },

    "muscle_gain": {
        "breakfast": [
            {"food": "Egg omelette", "cal": 350, "protein": 25},
            {"food": "Peanut butter toast", "cal": 400, "protein": 15}
        ],
        "mid_morning": [
            {"food": "Protein shake", "cal": 300, "protein": 30},
            {"food": "Banana", "cal": 120, "protein": 1}
        ],
        "lunch": [
            {"food": "Chicken breast + rice", "cal": 600, "protein": 40},
            {"food": "Paneer curry", "cal": 550, "protein": 30}
        ],
        "evening": [
            {"food": "Boiled eggs", "cal": 280, "protein": 18},
            {"food": "Greek yogurt", "cal": 200, "protein": 15}
        ],
        "dinner": [
            {"food": "Fish curry", "cal": 450, "protein": 35},
            {"food": "Dal + chapati", "cal": 400, "protein": 20}
        ]
    }
}

# Foods restricted for medical conditions
MEDICAL_DIET_RESTRICTIONS = {
    "heart": ["Butter", "Fried food"],
    "bp": ["Salt", "Pickles"],
    "sugar": ["Sugar", "Sweet desserts"],
    "pregnant": ["Raw eggs", "Alcohol"],
    "none": []
}

import numpy as np
import matplotlib.pyplot as plt

class BMIAnalyzer:
    def __init__(self, weights, heights):
        self.weights = np.array(weights)
        self.heights = np.array(heights) / 100  # cm → meters

    def calculate_bmi(self):
        bmi_values = self.weights / (self.heights ** 2)
        return np.round(bmi_values, 2)

    def bmi_category(self, bmi):
        if bmi < 18.5:
            return "Underweight"
        elif bmi < 25:
            return "Normal"
        elif bmi < 30:
            return "Overweight"
        else:
            return "Obese"

    def plot_bmi_trend(self, dates, save_path):
        bmi = self.calculate_bmi()
        plt.figure(figsize=(8, 4))
        plt.plot(dates, bmi, marker='o')
        plt.title("BMI Trend Over Time")
        plt.xlabel("Date")
        plt.ylabel("BMI")
        plt.grid(True)
        plt.tight_layout()
        plt.savefig(save_path)
        plt.close()
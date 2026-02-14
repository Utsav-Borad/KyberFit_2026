fetch("http://127.0.0.1:8000/dashboard/", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    username: localStorage.getItem("username")
  })
})
.then(res => res.json())
.then(data => {
  document.getElementById("bmi").innerText =
    "Latest BMI: " + data.latest_bmi;

  document.getElementById("sleep").innerText =
    "Average Sleep: " + data.avg_sleep + " hrs";

  document.getElementById("stress").innerText =
    "Average Stress: " + data.avg_stress;

  document.getElementById("steps").innerText =
    "Steps (7 days): " + data.total_steps;

  document.getElementById("bmiGraph").src =
    "http://127.0.0.1:8000" + data.graph;
});

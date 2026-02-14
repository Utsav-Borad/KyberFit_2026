fetch("http://127.0.0.1:8000/diet/", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    username: localStorage.getItem("username"),
    goal: "muscle_gain"   // change dynamically later
  })
})
.then(res => res.json())
.then(data => {
  const container = document.getElementById("dietPlan");
  container.innerHTML = "";

  for (const meal in data.diet_plan) {
    container.innerHTML += `<h4>${meal.toUpperCase()}</h4><ul>`;
    data.diet_plan[meal].forEach(food => {
      container.innerHTML += `<li>${food}</li>`;
    });
    container.innerHTML += `</ul>`;
  }
});

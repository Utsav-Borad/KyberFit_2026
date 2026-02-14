fetch("http://127.0.0.1:8000/exercises/", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    username: localStorage.getItem("username"),
    goal: "weight_loss",
    intensity: "medium"
  })
})

let signupData = {};

// RESET STEPS WHEN MODAL OPENS
document.addEventListener("DOMContentLoaded", () => {
  const signupModal = document.getElementById("signupModal");

  signupModal.addEventListener("show.bs.modal", () => {
    document.getElementById("step1").classList.remove("d-none");
    document.getElementById("step2").classList.add("d-none");

    document.getElementById("step1Error").innerText = "";
    document.getElementById("step2Error").innerText = "";
  });
});

// STEP 1 → STEP 2
function goToStep2(){
  const u = suUsername.value.trim();
  const p = suPassword.value;
  const c = suConfirm.value;

  step1Error.innerText = "";

  if(!u || !p || !c){
    step1Error.innerText = "All fields are required";
    return;
  }

  if(p !== c){
    step1Error.innerText = "Passwords do not match";
    return;
  }

  signupData.username = u;
  signupData.password = p;

  document.getElementById("step1").classList.add("d-none");
  document.getElementById("step2").classList.remove("d-none");
}

// FINAL SIGNUP
function signup(){
  step2Error.innerText = "";

  if(!age.value || !gender.value || !dob.value || !height.value || !weight.value){
    step2Error.innerText = "Please fill all details";
    return;
  }

  const payload = {
    username: signupData.username,
    password: signupData.password,
    age: age.value,
    gender: gender.value,
    dob: dob.value,
    height: height.value,
    weight: weight.value
  };

  fetch("YOUR_SIGNUP_API_URL",{
    method:"POST",
    headers:{ "Content-Type":"application/json" },
    body:JSON.stringify(payload)
  })
  .then(res=>res.json())
  .then(data=>{
    if(data.success){
      window.location.href = "dashboard.html";
    }else{
      step2Error.innerText = data.message || "Signup failed";
    }
  });
}

// LOGIN
function login(){
  loginError.innerText = "";

  if(!loginUsername.value || !loginPassword.value){
    loginError.innerText = "Enter username and password";
    return;
  }

  fetch("YOUR_LOGIN_API_URL",{
    method:"POST",
    headers:{ "Content-Type":"application/json" },
    body:JSON.stringify({
      username: loginUsername.value,
      password: loginPassword.value
    })
  })
  .then(res=>res.json())
  .then(data=>{
    if(data.success){
      window.location.href = "dashboard.html";
    }else{
      loginError.innerText = data.message || "Invalid credentials";
    }
  });
}

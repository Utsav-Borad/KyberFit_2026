function initExerciseFilters(){
  const searchInput = document.getElementById('exSearch');
  const statusSelect = document.getElementById('exStatusFilter');
  if(!searchInput || !statusSelect) return;

  const applyFilters = () => {
    const rows = Array.from(document.querySelectorAll('.exercise-table tbody tr'));
    const q = searchInput.value.trim().toLowerCase();
    const status = statusSelect.value;

    rows.forEach((row) => {
      const firstCell = row.querySelector('td');
      const nameText = firstCell ? firstCell.textContent.toLowerCase() : '';
      const badge = row.querySelector('.st');
      const rowStatus = normalizeStatus(badge ? badge.textContent : '');
      const searchMatch = !q || nameText.includes(q);
      const statusMatch = status === 'all' || rowStatus === status;
      row.style.display = (searchMatch && statusMatch) ? '' : 'none';
    });
  };

  if(!searchInput.dataset.bound){
    searchInput.addEventListener('input', applyFilters);
    searchInput.dataset.bound = '1';
  }
  if(!statusSelect.dataset.bound){
    statusSelect.addEventListener('change', applyFilters);
    statusSelect.dataset.bound = '1';
  }
  applyFilters();
}

function openOnboardingModal(){
  const modalEl = document.getElementById('onboardingModal');
  if(!modalEl) return;
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  clearOnboardingErrors();
  initActivityTypeOptions();
  modal.show();
}

function openGoalSetupModal(){
  const modalEl = document.getElementById('goalSetupModal');
  if(!modalEl) return;
  const savedGoal = localStorage.getItem(goalStorageKey('userGoal')) || '';
  const savedIntensity = localStorage.getItem(goalStorageKey('userIntensity')) || '';
  const savedMedical = localStorage.getItem(goalStorageKey('userMedical')) || '';
  const savedDietType = localStorage.getItem(goalStorageKey('userDietType')) || '';
  const goalInput = document.getElementById('goalOnlyInput');
  const intensityInput = document.getElementById('goalIntensityInput');
  const medicalInput = document.getElementById('goalMedicalInput');
  const dietInput = document.getElementById('goalDietTypeInput');
  if(goalInput) goalInput.value = savedGoal;
  if(intensityInput) intensityInput.value = savedIntensity;
  if(medicalInput) medicalInput.value = savedMedical;
  if(dietInput) dietInput.value = savedDietType;
  document.getElementById('goalOnlyError').textContent = '';
  document.getElementById('goalIntensityError').textContent = '';
  document.getElementById('goalMedicalError').textContent = '';
  document.getElementById('goalDietTypeError').textContent = '';
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();
}

function initGoalSetupForm(){
  const form = document.getElementById('goalSetupForm');
  if(!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const goal = document.getElementById('goalOnlyInput').value;
    const intensity = document.getElementById('goalIntensityInput').value;
    const medical = document.getElementById('goalMedicalInput').value;
    const dietType = document.getElementById('goalDietTypeInput').value;
    const goalErr = document.getElementById('goalOnlyError');
    const intensityErr = document.getElementById('goalIntensityError');
    const medicalErr = document.getElementById('goalMedicalError');
    const dietTypeErr = document.getElementById('goalDietTypeError');
    goalErr.textContent = '';
    intensityErr.textContent = '';
    medicalErr.textContent = '';
    dietTypeErr.textContent = '';
    let hasErr = false;
    if(!goal){
      goalErr.textContent = 'Please select a goal.';
      hasErr = true;
    }
    if(!intensity){
      intensityErr.textContent = 'Please select an intensity.';
      hasErr = true;
    }
    if(!medical){
      medicalErr.textContent = 'Please select medical history.';
      hasErr = true;
    }
    if(!dietType){
      dietTypeErr.textContent = 'Please select diet type.';
      hasErr = true;
    }
    if(hasErr) return;
    const username = localStorage.getItem('username');
    if(!username){
      medicalErr.textContent = 'Login required. Please login again.';
      return;
    }

    fetch(window.location.origin + '/plan-setup/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username,
        goal,
        intensity,
        diet_type: dietType,
        health_condition: medical
      })
    })
    .then(async (res) => {
      const payload = await res.json();
      if(!res.ok || payload.status !== 'success'){
        medicalErr.textContent = payload.message || 'Unable to save medical history.';
        return;
      }
      localStorage.setItem(goalStorageKey('goalConfigured'), 'true');
      localStorage.setItem(goalStorageKey('userGoal'), goal);
      localStorage.setItem(goalStorageKey('userIntensity'), intensity);
      localStorage.setItem(goalStorageKey('userMedical'), medical);
      localStorage.setItem(goalStorageKey('userDietType'), dietType);
      const modalEl = document.getElementById('goalSetupModal');
      if(modalEl){
        bootstrap.Modal.getOrCreateInstance(modalEl).hide();
      }
      loadData();
    })
    .catch(() => {
      medicalErr.textContent = 'Network/server error while saving medical history.';
    });
  });
}

function clearOnboardingErrors(){
  document.querySelectorAll('.field-error').forEach((el) => { el.textContent = ''; });
  const global = document.getElementById('onboardingGlobalError');
  if(global) global.textContent = '';
}

async function initActivityTypeOptions(){
  const select = document.getElementById('obActivityType');
  if(!select) return;
  const currentValue = select.value;
  try{
    const res = await fetch(window.location.origin + '/activity-options/');
    const data = await res.json();
    if(!res.ok || data.status !== 'success' || !Array.isArray(data.options)) return;
    select.innerHTML = '<option value="">Select today\'s activity</option>';
    data.options.forEach((opt) => {
      const option = document.createElement('option');
      option.value = opt;
      option.textContent = opt;
      select.appendChild(option);
    });
    if(currentValue){
      select.value = currentValue;
    }
  }catch(err){
    // Keep current options when API is unavailable.
  }
}

function setOnboardingError(name, message){
  const slot = document.querySelector(`.field-error[data-error-for="${name}"]`);
  if(slot) slot.textContent = message;
}

function validateOnboardingForm(payload){
  const errors = {};
  if(!payload.activity_type) errors.activity_type = 'Please select activity type.';
  if(!['low','medium','high'].includes(payload.intensity)) errors.intensity = 'Select valid intensity.';

  const duration = Number(payload.duration_min);
  if(Number.isNaN(duration) || duration < 5 || duration > 240) errors.duration_min = 'Enter 5 to 240 minutes.';

  const steps = Number(payload.daily_steps);
  if(Number.isNaN(steps) || steps < 0 || steps > 150000) errors.daily_steps = 'Enter 0 to 150000.';

  const heart = Number(payload.avg_heart_rate);
  if(Number.isNaN(heart) || heart < 30 || heart > 220) errors.avg_heart_rate = 'Enter 30 to 220 bpm.';

  const calories = Number(payload.calories_burned);
  if(Number.isNaN(calories) || calories < 0 || calories > 5000) errors.calories_burned = 'Enter 0 to 5000.';

  const sleep = Number(payload.sleep_hours);
  if(Number.isNaN(sleep) || sleep < 0 || sleep > 16) errors.sleep_hours = 'Enter 0 to 16 hours.';

  const hydration = Number(payload.hydration_level);
  if(Number.isNaN(hydration) || hydration < 0 || hydration > 8) errors.hydration_level = 'Enter 0 to 8 liters.';

  return errors;
}

async function submitOnboardingForm(e){
  e.preventDefault();
  clearOnboardingErrors();

  const username = localStorage.getItem('username');
  if(!username){
    const global = document.getElementById('onboardingGlobalError');
    if(global) global.textContent = 'Login required. Please login again.';
    return;
  }

  const payload = {
    username,
    activity_type: document.getElementById('obActivityType').value.trim(),
    intensity: document.getElementById('obIntensity').value.trim(),
    duration_min: document.getElementById('obDuration').value.trim(),
    daily_steps: document.getElementById('obSteps').value.trim(),
    avg_heart_rate: document.getElementById('obHeart').value.trim(),
    calories_burned: document.getElementById('obCalories').value.trim(),
    sleep_hours: document.getElementById('obSleep').value.trim(),
    hydration_level: document.getElementById('obHydration').value.trim()
  };

  const clientErrors = validateOnboardingForm(payload);
  if(Object.keys(clientErrors).length){
    Object.entries(clientErrors).forEach(([k,v]) => setOnboardingError(k,v));
    return;
  }

  const btn = document.getElementById('onboardingSaveBtn');
  if(btn) btn.disabled = true;
  try{
    const res = await fetch(window.location.origin + '/complete-onboarding/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if(!res.ok || data.status !== 'success'){
      const err = data.errors || {};
      if(Object.keys(err).length){
        Object.entries(err).forEach(([k,v]) => setOnboardingError(k, v));
      }else{
        const global = document.getElementById('onboardingGlobalError');
        if(global) global.textContent = data.message || 'Unable to save data.';
      }
      return;
    }
    localStorage.setItem('isNewUser', 'false');
    const modalEl = document.getElementById('onboardingModal');
    if(modalEl){
      const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
      modal.hide();
    }
    await loadData();
  }catch(err){
    const global = document.getElementById('onboardingGlobalError');
    if(global) global.textContent = 'Network/server error. Please try again.';
  }finally{
    if(btn) btn.disabled = false;
  }
}

async function loadData(){
  const username=localStorage.getItem('username');
  if(!username) return;

  try{
    const [pRes,dRes,planRes] = await Promise.all([
      fetch(window.location.origin+'/profile-api/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username})}),
      fetch(window.location.origin+'/dashboard-api/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username})}),
      fetch(window.location.origin+'/plan-api/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username})})
    ]);

    if(pRes.ok){
      const p = await pRes.json();
      setText('profileName', p.username);
      setText('profileId', p.participant_id);
      setText('profileAge', p.age);
      setText('profileGender', p.gender);
      setText('profileDob', p.dob);
      setText('profileCondition', p.health_condition);
      const rawCondition = (p.health_condition || '').trim();
      const conditionText = (!rawCondition || rawCondition.toLowerCase() === 'none') ? 'None' : rawCondition;
      localStorage.setItem(goalStorageKey('userMedical'), rawCondition || 'none');
      setText('profileConditionText', conditionText);
      setText('profileHeight', p.height_cm, p.height_cm!=null?' cm':'');
      setText('profileWeight', p.weight_kg, p.weight_kg!=null?' kg':'');
      setText('profileBmi', p.bmi!=null?Number(p.bmi).toFixed(1):null);
      setText('profileSteps', p.daily_steps);
      const savedGoal = localStorage.getItem(goalStorageKey('userGoal'));
      const savedIntensity = localStorage.getItem(goalStorageKey('userIntensity'));
      if(savedGoal){
        const prettyGoal = savedGoal.replace(/_/g, ' ');
        document.getElementById('profileGoal').textContent = `Goal: ${prettyGoal} (${savedIntensity || 'custom'} intensity).`;
        document.getElementById('profileFocus').textContent = 'Goal-based planning';
      }else if(rawCondition && rawCondition.toLowerCase()!=='none'){
        document.getElementById('profileGoal').textContent = 'Goal: improve fitness while managing ' + rawCondition + '.';
        document.getElementById('profileFocus').textContent = 'Condition-aware progress';
      }else{
        document.getElementById('profileGoal').textContent = 'Goal: improve fitness with better strength, sleep and consistency.';
        document.getElementById('profileFocus').textContent = 'Build consistency';
      }
    }

    if(dRes.ok){
      const d = await dRes.json();
      const labels = Array.isArray(d.labels) ? d.labels : ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
      const stepsSeries = Array.isArray(d.steps_series) ? d.steps_series : [0,0,0,0,0,0,0];
      const sleepSeries = Array.isArray(d.sleep_series) ? d.sleep_series : [0,0,0,0,0,0,0];
      const stressSeries = Array.isArray(d.stress_series) ? d.stress_series : [0,0,0,0,0,0,0];
      const heartSeries = Array.isArray(d.heart_series) ? d.heart_series : [0,0,0,0,0,0,0];
      const hydrationSeries = Array.isArray(d.hydration_series) ? d.hydration_series : [0,0,0,0,0,0,0];

      const rawStepsData = hasPositiveSeries(stepsSeries);
      const rawSleepData = hasPositiveSeries(sleepSeries);
      const rawStressData = hasPositiveSeries(stressSeries);
      const rawHeartData = hasPositiveSeries(heartSeries);
      const rawHydrationData = hasPositiveSeries(hydrationSeries);
      const rawCalorieData = Number(d.latest_calories || 0) > 0;

      const serverOnboarding = Boolean(d.is_onboarding);
      const localNewUser = localStorage.getItem('isNewUser') === 'true';
      const isOnboarding = serverOnboarding || localNewUser;
      dashboardOnboardingState = isOnboarding;
      localStorage.setItem('isNewUser', isOnboarding ? 'true' : 'false');
      const onboardBtn = document.getElementById('heroOnboardBtn');
      if(onboardBtn){
        onboardBtn.classList.toggle('hidden', !isOnboarding);
      }
      const goalConfigured = localStorage.getItem(goalStorageKey('goalConfigured')) === 'true';

      const hasStepsData = !isOnboarding && rawStepsData;
      const hasSleepData = !isOnboarding && rawSleepData;
      const hasStressData = !isOnboarding && rawStressData;
      const hasHeartData = !isOnboarding && rawHeartData;
      const hasHydrationData = !isOnboarding && rawHydrationData;
      const hasCalorieData = !isOnboarding && rawCalorieData;
      const hasAnyInputData = hasStepsData || hasSleepData || hasStressData || hasHeartData || hasHydrationData || hasCalorieData;

      const lockGoalTabs = !goalConfigured;
      toggleLock('exerciseLock', lockGoalTabs);
      toggleLock('dietLock', lockGoalTabs);
      toggleLock('scheduleLock', lockGoalTabs);
      toggleLock('exercisePanel', !lockGoalTabs);
      toggleLock('dietPanel', !lockGoalTabs);
      toggleLock('schedulePanel', !lockGoalTabs);

      setText('dashBmi', d.latest_bmi!=null?Number(d.latest_bmi).toFixed(1):null);
      setText('dashHeart', hasHeartData && d.latest_heart!=null?Math.round(d.latest_heart):null);
      setText('dashCalories', hasCalorieData && d.latest_calories!=null?Math.round(d.latest_calories):null);
      setText('weeklySteps', hasStepsData && d.avg_daily_steps!=null?Number(d.avg_daily_steps).toLocaleString('en-US'):null);
      setText('dashSteps', hasStepsData && d.total_steps!=null?Number(d.total_steps).toLocaleString('en-US'):null);
      const avgHydration = (d.avg_hydration!=null) ? Number(d.avg_hydration) : null;
      setText('waterLiters', hasHydrationData && avgHydration!=null ? avgHydration.toFixed(1) : null, hasHydrationData ? ' L' : '');
      const waterPct = hasHydrationData && avgHydration!=null ? Math.max(0, Math.min(100, Math.round((avgHydration / 3.0) * 100))) : 0;
      document.getElementById('waterFill').style.width = waterPct + '%';
      document.getElementById('waterPercent').textContent = hasHydrationData && avgHydration!=null ? (waterPct + '%') : '--';
      const waterCard = document.getElementById('waterCard');
      if(waterCard){
        waterCard.classList.remove('low','normal','high');
        if(!hasHydrationData || avgHydration==null){
          waterCard.classList.add('normal');
        }else if(avgHydration < 2.0){
          waterCard.classList.add('low');
        }else if(avgHydration <= 3.2){
          waterCard.classList.add('normal');
        }else{
          waterCard.classList.add('high');
        }
      }
      setText('sleepMain', hasSleepData && d.avg_sleep!=null?Number(d.avg_sleep).toFixed(1):null,hasSleepData?'h':'');
      setText('sleepDetailHours', hasSleepData && d.avg_sleep!=null?Number(d.avg_sleep).toFixed(1):null,hasSleepData?'h':'');
      setText('statsBmi', d.latest_bmi!=null?Number(d.latest_bmi).toFixed(1):null);
      setText('statsSleep', hasSleepData && d.avg_sleep!=null?Number(d.avg_sleep).toFixed(1):null,hasSleepData?'h':'');
      setText('statsWeekly', hasStepsData && d.total_steps!=null?Number(d.total_steps).toLocaleString('en-US'):null);
      setText('statsDistanceKm', hasStepsData && d.total_distance_km!=null?Number(d.total_distance_km).toFixed(2):null);
      setText('statsHealthScore', hasAnyInputData && d.health_score!=null?Math.round(d.health_score):null);
      setText('statsHeart', hasHeartData && d.latest_heart!=null?Math.round(d.latest_heart):null);
      setText('statsCaloriesAvg', hasCalorieData && d.latest_calories!=null?Math.round(d.latest_calories):0);
      const changePct = hasStepsData ? Number(d.step_change_pct || 0) : 0;
      const changeEl = document.getElementById('statsChangePct');
      if(changeEl){
        changeEl.textContent = hasStepsData ? `${changePct >= 0 ? '+' : ''}${changePct}%` : '--';
        changeEl.style.color = changePct >= 0 ? '#f48d4f' : '#ff8b8b';
      }
      const scoreVal = hasAnyInputData ? Number(d.health_score || 0) : 0;
      const scoreFill = document.getElementById('statsHealthFill');
      if(scoreFill){
        scoreFill.style.width = `${Math.max(0, Math.min(100, scoreVal))}%`;
      }
      const goalRing = document.getElementById('goalRing');
      const goalPercent = document.getElementById('goalPercent');
      const goalMsg = document.getElementById('goalMessage');
      if(goalRing && goalPercent && goalMsg){
        const wkPct = hasAnyInputData ? Math.max(0, Math.min(100, Number(d.workout_completion_pct || 0))) : 0;
        const wkDays = hasAnyInputData ? Number(d.workout_days_completed || 0) : 0;
        goalRing.style.setProperty('--deg', `${wkPct * 3.6}deg`);
        goalPercent.textContent = hasAnyInputData ? `${Math.round(wkPct)}%` : '--';
        goalMsg.textContent = hasAnyInputData
          ? `${wkDays}/7 workout days completed this week.`
          : 'Add daily activity to start weekly workout completion tracking.';
      }
      const sleepEffEl = document.getElementById('statsSleepEff');
      if(sleepEffEl){
        const sleepEff = hasSleepData && d.avg_sleep!=null ? Math.round(Math.max(0, Math.min(100, (Number(d.avg_sleep)/8)*100))) : null;
        sleepEffEl.textContent = sleepEff==null ? '--' : `${sleepEff}%`;
      }
      const stressEffEl = document.getElementById('statsStressEff');
      if(stressEffEl){
        const stressEff = hasStressData && d.avg_stress!=null ? Math.round(Math.max(0, Math.min(100, 100 - (Number(d.avg_stress)*10)))) : null;
        stressEffEl.textContent = stressEff==null ? '--' : `${stressEff}%`;
      }
      setText('sleepHeartRate', hasHeartData && d.latest_heart!=null?Math.round(d.latest_heart):null);
      setText('healthScore', hasAnyInputData && d.health_score!=null?d.health_score:null);
      setText('profileHealthScore', hasAnyInputData && d.health_score!=null?d.health_score:0);
      const phf = document.getElementById('profileHealthFill');
      if(phf){
        const hs = hasAnyInputData ? Math.max(0, Math.min(100, Number(d.health_score || 0))) : 0;
        phf.style.width = `${hs}%`;
      }
      if(d.active_users!=null){
        const users = Number(d.active_users);
        document.getElementById('memberCount').textContent = users >= 1000 ? (users/1000).toFixed(1) + 'k+' : users;
      }
      if(hasSleepData && d.sleep_quality!=null){
        setText('sleepQuality', Math.round(Number(d.sleep_quality)) + '%');
        setText('sleepDetailQuality', Math.round(Number(d.sleep_quality)) + '%');
        document.getElementById('sleepQualityBadge').textContent = Number(d.sleep_quality) >= 80 ? 'Excellent' : (Number(d.sleep_quality) >= 60 ? 'Good' : 'Low');
      }else{
        setText('sleepQuality', null);
        setText('sleepDetailQuality', null);
        document.getElementById('sleepQualityBadge').textContent = '--';
      }
      if(hasSleepData && d.sleep_trend!=null){
        const trend = Math.round(Number(d.sleep_trend));
        const trendStr = (trend > 0 ? '+' : '') + trend + '%';
        setText('sleepDelta', trendStr);
        setText('sleepDetailTrend', trendStr);
        document.getElementById('sleepDelta').style.color = trend >= 0 ? '#55d3a0' : '#ff8b8b';
      }else{
        setText('sleepDelta', null);
        setText('sleepDetailTrend', null);
      }
      if(hasStressData && d.avg_stress!=null){
        const s=Number(d.avg_stress);
        const label=d.stress_label || (s<=3?'Low Stress':(s<=6?'Moderate Stress':'High Stress'));
        stressGaugeBase = Math.max(1, Math.min(10, Math.round(s)));
        setStressGauge(stressGaugeBase, s<=3 ? 'Low' : (s<=6 ? 'Moderate' : 'High'));
        setText('stressHeadline',label);
        setText('stressScore',Math.round(s) + ' / 10');
        setText('stressLabel',label);
        const meter = document.getElementById('stressMeterFill');
        if(meter){
          meter.style.width = `${Math.max(0, Math.min(100, Math.round(s)*10))}%`;
        }
        const tip = document.getElementById('stressTip');
        if(tip){
          tip.textContent = s<=3
            ? 'You are doing well. Keep your current routine and hydration level.'
            : (s<=6
              ? 'Take a 10-minute walk, do 2 minutes of deep breathing, and avoid caffeine tonight.'
              : 'Prioritize recovery: 5-minute breathing now, light stretching, and reduce screen time before sleep.');
        }
      }else{
        setText('stressHeadline','Not Tested');
        setText('stressScore','-- / 10');
        setText('stressLabel','Take the stress check to calculate your current level.');
        const meter = document.getElementById('stressMeterFill');
        if(meter) meter.style.width = '0%';
        const tip = document.getElementById('stressTip');
        if(tip) tip.textContent = 'Complete the stress test to get a personalized recovery tip.';
        stressGaugeBase = 1;
        setStressGauge(1, 'Not Tested');
      }

      if(hasStepsData){
        createStepsChart('stepsGraphImg', labels, stepsSeries);
        createStepsChart('statsStepsGraph', labels, stepsSeries);
      }else{
        setNoData('stepsGraphImg','Add activity data to view steps trend');
        setNoData('statsStepsGraph','No activity data yet');
      }
      if(hasSleepData){
        createSleepChart('sleepGraphImg', labels, sleepSeries);
        createSleepChart('sleepDetailGraph', labels, sleepSeries);
      }else{
        setNoData('sleepGraphImg','Add sleep records to view trend');
        setNoData('sleepDetailGraph','No sleep records yet');
      }
      if(hasStressData){
        createStressChart('stressGraphImg', labels, stressSeries);
        createStressChart('stressPageGraph', labels, stressSeries);
      }else{
        setNoData('stressGraphImg','Take stress check to generate graph');
        setNoData('stressPageGraph','No stress history yet');
      }
      if(hasHeartData){
        createHeartMiniChart('statsHeartMini', labels, heartSeries);
        createHeartMiniChart('sleepHeartCanvas', labels, heartSeries);
      }else{
        setNoData('statsHeartMini','No heart data yet');
        setNoData('sleepHeartCanvas','No heart data yet');
      }
      const breakdown = buildSleepBreakdown(hasSleepData && d.avg_sleep!=null ? Number(d.avg_sleep) : null);
      setText('sleepAwakeVal', formatMinutes(breakdown.awake));
      setText('sleepRemVal', formatMinutes(breakdown.rem));
      setText('sleepCoreVal', formatMinutes(breakdown.core));
      setText('sleepDeepVal', formatMinutes(breakdown.deep));
      renderSleepHistory(labels, hasSleepData ? sleepSeries : []);
      document.getElementById('sleepTodayDuration').textContent = hasSleepData && d.avg_sleep!=null ? asHoursMinutes(d.avg_sleep) : '--';
      updateSleepTimerCard(hasSleepData && d.avg_sleep!=null ? Number(d.avg_sleep) : null);
      document.getElementById('sleepRangeStart').textContent = 'Start ' + (labels[0] || '--');
      document.getElementById('sleepRangeEnd').textContent = 'End ' + (labels[labels.length - 1] || '--');
      const mealText = document.getElementById('mealText');
      if(mealText){
        const goalConfiguredNow = localStorage.getItem(goalStorageKey('goalConfigured')) === 'true';
        mealText.textContent = (isOnboarding && !goalConfiguredNow)
          ? 'Complete your profile goals to unlock personalized meals.'
          : 'Loading personalized meal...';
      }
    }
    if(planRes.ok){
      const plan = await planRes.json();
      if(plan.status === 'success'){
        const prefFromDb = !!plan.has_preference;
        if(prefFromDb){
          localStorage.setItem(goalStorageKey('goalConfigured'), 'true');
        }
        localStorage.setItem(goalStorageKey('userGoal'), plan.goal || '');
        localStorage.setItem(goalStorageKey('userIntensity'), plan.intensity || '');
        localStorage.setItem(goalStorageKey('userDietType'), plan.diet_type || '');
        localStorage.setItem(goalStorageKey('userMedical'), plan.medical_history || '');
        const goalConfiguredNow = localStorage.getItem(goalStorageKey('goalConfigured')) === 'true';
        const lockGoalTabsNow = !goalConfiguredNow;
        toggleLock('exerciseLock', lockGoalTabsNow);
        toggleLock('dietLock', lockGoalTabsNow);
        toggleLock('scheduleLock', lockGoalTabsNow);
        toggleLock('exercisePanel', !lockGoalTabsNow);
        toggleLock('dietPanel', !lockGoalTabsNow);
        toggleLock('schedulePanel', !lockGoalTabsNow);
        renderExercisePlan(plan.exercise_plan || []);
        renderDietPlan(plan.diet_plan || {});
        const restrictionEl = document.getElementById('dietRestrictions');
        if(restrictionEl){
          const lines = Array.isArray(plan.diet_restrictions) ? plan.diet_restrictions : ['None'];
          restrictionEl.textContent = lines.join(' ');
        }
        const warningEl = document.getElementById('medicalWarnings');
        if(warningEl){
          warningEl.textContent = plan.medical_warnings || 'None';
        }
        if(Array.isArray(plan.schedule_events) && plan.schedule_events.length){
          scheduleEvents = plan.schedule_events;
          renderSchedule();
        }
        const mealText = document.getElementById('mealText');
        if(mealText){
          mealText.textContent = plan.today_special_meal || 'Balanced protein meal with fiber-rich vegetables.';
        }
        initExerciseFilters();
      }
    }
  }catch(err){
    console.error('Failed loading dashboard data', err);
  }
}

buildQuiz();
initSchedule();
initExerciseFilters();
initGoalSetupForm();
initActivityTypeOptions();
const onboardingForm = document.getElementById('onboardingForm');
if(onboardingForm){
  onboardingForm.addEventListener('submit', submitOnboardingForm);
}
loadData();

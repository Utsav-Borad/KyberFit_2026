const chartRefs = {};
let dashboardOnboardingState = true;

function goalStorageKey(base){
  const username = localStorage.getItem('username') || 'guest';
  return `${base}_${username}`;
}

function destroyChart(id){
  if(chartRefs[id]){
    chartRefs[id].destroy();
    delete chartRefs[id];
  }
}

function clearNoData(id){
  const el = document.getElementById(id);
  if(!el) return;
  const wrap = el.closest('.graph-wrap');
  if(!wrap) return;
  wrap.classList.remove('no-data');
  wrap.removeAttribute('data-empty');
}

function setNoData(id, text='No data available yet'){
  destroyChart(id);
  const el = document.getElementById(id);
  if(!el) return;
  const ctx = el.getContext('2d');
  if(ctx) ctx.clearRect(0, 0, el.width, el.height);
  const wrap = el.closest('.graph-wrap');
  if(!wrap) return;
  wrap.classList.add('no-data');
  wrap.setAttribute('data-empty', text);
}

function hasPositiveSeries(arr){
  return Array.isArray(arr) && arr.some((v) => Number(v || 0) > 0);
}

function toggleLock(id, show){
  const el = document.getElementById(id);
  if(el) el.style.display = show ? '' : 'none';
}

function createStressChart(id, labels, values){
  const el = document.getElementById(id);
  if(!el) return;
  destroyChart(id);
  clearNoData(id);
  chartRefs[id] = new Chart(el, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        data: values,
        borderColor: '#f48d4f',
        backgroundColor: 'rgba(244,141,79,0.22)',
        pointRadius: 2.5,
        pointHoverRadius: 4,
        fill: true,
        tension: 0.42
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1300, easing: 'easeOutQuart' },
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#dce3ee' }, grid: { color: 'rgba(255,255,255,0.08)' } },
        y: { min: 0, max: 10, ticks: { color: '#cfd8e6' }, grid: { color: 'rgba(255,255,255,0.1)' } }
      }
    }
  });
}

function createSleepChart(id, labels, values){
  const el = document.getElementById(id);
  if(!el) return;
  destroyChart(id);
  clearNoData(id);
  chartRefs[id] = new Chart(el, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        data: values,
        borderColor: '#18c7a0',
        backgroundColor: 'rgba(24,199,160,0.2)',
        pointRadius: 2.5,
        pointHoverRadius: 4,
        fill: true,
        tension: 0.48
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1250, easing: 'easeOutQuart' },
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#dce3ee' }, grid: { color: 'rgba(255,255,255,0.08)' } },
        y: { ticks: { color: '#cfd8e6' }, grid: { color: 'rgba(255,255,255,0.1)' } }
      }
    }
  });
}

function createHeartMiniChart(id, labels, values){
  const el = document.getElementById(id);
  if(!el) return;
  destroyChart(id);
  clearNoData(id);
  const bars = values.map(v => Math.max(0, Number(v || 0)));
  chartRefs[id] = new Chart(el, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          type: 'bar',
          data: bars,
          backgroundColor: 'rgba(115,122,133,0.35)',
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: 16
        },
        {
          type: 'line',
          data: bars,
          borderColor: '#f4f7fc',
          borderWidth: 2.2,
          pointRadius: 0,
          tension: 0.45
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1200, easing: 'easeOutQuart' },
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#cfd8e6' }, grid: { display: false } },
        y: { ticks: { color: '#bfc8d8' }, grid: { color: 'rgba(255,255,255,0.08)' } }
      }
    }
  });
}

function buildSleepBreakdown(avgSleep){
  if(avgSleep == null || avgSleep <= 0){
    return { awake: null, rem: null, core: null, deep: null };
  }
  const total = Math.round(Number(avgSleep) * 60);
  const awake = Math.round(total * 0.1);
  const rem = Math.round(total * 0.24);
  const deep = Math.round(total * 0.17);
  const core = Math.max(0, total - awake - rem - deep);
  return { awake, rem, core, deep };
}

function formatMinutes(mins){
  if(!mins || mins <= 0) return '--';
  if(mins >= 60){
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m ? `${h}h ${m}m` : `${h}h`;
  }
  return `${mins}min`;
}

function createStepsChart(id, labels, values){
  const el = document.getElementById(id);
  if(!el) return;
  destroyChart(id);
  clearNoData(id);
  const maxVal = Math.max(...values, 0);
  const highlightIndex = maxVal > 0 ? values.findIndex(v => v === maxVal) : -1;
  const barColors = values.map((_, i) => i === highlightIndex ? 'rgba(168,184,78,0.95)' : 'rgba(96,100,108,0.62)');
  const barBorders = values.map((_, i) => i === highlightIndex ? 'rgba(212,227,128,0.58)' : 'rgba(140,146,158,0.22)');
  chartRefs[id] = new Chart(el, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          type: 'bar',
          data: values,
          backgroundColor: barColors,
          borderColor: barBorders,
          borderWidth: 1,
          borderRadius: 10,
          borderSkipped: false,
          maxBarThickness: 40,
          categoryPercentage: 0.72,
          barPercentage: 0.86
        },
        {
          type: 'line',
          data: values,
          borderColor: 'rgba(244,247,252,0.84)',
          pointRadius: 0,
          pointHoverRadius: 0,
          borderWidth: 3,
          tension: 0.46,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1350, easing: 'easeOutQuart' },
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#dce3ee' }, grid: { display: false } },
        y: { ticks: { color: '#cfd8e6' }, grid: { color: 'rgba(255,255,255,0.1)' } }
      }
    }
  });
}

function asHoursMinutes(hours){
  if(hours==null || Number.isNaN(Number(hours))) return '--';
  const totalMins = Math.max(0, Math.round(Number(hours) * 60));
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return `${h} hr ${m} min`;
}

function updateSleepTimerCard(avgSleep){
  const timer = document.getElementById('sleepTimerValue');
  if(!timer){
    return;
  }
  if(avgSleep == null || avgSleep <= 0){
    timer.textContent = '--:--';
    return;
  }
  const mins = Math.round(Number(avgSleep) * 60);
  const baseWakeMinutes = (5 * 60) + 30; // keep legacy wake-up style text while still data-driven
  const adjusted = Math.max(0, Math.min(23 * 60 + 59, baseWakeMinutes + Math.round((Number(avgSleep) - 7.0) * 30)));
  const hh = String(Math.floor(adjusted / 60)).padStart(2, '0');
  const mm = String(adjusted % 60).padStart(2, '0');
  timer.textContent = `${hh}:${mm}`;
}

function renderSleepHistory(labels, sleepSeries){
  const list = document.getElementById('sleepHistoryList');
  if(!list){
    return;
  }
  const lbs = Array.isArray(labels) ? labels : [];
  const vals = Array.isArray(sleepSeries) ? sleepSeries : [];
  const rows = [];
  for(let i = vals.length - 1; i >= 0 && rows.length < 4; i--){
    if(Number(vals[i] || 0) <= 0){
      continue;
    }
    const h = Number(vals[i]);
    const q = Math.max(0, Math.min(100, Math.round((h / 8) * 100)));
    rows.push({ day: lbs[i] || '-', sleep: h, quality: q });
  }
  list.innerHTML = '';
  if(!rows.length){
    list.innerHTML = '<li><span class="muted">No recent sleep records.</span></li>';
    document.getElementById('sleepHistoryQuality').textContent = '--';
    return;
  }
  rows.forEach((r) => {
    const item = document.createElement('li');
    item.innerHTML = `<div><strong>Sleep</strong><br><small>${r.day} record</small></div><div><strong>${r.quality}%</strong> <span class="muted">Sleep Score</span> <span class="muted">•</span> <strong>${r.sleep.toFixed(1)}h</strong></div>`;
    list.appendChild(item);
  });
  document.getElementById('sleepHistoryQuality').textContent = rows[0].quality + '%';
}

function setActivePage(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active','animate-in'));
  const target = document.getElementById(id);
  target.classList.add('active');
  void target.offsetWidth;
  target.classList.add('animate-in');
}

function runPageTransition(cb){
  const overlay = document.getElementById('pageTransition');
  if(!overlay){ cb(); return; }
  overlay.classList.add('active');
  setTimeout(() => {
    cb();
    setTimeout(() => overlay.classList.remove('active'), 80);
  }, 170);
}

function navTo(e,id){
  e.preventDefault();
  runPageTransition(() => setActivePage(id));
  document.querySelectorAll('#navMain a').forEach(a=>a.classList.remove('active'));
  e.currentTarget.classList.add('active');
  const profileTool = document.getElementById('profileTool');
  if(profileTool) profileTool.classList.remove('active');
  const goalConfigured = localStorage.getItem(goalStorageKey('goalConfigured')) === 'true';
  if(['exercise','diet','schedule'].includes(id) && !goalConfigured){
    setTimeout(() => openGoalSetupModal(), 220);
  }
}
function openSleepDetails(){
  const sleepCard = document.querySelector('.sleep-card');
  if(sleepCard){
    sleepCard.classList.add('card-pressed');
    setTimeout(() => sleepCard.classList.remove('card-pressed'), 170);
  }
  runPageTransition(() => setActivePage('sleep-details'));
}

function openProfile(e){
  if(e) e.preventDefault();
  runPageTransition(() => setActivePage('profile'));
  document.querySelectorAll('#navMain a').forEach(a=>a.classList.remove('active'));
  const profileTool = document.getElementById('profileTool');
  if(profileTool) profileTool.classList.add('active');
}

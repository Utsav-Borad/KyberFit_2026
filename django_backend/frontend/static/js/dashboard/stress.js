const stressQuizState = {
  started: false,
  current: 0,
  questions: [
    'Energy level right now',
    'Sleep quality last night',
    'Anxiety or overthinking today',
    'Focus during work/study',
    'Mood stability today',
    'How relaxed do you feel now'
  ],
  options: [['😵 Very Low',1],['😕 Low',2],['🙂 Okay',3],['😌 Great',4]],
  answers: []
};
let stressGaugeBase = 5;
let stressGaugeTick = 0;
let stressGaugeTimer = null;
let stressGaugeResizeBound = false;

function renderStressGaugeTicks(){
  const gauge = document.getElementById('stressGauge');
  const tickWrap = document.getElementById('stressGaugeTicks');
  if(!gauge || !tickWrap) return;
  const cs = getComputedStyle(gauge);
  const gSize = Number(cs.getPropertyValue('--g-size')) || 220;
  const gTop = Number(cs.getPropertyValue('--g-top')) || 12;
  const w = gauge.clientWidth || 320;
  const cx = w / 2;
  const cy = gTop + (gSize / 2);
  const r = (gSize / 2) + 20;
  tickWrap.innerHTML = '';
  for(let i = 1; i <= 10; i++){
    const t = (i - 1) / 9;
    const theta = Math.PI - (t * Math.PI);
    const x = cx + (r * Math.cos(theta));
    const y = cy - (r * Math.sin(theta));
    const s = document.createElement('span');
    s.textContent = String(i);
    s.style.left = `${x}px`;
    s.style.top = `${y}px`;
    tickWrap.appendChild(s);
  }
}

function setStressGauge(score, label){
  const val = Math.max(1, Math.min(10, Number(score || 1)));
  const needle = document.getElementById('stressGaugeNeedle');
  const value = document.getElementById('stressGaugeValue');
  const labelEl = document.getElementById('stressGaugeLabel');
  if(!needle || !value || !labelEl) return;
  const deg = -90 + ((val - 1) / 9) * 180;
  needle.style.setProperty('--needle-deg', `${deg}deg`);
  value.textContent = `${Math.round(val)} / 10`;
  labelEl.textContent = label || (val <= 3 ? 'Low' : (val <= 6 ? 'Moderate' : 'High'));
}

function startStressGaugeAnimation(){
  if(stressGaugeTimer) return;
  stressGaugeTimer = setInterval(() => {
    stressGaugeTick += 0.18;
    const animated = stressGaugeBase + Math.sin(stressGaugeTick) * 0.45;
    setStressGauge(animated);
  }, 120);
}

function renderStressStep(){
  const intro = document.getElementById('stressQuizIntro');
  const panel = document.getElementById('stressQuizPanel');
  const qTitle = document.getElementById('stressQTitle');
  const optsWrap = document.getElementById('stressOptions');
  const step = document.getElementById('stressStep');
  const prevBtn = document.getElementById('stressPrevBtn');
  const nextBtn = document.getElementById('stressNextBtn');
  const calcBtn = document.getElementById('stressCalcBtn');
  const hint = document.getElementById('stressLastHint');
  if(!intro || !panel || !qTitle || !optsWrap || !step || !prevBtn || !nextBtn || !calcBtn || !hint) return;

  if(!stressQuizState.started){
    intro.style.display = 'block';
    panel.style.display = 'none';
    return;
  }
  intro.style.display = 'none';
  panel.style.display = 'block';

  const idx = stressQuizState.current;
  const total = stressQuizState.questions.length;
  const answerVal = stressQuizState.answers[idx] ?? null;
  step.textContent = `Question ${idx + 1} of ${total}`;
  qTitle.textContent = stressQuizState.questions[idx];
  optsWrap.innerHTML = '';

  stressQuizState.options.forEach(([label, val], optionIndex) => {
    const id = `stress_opt_${idx}_${optionIndex}`;
    const selected = answerVal === val;
    const item = document.createElement('label');
    item.className = 'stress-opt';
    item.setAttribute('for', id);
    item.innerHTML = `<input type="radio" id="${id}" name="stress_current" value="${val}" ${selected ? 'checked' : ''}><span>${label}</span>`;
    item.addEventListener('click', () => {
      stressQuizState.answers[idx] = val;
      renderStressStep();
    });
    optsWrap.appendChild(item);
  });

  const isFirst = idx === 0;
  const isLast = idx === total - 1;
  prevBtn.style.visibility = isFirst ? 'hidden' : 'visible';
  nextBtn.style.visibility = isLast ? 'hidden' : 'visible';
  nextBtn.disabled = (answerVal == null);

  const done = stressQuizState.answers.filter((v) => v != null).length === total;
  calcBtn.disabled = !done;
  hint.textContent = isLast ? 'You are on last question. Use Previous to review answers.' : '';
}

function buildQuiz(){
  stressQuizState.answers = new Array(stressQuizState.questions.length).fill(null);
  stressQuizState.current = 0;
  stressQuizState.started = false;

  const startBtn = document.getElementById('stressStartBtn');
  const prevBtn = document.getElementById('stressPrevBtn');
  const nextBtn = document.getElementById('stressNextBtn');

  if(startBtn){
    startBtn.onclick = () => {
      stressQuizState.started = true;
      stressQuizState.current = 0;
      renderStressStep();
    };
  }
  if(prevBtn){
    prevBtn.onclick = () => {
      if(stressQuizState.current > 0){
        stressQuizState.current -= 1;
        renderStressStep();
      }
    };
  }
  if(nextBtn){
    nextBtn.onclick = () => {
      if(stressQuizState.answers[stressQuizState.current] == null) return;
      if(stressQuizState.current < stressQuizState.questions.length - 1){
        stressQuizState.current += 1;
        renderStressStep();
      }
    };
  }
  renderStressStep();
  renderStressGaugeTicks();
  if(!stressGaugeResizeBound){
    window.addEventListener('resize', renderStressGaugeTicks);
    stressGaugeResizeBound = true;
  }
  startStressGaugeAnimation();
}

function calculateStress(){
  const total = stressQuizState.questions.length;
  if(stressQuizState.answers.filter((v) => v != null).length !== total){
    alert('Please answer all questions.');
    return;
  }
  let score=0;
  stressQuizState.answers.forEach((v) => { score += Number(v || 0); });
  const f=Math.round((score/24)*10);
  const label=f<=3?'Low Stress':(f<=6?'Moderate Stress':'High Stress');
  stressGaugeBase = f;
  setStressGauge(f, f<=3 ? 'Low' : (f<=6 ? 'Moderate' : 'High'));
  document.getElementById('stressScore').textContent=f+' / 10';
  document.getElementById('stressLabel').textContent=label;
  document.getElementById('stressHeadline').textContent=label;
  const meter = document.getElementById('stressMeterFill');
  if(meter){
    meter.style.width = `${Math.max(0, Math.min(100, f*10))}%`;
  }
  const tip = document.getElementById('stressTip');
  if(tip){
    tip.textContent = f<=3
      ? 'You are doing well. Keep your current routine and hydration level.'
      : (f<=6
        ? 'Take a 10-minute walk, do 2 minutes of deep breathing, and avoid caffeine tonight.'
        : 'Prioritize recovery: 5-minute breathing now, light stretching, and reduce screen time before sleep.');
  }
  const username = localStorage.getItem('username');
  if(username){
    fetch(window.location.origin + '/stress-check/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, stress_level: f })
    })
    .then(async (res) => {
      const payload = await res.json();
      if(!res.ok || payload.status !== 'success'){
        alert(payload.message || 'Stress could not be saved.');
        return;
      }
      loadData();
    })
    .catch(() => {
      alert('Network/server error while saving stress score.');
    });
  }
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById('stress').classList.add('active');
}

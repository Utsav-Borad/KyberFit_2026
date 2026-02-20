const scheduleState = {
  view: 'week',
  referenceDate: new Date(),
  selectedDayIndex: 0
};

let scheduleEvents = [
  { title: 'Restorative Yoga', day: 0, hour: 6, minute: 30, duration: 30, category: 'Recovery', tone: '' },
  { title: 'Running', day: 1, hour: 6, minute: 30, duration: 45, category: 'Cardio', tone: '' },
  { title: 'Functional Core', day: 2, hour: 6, minute: 30, duration: 30, category: 'Core', tone: 'teal' },
  { title: 'Restorative Yoga', day: 4, hour: 6, minute: 30, duration: 30, category: 'Recovery', tone: 'highlight' },
  { title: 'Running', day: 5, hour: 6, minute: 30, duration: 30, category: 'Cardio', tone: '' },
  { title: 'Steak', day: 6, hour: 7, minute: 30, duration: 45, category: 'Nutrition', tone: '' },
  { title: 'Fried Egg', day: 1, hour: 9, minute: 0, duration: 15, category: 'Nutrition', tone: '' },
  { title: 'Pull-Ups', day: 3, hour: 8, minute: 45, duration: 30, category: 'Strength', tone: '' },
  { title: 'Fried Egg', day: 4, hour: 11, minute: 30, duration: 45, category: 'Nutrition', tone: 'orange' },
  { title: 'Vage Warp', day: 0, hour: 13, minute: 0, duration: 15, category: 'Nutrition', tone: '' },
  { title: 'Vage Warp', day: 5, hour: 12, minute: 0, duration: 30, category: 'Nutrition', tone: '' },
  { title: 'Chicken Salad', day: 2, hour: 15, minute: 0, duration: 20, category: 'Nutrition', tone: '' },
  { title: 'Mountain Climbers', day: 6, hour: 10, minute: 30, duration: 30, category: 'Cardio', tone: '' }
];

function startOfWeek(date){
  const d = new Date(date);
  d.setHours(0,0,0,0);
  const day = d.getDay(); // Sun=0
  d.setDate(d.getDate() - day);
  return d;
}

function addDays(date, days){
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function formatMonthYear(date){
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function formatShortDay(date){
  return `${date.getDate()} ${date.toLocaleDateString('en-US', { weekday: 'short' })}`;
}

function formatLongDay(date){
  return `${date.getDate()}, ${date.toLocaleDateString('en-US', { weekday: 'long' })}`;
}

function formatTime(hour, minute){
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function eventToneForTitle(title){
  const colors = ['c1','c2','c3','c4','c5','c6','c7'];
  const text = String(title || '');
  let hash = 0;
  for(let i = 0; i < text.length; i++){
    hash = ((hash << 5) - hash) + text.charCodeAt(i);
    hash |= 0;
  }
  return colors[Math.abs(hash) % colors.length];
}

function getFilteredScheduleEvents(){
  return scheduleEvents;
}

function renderScheduleHeader(days){
  const top = document.getElementById('scheduleTop');
  if(!top) return;
  top.style.gridTemplateColumns = scheduleState.view === 'day'
    ? 'var(--time-col) minmax(0, 1fr)'
    : 'var(--time-col) repeat(7, minmax(0, 1fr))';
  const cells = ['<div></div>'];
  if(scheduleState.view === 'day'){
    const activeDay = days[scheduleState.selectedDayIndex] || days[0];
    cells.push(`<div>${formatLongDay(activeDay)}</div>`);
  }else{
    days.forEach((d) => cells.push(`<div>${formatLongDay(d)}</div>`));
  }
  top.innerHTML = cells.join('');
}

function renderScheduleGrid(days){
  const grid = document.getElementById('scheduleGrid');
  if(!grid) return;
  grid.classList.remove('month-mode');
  const startHour = 6;
  const endHour = 18;
  const pxPerHour = 44;
  const totalHeight = (endHour - startHour) * pxPerHour;
  grid.style.height = `${totalHeight}px`;
  grid.innerHTML = '<div class="time-col"></div>';
  const timeCol = grid.querySelector('.time-col');
  for(let h = startHour; h <= endHour; h += 2){
    const top = ((h - startHour) * pxPerHour) - 10;
    const span = document.createElement('span');
    span.style.top = `${Math.max(0, top)}px`;
    span.textContent = `${h}:00`;
    timeCol.appendChild(span);
  }

  const filtered = getFilteredScheduleEvents();
  const renderEvents = scheduleState.view === 'day'
    ? filtered.filter((e) => e.day === scheduleState.selectedDayIndex).map((e) => ({...e, renderDay: 0}))
    : filtered.map((e) => ({...e, renderDay: e.day}));

  renderEvents.forEach((ev) => {
    const mins = (ev.hour * 60) + ev.minute;
    const offsetMins = mins - (startHour * 60);
    if(offsetMins < 0 || offsetMins > (endHour - startHour) * 60){ return; }
    const top = Math.max(4, Math.round((offsetMins / 60) * pxPerHour) + 6);
    const height = Math.max(56, Math.round((ev.duration / 60) * pxPerHour));
    const card = document.createElement('div');
    const tone = ev.tone && String(ev.tone).trim() ? String(ev.tone).trim() : eventToneForTitle(ev.title);
    card.className = `week-event ${tone}`;
    card.style.left = `calc(var(--time-col) + var(--day-w) * ${ev.renderDay} + 7px)`;
    card.style.top = `${top}px`;
    card.style.height = `${height}px`;
    card.innerHTML = `<strong>${ev.title}</strong><small>${formatTime(ev.hour, ev.minute)} • ${ev.duration}min</small>`;
    grid.appendChild(card);
  });
}

function renderScheduleMonth(days){
  const top = document.getElementById('scheduleTop');
  const grid = document.getElementById('scheduleGrid');
  if(!top || !grid) return;
  top.innerHTML = '<div></div><div>Month Summary</div>';
  grid.classList.add('month-mode');
  grid.style.height = 'auto';
  const filtered = getFilteredScheduleEvents();
  const byCategory = {};
  filtered.forEach((ev) => {
    byCategory[ev.category] = (byCategory[ev.category] || 0) + 1;
  });
  const cards = Object.keys(byCategory).length ? Object.keys(byCategory).map((cat) => (
    `<article class="month-card"><h6>${cat}</h6><p>${byCategory[cat]} scheduled item${byCategory[cat] > 1 ? 's' : ''} this month.</p></article>`
  )) : ['<article class="month-card"><h6>No events</h6><p>No schedule found for current filters.</p></article>'];
  grid.innerHTML = cards.join('');
}

function renderSchedule(){
  const weekStart = startOfWeek(scheduleState.referenceDate);
  const days = Array.from({length: 7}, (_, i) => addDays(weekStart, i));
  const monthEl = document.getElementById('scheduleMonth');
  const rangeEl = document.getElementById('scheduleRange');
  if(monthEl) monthEl.textContent = formatMonthYear(days[3]);
  if(rangeEl) rangeEl.textContent = `${formatShortDay(days[1])} - ${formatShortDay(days[6])}`;
  const board = document.querySelector('.week-board');
  if(board){
    board.style.setProperty('--day-w', scheduleState.view === 'day'
      ? 'calc(100% - var(--time-col))'
      : 'calc((100% - var(--time-col)) / 7)');
  }

  const dayBtn = document.getElementById('scheduleDayBtn');
  const weekBtn = document.getElementById('scheduleWeekBtn');
  const monthBtn = document.getElementById('scheduleMonthBtn');
  [dayBtn, weekBtn, monthBtn].forEach((btn) => btn && btn.classList.remove('active'));
  if(scheduleState.view === 'day' && dayBtn) dayBtn.classList.add('active');
  if(scheduleState.view === 'week' && weekBtn) weekBtn.classList.add('active');
  if(scheduleState.view === 'month' && monthBtn) monthBtn.classList.add('active');

  if(scheduleState.view === 'month'){
    renderScheduleMonth(days);
    return;
  }
  renderScheduleHeader(days);
  renderScheduleGrid(days);
}

function initSchedule(){
  const dayBtn = document.getElementById('scheduleDayBtn');
  const weekBtn = document.getElementById('scheduleWeekBtn');
  const monthBtn = document.getElementById('scheduleMonthBtn');
  if(!dayBtn || !weekBtn || !monthBtn) return;

  dayBtn.addEventListener('click', () => {
    scheduleState.view = 'day';
    scheduleState.selectedDayIndex = new Date().getDay();
    renderSchedule();
  });
  weekBtn.addEventListener('click', () => {
    scheduleState.view = 'week';
    renderSchedule();
  });
  monthBtn.addEventListener('click', () => {
    scheduleState.view = 'month';
    renderSchedule();
  });
  renderSchedule();
}

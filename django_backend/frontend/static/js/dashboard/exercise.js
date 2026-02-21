function _exerciseStatusStorageKey(){
  return goalStorageKey('exerciseStatuses');
}

function _loadExerciseStatusMap(){
  try{
    const raw = localStorage.getItem(_exerciseStatusStorageKey());
    if(!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  }catch(_e){
    return {};
  }
}

function _saveExerciseStatusMap(map){
  try{
    localStorage.setItem(_exerciseStatusStorageKey(), JSON.stringify(map || {}));
  }catch(_e){}
}

function _normalizeExerciseStatus(status){
  const s = normalizeStatus(status);
  if(s === 'completed') return 'Completed';
  if(s === 'inprogress') return 'Inprogress';
  if(s === 'skipped') return 'Skipped';
  return 'Not Started';
}

function _exerciseStatusSelectHtml(selected){
  const current = _normalizeExerciseStatus(selected);
  const options = ['Completed','Inprogress','Skipped','Not Started']
    .map((o) => `<option value="${o}" ${o===current?'selected':''}>${o}</option>`)
    .join('');
  return `<select class="ex-row-select">${options}</select>`;
}

function syncExerciseProgressWidget(){
  const rows = Array.from(document.querySelectorAll('#exerciseTableBody tr'));
  if(!rows.length) return;
  const selects = rows.map((r) => r.querySelector('.ex-row-select')).filter(Boolean);
  if(!selects.length) return;

  const total = selects.length;
  const done = selects.filter((s) => _normalizeExerciseStatus(s.value) === 'Completed').length;
  const pct = Math.round((done / total) * 100);

  const goalRing = document.getElementById('goalRing');
  const goalPercent = document.getElementById('goalPercent');
  const goalMsg = document.getElementById('goalMessage');
  if(goalRing) goalRing.style.setProperty('--deg', `${pct * 3.6}deg`);
  if(goalPercent) goalPercent.textContent = `${pct}%`;
  if(goalMsg) goalMsg.textContent = `${done}/${total} exercises marked completed.`;
}

function renderExercisePlan(exercises){
  const tbody = document.getElementById('exerciseTableBody');
  if(!tbody || !Array.isArray(exercises) || !exercises.length) return;
  const palette = ['#ff8745','#c6d44d','#49d0cf','#f3c15d','#70d34b','#9c62ff','#7ea8ff','#ff7f4f','#f05db8','#4e9bff','#77da53','#84a8f8'];
  const statusMap = _loadExerciseStatusMap();
  const nextMap = {};
  tbody.innerHTML = '';

  exercises.forEach((item, idx) => {
    const initials = String(item.name || 'EX')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase();
    const rowKey = `${idx}__${String(item.name || 'Exercise')}`;
    const selectedStatus = _normalizeExerciseStatus(statusMap[rowKey] || item.status || 'Not Started');
    nextMap[rowKey] = selectedStatus;

    const tr = document.createElement('tr');
    tr.setAttribute('data-ex-row-key', rowKey);
    tr.innerHTML = `
      <td><span class="ex-name"><span class="ex-icon" style="background:${palette[idx % palette.length]}">${initials}</span><span>${item.name || '-'}<small class="ex-meta">${item.subtitle || ''}</small></span></span></td>
      <td>${item.sets ?? '-'}</td>
      <td>${item.reps ?? '-'}</td>
      <td>${item.rest ?? '-'}</td>
      <td>${item.weight ?? '-'}</td>
      <td>${item.calories ?? '-'} cal</td>
      <td>
        <div class="ex-status-cell">
          ${_exerciseStatusSelectHtml(selectedStatus)}
          <span class="st ${statusClass(selectedStatus)}">${selectedStatus}</span>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  _saveExerciseStatusMap(nextMap);

  tbody.querySelectorAll('.ex-row-select').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      const target = e.currentTarget;
      const row = target.closest('tr');
      if(!row) return;
      const key = row.getAttribute('data-ex-row-key');
      const val = _normalizeExerciseStatus(target.value);

      const badge = row.querySelector('.st');
      if(badge){
        badge.className = `st ${statusClass(val)}`;
        badge.textContent = val;
      }

      const map = _loadExerciseStatusMap();
      map[key] = val;
      _saveExerciseStatusMap(map);
      syncExerciseProgressWidget();
      initExerciseFilters();
    });
  });

  syncExerciseProgressWidget();
}


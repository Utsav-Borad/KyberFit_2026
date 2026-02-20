function renderExercisePlan(exercises){
  const tbody = document.getElementById('exerciseTableBody');
  if(!tbody || !Array.isArray(exercises) || !exercises.length) return;
  const palette = ['#ff8745','#c6d44d','#49d0cf','#f3c15d','#70d34b','#9c62ff','#7ea8ff','#ff7f4f','#f05db8','#4e9bff','#77da53','#84a8f8'];
  tbody.innerHTML = '';
  exercises.forEach((item, idx) => {
    const initials = String(item.name || 'EX')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase();
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span class="ex-name"><span class="ex-icon" style="background:${palette[idx % palette.length]}">${initials}</span><span>${item.name || '-'}<small class="ex-meta">${item.subtitle || ''}</small></span></span></td>
      <td>${item.sets ?? '-'}</td>
      <td>${item.reps ?? '-'}</td>
      <td>${item.rest ?? '-'}</td>
      <td>${item.weight ?? '-'}</td>
      <td>${item.calories ?? '-'} cal</td>
      <td><span class="st ${statusClass(item.status)}">${item.status || 'Not Started'}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

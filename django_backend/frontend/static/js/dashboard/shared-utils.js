function setText(id,val,suffix=''){
  const el=document.getElementById(id);
  if(!el) return;
  if(val===null || val===undefined || val==='') { el.textContent='-'; return; }
  el.textContent = val + suffix;
}

function normalizeStatus(text){
  return String(text || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function statusClass(status){
  const s = normalizeStatus(status);
  if(s === 'completed') return 'done';
  if(s === 'inprogress') return 'prog';
  if(s === 'skipped') return 'skip';
  return 'wait';
}

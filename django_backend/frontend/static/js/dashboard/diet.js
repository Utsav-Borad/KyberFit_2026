function renderDietPlan(plan){
  if(!plan) return;
  const breakfast = document.getElementById('dietBreakfast');
  const midSnack = document.getElementById('dietMidSnack');
  const lunch = document.getElementById('dietLunch');
  const eveningSnack = document.getElementById('dietEveningSnack');
  const dinner = document.getElementById('dietDinner');
  const tips = document.getElementById('dietTips');
  if(breakfast) breakfast.textContent = plan.breakfast || '-';
  if(midSnack) midSnack.textContent = plan.mid_morning_snack || '-';
  if(lunch) lunch.textContent = plan.lunch || '-';
  if(eveningSnack) eveningSnack.textContent = plan.evening_snack || '-';
  if(dinner) dinner.textContent = plan.dinner || '-';
  if(tips){
    const lines = Array.isArray(plan.tips) ? plan.tips : [];
    tips.textContent = lines.length ? lines.join(' ') : 'Stay hydrated and prefer whole foods.';
  }
}

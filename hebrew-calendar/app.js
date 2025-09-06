import { HDate, monthsHebrew, gematriya } from 'https://esm.sh/@hebcal/core@5?bundle';

const weekdayNames = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];

function getMonthMatrix(gYear, gMonth){
  const first = new Date(Date.UTC(gYear, gMonth, 1));
  const firstDow = first.getUTCDay(); // 0..6 (Sun..Sat)
  const start = new Date(first);
  start.setUTCDate(1 - firstDow);
  const weeks = [];
  for(let w=0; w<6; w++){
    const week = [];
    for(let d=0; d<7; d++){
      const date = new Date(start);
      date.setUTCDate(start.getUTCDate() + w*7 + d);
      week.push(date);
    }
    weeks.push(week);
  }
  return weeks;
}

function renderWeekdays(){
  const row = document.getElementById('weekday-row');
  row.innerHTML = '';
  weekdayNames.forEach(name => {
    const div = document.createElement('div');
    div.textContent = name;
    row.appendChild(div);
  });
}

function isSameYMD(a,b){
  return a.getUTCFullYear()===b.getUTCFullYear() && a.getUTCMonth()===b.getUTCMonth() && a.getUTCDate()===b.getUTCDate();
}

function firstMonthTitle(gYear, gMonth){
  const start = new HDate(new Date(Date.UTC(gYear, gMonth, 1)));
  const end = new HDate(new Date(Date.UTC(gYear, gMonth+1, 0)));
  const startName = monthsHebrew[start.getMonth()-1];
  const endName = monthsHebrew[end.getMonth()-1];
  const hebYear = start.getFullYear();
  const yearStr = gematriya(hebYear);
  return startName===endName ? `${startName} ${yearStr}` : `${startName}/${endName} ${yearStr}`;
}

function renderCalendar(state){
  const { gYear, gMonth } = state;
  const grid = document.getElementById('grid');
  grid.innerHTML = '';

  const today = new Date();
  const todayUTC = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));

  const matrix = getMonthMatrix(gYear, gMonth);
  matrix.forEach(week => {
    week.forEach(date => {
      const cell = document.createElement('div');
      cell.className = 'day';
      if(date.getUTCMonth() !== gMonth){
        cell.classList.add('muted');
      }
      if(isSameYMD(date, todayUTC)){
        cell.classList.add('today');
      }
      const greg = document.createElement('div');
      greg.className = 'greg';
      greg.textContent = date.getUTCDate().toString();

      const h = new HDate(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())));
      const heb = document.createElement('div');
      heb.className = 'heb';
      heb.textContent = `${h.getDate()} ${monthsHebrew[h.getMonth()-1]}`;

      const labels = document.createElement('div');
      labels.className = 'labels';
      labels.appendChild(heb);
      labels.appendChild(greg);

      cell.appendChild(labels);
      grid.appendChild(cell);
    });
  });

  const title = document.getElementById('title');
  title.textContent = firstMonthTitle(gYear, gMonth);
}

function addNav(state){
  document.getElementById('prev').addEventListener('click', ()=>{
    const m = new Date(Date.UTC(state.gYear, state.gMonth, 1));
    m.setUTCMonth(m.getUTCMonth()-1);
    state.gYear = m.getUTCFullYear();
    state.gMonth = m.getUTCMonth();
    renderCalendar(state);
  });
  document.getElementById('next').addEventListener('click', ()=>{
    const m = new Date(Date.UTC(state.gYear, state.gMonth, 1));
    m.setUTCMonth(m.getUTCMonth()+1);
    state.gYear = m.getUTCFullYear();
    state.gMonth = m.getUTCMonth();
    renderCalendar(state);
  });
}

(function init(){
  renderWeekdays();
  const now = new Date();
  const state = { gYear: now.getFullYear(), gMonth: now.getMonth() };
  addNav(state);
  renderCalendar(state);
})();


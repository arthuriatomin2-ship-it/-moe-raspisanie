const DN=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
const DS=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const WK=['Верх тела','Ноги и пресс','Восстановление и лёгкая активность','Верх тела','Ноги и пресс','Свободная активность','Отдых'];
const P=s=>s.trim().split('\n').map(l=>{const a=l.split('|');return{t:a[0],e:a[1],x:a[2]}});
const MORN=`06:00||Просыпаюсь
06:05||Заправляю кровать
06:10||Туалет
06:15||Умывание: чищу зубы, умываюсь мягким очищающим муссом, делаю бережный массаж лица, наношу увлажняющий крем
06:25||Одеваюсь
06:35||Завтракаю
06:45||Проверяю учебники и собираю рюкзак
06:50||Выхожу из дома
07:05||Остановка
07:30||Начало школьного дня
07:30|12:30|Уроки
12:30|13:00|Дорога до остановки
13:00|14:00|Дорога домой`;
const WEEKDAY=MORN+`
14:00||Прихожу домой
14:05||Переодеваюсь, мою руки
14:10||Обед
14:25||Растапливаю печку
14:35||Убираюсь в комнате
14:45||Выполняю поручения бабушки
15:00|16:00|Домашнее задание
16:00|17:00|Тренировка по плану дня
17:00||После тренировки — душ, если вспотел
17:20||Перекус
17:30|19:00|Minecraft, телефон, развлечения и отдых
19:00||Ужин
19:30|20:00|Чтение книги
20:00||Вечерний уход за лицом, чистка зубов
20:10||Душ, если ещё не принимал
20:40||Готовлю одежду и рюкзак на завтра
20:50||Ложусь в кровать
21:00||Сон`;
const FRI=MORN+`
14:00|16:00|Обед, домашние дела и домашнее задание
16:00|17:00|Тренировка
17:00|19:00|Отдых
19:00||Ужин
19:30|20:00|Чтение
20:00|20:30|Уход за собой
20:30|23:00|Свободное время
23:00||Подготовка ко сну`;
const SAT=`09:00||Подъём
09:15||Умывание, чистка зубов и уход за лицом
09:30||Завтрак
10:00||Уборка комнаты
11:00||Свободное время
12:00||Обед
13:00||Прогулка
14:00||Хобби и игры
16:00||Лёгкая активность по желанию
17:00||Душ
18:00||Свободное время
19:00||Ужин
19:30|20:00|Чтение
20:00|22:00|Отдых
22:00||Подготовка ко сну`;
const SUN=`09:00||Подъём
09:15||Умывание, чистка зубов и уход за лицом
09:30||Завтрак
10:00||Уборка комнаты
11:00||Свободное время
13:00||Обед
14:00||Прогулка
15:00||Подготовка к новой неделе
16:00||Свободное время
18:00||Ужин
19:00|19:30|Чтение
19:30||Подготавливаю одежду и рюкзак
20:00||Вечерний уход и чистка зубов
20:30||Отдых
21:00||Сон`;
const BASE=[WEEKDAY,WEEKDAY,WEEKDAY,WEEKDAY,FRI,SAT,SUN];
const HABITS=['Заправить кровать','Почистить зубы утром','Почистить зубы вечером','Уход за лицом утром','Уход за лицом вечером','Выпить достаточно воды','Позавтракать','Выполнить домашнее задание','Прочитать 30 минут','Выполнить запланированную активность','Подготовить вещи на завтра','Вовремя лечь спать'];
const GROUPS=[['00:00','Утро'],['07:30','Школа'],['14:00','После школы'],['17:20','Отдых'],['19:00','Вечер']];

let st={sched:{},done:{},hab:{},sound:true};
try{const r=localStorage.getItem('xs_v1');if(r)st=Object.assign(st,JSON.parse(r))}catch(e){}
const save=()=>{try{localStorage.setItem('xs_v1',JSON.stringify(st))}catch(e){}};

const mins=t=>{const[a,b]=t.split(':');return +a*60+ +b};
const pad=n=>String(n).padStart(2,'0');
const now0=()=>new Date();
let today=(now0().getDay()+6)%7,view=today,tab=1;
const iso=d=>{const x=now0();x.setDate(x.getDate()+(d-today));return x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate())};
const todayKey=()=>iso(today);

function sched(d){
  if(st.sched[d])return st.sched[d];
  return P(BASE[d]).map((o,i)=>({id:d+'_'+i,t:o.t,e:o.e||'',x:o.x}));
}
function setSched(d,arr){arr.sort((a,b)=>mins(a.t)-mins(b.t));st.sched[d]=arr;save()}
const doneMap=d=>st.done[iso(d)]||(st.done[iso(d)]={});
function taskText(d,o){return o.x==='Тренировка по плану дня'?'Тренировка: '+WK[d].toLowerCase():o.x}

/* sounds / effects */
let AC;
function beep(f1,f2){
  if(!st.sound)return;
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();
    [f1,f2].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;
      const t=AC.currentTime+i*.09;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.15,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.25);
      o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.3)})}catch(e){}
}
function burst(el){
  const r=el.getBoundingClientRect();
  ['✨','⭐','✔','✨','💚'].forEach((s,i)=>{
    const n=document.createElement('div');n.className='fx';n.textContent=s;
    n.style.left=r.left+r.width/2+'px';n.style.top=r.top+r.height/2+'px';
    n.style.setProperty('--dx',(Math.cos(i*1.26)*50)+'px');n.style.setProperty('--dy',(Math.sin(i*1.26)*50-20)+'px');
    document.body.appendChild(n);setTimeout(()=>n.remove(),900)})
  if(navigator.vibrate)navigator.vibrate(25);
}

/* progress */
function pct(d){
  const a=sched(d),m=doneMap(d);if(!a.length)return 0;
  return Math.round(a.filter(o=>m[o.id]).length/a.length*100);
}
function hpct(){const m=st.hab[todayKey()]||{};return Math.round(HABITS.filter((h,i)=>m[i]).length/HABITS.length*100)}
function curId(){
  if(view!==today)return null;
  const n=now0(),m=n.getHours()*60+n.getMinutes();let c=null;
  sched(today).forEach(o=>{const s=mins(o.t);if(s<=m&&(!o.e||m<mins(o.e)||!c))c=o});
  const a=sched(today).filter(o=>mins(o.t)<=m);
  if(!a.length)return null;
  const timed=a.filter(o=>o.e&&m<mins(o.e));
  return (timed.length?timed[timed.length-1]:a[a.length-1]).id;
}
function greet(){const h=now0().getHours();return h<5?'Доброй ночи 🌙':h<12?'Доброе утро ☀️':h<18?'Добрый день 👋':'Добрый вечер 🌆'}

/* render */
const $=id=>document.getElementById(id);
function render(){
  const n=now0(),dt=n.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const p=pct(today);
  let h=`<div class="hero"><h1>МОЁ РАСПИСАНИЕ</h1>
  <div class="clock" id="clk"></div><div class="date">${dt[0].toUpperCase()+dt.slice(1)}</div>
  <div class="hi">${greet()}</div>
  <div class="pr"><span>Выполнено сегодня</span><b id="pc">${p}%</b></div><div class="bar"><i id="pb" style="width:${p}%"></i></div></div>`;
  if(tab===1){
    h+=`<div class="tabs">${DS.map((s,i)=>`<button class="tab${i===view?' on':''}${i===today?' td':''}" data-d="${i}">${s}</button>`).join('')}</div>`;
    const a=sched(view),m=doneMap(view),c=curId(),dn=a.filter(o=>m[o.id]).length;
    h+=`<div class="dh"><h2>${DN[view]}</h2><span>${dn} из ${a.length}</span></div>`;
    h+=`<div class="wk">Тренировка дня: <b>${WK[view]}</b></div>`;
    if(!a.length)h+=`<div class="empty">Задач пока нет. Добавьте первую!</div>`;
    let lastG='';
    a.forEach(o=>{
      if(view<5&&view>=0&&BASE[view]===WEEKDAY||view===4){
        let g='';GROUPS.forEach(([t,n2])=>{if(mins(o.t)>=mins(t))g=n2});
        if(g!==lastG){h+=`<div class="gh">${g}</div>`;lastG=g}
      }
      h+=`<div class="task${m[o.id]?' done':''}${o.id===c?' now':''}" data-id="${o.id}">
      <button class="ck" data-k="${o.id}" aria-label="Отметить"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>
      <div class="tm">${o.t}${o.e?'–'+o.e:''}</div>
      <div class="tx">${esc(taskText(view,o))}${o.id===c?'<span class="nowtag">СЕЙЧАС</span>':''}</div>
      <button class="ed" data-e="${o.id}" aria-label="Изменить">✎</button></div>`});
    h+=`<div class="row"><button class="btn p" id="add">+ Добавить задачу</button><button class="btn" id="rst">Сбросить отметки</button></div>
    <div class="row"><button class="btn" id="rsd">Вернуть расписание дня</button></div>
    <div class="sw"><span>Звуки при выполнении</span><button class="btn" id="snd" style="flex:0 0 90px;padding:9px">${st.sound?'Вкл 🔊':'Выкл 🔇'}</button></div>`;
  }else{
    const hm=st.hab[todayKey()]||{},hp=hpct();
    h+=`<div class="dh"><h2>Мои привычки</h2><span>${HABITS.filter((x,i)=>hm[i]).length} из ${HABITS.length}</span></div>
    <div class="bar" style="margin:0 4px 14px"><i id="hb" style="width:${hp}%"></i></div>`;
    HABITS.forEach((x,i)=>{h+=`<div class="task${hm[i]?' done':''}"><button class="ck" data-h="${i}"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button><div class="tx">${x}</div></div>`});
    h+=`<div class="row"><button class="btn" id="rh">Сбросить привычки на новый день</button></div>`;
  }
  $('app').innerHTML=h;tick();
}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function tick(){const n=now0();const c=$('clk');if(c)c.innerHTML=pad(n.getHours())+':'+pad(n.getMinutes())+'<small>'+pad(n.getSeconds())+'</small>'}
setInterval(tick,1000);
setInterval(()=>{const d=(now0().getDay()+6)%7;if(d!==today){if(view===today)view=d;today=d}if(!$('mod').classList.contains('on'))render()},30000);

/* events */
document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  if(t.dataset.d!==undefined){view=+t.dataset.d;render();return}
  if(t.dataset.k){
    const m=doneMap(view),id=t.dataset.k,card=t.closest('.task');m[id]=!m[id];save();
    card.classList.toggle('done',!!m[id]);card.classList.remove('pop');void card.offsetWidth;card.classList.add('pop');
    if(m[id]){beep(660,880);burst(t)}else beep(440,330);
    const p=pct(today);$('pc').textContent=p+'%';$('pb').style.width=p+'%';
    const a=sched(view);document.querySelector('.dh span').textContent=a.filter(o=>m[o.id]).length+' из '+a.length;
    if(view===today&&p===100&&m[id]){setTimeout(()=>{burst(t);beep(880,1175)},250)}
    return}
  if(t.dataset.h!==undefined){
    const k=todayKey(),m=st.hab[k]||(st.hab[k]={}),i=t.dataset.h;m[i]=!m[i];save();
    const card=t.closest('.task');card.classList.toggle('done',!!m[i]);
    if(m[i]){beep(660,880);burst(t)}else beep(440,330);
    $('hb').style.width=hpct()+'%';document.querySelector('.dh span').textContent=HABITS.filter((x,j)=>m[j]).length+' из '+HABITS.length;return}
  if(t.dataset.e){edit(t.dataset.e);return}
  switch(t.id){
    case'add':edit(null);break;
    case'rst':if(confirm('Сбросить все отметки на этот день?')){st.done[iso(view)]={};save();render()}break;
    case'rsd':if(confirm('Вернуть стандартное расписание и удалить свои изменения для этого дня?')){delete st.sched[view];st.done[iso(view)]={};save();render()}break;
    case'snd':st.sound=!st.sound;save();render();beep(660,880);break;
    case'rh':if(confirm('Сбросить привычки на новый день?')){st.hab[todayKey()]={};save();render()}break;
    case'n1':tab=1;$('n1').classList.add('on');$('n2').classList.remove('on');render();break;
    case'n2':tab=2;$('n2').classList.add('on');$('n1').classList.remove('on');render();break;
  }
});
function edit(id){
  const a=sched(view).slice(),o=id?a.find(x=>x.id===id):{t:'12:00',e:'',x:''};
  $('sheet').innerHTML=`<h3>${id?'Изменить задачу':'Новая задача'}</h3>
  <label>Название</label><input type="text" id="fx" value="${esc(id?taskText(view,o):'')}" placeholder="Например: Прогулка">
  <div class="two"><div><label>Время начала</label><input type="time" id="ft" value="${o.t}"></div>
  <div><label>Время конца (необязательно)</label><input type="time" id="fe" value="${o.e||''}"></div></div>
  <div class="row"><button class="btn p" id="fs">Сохранить</button>${id?'<button class="btn d" id="fd">Удалить</button>':''}<button class="btn" id="fc">Отмена</button></div>`;
  $('mod').classList.add('on');
  const close=()=>{$('mod').classList.remove('on')};
  $('fc').onclick=close;
  $('mod').onclick=ev=>{if(ev.target.id==='mod')close()};
  $('fs').onclick=()=>{
    const x=$('fx').value.trim(),t=$('ft').value,en=$('fe').value;
    if(!x||!t){alert('Укажите название и время');return}
    if(id){o.x=x;o.t=t;o.e=en}else a.push({id:'c'+Date.now(),t,e:en,x});
    setSched(view,a);close();render()};
  if(id)$('fd').onclick=()=>{if(confirm('Удалить задачу?')){setSched(view,a.filter(z=>z.id!==id));close();render()}};
}
render();

/* ===== PWA: установка и офлайн ===== */
let deferredPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('inst').hidden=false});
$('inst').addEventListener('click',async()=>{
  if(!deferredPrompt)return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt=null;$('inst').hidden=true;
});
window.addEventListener('appinstalled',()=>{deferredPrompt=null;$('inst').hidden=true});
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));
}
if(navigator.storage&&navigator.storage.persist){navigator.storage.persist().catch(()=>{})}

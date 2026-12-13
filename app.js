import {createWatch} from './watch.js';
const $=selector=>document.querySelector(selector);
const canvas=$('canvas'), dialog=$('dialog'), video=$('video');
const historical=document.body.classList.contains('history');
const state={past:historical?1:0,yaw:-.57,pitch:.12,mode:'home',power:67};
let watch,drag,goal=state.past,moving=0,lastTime=0,lastDraw=-1;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{
  watch=createWatch(canvas);
  new ResizeObserver(()=>{watch.resize();lastDraw=-1}).observe(canvas);
}catch(err){
  canvas.hidden=true;$('.fallback').hidden=false;$('#orient').hidden=true;
}
function update(t){
  requestAnimationFrame(update);
  if(document.hidden||dialog.open)return;
  const dt=Math.min(.06,(t-lastTime)/1000);lastTime=t;
  const transition=Math.abs(goal-state.past)>.001;
  if(transition)state.past+=Math.sign(goal-state.past)*Math.min(Math.abs(goal-state.past),dt*1.7);
  if(!drag) moving*=Math.exp(-dt*6);
  if(!drag&&Math.abs(moving)>.001)state.yaw+=moving*dt;
  const active=transition||drag||Math.abs(moving)>.01;
  if(lastDraw>0&&t-lastDraw<(active?15:reduced?500:32))return;
  lastDraw=t;
  if(watch)watch.draw({...state,yaw:state.yaw+(reduced||drag?0:.055*Math.sin(t*.00066))},t/1000);
  else {
    $('.fallback img').src=goal?'./assets/pocket.webp':'./assets/front.webp';
    $('.fallback output').textContent=({translate:state.phrase,pulse:state.bpm+' уд/мин',plan:state.event,sky:state.temp,power:Math.round(state.power)+'%'})[state.mode]||'';
  }
}
requestAnimationFrame(update);
function reset(){state.yaw=-.57;state.pitch=.12;moving=0;}
$('#orient').onclick=reset;
function rotate(delta){
  state.yaw+=delta;
  if(state.mode==='power'){
    state.power=Math.min(100,state.power+Math.abs(delta)*4.5);
    $('#tools output').textContent=Math.round(state.power)+' %';
  }
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,t:e.timeStamp};moving=0;
};
canvas.onpointermove=e=>{
  if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  const angle=dx*5/canvas.clientWidth;
  rotate(angle);
  state.pitch=Math.max(-1.25,Math.min(1.25,state.pitch+dy*.007));
  moving=Math.max(-3,Math.min(3,angle*1000/Math.max(12,e.timeStamp-drag.t)));
  Object.assign(drag,{x:e.clientX,y:e.clientY,t:e.timeStamp});
};
canvas.onpointerup=e=>{
  if(drag&&Math.hypot(drag.startX-e.clientX,drag.startY-e.clientY)<6){
    if($('#era')) changeEra(1-goal);
    else select((activeIndex+1)%modes.length);
  }
  drag=null;
};
canvas.onlostpointercapture=()=>{drag=null};
canvas.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotate(e.key==='ArrowLeft'?-.24:.24);}
  if(e.key==='Home')reset();
};
function changeEra(value){
  goal=value;reset();
  const past=value>=.5;
  $('#era').value=(1-value)*100;
  document.body.classList.toggle('past',past);
  document.querySelectorAll('[data-era]').forEach(b=>b.setAttribute('aria-pressed',String(Boolean(+b.dataset.era)===past)));
  if(historical){
    $('#eraTitle').innerHTML=past?'Из кармана <br>на запястье.':'От стрелок <br>к экрану.';
    $('#eraText').textContent=past?'Карманные часы носили на цепочке. Чтобы узнать время, нужно было достать корпус из кармана и взглянуть на стрелки. Головкой наверху заводили пружину.':'На запястье время стало видно одним движением руки. Позднее электронный дисплей позволил выводить и другие данные. В «Орбите» экран повторяет форму самого браслета.';
  }else{
    $('.eyebrow').textContent=past?'Карманные часы':'Умные часы';
    $('.intro').textContent=past?'Заводная пружина, две стрелки и цепочка. Время, которое носили в кармане.':'Прозрачный браслет с гибким экраном, переводчиком и личным помощником.';
  }
}
if($('#era')){
  $('#era').oninput=e=>changeEra(1-e.target.value/100);
  $('#era').onchange=e=>changeEra(e.target.value<50?1:0);
  document.querySelectorAll('[data-era]').forEach(b=>b.onclick=()=>changeEra(+b.dataset.era));
  changeEra(goal);
}
document.querySelectorAll('[data-movie]').forEach(b=>b.onclick=()=>{
  dialog.showModal();video.play().catch(()=>{});
});
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>video.pause();

const modes=[['translate','Перевод','Переводчик'],['sky','Погода','Погода и воздух'],['pulse','Пульс','Ритм сердца'],['plan','Ассистент','Планы на день'],['power','Заряд','Энергия движения'],['style','Экран','Гибкий экран']];
let activeIndex=0,controller;
const tools=$('#tools');
const phrases=[
 ['Добрый день','Bonjour','Hello','Buenos días'],
 ['Где вокзал?','Où est la gare ?','Where is the station?','¿Dónde está la estación?'],
 ['Сколько стоит?','Combien ça coûte ?','How much is it?','¿Cuánto cuesta?'],
 ['Спасибо','Merci','Thank you','Gracias'],
 ['Мне нужна помощь','J’ai besoin d’aide','I need help','Necesito ayuda']
];
function options(arr){return arr.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')}
function translator(){
  tools.innerHTML='<p>Выберите фразу и язык. Перевод появится на часах.</p><div class="row"><select aria-label="Фраза" id="phrase">'+options(phrases.map(x=>x[0]))+'</select><select id="language" aria-label="Язык">'+options(['Французский','Английский','Испанский'])+'</select></div><output></output>';
  const change=()=>{
    const n=+$('#language').value;
    const row=phrases[$('#phrase').value];state.source=row[0];state.phrase=row[n+1];state.lang=['FR','EN','ES'][n];
    $('#tools output').textContent=state.phrase;
  };
  $('#phrase').onchange=$('#language').onchange=change;change();
  if('speechSynthesis' in window){
    const listen=document.createElement('button');
    listen.textContent='Произнести';
    listen.onclick=()=>{
      speechSynthesis.cancel();
      const speech=new SpeechSynthesisUtterance(state.phrase);
      speech.lang={FR:'fr-FR',EN:'en-US',ES:'es-ES'}[state.lang];
      speech.rate=.87;
      speech.onerror=e=>{
        if(e.error!=='canceled'&&e.error!=='interrupted'&&state.mode==='translate'){
          $('#tools output').textContent=state.phrase+' · Голос этого языка недоступен на устройстве';
        }
      };
      speechSynthesis.speak(speech);
    };
    tools.querySelector('.row').append(listen);
  }
}
const places=[['Санкт-Петербург',59.94,30.31,5],['Москва',55.75,37.62,7],['Сочи',43.58,39.72,18],['Домбай',43.29,41.62,12],['Париж',48.86,2.35,14]];
function weather(){
  tools.innerHTML='<p>Выберите город для прогноза и оценки воздуха.</p><select aria-label="Город" id="city">'+options(places.map(a=>a[0]))+'</select><output></output><small></small>';
  const change=async()=>{
    controller?.abort();controller=new AbortController();
    const [name,lat,lon,temp]=places[$('#city').value];
    const output=$('#tools output'),note=$('#tools small');
    const params='?latitude='+lat+'&longitude='+lon+'&current=';
    const signal=controller.signal;
    state.city=name;state.temp='…';state.cloud='Обновление';output.textContent='Загружаем данные…';note.textContent='';
    const timeout=setTimeout(()=>{if(controller.signal===signal)controller.abort()},5500);
    const get=async url=>(await fetch(url,{signal})).json();
    const [w,air]=await Promise.allSettled([get('https://api.open-meteo.com/v1/forecast'+params+'temperature_2m,weather_code&hourly=precipitation_probability&forecast_hours=13&timezone=auto'),get('https://air-quality-api.open-meteo.com/v1/air-quality'+params+'european_aqi')]);
    clearTimeout(timeout);
    if(controller.signal!==signal||state.mode!=='sky')return;
    const data=w.value?.current,live=Number.isFinite(data?.temperature_2m);
    const number=live?Math.round(data.temperature_2m):temp;
    state.temp=(number>0?'+':'')+number+'°';
    const code=data?.weather_code;
    state.cloud=!live?'Пример':code===0?'Ясно':code<=3?'Облачно':code<=48?'Туман':code<60?'Морось':code<70?'Дождь':code<80?'Снег':code<85?'Ливень':code<90?'Снегопад':'Гроза';
    const aqi=air.value?.current?.european_aqi;
    const hourly=w.value?.hourly;
    const wet=hourly?.precipitation_probability.findIndex((v,i)=>i>0&&v>=50);
    let forecast='';
    if(live&&wet>0){
      const time=hourly.time[wet].slice(-5);
      forecast='Осадки в '+time+' с вероятностью '+hourly.precipitation_probability[wet]+' %. ';
      state.cloud='Осадки в '+time;
    }else if(live&&hourly?.precipitation_probability.slice(1).every(Number.isFinite)){
      forecast='В ближайшие 12 часов вероятность осадков ниже 50 %. ';
    }
    output.textContent=name+' · '+state.temp+' · '+state.cloud+(Number.isFinite(aqi)?' · Индекс воздуха (EU) '+aqi:'');
    note.textContent=live?forecast+'Данные Open-Meteo.':'Нет связи с погодной службой. Температура показана для примера.';
  };
  $('#city').onchange=change;change();
}
function pulse(){
  tools.innerHTML='<p>Нажимайте в такт своему пульсу. После четырёх ударов часы покажут средний темп.</p><button>Отметить удар</button><output></output><small>Расчёт по нажатиям. До первого замера на экране пример.</small>';
  const taps=[];state.bpm=72;
  $('#tools button').onclick=()=>{
    const t=performance.now();if(t-taps.at(-1)>2200)taps.length=0;
    if(t-taps.at(-1)<220)return;
    taps.push(t);if(taps.length>10)taps.shift();
    if(taps.length>=4)state.bpm=Math.round(60000*(taps.length-1)/(t-taps[0]));
    $('#tools output').textContent=taps.length<4?'Ударов '+taps.length+' из 4':state.bpm+' уд/мин';
  };
}
function plan(){
  tools.innerHTML='<p>Запишите ближайшее дело. Часы запомнят его и посчитают, сколько времени осталось.</p><form class="row"><input type="time" aria-label="Время" required><input type="text" maxlength="24" aria-label="Дело" placeholder="Что запланировано?" required><button>Сохранить</button></form><output></output>';
  const when=$('input[type=time]'),what=$('input[type=text]');
  let saved;
  try{saved=JSON.parse(localStorage.getItem('orbita-plan'))}catch{}
  state.when=when.value=saved?.when||state.when||'18:30';state.event=what.value=saved?.event||state.event||'Прогулка';
  $('form').onsubmit=e=>{
    e.preventDefault();if(!what.value.trim())return;
    state.when=when.value;state.event=what.value.trim();
    try{localStorage.setItem('orbita-plan',JSON.stringify({when:state.when,event:state.event}));const date=new Date();
      const [hour,minute]=state.when.split(':').map(Number);
      const minutes=(hour*60+minute-date.getHours()*60-date.getMinutes()+1440)%1440;
      $('#tools output').textContent=minutes?'До события '+Math.floor(minutes/60)+' ч '+minutes%60+' мин':'Событие начинается сейчас'}
    catch{$('#tools output').textContent='Сохранено до перезагрузки страницы'}
  };
}
function charge(){
  tools.innerHTML='<p>Вращайте браслет пальцем или мышью и следите за зарядом.</p><button>Начать заново</button><output></output><small>Демонстрация зарядки от движения. В концепте также предусмотрена подзарядка от света.</small>';
  $('#tools button').onclick=()=>{state.power=67;reset();rotate(0)};rotate(0);
}
function style(){
  tools.innerHTML='<p>Подберите изгиб экрана и цвет циферблата.</p><label>Изгиб <input aria-label="Изгиб" type="range" min="0" max="10" value="'+Math.round(10*(state.flex||0))+'"></label><select aria-label="Цвет" id="tint">'+options(['Ледяной','Янтарный','Мятный'])+'</select>';
  $('#tools input').oninput=e=>state.flex=e.target.value/10;
  $('#tint').value=state.style||0;$('#tint').onchange=e=>state.style=+e.target.value;
}
function select(i){
  activeIndex=i;reset();state.yaw=-.23;
  if('speechSynthesis' in window) speechSynthesis.cancel();
  state.mode=modes[i][0];$('#featureTitle').textContent=modes[i][2];
  document.querySelectorAll('#choices button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  [translator,weather,pulse,plan,charge,style][i]();
}
if(tools){
  modes.forEach(([,label],i)=>{
    const b=document.createElement('button');b.textContent=label;b.onclick=()=>select(i);$('#choices').append(b);
  });
  select(0);
}

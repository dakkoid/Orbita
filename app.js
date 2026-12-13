import {createWatch} from './watch.js?v=3';

const $=selector=>document.querySelector(selector);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const dialog=$('dialog'),video=$('video');
const state={mode:'translate',power:67,style:0};
const home={mode:'home',style:0};
const historyState={past:1};
const models=new Map();

function mount(canvas,settings,yaw,pitch){
  if(!canvas)return;
  let watch,drag,speed=0,lastTime=0,lastDraw=0,visible=false,failed=false;
  const target={yaw,pitch};
  const reset=()=>{
    settings.yaw=target.yaw;settings.pitch=target.pitch;speed=0;
  };
  reset();
  models.set(canvas.id,{reset,settings});
  const resetButton=$('[data-reset="'+canvas.id+'"]');
  if(resetButton)resetButton.onclick=reset;
  function rotateBy(angle){
    settings.yaw+=angle;
    if(settings.mode==='power'){
      settings.power=Math.min(100,settings.power+Math.abs(angle)*4.5);
      $('#tools output').textContent=Math.round(settings.power)+' %';
    }
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,t:e.timeStamp};speed=0;
  };
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    const angle=dx*5/canvas.clientWidth;
    rotateBy(angle);
    settings.pitch=Math.max(-1.25,Math.min(1.25,settings.pitch+dy*.006));
    speed=Math.max(-3,Math.min(3,angle*1000/Math.max(12,e.timeStamp-drag.t)));
    Object.assign(drag,{x:e.clientX,y:e.clientY,t:e.timeStamp});
  };
  function tap(){
    if(canvas.id==='demo')select((activeIndex+1)%modes.length);
    if(canvas.id==='antique')changeEra(goal>=.5?0:1);
    if(canvas.id==='heroModel')chooseColor((home.style+1)%3);
  }
  canvas.onpointerup=e=>{
    if(drag&&Math.hypot(drag.startX-e.clientX,drag.startY-e.clientY)<6)tap();
    drag=null;
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotateBy(e.key==='ArrowLeft'?-.24:.24)}
    if(e.key==='Enter')tap();
    if(e.key==='Home')reset();
  };
  function fallback(){
    const src=settings.past>=.5?'pocket':'front';
    canvas.style.background='url(assets/'+src+'.webp) center/contain no-repeat';
    if(resetButton)resetButton.hidden=true;
    if(settings===state){
      const readout=$('#altDisplay');
      readout.hidden=false;
      readout.textContent=({translate:state.phrase,pulse:state.bpm+' уд/мин',plan:state.event,sky:state.temp,power:Math.round(state.power)+'%'})[state.mode]||'';
    }
  }
  function draw(t){
    if(!visible)return;
    requestAnimationFrame(draw);
    if(dialog?.open||document.hidden)return;
    const dt=Math.min(.06,(t-lastTime)/1000);lastTime=t;
    if(settings===historyState){
      const diff=goal-settings.past;
      settings.past+=reduced?diff:Math.sign(diff)*Math.min(Math.abs(diff),dt*1.7);
    }
    if(!drag)speed*=Math.exp(-dt*6);
    if(!drag&&Math.abs(speed)>.001)settings.yaw+=speed*dt;
    const active=drag||Math.abs(speed)>.01||Math.abs(goal-settings.past)>.001;
    if(t-lastDraw<(active?15:reduced?220:33))return;
    lastDraw=t;
    if(failed){fallback();return}
    const scroll=canvas.id==='heroModel'?Math.min(1,scrollY/innerHeight):0;
    const drift=reduced||drag?0:Math.sin(t*.00066)*.055+scroll*.7;
    watch.draw({...settings,yaw:settings.yaw+drift},reduced?Math.floor(t/1000):t/1000);
  }
  new IntersectionObserver(([entry])=>{
    const wasVisible=visible;
    visible=entry.isIntersecting;
    if(!visible||wasVisible)return;
    if(!watch&&!failed){
      try{
        watch=createWatch(canvas);
        new ResizeObserver(()=>watch.resize()).observe(canvas);
      }catch(error){failed=true;fallback()}
    }
    requestAnimationFrame(draw);
  },{rootMargin:'100px'}).observe(canvas);
}
const swatches=[...document.querySelectorAll('.swatches button')];
function chooseColor(i){
  home.style=state.style=i;
  swatches.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
  if($('#tint'))$('#tint').value=i;
}
swatches.forEach((button,i)=>button.onclick=()=>chooseColor(i));
let goal=1;
function changeEra(value){
  goal=value;
  models.get('antique')?.reset();
  const past=value>=.5;
  $('#era').value=(1-value)*100;
  $('#history').classList.toggle('future',!past);
  document.querySelectorAll('[data-era]').forEach(b=>b.setAttribute('aria-pressed',String(Boolean(+b.dataset.era)===past)));
  $('#eraTitle').textContent=past?'Время в кармане.':'Время на руке.';
  $('#eraText').textContent=past?'Карманные часы пристёгивали цепочкой к жилету. Внутри корпуса пружина приводила в движение шестерёнки и стрелки. Чтобы проверить время, часы приходилось доставать из кармана.':'С ремешком на запястье хватало короткого взгляда на стрелки. Потом их сменили цифры, и на одном экране поместились календарь, прогноз и переводчик. У «Орбиты» экран стал частью самого браслета.';
}
if($('#era')){
  $('#era').oninput=e=>changeEra(1-e.target.value/100);
  $('#era').onchange=e=>changeEra(e.target.value<50?1:0);
  document.querySelectorAll('[data-era]').forEach(b=>b.onclick=()=>changeEra(+b.dataset.era));
  changeEra(1);
}
mount($('#heroModel'),home,-.62,.22);
mount($('#demo'),state,-.23,.1);
mount($('#antique'),historyState,-.37,.1);
function reset(){models.get('demo')?.reset()}
function displayCharge(){ $('#tools output').textContent=Math.round(state.power)+' %' }
const links=[...document.querySelectorAll('nav a')];
const sections=[...document.querySelectorAll('main section')];
function position(){
  $('header').classList.toggle('scrolled',scrollY>10);
  const current=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.42).at(-1);
  links.forEach(a=>a.classList.toggle('active',a.hash==='#'+current?.id));
}
addEventListener('scroll',position,{passive:true});
position();
const inline=$('#inlineFilm');
const showcase=$('.showcase');
const movieButtons=document.querySelectorAll('[data-movie]');
function setView(film){
  showcase.classList.toggle('is-film',film);
  $('#showFilm').setAttribute('aria-pressed',String(film));
  $('#showWatch').setAttribute('aria-pressed',String(!film));
  $('.swatches').hidden=film;
  if(!film)video.pause();
}
function playFilm(){
  if('speechSynthesis' in window)speechSynthesis.cancel();
  if(inline){
    setView(true);
    if(video.muted||video.ended||video.volume===0)video.currentTime=0;
    video.muted=false;
    if(video.volume===0)video.volume=1;
    const rect=video.getBoundingClientRect();
    if(rect.top<$('header').offsetHeight||rect.bottom>innerHeight){
      video.scrollIntoView({block:'center',behavior:'instant'});
    }
  }else dialog.showModal();
  video.play().catch(()=>{video.controls=true});
}
movieButtons.forEach(button=>button.onclick=playFilm);
if(inline){
  const primary=$('.heroActions button');
  const headerPlay=$('.bar .play');
  function updateLabel(){
    const audible=!video.muted&&video.volume>0;
    const playing=!video.paused&&!video.ended;
    const label=video.ended?'Смотреть заново':!audible?'Смотреть со звуком':playing?'Пауза':'Продолжить';
    primary.lastChild.textContent=label;
    headerPlay.lastChild.textContent=label==='Смотреть со звуком'?'Со звуком':label;
    for(const b of [primary,headerPlay]){
      b.classList.toggle('pausing',playing&&audible);
      b.onclick=playing&&audible?()=>video.pause():playFilm;
    }
  }
  for(const event of ['play','pause','volumechange','ended'])video.addEventListener(event,updateLabel);
  $('#showFilm').onclick=()=>{setView(true);video.play().catch(()=>{})};
  $('#showWatch').onclick=()=>setView(false);
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting&&!video.paused)video.pause();
  }).observe(video);
  updateLabel();
}else{
  $('.close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  dialog.onclose=()=>video.pause();
}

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
    const timeout=setTimeout(()=>{if(controller.signal===signal)controller.abort()},12000);
    const get=async url=>(await fetch(url,{signal})).json();
    const air=get('https://air-quality-api.open-meteo.com/v1/air-quality'+params+'european_aqi').catch(()=>null);
    const forecastURL='https://api.open-meteo.com/v1/forecast'+params+'temperature_2m,weather_code&hourly=precipitation_probability&forecast_hours=13&timezone=auto';
    const weather=await get(forecastURL).catch(()=>null);
    clearTimeout(timeout);
    if(controller.signal!==signal||state.mode!=='sky')return;
    const data=weather?.current,live=Number.isFinite(data?.temperature_2m);
    const number=live?Math.round(data.temperature_2m):temp;
    state.temp=(number>0?'+':'')+number+'°';
    const code=data?.weather_code;
    state.cloud=!live?'Пример':code===0?'Ясно':code<=3?'Облачно':code<=48?'Туман':code<60?'Морось':code<70?'Дождь':code<80?'Снег':code<85?'Ливень':code<90?'Снегопад':'Гроза';
    
    const hourly=weather?.hourly;
    const wet=hourly?.precipitation_probability.findIndex((v,i)=>i>0&&v>=50);
    let forecast='';
    if(live&&wet>0){
      const time=hourly.time[wet].slice(-5);
      forecast='Осадки в '+time+' с вероятностью '+hourly.precipitation_probability[wet]+' %. ';
      state.cloud='Осадки в '+time;
    }else if(live&&hourly?.precipitation_probability.slice(1).every(Number.isFinite)){
      forecast='В ближайшие 12 часов вероятность осадков ниже 50 %. ';
    }
    output.textContent=name+' · '+state.temp+' · '+state.cloud;
    air.then(result=>{
      const index=result?.current?.european_aqi;
      if(controller.signal===signal&&Number.isFinite(index))output.textContent+=' · Индекс воздуха (EU) '+index;
    });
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
  $('#tools button').onclick=()=>{state.power=67;reset();displayCharge()};displayCharge();
}
function style(){
  tools.innerHTML='<p>Подберите изгиб экрана и цвет циферблата.</p><label>Изгиб <input aria-label="Изгиб" type="range" min="0" max="10" value="'+Math.round(10*(state.flex||0))+'"></label><select aria-label="Цвет" id="tint">'+options(['Ледяной','Янтарный','Мятный'])+'</select>';
  $('#tools input').oninput=e=>state.flex=e.target.value/10;
  $('#tint').value=state.style||0;$('#tint').onchange=e=>chooseColor(+e.target.value);
}
function select(i){
  activeIndex=i;
  if(state.mode==='sky')controller?.abort();
  reset();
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

import * as T from './assets/three.js';

const PI = Math.PI;
const tau = 2*PI;
const world = new Image();
world.src = new URL('./assets/world.webp', import.meta.url);
const clamp = (n,a,b) => Math.min(b,Math.max(a,n));
const colors = ['#95e2ff','#ffb883','#a9ffc3'];
const roman = ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];

function texture(w,h){
  const canvas = document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

function drawFace(tex,state,t){
  const c=tex.image.getContext('2d');
  const ink=colors[state.style||0];
  const grad=c.createLinearGradient(0,0,0,1024);
  grad.addColorStop(0,'#346899');grad.addColorStop(.22,'#102b4a');grad.addColorStop(.64,'#041325');grad.addColorStop(1,'#18476d');
  c.fillStyle=grad;c.fillRect(0,0,600,1024);
  const text=(s,y,size,col='white',weight=500)=>{
    c.textAlign='center';c.fillStyle=col;c.font=weight+' '+size+'px Manrope,Arial';c.fillText(s,300,y,534);
  };
  const line=(x,y,x2,y2,color,width=3)=>{
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();
  };
  const pulse=(y,color)=>{
    for(let i=0;i<112;i++){
      const k=i/112;
      const h=5+Math.pow(Math.sin(i*.39+t*3),2)*(12+27*Math.sin(k*PI)**2);
      line(72+4.1*i,y-h,72+4.1*i,y+h,color,2.7);
    }
  };
  const time=state.now||new Date();
  const clock=time.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'});
  const date=time.toLocaleDateString('ru',{weekday:'short',day:'numeric',month:'long'});
  const mode=state.mode||'home';
  line(125,72,475,72,ink,5);
  if(mode==='home'||mode==='style'){
    text(clock,300,164,'#effaff',550);
    text(date.charAt(0).toUpperCase()+date.slice(1),376,47,ink);
    const glow=c.createRadialGradient(300,606,134,300,606,237);
    glow.addColorStop(0,ink+'ab');glow.addColorStop(1,ink+'00');c.fillStyle=glow;c.fillRect(0,380,600,460);
    if(world.naturalWidth)c.drawImage(world,108,454,384,308);
    c.save();c.translate(300,608);c.rotate(-.34);
    c.strokeStyle=ink;c.lineWidth=2.3;c.beginPath();c.ellipse(0,0,249,51,0,0,PI);c.stroke();
    c.fillStyle='white';c.beginPath();c.arc(202,30,6,0,tau);c.fill();c.restore();
    for(let i=0;i<31;i++){
      const x=105+i*13;
      line(x,840,x,840+(i%5?12:24),i===15?'#ff6536':ink,i===15?6:2);
    }
    text('О Р Б И Т А',917,31,ink,700);
  }else{
    const screens={
      translate:['ПЕРЕВОД',state.phrase||'Bonjour','RU   →   '+(state.lang||'FR'),state.source||'Добрый день'],
      pulse:['ПУЛЬС',state.bpm?String(state.bpm):'—',state.bpm?'уд/мин':'Касаний: '+(state.beatCount||0)+' / 4',state.bpm?'Ритм сердца':'В такт пульсу'],
      sky:['ПОГОДА',state.temp||'+18°',state.city||'Сочи',state.cloud||'Ясно'],
      plan:['АССИСТЕНТ',state.when||'18:30','В планах',state.event||'Прогулка'],
      power:['ЗАРЯД',Math.round(state.power||67)+'%','Энергия движения','Зарядка']
    };
    const [title,big,unit,sub]=screens[mode];
    text(title,225,46,ink,700);text(big,465,120);text(unit,554,42,ink);
    if(mode==='power'){
      c.fillStyle='#e9ffff28';c.fillRect(75,680,450,18);c.fillStyle=ink;c.fillRect(75,680,4.5*(state.power||67),18);
    }else if(mode==='pulse'&&state.beatCount!==undefined){
      const red='#ff8190';
      line(85,696,515,696,red+'55',3);
      const beats=Math.min(4,state.beatCount);
      for(let i=0;i<beats;i++){
        const x=136+i*109;
        const peak=i===beats-1&&performance.now()-state.beatAt<230?90:51;
        line(x-46,696,x-13,696,red,5);
        line(x-13,696,x,696-peak,red,5);
        line(x,696-peak,x+14,696+peak*.5,red,5);
        line(x+14,696+peak*.5,x+28,696,red,5);
        line(x+28,696,x+62,696,red,5);
      }
    }else pulse(693,mode==='pulse'?'#ff869c':ink);
    text(sub,840,53);
  }
  line(140,961,460,961,ink,5);tex.needsUpdate=true;
}

function dial(tex,date){
  const c=tex.image.getContext('2d');
  const g=c.createRadialGradient(440,360,70,512,512,512);
  g.addColorStop(0,'#fff6d9');g.addColorStop(.89,'#d6b989');g.addColorStop(1,'#745238');
  c.fillStyle=g;c.fillRect(0,0,1024,1024);
  c.save();c.translate(512,512);c.fillStyle='#362014';c.strokeStyle='#593615';
  for(let i=0;i<60;i++){
    c.fillRect(-2,-486,i%5?3:7,i%5?21:36);
    if(i%5===0){c.font='78px Georgia';c.textAlign='center';c.fillText(roman[i/5],0,-366);}
    c.rotate(tau/60);
  }
  c.font='29px Georgia';c.fillText('О Р Б И Т А',0,-156);
  for(const [turn,len,w] of [[date.getHours()/12+date.getMinutes()/720,238,19],[date.getMinutes()/60,351,12],[date.getSeconds()/60,405,3]]){
    c.save();c.rotate(turn*tau);c.beginPath();c.moveTo(0,57);c.lineTo(-w,-len*.6);c.lineTo(0,-len);c.lineTo(w,-len*.6);c.fill();c.restore();
  }
  c.beginPath();c.arc(0,0,26,0,tau);c.fill();c.restore();tex.needsUpdate=true;
}

function mesh(root,geo,mat){
  const object=new T.Mesh(geo,mat);root.add(object);return object;
}
function metal(color){
  return new T.MeshStandardMaterial({color,metalness:.86,roughness:.22});
}
function studio(renderer){
  const env=new T.Scene();env.background=new T.Color('#182c45');
  for(const [x,y,z,w,h,power] of [[-4,2,1,1,8,6],[4,1,0,1.4,8,4],[0,5,-2,7,2,5],[0,-5,1,7,.7,3],[-1,1,5,.35,6,2],[2,0,-5,2,5,3]]){
    const softbox=mesh(env,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(.74,.89,1).multiplyScalar(power)}));
    softbox.position.set(x,y,z);softbox.lookAt(0,0,0);
  }
  const pmrem=new T.PMREMGenerator(renderer);
  const map=pmrem.fromScene(env,.03, .1, 50,{size:128}).texture;
  pmrem.dispose();return map;
}
function antique(root){
  const gold=metal('#da9649'),dark=metal('#6c3d1d');
  const body=mesh(root,new T.CylinderGeometry(1.18,1.16,.28,128),dark);body.rotation.x=PI/2;
  function ring(radius,thick,z,mat=gold){
    const o=mesh(root,new T.TorusGeometry(radius,thick,16,128),mat);o.position.z=z;return o;
  }
  ring(1.14,.072,.127);ring(1.04,.038,.172);ring(1.104,.014,.193,dark);ring(1.18,.034,-.09);
  const map=texture(1024,1024);
  mesh(root,new T.CircleGeometry(1.05,128),new T.MeshBasicMaterial({map})).position.z=.15;
  ring(.235,.042,0).position.y=1.5;
  mesh(root,new T.CylinderGeometry(.115,.13,.22,32),gold).position.y=1.27;
  for(let i=0;i<12;i++){
    const r=ring(.135-.00085*(i-6)**2,.012,0);r.rotation.x=PI/2;r.position.y=1.266+.014*i;
  }
  return map;
}
function bracelet(group){
  const face=texture(600,1024);
  const rim=metal('#c2e2fa'), edge=metal('#6f98bb');
  const glass=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`varying vec3 n;varying vec3 p;
    void main(){n=normalMatrix*normal;vec4 mv=modelViewMatrix*vec4(position,1.);p=mv.xyz;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`varying vec3 n;varying vec3 p;
    void main(){
      vec3 N=normalize(n),V=normalize(-p),R=reflect(-V,N);
      float f=pow(1.-abs(dot(V,N)),2.2);
      float ribbon=smoothstep(.84,.99,abs(R.y+.2*R.x));
      float strip=pow(max(0.,dot(R,normalize(vec3(-.8,.32,.3)))),34.);
      float glint=pow(abs(sin(8.*R.y+R.x*2.)),64.)*.26;
      float shine=clamp(.42*ribbon+.86*strip+f+glint,0.,1.);
      gl_FragColor=vec4(mix(vec3(.19,.37,.55),vec3(.92,.99,1.),shine),.23+.76*shine);
    }`});
  const parts=[];
  function surface(a,b,r,mat,side=0,steps=180){
    const g=new T.BufferGeometry(),pos=[],uv=[],idx=[];
    for(let i=0;i<=steps;i++){
      for(let j=0;j<=24;j++){
        pos.push(0,0,0);uv.push(j/24,i/steps);
        if(i&&j){const k=i*25+j;idx.push(k-26,k-25,k,k-26,k,k-1);}
      }
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
    const obj=mesh(group,g,mat);parts.push({obj,a,b,r,side,steps});
    return obj;
  }
  surface(-PI,PI,0,glass);surface(-PI,PI,-.077,glass);
  for(const side of [-1,1])surface(-PI,PI,0,glass,side);
  const arc=1.015;
  surface(-arc-.04,arc+.04,.012,new T.MeshStandardMaterial({color:'#0a203a',metalness:.5,roughness:.2,side:T.DoubleSide}));
  surface(-arc,arc,.023,new T.MeshBasicMaterial({map:face}));
  const rails=new T.Group();group.add(rails);
  function form(flex){
    function point(a,u,r){
      const bulge=Math.exp(-Math.pow(a/.76,2));
      const width=.365+(.38+flex*.09)*bulge;
      const radius=1.145+r+.072*(1-u*u)*bulge;
      return new T.Vector3(width*u,Math.sin(a)*radius*(1.13-flex*.09),Math.cos(a)*radius*(1+flex*.10));
    }
    for(const {obj,a,b,r,side,steps} of parts){
      const g=obj.geometry,p=g.attributes.position;
      for(let i=0;i<=steps;i++)for(let j=0;j<=24;j++){
        const v=point(a+(b-a)*i/steps,side||((j/12-1)*(r>0?.953:1)),side?-.077*j/24:r);
        p.setXYZ(i*25+j,v.x,v.y,v.z);
      }
      p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
    }
    for(const rail of rails.children)rail.geometry.dispose();rails.clear();
    for(const side of [-1,1]){
      for(const [r,size,mat] of [[.003,.019,rim],[-.077,.012,edge]]){
        const path=Array.from({length:180},(_,i)=>point(-PI+tau*i/180,side,r));
        mesh(rails,new T.TubeGeometry(new T.CatmullRomCurve3(path,true),180,size,8,true),mat);
      }
      const points=Array.from({length:81},(_,i)=>point(-arc+2*arc*i/80,side*.976,.023));
      mesh(rails,new T.TubeGeometry(new T.CatmullRomCurve3(points),80,.009,8),rim);
    }
  }
  form(0);
  return {face,form};
}

export function createWatch(canvas,film=false){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:film});
  renderer.setPixelRatio(film?1:Math.min(devicePixelRatio,2));
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.1,80);
  scene.environment=studio(renderer);
  const modern=new T.Group(),old=new T.Group();scene.add(modern,old);
  const model=bracelet(modern),clock=antique(old);
  const light=new T.DirectionalLight(0xfff2dd,2);light.position.set(-3,4,5);scene.add(light);
  scene.add(new T.HemisphereLight(0xe5f6ff,0x7084aa,1.3));
  let last='',flex=0;
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  resize();
  function draw(s,t){
    const k=s.past||0;
    const stamp=JSON.stringify([k>.2,s.mode,s.style,s.phrase,s.temp,s.event,s.bpm,s.beatAt,s.power,s.when,world.naturalWidth,Math.floor(t*(s.mode&&s.mode!=='home'?16:1))]);
    if(stamp!==last){drawFace(model.face,s,t);if(k>.2||film)dial(clock,s.now||new Date());last=stamp;}
    if(flex!==(s.flex||0)){flex=s.flex||0;model.form(flex);}
    const zoom=s.zoom||1;
    camera.position.set(0,0,(film?6.55:6.28)/Math.min(1,camera.aspect)/zoom);
    const yaw=s.yaw??-.57,pitch=s.pitch??.13;
    modern.rotation.set(pitch,yaw,s.roll??-.19,'YXZ');
    old.rotation.set(pitch,yaw*.56,.12,'YXZ');
    modern.rotation.y-=k*PI;old.rotation.y+=(1-k)*PI;
    modern.position.x=-k*1.4;
    old.position.x=(1-k)*1.4;
    modern.visible=k<.78;old.visible=k>.22;
    modern.scale.setScalar(1-T.MathUtils.smootherstep(k,.18,.78));
    old.scale.setScalar(.97*T.MathUtils.smootherstep(k,.22,.82));
    for(const o of [modern,old])o.position.set(o.position.x+(s.x||0),(s.y||0)+.034*Math.sin(t*1.22)-(o===old?.18:0),0);
    renderer.render(scene,camera);
  }
  return {draw,resize,object:modern,old};
}



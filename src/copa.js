import {workshop,machine,pilot} from './garage.js'
import * as T from 'three'
import './copa.css'
const $=s=>document.querySelector(s),menu=$('#menu'),hud=$('#hud'),touch=$('#touch')
const {sin,cos,PI,abs,min,max,floor}=Math,tau=PI*2,V=T.Vector3,clamp=(n,a,b)=>min(b,max(a,n))
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
document.body.prepend(renderer.domElement)
const camera=new T.PerspectiveCamera(62,1,.08,1200)
const garage=workshop(renderer)
let inspect=false
function resize(){renderer.setPixelRatio(min(devicePixelRatio,1.5,Math.sqrt(2100000/innerWidth/innerHeight)));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
onresize=resize;resize()
const tracks=[
 ['Yahuarcocha','La laguna · Atardecer',[[0,-80],[96,-65],[126,-12],[90,48],[8,86],[-107,64],[-135,4],[-87,-69]],0xffdda9,0x396d93],
 ['Ciudad Blanca','Centro · Mañana',[[0,-84],[84,-84],[115,-52],[108,3],[36,12],[27,79],[-65,83],[-106,57],[-104,0],[-53,-15],[-45,-73]],0xffefd7,0x408fcc],
 ['El Mirador','Lomas de Ibarra · Crepúsculo',[[0,-94],[95,-71],[114,-25],[56,23],[115,80],[55,112],[-33,64],[-106,102],[-140,44],[-62,-16],[-110,-82]],0xffba96,0x363964]]
const colors=[0xff3922,0x08c8cc,0xffce14,0x8843fa,0x78db32,0xff5c9b],names=['Tú','La Flaca','Ñaño','La Pila','Chulla','El Profe']
let scene,curve,L,points,side,seed,cars,items,map,level=0,paint=0,mode=0,difficulty=1,state='menu',clock=0,score=[],order=[],toast='',until=0,closeCam=false
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const mod=(d,l)=>((d%l)+l)%l
function pos(d,x=0,y=0){let u=mod(d,L)/L*points.length,i=floor(u),j=(i+1)%points.length,f=u-i;let p=points[i].clone().lerp(points[j],f).addScaledVector(side[i],x*(1-f)).addScaledVector(side[j],x*f);p.y+=y;return p}
function yaw(d){let n=side[floor(mod(d,L)/L*side.length)];return Math.atan2(-n.z,n.x)}
const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,16),ball=new T.SphereGeometry(.5,16,10),leaf=new T.IcosahedronGeometry(.5,0)
let mats,batches
function material(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c}));return mats.get(c)}
function part(group,g,c,x,y,z,w,h,b,ry=0,rz=0){
 const m=material(c),o=group?new T.Mesh(g,m):new T.Object3D()
 o.position.set(x,y,z);o.scale.set(w,h,b);o.rotation.order='YXZ';o.rotation.set(0,ry,rz)
 if(group)group.add(o)
 else{let key=g.id+':'+m.id;if(!batches.has(key))batches.set(key,{g,m,a:[]});o.updateMatrix();batches.get(key).a.push(o.matrix)}
 return o
}
function texture(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function label(str,bg='#122434',fg='#ffda48'){let map=texture(1024,128,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font='italic 1000 85px Arial';c.textAlign='center';c.fillText(str,512,94,970)});return new T.MeshBasicMaterial({map})}
function mesh(g,m){let o=new T.Mesh(g,m);scene.add(o);return o}
function ribbon(a,b,y,m,repeat=1){let v=[],uv=[],ix=[]
 for(let i=0;i<=points.length;i++){let d=L*i/points.length
 for(let x of [a,b])v.push(...pos(d,x,y).toArray())
 uv.push(0,d/repeat,1,d/repeat);let k=i*2;if(i)ix.push(k-2,k,k-1,k-1,k,k+1)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();mesh(g,material(m))}
function build(){
 if(scene){const resources=new Set();scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&![cube,cyl,ball,leaf].includes(o.geometry))resources.add(o.geometry);if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}});resources.forEach(o=>o.dispose())}
 seed=742+level;mats=new Map();batches=new Map();scene=new T.Scene()
 let [,,path,horizon,sky]=tracks[level]
 curve=new T.CatmullRomCurve3(path.map(([x,z],i)=>new V(x,level===2?7*sin(i*1.45):level===0?1.1*sin(i*2):0,z)),true)
 curve.arcLengthDivisions=3000;L=curve.getLength();points=curve.getSpacedPoints(1400);points.pop()
 side=points.map((p,i)=>{let a=points[(i+1)%points.length].clone().sub(p);return new V(a.z,0,-a.x).normalize()})
 scene.fog=new T.FogExp2(horizon,.0043)
 scene.add(new T.HemisphereLight(0xfff4e8,0x9691a5,level===2?1.1:1.65))
 let sun=new T.DirectionalLight(level===1?0xfff6e6:0xffd29a,2.45);sun.position.set(38,25,-26);scene.add(sun)
 const dome=mesh(new T.SphereGeometry(900,48,28),new T.ShaderMaterial({side:T.BackSide,uniforms:{hi:{value:new T.Color(sky)},lo:{value:new T.Color(horizon)}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;uniform vec3 hi,lo;void main(){vec3 n=normalize(v);float s=max(0.,dot(n,normalize(vec3(1.,.22,-.52))));vec3 c=mix(lo,hi,smoothstep(-.04,.55,n.y));c+=vec3(1.,.65,.26)*(pow(s,14.)*.58+pow(s,350.)*1.9+step(.99965,s)*5.);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}))
 dome.renderOrder=-1
 for(let k=0;k<3;k++){
 let g=new T.PlaneGeometry(1,1,360,18),p=g.attributes.position
 for(let i=0;i<p.count;i++){let a=(i%361)/360*tau,r=248+k*105+floor(i/361)*6,h=55+k*26+30*sin(5*a+k)+16*sin(11*a)+6*sin(29*a)+rnd()*6;p.setXYZ(i,r*sin(a),h*(1-floor(i/361)/18)-19,r*cos(a))}
 g.computeVertexNormals();mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,color:[0x555940,0x514b58,0x5a6076][k],flatShading:true}))}
 part(null,cube,level===0?0x648e98:0x697046,0,-12,0,1000,1,1000)
 if(!level){let water=mesh(new T.PlaneGeometry(230,162),new T.ShaderMaterial({vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float f=fract(sin(dot(floor(v*vec2(.5,9.)),vec2(17.13,34.7)))*4437.);gl_FragColor=vec4(mix(vec3(.24,.47,.54),vec3(1.,.86,.61),.12+f*.18+smoothstep(.85,1.,f)*.45),1.);}' }));water.rotation.x=-PI/2;water.position.y=-1.7}
 let asphalt=texture(768,1024,(c,w,h)=>{c.fillStyle='#49484c';c.fillRect(0,0,w,h)
 for(let i=0;i<145000;i++){c.fillStyle=rnd()<.5?'#fff1':'#0002';c.fillRect(rnd()*w,rnd()*h,2,2)}
 for(let x of [160,230,510,580]){let grad=c.createLinearGradient(x-45,0,x+45,0);grad.addColorStop(0,'#0000');grad.addColorStop(.5,'#10101839');grad.addColorStop(1,'#0000');c.fillStyle=grad;c.fillRect(x-45,0,90,h)}
 for(let i=0;i<12;i++){let x=rnd()*w,y=rnd()*h;c.beginPath();c.moveTo(x,y);for(let j=0;j<25;j++)c.lineTo(x+=rnd()*10-4,y+=rnd()*9);c.strokeStyle='#14141766';c.stroke()}})
 asphalt.wrapT=T.RepeatWrapping
 ribbon(-19,19,-.06,level===1?0xa89d87:0x808044)
 ribbon(-6,6,0,new T.MeshStandardMaterial({map:asphalt,roughness:.62}),17)
 const kerb=texture(32,128,c=>{c.fillStyle='white';c.fillRect(0,0,32,128);c.fillStyle='#ca3023';c.fillRect(0,0,32,64)});kerb.wrapT=T.RepeatWrapping
 for(let s of [-1,1]){ribbon(5.26*s-.07,5.26*s+.07,.018,0xfff2db);ribbon(5.72*s-.3,5.72*s+.3,.023,new T.MeshLambertMaterial({map:kerb}),4)}
 const signs=['HELADOS DE PAILA','YAHUAR KART','NOGADAS','IBARRA  •  EC','ARROPE DE MORA','¡DALE, ÑAÑO!'].map((s,i)=>label(s,i%2?'#192532':'#ae3020','#fff1d4'))
 const trackPart=(g,m,d,x,y,w,h,b,ang=0)=>part(null,g,m,...pos(d,x,y).toArray(),w,h,b,yaw(d)+ang)
 for(let i=0;i<L;i+=3){
 for(let s of [-1,1]){
 trackPart(cube,0x777b78,i,6.72*s,.53,.16,.32,3.26)
 trackPart(cube,0x353941,i,6.78*s,.36,.16,.8,.15)
 if(i%24===0)trackPart(cube,signs[floor(rnd()*6)],i,6.7*s,1.1,5.6,.74,.09,PI/2)
 if(i%9===0&&level===1){
 let h=4+rnd()*7
 trackPart(cube,[0xeee3cf,0xeab87f,0xfff5df][floor(rnd()*3)],i,13*s,h/2-1,7.7,h+2,9.1)
 trackPart(cube,0x994a2c,i,13*s,h,8.6,.5,9.3)
 for(let z of [-2.6,0,2.6])for(let y=1.5;y<h-1;y+=3)trackPart(cube,0x26424a,i+z,9*s,y,.28,2,1.35)
 }else if((s===1||level!==0)&&rnd()<.54){
 let x=s*(9+rnd()*7),h=3+rnd()*7
 trackPart(cyl,0x443023,i,x,h*.35,.37,h*.9,.37)
 for(let j=0;j<5;j++)trackPart(leaf,[0x465426,0x627131,0x30472b,0x889340][j%4],i+rnd()*2,x+rnd()*2,h*(.62+j*.09),3+rnd()*2,3.8,4)
 }
 if(level!==1)for(let j=0;j<5;j++)trackPart(leaf,j%2?0x8d8a45:0x495928,i+j*.6,s*(7+rnd()*2),.12,.7,rnd()*1.1,.6)
 }
 }
 for(let s of [-1,1])trackPart(cube,0x21303b,0,s*6.24,2.7,.53,5.5,.58)
 trackPart(cube,label('YAHUAR  /  IBARRA'),0,0,5.1,13.3,1.65,.68)
 for(let i=0;i<20;i++)for(let j=0;j<2;j++)trackPart(cube,(i+j)%2?0xffffff:0x16181b,j*.55,i*.55-5.225,.029,.55,.019,.55)
 for(let {g,m,a} of batches.values()){let o=new T.InstancedMesh(g,m,a.length);a.forEach((v,i)=>o.setMatrixAt(i,v));scene.add(o)}
 items=Array.from({length:10},(_,i)=>{let d=L*(i+.55)/10,x=[-3,2,0,3,-2][i%5],o=new T.Group();scene.add(o);part(o,cyl,[0xffbf20,0xb65aff,0x53dfb1][i%3],0,0,0,1.22,.24,1.22,0,PI/2);part(o,ball,0xfff4b0,0,0,0,.29,.88,.88);part(o,cube,0xa22a41,0,0,0,.34,.55,.17);o.position.copy(pos(d,x,1));return {d,x,o,back:0,kind:i%3}})
 cars=Array.from({length:mode===2?1:6},(_,i)=>kart(i))
 map=points.filter((_,i)=>i%20===0).map(p=>p.x+','+p.z).join(' ')
}
function kart(i){
 let o=new T.Group(),color=colors[(i+paint)%6],black=0x17181d,metal=0x83888e
 scene.add(o)
 const add=(g,m,...a)=>part(o,g,m,...a)
 const wheels=[],lights=[]
 if(!i){machine(o,color,false);pilot(o,color);for(let s of [-1,1])lights.push(add(cube,new T.MeshBasicMaterial({color:0xff3311}),s*.777,.326,-1.425,.237,.064,.018))}
 if(i){
 add(cube,black,0,.25,0,1.65,.21,2.56)
 add(cube,color,0,.49,1.1,1.93,.38,.62)
 add(cube,black,0,.24,-1.38,1.96,.25,.19)
 add(cube,color,0,.46,-1.32,1.68,.34,.18)
 add(cube,0xffffff,0,.46,-1.425,.52,.32,.04)
 add(cube,black,0,.46,-1.45,.09,.25,.02)
 for(let s of [-1,1]){
 add(cube,color,s*.8,.45,0,.48,.48,1.14)
 add(cube,0xffffff,s*.8,.58,0,.51,.089,.88)
 for(let z of [-.96,.94]){
 wheels.push(add(cyl,black,s*.89,.34,z,.69,.46,.69,0,PI/2))
 add(cyl,metal,s*1.13,.34,z,.37,.045,.37,0,PI/2)
 add(cyl,black,s*1.16,.34,z,.23,.055,.23,0,PI/2)}
 lights.push(add(cube,new T.MeshBasicMaterial({color:0xff3311}),s*.65,.48,-1.43,.31,.105,.035))
 add(ball,color,s*.37,.91,.26,.29,.29,.86)
 }
 add(cube,black,0,.76,-.44,.85,.94,.25)
 add(ball,color,0,.93,0,.89,1.02,.78)
 add(ball,0xfaf0da,0,1.54,0,.9,.91,.95)
 add(ball,color,0,1.55,0,.92,.66,.98)
 add(ball,0x132437,0,1.54,.18,.94,.45,.76)
 add(cube,color,0,1.97,0,.15,.04,.34)
 for(let j=0;j<6;j++)add(cube,metal,.55,.42+j*.067,-.92,.42,.036,.51)
 }
 const shadow=texture(64,64,c=>{let gr=c.createRadialGradient(32,32,4,32,32,32);gr.addColorStop(0,'#000e');gr.addColorStop(1,'#0000');c.fillStyle=gr;c.fillRect(0,0,64,64)})
 add(new T.PlaneGeometry(3.9,4.9),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),0,.053,0,1,1,1).rotation.x=-PI/2
 return {i,o,wheels,lights,d:-3-floor(i/2)*4,x:i%2?2:-2,speed:0,slide:0,shield:0,boost:0,charge:0,lap:0,last:0,times:[],finish:0}
}
const keys=new Set(),down=(...a)=>a.some(k=>keys.has(k))
let audio,osc,gain,mute=false
function sound(){
 if(!window.AudioContext)return
 if(!audio){audio=new AudioContext();osc=audio.createOscillator();gain=audio.createGain();gain.gain.value=0;osc.type='triangle';osc.connect(gain).connect(audio.destination);osc.start()}
 audio.resume()
}
function beep(f,t=.17){if(!audio||mute)return;let a=audio.createOscillator(),g=audio.createGain();a.frequency.value=f;g.gain.value=.08;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+t);a.connect(g).connect(audio.destination);a.start();a.stop(audio.currentTime+t)}
const read=k=>{try{return +localStorage.getItem('yk2'+k)||0}catch{return 0}},save=(k,v)=>{try{localStorage.setItem('yk2'+k,v)}catch{}}
const time=t=>floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')
const btn=(a,s,cls='')=>'<button class="'+cls+'" data-action="'+a+'">'+s+'</button>'
const choices=(list,val,key)=>'<section>'+list.map((s,i)=>btn(key+i,s,i===val?'active':'')).join('')+'</section>'
function home(){
 state='menu';hud.hidden=touch.hidden=true;keys.clear()
 if(mode===0)level=0
 inspect=false
 menu.innerHTML=`<small>IBARRA   /   BOX 07   •   ECUADOR</small><h1>YAHUAR <br><em>KART</em></h1>
 ${choices(['Copa Ibarra','Carrera libre','Contrarreloj'],mode,'m')}
 ${mode?choices(tracks.map(t=>t[0]),level,'l'):'<p>Yahuarcocha   →   Ciudad Blanca   →   El Mirador</p>'}
 ${mode!==2?choices(['Paseo','Competencia','Experto'],difficulty,'d'):'<p>Corre en solitario y supera tu mejor vuelta.</p>'}
 <section>${colors.map((c,i)=>btn('p'+i,'<span style="display:block;width:19px;height:15px;background:#'+c.toString(16).padStart(6,'0')+'">'+(i===paint?'✓':'')+'</span>',i===paint?'active':'')).join('')}</section>
 <small>${tracks[level][1]} · Récord ${read(level)?time(read(level)):'—'}</small>
 <section>${btn('inspect','Ver kart 360°')}${btn('start',mode?'CORRER   ↗':'INICIAR COPA   ↗','go')}</section>
 <p>Paila dorada · turbo &nbsp; / &nbsp; Mora · impulso largo<br>Nogada verde · protege de un choque.<br>Derrapa en las curvas y suelta para salir con impulso.</p>
 <p id="help">WASD / Flechas · Espacio derrapa · C cámara · P pausa</p>`
}
function start(){
 sound();garage.leave();camera.clearViewOffset();build();clock=-3;state='race';until=-10;keys.clear();menu.innerHTML='';hud.hidden=touch.hidden=false
 hud.innerHTML=`<small>${tracks[level][0]}</small><div id="rank"></div><svg viewBox="-160 -120 320 255"><polygon points="${map}" fill="none" stroke="#162432" stroke-width="15"/><polygon points="${map}" fill="none" stroke="white" stroke-width="6"/>${cars.slice().reverse().map(c=>'<circle id="dot'+c.i+'" r="'+(c.i?7:11)+'" fill="'+(c.i?'#ef5741':'#ffda38')+'" stroke="#101622" stroke-width="3"/>').join('')}</svg><aside>${btn('camera','Cám.')}${btn('pause','Ⅱ')}<p id="timer"></p></aside><center></center><footer><div id="info"></div><div id="speed"></div><progress max="1"></progress></footer>`
}
function pause(){
 if(state!=='race')return
 state='pause';keys.clear();touch.hidden=true
 menu.innerHTML='<small>Copa Ibarra</small><h2>En pausa</h2>'+btn('resume','Seguir','go')+btn('retry','Reiniciar carrera')+btn('sound',mute?'Activar audio':'Silenciar')+btn('exit','Salir al menú')
}
function results(){
 state='results';hud.hidden=touch.hidden=true;keys.clear()
 order=standings()
 let best=min(...cars[0].times),record=!read(level)||best<read(level)
 if(record)save(level,best)
 let rows=order.map((c,i)=>{let pts=[10,7,5,3,2,1][i];score[c.i]+=pts;return '<div><span>'+(c.finish?time(c.finish):'En pista')+(mode===0?'   +'+pts:'')+'</span>'+(i+1)+'º   '+names[c.i]+'</div>'}).join('')
 menu.innerHTML=`<small>${tracks[level][0]} · Meta</small><h2>${mode===2?'¡Tiempo!':(order.indexOf(cars[0])+1)+'º lugar'}</h2><article>${rows}</article><p>${record?'¡Nuevo récord!':'Mejor vuelta'}   ${time(best)}<br>${cars[0].times.map(time).join('   ')}</p>${mode===0?btn('next',level===2?'Ver podio':'Siguiente circuito →','go'):btn('retry','Otra carrera','go')}${btn('exit','Menú')}`
 beep(880,.55)
}
function podium(){
 let list=names.map((n,i)=>({n,i,p:score[i]})).sort((a,b)=>b.p-a.p||order.indexOf(cars[a.i])-order.indexOf(cars[b.i]))
 menu.innerHTML='<small>Copa Ibarra · Clasificación final</small><h2>'+(list[0].i===0?'¡La copa es tuya!':'¡Bien corrido!')+'</h2><article>'+list.map(({n,p},i)=>'<div><span>'+p+' pts</span>'+(i+1)+'º   '+n+'</div>').join('')+'</article><p>En empate decide la última carrera.</p>'+btn('start','Nueva copa','go')+btn('exit','Menú')
}
document.onclick=e=>{
 let a=e.target.closest('button')?.dataset.action;if(!a)return
 if(a==='inspect'){inspect=true;menu.innerHTML='<section id="orbit">'+btn('left','↶ Girar')+btn('right','Girar ↷')+btn('exit','Volver')+'</section>';return}
 if(a==='left'||a==='right'){garage.turn(a==='left'?-.42:.42);return}
 if(a==='start'){score=names.map(()=>0);if(!mode)level=0;start()}
 else if(a==='next'){if(level===2)podium();else{level++;start()}}
 else if(a==='exit')home()
 else if(a==='retry')start()
 else if(a==='pause')pause()
 else if(a==='camera')closeCam=!closeCam
 else if(a==='sound'){mute=!mute;state='race';pause()}
 else if(a==='resume'){state='race';menu.innerHTML='';touch.hidden=false}
 else{let n=+a[1];if(a[0]==='p')paint=n;if(a[0]==='l')level=n;if(a[0]==='m')mode=n;if(a[0]==='d')difficulty=n;home()}
}
let drag
menu.onpointerdown=e=>{if(inspect&&!e.target.closest('button')){drag=e.clientX;menu.setPointerCapture(e.pointerId)}}
menu.onpointermove=e=>{if(drag!=null){garage.turn((drag-e.clientX)*.009);drag=e.clientX}}
menu.onlostpointercapture=()=>drag=null
onkeydown=e=>{let k=e.key.toLowerCase();if(e.repeat)return;if(inspect&&k==='escape'){home();return;}if(k==='escape'||k==='p'){if(state==='pause')$('[data-action=resume]').click();else pause()}if(state!=='race')return;if(k==='c')closeCam=!closeCam;if(k===' ')e.preventDefault();keys.add(k)}
onkeyup=e=>keys.delete(e.key.toLowerCase())
onblur=()=>{keys.clear();pause()}
touch.querySelectorAll('button').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)};b.onlostpointercapture=()=>keys.delete(b.dataset.key);b.oncontextmenu=e=>e.preventDefault()})
const standings=()=>cars.slice().sort((a,b)=>a.finish&&b.finish?a.finish-b.finish:a.finish?-1:b.finish?1:b.d-a.d)
function flash(s){toast=s;until=clock+1.15}
function tick(dt){
 let before=clock;clock+=dt
 if(Math.ceil(-before)!==Math.ceil(-clock)&&before<=0)beep(clock>=0?760:390)
 if(clock<0)return
 for(let c of cars){
 if(c.finish)continue
 let {i,d,x}=c,turn=yaw(d+10)-yaw(d),bend=Math.atan2(sin(turn),cos(turn)),gas=down('w','arrowup'),brake=down('s','arrowdown')
 let steering=Number(down('a','arrowleft'))-Number(down('d','arrowright'))
 let drift=down(' ')&&c.speed>12&&steering!==0
 if(i){
 let target=3.8*sin(d*.024+i*2)+bend*2
 steering=clamp((target-x)*.77,-1,1);drift=false
 let limit=[22,28,32][difficulty]+sin(i*17)*1.3-abs(bend)*11
 gas=c.speed<limit;brake=c.speed>limit+2
 }else{
 if(drift)c.charge=min(1,c.charge+dt*(.46+abs(bend)))
 else if(c.charge){if(c.charge>.27){c.boost=max(c.boost,c.charge*1.8);flash('¡Derrape!');beep(580)}c.charge=0}
 }
 c.boost=max(0,c.boost-dt)
 c.speed=clamp(c.speed+dt*(brake?-23:gas?12:-5),0,c.boost?39:max(i&&difficulty===2?34:29,c.speed-dt*10))
 let lateral=steering*(drift?11:8.5)-bend*c.speed*(drift?.22:.58)
 c.slide+=(lateral*min(1,c.speed/7)-c.slide)*min(1,dt*(drift?4:8))
 c.x+=c.slide*dt
 if(abs(c.x)>5.4){c.x=Math.sign(c.x)*5.38;c.slide*=-.4;if(c.shield)c.shield=0;else c.speed*=.74}
 if(abs(c.x)>4.9)c.speed*=Math.exp(-dt*.65)
 c.d+=c.speed*dt*clamp(1+bend*c.x*.08,.8,1.2)
 for(let a of items)if(clock>=a.back&&abs(mod(c.d,L)-a.d)<1.35&&abs(a.x-c.x)<1.55){
 a.back=clock+5;if(a.kind===2)c.shield=1;else{c.boost=a.kind?3:1.55;c.speed=min(39,c.speed+(a.kind?3:12))}if(!i){flash(['¡Helado de paila!','¡Arrope de mora!','¡Nogada protectora!'][a.kind]);beep(980)}}
 if(c.d>=(c.lap+1)*L){c.lap++;c.times.push(clock-c.last);c.last=clock;if(c.lap===3)c.finish=clock;else if(!i){flash('Vuelta '+(c.lap+1));beep(730)}}
 }
 for(let a of cars)for(let b of cars)if(a.i<b.i&&!a.finish&&!b.finish&&abs(a.d-b.d)<2.65&&abs(a.x-b.x)<2.2){
 let back=a.d<b.d?a:b,front=back===a?b:a
 back.d=front.d-2.66;if(back.shield){back.shield=0;front.slide+=front.x>0?6:-6}else back.speed=min(back.speed,front.speed*.95);back.slide+=(back.x>front.x?1:-1)*3
 }
 if(cars[0].finish)results()
}
function draw(now){
 if(state==='menu'){if(gain)gain.gain.value=0;garage.render(camera,now,colors[paint],inspect);return}
 let p=cars[0]
 for(let c of cars){
 c.o.visible=(!c.finish||!c.i)&&!(c.i&&p.d-c.d>1.65&&p.d-c.d<9&&abs(c.x-p.x)<2.4)
 let v=pos(c.d,c.x),ahead=pos(c.d+1,c.x).sub(v)
 c.o.position.copy(v);c.o.rotation.set(-Math.atan2(ahead.y,Math.hypot(ahead.x,ahead.z)),yaw(c.d)+c.slide*.029,-c.slide*.009,'YXZ')
 c.lights.forEach(m=>m.material.color.set(c.boost?0x00eeff:c.shield?0x53ff90:0xff3010))
 if(state==='race'){let dot=$('#dot'+c.i);dot.setAttribute('cx',v.x);dot.setAttribute('cy',v.z)}
 }
 for(let a of items){a.o.visible=clock>=a.back;a.o.rotation.y=now*2.5;a.o.position.y=pos(a.d,0,1+.15*sin(now*3)).y}
 let dist=closeCam?4.6:7.6
 camera.position.copy(pos(p.d-dist,p.x*.88,closeCam?2.1:3.6))
 camera.lookAt(pos(p.d+6,p.x*.78,1.12))
 camera.fov=(innerWidth<innerHeight?76:59)+p.speed*.27;camera.updateProjectionMatrix()
 if(gain){gain.gain.value=!mute&&state==='race'?.038:0;osc.frequency.value=64+p.speed*4.6+sin(now*36)*2}
 if(state==='race'){
 $('#rank').innerHTML='<b>'+(standings().indexOf(p)+1)+'º</b> / '+cars.length+'   VUELTA '+(p.lap+1)+'/3'
 $('#timer').textContent=time(max(0,clock))
 $('#speed').innerHTML='<b>'+Math.round(p.speed*3.6)+'</b> km/h'
 $('#info').textContent=clock<until?toast:p.boost?'IMPULSO':p.charge?'DERRAPE':p.shield?'NOGADA · ESCUDO':''
 $('progress').value=p.boost?p.boost/1.8:p.charge
 $('center').textContent=clock<0?Math.ceil(-clock):clock<.8?'¡DALE!':''
 }
 renderer.render(scene,camera)
}
home()
let last=performance.now()
function frame(ms){let dt=min(.16,(ms-last)/1000);last=ms;while(dt>0&&state==='race'){let step=min(dt,1/90);tick(step);dt-=step}draw(ms/1000);requestAnimationFrame(frame)}
requestAnimationFrame(frame)

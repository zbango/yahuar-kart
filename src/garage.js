import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const V=T.Vector3,pi=Math.PI
function kit(root){
 const metal=(color,metalness=.2,roughness=.36)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const steel=metal(0xc1c9d0,.76,.27),dark=metal(0x14171b,.32),rubber=metal(0x151517,.03,.66),brass=metal(0xe5aa4e,.7)
 function put(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);return o}
 const box=(m,x,y,z,w,h,d,r=0)=>put(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 const pipe=(m,r,...p)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new V(...a))),p.length*5,r,8),m,0,0,0)
 function drum(m,x,y,z,r,h,axis='x',n=32){let o=put(new T.CylinderGeometry(r,r,h,n),m,x,y,z);if(axis==='x')o.rotation.z=pi/2;if(axis==='z')o.rotation.x=pi/2;return o}
 const ring=(m,x,y,z,r,t)=>put(new T.TorusGeometry(r,t,10,48),m,x,y,z)
 function lettering(text,x,y,z,w,h,bg,fg,angle=0){
 let c=document.createElement('canvas');c.width=1024;c.height=256
 let a=c.getContext('2d');if(bg){a.fillStyle=bg;a.fillRect(0,0,1024,256)}
 a.fillStyle=fg;a.font='italic 1000 227px Arial';a.textAlign='center';a.fillText(text,512,208,976)
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 let o=put(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,transparent:true,alphaTest:.22}),x,y,z);o.rotation.y=angle;o.castShadow=false;return o
 }
 return {metal,steel,dark,rubber,brass,put,box,pipe,drum,ring,lettering}
}
export function machine(root,color,detail=true){
 const {metal,steel,dark,rubber,brass,put,box,pipe,drum,ring,lettering}=kit(root)
 const paint=metal(color,.34,.21),ivory=metal(0xf9eee2),gold=metal(0xffc31b),blue=metal(0x12364a)
 box(dark,0,.2,0,1.28,.055,2.14,.02)
 drum(steel,0,.335,-.94,.044,2.13)
 for(let s of [-1,1]){
 pipe(paint,.042,[s*.72,.26,-1.22],[s*.51,.22,-.79],[s*.59,.22,.35],[s*.38,.24,1.29])
 pipe(steel,.026,[s*.45,.31,.66],[s*.83,.34,.94])
 pipe(dark,.034,[s*.61,.25,-.6],[s*1,.27,-.5],[s*1,.27,.48],[s*.51,.22,.56])
 let pod=box(paint,s*.827,.42,-.036,.48,.37,1.25,.125);pod.rotation.x=-.045
 box(blue,s*1.061,.42,-.04,.022,.21,.93,.01)
 lettering('YAHUAR',s*1.075,.42,-.04,.76,.161,null,'white',s*pi/2)
 box(ivory,s*.84,.605,-.03,.074,.016,.96).rotation.x=-.045
 for(let z of [-.94,.96]){
 const r=z<0?.346:.306,w=z<0?.47:.34,x=s*.91
 const profile=[[.17,-.5],[r-.055,-.5],[r-.013,-.46],[r,-.33],[r,.33],[r-.013,.46],[r-.055,.5],[.17,.5],[.17,-.5]]
 put(new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b*w)),48),rubber,x,r,z).rotation.z=pi/2
 let end=x+s*w*.5
 drum(dark,end,r,z,.19,.019);drum(brass,end+s*.014,r,z,.156,.024)
 ring(steel,end+s*.024,r,z,.177,.012).rotation.y=pi/2
 drum(steel,end+s*.046,r,z,.057,.077,'x',6)
 if(detail)for(let a=0;a<8;a++){
 let t=a*pi/4;drum(dark,end+s*.031,r+.111*Math.sin(t),z+.111*Math.cos(t),.031,.015,'x',10)
 drum(steel,end+s*.03,r+.068*Math.sin(t),z+.068*Math.cos(t),.009,.026,'x',6)}
 if(detail)for(let k of [.208,.285])ring(dark,end,r,z,k,.004).rotation.y=pi/2
 }
 pipe(steel,.023,[s*.42,.23,-.2],[s*.36,.69,-.53],[s*.34,.74,-.63])
 box(dark,s*.30,.51,-.22,.092,.4,.68,.04).rotation.z=-s*.22
 }
 box(dark,0,.37,-.17,.59,.14,.7,.065)
 box(dark,0,.716,-.54,.68,.87,.142,.065).rotation.x=-.32
 box(blue,0,.725,-.46,.53,.65,.08,.038).rotation.x=-.32
 pipe(steel,.042,[0,.245,.93],[0,.898,.356])
 let wheel=ring(rubber,0,.908,.34,.265,.036);wheel.rotation.x=.56
 for(let i=0;i<3;i++){let a=2*pi*i/3;pipe(steel,.021,[0,.91,.34],[.25*Math.sin(a),.21*-Math.cos(a)+.91,.34-.13*Math.cos(a)])}
 drum(brass,0,.91,.34,.056,.073,'z',6)
 box(dark,0,1.103,.467,.24,.11,.072,.025)
 box(paint,0,.36,1.4,2.15,.356,.435,.145)
 box(dark,0,.189,1.41,2.19,.087,.46,.041)
 for(let s of [-1,1]){
 box(blue,s*.68,.35,1.61,.57,.18,.026,.012)
 for(let i=0;i<3;i++)box(ivory,s*(.48+i*.094),.35,1.627,.042,.175,.009).rotation.z=-s*.38
 }
 box(paint,0,.62,.979,.587,.178,1.22,.088).rotation.x=.59
 box(gold,0,.71,1.057,.47,.068,.643,.033).rotation.x=.59
 lettering('07',0,.753,1.089,.83,.511,null,'#181820').rotation.x=-.98
 lettering('IBARRA',0,.334,1.624,.496,.141,'#121c24','#ffffff')
 box(dark,0,.32,-1.345,2.12,.24,.152,.071)
 lettering('YAHUAR   /   07',0,.328,-1.426,1.02,.16,'#16191e','#ffdf64',pi)
 box(steel,.548,.54,-.606,.37,.42,.43,.06)
 for(let i=0;i<10;i++)box(i%2?steel:dark,.55,.74+i*.025,-.62,.34,.023,.36,.009)
 drum(paint,.55,1.01,-.62,.163,.058,'y')
 pipe(dark,.017,[.55,1.032,-.62],[.55,1.13,-.63],[.76,.93,-.55],[.713,.62,-.48])
 drum(steel,.76,.56,-.61,.188,.096)
 drum(dark,.82,.56,-.61,.117,.04)
 pipe(brass,.061,[.513,.789,-.78],[.41,.783,-1.14],[-.044,.724,-1.16],[-.38,.7,-.95])
 drum(dark,-.52,.695,-.95,.125,.69)
 drum(steel,-.52,.695,-.95,.128,.064)
 pipe(steel,.053,[-.83,.695,-.95],[-.867,.697,-1.19],[-.844,.697,-1.44])
 drum(dark,-.844,.697,-1.445,.045,.012,'z')
 if(detail){
 drum(brass,.339,.331,-.94,.184,.023)
 for(let i=0;i<34;i++)box(steel,.34,.331+.18*Math.sin(i*.185),-.94+.18*Math.cos(i*.185),.033,.028,.03)
 for(let s of [-1,1])pipe(dark,.013,[.34,.331+s*.18,-.94],[.34,.5+s*.071,-.58])
 }
 return paint
}
export function workshop(renderer){
 const scene=new T.Scene(),kart=new T.Group()
 scene.add(kart)
 const {metal,steel,dark,rubber,put,box,drum,ring,lettering}=kit(scene)
 const body=machine(kart,0xff351a)
 const ochre=metal(0xc78934),red=metal(0x9a261b),rail=metal(0x263333),wall=metal(0x7c8480),lamp=new T.MeshBasicMaterial({color:0xfff4d8})
 let seed=17;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1536
 let a=canvas.getContext('2d')
 a.fillStyle='#636663';a.fillRect(0,0,1536,1536)
 for(let i=0;i<400;i++){
 let x=random()*1536,y=random()*1536,r=random()*134+12
 let g=a.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,random()<.5?'#0c111521':'#d0c1a814');g.addColorStop(1,'#0000')
 a.fillStyle=g;a.fillRect(x-r,y-r,2*r,2*r)}
 for(let j=0;j<1536;j+=384){a.fillStyle='#22252a';a.fillRect(j,0,3,1536);a.fillRect(0,j,1536,3)}
 for(let j of [493,1035]){a.fillStyle='#dda73b';a.fillRect(j,0,10,1536)}
 for(let j=0;j<37;j++){a.beginPath();a.arc(random()*1536,random()*1536,random()*780,random()*6,random()*6);a.lineWidth=random()*24;a.strokeStyle='#151a1e1a';a.stroke()}
 for(let i=0;i<240000;i++){a.fillStyle=random()<.5?'#fff2':'#1114';a.fillRect(random()*1536,random()*1536,random()*3,random()*3)}
 const floorMap=new T.CanvasTexture(canvas);floorMap.colorSpace=T.SRGBColorSpace;floorMap.anisotropy=8
 const floor=put(new T.PlaneGeometry(16,16),new T.MeshStandardMaterial({map:floorMap,bumpMap:floorMap,bumpScale:.055,roughness:.34,metalness:.16}),0,-.004,0)
 floor.rotation.x=-pi/2
 // Soft occlusion at the tyre contact patches and underneath the frame.
 const c=document.createElement('canvas');c.width=c.height=256;a=c.getContext('2d')
 const fade=a.createRadialGradient(128,128,15,128,128,128);fade.addColorStop(0,'#000f');fade.addColorStop(.54,'#0009');fade.addColorStop(1,'#0000');a.fillStyle=fade;a.fillRect(0,0,256,256)
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})
 function ao(x,z,w,d){let o=put(new T.PlaneGeometry(w,d),shade,x,.001,z);o.rotation.x=-pi/2;o.castShadow=false}
 ao(0,0,3.75,4.8)
 for(let x of [-.91,.91])for(let z of [-.94,.96])ao(x,z,1.15,.8)
 box(wall,0,2.75,-4.7,16,5.5,.2)
 box(rail,0,.71,-4.55,16,1.44,.17)
 box(ochre,0,1.43,-4.44,16,.075,.07)
 for(let i=-7;i<8;i+=3){box(dark,i,2.6,-4.38,.21,5.2,.23);box(rail,i,5,0,.19,.28,12)}
 box(rail,0,5.43,0,16,.25,14)
 for(let x of [-3,1,4]){box(rail,x,4.35,-2,2.55,.121,.38);box(lamp,x,4.28,-2,2.48,.04,.32)}
 lettering('YAHUARCOCHA',.5,2.58,-4.43,2.72,.47,null,'#212e32')
 lettering('I B A R R A    •    E C U A D O R',.5,2.15,-4.43,2.56,.13,null,'#222e31')
 lettering('07',3.5,2.51,-4.43,2.8,1.73,null,'#232e32')
 box(rail,-5.3,.53,0,.14,1.06,14)
 for(let z=-6;z<7;z+=.87)box(dark,-5.3,3.03,z,.155,4,.062)
 for(let y=1;y<5.2;y+=.89)box(dark,-5.3,y,0,.15,.066,14)
 for(let z of [-4,0,4])box(rail,-5.3,2.63,z,.26,5.26,.23)
 box(wall,5.6,2.5,0,.18,5,14)
 for(let x of [-3.5,2.81]){
 box(red,x,.714,-3.84,1.49,1.18,.7,.04)
 box(dark,x,1.33,-3.84,1.56,.083,.79)
 for(let i=0;i<7;i++){box(dark,x,.29+i*.142,-3.48,1.34,.025,.047);box(steel,x,.29+i*.142,-3.44,1.16,.022,.046)}
 for(let i=0;i<6;i++)drum(i%2?ochre:steel,x-.51+i*.18,1.5,-3.79,.064,.26,'y')
 ao(x,-3.84,2.8,1.9)}
 for(let [x,z,n] of [[-2.5,-3.11,3],[4.1,-2.87,4],[4.24,-1.63,2],[-4,-1.5,4]]){
 ao(x,z,2,2)
 for(let i=0;i<n;i++){let y=.185+i*.37;drum(rubber,x,y,z,.485,.35,'y');ring(dark,x,y+.17,z,.41,.06).rotation.x=pi/2;drum(dark,x,y+.175,z,.24,.018,'y')}}
 for(let i=0;i<3;i++){box(steel,-.46,3.65+i*.14,-4.38,9,.035,.058)}
 // A luminous mountain skyline beyond the side windows. Kept out of the shadow map.
 const view=document.createElement('canvas');view.width=2048;view.height=768
 const ctx=view.getContext('2d')
 const sky=ctx.createLinearGradient(0,0,0,768)
 sky.addColorStop(0,'#7899b3');sky.addColorStop(.55,'#ffe5ae');sky.addColorStop(1,'#ffbc74')
 ctx.fillStyle=sky;ctx.fillRect(0,0,2048,768)
 for(let i=0;i<4;i++){
 ctx.fillStyle=['#e9c199','#bb9280','#837475','#494e51'][i]
 ctx.beginPath();ctx.moveTo(0,768)
 for(let x=0;x<=2048;x+=2){
 const h=414+i*61+49*Math.sin(x*.008+i*2)+18*Math.sin(x*.016+i)+9*Math.sin(x*.05)+random()*8
 ctx.lineTo(x,h-130*Math.exp(-(((x-1070+i*155)/146)**2)))}
 ctx.lineTo(2048,768);ctx.fill()}
 const skyMap=new T.CanvasTexture(view);skyMap.colorSpace=T.SRGBColorSpace
 const hills=put(new T.PlaneGeometry(28,10),new T.MeshBasicMaterial({map:skyMap,fog:false}),-10,3.4,0)
 hills.rotation.y=pi/2;hills.castShadow=false
 // Integrate a short segment of the sunlit air through the window grid.
 const rays=put(new T.BoxGeometry(9,4.1,8.4),new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.BackSide,
 vertexShader:`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:`varying vec3 wp;
 void main(){
 vec3 dir=normalize(wp-cameraPosition);
 float a=0.;
 for(int i=0;i<14;i++){
 vec3 p=wp-dir*(float(i)+.5)*.44;
 float dist=p.x+5.3;
 vec2 uv=p.yz+dist*vec2(4.,2.9)/7.;
 vec2 q=abs(fract((uv-vec2(1.,-6.))/vec2(.89,.87))-.5);
 float beam=1.-smoothstep(.36,.5,max(q.x,q.y));
 a+=beam*smoothstep(1.,1.4,uv.x)*(1.-smoothstep(4.45,5.,uv.x))*smoothstep(0.,.4,p.y)*exp(-max(0.,dist)*.43);
 }
 gl_FragColor=vec4(vec3(1.,.69,.33),a*.019);
 }`
 }),-.7,2.07,0)
 rays.castShadow=false
 const pos=[]
 for(let i=0;i<1600;i++)pos.push(random()*9-5,random()*4,random()*8-4)
 let dust=new T.BufferGeometry();dust.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 const mote=new T.Points(dust,new T.PointsMaterial({size:.006,color:0xffedbc,transparent:true,opacity:.52,depthWrite:false}));scene.add(mote)
 scene.background=new T.Color(0xffebc6);scene.fog=new T.FogExp2(0xffebc6,.034)
 const sun=new T.DirectionalLight(0xffd69a,4.8);sun.position.set(-7,4,2.9);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:19});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.006;sun.shadow.bias=-.00018
 sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
 scene.add(sun,new T.HemisphereLight(0xd3eaff,0x87899b,.92))
 const fill=new T.PointLight(0xc2e3ff,18,10);fill.position.set(2,3,2);scene.add(fill)
 const rim=new T.PointLight(0xffbe6b,13,7);rim.position.set(-2,2,-2);scene.add(rim)
 renderer.shadowMap.type=T.PCFShadowMap
 let angle=.86,active=false
 return {turn(d){angle+=d},render(camera,now,color,full){
 if(!active){renderer.shadowMap.enabled=true;active=true}
 body.color.set(color);mote.position.y=.1*Math.sin(now*.42)
 const wide=innerWidth>innerHeight*1.22,theta=angle+.048*Math.sin(now*.45)
 let dist=wide?(full?5.1:Math.max(5.85,9.5/camera.aspect)):5.4
 camera.position.set(dist*Math.sin(theta),1.44+.2*Math.cos(theta),dist*Math.cos(theta));camera.lookAt(0,.65,0)
 camera.fov=wide?34:Math.max(43,41/camera.aspect);camera.setViewOffset(innerWidth,innerHeight,full?0:wide?-innerWidth*.165:0,0,innerWidth,innerHeight)
 renderer.render(scene,camera)
 },leave(){active=false;renderer.shadowMap.enabled=false;cameraReset()}}
 function cameraReset(){renderer.shadowMap.needsUpdate=true}
}
export function pilot(root,color){
 const {metal,put,box,pipe,ring,dark}=kit(root)
 const cloth=metal(0x15202b,.035,.73),stripe=metal(color,.21,.34),shell=metal(0xf6ede0,.24,.19),glass=metal(0x172532,.51,.12)
 function oval(m,x,y,z,w,h,d){let o=put(new T.SphereGeometry(1,32,20),m,x,y,z);o.scale.set(w,h,d);return o}
 oval(cloth,0,.873,-.168,.358,.49,.31).rotation.x=-.23
 for(let s of [-1,1]){
 pipe(cloth,.105,[s*.243,1.12,-.18],[s*.416,.872,.035],[s*.244,.92,.337])
 pipe(stripe,.028,[s*.185,1.218,-.21],[s*.337,1.133,-.146],[s*.488,.91,.053])
 oval(stripe,s*.243,.92,.348,.094,.103,.115)
 pipe(cloth,.12,[s*.158,.56,-.13],[s*.224,.637,.349],[s*.19,.325,.854])
 box(dark,s*.19,.32,.884,.2,.152,.313,.053)
 }
 oval(shell,0,1.485,-.125,.341,.346,.384)
 oval(glass,0,1.478,-.023,.348,.179,.341)
 for(let y of [1.375,1.41,1.609]){
 let o=ring(stripe,0,y,-.125,y>1.6?.318:.328,.015);o.rotation.x=pi/2;o.scale.y=1.126}
 box(stripe,0,1.401,-.466,.186,.063,.074,.019)
}

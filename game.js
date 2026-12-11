(()=>{'use strict';
const $=id=>document.getElementById(id),R=Math.random,rr=(a,b)=>a+R()*(b-a);
const LX=[-2.4,0,2.4],BLEN=600;
const BIOMES=[
{n:'Floating Sky Islands',sky:0x9fd4ff,top:0x2e6fd0,gr:0x6fbf5a,ac:0x8be36a,bank:0x58a850,water:0x3aa0e8,leaf:0x3fa84a,grass:0x7ccf5a,rock:0x8d8aa0,cloud:0xffffff,hl:0xffffff,hg:0x6a8a5a,hi:.9,sun:0xfff2c0,si:1.1,far:135},
{n:'Magical Green Forest',sky:0xb8e0c8,top:0x5fa8a0,gr:0x3f8f45,ac:0x9cff7a,bank:0x2f7a3a,water:0x2f8f9a,leaf:0x1f6b3a,grass:0x4fae4a,rock:0x6b6a58,cloud:0xe8fff0,hl:0xd8ffe0,hg:0x2a4a2a,hi:.85,sun:0xe8ffc0,si:.9,far:110},
{n:'Snowy Mountain World',sky:0xdcecff,top:0x8ab4e8,gr:0xe8f4ff,ac:0x7fd8ff,bank:0xf4faff,water:0x9fdcff,leaf:0xcfe6e0,grass:0xdff0ff,rock:0xb8c8d8,cloud:0xffffff,hl:0xeaf4ff,hg:0x9ab0c8,hi:1,sun:0xffffff,si:1,far:120},
{n:'Ancient Temple World',sky:0xf4b783,top:0xc4553a,gr:0xb89c70,ac:0xffb04a,bank:0xa88a5a,water:0x4aa8a0,leaf:0x6b7a3a,grass:0xa0a050,rock:0xb09060,cloud:0xffd9b0,hl:0xffd9a8,hg:0x7a5a3a,hi:.9,sun:0xffb070,si:1.2,far:135},
{n:'Futuristic Neon City',sky:0x2a1450,top:0x05020f,gr:0x1a1433,ac:0xff2bd6,bank:0x120c26,water:0x4020a0,leaf:0x3030a0,grass:0x2a1a5a,rock:0x3a3a66,cloud:0x5a2a8a,hl:0x8a60ff,hg:0x201040,hi:.8,sun:0xff7ae8,si:.8,far:150}];
// ---------- renderer / scene ----------
const renderer=new THREE.WebGLRenderer({antialias:true,canvas:$('c')});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color(BIOMES[0].sky);scene.fog=new THREE.Fog(BIOMES[0].sky,40,135);
const cam=new THREE.PerspectiveCamera(65,1,.1,300);
const hemi=new THREE.HemisphereLight(0xffffff,0x556677,.95),sun=new THREE.DirectionalLight(0xfff2d0,1.1);scene.add(hemi,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:60});sun.shadow.bias=-.001;
const skyU={top:{value:new THREE.Color()},bot:{value:new THREE.Color()}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(250,16,12),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top;uniform vec3 bot;varying float h;void main(){gl_FragColor=vec4(mix(bot,top,clamp(h*1.6,0.,1.)),1.);}'}));scene.add(sky);
let baseFov=65;function resize(){renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;baseFov=innerWidth<innerHeight?82:65}
addEventListener('resize',resize);resize();
const M=(c,e,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,emissive:e||0,roughness:.7},o));
const gBox=new THREE.BoxGeometry(1,1,1),gCone=new THREE.ConeGeometry(1,1,6),gOct=new THREE.OctahedronGeometry(.4),gSph=new THREE.SphereGeometry(1,12,8),gCyl=new THREE.CylinderGeometry(1,1,1,10),gIco=new THREE.IcosahedronGeometry(.45);
function mk(g,m,x,y,z,sx,sy,sz,p){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);(p||scene).add(o);return o}
const leafM=M(0x3fa84a),trunkM=M(0x5a3c22),waterM=M(0x3aa0e8,0x103050,{transparent:true,opacity:.85}),bankM=M(0x58a850),grassM=M(0x7ccf5a),glowM=M(0xff2bd6,0xff2bd6),winM=M(0xffe08a,0xffd060),goldM=M(0xffc830,0x805000,{metalness:.8,roughness:.3}),gCoin=new THREE.CylinderGeometry(.42,.42,.09,18);
const gMat=M(BIOMES[0].gr),aGlow=M(BIOMES[0].ac,BIOMES[0].ac),stone=M(0x8d8aa0),dark=M(0x05030a),wood=M(0x7a5230),cloudM=M(0xffffff,0x888888,{transparent:true,opacity:.85}),rockM=M(0x6b6478),snowM=M(0xffffff),red=M(0xff3040,0xff1020),gem=M(0x40e8ff,0x10a0d0),cyan=M(0x40ffff,0x20c0c0,{transparent:true,opacity:.8});
// ---------- player ----------
const sunDisc=mk(gSph,new THREE.MeshBasicMaterial({color:0xfff2c0,fog:false}),-60,60,-220,14,14,14,sky);
const player=new THREE.Group(),body=new THREE.Group();player.add(body);scene.add(player);
let armL,armR,legL,legR;
const bubble=mk(gSph,M(0x60c0ff,0x2060ff,{transparent:true,opacity:.3}),0,1,0,1.3,1.5,1.3,player);bubble.visible=false;
function buildPlayer(ci){const c=Meta.CHARS[ci],sk=M(c.skin),sh=M(c.shirt),pa=M(c.pants),ha=M(c.hair),a2=M(c.ac2,c.acc==='visor'?c.ac2:0),shoe=M(0x222222);
 while(body.children.length)body.remove(body.children[0]);
 mk(gCyl,sh,0,1.15,0,.3,.75,.2,body);mk(gBox,pa,0,.78,0,.55,.25,.34,body);mk(gCyl,sk,0,1.58,0,.09,.1,.09,body);mk(gSph,sk,0,1.82,0,.25,.28,.25,body);mk(gSph,ha,0,1.93,.03,.27,.2,.27,body);
 if(c.acc==='hat'){mk(gCyl,a2,0,2.07,0,.38,.04,.38,body);mk(gCyl,a2,0,2.15,0,.24,.14,.24,body)}
 if(c.acc==='wizard')mk(gCone,a2,0,2.35,0,.3,.7,.3,body);
 if(c.acc==='cape'||c.acc==='pack')mk(gBox,a2,0,1.1,.24,c.acc==='cape'?.6:.4,c.acc==='cape'?.95:.5,.06,body);
 if(c.acc==='mask')mk(gCyl,a2,0,1.86,0,.27,.08,.27,body);
 if(c.acc==='visor')mk(gBox,a2,0,1.84,-.22,.42,.1,.06,body);
 const limb=(x,y,top,tip,h,foot)=>{const g=new THREE.Group();g.position.set(x,y,0);mk(gCyl,top,0,-h/2,0,.11,h,.11,g);if(foot)mk(gBox,shoe,0,-h,-.06,.2,.12,.34,g);else mk(gSph,tip,0,-h,0,.1,.1,.1,g);body.add(g);return g};
 armL=limb(-.42,1.45,sh,sk,.65);armR=limb(.42,1.45,sh,sk,.65);legL=limb(-.15,.68,pa,pa,.68,1);legR=limb(.15,.68,pa,pa,.68,1);
 body.traverse(o=>{o.castShadow=true})}
buildPlayer(Meta.s.char);
// ---------- track ----------
const tiles=[];for(let i=0;i<12;i++){const g=new THREE.Group();mk(gBox,gMat,0,-.3,0,7.6,.6,20,g);for(const s of[-1,1]){mk(gBox,bankM,s*6.3,-.5,0,5,.6,20,g);mk(gBox,waterM,s*10.5,-.55,0,3.2,.3,20,g);mk(gBox,aGlow,s*1.2,.01,0,.08,.03,20,g);mk(gBox,aGlow,s*3.9,.15,0,.2,.35,20,g)}g.position.z=20-i*20;scene.add(g);tiles.push(g)}
tiles.forEach(t=>t.traverse(o=>{o.receiveShadow=true}));
// ---------- state ----------
let S='menu',dist=0,crystals=0,lane=1,px=0,py=0,vy=0,slideT=0,T=0,bi=0,spCur=14,acc=0,gap=10,dAcc=0,cyc=0,shake=0,best=0;
try{best=+localStorage.getItem('skybound_best')||0}catch(e){}
const fx={magnet:0,shield:0,speed:0,double:0,fly:0},ICON={magnet:'🧲',shield:'🛡️',speed:'⚡',double:'×2',fly:'🪽'};
let objs=[],decos=[];
const PW=[['magnet',0xff4040],['shield',0x40a0ff],['speed',0xffd000],['double',0xff40ff],['fly',0x40ffa0]];
function add(m,x,z,o){m.position.x=x;m.position.z=z;scene.add(m);const ob=Object.assign({m,k:'ob',hw:.9,hd:.6,y0:0,y1:1},o);objs.push(ob);return ob}
// ---------- obstacles ----------
const OB=[
(x,z)=>{const g=new THREE.Group();mk(gBox,dark,0,.03,0,2.3,.05,3.2,g);for(let i=0;i<4;i++)mk(gBox,wood,rr(-1,1),.1,rr(-1.8,1.8),.5,.08,.2,g).rotation.set(rr(-.3,.3),rr(0,3),rr(-.3,.3));add(g,x,z,{y1:.3,hd:1.6,hw:1.05})}, // broken bridge
(x,z)=>{const g=new THREE.Group();mk(gBox,stone,0,.5,0,1.8,1,1.4,g);mk(gCone,aGlow,.2,1.4,0,.5,1,.5,g);add(g,x,z,{y1:1.1})}, // crystal rock
(x,z)=>{const g=new THREE.Group();mk(gCyl,stone,-1,1,0,.15,2,.15,g);mk(gCyl,stone,1,1,0,.15,2,.15,g);mk(gBox,red,0,1.5,0,2,.35,.12,g);add(g,x,z,{y0:1,y1:2,hd:.3})}, // energy barrier (slide)
(x,z)=>{const g=new THREE.Group();mk(gCyl,stone,-1.1,1,0,.15,2,.15,g);mk(gCyl,stone,1.1,1,0,.15,2,.15,g);const bar=mk(gBox,aGlow,0,1.1,0,2.2,.22,.22,g);add(g,x,z,{y0:0,y1:2.2,hd:.3,hw:.8,bar,ang:rr(0,3),on:true,u:(o,dt)=>{o.ang+=dt*3;o.bar.rotation.z=o.ang;o.on=Math.abs(Math.cos(o.ang))>.55}})}, // rotating gate
(x,z)=>{const g=new THREE.Group();mk(gBox,stone,0,.45,0,2,.9,1.6,g);mk(gBox,aGlow,0,.92,0,1.6,.06,1.3,g);add(g,x,z,{y1:1,hw:1.05,ph:rr(0,6),u:(o)=>{o.m.position.x=Math.sin(T*1.8+o.ph)*2.4}})}, // moving platform
(x,z)=>{const g=new THREE.Group();mk(gCyl,red,0,.03,0,1,.04,1,g);const rk=mk(gSph,rockM,0,14,0,.8,.8,.8,g);add(g,x,z,{y0:13,y1:15,hd:.9,u:(o,dt)=>{if(o.m.position.z>-50)rk.position.y=Math.max(.8,rk.position.y-dt*32);o.y0=rk.position.y-.8;o.y1=rk.position.y+.8}})}, // falling rock
(x,z)=>{const g=new THREE.Group();mk(gBox,dark,0,.03,0,2.3,.05,3.2,g);const tile=mk(gBox,cyan,0,.08,0,2.1,.12,3.2,g);add(g,x,z,{y1:.3,hd:1.6,hw:1.05,on:false,u:(o)=>{if(o.m.position.z>-16){tile.visible=false;o.on=true}}})}, // disappearing path
(x,z)=>{const g=new THREE.Group(),pv=M(0x6a2cff,0x2a0a80);mk(gSph,pv,0,0,0,.4,.3,.7,g);mk(gSph,red,0,.1,-.6,.2,.2,.2,g);const wl=new THREE.Group(),wr=new THREE.Group();g.add(wl,wr);mk(gBox,pv,-.7,0,0,1.4,.05,.6,wl);mk(gBox,pv,.7,0,0,1.4,.05,.6,wr);const o=add(g,x,z,{y0:.8,y1:1.9,hw:.8,hd:.8,ph:rr(0,6),u:(o)=>{o.m.position.x=Math.sin(T*1.5+o.ph)*2.4;wl.rotation.z=Math.sin(T*14)*.6;wr.rotation.z=-wl.rotation.z}});g.position.y=1.35}]; // flying creature
function crystalLine(x,z){const y=fx.fly>0?3.6:1;for(let i=0;i<5;i++){const g=new THREE.Group();mk(gCoin,goldM,0,0,0,1,1,1,g).rotation.x=Math.PI/2;g.position.y=y;add(g,x,z-i*2,{k:'cr',hw:.5,hd:.6})}}
function spawnRow(z=-120){const r=R(),d=.45+Math.min(dist/4000,.25);
 if(r<d){const t=Math.floor(R()*OB.length),n=(t>=4||R()>.35)?1:2,l=[0,1,2].sort(()=>R()-.5),b=l.slice(0,n);b.forEach(i=>OB[t](LX[i],z));if(R()<.7)crystalLine(LX[l[2]],z-1)}
 else if(r<.93)crystalLine(LX[Math.floor(R()*3)],z);
 else{const[t,c]=PW[Math.floor(R()*5)],g=new THREE.Group();mk(gIco,M(c,c),0,1,0,1.3,1.3,1.3,g);mk(gCyl,M(c,c,{transparent:true,opacity:.35}),0,1,0,.8,.05,.8,g);add(g,LX[Math.floor(R()*3)],z,{k:'pw',t,hw:.6,hd:.6})}}
// ---------- scenery ----------
let flyers=[],birdT=2,planeT=8;const parts=[];
function tree(g,x,z,s){mk(gCyl,trunkM,x,s*.9,z,.16*s,1.8*s,.16*s,g);if(bi===0||bi===3)mk(gSph,leafM,x,s*2.4,z,s,s*.9,s,g);else for(let i=0;i<3;i++)mk(gCone,leafM,x,s*(1.7+i*.8),z,s*(1.4-i*.3),s*1.5,s*(1.4-i*.3),g)}
function grass(g,x,z){for(let i=0;i<6;i++)mk(gCone,grassM,x+rr(-.5,.5),.3,z+rr(-.5,.5),.07,rr(.5,1),.07,g)}
function rock(g,x,z,s){mk(gIco,rockM,x,.2*s,z,rr(.8,1.5)*s,rr(.5,1)*s,rr(.8,1.4)*s,g).rotation.set(R(),R(),0)}
function side(g,x,z,s){const r=R();
 if(bi===4){if(r<.5){mk(gCyl,stone,x,2.5,z,.12,5,.12,g);mk(gSph,glowM,x,5,z,.35,.35,.35,g)}else{const h=rr(8,22);mk(gBox,rockM,x,h/2,z,2.2,h,2.2,g);for(let i=1;i<h/3;i++)mk(gBox,R()<.5?winM:glowM,x,i*3,z+1.12,1.8,.35,.05,g)}}
 else if(bi===3){if(r<.45){const h=rr(3,6);mk(gCyl,stone,x,h/2,z,.5,h,.5,g);mk(gBox,stone,x,h+.2,z,1.3,.4,1.3,g)}else if(r<.75)rock(g,x,z,s*1.3);else grass(g,x,z)}
 else if(bi===2){if(r<.45)tree(g,x,z,s*rr(.9,1.4));else if(r<.7)rock(g,x,z,s);else mk(gCone,aGlow,x,1.2,z,.5,rr(2,3.5),.5,g)}
 else{if(r<.5)tree(g,x,z,s*rr(.9,1.4));else if(r<.72)rock(g,x,z,s);else grass(g,x,z)}}
function spawnDeco(z=-140){const g=new THREE.Group(),s=R()<.5?-1:1,r=R();let dx=0;
 if(r<.16){for(let k=0;k<4;k++)mk(gSph,cloudM,rr(-3,3),rr(-1,1),rr(-2,2),rr(2,4),rr(1,2),rr(2,3),g);dx=rr(-1,1);g.position.set(s*rr(10,50),rr(-12,16),z)}
 else if(r<.28){if(bi===4){const w=rr(5,9),h=rr(25,60);mk(gBox,rockM,0,h/2,0,w,h,w,g);for(let i=1;i<h/4;i++)mk(gBox,R()<.5?winM:glowM,0,i*4,w/2+.05,w*.8,.4,.05,g);g.position.set(s*rr(28,60),-8,z)}
  else{const w=rr(12,22),h=rr(25,50);mk(gCone,rockM,0,h/2,0,w,h,w,g);if(bi<3)mk(gCone,snowM,0,h*.78,0,w*.4,h*.45,w*.4,g);g.position.set(s*rr(40,80),-15,z)}}
 else if(r<.42){mk(gCone,rockM,0,-1.5,0,3,3,3,g).rotation.x=Math.PI;mk(gCyl,gMat,0,.1,0,3,.4,3,g);const top=new THREE.Group();top.position.y=.3;g.add(top);side(top,rr(-1,1),rr(-1,1),.7);
  if(bi<2&&R()<.6)mk(gBox,waterM,2.5,-5,0,.8,10,.4,g);g.scale.setScalar(rr(.8,1.5));g.position.set(s*rr(15,45),rr(-10,6),z)}
 else{g.position.set(0,-.2,z);side(g,s*rr(4.8,8.5),rr(-3,3),rr(.8,1.3));if(R()<.6)side(g,s*rr(4.8,9),rr(-3,3),rr(.8,1.3))}
 scene.add(g);decos.push({m:g,dx})}
function spawnBirds(){const f=FL[bi],dir=R()<.5?-1:1,g=new THREE.Group(),n=3+Math.floor(R()*5),bm=M(f.bc,bi===4?f.bc:0),w=[];
 for(let i=0;i<n;i++){const b=new THREE.Group(),k=Math.ceil(i/2)*(i%2?1:-1),wl=new THREE.Group(),wr=new THREE.Group();mk(gSph,bm,0,0,0,.18,.12,.35,b);b.add(wl,wr);mk(gBox,bm,-.4,0,0,.8,.03,.3,wl);mk(gBox,bm,.4,0,0,.8,.03,.3,wr);b.position.set(-dir*Math.abs(k)*1.1,rr(-.3,.3),k*1.3);b.rotation.y=dir*Math.PI/2;w.push([wl,wr,rr(0,6)]);g.add(b)}
 const y=rr(f.y[0],f.y[1]);g.position.set(-dir*70,y,-rr(25,90));scene.add(g);flyers.push({m:g,vx:dir*f.bs*rr(.8,1.2),w,y0:y,amp:f.amp,ph:rr(0,6)})}
function spawnPlane(){const f=FL[bi],dir=R()<.5?-1:1,g=new THREE.Group(),pm=M(f.pc,bi===4?f.pc:0,{fog:false});
 mk(gCyl,pm,0,0,0,.35,3,.35,g).rotation.z=Math.PI/2;mk(gBox,pm,0,0,0,.6,.08,3.2,g);mk(gBox,pm,-1.3,.4,0,.5,.7,.08,g);mk(gBox,pm,-1.3,0,0,.4,.06,1.2,g);mk(gBox,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,fog:false}),-8,0,0,12,.1,.1,g);
 g.rotation.y=dir>0?0:Math.PI;g.scale.setScalar(2.2);g.position.set(-dir*110,rr(26,40),-rr(70,130));scene.add(g);flyers.push({m:g,vx:dir*f.ps})}
const FL=[{bc:0xffffff,bs:9,amp:1,pc:0xeeeeee,ps:16,y:[8,20]},{bc:0x3b2a1a,bs:7,amp:2.5,pc:0xaaccaa,ps:14,y:[5,14]},{bc:0xf0f6ff,bs:5,amp:.5,pc:0xffffff,ps:12,y:[10,22]},{bc:0x20160f,bs:6,amp:4,pc:0xd9b07a,ps:13,y:[10,24]},{bc:0x30ffff,bs:12,amp:.3,pc:0xff2bd6,ps:26,y:[8,30]}];
function burst(x,y){for(let i=0;i<7;i++){const m=mk(gBox,goldM,x,y,0,.12,.12,.12);parts.push({m,vx:rr(-3,3),vy:rr(2,6),vz:rr(-2,2),l:.5})}}
function pop(){const e=$('cr').parentNode;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}
function applyEnv(i){bi=i;const b=BIOMES[i];skyU.top.value.set(b.top);skyU.bot.value.set(b.sky);scene.background.set(b.sky);scene.fog.color.set(b.sky);scene.fog.far=b.far;
 gMat.color.set(b.gr);aGlow.color.set(b.ac);aGlow.emissive.set(b.ac);bankM.color.set(b.bank);waterM.color.set(b.water);waterM.emissive.set(i===4?0x6010a0:0x103050);leafM.color.set(b.leaf);grassM.color.set(b.grass);rockM.color.set(b.rock);stone.color.set(b.rock);cloudM.color.set(b.cloud);hemi.color.set(b.hl);hemi.groundColor.set(b.hg);hemi.intensity=b.hi;sun.color.set(b.sun);sun.intensity=b.si;sunDisc.material.color.set(b.sun);
 decos.forEach(o=>scene.remove(o.m));decos=[];flyers.forEach(o=>scene.remove(o.m));flyers=[];birdT=2;planeT=8;for(let k=0;k<36;k++)spawnDeco(10-k*5)}
// ---------- UI helpers ----------
const show=(id,v)=>$(id).classList.toggle('hide',!v);
function banner(t){const b=$('banner');b.textContent=t;b.classList.remove('show');void b.offsetWidth;b.classList.add('show')}
function reset(){Meta.flush();objs.forEach(o=>scene.remove(o.m));objs=[];parts.forEach(o=>scene.remove(o.m));parts.length=0;dist=crystals=0;lane=1;px=py=vy=slideT=0;spCur=14;acc=0;gap=10;dAcc=0;for(const k in fx)fx[k]=0;applyEnv(Meta.s.env)}
function setState(s){S=s;show('menu',s==='menu');show('hud',s==='play'||s==='pause');show('pause',s==='pause');show('over',s==='over');if(s!=='menu')show('settings',false)}
function start(){Sfx.init();reset();setState('play');Sfx.music();[-45,-70,-95].forEach(z=>spawnRow(z));banner(BIOMES[bi].n)}
function die(){Sfx.hit();Sfx.stop();shake=.8;const sc=Math.floor(dist)+crystals*10;Meta.endRun(sc,dist);best=Meta.s.best;$('os').textContent=sc;$('od').textContent=Math.floor(dist);$('oc').textContent=crystals;$('ob').textContent=best;$('ow').textContent=Meta.s.coins;setState('over')}
const pause=on=>{if(on&&S==='play'){setState('pause');Sfx.stop()}else if(!on&&S==='pause'){setState('play');Sfx.music()}};
// ---------- input ----------
function act(a){if(S!=='play')return;if(a==='L'&&lane>0)lane--;if(a==='R'&&lane<2)lane++;
 if(a==='J'&&py<=.05){vy=15;Sfx.jump()}if(a==='D'){slideT=.7;if(py>.1)vy=-24;Sfx.slide()}}
addEventListener('keydown',e=>{const k=e.code;if(k==='ArrowLeft'||k==='KeyA')act('L');else if(k==='ArrowRight'||k==='KeyD')act('R');else if(k==='ArrowUp'||k==='Space'||k==='KeyW'){act('J');e.preventDefault()}else if(k==='ArrowDown'||k==='KeyS')act('D');else if(k==='Escape'||k==='KeyP')S==='play'?pause(true):pause(false)});
let t0=null;addEventListener('touchstart',e=>{t0=e.touches[0]},{passive:true});
addEventListener('touchend',e=>{if(!t0)return;const t=e.changedTouches[0],dx=t.clientX-t0.clientX,dy=t.clientY-t0.clientY;t0=null;if(Math.max(Math.abs(dx),Math.abs(dy))<30)return;
 if(Math.abs(dx)>Math.abs(dy))act(dx<0?'L':'R');else act(dy<0?'J':'D')},{passive:true});
$('playBtn').onclick=start;$('againBtn').onclick=start;$('setBtn').onclick=()=>{show('menu',false);show('settings',true)};$('backBtn').onclick=()=>{show('settings',false);show('menu',true)};
$('resumeBtn').onclick=()=>pause(false);$('hp').onclick=()=>pause(true);$('quitBtn').onclick=$('menuBtn').onclick=()=>{reset();setState('menu')};
const snd=()=>{const o=Sfx.toggle();$('soundBtn').textContent='Sound: '+(o?'ON':'OFF');$('hs').textContent=o?'🔊':'🔇'};$('soundBtn').onclick=$('hs').onclick=snd;$('mb').textContent=best;
// ---------- update ----------
const tmp=new THREE.Color();
function update(dt){
 const play=S==='play';let tgt=play?14+Math.min(dist/60,16):(S==='menu'?7:0);if(fx.speed>0)tgt*=1.6;spCur+=(tgt-spCur)*Math.min(1,dt*3);const sp=spCur;T+=dt;
 if(play){dist+=sp*dt;for(const k in fx)if(fx[k]>0)fx[k]=Math.max(0,fx[k]-dt);
  }
 
 // player
 if(S!=='over'){px+=(LX[lane]-px)*Math.min(1,dt*14);
  if(fx.fly>0){py+=(3.6-py)*Math.min(1,dt*5);vy=0}else if(py>0||vy>0){vy-=40*dt;py+=vy*dt;if(py<=0){py=0;vy=0;if(play)Sfx.step()}}
  if(slideT>0)slideT-=dt;cyc+=dt*sp*.7}
 const air=py>.05,sl=slideT>0&&!air,sw=Math.sin(cyc)*.9*(air?.2:1);
 player.position.set(px,py,0);player.rotation.z=(px-LX[lane])*.12;
 legL.rotation.x=air?-.6:sw;legR.rotation.x=air?.5:-sw;armL.rotation.x=air?-2.5:-sw;armR.rotation.x=air?-2.5:sw;
 body.rotation.x+=((sl?1.25:(fx.fly>0?-.5:0))-body.rotation.x)*Math.min(1,dt*20);body.position.y=sl?.1:0;bubble.visible=fx.shield>0;bubble.scale.y=1.5+Math.sin(T*6)*.05;
 // world
 tiles.forEach(t=>{t.position.z+=sp*dt;if(t.position.z>30)t.position.z-=240});
 dAcc+=sp*dt;if(dAcc>3.5){dAcc=0;spawnDeco()}
 for(let i=decos.length-1;i>=0;i--){const d=decos[i];d.m.position.z+=sp*dt;d.m.position.x+=(d.dx||0)*dt;if(d.m.position.z>40){scene.remove(d.m);decos.splice(i,1)}}
 if(play){acc+=sp*dt;if(acc>=gap){acc=0;gap=Math.max(7,rr(10,17)-dist/500);spawnRow()}
  const y0=py,y1=py+(slideT>0&&py<.05?.7:1.7),inv=fx.fly>0||fx.speed>0;
  for(let i=objs.length-1;i>=0;i--){const o=objs[i],p=o.m.position;p.z+=sp*dt;o.u&&o.u(o,dt);
   if(o.k==='cr'){o.m.rotation.y+=dt*3;if(fx.magnet>0){const dx=px-p.x,dz=-p.z,dy=(py+1)-p.y,d=Math.hypot(dx,dy,dz);if(d<9&&d>.1){const v=Math.min(d,30*dt)/d;p.x+=dx*v;p.y+=dy*v;p.z+=dz*v}}}
   if(o.k==='pw')o.m.rotation.y+=dt*2;
   if(p.z>8){scene.remove(o.m);objs.splice(i,1);continue}
   if(Math.abs(p.z)>o.hd+.3||Math.abs(p.x-px)>o.hw+.3)continue;
   if(o.k==='cr'){if(Math.abs(p.y-(py+.9))<1.4){const v=fx.double>0?2:1;crystals+=v;Meta.coin(v);Sfx.coin();burst(p.x,p.y);pop();scene.remove(o.m);objs.splice(i,1)}}
   else if(o.k==='pw'){fx[o.t]=o.t==='fly'?6:8;Sfx.power();scene.remove(o.m);objs.splice(i,1)}
   else{if(o.on===false||y1<=o.y0||y0>=(o.y1))continue;
    if(inv){continue}
    if(fx.shield>0){fx.shield=0;shake=.5;Sfx.hit();scene.remove(o.m);objs.splice(i,1)}else{die();break}}}
  $('sc').textContent=Math.floor(dist)+crystals*10;$('di').textContent=Math.floor(dist)+'m';$('cr').textContent=crystals;
  $('fxl').innerHTML=Object.keys(fx).filter(k=>fx[k]>0).map(k=>`<span>${ICON[k]} ${Math.ceil(fx[k])}s</span>`).join('')}
 birdT-=dt;planeT-=dt;if(birdT<0){spawnBirds();birdT=rr(5,10)}if(planeT<0){spawnPlane();planeT=rr(12,24)}
 for(let i=flyers.length-1;i>=0;i--){const f=flyers[i],p=f.m.position;p.x+=f.vx*dt;if(f.w){p.y=f.y0+Math.sin(T*.8+f.ph)*f.amp;f.w.forEach(w=>{const a=Math.sin(T*11+w[2])*.7;w[0].rotation.z=a;w[1].rotation.z=-a})}if(Math.abs(p.x)>(f.w?85:135)){scene.remove(f.m);flyers.splice(i,1)}}
 for(let i=parts.length-1;i>=0;i--){const q=parts[i],p=q.m.position;q.vy-=15*dt;p.x+=q.vx*dt;p.y+=q.vy*dt;p.z+=q.vz*dt;q.l-=dt;q.m.scale.setScalar(Math.max(.01,q.l*.25));if(q.l<=0){scene.remove(q.m);parts.splice(i,1)}}
 // camera
 shake=Math.max(0,shake-dt*2);const f=baseFov+(sp-14)*.5;cam.fov+=(f-cam.fov)*.1;cam.updateProjectionMatrix();
 const m=S==='menu',tx=m?Math.sin(T*.5)*3:px*.6,ty=(m?3:4.2)+py*.4,tz=m?9:7.5;
 cam.position.x+=(tx-cam.position.x)*Math.min(1,dt*6);cam.position.y+=(ty-cam.position.y)*Math.min(1,dt*6);cam.position.z+=(tz-cam.position.z)*Math.min(1,dt*6);
 cam.position.x+=rr(-1,1)*shake*.3;cam.position.y+=rr(-1,1)*shake*.3;cam.lookAt(px*.4,1.5+py*.3,-8);sky.position.copy(cam.position);sun.position.set(px-8,18,8);sun.target.position.set(px,0,0);cam.rotation.z+=(px-LX[lane])*.01}
reset();let last=performance.now();
(function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;if(S!=='pause')update(dt);renderer.render(scene,cam)})(last);
Meta.wire({start,applyEnv,rebuild:()=>buildPlayer(Meta.s.char)});
})();
// meta.js – save data, wallet, shop, profile, environment screens. Loaded BEFORE game.js.
const Meta=(()=>{
const CHARS=[
{n:'Aria Explorer',price:0,skin:0xf2c9a0,shirt:0xe8a33d,pants:0x2f4f8f,hair:0x5a3418,acc:'hat',ac2:0x7a4a21},
{n:'Kai Ranger',price:100,skin:0xc68642,shirt:0x2e8b57,pants:0x4a3a2a,hair:0x151515,acc:'cape',ac2:0x1f6b3f},
{n:'Luna Mage',price:250,skin:0xffdbb5,shirt:0x6a3fd0,pants:0x2a1f5a,hair:0xe8e8ff,acc:'wizard',ac2:0x4a2aa0},
{n:'Zephyr Ninja',price:400,skin:0xe0b48a,shirt:0x1c1c24,pants:0x1c1c24,hair:0x050505,acc:'mask',ac2:0xd01030},
{n:'Ember Knight',price:600,skin:0xf0c8a0,shirt:0xaab4c2,pants:0x6a1f1f,hair:0x8a2a10,acc:'cape',ac2:0xc0202a},
{n:'Frost Scout',price:850,skin:0xf5d6c0,shirt:0x7fd8ff,pants:0xf0f6ff,hair:0xdfefff,acc:'pack',ac2:0x3a78b0},
{n:'Nova Cyber',price:1200,skin:0x8d5524,shirt:0x101030,pants:0x181840,hair:0x00e5ff,acc:'visor',ac2:0x00e5ff},
{n:'Titan Gold',price:2000,skin:0xd9a066,shirt:0xffc830,pants:0x8a5a10,hair:0x222222,acc:'cape',ac2:0xffa000}];
const ENVS=[
{n:'Floating Sky Islands',d:'Waterfalls & drifting isles',g:['#2e6fd0','#bfe6ff'],e:'🏝️☁️'},
{n:'Magical Green Forest',d:'Ancient trees & misty rivers',g:['#2f7a5a','#c8f0d0'],e:'🌲🍃'},
{n:'Snowy Mountain World',d:'Frozen peaks & ice crystals',g:['#6a9ad8','#f0f8ff'],e:'🏔️❄️'},
{n:'Ancient Temple World',d:'Sunset ruins & old pillars',g:['#c4553a','#ffd2a0'],e:'🏛️🌅'},
{n:'Futuristic Neon City',d:'Glowing towers & night sky',g:['#05020f','#a020c0'],e:'🌆✨'}];
const KEY='skybound_save_v2',$=id=>document.getElementById(id);
const s={coins:0,earned:0,unlocked:[0],char:0,env:0,best:0,games:0,dist:0,name:'Explorer',hist:[]};
try{Object.assign(s,JSON.parse(localStorage.getItem(KEY)||'{}'));const o=+localStorage.getItem('skybound_best')||0;if(o>s.best)s.best=o}catch(e){}
if(!s.unlocked.includes(0))s.unlocked.push(0);if(!CHARS[s.char]||!s.unlocked.includes(s.char))s.char=0;if(!ENVS[s.env])s.env=0;
let run=0,cur='',SG=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const log=(t,a)=>{s.hist.unshift({t,a,d:new Date().toLocaleString()});s.hist.length=Math.min(s.hist.length,30)};
const refresh=()=>{$('wc').textContent=s.coins;$('mb').textContent=s.best};
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),hex=n=>'#'+n.toString(16).padStart(6,'0');
function coin(n){s.coins+=n;s.earned+=n;run+=n}
function flush(){if(run)log('Run reward',run);run=0;save();refresh()}
function endRun(sc,d){s.games++;s.dist+=d;if(sc>s.best)s.best=sc;flush()}
function buy(i){if(s.unlocked.includes(i))return'owned';const c=CHARS[i];if(!c||s.coins<c.price)return'poor';s.coins-=c.price;s.unlocked.push(i);log('Bought '+c.n,-c.price);save();refresh();return'ok'}
const fig=c=>`<div class="av"><i style="background:${hex(c.skin)}"></i><i style="background:${hex(c.shirt)}"></i><i style="background:${hex(c.pants)}"></i><i style="background:${hex(c.hair)}"></i></div>`;
function render(k,m){cur=k;let h='';const back='<button data-a="back">← Back</button>';
 if(k==='profile'){const c=CHARS[s.char];h=`<h2>👤 Player Profile</h2><div class="card prof">${fig(c)}<input id="nm" maxlength="14" value="${esc(s.name)}"><div class="rows">`+[['Total coins collected',s.earned],['Coin balance',s.coins],['Unlocked characters',s.unlocked.length+' / '+CHARS.length],['Selected character',c.n],['Games played',s.games],['Highest score',s.best],['Total distance',Math.floor(s.dist)+' m']].map(r=>`<p><span>${r[0]}</span><b>${r[1]}</b></p>`).join('')+'</div></div>'+back}
 else if(k==='shop'){h=`<h2>🛒 Character Shop</h2><div class="pill">🪙 ${s.coins}</div><p id="msg">${m||''}</p><div class="cards">`+CHARS.map((c,i)=>{const own=s.unlocked.includes(i),sel=s.char===i;return`<div class="card${sel?' sel':''}">${fig(c)}<b>${c.n}</b>`+(own?`<small>${sel?'✔ Selected':'Unlocked'}</small><button data-a="pick" data-i="${i}" ${sel?'disabled':''}>Select</button>`:`<small>🔒 Locked</small><button data-a="buy" data-i="${i}" class="${s.coins<c.price?'no':''}">🪙 ${c.price}</button>`)+'</div>'}).join('')+'</div>'+back}
 else if(k==='env'){h=`<h2>🌍 Choose Your World</h2><div class="cards">`+ENVS.map((e,i)=>`<div class="card${s.env===i?' sel':''}"><div class="prev" style="background:linear-gradient(${e.g[0]},${e.g[1]})"><span>${e.e}</span></div><b>${e.n}</b><small>${e.d} · FREE</small><button data-a="env" data-i="${i}" ${s.env===i?'disabled':''}>${s.env===i?'✔ Selected':'Select'}</button></div>`).join('')+`</div><button class="big" data-a="start">▶ Start Run</button>`+back}
 else{h=`<h2>👛 Wallet</h2><div class="card"><p class="bal">🪙 ${s.coins}</p><small>Total earned: ${s.earned}</small></div><div class="hist">`+(s.hist.length?s.hist.map(x=>`<p><span>${esc(x.t)}<small>${x.d}</small></span><b class="${x.a<0?'neg':'pos'}">${x.a>0?'+':''}${x.a}</b></p>`).join(''):'<p>No transactions yet</p>')+'</div>'+back}
 $('panel').innerHTML=h}
function open(k){$('menu').classList.add('hide');$('panel').classList.remove('hide');render(k)}
function close(){$('panel').classList.add('hide')}
function wire(g){SG=g;refresh();const P=$('panel');
 $('playBtn').onclick=()=>open('env');$('walletBtn').onclick=()=>open('wallet');document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>open(b.dataset.m));
 ['quitBtn','menuBtn'].forEach(id=>$(id).addEventListener('click',refresh));
 P.oninput=e=>{if(e.target.id==='nm'){s.name=e.target.value.trim()||'Explorer';save()}};
 P.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a,i=+b.dataset.i;
  if(a==='back'){close();$('menu').classList.remove('hide');refresh()}
  else if(a==='buy'){const r=buy(i);render('shop',r==='ok'?'✅ Unlocked '+CHARS[i].n+'! Tap Select to use it.':r==='poor'?'❌ Not enough coins – keep running!':'Already owned')}
  else if(a==='pick'&&s.unlocked.includes(i)){s.char=i;save();SG.rebuild();render('shop','✔ '+CHARS[i].n+' selected')}
  else if(a==='env'){s.env=i;save();SG.applyEnv(i);render('env')}
  else if(a==='start'){close();SG.start()}};
 addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})}
return{s,CHARS,ENVS,coin,flush,endRun,wire,refresh}})();

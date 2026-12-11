const Sfx=(()=>{let ac,on=true,mg,timer,step=0;
function init(){if(ac)return;ac=new(window.AudioContext||window.webkitAudioContext)();mg=ac.createGain();mg.gain.value=.5;mg.connect(ac.destination)}
function tone(f,d,type='sine',v=.2,slide=0,t0=0){if(!ac||!on)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+t0;o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(mg);o.start(t);o.stop(t+d)}
const N=[220,261.6,329.6,392,329.6,261.6,246.9,293.7,370,440,370,293.7];
return{init,tone,
music(){clearInterval(timer);timer=setInterval(()=>{const n=N[step%N.length];tone(n,.4,'triangle',.07);if(step%4==0)tone(n/2,.9,'sine',.1);step++},250)},
stop(){clearInterval(timer)},toggle(){on=!on;return on},isOn:()=>on,
jump(){tone(300,.2,'square',.07,400)},slide(){tone(220,.25,'sawtooth',.05,-120)},step(){tone(80,.05,'triangle',.05)},
coin(){tone(880,.1,'sine',.15);tone(1320,.15,'sine',.15,0,.07)},hit(){tone(140,.6,'sawtooth',.3,-100);tone(60,.6,'square',.2)},
power(){[440,554,659,880].forEach((f,i)=>tone(f,.15,'square',.09,0,i*.07))}}})();

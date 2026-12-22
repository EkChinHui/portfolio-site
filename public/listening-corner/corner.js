const $=sel=>document.querySelector(sel);
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let d=freshDeck(),hints=true,paused=calm.matches,clock=0,lit=true,squeak=0;
// The front sleeve in the crate, the record that is out, and where its disc is:
// 'sleeve' on the ledge, 'deck', in your 'hand', or on its way between them.
let pick=0,flick=0,riffle=null,taken=null,letter='A',place='crate',hand=null;
let queue=[],glide=null,drag=null,loose=null,hot=null;
let notice='',noticeFor=0,sparkFor=0,vu=[0,0],slowVu=[0,0],slowFor=0,ready='';
let played={},sped={},nudged=false,asked=false,dusts={},cuts={},looks={};
const keys=new Set();
const recordOf=id=>records.find(r=>r.id===id);
const current=()=>taken===null?null:records[taken];
const musicOn=(id,side)=>songs[id]?.[side]??[];
// A side with no music yet still has plain bands to line the needle up with.
function sideOf(id,side){
 if(cuts[id+side])return cuts[id+side];
 const record=recordOf(id),music=musicOn(id,side),bands=record.single?1:4;
 const lengths=music.length?music.map(song=>{try{return songSeconds(song)}catch{return 40}}):Array(bands).fill(44);
 return cuts[id+side]=Object.assign(cutSide(lengths,record.rpm,record.single?cuts7:cuts12),{blank:!music.length});
}
const dustOf=key=>dusts[key]??=dusty();
const sideKey=()=>current()?current().id+letter:'';
function freshLook(key){delete looks[key]}
function lookFor(key){
 const id=key.slice(0,-1),side=key.slice(-1);
 return looks[key]??=lookOf(sideOf(id,side),pressed[key]??[]);
}
const other=side=>side==='A'?'B':'A';
const say=(text,seconds=1.7)=>{notice=text;noticeFor=seconds};

// ---- Moving the record about ----
// Longer actions queue up, so a tap can finish what it needs first.
const ease=t=>t*t*(3-2*t);
function step(kind,long,done,extra={}){queue.push({kind,t:0,long,done,...extra})}
const busy=()=>queue.length>0;
function settle(){
 // Nothing should be left mid-air when a new action starts.
 if(d.down)raise(d);
 d.lever=true;d.grip=false;d.held=null;d.push=0;keys.clear();
}
function park(){
 if(parked(d)&&d.height===1)return;
 settle();step('park',9);
}
function takeOut(i){
 if(busy())return;
 if(place!=='crate'){fileAway();if(i===taken)return}
 step('take',.75,()=>{place='sleeve'},{start(){
  taken=i;letter='A';place='moving';pick=(i+1)%records.length;
  forgetOthers(records[i].id);pressRecord(records[i]);swish(.4,.05);
 }});
}
function putOn(){
 if(busy()||place!=='sleeve')return;
 step('on',.8,setDown,{start(){place='moving';swish(.45,.045,3200)}});
}
function setDown(){
 place='deck';
 d.disc=current().id;d.side=sideOf(d.disc,letter);d.dust=dustOf(sideKey());
 // It lands on moving felt and has to catch up.
 d.record=d.platter*.35;
 thump(.16);
}
function liftOff(){
 settle();glide={to:0};
 d.disc=null;d.side=null;d.record=d.platter;
}
function putBack(){
 park();
 step('off',.8,()=>{place='sleeve';thump(.05)},{start(){liftOff();place='moving';swish(.45,.045,2000)}});
}
function fileAway(){
 if(place==='deck')putBack();
 step('file',.7,()=>{place='crate';taken=null},{start(){place='moving';swish(.4,.05,1800)}});
}
function flip(){
 if(busy()||place!=='deck')return;
 park();
 step('flip',1,()=>{setDown()},{start(){liftOff();place='moving';swish(.5,.03,2800)},half(){letter=other(letter)}});
}
function autoBrush(){
 if(busy()||d.brush)return;
 if(place!=='deck')return say('No record on yet');
 if(!parked(d))park();
 step('brush',4.6,()=>{d.brush=null;sparkFor=.8});
}
function setKnob(speed){
 if(d.knob===speed)return;
 d.knob=speed;if(place==='deck')sped[current().id]=true;ping(speed?310:220,.07,'triangle',.05);
}
function toggleLever(){
 if(busy())return;
 if(d.down){d.lever=true;ping(260,.05,'triangle',.03);return}
 if(place!=='deck')return say('No record on yet');
 if(!overRecord(d)){glide={to:swingFor(d.side.size.edge-.019)};return}
 d.lever=!d.lever;ping(230,.05,'triangle',.03);
}
function runQueue(dt){
 const q=queue[0];if(!q)return;
 if(!q.begun){q.begun=true;q.start?.()}
 q.t+=dt;
 if(q.kind==='park'){
  if(d.height>=1)glide??={to:0};
  if(d.height>=1&&d.swing<.004)q.t=q.long;
 }
 if(q.kind==='brush'){
  const k=q.t/q.long;
  // Follow the grooves in. If the platter is still, walk around it instead.
  d.brush??={};
  Object.assign(d.brush,{r:mix(.9,.46,ease(Math.min(1,k*1.1))),angle:.6+(Math.abs(d.record)<.2?k*2.4:0)});
 }
 if(q.half&&q.t>q.long/2){q.half();q.half=null}
 if(q.t>=q.long||(calm.matches&&q.kind!=='brush'&&q.kind!=='park')){q.half?.();queue.shift();q.done?.()}
}

// ---- Every moment ----
function update(dt){
 noticeFor=Math.max(0,noticeFor-dt);sparkFor=Math.max(0,sparkFor-dt);squeak=Math.max(0,squeak-dt);
 runQueue(dt);
 if(keys.size&&!busy())heldKeys(dt);
 if(drag?.rising){d.height=Math.min(1,d.height+dt/.16);if(d.height===1)drag.rising=false}
 if(glide&&!d.down&&!d.grip){
  if(d.height<1&&d.lever)d.height=Math.min(1,d.height+dt/.35);
  else{
   const gap=glide.to-d.swing,move=Math.sign(gap)*Math.min(Math.abs(gap),dt*Math.min(1.15,.12+Math.abs(gap)*3.4));
   d.swing+=move;if(Math.abs(glide.to-d.swing)<.001){d.swing=glide.to;glide=null}
  }
 }
 for(let left=dt;left>1e-6;left-=.008)deckStep(d,Math.min(.008,left));
 if(!drag&&flick)flick=Math.abs(flick)<.02?0:flick*Math.exp(-dt*14);
 // A quick swipe runs through a few sleeves before it settles.
 if(riffle&&(riffle.wait-=dt)<=0){turnCrate(riffle.way);riffle=--riffle.left?{...riffle,wait:.11}:null}
 for(const e of d.events.splice(0)){
  if(e.type==='lift')thump(.05);
  if(e.type==='land'){
   thump(e.hit);
   if(e.clean){sparkFor=.9;say('Clean start')}
   else say(e.rough?'A bit fast':e.track>=0?'Mid-track':'Close to a gap',1.5);
  }
 }
 if(d.down&&d.groove>d.side.lock-1.6)played[sideKey()]=true;
 // Levels come from the pressed groove, so the meters dance without any sound.
 const now=[0,0];
 if(d.down){
  const n=trackAt(d.side,d.groove),l=pressed[sideKey()]?.[n],pace=Math.min(1,Math.abs(d.record)/d.side.turns*1.4);
  if(l){const j=Math.min(l.length/2-1,Math.floor((d.groove-d.side.tracks[n].g0)/d.side.turns*50));now[0]=l[j*2]/255;now[1]=l[j*2+1]/255}
  const dust=dustUnderNeedle(d);
  for(const k of [0,1])now[k]=pace*Math.max(now[k],Math.random()<.05+.25*dust?.1+.25*dust*Math.random():.05);
 }
 for(const k of [0,1])vu[k]+=(now[k]-vu[k])*(1-Math.exp(-dt/(now[k]>vu[k]?.03:.16)));
 // Without motion, the meters settle on an average and change once a second.
 slowFor-=dt;for(const k of [0,1])slowVu[k]+=(now[k]-slowVu[k])*(1-Math.exp(-dt/.8));
 if(slowFor<=0){slowFor=1;slowVu.shown=[...slowVu]}
}
function heldKeys(dt){
 const on=document.activeElement?.dataset.part,fine=keys.has('Shift')?3:1;
 if(on==='record'&&place==='deck')d.push=keys.has('ArrowRight')?1.05:keys.has('ArrowLeft')?-.7:0;
 if(on!=='arm')return;
 const side=+keys.has('ArrowLeft')-keys.has('ArrowRight');
 if(side&&!d.down){
  d.lever=true;glide=null;
  // Cross the empty stretch quickly, then slow down over the grooves.
  const r=radiusAt(d.swing),rate=r>(d.side?.size.edge??1)+.03?.55:.055*fine;
  d.swing=clamp(d.swing+side*rate*dt,0,maxSwing);
 }
 if(keys.has('ArrowDown')&&!d.down&&overRecord(d)){
  d.lever=true;d.grip=true;d.height-=dt*1.15;
  if(d.height<=0){land(d,1.15,Math.random);d.lever=false;d.grip=false}
 }
 if(keys.has('ArrowUp')){if(d.down)raise(d);d.lever=true;d.grip=false}
}

// ---- What to do next, one thing at a time ----
const overGap=()=>overRecord(d)&&gapAt(d.side,radiusAt(d.swing))>=0;
// Say so once. After that, playing it at the wrong speed is a choice.
const wrongSpeed=()=>d.knob&&d.knob!==current().rpm&&!sped[current().id];
function suggest(){
 if(busy()||place==='hand'||place==='moving')return;
 if(place==='crate')return ['crate',records.length>1?'FLICK, THEN TAP ONE':'TAKE A RECORD OUT'];
 if(place==='sleeve')return ['ledge','DRAG IT TO THE PLATTER'];
 const over=!d.down&&!parked(d);
 if(d.down){
  if(!sound&&!asked)return ['speaker','TAP FOR SOUND'];
  if(d.groove>d.side.lock-.5)return ['lever','LIFT THE ARM'];
  if(!d.knob)return ['k'+current().rpm,'SET IT TO '+current().rpm];
  if(wrongSpeed())return ['k'+current().rpm,'THIS ONE IS A '+current().rpm];
  if(!nudged&&trackAt(d.side,d.groove)>=0&&d.groove-d.side.tracks[trackAt(d.side,d.groove)].g0>4)return ['record','TRY DRAGGING THE RECORD'];
  return;
 }
 if(over){
  if(!overRecord(d))return ['arm','BRING IT OVER THE RECORD'];
  return overGap()?['arm','NOW EASE IT DOWN']:['arm','LINE IT UP WITH A GAP'];
 }
 if(played[sideKey()]&&!played[current().id+other(letter)])return ['label','FLIP IT OVER'];
 if(!d.knob)return ['k'+current().rpm,'TURN IT TO '+current().rpm];
 if(wrongSpeed())return ['k'+current().rpm,'THIS ONE IS A '+current().rpm];
 if(d.brush)return ['','SWEEP IN AND OUT'];
 if(dustLeft(d)>.26)return ['brush','BRUSH OFF THE DUST'];
 return ['arm','SWING THE ARM ACROSS'];
}

// ---- Things you can touch ----
const deckAt=()=>plan().deck;
const boxAt=(x,y,w,h)=>[x-w/2,y-h/2,w,h];
const needlePoint=()=>{const [x,y]=project(needleAt(d.swing)),[cx,cy]=deckAt();return [cx+x,cy+y-liftOf(d)]};
const cssScale=()=>canvas.getBoundingClientRect().width/plan().size[0];
const touchy=matchMedia('(pointer:coarse)');
// Fingers get a little more room than the part that is drawn.
const least=v=>Math.max(v,Math.min(touchy.matches?40:24,40)/Math.max(.5,cssScale()));
const parts=[
 {id:'crate',name:()=>place!=='crate'&&records.length===1?'Put the record back':records.length>1?'Crate: '+records[pick].title+' by '+records[pick].artist:'Take out '+records[0].title,keys:records.length>1?'← → flick, Enter takes it out':'Enter',
  box:()=>{const [x,y]=plan().crate;return [x,y+4,94,70]},
  tap(){if(place!=='crate'&&records.length===1)return !busy()&&fileAway();takeOut(pick)},
  start(){drag.when=performance.now();riffle=null},
  move(p){flick=clamp((p.x-drag.x)/40,-1,1)},
  end(p){
   if(Math.abs(flick)>.35&&records.length>1&&p.x<plan().crate[0]+110){
    const way=-Math.sign(flick),pace=Math.abs(p.x-drag.x)/Math.max(40,performance.now()-drag.when),more=Math.min(4,Math.floor(pace*8));
    turnCrate(way);if(more&&!calm.matches)riffle={way,left:more,wait:.11};
    return;
   }
   if(p.x>plan().crate[0]+104&&place==='crate')takeOut(pick);
  },
  key(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){turnCrate(e.key==='ArrowRight'?1:-1);return true}}},
 {id:'lamp',name:()=>lit?'Lamp off':'Lamp on',box:()=>{const [x,y,r]=plan().lamp;return boxAt(x,y,2*r,2*r)},round:true,tap(){lit=!lit;ping(lit?620:390,.08,'triangle',.04);dirty()}},
 {id:'plush',name:()=>'Yellow plush',box:()=>{const [x,y]=plan().crate;return [x+42,y-22,38,19]},tap(){squeak=.35;ping(880,.2,'sine',.05,1500)}},
 {id:'ledge',name:()=>place==='deck'?'Put the record back in its sleeve':'Put the record on',keys:'Enter',show:()=>place!=='crate'&&taken!==null,
  box:()=>{const [x,y]=plan().shelf;return [x,y,72,60]},drag:true,
  tap(){if(busy())return;place==='deck'?putBack():putOn()},
  move(p){if(place==='sleeve'){place='hand';swish(.3,.04,3000)}if(place==='hand')hand={x:p.x,y:p.y}},
  end:dropDisc},
 {id:'speaker',name:()=>sound?'Turn sound off':'Turn sound on',pressed:()=>sound,box:()=>{const [x,y]=plan().speaker;return [x,y,56,96]},tap:switchSound},
 {id:'k33',name:()=>'33 rpm',pressed:()=>d.knob===33,box:()=>{const [x,y]=deckAt();return boxAt(x-85,y+46,least(15),least(20))},tap(){setKnob(33)}},
 {id:'k45',name:()=>'45 rpm',pressed:()=>d.knob===45,box:()=>{const [x,y]=deckAt();return boxAt(x-49,y+47,least(15),least(18))},tap(){setKnob(45)}},
 {id:'knob',name:()=>d.knob?'Stop the platter':'Start the platter',keys:'Arrows for speed',pressed:()=>!!d.knob,box:()=>{const [x,y]=deckAt();return boxAt(x-67,y+42,18,least(20))},
  tap(){setKnob(d.knob?0:current()?.rpm??33)},
  key(e){const all=[33,0,45],i=all.indexOf(d.knob)+(e.key==='ArrowRight'||e.key==='ArrowUp')-(e.key==='ArrowLeft'||e.key==='ArrowDown');if(!e.key.startsWith('Arrow'))return;setKnob(all[clamp(i,0,2)]);return true}},
 {id:'record',name:()=>'Turn the record',keys:'hold ← or →',show:()=>place==='deck',box:()=>{const [x,y]=deckAt();return [x-RX,y-RY,2*RX,2*RY]},round:true,drag:true,
  start(p){d.held={to:d.turned};drag.angle=angleOf(p);if(d.down)nudged=true},
  move(p){const a=angleOf(p);let turn=a-drag.angle;turn-=Math.round(turn);drag.angle=a;if(d.held)d.held.to+=turn},
  end(){d.held=null},key:holdKey(['ArrowLeft','ArrowRight'])},
 {id:'label',name:()=>'Flip to side '+other(letter),keys:'Enter',show:()=>place==='deck',box:()=>{const [x,y]=deckAt();return boxAt(x,y,50,32)},round:true,drag:true,tap:flip,
  move(p){if(place==='deck'&&Math.hypot(p.x-drag.x,p.y-drag.y)>5&&!busy()){liftOff();place='hand';swish(.3,.035,2600)}if(place==='hand')hand={x:p.x,y:p.y}},
  end:dropDisc},
 {id:'brush',name:()=>'Brush the record',keys:'Enter',box:()=>{const [x,y]=deckAt();return boxAt(x-99,y+18,least(16),40)},drag:true,tap:autoBrush,
  move(p){
   const [x,y]=deckAt(),u=(p.x-x)/RX,v=(p.y-y)/RY,r=Math.hypot(u,v);
   drag.brush=[p.x,p.y];
   if(place==='deck'&&r<1.05&&r>.2)d.brush=Object.assign(d.brush??{},{r:clamp(r,.42,.95),angle:Math.atan2(v,u)/(2*Math.PI)});else d.brush=null;
  },
  end(){d.brush=null;if(dustLeft(d)<.2&&place==='deck')sparkFor=.8}},
 {id:'lever',name:()=>d.down?'Lift the needle':'Lower the needle',keys:'Enter',box:()=>{const [x,y]=deckAt(),[a,b]=project([arm.x,arm.y]);return boxAt(x+a+21,y+b+4,least(16),least(28))},tap:toggleLever},
 {id:'arm',name:()=>'Tonearm',keys:'← → aim, hold ↓ to lower, ↑ lifts',drag:true,
  box:()=>{const [x,y]=needlePoint();return boxAt(x+3,y-7,least(26),least(24))},tap:toggleLever,start:grabArm,move:moveArm,end:dropArm,
  key:holdKey(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Shift'])}
];
const part=id=>parts.find(p=>p.id===id);
function holdKey(list){return e=>{if(!list.includes(e.key))return;keys.add(e.key);return true}}
function angleOf(p){const [x,y]=deckAt();return Math.atan2((p.y-y)/RY,(p.x-x)/RX)/(2*Math.PI)}
function turnCrate(way){
 if(records.length<2){flick=way*-.3;return}
 pick=(pick+way+records.length)%records.length;
 if(pick===taken)pick=(pick+way+records.length)%records.length;
 flick=way*.9;swish(.18,.04,1900);
}
function dropDisc(p){
 if(place!=='hand')return;
 const [x,y]=deckAt();hand=null;
 if(Math.hypot((p.x-x)/RX,(p.y-y)/RY)<1.15)setDown();
 else step('back',.45,()=>{place='sleeve'},{from:[p.x,p.y],start(){place='moving'}});
}
// Sideways lines the needle up. Down lowers it. Each stroke counts as one or the
// other, so easing it down never spoils the aim.
function grabArm(){drag.across=0;drag.along=0;drag.fall=0;drag.when=performance.now()}
function moveArm(p){
 if(busy())return;
 if(!drag.gripped){
  drag.gripped=true;d.grip=true;glide=null;d.lever=true;
  if(d.down)raise(d);
  if(d.height<1)drag.rising=true;
 }
 const sx=p.x-drag.lastX,sy=p.y-drag.lastY,scale=cssScale(),now=performance.now(),dt=Math.max(.004,(now-drag.when)/1000);
 drag.when=now;
 drag.across=drag.across*.72+Math.abs(sx);drag.along=drag.along*.72+Math.abs(sy);
 if(d.down){
  // Resting in the groove. A clear pull upwards lifts it again.
  drag.low=Math.max(drag.low??p.y,p.y);
  if((drag.low-p.y)*scale>9){raise(d);d.height=.08;drag.low=undefined;drag.fall=0}
  return;
 }
 if(drag.along>drag.across*1.25&&!drag.rising){
  const change=sy*scale/60,floor=overRecord(d)?0:.3;
  drag.fall+=(change/dt-drag.fall)*(1-Math.exp(-dt/.05));
  d.height=clamp(d.height-change,floor,1);
  if(d.height<=0){land(d,Math.max(.4,drag.fall),Math.random);d.lever=false;drag.low=p.y}
 }else{
  // A finger is wide, so over the grooves the arm moves less than the finger.
  const near=overRecord(d),gear=near?(drag.touch?.55:.85):1,[nx]=project(needleAt(d.swing));
  d.swing=clamp(Math.asin(clamp((arm.x-(nx+sx*gear)/RX)/arm.length,-1,1)),0,maxSwing);
  drag.fall*=.6;
 }
}
function dropArm(){
 d.grip=false;
 if(d.down)return;
 d.lever=true;
 if(!overRecord(d)&&d.swing<.36)glide={to:0};
}
async function switchSound(){
 asked=true;
 const ok=await setSound(!sound);
 if(!ok)say('No audio in this browser');
 soundIcon();if(sound)ping(790,.16);
}

// ---- Buttons laid over the drawing ----
const objects=$('#objects'),tip=$('#tip');
function pointOf(e){const r=canvas.getBoundingClientRect(),[w,h]=plan().size;return {x:(e.clientX-r.left)*w/r.width,y:(e.clientY-r.top)*h/r.height}}
function begin(a,e){
 const p=pointOf(e);
 drag={part:a,ptr:e.pointerId,x:p.x,y:p.y,lastX:p.x,lastY:p.y,moved:false,touch:e.pointerType!=='mouse'};
 try{a.el.setPointerCapture(e.pointerId)}catch{}
 tip.hidden=true;document.body.classList.add('holding');
 a.start?.(p);
}
for(const a of parts){
 const b=document.createElement('button');a.el=b;
 b.className='hit'+(a.drag?' drag':'')+(a.round?' disc':'');b.dataset.part=a.id;objects.append(b);
 b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!drag){hot=a;showTip(a)}};
 b.onpointerleave=()=>{if(hot===a)hot=null;tip.hidden=true};
 b.onfocus=()=>{if(b.matches(':focus-visible'))showTip(a,true)};
 b.onblur=()=>{tip.hidden=true;keys.clear();d.push=0;if(a.id==='arm'&&!drag)d.grip=false};
 b.onpointerdown=e=>{if(e.button===0&&!drag)begin(a,e)};
 b.onclick=e=>{if(e.detail===0)a.tap?.()};
 b.oncontextmenu=e=>e.preventDefault();
 b.onkeydown=e=>{if(a.key?.(e)){e.preventDefault();if(b.matches(':focus-visible'))showTip(a,true)}};
 b.onkeyup=e=>{
  keys.delete(e.key);
  if(a.id==='record')d.push=0;
  if(a.id==='arm'&&e.key==='ArrowDown'&&!d.down){d.grip=false;d.lever=true}
 };
}
// A drag may begin outside the player and sweep onto a part.
addEventListener('pointerdown',e=>{
 if(!drag&&e.button===0&&!e.target.closest('a,button,summary,input'))loose={ptr:e.pointerId};
});
addEventListener('pointermove',e=>{
 if(loose&&!drag&&e.pointerId===loose.ptr){
  const a=part(document.elementFromPoint(e.clientX,e.clientY)?.dataset?.part);
  if(a?.id==='record'||a?.id==='arm'){loose=null;getSelection()?.removeAllRanges();begin(a,e)}
 }
 if(!drag||e.pointerId!==drag.ptr)return;
 for(const move of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){
  const p=pointOf(move);
  if(!drag.moved&&Math.hypot(p.x-drag.x,p.y-drag.y)*cssScale()<4)continue;
  drag.moved=true;drag.part.move?.(p);drag.lastX=p.x;drag.lastY=p.y;
 }
});
function finish(e,cancelled){
 if(loose?.ptr===e.pointerId)loose=null;
 if(!drag||e.pointerId!==drag.ptr)return;
 const {part:a,moved}=drag,p=cancelled?{x:drag.lastX,y:drag.lastY}:pointOf(e);
 if(moved||a.id==='record')a.end?.(p);
 drag=null;document.body.classList.remove('holding');
 if(!moved&&!cancelled)a.tap?.();
}
addEventListener('pointerup',e=>finish(e));
addEventListener('pointercancel',e=>finish(e,true));
function showTip(a,byKey){
 tip.textContent=a.name()+(byKey&&a.keys?' · '+a.keys:'');tip.hidden=false;
 const room=objects.clientWidth,[w,h]=plan().size,[x,y,bw,bh]=a.box(),half=tip.offsetWidth/2,mid=(x+bw/2)*room/w;
 tip.style.left=Math.max(half,Math.min(mid,room-half))+'px';
 // Keep clear of the grooves while the arm or the record is in use.
 const above=(a.id==='arm'||a.id==='record'?deckAt()[1]-55:y)/h*objects.clientHeight;
 tip.style.top=(above<34?(y+bh)/h*objects.clientHeight+36:above-2)+'px';
}
function placeParts(){
 const [w,h]=plan().size;
 for(const a of parts){
  const hidden=!!a.show&&!a.show()&&drag?.part!==a;
  if(a.el.hidden!==hidden)a.el.hidden=hidden;
  if(hidden)continue;
  const [x,y,bw,bh]=a.box(),css='left:'+(x/w*100).toFixed(2)+'%;top:'+(y/h*100).toFixed(2)+'%;width:'+(bw/w*100).toFixed(2)+'%;height:'+(bh/h*100).toFixed(2)+'%';
  if(a.css!==css){a.el.style.cssText=css;a.css=css}
  const name=a.name();if(a.label!==name)a.el.setAttribute('aria-label',a.label=name);
  if(a.pressed){const on=String(a.pressed());if(a.on!==on)a.el.setAttribute('aria-pressed',a.on=on)}
 }
}

// ---- Drawing ----
let wall=null,wallAt=-1,things=null,laid='';
function dirty(){things=null;wallAt=-1}
function statusLine(){
 if(!d.disc)return taken===null?'PICK SOMETHING TO PLAY':sideOf(current().id,letter).blank?'NO MUSIC ON THIS ONE YET':'SIDE '+letter+' · IN ITS SLEEVE';
 const side='SIDE '+letter+' · ',n=d.side.tracks.length,r=radiusAt(d.swing);
 if(d.down){
  const t=trackAt(d.side,d.groove);
  if(t>=0)return side+(d.side.blank?'NO MUSIC YET':'TRACK '+(t+1)+' OF '+n);
  if(d.groove<d.side.tracks[0].g0)return side+'LEAD-IN';
  return d.groove>=d.side.tracks.at(-1).g1?side+'RUN-OUT':side+'BETWEEN TRACKS';
 }
 if(!overRecord(d))return side+(d.side.blank?'NO MUSIC YET':n+(n===1?' TRACK':' TRACKS'));
 const gap=gapAt(d.side,r);
 if(gap>=0)return side+'OVER THE GAP BEFORE '+(gap+1);
 const t=d.side.tracks.findIndex(t=>r<=t.r0&&r>=t.r1);
 return side+(t>=0?'INSIDE TRACK '+(t+1):'RUN-OUT');
}
// The disc between ledge and deck: it grows and tips over as it comes closer.
function flying(){
 const [sx,sy]=plan().shelf,[dx,dy]=deckAt(),from=[sx+30,sy+30,28,28],to=[dx,dy,RX,RY],q=queue[0];
 const between=(k,lift=0)=>from.map((v,i)=>mix(v,to[i],k)-(i===1?lift:0));
 if(place==='hand'&&hand){const k=clamp((hand.y-sy-30)/(dy-sy-30),0,1);return [hand.x,hand.y,mix(28,RX,k),mix(28,RY,k)]}
 if(!q)return;
 const k=ease(Math.min(1,q.t/q.long));
 if(q.kind==='on')return between(k,14*Math.sin(Math.PI*k));
 if(q.kind==='off')return between(1-k,14*Math.sin(Math.PI*k));
 if(q.kind==='back'){const near=clamp((q.from[1]-sy-30)/(dy-sy-30),0,1);return [mix(q.from[0],from[0],k),mix(q.from[1],from[1],k),mix(mix(28,RX,near),28,k),mix(mix(28,RY,near),28,k)]}
 if(q.kind==='flip')return [dx,dy-46*Math.sin(Math.PI*k),RX,Math.max(1,RY*Math.abs(Math.cos(Math.PI*k)))];
}
function paint(){
 const p=plan(),[w,h]=p.size,key=w+'x'+h;
 if(laid!==key){laid=key;canvas.width=w;canvas.height=h;wall=layer(w,h,()=>{});dirty()}
 c=stage;
 const still=paused,shownVu=still?(slowVu.shown??[0,0]):vu,wave=clock/1700;
 if(wallAt<0||(!still&&clock-wallAt>150)){const was=c;c=wall.getContext('2d');backdrop(wave,still?0:(vu[0]+vu[1])/2,lit);c=was;wallAt=clock}
 things??=furniture(lit);
 c.drawImage(wall,0,0);c.drawImage(things,0,0);
 const [cx,cy]=p.crate,[sx,sy]=p.shelf,[dx,dy]=p.deck,q=queue[0],moving=q&&ease(Math.min(1,q.t/q.long));
 // The front sleeve swings like a page as you flick
 const front=records.length>1||place==='crate'?records[pick]:null;
 if(front&&!(records.length>1&&pick===taken)){
  const turn=Math.abs(flick),fw=Math.max(3,Math.round(SLEEVE*(1-turn*.94)));
  if(turn>.03&&records.length>1){const next=records[(pick+(flick<0?1:-1)+records.length)%records.length];if(records.indexOf(next)!==taken)c.drawImage(sleeve(next.id),cx+29,cy+12)}
  c.drawImage(sleeve(front.id),flick>0&&records.length>1?cx+89-fw:cx+29,cy+12,fw,SLEEVE);
  rect(cx+28,cy+12,1,SLEEVE,black);
 }
 crateFront(p.crate);yellowPlush(cx+44,cy-6,squeak>0);
 // The sleeve that is out stands on the ledge, as it does at home
 if(taken!==null){
  const art=sleeve(current().id);
  let x=sx,y=sy;
  if(q?.kind==='take'||q?.kind==='file'){
   const k=q.kind==='take'?moving:1-moving;
   x=Math.round(mix(cx+29,sx,k));y=Math.round(mix(cy+12,sy,k)-22*Math.sin(Math.PI*k));
  }
  if(place==='sleeve'||q?.kind==='take'||q?.kind==='file')drawRecord(x+39,y+30,28,28,{record:current(),letter});
  c.drawImage(art,x,y);rect(x+60,y+1,1,59,black);
 }
 soundTag(p.speaker,sound,hot?.id==='speaker'||part('speaker').el.matches(':focus-visible'));meters(p.speaker,shownVu);
 // The deck
 const onDeck=place==='deck',r=radiusAt(d.swing),good=onDeck&&!d.down&&gapAt(d.side,r)>=0&&overRecord(d);
 at(dx,dy,()=>{
  drawKnob(d.knob);
  const turned=still&&!d.held&&!d.push?Math.floor(clock/1e9):d.turned;
  if(onDeck)drawRecord(0,0,RX,RY,{record:current(),letter,turned,dust:d.dust,look:lookFor(sideKey())});
  rect(0,-3,1,3,tea);dot(0,-4,cream);
  if(drag?.brush)drawBrush(Math.round(drag.brush[0]-dx),Math.round(drag.brush[1]-dy),true);
  else if(d.brush?.r!==undefined){const a=d.brush.angle*2*Math.PI;drawBrush(Math.round(RX*d.brush.r*Math.cos(a)),Math.round(RY*d.brush.r*Math.sin(a)),true)}
  else drawBrush(-99,18);
  drawLever(d.lever&&!d.down);
  if(onDeck&&!d.down&&!parked(d)&&overRecord(d))dropLine(d,good);
  drawArm(d);
  if(sparkFor>0&&!still){const [nx,ny]=project(needleAt(d.swing)),[ax,ay]=d.down?[nx,ny]:[0,0],n=sparkFor>.45?3:2;sparkle(Math.round(ax)-12,Math.round(ay)-8,n,brass);sparkle(Math.round(ax)+9,Math.round(ay)+6,n-1,cream)}
 });
 const fly=flying();
 if(fly&&current())drawRecord(...fly,{record:current(),letter});
 board({title:caps(d.disc?current().title:'Listening'),artist:caps(d.disc?current().artist:'corner'),front:current()??records[pick],
  rpm:(still?Math.round(aim(d)*600)/10:d.platter*60).toFixed(1)+' RPM',line:statusLine(),
  side:d.side,levels:pressed[sideKey()]??[],needle:onDeck&&!parked(d)?r:undefined,height:d.height,down:d.down,good,groove:d.down?d.groove:-1});
 // One hint at a time, next to the thing it is about
 const next=suggest(),bounce=still?0:Math.round(Math.sin(clock*.006));
 if(noticeFor>0&&hints){const [x,y]=needlePoint();const away=place==='deck'&&!parked(d);hintTag(notice.toUpperCase(),away?x:dx,away?y+12:dy-20,away,0)}
 else if(hints&&next&&!drag&&next[0]){
  const [x,y,bw,bh]=part(next[0]).box(),below=['crate','ledge','arm','k33','k45','brush','lamp'].includes(next[0]);
  hintTag(next[1],x+bw/2,next[0]==='record'?y+20:next[0]==='arm'?y+bh+1:next[0]==='ledge'?y+bh+5:below?y+bh:y+2,below,bounce);
 }else if(hints&&next&&drag?.part.id==='arm'){const [x,y]=needlePoint();hintTag(next[1],x+6,Math.max(y+16,dy+48),true,0)}
 drawBand(wave);
 placeParts();
 announce(statusLine());
}
// The same thread of dither as Coffee Corner, under the scene
function drawBand(t){
 if(drawBand.at!==undefined&&(paused?drawBand.seen:clock-drawBand.at<120))return;
 drawBand.at=clock;drawBand.seen=paused;
 const b=$('#band').getContext('2d');b.clearRect(0,0,360,6);b.fillStyle=orange;
 for(let y=0;y<6;y++)for(let x=0;x<360;x++){
  const n=.5+.25*Math.sin(x*.09+t*.4)*Math.cos(y*.21-t*.3)+.25*Math.sin((x+y)*.05-t*.25);
  if(threshold(x,y)<Math.sin(Math.PI*x/359)*(.12+.4*n))b.fillRect(x,y,1,1)
 }
}
// Screen readers hear changes once they have settled, not every step on the way.
let settling=0;
function announce(text){
 if(text===ready)return;
 ready=text;clearTimeout(settling);
 settling=setTimeout(()=>{$('#status').textContent=text.replaceAll(' · ',', ').toLowerCase()},500);
}

// ---- Around the scene ----
const sun=$('#theme').innerHTML,pauseIcon=$('#motion').innerHTML;
function themeIcon(){
 const light=document.documentElement.classList.contains('light');
 $('#theme').innerHTML=light?'<svg viewBox="0 0 24 24"><path d="M21 13A9 9 0 0111 3a9 9 0 1010 10Z"/></svg>':sun;
 $('#theme').setAttribute('aria-label',light?'Dark theme':'Light theme');
}
$('#theme').onclick=()=>{
 const light=document.documentElement.classList.toggle('light');
 // The rest of the site reads the same choice.
 try{localStorage.setItem('theme',light?'light':'dark')}catch{}
 themeIcon();inks();dirty();drawBand.at=undefined;paint();
};
function motionIcon(){
 $('#motion').innerHTML=paused?'<svg viewBox="0 0 24 24"><path d="M7 4v16l12-8Z" fill="currentColor"/></svg>':pauseIcon;
 $('#motion').setAttribute('aria-label',paused?'Resume animation':'Pause animation');
}
$('#motion').onclick=()=>{paused=!paused;motionIcon()};
calm.onchange=()=>{paused=calm.matches;motionIcon()};
function soundIcon(){
 $('#sound').setAttribute('aria-pressed',sound);$('#sound').setAttribute('aria-label',sound?'Turn sound off':'Turn sound on');
 $('#waves').setAttribute('d',sound?'M16 9q3 3 0 6m3-9q6 6 0 12':'m16 9 6 6m0-6-6 6');
 $('#sound span').textContent=sound?'Sound on':'Sound off';
}
$('#sound').onclick=switchSound;
$('#reset').onclick=()=>{
 d=freshDeck();queue=[];glide=drag=hand=taken=riffle=null;place='crate';letter='A';pick=0;flick=0;lit=true;
 played={};sped={};nudged=asked=false;dusts={};notice='';noticeFor=0;keys.clear();dirty();paint();ping();
};
$('#hints').onclick=()=>{hints=!hints;$('#hints').setAttribute('aria-pressed',hints);$('#hints span').textContent=hints?'Hints on':'Hints off'};
// The log below the scene comes from the same list as the crate.
const chev=()=>{const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.innerHTML='<use href="#chev"/>';return svg};
for(const r of [...records].reverse()){
 const item=document.createElement('details'),head=document.createElement('summary'),by=document.createElement('span'),text=document.createElement('p');
 by.textContent=r.artist+'\u00a0·\u00a0'+r.rpm;head.append([r.title,r.edition].filter(Boolean).join(': ')+' ',by,chev());
 text.textContent=[r.why,r.note,['A','B'].some(side=>musicOn(r.id,side).length)?r.music&&'The music here is '+r.music+', written for this page. It borrows the mood and leaves the songs alone.':'Its music is still to come, so for now it only crackles.'].filter(Boolean).join(' ');
 item.append(head,text);$('#log h2').after(item);
}

let last=performance.now(),drawn=0;
function tick(now){
 requestAnimationFrame(tick);
 if(document.hidden)return;
 const dt=Math.min(.25,(now-last)/1000);last=now;
 if(!paused)clock+=dt*1000;
 update(dt);tellNeedle(d,sideKey());
 // Smooth while something moves, easier on the battery when nothing does
 const lively=drag||busy()||glide||keys.size||(!paused&&(d.platter>.02||Math.abs(d.record)>.02));
 if(now-drawn<(lively?(drag?14:30):paused?180:60))return;
 drawn=now;paint();
}
document.addEventListener('visibilitychange',()=>{last=performance.now();settleSound()});
roomy.onchange=()=>paint();
inks();themeIcon();motionIcon();paint();
requestAnimationFrame(tick);

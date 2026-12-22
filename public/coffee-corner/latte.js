// Free pouring. milk.js moves the surface; this file handles the hand, the
// guides and the picture. A guide only suggests where to pour. It never
// touches the milk, so every cup is still poured by the player.
const CX=77,CY=98,capacity=150;
// Guide steps, in pixels from the centre of the cup. Pools and rocking finish by
// volume, lines and cuts by distance. High steps hold still to sink or sweep to cut.
const pool=(x,y,r,cue='Hold to fill the ring')=>({ml:Math.round(r*r*Math.PI/40),spot:[x,y,r],cue});
const cut=(path,cue='Swipe down to cut',time=.9)=>({high:true,path,time,cue});
// Rock in place to fan out the wings, then climb from a to b and narrow.
function rock(a,b,wide,narrow,base,time,beat,cue='Rock side to side',tilt=0){
 const at=(t,side)=>{
  const up=Math.max(0,(t-base)/(1-base)),w=side*(wide+(narrow-wide)*up);
  return [a[0]+(b[0]-a[0])*up+w*Math.cos(tilt),a[1]+(b[1]-a[1])*up+w*Math.sin(tilt)];
 };
 const path=Array.from({length:time*100+1|0},(_,i)=>at(i/time/100,Math.sin(i/100*beat*2*Math.PI)));
 return {ml:Math.round(time*14),path,at,base,time,cue};
}
// A smooth line through a few points.
function curve(points){
 const p=i=>points[limit(i,0,points.length-1)],list=[];
 for(let n=0;n<=(points.length-1)*10;n++){
  const i=Math.min(points.length-2,n/10|0),f=n/10-i;
  list.push([0,1].map(k=>{
   const [a,b,c,d]=[p(i-1)[k],p(i)[k],p(i+1)[k],p(i+2)[k]];
   return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));
  }));
 }
 return list;
}
// From rim to rim, so the slit runs clean through and the tip draws out fine.
const middle=[[0,-55],[0,55]];
const designs=[
 {name:'Heart',info:'One pool, then cut',steps:[pool(0,0,25),cut(middle)]},
 {name:'Hollow heart',info:'Pool, open the middle, cut',steps:[
  pool(0,0,24),{high:true,ml:7,spot:[0,-1,11],cue:'Hold to open the middle'},cut(middle)]},
 {name:'Tulip',info:'Three pools, then cut',steps:[
  pool(0,10,18),pool(0,-6,16,'Again a little higher'),pool(0,-22,13,'One more on top'),cut(middle)]},
 {name:'Rosetta',info:'Quick rocking, climb, cut',steps:[
  rock([0,6],[0,-28],15,5,.4,5.6,2.4),cut(middle)]},
 {name:'Winged tulip',info:'Rocked wings, two pools, cut',steps:[
  rock([0,10],[0,-4],16,9,.6,3.6,2.4),pool(0,-12,13,'Hold for the tulip'),pool(0,-23,12,'One more on top'),cut(middle)]},
 {name:'Slosetta',info:'Slow, wide rocking and a heart',steps:[
  rock([0,14],[0,-8],19,11,.4,4.6,1.4,'Rock slowly and wide'),pool(0,-19,14,'Hold for the heart'),cut(middle)]},
 {name:'Swan',info:'Wings, feathers, neck, head',steps:[
  rock([-2,10],[-2,4],16,12,.6,2.6,2.5),
  pool(-2,4,13,'Hold to press in a pool'),
  rock([5,-8],[9,-30],9,6,.1,2.3,2.1,'Rock up to the right',-.45),
  cut([[5,-55],[-8,-4]],'Swipe down the left edge',.7),
  // Rests at both ends: a pool for the chest and a smaller one for the head.
  {line:true,path:curve([[-10,-4],[-11,-14],[-12,-24],[-15,-32],[-20,-33]]),time:1.85,rest:[.35,.85],cue:'Hold then draw the neck'},
  // The head is small, so this line follows wherever it ended up.
  {...cut([[-13,-53],[-26,-10]],'Flick down for the beak',.5),follow:true}]},
 {name:'Free pour',info:'No guide',steps:[]}
];
for(const {steps} of designs)for(const step of steps)if(step.path){
 step.length=step.path.reduce((sum,[x,y],i,all)=>i?sum+Math.hypot(x-all[i-1][0],y-all[i-1][1]):0,0);
}
let design=0;
// While you pick, the cups are set out on the counter. Each one is a real pour
// of its guide, in the order of the list above.
let picking=false,pointed=-1,shelf=null;
const cups=new Image();cups.src='designs.png';
function startArt(fromSteam,practice=false){
 picking=false;
 const quality=(practice||greatMilk())?1:inTexture()?.75:.48,milk=createMilk();
 milk.silk=quality;
 s.pour={fromSteam,practice,quality,milk,history:[],volume:0,strokes:0,
  x:CX,y:CY,aim:false,held:null,keys:new Set(),shift:false,alt:false,
  high:false,lift:0,tail:false,pouring:false,jet:{x:0,y:0},path:[],time:0,ml:0,pace:0,swing:0,vx:0,vy:0,glide:0,dwell:0,slice:0,from:[0,0],out:false,skin:false,rest:9,
  step:0,offset:[0,0],laid:0,sunk:0,cut:0,ran:0,pause:0,bubbles:bubbles(quality)};
 aimHeight(s.pour);
}
const guideStep=a=>designs[design].steps[a.step];
const jugHigh=a=>a.high||a.shift||a.alt;
function aimHeight(a){const step=guideStep(a);if(step)a.high=!!step.high;aimAt(a,a.x,a.y)}
function setHigh(high){
 const a=s.pour;
 if(!a||a.high===high)return;
 a.high=high;aimAt(a,a.x,a.y);if(a.held)trail(a);ping(high?520:330,.09);
}
function backFromArt(){
 const fromSteam=s.pour.fromSteam;
 s.pour=null;
 if(fromSteam){s.steam=true;s.jug=true}
}
function serveArt(){
 const a=s.pour;
 if(!a.volume||a.pouring)return;
 // Preserve the actual pour, including negative space, on the tray.
 s.art=a.milk.foam;s.pour=null;s.latte=true;s.cup=true;s.drank=false;s.water=0;s.milk=0;
 s.jug=false;s.steam=false;
 ping(830,.21);
}
function undoPour(){
 const a=s.pour;
 if(!a||a.pouring||!a.history.length)return;
 const old=a.history.pop();
 stillMilk(a.milk);
 a.milk.foam=old.foam;a.milk.tone=old.tone;
 for(const key of ['volume','step','offset','laid','high','bubbles'])a[key]=old[key];
 a.strokes--;a.aim=false;a.rest=9;
 ping(380,.1);
}
function chooseDesign(i){
 const a=s.pour;
 design=i;
 if(!a)return;
 // A guide needs an empty cup. Free pour carries on with this one.
 if(designs[i].steps.length&&a.volume)startArt(a.fromSteam,a.practice);
 else{a.step=0;a.laid=0;aimHeight(a)}
}
// A low spout stays over the coffee. A high jug may swing out past the rim, so a
// cut can start and finish outside the cup.
function aimAt(a,x,y){
 const dx=x-CX,dy=y-CY,k=Math.min(1,(jugHigh(a)?76:44)/(Math.hypot(dx,dy)||1));
 a.x=CX+dx*k;a.y=CY+dy*k;
}
function artPress(id,x,y){
 const a=s.pour;
 if(!a||picking||a.held||a.volume>=capacity)return;
 // Let the end of a quick flick land before the next pour begins.
 for(let i=0;a.pouring&&i<40;i++)pourStep(a,.03);
 if(a.history.length===24)a.history.shift();
 a.history.push({foam:a.milk.foam.slice(),tone:a.milk.tone.slice(),bubbles:a.bubbles.map(b=>({...b})),
  volume:a.volume,step:a.step,offset:a.offset,laid:a.laid,high:a.high});
 aimAt(a,x,y);
 a.jet.x=a.x-CX;a.jet.y=a.y-CY;
 // A new pool keeps a seam of crema around it. A line joins what is there.
 a.skin=!guideStep(a)?.line&&foamNear(a.milk,a.jet.x,a.jet.y);
 a.held={id};a.pouring=true;a.path=[];a.time=0;a.ml=0;a.pace=0;a.swing=0;a.vx=0;a.vy=0;a.glide=0;a.dwell=0;a.slice=0;a.from=[a.jet.x,a.jet.y];a.milk.load=0;a.sunk=0;a.cut=0;a.ran=0;a.pause=0;
 // An idle jug is already where it should be, so a new pour never drifts.
 a.lift=+jugHigh(a);
 a.strokes++;
 ping(270,.1,'sine',.016,410);
}
function artMove(id,x,y){
 const a=s.pour;
 if(!a||a.held?.id!==id)return;
 aimAt(a,x,y);trail(a);
}
function trail(a){
 const x=a.x-CX,y=a.y-CY,[u,v]=a.path.at(-1)||[a.jet.x,a.jet.y];
 if(Math.hypot(x-u,y-v)>.25)a.path.push([x,y]);
}
function artRelease(id){
 const a=s.pour;
 // Any milk still on its way falls from the height it was poured at.
 if(a?.held?.id===id){a.tail=jugHigh(a);a.held=null;a.alt=false}
}
// The jug follows the drawn line at the pace of a real hand. A quick flick
// still plays out as a full stroke, and nothing is skipped between frames.
function pourStep(a,dt){
 // A cut is thin and quick, so it is worked out in finer steps.
 const parts=a.slice>0||a.lift>.5?Math.min(3,Math.ceil(dt*75)):1;
 for(let i=0;i<parts&&a.pouring;i++)pourPart(a,dt/parts);
}
function pourPart(a,dt){
 a.lift=limit(a.lift+((a.held?jugHigh(a):a.tail)?1:-1)*dt/.13,0,1);
 const lift=smooth(0,1,a.lift),{jet,path}=a,x0=jet.x,y0=jet.y;
 let left=0,x=x0,y=y0;
 for(const [u,v] of path){left+=Math.hypot(u-x,v-y);x=u;y=v}
 // Ease along the line, so pauses between pointer samples never stall the stream.
 let reach=Math.min(dt*(600-370*lift),left*(1-Math.exp(-dt/(.02+.035*Math.max(lift,a.glide))))+dt*15);
 while(path.length&&reach>0){
  const [u,v]=path[0],d=Math.hypot(u-jet.x,v-jet.y);
  if(d<=reach){jet.x=u;jet.y=v;path.shift()}
  else{jet.x+=(u-jet.x)*reach/d;jet.y+=(v-jet.y)*reach/d}
  reach-=d;
 }
 const speed=Math.hypot(jet.x-x0,jet.y-y0)/dt;
 a.pace+=(speed-a.pace)*(1-Math.exp(-dt/.06));
 // Rocking keeps coming back, so its average speed is high but its average
 // direction cancels out. A glide keeps both.
 const ease=1-Math.exp(-dt/.25);
 a.swing+=(speed-a.swing)*ease;
 a.vx+=((jet.x-x0)/dt-a.vx)*ease;a.vy+=((jet.y-y0)/dt-a.vy)*ease;
 const drift=Math.hypot(a.vx,a.vy);
 a.glide=smooth(.6,.92,drift/(a.swing+1))*smooth(10,28,drift);
 // A high stream that stays put sinks and opens a hole. Once it sets off it is
 // a cut, however slow, and stays one, so pausing at the end keeps a clean tip.
 // The anchor creeps after it, because no hand is ever perfectly still.
 const over=overCup(x0,y0,jet.x,jet.y);
 if(lift<.5){a.slice=0;a.from=[jet.x,jet.y]}
 else if(!over)a.slice=1;
 else if(a.slice<1){
  a.slice=Math.max(a.slice,smooth(3,7,Math.hypot(jet.x-a.from[0],jet.y-a.from[1])));
  a.from=a.from.map((q,i)=>q+((i?jet.y:jet.x)-q)*(1-Math.exp(-dt/.45)));
 }
 a.dwell=limit(a.dwell+(lift>.5&&a.slice<.2?dt:-5*dt),0,.65);
 const dwell=smooth(.3,.6,a.dwell);
 a.time+=dt;
 // The stream builds up as the jug tips. Drawing a line takes a gentler tip,
 // eased by the pace, and pays milk out by distance so the line stays even.
 // High streams are thin.
 const tip=1-a.glide*(1-limit(drift*.0055,.14,.42)*limit(speed/(drift+1),.1,2.5));
 const rate=15*Math.min(1,.35+a.time/.3)*tip*(1-lift)+5*lift;
 const ml=over?Math.min(capacity-a.volume,dt*rate):0,skin=a.skin&&lift<.5&&a.ml<2.2&&a.ran<2.5&&a.pace<24?1:0;
 // Milk never leaves a jug perfectly evenly, which is what ripples a pool.
 const pulse=1-.5*(1-a.glide)*Math.max(0,Math.sin(a.time*13-1))**6;
 // Past the rim the jug tips back and nothing pours.
 a.out=!over;
 if(a.out)endCut(a.milk,true);
 stirMilk(a.milk,dt,over&&{...over,lift,skin,dwell,slice:a.slice,
  swing:limit((a.swing-50)/90,0,1)*(1-a.glide),white:(.67+.33*a.quality)*pulse,
  area:ml*((40*(.65+.35*a.quality)*(skin?1.8:1))*(1-lift)+52*lift)});
 driftBubbles(a,dt);
 a.ml+=ml;a.rest=0;
 a.pause=a.pace<25?a.pause+dt:0;
 if(lift<.5){a.laid+=ml;a.ran+=speed*dt}
 else if(over){a.sunk+=ml*dwell;a.cut+=speed*dt}
 a.volume=Math.min(capacity,a.volume+ml);
 if(a.volume>=capacity-.001){a.volume=capacity;if(a.held)artRelease(a.held.id);a.path=[];ping(610,.15)}
 // Even a tap pours for a moment.
 if(!a.held&&!a.path.length&&a.time>=.12){
  a.pouring=false;a.aim=false;endCut(a.milk);advance(a);
  // A stroke that missed the cup changed nothing, so there is nothing to undo.
  if(!a.ml){a.history.pop();a.strokes--}
 }
}
const stepProgress=(a,step)=>step.line?jugHigh(a)?0:a.ran/(step.length*.9)
 :!step.high?a.laid/step.ml:step.path?a.cut/(step.length*.55):a.sunk/step.ml;
function advance(a){
 for(let step;(step=guideStep(a))&&stepProgress(a,step)>=.6;){
  // Use up what this step needed, so the next one starts from nothing.
  if(step.line){
   const [x,y]=step.path.at(-1);
   a.offset=[limit(a.jet.x-x,-9,9),limit(a.jet.y-y,-9,9)];
  }
  if(!step.high)a.laid=a.ran=0;else if(step.path)a.cut=0;else a.sunk=0;
  a.step++;aimHeight(a);
  if(!guideStep(a))ping(630,.29,'sine',.04,1120);
 }
}
function artStep(dt){
 const a=s.pour;
 if(a.keys.size){
  const dx=+a.keys.has('ArrowRight')-a.keys.has('ArrowLeft');
  const dy=+a.keys.has('ArrowDown')-a.keys.has('ArrowUp');
  aimAt(a,a.x+dt*60*dx,a.y+dt*60*dy);a.aim=true;
  if(a.held)trail(a);
 }
 if(a.pouring)return pourStep(a,dt);
 a.lift=limit(a.lift+(jugHigh(a)?1:-1)*dt/.13,0,1);
 // The surface keeps gliding for a moment after the stream stops.
 if(a.rest<1.6){
  stirMilk(a.milk,dt,null);driftBubbles(a,dt);
  a.rest+=dt;if(a.rest>=1.6)stillMilk(a.milk);
 }
}
// Pinprick bubbles float with the crema. Rough milk brings in more of them.
function bubbles(quality){
 const list=[];
 for(let i=0;i<54;i++){
  const angle=i*2.39,r=39+(i*13%8);
  list.push({x:r*Math.cos(angle),y:r*Math.sin(angle),big:i%7===0,pale:i%2===1});
 }
 for(let i=0;i<(1-quality)*60;i++)list.push({milk:true,big:i%5===0});
 return list;
}
function driftBubbles(a,dt){
 const {u,v}=a.milk;
 for(const b of a.bubbles){
  if(b.x===undefined){
   // Waiting in the jug until the pour has carried it out.
   if(a.pouring&&a.lift<.5&&Math.random()<dt*.5){b.x=a.jet.x+Math.random()*5-2.5;b.y=a.jet.y+Math.random()*5-2.5}
   continue;
  }
  b.x+=dt*lookup(u,b.x+HALF,b.y+HALF-.5);b.y+=dt*lookup(v,b.x+HALF-.5,b.y+HALF);
  const r=Math.hypot(b.x,b.y);
  if(r>46.5){b.x*=46.5/r;b.y*=46.5/r}
 }
}
function artCue(a){
 if(picking){
  if(a.volume)return designs[pointed]?.steps.length===0?'Carry on with this cup':'Pick one for a fresh cup';
  return designs[pointed]?.info||'Pick a design to pour';
 }
 if(a.volume>=capacity)return 'Cup full';
 if(!hints)return '';
 const step=guideStep(a);
 if(step){
  if(!!step.high!==jugHigh(a)&&!a.pouring)return step.high?'Tap high to lift the jug':'Tap low to lower the jug';
  if(!a.held)return step.cue;
  const done=stepProgress(a,step);
  if(step.line)return done<.85?step.cue:a.pause<.65?'Pause for the head':'Now let go';
  if(done>=1)return 'Now let go';
  if(step.spot)return 'Keep holding';
  if(step.base)return done<step.base?'Keep rocking':'Keep rocking and climb';
  return step.cue;
 }
 if(a.held)return jugHigh(a)?'High sinks and cuts':'Low lays white foam';
 if(designs[design].steps.length)return 'Ready to serve';
 return a.volume?'Pour again or serve':'Hold and drag to pour';
}
function artUI(){
 const a=s.pour,active=!!a,pad=$('#artPad');
 if(pad.hidden===active){
  pad.hidden=!active;$('#artSettings').hidden=!active;
  $('#objects').hidden=active;
  $('#counter').setAttribute('aria-hidden',String(active));
  station.classList.toggle('art',active);
  $('#exitSteam').hidden=true;$('#hints').hidden=active;
  if(active){
   tip.hidden=true;
   if(document.activeElement?.matches(':focus-visible'))pad.focus({preventScroll:true});
   $('#practice').removeAttribute('aria-pressed');
  }else{
   txt('#artStatus','');$('#practice').disabled=false;$('#refill').disabled=false;
   $('#practice').focus({preventScroll:true});
  }
 }
 const choose=active&&picking,list=$('#artPicker');
 if(list.hidden===choose){
  list.hidden=$('#unpick').hidden=!choose;
  pad.inert=$('#low').hidden=$('#high').hidden=choose;
  $('#design').setAttribute('aria-expanded',choose);
 }
 if(!active)return;
 $('#guide').hidden=choose;
 $('#refill').hidden=choose||!a.history.length;
 $('#refill').disabled=a.pouring;
 txt('#refill','Undo');
 txt('#practice span',choose?'Back to cup':a.volume?'Serve latte':'Back');
 $('#practice').disabled=a.pouring&&!choose;
 station.classList.toggle('complete',!!a.volume&&!choose);
 txt('#artStatus',artCue(a));
 const name='Design: '+designs[design].name;
 if($('#design').getAttribute('aria-label')!==name)$('#design').setAttribute('aria-label',name);
 for(const [el,on] of [[$('#low'),!jugHigh(a)],[$('#high'),jugHigh(a)],...[...list.children].map((b,i)=>[b,i===design])]){
  if(el.getAttribute('aria-pressed')!==String(on))el.setAttribute('aria-pressed',on);
 }
}
function bindArt(){
 const pad=$('#artPad');
 const point=e=>{
  const r=$('#frame').getBoundingClientRect();
  return [(e.clientX-r.left)*160/r.width,(e.clientY-r.top)*184/r.height];
 };
 for(const id of ['low','high']){
  const el=$('#'+id),set=()=>{setHigh(id==='high');paint()};
  // Pointer down, so a second finger can lift the jug in the middle of a pour.
  el.onpointerdown=e=>{if(e.button===0){e.preventDefault();set()}};
  el.onclick=e=>{if(e.detail===0)set()};
 }
 $('#design').onclick=()=>{picking?closePicker():openPicker();paint()};
 $('#unpick').onclick=()=>{closePicker();paint()};
 const list=$('#artPicker');
 designs.forEach((d,i)=>{
  const b=document.createElement('button');
  b.setAttribute('aria-label',d.name);
  b.onclick=()=>{closePicker();chooseDesign(i);focusPad();paint()};
  b.onpointerenter=e=>{if(e.pointerType==='mouse')pointed=i};
  b.onfocus=()=>{if(b.matches(':focus-visible'))pointed=i};
  b.onpointerleave=b.onblur=()=>{if(pointed===i)pointed=-1};
  list.append(b);
 });
 list.onkeydown=e=>{
  const move={ArrowLeft:-1,ArrowRight:1,ArrowUp:-2,ArrowDown:2}[e.key];
  if(e.key==='Escape'){closePicker();paint()}
  else if(move)list.children[[...list.children].indexOf(document.activeElement)+move]?.focus();
  else return;
  e.preventDefault();
 };
 pad.oncontextmenu=e=>e.preventDefault();
 pad.onpointerdown=e=>{
  if((e.button!==0&&e.button!==2)||!s.pour||s.pour.held)return;
  const [x,y]=point(e);
  const high=s.pour.high||e.shiftKey||e.button===2;
  if(!high&&Math.hypot(x-CX,y-CY)>53)return;
  pad.setPointerCapture(e.pointerId);
  pad.focus({preventScroll:true});
  s.pour.alt=e.button===2;s.pour.shift=e.shiftKey;
  artPress(e.pointerId,x,y);paint();
 };
 pad.onpointermove=e=>{
  const a=s.pour;if(!a)return;
  if(a.held){
   if(a.held.id!==e.pointerId)return;
   if(e.pointerType==='mouse')a.alt=!!(e.buttons&2);
   // Use every sample the device took, so fast wiggles keep their shape.
   const all=e.getCoalescedEvents?.()||[];
   for(const move of all.length?all:[e])artMove(e.pointerId,...point(move));
  }else if(e.pointerType==='mouse'){
   const [x,y]=point(e);
   a.aim=Math.hypot(x-CX,y-CY)<(jugHigh(a)?76:50);
   if(a.aim)aimAt(a,x,y);
  }
 };
 pad.onpointerleave=()=>{if(s.pour)s.pour.aim=false};
 pad.onpointerup=e=>{
  artMove(e.pointerId,...point(e));artRelease(e.pointerId);
  paint();
 };
 pad.onlostpointercapture=pad.onpointercancel=e=>artRelease(e.pointerId);
 pad.onkeydown=e=>{
  const a=s.pour;if(!a)return;
  if(e.key.startsWith('Arrow'))a.keys.add(e.key);
  else if(e.key==='Shift')a.shift=true;
  else if(e.key===' '||e.key==='Enter'){if(!e.repeat){a.alt=false;artPress('key',a.x,a.y)}}
  else if(e.key==='Escape')backFromArt();
  else if(e.key.toLowerCase()==='z')undoPour();
  else if(e.key.toLowerCase()==='h'){if(!e.repeat)setHigh(!a.high)}
  else return;
  e.preventDefault();paint();
 };
 pad.onkeyup=e=>{
  if(!s.pour)return;
  s.pour.keys.delete(e.key);
  if(e.key==='Shift')s.pour.shift=false;
  if(e.key===' '||e.key==='Enter')artRelease('key');
 };
 pad.onclick=e=>{if(e.detail===0&&s.pour){artPress('key',s.pour.x,s.pour.y);artRelease('key');paint()}};
 const stop=()=>{
  const a=s.pour;if(!a)return;
  if(a.held)artRelease(a.held.id);
  a.shift=false;a.alt=false;a.keys.clear();
 };
 window.addEventListener('blur',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 pad.onblur=()=>{if(s.pour?.held?.id==='key')stop();else if(s.pour){s.pour.keys.clear();s.pour.shift=false}};
}
const focusPad=()=>$('#artPad').focus({preventScroll:true});
function openPicker(){
 const a=s.pour;
 if(a.held)artRelease(a.held.id);
 a.keys.clear();a.aim=false;picking=true;pointed=-1;
 artUI();
 $('#artPicker').children[design].focus({preventScroll:true});
}
function closePicker(){
 picking=false;
 artUI();
 $('#design').focus({preventScroll:true});
}
function artGuide(){
 const a=s.pour;
 menu('Free pour','Hold in the cup to pour, drag to move and let go to stop. Low lays white foam: rock it for leaves, or glide for a thin line. High sinks: swipe to cut through a shape, or hold still to open a brown hole. A cut can start and end outside the cup. With a mouse, the right button or Shift pours high. With a keyboard, use the arrows and Space, H for height and Z to undo.',[
  ['Resume','Keep pouring',focusPad],
  ['Design',designs[design].name,openPicker],
  ['Fresh cup','Start again',()=>{startArt(a.fromSteam,a.practice);focusPad()}],
  ['Hints',hints?'Turn off':'Turn on',()=>$('#hints').click()],
  ['Back',a.fromSteam?'Return to steaming':'Return to counter',backFromArt]
 ]);
}
// Overhead view in the same 160 x 184 crop used for the Silvia close-up.
const cocoa='#432a20',milkWhite='#fff1cd';
function artCup(x,y){
 // Dither the saucer and the cup wall in concentric rings.
 oval(x+3,y+5,69,68,paper,black,(i,j)=>.45+.004*(i+j));
 oval(x,y,68,68,black,tea,(i,j)=>{
  const r=Math.sqrt(i*i+j*j);
  if(r>67)return .1;
  if(r>65)return .86;
  if(r>63)return .38;
  if(r>61)return .77;
  return .46-(i+j)*.004-.31*(r<58);
 });
 for(let i=0;i<300;i++){
  const a=i*Math.PI/150;
  dot(x+62*Math.cos(a),y+62*Math.sin(a),blue);
 }
 // Handle and the warm ivory ceramic lip.
 round(x-72,y-12,29,28,black,7);round(x-72,y-13,29,25,tea,7);
 round(x-68,y-9,23,17,tan,5);round(x-66,y-6,21,13,black,4);
 field(x-69,y+8,16,3,tea,tan,.5);
 rect(x-66,y-12,16,1,milkWhite);
 disc(x+1,y+2,56,black);
 disc(x,y,55,tan);disc(x,y-1,54,tea);disc(x-1,y-1,53,milkWhite);
 disc(x,y,51,tea);disc(x,y,50,tan);disc(x,y,49,cocoa);
}
function artJug(x,y,flow,level){
 // Spout faces the impact point. The pitcher tips closer while building the pool.
 const u=x+36,v=y-21;
 oval(u+3,v+4,29,29,null,black,()=>.52);
 disc(u,v,29,black);
 oval(u,v,28,28,black,tea,(i,j)=>.52+.42*Math.cos(i*.3+j*.13));
 disc(u,v,25,tan);disc(u,v,24,black);
 // Folded stainless lip and its dark inner channel.
 for(let i=0;i<25;i++){
  const top=y-Math.round(i*1.35),bottom=y-Math.floor(i*.32);
  const h=bottom-top+1;
  rect(x+i,top,1,h,black);
  if(h>2)rect(x+i,top+1,1,h-2,tea);
  if(h>6)field(x+i,top+3,1,h-6,grey,tan,.38);
 }
 oval(u-1,v+1,22,22,grey,tan,(i,j)=>.48+.36*Math.cos(i*.4+j*.15));
 const radius=flow?21:18;
 oval(u-2,v+3,radius,radius,tea,milkWhite,(i,j)=>.85-.33*(i+j>11)-.32*level);
 if(flow){
  for(let i=0;i<=23;i++){
   const h=1+Math.floor(i*.43),xx=x+i,yy=y-Math.round(i*.71);
   rect(xx,yy,1,h,milkWhite);
  }
 }
 line(u-13,v-22,u-5,v-25,milkWhite);
 for(let i=0;i<8;i++)dot(u-12+i*3,v+14+(i*3)%5,tan);
}
// From dark coffee through crema and tan to white foam. Dithering between close
// neighbours lets the milk melt into the coffee instead of sitting on top.
const blend=['#2f1d16','#4a2c1f','#6d4229','#94592f','#b87440','#cd9560','#dfba8a','#efdcb6',milkWhite]
 .map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
// How much a given share of foam lightens the coffee.
const veil=Float32Array.from({length:257},(_,i)=>(i/256)**.85);
function drawSurface(a){
 const {foam,tone,wave}=a.milk,fill=a.volume/capacity*.8;
 // One texel of milk is half a pixel of cup. putImageData ignores the canvas
 // transform, so the crop and the scale are added here.
 const left=(74+CX-48)*RES,top=(CY-48)*RES,side=96*RES+1;
 const image=a.pixels||(a.pixels=c.getImageData(left,top,side,side)),out=image.data;
 for(let j=-96;j<=96;j++){
  const end=Math.floor(Math.sqrt(96*96-j*j));
  for(let i=-end;i<=end;i++){
   const k=(MID+j)*N+MID+i,r2=i*i+j*j;
   const w=((j>>1)+HALF)*ROW+(i>>1)+HALF;
   // Passing ripples catch the light, and foam casts a hint of shade.
   const shine=limit((wave[w+1]-wave[w-1]+wave[w+ROW]-wave[w-ROW])*.8,-.6,.6);
   const shade=r2<8100?.35*(foam[k-2*N-2]-foam[k+2*N+2]):0;
   const base=1.17+1.5*tone[k]+fill-(r2>7744?(Math.sqrt(r2)-88)*.17:0);
   const v=limit(base+(8-base)*veil[limit(foam[k]*256,0,256)|0]+shine-Math.max(0,shade),0,7.999);
   const n=v|0,col=blend[threshold(i,j)<v-n?n+1:n],p=((j+96)*side+i+96)*4;
   out[p]=col[0];out[p+1]=col[1];out[p+2]=col[2];
  }
 }
 c.putImageData(image,left,top);
 for(const b of a.bubbles){
  if(b.x===undefined)continue;
  const i=Math.round(b.x*2),j=Math.round(b.y*2),milky=foam[(MID+j)*N+MID+i]>.5,size=b.big?1:.5;
  // Crema bubbles vanish under the milk, milk bubbles show on top of it.
  if(milky!==!!b.milk)continue;
  rect(CX+i/2,CY+j/2,size,size,b.milk?tan:b.pale?brass:cocoa);
  if(b.big)rect(CX+i/2,CY+j/2,.5,.5,b.milk?milkWhite:brass);
 }
}
function trayFoam(x,y){
 // Project the design onto the elliptical coffee surface on the drip tray.
 for(let j=-2;j<=2;j++)for(let i=-12;i<=12;i++){
  if(i*i/144+j*j/6.25>1)continue;
  const offset=(MID+j*36)*N+MID+i*8;
  let sum=0;
  for(let v=-15;v<=15;v+=3)sum+=s.art[offset+v*N];
  if(sum>1.7)dot(x+i,y+j,sum>6?milkWhite:tea);
 }
}
function panel(x,w,color){round(x,1,w,23,color,2)}
function artPanel(a){
 // Design picker, with one pip per step.
 const {name,steps}=designs[design],high=jugHigh(a),step=hints&&guideStep(a);
 panel(3,84,black);
 letters('DESIGN',6,4,tan);
 steps.forEach((_,i)=>{
  const x=84-steps.length*5+i*5;
  rect(x,5,3,4,i<a.step?green:i===a.step?milkWhite:grey);
 });
 letters(name.toUpperCase(),6,14,milkWhite);
 for(let i=0;i<3;i++)rect(77+i,picking?18-i:16+i,5-2*i,1,orange);
 if($('#design').matches(':focus-visible'))rect(5,23,80,1,milkWhite);
 if(picking){
  panel(90,67,black);
  letters('CLOSE',123-Math.round(textWidth('CLOSE')/2),9,milkWhite);
  if($('#unpick').matches(':focus-visible'))rect(92,23,63,1,milkWhite);
  return;
 }
 // Jug height. The two halves say what each height does.
 for(const [x,label,does,on,color,id] of [[90,'LOW','POUR',!high,orange,'#low'],[124,'HIGH','CUT',high,blue,'#high']]){
  const wanted=step&&!a.pouring&&!!step.high===(id==='#high')&&!on;
  panel(x,33,on?color:black);
  if(wanted&&Math.sin(clock*.006)>-.3)for(let i=0;i<33;i+=2)for(const y of [1,23]){dot(x+i,y,color)}
  letters(label,x+Math.round(17-textWidth(label)/2),4,on?black:color);
  letters(does,x+Math.round(17-textWidth(does)/2),14,on?black:tan);
  if($(id).matches(':focus-visible'))rect(x+2,24,29,1,milkWhite);
 }
}
// Marks with a dark outline stay readable on both foam and crema.
function guideDots(list,color,size=2){
 const at=list.map(([x,y])=>[Math.round(CX+x-size/2),Math.round(CY+y-size/2)]);
 for(const [x,y] of at){rect(x-1,y,size+2,size,black);rect(x,y-1,size,size+2,black)}
 for(const [x,y] of at)rect(x,y,size,size,color);
}
function drawGuide(a){
 const step=hints&&guideStep(a);
 if(!step||a.volume>=capacity)return;
 const color=step.high?blue:milkWhite,ready=!!step.high===jugHigh(a);
 if(step.spot){
  const [x,y,r]=step.spot,n=Math.round(r*.76),done=Math.min(1,stepProgress(a,step)),todo=[],filled=[];
  for(let i=0;i<n;i++){
   const angle=i/n*2*Math.PI-Math.PI/2,ring=[x+r*Math.cos(angle),y+r*Math.sin(angle)];
   // The ring turns green as it fills, like a dial.
   (a.held&&i/n<done?filled:todo).push(ring);
  }
  guideDots(todo,color);guideDots(filled,green);
  if(!a.pouring&&ready)guideDots([[x,y]],orange,3+2*(Math.sin(clock*.005)>0));
  return;
 }
 const at=t=>{
  const f=limit(t,0,1)*(step.path.length-1),i=Math.min(step.path.length-2,f|0);
  return [0,1].map(k=>step.path[i][k]+(step.path[i+1][k]-step.path[i][k])*(f-i)+(step.follow?a.offset[k]:0));
 };
 const line=[];
 if(step.base){
  // Rock along the arrow, then follow the sides as they close in.
  if(!a.pouring){
   for(let i=-4;i<=4;i++)line.push(step.at(0,i/4));
   for(const side of [-1,1]){
    const [x,y]=step.at(0,side*.88);line.push([x,y-2],[x,y+2]);
    for(let i=1;i<=6;i++)line.push(step.at(step.base+(1-step.base)*i/6,side));
   }
  }
 }else{
  const n=Math.max(3,Math.round(step.length/6)),[x,y]=at(1),[u,v]=at(.94),way=Math.atan2(y-v,x-u);
  for(let i=0;i<=n;i++)line.push(at(i/n));
  for(const side of [-1,1])for(const d of [3,6])line.push([x-d*Math.cos(way+side*.8),y-d*Math.sin(way+side*.8)]);
 }
 guideDots(line,color);
 // The pace dot shows the movement, and keeps time once the pour starts.
 const t=a.pouring?a.time/step.time:paused?0:clock/1000/step.time%1.3;
 const [lead,trail]=step.rest||[0,0];
 if(t<=1)guideDots([at((t*step.time-lead)/(step.time-lead-trail))],orange,3);
}
function drawStream(a,x,y,u,v,lift){
 // The stream leaves the lip wide and narrows as it falls.
 const len=Math.max(Math.abs(u-x),Math.abs(v-y),1),top=lift>.5?2:4,end=lift>.5?1:3;
 for(let i=0;i<=len;i++){
  const t=i/len,w=Math.round(end+(top-end)*t),sway=lift*Math.sin(t*5+a.time*17)*.55*Math.sin(t*Math.PI);
  const px=Math.round(x+(u-x)*t+sway-w/2),py=Math.round(y+(v-y)*t);
  rect(px-1,py,w+2,1,lift>.5?tan:tea);rect(px,py,w,2,milkWhite);
 }
 // Little rings where it meets the surface.
 for(let k=0;k<2;k++){
  const phase=(a.time*2.6+k/2)%1,r=2+phase*(5+3*lift);
  for(let i=0;i<18;i++){
   const angle=i*Math.PI/9;
   if(threshold(i*3,k*5+(a.time*20|0))<.75-phase*.7)dot(x+r*Math.cos(angle),y+r*.8*Math.sin(angle),lift>.5?brass:tea);
  }
 }
}
// The bare counter, with its wood grain fading out at both ends.
function artCounter(){
 field(0,21,160,149,paper,tan,(i,j)=>{
  const grain=.095+.08*Math.sin(j*1.2+Math.sin(i*.045))+.09*Math.cos(j*.32+i*.025);
  return grain*Math.min(1,j*.06,(149-j)*.06);
 });
}
// Two cups to a row, each with its name on a tag.
function drawPicker(){
 const spot=i=>[i%2*80,26+(i>>1)*36];
 if(shelf?.paper===paper)c.putImageData(shelf.image,74*RES,0);
 else{
  artCounter();
  designs.forEach((_,i)=>{
   const [x,y]=spot(i);
   oval(x+20,y+20,16,16,null,black,()=>.52);
   if(cups.naturalWidth)c.drawImage(cups,i*66,0,66,66,x+2,y+1,33,33);
  });
  // Keep the finished counter, unless the picture is still on its way.
  if(cups.naturalWidth)shelf={paper,image:c.getImageData(74*RES,0,160*RES,184*RES)};
 }
 designs.forEach(({name,steps},i)=>{
  const [x,y]=spot(i),words=name.toUpperCase().split(' '),on=i===design,top=y+(words.length>1?8:11);
  if(i===pointed)round(x+35,y+3,45,29,milkWhite,3);
  round(x+36,y+4,43,27,on?orange:black,2);
  words.forEach((word,n)=>letters(word,x+38,top+n*8,on?black:milkWhite));
  // One pip per step, as on the panel.
  steps.forEach((_,n)=>rect(x+38+n*5,y+25,3,3,on?black:tan));
 });
}
function artScene(a){
 if(picking)drawPicker();else drawPour(a);
 artPanel(a);
 const msg=artCue(a).toUpperCase();
 if(msg)letters(msg,Math.round(80-textWidth(msg)/2),171,ink);
 // The pitcher reserve is independent of the shot clock.
 const left=Math.round(112*(1-a.volume/capacity));
 field(24,180,112,3,paper,tan,.34);
 if(left)rect(24,180,left,3,left<18?orange:ink);
}
function drawAim(x,y,lift){
 const r=lift>.5?2:4;
 for(let i=0;i<12;i++){
  const angle=i*Math.PI/6;
  dot(x+Math.cos(angle)*r,y+Math.sin(angle)*r,i%2?milkWhite:black);
 }
 dot(x,y,lift>.5?blue:orange);
}
function drawPour(a){
 if(a.base&&a.paper===paper)c.putImageData(a.base,74*RES,0);
 else{
  artCounter();artCup(CX,CY);
  a.base=c.getImageData(74*RES,0,160*RES,184*RES);a.paper=paper;a.pixels=null;
 }
 drawSurface(a);drawGuide(a);
 const lift=smooth(0,1,a.lift);
 if(a.pouring){
  const x=CX+a.jet.x,y=CY+a.jet.y,u=x+7+Math.round(lift*19),v=y-5-Math.round(lift*17);
  if(!a.out)drawStream(a,x,y,u,v,lift);
  // The jug can leave the picture out there, so mark the spot it would pour on.
  else drawAim(Math.round(x),Math.round(y),lift);
  artJug(Math.round(u),Math.round(v),!a.out,a.volume/capacity);
 }else if(a.volume<capacity){
  if(!a.strokes&&!a.aim)artJug(116+Math.round(lift*4),76-Math.round(lift*4),false,0);
  if(a.aim)drawAim(Math.round(a.x),Math.round(a.y),lift);
 }
}
function drawArt(a){
 c.save();c.translate(74,0);artScene(a);c.restore();
}

// Free pouring. milk.js moves the surface; this file handles the hand, the
// guides and the picture. A guide only suggests where to pour. It never
// touches the milk, so every cup is still poured by the player.
const CX=77,CY=98,capacity=150;
// Guide steps, in pixels from the centre of the cup. Low steps lay foam and
// finish by volume. High steps either hold still to sink, or sweep to cut.
const cutLine=[[0,-33],[0,36]];
const leaves=Array.from({length:81},(_,i)=>{
 const t=i/80;
 return [Math.sin(t*Math.PI*8)*(18-10*t),20-43*t];
});
const designs=[
 {name:'Heart',info:'One pool, then cut',steps:[
  {ml:42,spot:[0,-1,21],cue:'Hold to fill the ring'},
  {high:true,path:cutLine,time:.75,cue:'Swipe down to cut'}]},
 {name:'Hollow heart',info:'Pool, open the middle, cut',steps:[
  {ml:40,spot:[0,-1,21],cue:'Hold to fill the ring'},
  {high:true,ml:7,spot:[0,-2,11],cue:'Hold to open the middle'},
  {high:true,path:cutLine,time:.75,cue:'Swipe down to cut'}]},
 {name:'Tulip',info:'Three pools, then cut',steps:[
  {ml:23,spot:[0,10,16],cue:'Hold to fill the ring'},
  {ml:19,spot:[0,-4,14],cue:'Again a little higher'},
  {ml:14,spot:[0,-18,12],cue:'One more on top'},
  {high:true,path:cutLine,time:.75,cue:'Swipe down to cut'}]},
 {name:'Rosetta',info:'Wiggle upward, then cut',steps:[
  {ml:34,path:leaves,time:4,cue:'Wiggle up along the line'},
  {high:true,path:cutLine,time:.75,cue:'Swipe down to cut'}]},
 {name:'Free pour',info:'No guide',steps:[]}
];
let design=0;
function startArt(fromSteam,practice=false){
 const quality=(practice||greatMilk())?1:inTexture()?.75:.48,milk=createMilk();
 milk.silk=quality;
 s.pour={fromSteam,practice,quality,milk,history:[],volume:0,strokes:0,
  x:CX,y:CY,aim:false,held:null,keys:new Set(),shift:false,alt:false,
  high:false,lift:0,tail:false,pouring:false,jet:{x:0,y:0},path:[],time:0,ml:0,pace:0,dwell:0,skin:false,rest:9,
  step:0,laid:0,sunk:0,cut:0,bubbles:bubbles(quality)};
 aimHeight(s.pour);
}
const guideStep=a=>designs[design].steps[a.step];
const jugHigh=a=>a.high||a.shift||a.alt;
function aimHeight(a){const step=guideStep(a);if(step)a.high=!!step.high}
function setHigh(high){
 const a=s.pour;
 if(!a||a.high===high)return;
 a.high=high;ping(high?520:330,.09);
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
 for(const key of ['volume','step','laid','high','bubbles'])a[key]=old[key];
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
function aimAt(a,x,y){
 const dx=x-CX,dy=y-CY,k=Math.min(1,44/(Math.hypot(dx,dy)||1));
 a.x=CX+dx*k;a.y=CY+dy*k;
}
function artPress(id,x,y){
 const a=s.pour;
 if(!a||a.held||a.volume>=capacity)return;
 // Let the end of a quick flick land before the next pour begins.
 for(let i=0;a.pouring&&i<40;i++)pourStep(a,.03);
 if(a.history.length===24)a.history.shift();
 a.history.push({foam:a.milk.foam.slice(),tone:a.milk.tone.slice(),bubbles:a.bubbles.map(b=>({...b})),
  volume:a.volume,step:a.step,laid:a.laid,high:a.high});
 aimAt(a,x,y);
 a.jet.x=a.x-CX;a.jet.y=a.y-CY;
 a.skin=foamNear(a.milk,a.jet.x,a.jet.y);
 a.held={id};a.pouring=true;a.path=[];a.time=0;a.ml=0;a.pace=0;a.dwell=0;a.sunk=0;a.cut=0;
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
 a.lift=limit(a.lift+((a.held?jugHigh(a):a.tail)?1:-1)*dt/.13,0,1);
 const lift=smooth(0,1,a.lift),{jet,path}=a,x0=jet.x,y0=jet.y;
 let left=0,x=x0,y=y0;
 for(const [u,v] of path){left+=Math.hypot(u-x,v-y);x=u;y=v}
 // Ease along the line, so pauses between pointer samples never stall the stream.
 let reach=Math.min(dt*(600-370*lift),left*(1-Math.exp(-dt/(.02+.035*lift)))+dt*15);
 while(path.length&&reach>0){
  const [u,v]=path[0],d=Math.hypot(u-jet.x,v-jet.y);
  if(d<=reach){jet.x=u;jet.y=v;path.shift()}
  else{jet.x+=(u-jet.x)*reach/d;jet.y+=(v-jet.y)*reach/d}
  reach-=d;
 }
 // Only a deliberate pause lets a high stream sink and open a hole. The pace
 // is averaged, because no hand is ever perfectly still.
 a.pace+=(Math.hypot(jet.x-x0,jet.y-y0)/dt-a.pace)*(1-Math.exp(-dt/.06));
 a.dwell=limit(a.dwell+(lift>.5&&a.pace<26?dt:-5*dt),0,.65);
 const dwell=smooth(.3,.6,a.dwell);
 a.time+=dt;
 // The stream builds up as the jug tips. High streams are thin.
 const rate=13*Math.min(1,.35+a.time/.3)*(1-lift)+5*lift;
 const ml=Math.min(capacity-a.volume,dt*rate),skin=a.skin&&lift<.5&&a.ml<2.2?1:0;
 stirMilk(a.milk,dt,{x0,y0,x1:jet.x,y1:jet.y,lift,skin,dwell,pace:a.pace,white:.67+.33*a.quality,
  area:ml*((34*(.65+.35*a.quality)*(skin?1.8:1))*(1-lift)+52*lift)});
 driftBubbles(a,dt);
 a.ml+=ml;a.rest=0;
 if(lift<.5)a.laid+=ml;
 else{a.sunk+=ml*dwell;a.cut+=Math.hypot(jet.x-x0,jet.y-y0)}
 a.volume=Math.min(capacity,a.volume+ml);
 if(a.volume>=capacity-.001){a.volume=capacity;if(a.held)artRelease(a.held.id);a.path=[];ping(610,.15)}
 // Even a tap pours for a moment.
 if(!a.held&&!a.path.length&&a.time>=.12){a.pouring=false;a.aim=false;advance(a)}
}
const stepProgress=(a,step)=>step.high?step.path?a.cut/38:a.sunk/step.ml:a.laid/step.ml;
function advance(a){
 for(let step;(step=guideStep(a))&&stepProgress(a,step)>=.6;){
  if(!step.high)a.laid=0;else if(step.path)a.cut=0;else a.sunk=0;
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
 if(a.volume>=capacity)return 'Cup full';
 if(!hints)return '';
 const step=guideStep(a);
 if(step){
  if(!!step.high!==jugHigh(a)&&!a.pouring)return step.high?'Tap high to lift the jug':'Tap low to lower the jug';
  if(a.held&&stepProgress(a,step)>=1)return 'Now let go';
  if(a.held&&step.spot)return 'Keep holding';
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
 if(!active)return;
 $('#guide').hidden=false;
 $('#refill').hidden=!a.history.length;
 $('#refill').disabled=a.pouring;
 txt('#refill','Undo');
 txt('#practice span',a.volume?'Serve latte':'Back');
 $('#practice').disabled=a.pouring;
 station.classList.toggle('complete',!!a.volume);
 txt('#artStatus',artCue(a));
 const name='Design: '+designs[design].name;
 if($('#design').getAttribute('aria-label')!==name)$('#design').setAttribute('aria-label',name);
 for(const [id,on] of [['#low',!jugHigh(a)],['#high',jugHigh(a)]]){
  if($(id).getAttribute('aria-pressed')!==String(on))$(id).setAttribute('aria-pressed',on);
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
 $('#design').onclick=designMenu;
 pad.oncontextmenu=e=>e.preventDefault();
 pad.onpointerdown=e=>{
  if((e.button!==0&&e.button!==2)||!s.pour||s.pour.held)return;
  const [x,y]=point(e);
  if(Math.hypot(x-CX,y-CY)>53)return;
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
   a.aim=Math.hypot(x-CX,y-CY)<50;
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
function designMenu(){
 menu('Pick a design','Follow the dotted guide, one step at a time. The jug moves to the right height for each step. Choosing a guide starts a fresh cup.',
  designs.map((d,i)=>[d.name,d.info,()=>{chooseDesign(i);focusPad()},i===design]));
}
function artGuide(){
 const a=s.pour;
 menu('Free pour','Hold in the cup to pour, drag to move and let go to stop. Low lays white foam. High sinks: swipe to cut through a shape, or hold still to open a brown hole. With a mouse, the right button or Shift pours high. With a keyboard, use the arrows and Space, H for height and Z to undo.',[
  ['Resume','Keep pouring',focusPad],
  ['Design',designs[design].name,()=>setTimeout(designMenu)],
  ['Fresh cup','Start again',()=>{startArt(a.fromSteam,a.practice);focusPad()}],
  ['Hints',hints?'Turn off':'Turn on',()=>$('#hints').click()],
  ['Back',a.fromSteam?'Return to steaming':'Return to counter',backFromArt]
 ]);
}
// Overhead view in the same 160 x 184 crop used for the Silvia close-up.
const crema='#ba713c',espresso='#673b26',cocoa='#432a20',milkWhite='#fff1cd';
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
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const surfaceInk={milk:rgb(milkWhite),tea:rgb('#ebdbb2'),brass:rgb('#d8a657'),pale:rgb('#da985d'),crema:rgb(crema),dark:rgb(espresso),deep:rgb(cocoa)};
// A fine gold line where the crema meets the cup.
const goldRing=new Uint8Array(ROW*ROW);
for(let i=0;i<360;i++){
 const angle=i*Math.PI/180,r=44+Math.cos(3*angle)+Math.sin(angle*5);
 if(Math.cos(angle*4)>.16)goldRing[(Math.round(r*Math.sin(angle))+HALF)*ROW+Math.round(r*Math.cos(angle))+HALF]=1;
}
function drawSurface(a){
 const {foam,tone,wave}=a.milk,fill=a.volume/capacity,ink=surfaceInk;
 // putImageData ignores the crop, so the 74 px offset is added here.
 const image=a.pixels||(a.pixels=c.getImageData(74+CX-48,CY-48,97,97)),out=image.data;
 for(let j=-48;j<=48;j++){
  const end=Math.floor(Math.sqrt(48*48-j*j));
  for(let i=-end;i<=end;i++){
   const t=threshold(i,j),k=(MID+j*RES)*N+MID+i*RES,r2=i*i+j*j;
   const v=.5*foam[k]+.125*(foam[k-1]+foam[k+1]+foam[k-N]+foam[k+N]);
   // Light from the upper left. Foam stands slightly proud of the coffee
   // and passing ripples catch the light.
   const edge=r2<2100?foam[k-2*N-2]-foam[k+2*N+2]:0;
   const w=(j+HALF)*ROW+i+HALF,shine=limit((wave[w+1]-wave[w-1]+wave[w+ROW]-wave[w-ROW])*.55,-.3,.3);
   let col;
   if(v>.8)col=t<(v-.8)*5.1-.55*Math.max(0,edge)+Math.min(0,shine)*1.6?ink.milk:ink.tea;
   else if(v>.55)col=t<(v-.55)*4?ink.tea:ink.brass;
   else if(v>.09&&t<(v-.09)*2.15)col=ink.brass;
   else{
    const shade=tone[k]+fill*.42+shine-.4*(r2>2025)-.3*Math.max(0,edge);
    if(v<.3&&goldRing[w])col=ink.brass;
    else col=shade>1?t<shade-1?ink.pale:ink.crema:t<shade?ink.crema:shade<-.05?ink.deep:ink.dark;
   }
   const p=((j+48)*97+i+48)*4;
   out[p]=col[0];out[p+1]=col[1];out[p+2]=col[2];
  }
 }
 c.putImageData(image,74+CX-48,CY-48);
 for(const b of a.bubbles){
  if(b.x===undefined)continue;
  const i=Math.round(b.x),j=Math.round(b.y),milky=foam[(MID+j*RES)*N+MID+i*RES]>.5;
  // Crema bubbles vanish under the milk, milk bubbles show on top of it.
  if(milky!==!!b.milk)continue;
  if(b.milk){dot(CX+i,CY+j,tan);if(b.big){dot(CX+i+1,CY+j,brass);dot(CX+i,CY+j+1,brass)}}
  else if(b.big){disc(CX+i,CY+j,1,cocoa);dot(CX+i,CY+j-1,brass)}
  else dot(CX+i,CY+j,b.pale?brass:cocoa);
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
 for(let i=0;i<3;i++)rect(77+i,16+i,5-2*i,1,orange);
 if($('#design').matches(':focus-visible'))rect(5,23,80,1,milkWhite);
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
  return [0,1].map(k=>step.path[i][k]+(step.path[i+1][k]-step.path[i][k])*(f-i));
 };
 if(step.high){
  const line=[];
  for(let i=0;i<=12;i++)line.push(at(i/12));
  for(const d of [2,4])line.push([-d,36-d],[d,36-d]);
  guideDots(line,color);
 }else if(!a.pouring){
  // One thin line for the wiggle. It clears as soon as the milk is flowing.
  for(let i=0;i<=400;i++){const [x,y]=at(i/400);dot(CX+x,CY+y+1,black)}
  for(let i=0;i<=400;i++){const [x,y]=at(i/400);dot(CX+x,CY+y,color)}
 }
 // The pace dot shows the movement, and keeps time once the pour starts.
 const t=a.pouring?a.time/step.time:paused?0:clock/1000/step.time%1.3;
 if(t<=1)guideDots([at(t)],orange,3);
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
function artScene(a){
 if(a.base&&a.paper===paper)c.putImageData(a.base,74,0);
 else{
  field(0,21,160,149,paper,tan,(i,j)=>{
   const grain=.095+.08*Math.sin(j*1.2+Math.sin(i*.045))+.09*Math.cos(j*.32+i*.025);
   return grain*Math.min(1,j*.06,(149-j)*.06);
  });
  artCup(CX,CY);
  a.base=c.getImageData(74,0,160,184);a.paper=paper;a.pixels=null;
 }
 drawSurface(a);drawGuide(a);
 const lift=smooth(0,1,a.lift);
 if(a.pouring){
  const x=CX+a.jet.x,y=CY+a.jet.y,u=x+7+Math.round(lift*19),v=y-5-Math.round(lift*17);
  drawStream(a,x,y,u,v,lift);
  artJug(Math.round(u),Math.round(v),true,a.volume/capacity);
 }else if(a.volume<capacity){
  if(!a.strokes&&!a.aim)artJug(116+Math.round(lift*4),76-Math.round(lift*4),false,0);
  if(a.aim){
   const x=Math.round(a.x),y=Math.round(a.y),r=lift>.5?2:4;
   for(let i=0;i<12;i++){
    const angle=i*Math.PI/6;
    dot(x+Math.cos(angle)*r,y+Math.sin(angle)*r,i%2?milkWhite:black);
   }
   dot(x,y,lift>.5?blue:orange);
  }
 }
 artPanel(a);
 const msg=artCue(a).toUpperCase();
 if(msg)letters(msg,Math.round(80-textWidth(msg)/2),171,ink);
 // The pitcher reserve is independent of the shot clock.
 const left=Math.round(112*(1-a.volume/capacity));
 field(24,180,112,3,paper,tan,.34);
 if(left)rect(24,180,left,3,left<18?orange:ink);
}
function drawArt(a){
 c.save();c.translate(74,0);artScene(a);c.restore();
}

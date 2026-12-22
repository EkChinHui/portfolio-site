const $=sel=>document.querySelector(sel);
const dialog=$('dialog'),scene=$('#scene');
const profiles=[
 {name:'Classic',target:40,desc:'5 s gentle start, then 9 bar',p:[[0,0],[1,2],[5,2],[8,9],[40,9]]},
 {name:'Lever',target:36,desc:'Peak at 9 bar, taper to 5',p:[[0,0],[1,2],[7,2],[9,9],[28,5],[40,5]]},
 {name:'Ristretto',target:28,desc:'Short shot at 8 bar',p:[[0,0],[2,3],[4,3],[7,8],[40,8]]}
];
const fresh=()=>({on:true,steam:false,hot:false,valve:0,temp:93,phase:'idle',profile:0,grind:1,place:'fork',puck:'empty',cup:true,jug:false,wand:false,milk:1,milkTemp:5,foam:0,latte:false,water:0,tray:0,time:0,yield:0,bar:0,samples:[],bell:0,chirp:0,tamp:0,grindAnim:0,pour:null,shots:0,drank:false,brush:0,twist:0,deep:false,polish:0,fog:0,residue:0,celebrated:false,drip:0,art:false});
let s=fresh(),speed=3,hints=true,clock=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,drag=null,sound=false,ac=null,motor=null;
let notice='',until=0;
const profile=()=>profiles[s.profile];
const pumping=()=>s.phase!=='idle';
const catching=()=>drag?.id==='cup'&&drag.moved?Math.abs(drag.x-142)<13&&drag.y>=127&&drag.y<=153:s.cup;
const setpoint=()=>!s.on?25:s.steam?132:93;
const grindLabel=()=>['Fine','Medium','Coarse'][s.grind];
const milkGame=()=>s.on&&s.steam&&s.jug&&s.milk>0;
const inTexture=()=>s.foam>=43&&s.foam<=70;
const inTemp=()=>s.milkTemp>=55&&s.milkTemp<=65;
const silk=()=>inTexture()&&s.polish>=1;
const greatMilk=()=>inTemp()&&silk();
const flowing=()=>milkGame()&&s.valve>0&&s.temp>=114;
function textureLabel(){
 if(s.foam<43)return 'Thin';
 if(s.foam>70)return 'Stiff';
 return silk()?'Silky':s.deep?'Smoothing':'Bubbly';
}
function fillJug(){
 Object.assign(s,{milk:1,milkTemp:5,foam:0,polish:0,deep:false,celebrated:false});
}
function changeDepth(deep){
 if(!milkGame()||s.deep===deep||s.milkTemp>=70)return;
 s.deep=deep;until=0;ping(deep?325:510,.09);
}
function setValve(v){
 const wasOpen=s.valve>0;
 s.valve=v;
 if(!v&&wasOpen&&milkGame()&&greatMilk()&&!s.celebrated){
  s.celebrated=true;s.chirp=.65;
  ping(630,.29,'sine',.04,1120);
 }
}
function exitSteam(){
 setValve(0);s.steam=false;s.jug=false;
}
function milkAction(){
 if(s.valve)return ['dial','Close valve'];
 if(s.milkTemp>=55)return ['serve','Latte art'];
 if(s.temp<115)return ['','Heating…'];
 return ['dial',s.milkTemp>5?'Resume steam':'Open valve'];
}
function advice(){
 if(!s.valve&&s.milkTemp>=55){
  if(s.milkTemp>65)return 'Too hot';
  if(greatMilk())return 'Perfect!';
  if(s.foam>70)return 'Too foamy';
  if(s.foam<43)return 'Too thin';
  return 'Still bubbly';
 }
 if(!s.valve)return s.temp<115?'Heating…':s.milkTemp>5?'Tap to resume':'Tap dial';
 if(!flowing())return 'Heating…';
 if(s.milkTemp>=55)return 'Close dial!';
 if(s.foam<43)return s.deep?'Lower jug':'Adding air';
 if(!s.deep)return 'Lift jug!';
 if(s.foam>70)return 'Keep rolling';
 if(!silk())return 'Rolling…';
 return 'Stop at 60°C';
}
function steamHint(){
 if(!s.valve)return s.milkTemp>=55?'cup':s.temp>=115?'dial':'';
 if(!flowing())return '';
 if(s.milkTemp>=55)return 'dial';
 return (s.foam<43)===s.deep?'jug':'';
}
function steamStep(sim){
 if(!s.on||!s.valve||s.hot||s.temp<=100)return;
 if(!s.jug){
  s.residue=Math.max(0,s.residue-sim*.6);
  s.fog=Math.min(1,s.fog+sim*.065);
 }
 s.temp-=sim*s.valve*.018;
 if(!flowing())return;
 // Heat and aeration share the same steam flow. Raising the jug
 // submerges the tip, rolling out coarse bubbles without adding more air.
 const power=sim*s.valve/75;
 s.milkTemp=Math.min(70,s.milkTemp+1.95*power);
 s.fog=Math.min(1,s.fog+power*.032);
 s.residue=1;
 if(s.deep){
  s.polish=Math.min(1,s.polish+power/7);
  if(s.foam>68)s.foam=Math.max(68,s.foam-power*.65);
 }else{
  s.foam=Math.min(100,s.foam+power*(s.milkTemp>43?2.8:3.8));
  s.polish=Math.max(0,s.polish-power*.35);
 }
 if(s.milkTemp>=70)setValve(0);
}

function pressureTarget(t){
 const pts=profile().p;
 for(let i=1;i<pts.length;i++){
  const [x,a]=pts[i-1],[y,b]=pts[i];
  if(t<=y)return a+(b-a)*(t-x)/(y-x);
 }
 return pts.at(-1)[1];
}
function tell(text,duration=2.8){notice=text;until=performance.now()+duration*1000}
function ping(freq=600,duration=.06,type='sine',power=.045,end=freq*.52){
 if(!sound||!ac)return;
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
 o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
 g.gain.setValueAtTime(power,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g).connect(ac.destination);o.start();o.stop(t+duration+.01);
}
function hum(){
 const id=!sound||dialog.open||document.hidden?'':s.grindAnim?'mill':pumping()||s.hot?'pump':s.valve&&s.temp>100&&s.on?'steam':'';
 if((motor?.id||'')===id){
  if(id==='steam'){
   const v=s.valve/75;
   motor.g.gain.setTargetAtTime(v*(s.deep && s.jug ? .014 : .032),ac.currentTime,.05);
   motor.src.playbackRate.setTargetAtTime(s.deep && s.jug ? .32 : 1.1,ac.currentTime,.08);
  }
  return;
 }
 if(motor){motor.g.gain.setTargetAtTime(0,ac.currentTime,.025);motor.src.stop(ac.currentTime+.12);motor=null}
 if(!id)return;
 const g=ac.createGain();let src;
 if(id==='steam'){
  const b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),a=b.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  src=ac.createBufferSource();src.buffer=b;src.loop=true;
 }else{
  src=ac.createOscillator();src.frequency.value=id==='pump'?58:146;src.type=id==='mill'?'sawtooth':'triangle';
 }
 g.gain.value=id==='mill'?.018:id==='steam'?.025:.054;src.connect(g).connect(ac.destination);src.start();motor={id,src,g}
}
function suggest(){
 if(s.grindAnim)return ['','Grinding…','The DF54 is grinding a 20 g dose.'];
 if(s.tamp)return ['','Tamping…','Compressing the grounds into an even puck.'];
 if(s.pour)return ['','Pouring…','Pouring the milk into the espresso.'];
 if(pumping()){
  if(s.phase==='flush')return ['brew','Stop flush',s.cup?'Water is running into the cup.':'The group is rinsing into the drip tray.'];
  if(!catching())return ['cup','Return cup','The espresso is going into the tray.'];
  return ['brew','Stop shot',s.time<5?'Pre-infusion. The puck is getting wet.':'Extracting to '+profile().target+' g. Tap the brew switch to stop early.'];
 }
 if(s.hot)return [s.valve?'hot':'dial',s.valve?'Stop water':'Open valve',s.valve?'Hot water is flowing through the wand.':'Open the dial to run hot water.'];
 if(milkGame())return [...milkAction(),advice()];
 if(s.steam){
  if(!s.milk)return ['steam','Steam off','Your latte is ready. Switch off steam mode.'];
  if(!s.jug&&s.milkTemp>=55&&!s.valve)return ['steam','Steam off','Switch off steam mode to finish.'];
  if(!s.jug&&s.valve>0)return ['dial','Close valve','A short purge clears the wand. Close it before moving the jug.'];
  if(!s.jug)return ['jug','Move jug','Place the milk jug under the wand.'];
  if(s.temp<115)return ['','Heating…','Heating for steam. Watch the amber lamp.'];
  if(!s.valve)return ['dial','Open valve','Turn the steam knob to texture the milk.'];
  return ['dial','Close valve','Steaming milk · '+Math.round(s.milkTemp)+' °C. Aim for 55–65 °C.'];
 }
 if(s.valve)return ['dial','Close valve','Close the valve before moving the jug or brewing.'];
 if(s.water)return ['drink','Empty cup','Empty the rinse water before making coffee.'];
 if((s.yield>0||s.latte)&&!s.drank){
  if(!s.cup)return ['cup','Return cup','Put your cup back on the tray.'];
  if(s.milkTemp>=48&&s.milk&&!s.latte)return ['pour','Pour milk','Slide the jug to the cup to pour a latte.'];
  if(s.latte)return ['drink','Drink latte','Your latte is ready. Tap the cup for a sip.'];
  return ['drink','Drink espresso','Espresso ready. Sip it or use the bottom switch to steam milk.'];
 }
 if(s.puck==='spent')return ['filter',s.place==='head'?'Unlock handle':'Knock out puck','Remove the spent puck before the next shot.'];
 if(s.tray>12)return ['tray','Empty tray','Tap the perforated tray to empty it.'];
 if(!s.on)return ['power','Power on','Switch on the Silvia to warm up the boiler.'];
 if(s.place==='head'&&s.puck!=='tamped')return ['filter','Unlock handle','Twist out the portafilter to prepare the basket.'];
 if(s.puck==='empty')return ['grind','Grind 20 g','Tap the DF54’s round switch to grind a dose.'];
 if(s.puck==='loose')return ['tamper','Tamp coffee','Tap the tamper or drag it onto the basket.'];
 if(s.place==='fork')return ['filter','Lock in','Move the portafilter from the grinder to the group head.'];
 if(!s.cup)return ['cup','Place cup','Slide the cup under the group head.'];
 if(Math.abs(s.temp-93)>3)return ['','Conditioning…',s.temp>96?'Cooling back down to brew temperature.':'Waiting for the brew temperature to settle.'];
 return ['brew','Pull shot','Flip the top rocker to start your shot.'];
}
function endRun(auto=false){
 if(!pumping())return;
 const espresso=s.phase==='brew';s.phase='idle';s.bar=0;ping(285,.17);
 if(espresso){
  s.puck='spent';s.drip=s.time>4?1.9:0;
  if(s.yield>0){
   s.shots++;s.drank=false;
   tell((auto?'Stopped':'Cut short')+' at '+s.yield.toFixed(1)+' g in '+s.time.toFixed(1)+' s. '+(s.time>=40?'Try a coarser grind.':'Tap the cup to sip or steam milk.'),4);
  }else tell('No espresso caught. The wet puck needs replacing.');
 }else tell('Flush stopped. '+(s.water?'Tap the cup to empty it.':'Water collected in the tray.'));
}
function brewing(){
 if(pumping())return endRun();
 if(s.steam||s.hot||s.valve)return tell('Turn off steam and hot water, then close the valve.');
 if(s.tray>=120)return tell('The tray is full. Tap it to drain.');
 if(s.puck==='spent'&&s.place==='head')return tell('Unlock the handle and knock out the spent puck first.');
 if(s.cup&&(s.yield>0||s.latte))return tell('Finish your drink or move the cup aside first.');
 if(s.place==='head'&&s.puck==='tamped'){
  if(s.water||s.latte||s.yield&&!s.drank)return tell('Empty the cup before pulling another shot.');
  if(Math.abs(s.temp-93)>3)return tell('Wait for the boiler to settle around 93 °C.');
  s.phase='brew';s.drank=false;s.yield=0;s.latte=false;
 }else s.phase='flush';
 s.samples=[0];s.time=0;
}
function drink(){
 if(pumping())return tell('Stop the pump first, or move the cup aside.');
 if(s.water){s.water=0;ping(460,.15);return tell('Rinse water emptied.')}
 if((!s.yield&&!s.latte)||s.drank)return tell('The cup is empty.');
 const practice=s.latte&&!s.yield,drink=s.latte?'Latte':'Espresso';
 s.drank=true;s.latte=false;s.yield=0;s.art=false;
 if(!s.milk)fillJug()
 ping(960,.26);tell(practice?'Practice latte finished. The jug is ready for another pour.':drink+' finished. '+s.shots+(s.shots===1?' shot':' shots')+' pulled so far.');
}
function pour(){
 if(s.valve||s.steam||s.hot)return tell('Close the dial and switch off steam before pouring.');
 if(!s.yield||s.drank||s.latte||pumping()||!s.cup)return tell('Put a finished espresso on the tray first.');
 if(s.milkTemp<48)return tell('Steam the milk first using the bottom rocker.');
 s.jug=false;startArt(false)
}
function act(id,arg){
 until=0;
 if(!id)return;
 ping(480,.08,'triangle');
 if(s.pour||s.tamp)return;
 if(id==='dial'&&milkGame()&&!s.valve&&s.milkTemp>=70)return;
 if(s.grindAnim&&['filter','tamper','grind','collar'].includes(id))return tell('The grinder is running.');
 if(!s.on&&['brew','hot','steam','screen'].includes(id))return tell('No power. Try the lightning switch.');
 switch(id){
  case 'practiceArt':
   if(pumping()||s.hot||s.valve)return tell('Stop the flow before pouring.');
   if(s.latte)return tell('Tap your cup to finish the latte first.');
   startArt(false,true);break;
  case 'practice':
   if(pumping()||s.hot||s.valve)return tell('Stop the flow before steaming milk.');
   if(!s.milk)return tell('Enjoy the latte first to refill the jug.');
   s.on=true;s.steam=true;s.jug=true;break;
  case 'air':case 'roll':changeDepth(id==='roll');break;
  case 'refill':if(!s.valve&&milkGame())fillJug();break;
  case 'serve':if(milkGame()&&!s.valve&&s.milkTemp>=55){exitSteam();startArt(true)}break;
  case 'finish':exitSteam();break;
  case 'power':
   endRun();setValve(0);s.on=!s.on;s.steam=false;s.hot=false;
   if(s.on){ping(930,.18);tell('Gaggiuino is on. The amber lamp tracks the heater.')}
   else tell('Silvia off. The boiler will cool gradually.');
   break;
  case 'screen':
   if(pumping())return tell('Finish the shot before changing profiles.');
   profileMenu();break;
  case 'collar':
   s.grind=arg===undefined?(s.grind+1)%3:arg;
   tell(grindLabel()+' grind. '+(s.puck==='empty'?'This sets the flow for the next dose.':'Applies to the next dose.'));break;
  case 'grind':
   if(s.place!=='fork')return tell('Move the handle back under the grinder first.');
   if(s.puck!=='empty')return tell('There’s already coffee in the basket.');
   s.grindAnim=1.65;s.doseGrind=s.grind;break;
  case 'bell':
   s.bell=.32;ping(175,.12);
   tell(s.puck==='loose'&&s.place==='fork'?'A puff of air clears the last grounds.':'A puff of air through the chute.');break;
  case 'tamper':
   if(s.puck!=='loose'||s.place!=='fork')return tell(s.puck==='tamped'?'Already tamped. Time to lock in.':'Grind a fresh dose before tamping.');
   s.tamp=.56;ping(160,.2);break;
  case 'filter':
   if(s.twist)return;
   if(pumping())return tell('The handle stays locked while the pump is running.');
   if(s.place==='head'){s.place='fork';tell('Portafilter unlocked. '+(s.puck==='spent'?'Tap the basket to knock out the puck.':'Back under the grinder.'))}
   else if(s.puck==='spent'){s.puck='empty';ping(115,.22,'square',.025);tell('Puck knocked out. Basket ready.')}
   else if(s.puck==='loose')tell('Tamp the grounds before locking in.');
   else{s.place='head';s.twist=.32;ping(245,.16,'triangle');tell(s.puck==='empty'?'Empty basket locked. Brew will rinse it.':'Locked in. The top switch starts the shot.')}
   break;
  case 'brew':brewing();break;
  case 'cup':
   if(milkGame()&&!s.valve&&s.milkTemp>=55)return act('serve');
   if(!pumping()&&arg===undefined&&s.cup&&(s.water||s.yield||s.latte))return drink();
   s.cup=arg??!s.cup;ping(1160,.17);tell(s.cup?'Cup under the group.':'Cup parked beside the machine.',1.4);break;
  case 'drink':drink();break;
  case 'steam':
  case 'hot':
   if(pumping())return tell('Stop the pump before changing modes.');
   if((id==='steam'&&s.hot)||(id==='hot'&&s.steam))return tell('Turn the other rocker off first.');
   if(id==='steam'&&s.steam)setValve(0);
   s[id]=!s[id];break;
  case 'dial':
   setValve(arg??(s.valve?0:75));
   if(milkGame())break;
   tell(s.valve?'Steam valve '+s.valve+'% open. '+(!s.steam&&!s.hot?'Try a rocker switch.':''):'Steam valve closed.',1.2);break;
  case 'wand':
   if(s.valve)return tell('Close the steam dial before moving the wand.');
   if(s.residue&&!s.jug){s.residue=0;tell('Wand wiped clean.');break}
   s.wand=!s.wand;break;
  case 'jug':
   if(s.valve&&!milkGame())return tell('Close the steam dial before moving the jug.');
   if(!s.milk)return tell('Enjoy your latte first.');
   if(s.jug&&s.milkTemp>=48&&s.yield&&!s.steam)return pour();
   if(milkGame()){changeDepth(!s.deep);break}
   s.jug=!s.jug;ping(790,.15);break;
  case 'pour':pour();break;
  case 'tray':
   if(pumping()||s.hot)return tell('Stop the water before pulling out the tray.');
   tell(s.tray?'Tray emptied · '+Math.round(s.tray)+' ml drained.':'Drip tray is dry.');s.tray=0;break;
  case 'chicken':s.chirp=.65;ping(760,.22,'sine',.075,1610);tell('Peep!',.9);break;
  case 'mugs':ping(1450,.31);tell(s.on?'Cups warming on the boiler.':'The cup warmer is off.');break;
  case 'brush':s.brush=.75;tell('A quick sweep around the tray.');ping(240,.25,'triangle');break;
 }
}
function update(dt){
 if(s.pour){artStep(dt);return}
 const sim=dt*speed;
 for(const name of ['drip','chirp','tamp','grindAnim','bell','brush','twist']){
  if(!s[name])continue;
  s[name]=Math.max(0,s[name]-dt);
  if(s[name])continue;
  if(name==='grindAnim'){s.puck='loose';ping(340,.09)}
  if(name==='tamp')s.puck='tamped';
 }
 const delta=setpoint()-s.temp;
 s.temp+=Math.sign(delta)*Math.min(Math.abs(delta),sim*(s.on?4.5:.65));
 if(s.hot&&s.valve&&s.on){
  if(s.jug){fillJug();s.hot=false;s.valve=0;tell('Water in the milk. Swapped in a fresh jug.')}
  else s.tray+=sim*.12*s.valve;
 }
 s.fog=Math.max(0,s.fog-dt*.095);
 steamStep(sim);
 if(s.tray>=120){
  s.tray=120;if(s.hot){s.hot=false;s.valve=0}if(pumping())endRun(true);
 }
 if(!pumping())return;
 s.time=Math.min(40,s.time+sim);
 if(s.phase==='flush'){
  s.bar=.6;
  if(catching())s.water+=sim*7;else s.tray+=sim*7;
  if(s.time>=7||s.water>=55)endRun(true);
 }else{
  s.bar=Math.min([11,9,5.6][s.doseGrind],pressureTarget(s.time));
  if(s.time>4){
   const grams=sim*[.89,1.66,3.15][s.doseGrind]*Math.min(1,s.bar/7)**.63;
   if(catching())s.yield=Math.min(profile().target,s.yield+grams);
   else s.tray+=grams;
  }
  while(s.samples.length<=s.time*4)s.samples.push(s.bar);
  if(s.yield>=profile().target||s.time>=40)endRun(true);
 }
}
const controls=[
 ['power',122,74,24,23,'Power'],
 ['brew',95,69,23,15,'Brew'],
 ['hot',95,84,23,15,'Hot water'],
 ['steam',95,99,23,15,'Steam mode'],
 ['screen',174,19,71,34,'Shot profiles'],
 ['dial',185,96,28,28,'Steam dial','dial'],
 ['wand',187,122,17,22,'Swivel wand'],
 ['chicken',213,75,20,23,'Chicken'],
 ['brush',213,119,14,37,'Brush'],
 ['mugs',129,46,60,19,'Cup warmer'],
 ['bell',36,65,43,25,'Bellows'],
 ['collar',36,91,56,22,'Grind size','dial'],
 ['grind',24,128,24,48,'Grind 20 g'],
 ['tamper',83,174,28,28,'Tamper','drag'],
 ['tray',146,164,90,14,'Drain tray'],
 ['filter',52,140,32,36,'Portafilter','drag'],
 ['cup',142,144,39,23,'Cup','drag'],
 ['jug',239,155,37,45,'Milk jug','drag']
].map(([id,x,y,w,h,name,kind])=>({id,x,y,w,h,name,kind}));
function position(a,x=a.x,y=a.y,w=a.w,h=a.h){
 Object.assign(a,{x,y,w,h});
 const style='left:'+(x-w/2)/W*100+'%;top:'+(y-h/2)/H*100+'%;width:'+w/W*100+'%;height:'+h/H*100+'%';
 if(a.css!==style){a.el.style.cssText=style;a.css=style}
}
function placeControls(){
 const ctrl=id=>controls.find(a=>a.id===id);
 position(ctrl('filter'),s.place==='fork'?54:148,s.place==='fork'?140:119,s.place==='fork'?36:62,s.place==='fork'?38:22);
 position(ctrl('cup'),s.cup?144:113,s.cup?144:175,41,23);
 position(ctrl('jug'),s.jug?(s.wand?199:186):239,s.jug?148:155,37,milkGame()?45:s.jug?29:45);
 position(ctrl('dial'),185,96,milkGame()?31:28,milkGame()?33:28);
}
const tip=$('#tip');
function labelFor(a){
 const labels={dial:'Valve · '+s.valve+'%',collar:'Grind · '+grindLabel(),jug:milkGame()?'Drag up or down':'Milk · '+Math.round(s.milkTemp)+' °C',filter:s.place==='head'?'Unlock handle':s.puck==='spent'?'Knock out puck':'Portafilter',cup:!pumping()&&(s.yield||s.latte)&&s.cup?'Drink':'Move cup',tray:'Tray · '+Math.round(s.tray)+' ml'};
 return labels[a.id]||a.name;
}
function showTip(a){
 if(milkGame())return;
 tip.textContent=labelFor(a);tip.hidden=false;
 const x=a.x*scene.clientWidth/W,half=tip.offsetWidth/2;
 tip.style.left=Math.max(half,Math.min(x,scene.clientWidth-half))+'px';tip.style.top=(a.y-a.h/2)/H*100+'%';
}
function coords(e){
 const r=scene.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}
}
function fire(id,arg){
 if(!id)return;
 act(id,arg);placeControls();paint();hum();
}
for(const a of controls){
 const b=document.createElement('button');a.el=b;b.className='hit '+(a.kind||'');b.setAttribute('aria-label',a.name);
 $('#objects').append(b);position(a);
 b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!drag)showTip(a)};
 b.onfocus=()=>{if(!drag&&b.matches(':focus-visible'))showTip(a)};
 b.onpointerleave=b.onblur=()=>{tip.hidden=true};
 b.onpointerdown=e=>{
  if(e.button!==0||drag)return;
  const {x,y}=coords(e);
  drag={id:a.id,x,y,x0:x,y0:y,v:s.valve,g:s.grind,moved:false,ptr:e.pointerId};
  b.setPointerCapture(e.pointerId);tip.hidden=true;
 };
 b.onpointermove=e=>{
  if(!drag||drag.ptr!==e.pointerId||drag.id!==a.id)return;
  const {x,y}=coords(e),dx=x-drag.x0,dy=y-drag.y0;
  if(!drag.moved&&Math.hypot(dx,dy)<4)return;
  if(a.id==='screen'&&s.fog>0){s.fog=0;drag.moved=true;return}
  if(a.id==='jug'&&milkGame()){
   drag.depth=true;drag.moved=true;
   if(Math.abs(dy)>4){changeDepth(dy<0);drag.y0=y}
   return;
  }
  if(!a.kind||a.id==='cup'&&milkGame())return;
  if(a.kind==='drag'&&!pumping()&&a.id==='filter'&&s.puck==='loose')return;
  if(a.kind==='drag'&&((a.id==='filter'&&pumping())||(a.id==='jug'&&s.valve)))return;
  drag.moved=true;drag.x=x;drag.y=y;
  if(a.kind==='dial'){
   if(milkGame()&&s.milkTemp>=70)return;
   const change=Math.abs(dx)>Math.abs(dy)?dx:-dy;
   if(a.id==='dial')setValve(Math.min(100,Math.max(0,Math.round(drag.v+change*3))));
   if(a.id==='collar'&&!s.grindAnim)s.grind=Math.min(2,Math.max(0,drag.g+Math.round(change/10)));
   showTip(a)
  }
 };
 b.onpointercancel=()=>{drag=null;tip.hidden=true};
 b.onpointerup=e=>{
  if(!drag||drag.ptr!==e.pointerId)return;
  const {x,y,moved,depth}=drag;drag=null;tip.hidden=true;
  if(depth)return;
  if(!moved)return fire(a.id);
  if(a.id==='cup')return fire('cup',Math.abs(x-142)<24&&Math.abs(y-143)<34);
  if(a.id==='tamper'&&x<78&&y>95)return fire('tamper');
  if(a.id==='jug'){
   if(x<165)return fire('pour');
   if((x<216)!==s.jug)return fire('jug');
  }
  if(a.id==='filter'&&((s.place==='fork'&&x>100)||(s.place==='head'&&x<105)))return fire('filter');
  if(a.id==='collar')fire('collar',s.grind);
  if(a.id==='dial')paint();
 };
 b.onclick=e=>{if(e.detail===0)fire(a.id)};
 b.onkeydown=e=>{
  if(a.id==='jug'&&milkGame()&&['ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault();fire(e.key==='ArrowUp'?'roll':'air');return;
  }
  if(!a.kind||a.kind!=='dial'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();const sign=['ArrowUp','ArrowRight'].includes(e.key)?1:-1;
  fire(a.id,a.id==='dial'?Math.max(0,Math.min(100,s.valve+10*sign)):Math.max(0,Math.min(2,s.grind+sign)));showTip(a);
 };
}
function menu(title,desc,list){
 $('#title').textContent=title;const panel=$('#panel');panel.replaceChildren();
 const p=document.createElement('p');p.textContent=desc;panel.append(p);
 for(const [name,info,fn,checked] of list){
  const b=document.createElement('button');b.className='option';b.textContent=name;
  const tag=document.createElement('span');tag.textContent=info;b.append(tag);
  if(checked!==undefined)b.setAttribute('aria-pressed',String(checked));
  b.onclick=()=>{dialog.close();fn();paint()};panel.append(b)
 }
 tip.hidden=true;dialog.setAttribute('aria-labelledby','title');dialog.showModal();hum()
}
function profileMenu(){
 menu('Gaggiuino','Choose a simulated 20 g shot profile. The chart shows the target pressure.',profiles.map((p,i)=>[p.name+' · '+p.target+' g',p.desc,()=>{s.profile=i;s.samples=[];s.time=0;ping(820,.14)},s.profile===i]))
}
$('#guide').onclick=()=>{
 if(s.pour)return artGuide();
 if(milkGame()){
  const commands=[
    ['Steam dial',s.valve?'Close':'Open',()=>fire('dial')],
    ['Lift jug','Roll milk',()=>fire('roll')],
    ['Lower jug','Add air',()=>fire('air')]
  ];
  if(!s.valve&&s.milkTemp>5)commands.push(['Fresh milk','Try again',()=>fire('refill')]);
  commands.push(['Exit steam','Return to espresso',()=>fire('finish')]);
  return menu('Steaming milk','Tap the dial to start. When foam reaches green, drag the jug up or tap it. Close the dial at 55–65 °C. Both markers should finish in green.',commands);
 }
 const list=[['Brew','Top rocker · start / stop','brew'],['Hot water','Middle rocker + dial','hot'],['Steam milk','Practice with a jug','practice'],['Latte art','Ready to pour','practiceArt'],['Steam','Bottom rocker + dial','steam'],['Valve','Tap or slide up to open','dial'],['Steam wand','Swivel','wand'],['Milk jug','Move under wand','jug'],['Pour milk','Drag jug to espresso','pour'],['Cup','Move aside or sip','cup'],['Grind size',grindLabel()+' · tap to cycle','collar'],['Grind 20 g','Round grinder switch','grind'],['Bellows','Press the orange lid','bell'],['Tamp','Tap or drag to basket','tamper'],['Portafilter','Lock, unlock or empty','filter'],['Pressure profile','Raised touchscreen','screen'],['Power','Lightning switch','power'],['Drip tray','Tap to drain','tray']];
 menu('Controls','Tap the objects or use this list. Drag the handle to the group, then pull a shot. To steam milk, lift the jug to roll and lower it to add air. Close the dial in the green zone.',list.map(([n,d,id])=>[n,d,()=>fire(id)]));
};
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>{last=performance.now();hum()};
$('#next').onclick=()=>fire(suggest()[0]);
$('#pick').onclick=()=>fire('screen');
$('#reset').onclick=()=>{s=fresh();until=0;drag=null;tip.hidden=true;placeControls();paint();hum();ping()};
$('#speed').onclick=()=>{speed=speed===3?1:3;$('#speed').textContent=speed+'× speed'};
$('#hints').onclick=()=>{
 hints=!hints;$('#hints').setAttribute('aria-pressed',hints);$('#hints span').textContent=hints?'Hints on':'Hints off';paint()
};
$('#sound').onclick=async()=>{
 if(!ac){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return tell('Audio isn’t available on this browser.');ac=new Audio()}
 if(ac.state==='suspended')await ac.resume();
 sound=!sound;$('#sound').setAttribute('aria-pressed',sound);$('#sound').setAttribute('aria-label',sound?'Turn sound off':'Turn sound on');
 $('#waves').setAttribute('d',sound?'M16 9q3 3 0 6m3-9q6 6 0 12':'m16 9 6 6m0-6-6 6');
 $('#sound span').textContent=sound?'Sound on':'Sound off';ping(790,.16);hum()
};
const sun=$('#theme').innerHTML, pauseIcon=$('#motion').innerHTML;
$('#theme').onclick=()=>{
 const light=document.documentElement.classList.toggle('light');
 $('#theme').innerHTML=light?'<svg viewBox="0 0 24 24"><path d="M21 13A9 9 0 0111 3a9 9 0 1010 10Z"/></svg>':sun;
 $('#theme').setAttribute('aria-label',light?'Dark theme':'Light theme');inks();paint()
};
function motionIcon(){
 $('#motion').innerHTML=paused?'<svg viewBox="0 0 24 24"><path d="M7 4v16l12-8Z" fill="currentColor"/></svg>':pauseIcon;
 $('#motion').setAttribute('aria-label',paused?'Resume ambient animation':'Pause ambient animation')
}
$('#motion').onclick=()=>{paused=!paused;motionIcon()};
function txt(sel,value){const el=$(sel);if(el.textContent!==value)el.textContent=value}
let lastProfile=-1;
function gauge(id,value,text){
 const m=$(id);
 const reading=Math.round(value*10)/10;
 if(m.getAttribute('aria-valuenow')!==String(reading)){
  m.setAttribute('aria-valuenow',reading);
 }
 if(m.getAttribute('aria-valuetext')!==text)m.setAttribute('aria-valuetext',text)
}
const station=$('.station');
const steamControls=['steam','dial','jug','chicken'];
function steamView(){
 const active=milkGame(),closeup=active||!!s.pour;
 const wasClose=station.classList.contains('steaming');
 if(wasClose!==closeup||$('#steamDisplay').hidden===active){
  station.classList.toggle('steaming',closeup);
  $('#steamDisplay').hidden=!active;
  $('#practice').setAttribute('aria-pressed',String(active));
  $('#tip').hidden=true;
  for(const a of controls){
   a.el.hidden=active&&!steamControls.includes(a.id);
   a.el.setAttribute('aria-label',active&&a.id==='jug'?'Milk jug, tap to raise or lower':a.name);
   if(a.id==='jug'||a.id==='dial')a.el.setAttribute('aria-describedby',active?'cue':'');
  }
  placeControls();
  if(closeup&&!wasClose)requestAnimationFrame(()=>{
   if(!s.pour&&!milkGame())return;
   const frame=$('#frame'),r=frame.getBoundingClientRect();
   if(r.top<0||r.bottom>innerHeight)frame.scrollIntoView({block:'center',behavior:paused?'instant':'smooth'});
  });
 }
 $('#quickArt').hidden=closeup;
 artUI();
 if(s.pour)return;
 txt('#refill','Fresh milk');
 const done=active&&!s.valve&&s.milkTemp>=55;
 const retry=active&&!s.valve&&s.milkTemp>5;
 const cup=controls.find(a=>a.id==='cup').el;
 if(cup.hidden!==(active&&!done)||cup.getAttribute('aria-label')!==(done?'Pour latte art':'Cup')){
  cup.hidden=active&&!done;
  cup.setAttribute('aria-label',done?'Pour latte art':'Cup');
 }
 $('#exitSteam').hidden=!done;
 $('#hints').hidden=done;
 station.classList.toggle('complete',done);
 $('#refill').hidden=!retry;
 $('#guide').hidden=retry;
 txt('#practice span',!active?'Steam milk':done?milkAction()[1]:'Exit steam');
 if(!active)return;
 const result=textureLabel(),degrees=Math.round(s.milkTemp)+'°C';
 gauge('#texture',s.foam,result);gauge('#heat',s.milkTemp,degrees);
 const cue=!hints&&!done?(s.valve?(s.deep?'Rolling':'Aerating'):s.temp<115?'Heating…':'Ready'):advice();
 txt('#cue',cue);
 return [result,degrees,cue];
}
$('#quickArt').onclick=()=>fire('practiceArt');
$('#exitSteam').onclick=()=>fire('finish');
$('#practice').onclick=()=>{
 if(s.pour){
  if(picking)closePicker();else if(s.pour.volume)serveArt();else backFromArt();
  paint();return;
 }
 fire(!milkGame()?'practice':!s.valve&&s.milkTemp>=55?milkAction()[0]:'finish');
};
$('#refill').onclick=()=>{
 if(!s.pour)return fire('refill');
 undoPour();paint();$('#artPad').focus({preventScroll:true});
};
function paint(){
 const readout=steamView();draw(readout);
 if(lastProfile!==s.profile){
  lastProfile=s.profile;
  $('#target').setAttribute('d',profile().p.map(([t,p],i)=>(i?'L':'M')+t*7.5+' '+(95-p*8)).join(' '));
  txt('#profile',profile().name+' · 20 g in · '+profile().target+' g out');
 }
 $('#actual').setAttribute('d',s.samples.map((p,i)=>(i?'L':'M')+(i*1.875)+' '+(95-p*8).toFixed(1)).join(' '));
 txt('#temp',Math.round(s.temp).toString());txt('#bar',s.bar.toFixed(1));txt('#time',s.time.toFixed(1));txt('#weight',s.yield.toFixed(1));
 const [id,label,message]=suggest();
 for(const ctl of controls){
  const active={power:s.on,brew:pumping(),steam:s.steam,hot:s.hot,dial:s.valve>0,jug:milkGame()?s.deep:s.jug,wand:s.wand,cup:s.cup,filter:s.place==='head'}[ctl.id];
  if(active!==undefined&&ctl.el.getAttribute('aria-pressed')!==String(active))ctl.el.setAttribute('aria-pressed',active);
 }
 if(!milkGame())txt('#message',performance.now()<until?notice:message);
 txt('#next span',label);$('#next').disabled=!id;
}
let last=performance.now();
function tick(now){
 if(!document.hidden&&!dialog.open&&now-last>=(s.pour?15:45)){
  const dt=Math.min(1,(now-last)/1000);last=now;
  if(!paused)clock+=dt*1000;
  for(let remain=dt;remain>0;remain-=.04)update(Math.min(.04,remain));hum();paint()
 }
 requestAnimationFrame(tick)
}
document.addEventListener('visibilitychange',()=>{last=performance.now();hum()});
bindArt();inks();motionIcon();placeControls();paint();
if(location.hash==='#latte-art')fire('practiceArt');
requestAnimationFrame(tick);

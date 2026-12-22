// Free pouring. The surface stores the foam concentration at twice the visible
// resolution. There are no templates, prescribed paths or timed success states.
const CX=77,CY=98,RES=2,N=201,MID=100,capacity=150;
const limit=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
function startArt(fromSteam,flow=5,height=2,practice=false){
 s.pour={fromSteam,flow,height,practice,quality:(practice||greatMilk())?1:inTexture()?.75:.48,
  foam:new Float32Array(N*N),work:new Float32Array(N*N),history:[],volume:0,
  x:CX,y:CY,held:null,aim:false,lift:false,keys:new Set(),strokes:0};
}
const actualHeight=a=>a.lift?9:a.height;
const flowLabel=f=>f<4?'Thin':f<7?'Medium':'Full';
const heightLabel=h=>h<4?'Low':h<7?'Mid':'High';
function backFromArt(){
 const fromSteam=s.pour.fromSteam;
 s.pour=null;
 if(fromSteam){s.steam=true;s.jug=true}
}
function serveArt(){
 const a=s.pour;
 if(!a.volume||a.held)return;
 // Preserve the actual pour, including negative space, on the tray.
 s.art=a.foam;s.pour=null;s.latte=true;s.cup=true;s.drank=false;s.water=0;s.milk=0;
 s.jug=false;s.steam=false;
 ping(830,.21);
}
function undoPour(){
 const a=s.pour;
 if(!a||a.held||!a.history.length)return;
 const old=a.history.pop();
 a.foam=old.foam;a.volume=old.volume;a.strokes--;a.aim=false;
 ping(380,.1);
}
function aimAt(a,x,y){
 const dx=x-CX,dy=y-CY,k=Math.min(1,46/(Math.hypot(dx,dy)||1));
 a.x=CX+dx*k;a.y=CY+dy*k;
}
function artPress(id,x,y){
 const a=s.pour;
 if(!a||a.held||a.volume>=capacity)return;
 if(a.history.length===24)a.history.shift();
 a.history.push({foam:a.foam.slice(),volume:a.volume});
 aimAt(a,x,y);
 const under=a.foam[(MID+Math.round((a.y-CY)*RES))*N+MID+Math.round((a.x-CX)*RES)];
 a.held={id,x:a.x,y:a.y,ml:0,overFoam:under>.24};
 a.strokes++;
 ping(270,.1,'sine',.016,410);
}
function artMove(id,x,y){
 const a=s.pour;
 if(!a||a.held?.id!==id)return;
 aimAt(a,x,y);
}
function artRelease(id){
 const a=s.pour;
 if(!a||a.held?.id!==id)return;
 // Include the tail of a fast flick or a short tap between animation frames.
 const short=a.volume===a.history.at(-1).volume;
 if(short||Math.hypot(a.x-a.held.x,a.y-a.held.y)>.1)pourStep(a,short?.075:.016);
 a.held=null;a.aim=false;
}
// Backtrace the moving surface. A low spout displaces older layers radially.
// Raising it drives the milk below the crema and entrains foam in a narrow wake.
function deposit(a,x,y,dx,dy,ml){
 const h=(actualHeight(a)-1)/8,f=(a.flow-1)/8;
 const speed=Math.hypot(dx,dy),lift=h*h;
 const surface=(1-.985*lift)*(.65+.35*a.quality);
 const area=ml*52*surface;
 const r2=area/Math.PI;
 const spread=31+6*f;
 const wake=2+4.5*h+f;
 const cx=MID+(x-CX)*RES,cy=MID+(y-CY)*RES;
 const R=spread*RES;
 const x0=Math.max(1,Math.floor(cx-R)),x1=Math.min(N-2,Math.ceil(cx+R));
 const y0=Math.max(1,Math.floor(cy-R)),y1=Math.min(N-2,Math.ceil(cy+R));
 const src=a.foam,dst=a.work;
 const entrain=.07+.64*h;
 const opacity=.67+.33*a.quality;
 const core=Math.max(.82,Math.sqrt(r2)*.74);
 // Initial turbulence leaves a thin crema seam as each new layer spreads.
 const opening=a.held.ml<1.4&&a.held.overFoam;
 const fold=(1-lift)*Math.min(.7,speed*.65);
 const wash=lift*Math.min(.24,ml*.28)/(1+speed);
 const jet=limit(speed*1.8,0,1);
 const white=opacity*(1-lift*(.97-.82*jet));
 for(let j=y0;j<=y1;j++){
  const v=(j-cy)/RES;
  for(let i=x0;i<=x1;i++){
   const u=(i-cx)/RES,d2=u*u+v*v,p=j*N+i;
   if(d2>spread*spread||(i-MID)**2+(j-MID)**2>96*96){dst[p]=src[p];continue}
   const fall=1-d2/(spread*spread);
   const growth=1-Math.sqrt(Math.max(0,1-r2*fall/(d2+.001)));
   const drag=entrain*fall*fall/(1+d2/(wake*wake));
   const sx=limit(i-RES*(u*growth+dx*drag),0,N-1.001);
   const sy=limit(j-RES*(v*growth+dy*drag),0,N-1.001);
   const l=sx|0,t=sy|0,b=t*N+l,fx=sx-l,fy=sy-t;
   let val=(src[b]*(1-fx)+src[b+1]*fx)*(1-fy)+(src[b+N]*(1-fx)+src[b+N+1]*fx)*fy;
   // A high stream mixes with the base. A moving stream leaves a fine line.
   if(lift>.12)val*=1-wash/(1+d2/2);
   if(opening&&d2<r2+11&&lift<.4)val*=1-Math.min(.9,ml*6);
   // Fold a little crema over the leading edge of moving milk. Reversing
   // direction leaves separate bands, even where adjacent pours touch.
   if(fold&&d2<r2+9&&u*dx+v*dy>0)val*=1-fold;
   if(d2<r2||d2<core*core){
    // Low, slow pours float. High stationary streams mix, quick cuts leave a thread.
    const cover=d2<=r2?1:Math.min(1,ml*28+speed*.5);
    const mixed=(lift<.5&&opening&&a.held.ml<.45) ? .38 : 1;
    val=Math.max(val,white*cover*mixed);
   }
   dst[p]=val;
  }
 }
 for(let j=y0;j<=y1;j++)src.set(dst.subarray(j*N+x0,j*N+x1+1),j*N+x0);
}
function pourStep(a,dt){
 const hand=a.held;
 const dx=a.x-hand.x,dy=a.y-hand.y;
 const rate=2+.93*a.flow+.095*a.flow*a.flow;
 const ml=Math.min(capacity-a.volume,dt*rate);
 // Subdivide long pointer jumps so a quick stroke stays continuous.
 const count=Math.min(80,Math.max(1,Math.ceil(Math.hypot(dx,dy)/1.2)));
 for(let i=1;i<=count;i++)deposit(a,hand.x+dx*i/count,hand.y+dy*i/count,dx/count,dy/count,ml/count);
 hand.x=a.x;hand.y=a.y;hand.ml+=ml;
 a.volume=Math.min(capacity,a.volume+ml);
 if(a.volume>=capacity){a.held=null;a.aim=false;ping(610,.15)}
}
function artStep(dt){
 const a=s.pour;
 if(a.keys.size){
  const dx=+a.keys.has('ArrowRight')-a.keys.has('ArrowLeft');
  const dy=+a.keys.has('ArrowDown')-a.keys.has('ArrowUp');
  aimAt(a,a.x+dt*34*dx,a.y+dt*34*dy);a.aim=true;
 }
 if(a.held)pourStep(a,dt);
}
function artCue(a){
 if(a.volume>=capacity)return 'Cup full';
 if(!hints)return '';
 if(!a.held)return a.volume?'Pour again or serve':'Hold and drag to pour';
 if(actualHeight(a)>=7)return 'Sweep to cut through';
 return a.flow<=3?'Thin stream':actualHeight(a)>3?'Medium height':'Low pour builds foam';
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
 $('#refill').disabled=!!a.held;
 txt('#refill','Undo');
 txt('#practice span',a.volume?'Serve latte':'Back');
 $('#practice').disabled=!!a.held;
 station.classList.toggle('complete',!!a.volume);
 txt('#artStatus',artCue(a));
 for(const key of ['flow','height']){
  const el=$('#'+key),n=key==='flow'?a.flow:actualHeight(a);
  if(+el.value!==n)el.value=n;
  const label=(key==='flow'?flowLabel(n):heightLabel(n))+' '+n+' of 9';
  if(el.getAttribute('aria-valuetext')!==label)el.setAttribute('aria-valuetext',label);
 }
}
function bindArt(){
 const pad=$('#artPad');
 const point=e=>{
  const r=$('#frame').getBoundingClientRect();
  return [(e.clientX-r.left)*160/r.width,(e.clientY-r.top)*184/r.height];
 };
 for(const key of ['flow','height']){
  const slider=$('#'+key);
  const set=e=>{
   if(!s.pour)return;
   const r=slider.getBoundingClientRect();
   s.pour[key]=limit(1+Math.floor((e.clientX-r.left)*9/r.width),1,9);
   paint();
  };
  slider.oninput=()=>{if(s.pour){s.pour[key]=+slider.value;paint()}};
  slider.onpointerdown=e=>{
   if(e.button!==0)return;
   e.preventDefault();slider.setPointerCapture(e.pointerId);set(e);
  };
  slider.onpointermove=e=>{if(slider.hasPointerCapture(e.pointerId))set(e)};
 }
 pad.oncontextmenu=e=>e.preventDefault();
 pad.onpointerdown=e=>{
  if(e.button!==0||!s.pour||s.pour.held)return;
  const [x,y]=point(e);
  if(Math.hypot(x-CX,y-CY)>53)return;
  pad.setPointerCapture(e.pointerId);
  pad.focus({preventScroll:true});
  artPress(e.pointerId,x,y);paint();
 };
 pad.onpointermove=e=>{
  const a=s.pour;if(!a)return;
  const [x,y]=point(e);
  if(a.held)artMove(e.pointerId,x,y);
  else if(e.pointerType==='mouse'){
   a.aim=Math.hypot(x-CX,y-CY)<50;
   if(a.aim)aimAt(a,x,y);
  }
 };
 pad.onpointerleave=()=>{if(s.pour)s.pour.aim=false};
 pad.onpointerup=e=>{
  artMove(e.pointerId,...point(e));artRelease(e.pointerId);paint();
 };
 pad.onlostpointercapture=pad.onpointercancel=e=>artRelease(e.pointerId);
 pad.addEventListener('wheel',e=>{
  if(!s.pour||!e.deltaY)return;
  if(!s.pour.held&&!e.altKey&&!s.pour.aim)return;
  e.preventDefault();
  const key=e.altKey?'height':'flow';
  s.pour[key]=limit(s.pour[key]-Math.sign(e.deltaY),1,9);paint();
 },{passive:false});
 pad.onkeydown=e=>{
  const a=s.pour;if(!a)return;
  if(e.key.startsWith('Arrow'))a.keys.add(e.key);
  else if(e.key==='Shift')a.lift=true;
  else if(e.key===' '||e.key==='Enter'){if(!e.repeat)artPress('key',a.x,a.y)}
  else if(e.key==='Escape')backFromArt();
  else if(e.key.toLowerCase()==='z')undoPour();
  else if(/^[1-9]$/.test(e.key))a.flow=+e.key;
  else if(['[',']'].includes(e.key))a.height=limit(a.height+(e.key===']'?1:-1),1,9);
  else return;
  e.preventDefault();paint();
 };
 pad.onkeyup=e=>{
  if(!s.pour)return;
  s.pour.keys.delete(e.key);
  if(e.key==='Shift')s.pour.lift=false;
  if(e.key===' '||e.key==='Enter')artRelease('key');
 };
 pad.onclick=e=>{if(e.detail===0&&s.pour){artPress('key',s.pour.x,s.pour.y);artRelease('key');paint()}};
 const stop=()=>{
  const a=s.pour;if(!a)return;
  if(a.held)artRelease(a.held.id);
  a.lift=false;a.keys.clear();
 };
 window.addEventListener('blur',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 pad.onblur=()=>{if(s.pour?.held?.id==='key')stop();else if(s.pour){s.pour.keys.clear();s.pour.lift=false}};
}
function artGuide(){
 const a=s.pour;
 menu('Free pour','Hold and drag in the cup. Release to stop. Slide Flow or Height between pours or with a second finger. The bar shows milk left. For a heart, make a low, wide pool. Raise the jug and sweep from just above the pool through its centre. With a mouse, scroll for flow and hold Shift to lift. With a keyboard, use arrows and Space, 1–9 for flow and [ ] for height.',[
  ['Resume','Keep pouring',()=>$('#artPad').focus({preventScroll:true})],
  ['Fresh cup','Keep milk and settings',()=>startArt(a.fromSteam,a.flow,a.height,a.practice)],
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
 oval(x,y,48,48,espresso,crema,(i,j)=>{
  const r=Math.hypot(i,j),angle=Math.atan2(j,i);
  return .61+.14*Math.sin(angle*3+r*.32)+.17*Math.sin(r*.4+angle)-.4*(r>45);
 });
 // Crema and pinprick bubbles at the rim.
 for(let i=0;i<360;i++){
  const angle=i*Math.PI/180,r=44+Math.cos(3*angle)+Math.sin(angle*5);
  if(Math.cos(angle*4)>.16)dot(x+r*Math.cos(angle),y+r*Math.sin(angle),brass);
 }
 for(let i=0;i<54;i++){
  const angle=i*2.39,r=39+(i*13%8),u=Math.round(x+r*Math.cos(angle)),v=Math.round(y+r*Math.sin(angle));
  if(i%7===0){disc(u,v,1,cocoa);dot(u,v-1,brass)}
  else dot(u,v,i%2?brass:cocoa);
 }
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
function drawSurface(a){
 const fraction=a.volume/capacity;
 for(let j=-48;j<=48;j++){
  const end=Math.floor(Math.sqrt(48*48-j*j));
  for(let i=-end;i<=end;i++){
   const t=threshold(i,j),k=(MID+j*RES)*N+MID+i*RES;
   const v=.7*a.foam[k]+.1*(a.foam[k-1]+a.foam[k+1]+a.foam[k+N]);
   let color;
   if(v>.80)color=t<(v-.80)*5.1?milkWhite:tea;
   else if(v>.55)color=t<(v-.55)*4?tea:brass;
   else if(v>.09)color=t<(v-.09)*2.15?brass:crema;
   else if(t<fraction*.42)color='#da985d';
   if(color)dot(CX+i,CY+j,color);
  }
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
function setting(x,label,value,caption,color,focused){
 const accent=focused?milkWhite:color;
 round(x,1,74,23,black,2);
 letters(label,x+3,4,tea);
 letters(caption.toUpperCase(),x+71-textWidth(caption.toUpperCase()),4,accent);
 for(let i=0;i<9;i++){
  const left=x+2+i*8;
  if(i===value-1){
   rect(left,12,6,10,accent);rect(left+2,14,2,6,black);
  }else field(left,14,6,6,black,i<value?color:tan,i<value?.7:.31);
 }
 if(focused)rect(x+2,23,70,1,accent);
}
function artScene(a){
 if(a.base&&a.paper===paper)c.putImageData(a.base,74,0);
 else{
  field(0,21,160,149,paper,tan,(i,j)=>{
   const grain=.095+.08*Math.sin(j*1.2+Math.sin(i*.045))+.09*Math.cos(j*.32+i*.025);
   return grain*Math.min(1,j*.06,(149-j)*.06);
  });
  artCup(CX,CY);
  a.base=c.getImageData(74,0,160,184);a.paper=paper;
 }
 if(a.volume)drawSurface(a);
 const height=actualHeight(a),h=(height-1)/8;
 const x=Math.round(a.x),y=Math.round(a.y);
 if(a.held){
  const u=x+10+Math.round(h*16),v=y-6-Math.round(h*15);
  const stream=Math.max(1,Math.round((1+a.flow*.4)*(1-h*.62)));
  line(x,y,u,v,milkWhite,stream);
  artJug(u,v,true,a.volume/capacity);
 }else if(a.volume<capacity){
  if(!a.strokes&&!a.aim)artJug(109,71,false,0);
  if(a.aim){
   const r=Math.max(2,Math.round((2+a.flow*.55)*(1-h*.68)));
   for(let i=0;i<16;i++){
    const angle=i*Math.PI/8;
    dot(x+Math.cos(angle)*r,y+Math.sin(angle)*r,milkWhite);
   }
   dot(x,y,black);
  }
 }
 setting(3,'FLOW',a.flow,flowLabel(a.flow),orange,$('#flow').matches(':focus-visible'));
 setting(83,'HEIGHT',height,heightLabel(height),blue,$('#height').matches(':focus-visible'));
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

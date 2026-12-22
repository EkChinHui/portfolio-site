// The shot monitor is a second display on the counter: beside the Silvia, or
// below it on a phone. It is drawn in the scene, with clear buttons laid on top.
const roomy=matchMedia('(min-width:600px)');
// Everything is placed as [x, y, width, height], on the grid of the scene.
const plans={
 beside:{size:[420,H],panel:[262,5,154,161],title:[268,9],
  tabs:[[266,18,47,15],[315,18,39,15],[356,18,56,15]],
  chart:[278,37,133,46],numbers:[97,269,304,342,380],
  message:[269,124,141],next:[266,149,115,14],speed:[383,149,29,14]},
 below:{size:[W,370],panel:[3,192,254,175],
  message:[10,199,154],next:[170,197,82,27],
  tabs:[[8,233,60,19],[70,233,56,19],[128,233,62,19]],speed:[194,233,58,19],
  chart:[21,261,230,60],numbers:[336,12,74,136,198]}
};
const closeup=()=>milkGame()||!!s.pour;
const plan=()=>roomy.matches?plans.beside:plans.below;
const viewSize=()=>closeup()?[W,H]:plan().size;
let lit='',laid='';
// The scene keeps its own share of a larger canvas, so its objects stay put.
function placeMonitor(){
 const [w,h]=viewSize(),key=w+' '+h;
 if(laid===key)return;
 laid=key;
 const share=(v,of)=>v/of*100+'%',objects=$('#objects').style;
 objects.width=share(W,w);objects.height=share(H,h);
 $('#monitor').hidden=closeup();
 if(closeup())return;
 const {tabs,next,speed}=plan();
 [...$('#profiles').children,$('#next'),$('#speed')].forEach((el,i)=>{
  // Fingers get a little more room than the button that is drawn.
  const [x,y,bw,bh]=[...tabs,next,speed][i],pad=((w===W?32:23)-bh)/2;
  el.style.cssText='left:'+share(x-1,w)+';top:'+share(y-pad,h)+';width:'+share(bw+2,w)+';height:'+share(bh+2*pad,h);
 });
}
function bindMonitor(){
 profiles.forEach((p,i)=>{
  const b=document.createElement('button');b.className='hit';
  b.setAttribute('aria-label',p.name+', '+p.target+' g');
  b.onclick=()=>fire('screen',i);$('#profiles').append(b);
 });
 $('#next').onclick=()=>fire(suggest()[0]);
 $('#speed').onclick=()=>{speed=speed===3?1:3;paint()};
 for(const b of $('#monitor').querySelectorAll('button')){
  b.onpointerenter=e=>{if(e.pointerType==='mouse')lit=b};
  b.onpointerleave=()=>{lit=''};
 }
 roomy.onchange=()=>paint();
}
// The same facts for screen readers, which cannot see the canvas.
function readMonitor(label,ready){
 const name=(el,value)=>{if(el.getAttribute('aria-label')!==value)el.setAttribute('aria-label',value)};
 name($('#next'),label);$('#next').disabled=!ready;
 name($('#speed'),speed+' times speed');
 [...$('#profiles').children].forEach((b,i)=>{
  if(b.getAttribute('aria-pressed')!==String(i===s.profile))b.setAttribute('aria-pressed',i===s.profile);
 });
 txt('#temp',Math.round(s.temp)+' °C');txt('#bar',s.bar.toFixed(1)+' bar');
 txt('#time',s.time.toFixed(1)+' s');txt('#weight',s.yield.toFixed(1)+' g');
}
function wrap(str,width){
 const lines=[''];
 for(const word of str.split(' ')){
  const next=(lines.at(-1)+' '+word).trim();
  if(textWidth(next)>width&&lines.at(-1))lines.push(word);else lines[lines.length-1]=next;
 }
 return lines;
}
function tag([x,y,w,h],label,el,fill,color){
 // The one under the mouse or the keyboard gets a bright edge.
 if((el===lit||el.matches(':focus-visible'))&&!el.disabled)round(x-1,y-1,w+2,h+2,milkWhite,3);
 round(x,y,w,h,fill,2);
 letters(label,x+Math.round((w-textWidth(label))/2),y+Math.floor((h-6)/2),color);
}
function drawChart([x,y,w,h]){
 const across=t=>x+Math.round(t*(w-1)/40),up=bar=>y+h-1-Math.round(bar*(h-1)/12);
 rect(x,y,w,h,'#2a1d17');
 for(let bar=0;bar<=12;bar+=3){
  for(let i=0;i<w;i+=3)dot(x+i,up(bar),grey);
  letters(String(bar),x-2-textWidth(String(bar)),Math.min(up(bar)-2,y+h-6),tan);
 }
 for(let t=0;t<=40;t+=10){
  for(let j=0;j<h;j+=3)dot(across(t),y+j,grey);
  const label=t+'S';
  letters(label,Math.min(across(t)-(t?Math.round(textWidth(label)/2):0),x+w-textWidth(label)),y+h+3,tan);
 }
 // Dashed target over a light fill, then the shot itself.
 let last;
 for(let i=0;i<w;i++){
  const v=up(pressureTarget(i*40/(w-1)));
  field(x+i,v,1,y+h-v,null,brass,.15);
  if(last===undefined||Math.abs(v-last)>1||i%5<3)rect(x+i,Math.min(v,last??v),1,Math.abs(v-(last??v))+1,tea);
  last=v;
 }
 const at=i=>[across(i/4),up(s.samples[i])-1];
 for(let i=1;i<s.samples.length;i++)line(...at(i-1),...at(i),orange,2);
 if(s.phase==='brew'&&s.samples.length){
  const [u,v]=at(s.samples.length-1);
  rect(u-1,v-1,4,4,black);rect(u,v,2,2,milkWhite);
 }
}
function drawMonitor(text,label){
 const {panel:[x,y,w,h],title,tabs,chart,numbers,message,next,speed:fast}=plan();
 // A black display with a thin steel edge, on two feet when it stands.
 if(title)for(const i of [18,w-32]){rect(x+i,y+h,14,2,black);rect(x+i,y+h+1,14,1,tan)}
 round(x-1,y-1,w+2,h+2,tan,4);round(x,y,w,h,black,3);
 if(title)letters('SHOT MONITOR',...title,tan);
 profiles.forEach((p,i)=>tag(tabs[i],p.name.toUpperCase(),$('#profiles').children[i],i===s.profile?orange:grey,i===s.profile?black:tea));
 drawChart(chart);
 const [ny,...columns]=numbers;
 [[Math.round(s.temp)+(title?'':'°'),'BOILER'],[s.bar.toFixed(1),'BAR'],[s.time.toFixed(1),'SEC'],[s.yield.toFixed(1),'GRAMS']].forEach(([value,unit],i)=>{
  letters(value,columns[i],ny,milkWhite,2);letters(unit,columns[i],ny+15,tan);
 });
 const [mx,my,mw]=message,ready=!$('#next').disabled;
 wrap(text.toUpperCase(),mw).forEach((row,i)=>letters(row,mx,my+i*(title?8:9),tea));
 tag(next,label.toUpperCase(),$('#next'),ready?orange:grey,ready?black:tea);
 tag(fast,title?speed+'X':speed+'X SPEED',$('#speed'),grey,speed>1?brass:tea);
}

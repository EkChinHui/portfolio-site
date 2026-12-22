// The scene: a window, a grow shelf and a desk, with every plant in its place.
// Pick a plant to read about it. A light breeze moves the leaves.
const $=s=>document.querySelector(s);
let c=null; // the 2D context that the helpers in pixels.js draw on

// In the order the keyboard visits them. `parts` are the drawings in plants.js.
const PLANTS=[
 {name:'Jacaranda',line:'The trunks wind round each other. Full-grown ones flower purple.',parts:['jacaranda']},
 {name:'Bottle tree',line:'It saves water in its swollen base.',parts:['bottle']},
 {name:'Avocado',line:'I grew this one from a seed.',parts:['avocado']},
 {name:'Moss jar',line:'The lid keeps the air damp, so the moss nearly waters itself.',parts:['jar']},
 {name:'Staghorn ferns',line:'They grow on trees in the wild, so these two live on boards.',parts:['staghornA','staghornB']},
 {name:'Monstera',line:'It climbs the pole, and its leaves split more as it grows.',parts:['monstera']},
 {name:'Golden Hahnii',line:'A short snake plant that grows in a rosette. I have three.',parts:['hahnii','hahniiA','hahniiB']},
 {name:'Euphorbia hedyotoides',line:'A thin, twisty shrub from the dry forests of Madagascar.',parts:['desert']},
 {name:'Moss bowl',line:'A tiny hillside in a bowl.',parts:['moss']},
 {name:'Purple shamrock',line:'Each leaf is three triangles that fold down at night.',parts:['oxalis']},
 {name:'Fukurokuryuzinboku and white ghost',line:'They share a pot, but only the green one is a true cactus.',parts:['columns']},
 {name:'Alocasia',line:'Big veined leaves on a shaggy little trunk.',parts:['alocasia']},
 {name:'Climbing Hoya',line:'Its long shoots feel around for something to twine on.',parts:['hoyaVine']},
 {name:'Broad-leaved Hoya',line:'My other Hoya. Its thick leaves hold water.',parts:['hoyaBroad']},
 {name:'Dorstenia foetida',line:'Its little sun-shaped flowers fling their seeds when ripe.',parts:['rosette']},
 {name:'Everfresh',line:'Its leaves fold up at night and open again in the morning.',parts:['everfresh','sprout']},
];
const INTRO={name:'My plants',line:'Pick one to see what it is.'};

// Three bays, each with its own floor line. They stand side by side, or with
// the shelf below the other two on a phone. Parts are listed back to front as
// [drawing, x, y], with y up from the floor. The zoom is how many canvas pixels
// make one scene pixel, so that lettering can be half as big again on a phone.
const TALL=204;
const roomy=matchMedia('(min-width:720px)');
const plans={
 beside:{size:[524,232],zoom:1,sill:[2,TALL],shelf:[152,TALL,240],desk:[393,TALL],sign:[4,211,516,18]},
 below:{size:[284,474],zoom:2,sill:[2,TALL],desk:[153,TALL],sign:[4,212,276,48],shelf:[6,470,272]},
};
const plan=()=>roomy.matches?plans.beside:plans.below;
const BAYS={
 sill:[['jacaranda',40,-46],['jar',131,-46],['bottle',75,-40],['avocado',106,-37]],
 shelf:[['staghornA',.2,-134],['staghornB',.8,-129],['monstera',.5,-121],['hahniiA',.1,-31],['moss',.45,-31],['hahniiB',.205,-27],['hahnii',.67,-30],['alocasia',.865,-22],['desert',.325,-17],['oxalis',.56,-16],['columns',.75,-15]],
 desk:[['everfresh',93,-3],['hoyaVine',28,-44],['hoyaBroad',47,-41],['rosette',70,-38],['sprout',117,0]],
};
let places=[];
function arrange(){
 const now=plan();places=[];
 for(const bay of ['sill','desk','shelf']){
  const [x,y,w]=now[bay];
  for(const [part,u,v] of BAYS[bay])places.push({part,x:Math.round(x+(w?u*w:u)),y:y+v,plant:PLANTS.findIndex(p=>p.parts.includes(part))});
 }
}

// Each drawing is made once per step of the breeze, then kept.
const STEPS=[-1,-.5,0,.5,1],made=new Map();
function picture(part,step){
 const key=part+step;
 if(made.has(key))return made.get(key);
 px=new Uint32Array(SHEET.w*SHEET.h);breeze=STEPS[step];gust=null;draw[part]();
 let l=SHEET.w,t=SHEET.h,r=0,b=0;
 px.forEach((v,i)=>{if(v){const x=i%SHEET.w,y=i/SHEET.w|0;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}});
 // Leave room all round for the outline.
 l-=4;t-=4;r+=5;b+=5;
 const w=r-l,h=b-t,data=new ImageData(w,h),on=new Uint32Array(data.data.buffer);
 for(let y=Math.max(0,-t);y<h;y++)for(let x=Math.max(0,-l);x<w;x++)if(x+l<SHEET.w)on[y*w+x]=px[(y+t)*SHEET.w+x+l]||0;
 const pic={x:l-SHEET.x,y:t-SHEET.y,w,h,on,canvas:toCanvas(data)};
 made.set(key,pic);
 return pic;
}
function toCanvas(data){
 const k=document.createElement('canvas');k.width=data.width;k.height=data.height;
 k.getContext('2d').putImageData(data,0,0);
 return k;
}
// A line round the whole plant. Gaps between leaves count as part of it, so it
// follows the shape instead of filling every nook.
function outline(pic){
 if(pic.ring)return pic.ring;
 const {w,h,on}=pic,data=new ImageData(w,h),edge=new Uint32Array(data.data.buffer);
 const near=(from,want,reach)=>{
  const to=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!!from[y*w+x]===want)
   for(let j=Math.max(0,y-reach);j<=Math.min(h-1,y+reach);j++)for(let i=Math.max(0,x-reach);i<=Math.min(w-1,x+reach);i++)to[j*w+i]=1;
  return to;
 };
 // Swell the shape, find what is still outside it, then shrink it back.
 const fat=near(on,true,2),out=new Uint8Array(w*h),todo=[0];out[0]=1;
 while(todo.length){
  const i=todo.pop(),x=i%w;
  for(const n of [x&&i-1,x<w-1&&i+1,i-w,i+w])if(n>0&&n<w*h&&!out[n]&&!fat[n]){out[n]=1;todo.push(n)}
 }
 const outside=near(out,true,2);
 for(let i=0;i<w*h;i++)if(outside[i]&&!on[i]&&[i-1,i+1,i-w,i+w].some(n=>outside[n]===0))edge[i]=0xff4e8ae7;
 return pic.ring=toCanvas(data);
}

const cream='#fbf1c7',pink='#d3869b',glow='#e8c9a0';
const room=document.createElement('canvas');
// Everything that stands still, drawn again only for a new theme or layout.
function drawRoom(){
 const now=plan(),light=document.documentElement.classList.contains('light');
 [room.width,room.height]=now.size;
 c=room.getContext('2d');rect(0,0,...now.size,paper);
 window_(now.sill[0]+6,now.sill[1]-200,136,122,2,light);
 window_(now.desk[0]+8,now.desk[1]-200,118,106,2,light);
 cabinet(...now.sill);desk(...now.desk);shelf(...now.shelf,light);
 for(const y of new Set([now.sill[1],now.shelf[1]])){rect(0,y,now.size[0],1,tan);field(0,y+1,now.size[0],5,null,orange,(i,j)=>Math.sin(Math.PI*i/now.size[0])*(.4-j*.08))}
}
function window_(x,y,w,h,panes,light){
 // Sky, paler towards the bottom.
 field(x,y,w,h,light?'#e9e6c4':'#2b3032',blue,(i,j)=>light?.5-.42*j/h:.26-.24*j/h);
 const frame=light?'#bdae93':'#665c54',low=light?'#928374':'#45403b';
 for(let i=0;i<=panes;i++){const u=x-2+Math.round(i*(w-1)/panes);rect(u,y-2,5,h+4,frame);rect(u+4,y-2,1,h+4,low)}
 rect(x-2,y-2,w+5,4,frame);rect(x-2,y+1,w+5,1,low);
 rect(x-5,y+h-1,w+11,5,frame);rect(x-5,y+h+3,w+11,1,low);
}
function cabinet(x,y){
 rect(x,y-52,148,16,'#24211f');field(x,y-52,148,16,null,grey,(i,j)=>.12+.03*j);rect(x,y-52,148,1,grey);
 rect(x,y-36,148,36,black);rect(x,y-36,148,1,tan);
 field(x+1,y-34,146,33,null,grey,(i,j)=>.16-.004*j);
 rect(x+73,y-33,1,32,grey);for(const u of [66,79])rect(x+u,y-24,2,8,tan);
}
function desk(x,y){
 const w=88;
 for(const u of [4,w-9]){rect(x+u,y-32,5,32,'#6e3c22');rect(x+u,y-32,1,32,'#b4623a')}
 rect(x,y-49,w,13,'#8b4a2b');field(x,y-49,w,13,null,orange,(i,j)=>.24+.16*Math.sin(j*1.3+Math.sin(i*.09)*2));
 rect(x,y-36,w,5,'#6e3c22');rect(x,y-36,w,1,orange);
}
function shelf(x,y,w,light){
 const wire=light?'#d5c4a1':'#45403b',lit=light?'#c3af95':'#7c6f64',top=y-122,deck=y-33;
 const lamps=[x+w*.27,x+w*.73],half=Math.round(w*.2);
 const near=(u,v)=>Math.max(...lamps.map(l=>clamp(1.1-Math.hypot((u-l)/60,(v-top-14)/70),0,1)));
 // The wall behind: crossed braces, a wire grid and the light under each cloth.
 for(const s of [-1,1])for(let v=top+10;v<deck;v++){const u=Math.round(x+w/2+s*(v-(top+deck)/2)*1.3);rect(u-2,v,6,1,light?'#cbb894':'#1c1b1a')}
 for(let v=top+18;v<deck;v++)for(let u=x+22;u<=x+w-22;u++)if((u-x)%11===0||(v-top)%11===7)dot(u,v,threshold(u,v)<near(u,v)?lit:wire);
 for(let v=top+10;v<deck;v++)for(let u=x+8;u<x+w-8;u++){
  let n=0;
  for(const l of lamps){const d=Math.max(0,Math.abs(u-l)-half*.8-(v-top)*.2);n=Math.max(n,(.05+.34*Math.exp(-(v-top-10)/15))*Math.exp(-d*d/420))}
  if(threshold(u,v)<n)dot(u,v,threshold(u+3,v+5)<1.5-(v-top)/24?(light?'#d8a657':glow):pink);
 }
 // A bar of light over the ferns.
 rect(x+24,y-202,w-48,3,black);rect(x+28,y-199,w-56,2,light?'#fff8e0':cream);rect(x+28,y-197,w-56,1,light?brass:glow);
 field(x+28,y-196,w-56,40,null,light?'#d8a657':glow,(i,j)=>.36*Math.exp(-j/9)-.006);
 // Posts, the beam and its two cloths, then the shelf itself.
 for(const u of [x,x+w-8]){rect(u,top,8,122,black);rect(u,top,1,122,tan);rect(u+7,top,1,122,grey);for(let v=top+14;v<deck;v+=14)rect(u+3,v,2,4,grey)}
 rect(x-2,top,w+4,10,black);rect(x-2,top,w+4,1,tan);rect(x-2,top+9,w+4,1,grey);field(x,top+2,w,6,null,grey,.22);
 for(const l of lamps)for(let u=-half;u<=half;u++){
  const drop=Math.round(3+8*(1-(u/half)**2)),X=Math.round(l+u);
  for(let j=0;j<drop;j++)dot(X,top+10+j,threshold(X,j)<.9-1.05*j/drop+.2*(1-(u/half)**2)?(light?'#fff8e0':cream):threshold(X+3,j+5)<.7?'#f0c9c0':pink);
  dot(X,top+10+drop,light?'#a8627a':pink);
 }
 rect(x-2,deck,w+4,22,'#24211f');field(x-2,deck,w+4,22,null,pink,(i,j)=>.2*near(x+i,top+40)+.012*j);rect(x-2,deck,w+4,1,grey);
 rect(x-2,deck+22,w+4,7,black);rect(x-2,deck+22,w+4,1,tan);rect(x-2,deck+28,w+4,1,grey);
}

const canvas=$('#garden'),view=canvas.getContext('2d');
let chosen=-1,clock=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,shown='';
const stepOf=(place,i)=>paused&&!clock?2:Math.round(2+2*Math.sin(clock*1.3-place.x*.018+i*.4)*(.65+.35*Math.sin(clock*.37)));
function paint(force){
 const steps=places.map(stepOf),key=steps.join('');
 if(key===shown&&!force)return;
 shown=key;view.drawImage(room,0,0);
 places.forEach((place,i)=>{
  const p=picture(place.part,steps[i]);
  view.drawImage(p.canvas,place.x+p.x,place.y+p.y);
  if(place.plant===chosen)view.drawImage(outline(p),place.x+p.x,place.y+p.y);
 });
 drawSign();
}
function drawSign(){
 const {name,line}=PLANTS[chosen]||INTRO,[x,y,w,h]=plan().sign,title=name.toUpperCase();
 c=view;round(x-1,y-1,w+2,h+2,tan,3);round(x,y,w,h,black,2);
 letters(title,x+8,y+6,orange,plan().zoom<2?1:1.5);
 if(plan().zoom<2)letters(line.toUpperCase(),x+18+textWidth(title),y+6,tea);
 else wrap(line.toUpperCase(),(w-16)/1.5).forEach((row,i)=>letters(row,x+8,y+20+i*13,tea,1.5));
}

// Which plant is at a point of the scene, or the closest one within reach.
function find(x,y){
 let best=-1,gap=7;
 for(let i=places.length-1;i>=0;i--){
  const place=places[i],p=picture(place.part,2),u=Math.floor(x)-place.x-p.x,v=Math.floor(y)-place.y-p.y;
  for(let j=Math.max(0,v-6);j<=Math.min(p.h-1,v+6);j++)for(let k=Math.max(0,u-6);k<=Math.min(p.w-1,u+6);k++){
   if(!p.on[j*p.w+k])continue;
   const d=Math.hypot(j-v,k-u);
   if(d<gap){gap=d;best=place.plant}
  }
  if(gap<1)break;
 }
 return best;
}
function choose(i){
 chosen=i;
 const {name,line}=PLANTS[i];
 $('#message').textContent=`${name}. ${line}`;
 [...$('#plants').children].forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
 paint(true);
}
$('#plants').append(...PLANTS.map((plant,i)=>{
 const b=document.createElement('button');
 b.className='hit';b.setAttribute('aria-label',plant.name);b.setAttribute('aria-pressed',false);
 b.onfocus=()=>{if(b.matches(':focus-visible'))choose(i)};
 return b;
}));
// The buttons overlap, so a click goes by the pixel under it. A click from the
// keyboard or a screen reader has no position and means the button itself.
$('#scene').onclick=e=>{
 const own=[...$('#plants').children].indexOf(e.target),box=canvas.getBoundingClientRect(),[w,h]=plan().size;
 const hit=e.detail?find((e.clientX-box.left)*w/box.width,(e.clientY-box.top)*h/box.height):-1;
 if(hit>=0||own>=0)choose(hit>=0?hit:own);
};
function layOut(){
 const {size:[w,h],zoom}=plan();
 canvas.width=w*zoom;canvas.height=h*zoom;view.scale(zoom,zoom);view.imageSmoothingEnabled=false;
 arrange();drawRoom();
 PLANTS.forEach((plant,i)=>{
  const boxes=places.filter(p=>p.plant===i).map(p=>{const q=picture(p.part,2);return [p.x+q.x,p.y+q.y,p.x+q.x+q.w,p.y+q.y+q.h]});
  const l=Math.min(...boxes.map(b=>b[0])),t=Math.min(...boxes.map(b=>b[1])),r=Math.max(...boxes.map(b=>b[2])),b=Math.max(...boxes.map(b=>b[3]));
  $('#plants').children[i].style.cssText=`left:${l/w*100}%;top:${t/h*100}%;width:${(r-l)/w*100}%;height:${(b-t)/h*100}%`;
 });
 paint(true);
}
roomy.onchange=layOut;

const sun=$('#theme').innerHTML,pauseIcon=$('#motion').innerHTML;
function themeIcon(){
 const light=document.documentElement.classList.contains('light');
 $('#theme').innerHTML=light?'<svg viewBox="0 0 24 24"><path d="M21 13A9 9 0 0111 3a9 9 0 1010 10Z"/></svg>':sun;
 $('#theme').setAttribute('aria-label',light?'Dark theme':'Light theme');
}
$('#theme').onclick=()=>{
 const light=document.documentElement.classList.toggle('light');
 try{localStorage.setItem('theme',light?'light':'dark')}catch{}
 themeIcon();inks();drawRoom();paint(true);
};
function motionIcon(){
 $('#motion').innerHTML=paused?'<svg viewBox="0 0 24 24"><path d="M7 4v16l12-8Z" fill="currentColor"/></svg>':pauseIcon;
 $('#motion').setAttribute('aria-label',paused?'Resume the breeze':'Pause the breeze');
}
$('#motion').onclick=()=>{paused=!paused;motionIcon()};

let last=0,banded=0;
function frame(now){
 const dt=Math.min(.1,(now-last)/1000);last=now;
 if(!paused){
  clock+=dt;paint();
  if(now-banded>80){banded=now;drawBand(clock)}
 }
 requestAnimationFrame(frame);
}
inks();themeIcon();motionIcon();layOut();drawBand(0);requestAnimationFrame(frame);

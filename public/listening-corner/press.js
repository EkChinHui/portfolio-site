// The pressing plant: a worker that plays the songs on small synthesised
// instruments and returns each one as finished audio, ready to cut into a side.
if(typeof importScripts==='function')importScripts('songs.js');
const RATE=32000,TAU=2*Math.PI;
const hertz=m=>440*2**((m-69)/12);
function seeded(seed){
 return ()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
}
// Every instrument fills one note into a scratch buffer. The mixer places it.
const note=new Float32Array(RATE*9);
const samples=s=>Math.min(note.length,Math.ceil(s*RATE));
// A decaying partial, worked out without calling sin for every sample.
function partial(f,amp,fast,slow,n,mix=.6){
 if(f>RATE*.42)return;
 const k=2*Math.cos(TAU*f/RATE),da=Math.exp(-1/(fast*RATE)),db=Math.exp(-1/(slow*RATE));
 let y1=0,y2=-Math.sin(TAU*f/RATE),a=amp*mix,b=amp*(1-mix);
 for(let i=0;i<n;i++){const y=k*y1-y2;y2=y1;y1=y;note[i]+=y*(a+b);a*=da;b*=db}
}
function shape(n,attack,hold,release){
 const up=Math.max(1,attack*RATE|0),off=Math.min(n,hold*RATE|0),down=Math.exp(-1/(release*RATE));
 for(let i=0;i<up&&i<n;i++)note[i]*=.5-.5*Math.cos(Math.PI*i/up);
 let g=1;for(let i=off;i<n;i++){note[i]*=g;g*=down}
 // No note ends on a step.
 for(let i=0;i<200&&i<n;i++)note[n-1-i]*=i/200;
}
const instruments={
 // A narrow pulse with the top end rolled off. Build just the audible
 // harmonics so the higher notes don't fold back into the melody.
 pulse(m,long,loud){
  const f=hertz(m),n=samples(long+.3);
  for(let k=1;k*f<7500;k++){
   const level=.29*loud*Math.sin(k*Math.PI/4)/k/(1+(k*f/2900)**2);
   partial(k*f,level,.12,2.4/k,n,.35);
  }
  shape(n,.006,long*.9,.055);return n;
 },
 // A 32-step, 4-bit triangle through a soft low-pass filter.
 triangle(m,long,loud){
  const step=hertz(m)/RATE,n=samples(long+.4);
  let phase=0,low=0;
  for(let i=0;i<n;i++){
   const index=phase*32|0;
   low+=.38*((index<16?index:31-index)/7.5-1-low);
   note[i]=.38*loud*low*(.55+.45*Math.exp(-i/(RATE*.23)));
   phase+=step;if(phase>=1)phase--;
  }
  shape(n,.012,long*.94,.08);return n;
 },
 // Felt between hammer and string: soft top, long warm middle.
 piano(m,long,loud,random){
  const f=hertz(m),n=samples(Math.min(long+.6,7)),life=2.6*(262/f)**.55,stiff=.00028*(f/262)**1.1;
  for(let k=1;k<=12&&k*f<9000;k++){
   const amp=.5*loud*k**-1.05*Math.exp(-(k-1)*(.42-.3*loud))*(.3+Math.abs(Math.sin(k*Math.PI*.137))),g=k*f*Math.sqrt(1+stiff*k*k);
   partial(g,amp*.72,life*.3/(1+.3*k),life/(1+.32*(k-1)),n);
   if(k<4)partial(g*1.0007,amp*.4,life*.5,life*1.15/k,n);
  }
  let low=0;for(let i=0;i<900;i++){low+=.16*((random()*2-1)-low);note[i]+=low*loud*.16*Math.exp(-i/160)}
  shape(n,.005,long,.11);return n;
 },
 tines(m,long,loud){
  const f=hertz(m),n=samples(Math.min(long+.7,5));
  for(let i=0;i<n;i++){
   const t=i/RATE,bend=1.5*loud*Math.exp(-t*3.2)+.25,bell=.22*loud*Math.exp(-t*11);
   note[i]=.42*loud*Math.exp(-t*(.75+f/900))*(Math.sin(TAU*f*t+bend*Math.sin(TAU*f*t))+bell*Math.sin(TAU*f*7*t));
  }
  shape(n,.004,long,.16);return n;
 },
 vibes(m,long,loud){
  const f=hertz(m),n=samples(Math.min(long+1.4,6));
  partial(f,.5*loud,1.2,2.4,n);partial(f*4,.13*loud,.3,.8,n);partial(f*9.8,.035*loud,.05,.12,n);
  for(let i=0;i<n;i++)note[i]*=1-.2*(.5+.5*Math.sin(TAU*4.3*i/RATE));
  shape(n,.003,long+.5,.4);return n;
 },
 celesta(m,long,loud){
  const f=hertz(m),n=samples(Math.min(long+1,3));
  partial(f,.36*loud,.35,.95,n);partial(f*2.01,.06*loud,.2,.5,n);partial(f*3.98,.05*loud,.06,.2,n);
  shape(n,.002,long+.5,.3);return n;
 },
 // A plucked string, its loop tuned to a fraction of a sample.
 guitar(m,long,loud,random){
  const f=hertz(m),n=samples(Math.min(long+.35,4)),size=RATE/f-.5,whole=Math.floor(size-.2),part=size-whole;
  const tune=(1-part)/(1+part),line=new Float32Array(whole),keep=Math.exp(-6.9/(f*(3.4*(196/f)**.4)));
  // Two passes of smoothing stand in for a fingertip.
  // Going round twice makes the ends of the loop meet.
  let a=0,b=0;const tip=.15+.22*loud,raw=line.map(()=>random()*2-1);
  for(let i=0;i<2*whole;i++){a+=tip*(raw[i%whole]-a);b+=tip*(a-b);line[i%whole]=b}
  const level=.3/Math.sqrt(line.reduce((e,v)=>e+v*v,0)/whole);for(let i=0;i<whole;i++)line[i]*=level;
  const pick=Math.max(1,whole*.21|0),pluck=line.map((v,i)=>v-line[(i+whole-pick)%whole]);line.set(pluck);
  let mean=0;for(const v of line)mean+=v/whole;for(let i=0;i<whole;i++)line[i]-=mean;
  let last=0,x1=0,y1=0;
  for(let i=0,j=0;i<n;i++,j=(j+1)%whole){
   const out=line[j],x=keep*.5*(out+last);last=out;
   const y=tune*x+x1-tune*y1;x1=x;y1=y;line[j]=y;note[i]=out*loud*.95;
  }
  shape(n,.003,long,.07);return n;
 },
 bass(m,long,loud){
  const f=hertz(m),n=samples(Math.min(long+.25,4));
  partial(f,.62*loud,.5,1.7,n);partial(2*f,.26*loud,.25,.8,n);partial(3*f,.09*loud,.12,.35,n);partial(5*f,.025*loud,.04,.1,n);
  shape(n,.007,long,.06);return n;
 },
 // Three slightly detuned players per part, swelling in.
 strings(m,long,loud,random){
  const f=hertz(m),n=samples(Math.min(long+.9,8.5)),shine=Math.min(.45,TAU*(700+2.1*f)/RATE);
  for(const cents of [-6,1,7]){
   let p=random(),a=0,b=0;const rate=4.7+random()*.8,start=random()*TAU,g=f*2**(cents/1200)/RATE;
   for(let i=0;i<n;i++){
    const t=i/RATE,step=g*(1+.0032*Math.min(1,t*.8)*Math.sin(TAU*rate*t+start));
    p+=step;if(p>=1)p--;
    let saw=2*p-1;
    if(p<step){const u=p/step;saw-=u+u-u*u-1}else if(p>1-step){const u=(p-1)/step;saw-=u*u+u+u+1}
    a+=shine*(saw-a);b+=shine*(a-b);note[i]+=b*.13*loud;
   }
  }
  shape(n,.42,long,.28);return n;
 },
 // One player, close by: the bow bites, then the vibrato opens.
 cello(m,long,loud,random){
  const f=hertz(m),n=samples(Math.min(long+.4,7)),shine=Math.min(.4,TAU*(850+1.6*f)/RATE),start=random()*TAU;
  let p=random(),a=0,b=0,air=0;
  for(let i=0;i<n;i++){
   const t=i/RATE,step=f*(1+.0042*Math.min(1,Math.max(0,t-.18)*2.4)*Math.sin(TAU*5.2*t+start))/RATE;
   p+=step;if(p>=1)p--;
   let saw=2*p-1;
   if(p<step){const u=p/step;saw-=u+u-u*u-1}else if(p>1-step){const u=(p-1)/step;saw-=u*u+u+u+1}
   a+=shine*(saw-a);b+=shine*(a-b);air+=.12*((random()*2-1)-air);
   note[i]=loud*(.44*b+.02*air)*(.84+.16*Math.sin(Math.PI*Math.min(1,t/long)));
  }
  shape(n,.065,long,.11);return n;
 },
 harp(m,long,loud){
  const f=hertz(m),n=samples(Math.min(long+1.3,6)),life=1.9*(262/f)**.5;
  partial(f,.44*loud,life*.4,life,n);partial(2*f,.2*loud,life*.25,life*.6,n);partial(3*f,.09*loud,life*.12,life*.35,n);partial(4*f,.04*loud,life*.06,life*.2,n);
  shape(n,.002,long+.7,.4);return n;
 },
 // A breathy clarinet: mostly odd partials.
 reed(m,long,loud,random){return blown(m,long,loud,random,[1,.05,.34,.03,.1,.01,.03],.055,.012)},
 flute(m,long,loud,random){return blown(m,long,loud,random,[1,.24,.07,.02],.07,.03)},
 kick(m,long,loud){
  const n=samples(.3);
  for(let i=0,p=0;i<n;i++){const t=i/RATE;p+=(46+58*Math.exp(-t*34))/RATE;note[i]=.8*loud*Math.sin(TAU*p)*Math.exp(-t*14)}
  shape(n,.003,.2,.03);return n;
 },
 brush(m,long,loud,random){return hiss(.16,loud*.2,random,.35,.12,t=>Math.exp(-t*26))},
 swish(m,long,loud,random){return hiss(Math.min(1.1,long*.9),loud*.075,random,.3,.1,(t,d)=>Math.sin(Math.PI*t/d)**2)},
 shaker(m,long,loud,random){return hiss(.09,loud*.17,random,.62,.3,(t,d)=>Math.sin(Math.PI*t/d)**2)}
};
function blown(m,long,loud,random,mix,attack,air){
 const f=hertz(m),n=samples(Math.min(long+.25,7)),start=random()*TAU;
 let p=0,low=0,low2=0;
 for(let i=0;i<n;i++){
  const t=i/RATE,breath=1-Math.exp(-t*5);
  p+=TAU*f*(1+.0042*Math.min(1,Math.max(0,t-.25)*2)*Math.sin(TAU*4.9*t+start))/RATE;
  let y=0;for(let k=0;k<mix.length;k++)y+=mix[k]*Math.sin((k+1)*p)*(k?breath:1);
  const w=random()*2-1;low+=.3*(w-low);low2+=.06*(low-low2);
  note[i]=loud*(.27*y+air*(low-low2)*2);
 }
 shape(n,attack,long,.07);return n;
}
function hiss(d,loud,random,high,low,env){
 const n=samples(d);let a=0,b=0;
 for(let i=0;i<n;i++){const w=random()*2-1;a+=high*(w-a);b+=low*(a-b);note[i]=(a-b)*loud*4*env(i/RATE,d)}
 shape(n,.002,d,.01);return n;
}
const send={pulse:.21,triangle:.32,cello:.34,harp:.36,piano:.24,tines:.2,vibes:.34,celesta:.36,guitar:.2,bass:.04,strings:.38,reed:.3,flute:.34,kick:.03,brush:.12,swish:.1,shaker:.1};
// A small wooden room: eight damped combs and four allpasses a side.
function room(input,out,spread){
 const combs=[809,862,927,984,1031,1082,1130,1173].map(n=>({line:new Float32Array(n+spread),i:0,low:0}));
 const passes=[403,320,247,163].map(n=>({line:new Float32Array(n+spread),i:0}));
 for(let i=0;i<input.length;i++){
  const x=input[i]*.03;let y=0;
  for(const q of combs){const v=q.line[q.i];y+=v;q.low+=.62*(v-q.low);q.line[q.i]=x+q.low*.85;if(++q.i===q.line.length)q.i=0}
  for(const q of passes){const v=q.line[q.i],u=y+v*.5;q.line[q.i]=u;y=v-u*.5;if(++q.i===q.line.length)q.i=0}
  out[i]+=y*3;
 }
}
// Loudness in fifty steps a second, for the meters and the look of the groove.
const LEVELS=50;
function press(song,seed){
 const random=seeded(seed),n=Math.ceil(songSeconds(song)*RATE);
 const L=new Float32Array(n),R=new Float32Array(n),wet=new Float32Array(n);
 for(const {inst,midi,at,long,loud,pan} of perform(song,random)){
  note.fill(0);
  const count=instruments[inst](midi,long,loud,random),from=Math.round(at*RATE),angle=(pan+1)*Math.PI/4;
  const l=Math.cos(angle)*1.2,r=Math.sin(angle)*1.2,w=send[inst];
  for(let i=0;i<count&&from+i<n;i++){const v=note[i];L[from+i]+=v*l;R[from+i]+=v*r;wet[from+i]+=v*w}
 }
 room(wet,L,0);room(wet,R,19);
 // Cut the rumble, then set every piece to the same easy level.
 let sum=0;
 for(const ch of [L,R]){
  let x1=0,y1=0;
  for(let i=0;i<n;i++){const x=ch[i];y1=.9945*(y1+x-x1);x1=x;ch[i]=y1;sum+=y1*y1}
 }
 const gain=.105/Math.sqrt(sum/(2*n)+1e-12),fade=RATE*1.4|0;
 const out=[L,R].map(ch=>{
  const pcm=new Int16Array(n);
  for(let i=0;i<n;i++){
   const tail=Math.min(1,(n-i-1)/fade),head=Math.min(1,i/60);
   // Peaks lean into a gentle curve and never reach the ceiling.
   pcm[i]=Math.round(.72*Math.tanh(ch[i]*gain/.72)*tail*tail*(3-2*tail)*head*32767);
  }
  return pcm;
 });
 const slot=RATE/LEVELS,count=Math.ceil(n/slot),levels=new Uint8Array(count*2);
 out.forEach((pcm,side)=>{
  for(let j=0;j<count;j++){
   let e=0;for(let i=j*slot;i<Math.min(n,(j+1)*slot);i++)e+=(pcm[i]/32768)**2;
   // The range the ear follows, about 26 decibels
   levels[j*2+side]=Math.max(0,Math.min(255,Math.round((20*Math.log10(Math.sqrt(e/slot)+1e-6)+35)/26*255)));
  }
 });
 return {left:out[0],right:out[1],levels,rate:RATE};
}
if(typeof importScripts==='function'&&typeof document==='undefined')onmessage=({data:{id,side}})=>{
 songs[id][side].forEach((song,i)=>{
  let track;
  try{track=press(song,1000*i+side.charCodeAt(0))}catch(e){return postMessage({id,side,i,error:e.message})}
  postMessage({id,side,i,...track},[track.left.buffer,track.right.buffer,track.levels.buffer]);
 });
};

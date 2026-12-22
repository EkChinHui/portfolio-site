// How the turntable behaves. Nothing here draws or makes a sound, so the same
// steps drive the picture, the audio and the tests.
//
// Lengths are in record radii, measured from the spindle: x to the right, y
// towards you. Angles of the platter are in turns.
const arm={x:1.28,y:-.62,length:1.53};
const lockR=.4,restSwing=0;
// Where the music starts and stops. A single only uses the middle of the platter.
const cuts12={edge:.985,start:.945,end:.455,lock:lockR,gap:.036},cuts7={edge:.575,start:.545,end:.42,lock:.375,gap:.03};
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const frac=v=>v-Math.floor(v);
// Where the needle sits for a swing of the arm, and the swing for a radius.
const needleAt=a=>[arm.x-arm.length*Math.sin(a),arm.y+arm.length*Math.cos(a)];
const radiusAt=a=>Math.hypot(...needleAt(a));
function swingFor(r){
 const q=(r*r-arm.x**2-arm.y**2-arm.length**2)/(-2*arm.length),k=Math.hypot(arm.x,arm.y);
 return Math.asin(clamp(q/k,-1,1))-Math.atan2(-arm.y,arm.x);
}
const maxSwing=swingFor(.36);
// Cuts a side. Each track takes room for its length, and the spiral opens up
// between tracks, at the start and in the run-out, so those parts show as gaps.
function cutSide(lengths,rpm,size=cuts12){
 const turns=rpm===45?45/60:100/180,tracks=[],points=[[0,size.edge]];
 const total=lengths.reduce((a,b)=>a+b,0),room=size.start-size.end-size.gap*(lengths.length-1);
 let g=3.2,r=size.start;points.push([g,r]);
 lengths.forEach((seconds,i)=>{
  if(i){g+=1.3;r-=size.gap;points.push([g,r])}
  const g0=g,r0=r;g+=seconds*turns;r-=room*seconds/total;points.push([g,r]);
  tracks.push({g0,g1:g,r0,r1:r});
 });
 points.push([g+2.6,size.lock]);
 return {tracks,points,lock:g+2.6,turns,rpm,size};
}
function follow(points,v,from,to){
 // Points run outside in: turns go up while radii go down.
 const up=points[0][from]<points.at(-1)[from];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i];
  if(i===points.length-1||(up?v<=b[from]:v>=b[from]))return a[to]+(b[to]-a[to])*clamp((v-a[from])/(b[from]-a[from]),0,1);
 }
}
const radiusOf=(side,g)=>follow(side.points,g,0,1);
const grooveAt=(side,r)=>follow(side.points,r,1,0);
const trackAt=(side,g)=>side.tracks.findIndex(t=>g>=t.g0&&g<t.g1);
// The gap ahead of a track, counting the lead-in as the first one.
const gapAt=(side,r)=>side.tracks.findIndex((t,i)=>r<=(i?side.tracks[i-1].r1:side.size.edge+.012)+.004&&r>=t.r0-.003);

// Dust lies in cells that turn with the record.
const SECTORS=36,RINGS=9;
const dustCell=(r,angle)=>clamp(Math.floor((1-r)/(1-lockR)*RINGS),0,RINGS-1)*SECTORS+Math.floor(frac(angle)*SECTORS);
const dusty=(random=Math.random)=>Float32Array.from({length:SECTORS*RINGS},()=>.45+.55*random());

const freshDeck=()=>({
 knob:0,platter:0,record:0,turned:0,held:null,brush:null,
 disc:null,side:null,dust:null,
 swing:restSwing,height:1,down:false,lever:true,grip:false,drop:0,fallen:0,groove:0,slot:0,bounce:0,
 events:[]
});
// What the platter wants to do, in turns a second.
const aim=d=>d.knob===45?45/60:d.knob?100/180:0;
const overRecord=d=>d.disc&&radiusAt(d.swing)<d.side.size.edge+.02;
const parked=d=>!d.down&&d.swing<.1;

function platterStep(d,dt){
 const want=aim(d)*(d.brush?.985:1);
 // A belt has only so much pull against a heavy platter, then it eases in.
 const pull=clamp((want-d.platter)*3.4,-(d.knob?.6:.34),.5);
 d.platter+=pull*dt;
 if(!d.knob&&Math.abs(d.platter)<.012)d.platter*=Math.exp(-dt*6);
 if(!d.disc){d.record=d.platter;d.turned+=d.platter*dt;return}
 if(d.held){
  // The hand wins over the felt mat, on a short spring that hides jitter.
  d.record+=(clamp((d.held.to-d.turned)/.045,-7,7)-d.record)*(1-Math.exp(-dt/.02));
  if(!d.knob)d.platter+=(d.record-d.platter)*(1-Math.exp(-dt/.35));
 }else if(d.push){
  d.record+=(d.push-d.record)*(1-Math.exp(-dt/.08));
  if(!d.knob)d.platter+=(d.record-d.platter)*(1-Math.exp(-dt/.35));
 }else d.record+=(d.platter-d.record)*(1-Math.exp(-dt/.11));
 d.turned+=d.record*dt;
}
// The needle touches down. How fast it was falling decides how it lands.
function land(d,speed,random){
 const r=radiusAt(d.swing);
 d.down=true;d.height=0;d.fallen=speed;
 let hit=clamp((speed-1.7)/5,0,1),at=r;
 // A hard landing hops across a few grooves before it settles.
 if(hit>.12)at+=(random()<.5?-1:1)*(.012+.05*hit)*(.6+.4*random());
 at=clamp(at,d.side.size.lock,d.side.size.edge);
 const g=grooveAt(d.side,at);
 // The spiral only passes under the needle once a turn, so take the nearest one.
 d.slot=Math.round(g-d.turned);
 d.groove=clamp(d.turned+d.slot,0,d.side.lock);d.slot=d.groove-d.turned;
 const track=trackAt(d.side,d.groove),clean=hit<=.12&&gapAt(d.side,r)>=0;
 d.events.push({type:'land',hit:.1+.9*hit,clean,track,rough:hit>.12});
}
function armStep(d,dt,random){
 if(d.grip)return;
 const over=overRecord(d);
 if(d.down){if(d.lever)raise(d);return}
 if(d.lever){d.height=Math.min(1,d.height+dt/.35);return}
 // The damped lift lets the arm down slowly, but only onto a record.
 if(!over){if(d.swing>.1||d.height<1)d.lever=true;return}
 d.height-=dt/1.25;
 if(d.height<=0)land(d,.8,random);
}
function raise(d){
 if(!d.down)return;
 d.down=false;d.height=.02;d.events.push({type:'lift'});
}
function deckStep(d,dt,random=Math.random){
 platterStep(d,dt);
 if(d.brush&&d.disc)brushStep(d);
 armStep(d,dt,random);
 if(!d.down)return;
 let g=d.turned+d.slot;
 // Pushed back past the lead-in, or round again in the locked groove.
 if(g<0){d.slot-=g;g=0}
 while(g>=d.side.lock+1){d.slot--;g--}
 d.groove=g;d.swing=swingFor(radiusOf(d.side,Math.min(g,d.side.lock)));
}
// The brush sweeps whatever turns beneath it.
function brushStep(d){
 const {r,angle}=d.brush,now=angle-d.turned,from=d.brush.last??now,span=clamp(now-from,-.5,.5),steps=Math.max(1,Math.ceil(Math.abs(span)*SECTORS*2));
 d.brush.last=now;
 if(d.brush.r0===undefined)d.brush.r0=r;
 const inner=Math.min(r,d.brush.r0)-.13,outer=Math.max(r,d.brush.r0)+.13;d.brush.r0=r;
 for(let i=0;i<=steps;i++)for(let ring=0;ring<RINGS;ring++){
  const at=1-(ring+.5)/RINGS*(1-lockR);
  if(at<inner||at>outer)continue;
  const sector=Math.floor(frac(from+span*i/steps)*SECTORS);
  for(const n of [0,1])d.dust[ring*SECTORS+(sector+n)%SECTORS]*=.35;
 }
}
const dustLeft=d=>d.dust?d.dust.reduce((a,b)=>a+b)/d.dust.length:0;
function dustUnderNeedle(d){
 const [x,y]=needleAt(d.swing);
 return d.dust[dustCell(Math.hypot(x,y),Math.atan2(y,x)/(2*Math.PI)-d.turned)];
}

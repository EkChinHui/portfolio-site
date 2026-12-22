// The needle, on the audio thread. The page says where in the groove the needle
// is and how fast the record moves. This reads the pressed audio at that spot,
// in either direction, and adds what vinyl adds: hiss, dust and thumps.
class Groove extends AudioWorkletProcessor{
 constructor(){
  super();
  this.tracks=[];this.key='';
  // Playhead and speed in turns, and where the page last said they should be
  this.at=0;this.rate=0;this.goal=0;this.speed=0;
  this.touch=0;this.down=false;this.dust=0;this.lock=1e9;this.turns=100/180;this.nominal=1;
  this.pops=[];this.cell=0;this.seed=1;
  this.block=[0,0];this.before=[0,0];this.soft=[0,0];this.pink=[0,0];this.thump=null;this.rub=0;this.rubbing=0;
  this.port.onmessage=({data})=>{
   if(data.type==='needle'){
    const {key,at,speed,down,dust,brush}=data;
    this.speed=speed;this.dust=dust;this.rubbing=brush;
    if(key!==this.key){this.key=key;this.lock=data.lock;this.turns=data.turns}
    // A jump to a new place happens while the needle is off, so it never clicks.
    if(down&&(!this.down||Math.abs(at-this.goal)>.6))this.jump=at;
    this.goal=at;this.down=down;
   }
   else if(data.type==='track')this.tracks.push(data);
   else if(data.type==='forget')this.tracks=this.tracks.filter(t=>data.keep.includes(t.key));
   else if(data.type==='thump')this.thump={t:0,hit:data.hit};
  };
 }
 // The same speck of dust is always in the same spot.
 speck(n){let t=Math.imul(n^0x9e3779b9,0x85ebca6b);t^=t>>>13;t=Math.imul(t,0xc2b2ae35);return ((t^t>>>16)>>>0)/4294967296}
 process(_,[out]){
  const L=out[0],R=out[1]||out[0],dt=1/sampleRate,near=this.tracks.filter(t=>t.key===this.key);
  const settle=1-Math.exp(-dt/.008),fade=1-Math.exp(-dt/.004);
  for(let i=0;i<L.length;i++){
   if(this.jump!==undefined&&this.touch<.0006){this.at=this.jump;this.rate=this.speed;this.cell=Math.floor(this.at*72);this.jump=undefined;this.pops=[]}
   this.touch+=((this.down&&this.jump===undefined?1:0)-this.touch)*fade;
   // Glide towards the page's position, so frames never show up as steps.
   this.goal+=this.speed*dt;
   if(this.goal>=this.lock+1&&this.at>=this.lock+1){this.goal--;this.at--;this.cell-=72}
   const gap=this.goal-this.at;
   this.rate+=((this.speed+(Math.abs(gap)<.5?gap*9:0))-this.rate)*settle;
   if(Math.abs(gap)>=.5&&this.jump===undefined&&this.down)this.jump=this.goal;
   this.at+=this.rate*dt;
   const pace=Math.abs(this.rate)/this.turns;
   let l=0,r=0;
   if(this.touch>.0002){
    for(const t of near){
     const x=(this.at-t.g0)/this.turns*t.rate;
     if(x<1||x>=t.left.length-3)continue;
     const n=x|0,f=x-n,a=t.left,b=t.right;
     l+=this.read(a,n,f);r+=this.read(b,n,f);
    }
    // A cartridge gives nothing when the record stands still.
    const life=Math.min(1,pace*2.5);l*=life;r*=life;
    const cell=Math.floor(this.at*72);
    if(cell!==this.cell){this.cell=cell;this.crackle(cell,pace)}
    const w=Math.random()*2-1,v=Math.random()*2-1,hiss=(.0016+.005*this.dust)*Math.min(1.6,pace);
    this.pink[0]+=.2*(w-this.pink[0]);this.pink[1]+=.2*(v-this.pink[1]);
    l+=(this.pink[0]*1.6+w*.25)*hiss;r+=(this.pink[1]*1.6+v*.25)*hiss;
    for(const p of this.pops){
     const e=Math.exp(-p.t/p.long),s=Math.sin(6.283*p.f*p.t)*e*(1-Math.exp(-p.t/.00012))*p.loud;
     l+=s*p.l;r+=s*p.r;p.t+=dt;
    }
   }
   l*=this.touch;r*=this.touch;
   if(this.thump){
    const {t,hit}=this.thump,s=hit*(.42*Math.sin(6.283*(48*t+.9*(1-Math.exp(-t*30))))*Math.exp(-t*17)*(1-Math.exp(-t/.002))+.05*(Math.random()*2-1)*Math.exp(-t*90)*(1-Math.exp(-t/.0008)));
    l+=s;r+=s;this.thump.t+=dt;if(t>.6)this.thump=null;
   }
   // Bristles on the grooves
   this.rub+=((this.rubbing||0)-this.rub)*.0006;
   if(this.rub>.001){const w=(Math.random()*2-1)*this.rub*.05;l+=w;r+=w*.8}
   this.write(L,i,l,0,pace);if(R!==L)this.write(R,i,r,1,pace);
  }
  this.pops=this.pops.filter(p=>p.t<p.long*8);
  return true;
 }
 // Four neighbouring samples and a smooth curve through them.
 read(a,n,f){
  const p=a[n-1],q=a[n],r=a[n+1],s=a[n+2];
  return (q+.5*f*(r-p+f*(2*p-5*q+4*r-s+f*(3*(q-r)+s-p))))/32768;
 }
 crackle(cell,pace){
  const chance=this.speck(cell),many=.035+.42*this.dust**1.2;
  // Once a turn, the end of the groove ticks under the needle.
  const tick=this.at>=this.lock-.3&&((cell%72)+72)%72===Math.floor(this.lock*72)%72;
  if((chance>many&&!tick)||this.pops.length>14)return;
  const a=this.speck(cell+7919),b=this.speck(cell+104729),big=a>.93;
  this.pops.push({t:0,f:700+2600*b,long:big?.0016:.0006+.0005*a,l:.55+.45*b,r:1-.45*b,
   loud:Math.min(1.3,.3+pace*.7)*(tick?.09:(big?.24:.04+.09*a*a)*(.35+.65*this.dust))});
 }
 write(ch,i,x,k,pace){
  // Take out any standing offset, soften what a fast scratch would alias, and
  // keep the sum of everything inside a gentle ceiling.
  this.block[k]=.9965*(this.block[k]+x-this.before[k]);this.before[k]=x;
  const open=pace>1.6?Math.max(.18,1.6/pace):1;
  this.soft[k]+=open*(this.block[k]-this.soft[k]);
  ch[i]=.95*Math.tanh(this.soft[k]/.95);
 }
}
registerProcessor('groove',Groove);

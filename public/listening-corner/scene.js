// The listening corner, drawn on one canvas. Things that stand still are drawn
// once and kept. The record, arm, meters and hints are drawn every time.
let c=null; // the 2D context that the helpers in pixels.js draw on
const canvas=document.querySelector('#room'),stage=canvas.getContext('2d',{alpha:false});
const RX=76,RY=46,SQUASH=RY/RX;
const roomy=matchMedia('(min-width:600px)');
// Everything is placed on the pixel grid. The deck hangs off its spindle.
const plans={
 wide:{size:[420,236],lamp:[41,38,27],crate:[6,76,136],shelf:[186,7],board:[262,5,152,74],deck:[220,143],speaker:[356,116]},
 tall:{size:[240,386],lamp:[30,29,23],crate:[4,64,102],plant:[139,166],shelf:[108,10],board:[4,172,232,64],deck:[107,297],speaker:[177,66]}
};
const plan=()=>roomy.matches?plans.wide:plans.tall;
glyphs['/']='112448';glyphs['&']='4a4ba5';glyphs[':']='040040';
// The pixel letters are plain capitals, so accents are left off in the scene only.
const caps=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll("'",'’').toUpperCase();
const blueGrey='#6f8f8b',walnut='#502e1e',walnutLight='#8a5334',lime='#a9b665',cream='#fff1cd';
const mix=(a,b,t)=>a+(b-a)*t;
function layer(w,h,paint){
 const sheet=document.createElement('canvas'),was=c;
 sheet.width=w;sheet.height=h;c=sheet.getContext('2d');paint();c=was;
 return sheet;
}
function at(x,y,paint){c.save();c.translate(x,y);paint();c.restore()}

// ---- Things that stand still ----
function donut([x,y,r],lit){
 const col=lit?orange:'#8a5334';
 for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
  const d=Math.hypot(i,j)/r;
  if(d>1||d<.24)continue;
  // A glossy ring, brightest along the crown and towards the upper left
  const crown=1-Math.abs(d-.62)/.38,side=(-i-j)/(r*2.8),v=.18+.5*crown+side;
  dot(x+i,y+j,d>.965||d<.285?'#733927':v>threshold(i+64,j+64)*1.15?(lit?brass:tan):col);
 }
 line(x-r*.34,y-r*.72,x+r*.1,y-r*.8,cream,2);line(x-r*.74,y-r*.2,x-r*.7,y+r*.05,cream);
}
function yellowPlush(x,y,squeak){
 const h=squeak?9:12,yellow='#fabd2f';
 for(let i=0;i<34;i++){const top=Math.round(h*Math.sin(Math.PI*(i+4)/42)**.5+(i*7%3===0));rect(x+i,y-top,1,top,yellow)}
 field(x,y-4,34,4,null,'#b57614',.35);
 for(const i of [7,17]){disc(x+i,y-h+2,4,cream);disc(x+i,y-h+3,2,black);rect(x+i-4,y-h-2,9,squeak?5:2,'#b57614')}
}
function leaf(x,y,flip,size=22){
 for(let j=0;j<size;j++){
  const w=Math.round(size*.32*Math.sin(Math.PI*(j/size)**.7)),lean=Math.round(j*.4)*flip;
  field(x+lean-w,y+j,2*w+1,1,'#46532c',green,(i)=>.2+.45*(flip>0?i:2*w-i)/(2*w+1));
  dot(x+lean,y+j,'#c5cfa0');
 }
}
// A climber on a moss pole, in a grey pot
function plant([x,y]){
 field(x-2,y-72,6,54,'#4a3524',tan,(i,j)=>.2+.2*((i*3+j*5)%4===0));
 for(let j=0;j<20;j++){const w=15-Math.round(j*.22);field(x-w,y-20+j,2*w+1,1,grey,tan,(i)=>.62-.024*i)}
 rect(x-16,y-21,33,2,tan);
 for(const [u,v] of [[-9,-46],[11,-56],[-6,-22],[14,-30]])line(x,y+v-6,x+u,y+v,'#6c782e');
 leaf(x+12,y-66,1,24);leaf(x-9,y-56,-1,24);leaf(x+14,y-36,1,20);leaf(x-8,y-30,-1,20);
}
// Sleeves seen edge on, mostly cream and black, leaning on one another
const edges=['#ebdbb2','#c99a86','#3c3836','#d5c4a1',blueGrey,'#7c6f64','#ebdbb2','#1d1b1a','#cf7f6a','#d5c4a1','#504945','#b9a88c','#8f7a9a','#ebdbb2','#3c3836','#d8a657'];
function leaning(x,y,h,count,slope,from){
 for(let i=0,px=x;i<count;i++){
  const n=(i*7+from)%16,wide=1+(n%3>0),shift=slope*(1-.55*i/count);
  for(let j=0;j<h;j++){
   const u=px+Math.round((h-1-j)*shift);
   rect(u,y+j,wide,1,edges[n]);
   if(n%4===1&&j%9<4)rect(u,y+j,wide,1,black);
  }
  // Clear outer sleeves catch the light at the top.
  rect(px+Math.round((h-1)*shift),y,wide,1,cream);
  px+=wide+1;
 }
}
function crateBack([x,y,h]){
 // Pine top and bottom, clear acrylic sides, and records leaning inside
 field(x+2,y+6,90,h-8,black,tan,(i,j)=>.05+.08*(i<3||i>86));
 leaning(x+4,y+13,59,9,.09,3);
 // The back of the next sleeve along
 field(x+29,y+12,60,60,'#211e1c',grey,(i,j)=>.12+.3*Math.exp(-((i-j*.5-14)**2)/60));rect(x+29,y+12,60,1,tan);
 // Magazines on top
 rect(x+30,y-3,58,3,tea);rect(x+30,y-1,58,1,tan);rect(x+34,y-6,52,3,red);rect(x+34,y-6,52,1,tea);
 field(x,y,94,5,brass,'#b57614',(i,j)=>.2+.2*(j>2)+.14*Math.sin(i*.6+j*2));rect(x,y,94,1,'#f0c987');
 field(x,y+73,94,5,brass,'#b57614',(i,j)=>.2+.2*(j>2)+.14*Math.sin(i*.5+j*2));rect(x,y+73,94,1,'#f0c987');
 // The shelf below
 const low=y+79,deep=h-79,tall=Math.min(deep-1,54);
 leaning(x+4,low+deep-tall,tall,14,.13,9);leaning(x+44,low+deep-tall+2,tall-2,17,.07,5);
}
function crateFront([x,y,h]){
 for(const i of [0,92]){rect(x+i,y+5,2,h-5,tan);rect(x+i,y+5,1,h-5,tea)}
 for(const j of [12,60])rect(x+92,y+j,2,2,brass);
 // Light on the acrylic
 for(let j=0;j<30;j++)if(j%3)dot(x+88-Math.round(j*.4),y+10+j,tan);
}
function ledge([x,y]){
 field(x-6,y+60,72,5,orange,'#733927',(i,j)=>.12+.16*j+.1*Math.sin(i*.4+j));
 rect(x-6,y+60,72,1,'#f0c987');rect(x-6,y+65,72,1,'#733927');
}
function speaker([x,y]){
 round(x-1,y-1,58,98,grey,2);round(x,y,56,96,black,2);
 // Black vinyl wrap, with the light catching the top and left edge
 field(x+1,y+1,54,94,null,tan,(i,j)=>.1+.22*(j<4)+.2*Math.exp(-i/5)+.05*Math.sin(j*.3));
 field(x+4,y+22,48,46,black,grey,.24);
 // The curved silver line across the grille
 for(let i=0;i<50;i++)dot(x+3+i,y+71+Math.round(2*Math.sin(Math.PI*i/49)),i>8&&i<30?cream:tan);
 letters('EDIFIER',x+13,y+85,tea);
 rect(x+4,y+96,8,2,black);rect(x+44,y+96,8,2,black);
}
function standAndPlinth(){
 // Folding crate with a pine lid
 const floor=plan().size[1]-plan().deck[1];
 field(-107,64,240,14,brass,'#b57614',(i,j)=>.16+.13*Math.sin(i*.09+j*1.7)+.1*Math.sin(i*.31-j));
 rect(-107,64,240,1,'#f0c987');rect(-107,77,240,1,'#8f5d1e');
 for(const [i,wide] of [[-107,16],[126,7]])field(i,-46,wide,110,'#c9964a','#b57614',(k,j)=>.2+.22*Math.sin(k*1.3+Math.sin(j*.08)));
 rect(-107,-46,16,1,'#f0c987');rect(126,-46,7,1,'#f0c987');
 field(-103,78,232,floor-78,'#cbb48a','#928374',(i,j)=>.12+.4*(j<2)+.22*((i+4)%58<2)+.12*((i+4)%58>50));
 letters('SLOWER',0,82,black);
 // Walnut plinth
 field(-91,-55,217,111,walnut,walnutLight,(i,j)=>.24+.2*Math.sin(j*1.9+Math.sin(i*.045+j*.21)*1.8)-.0006*i);
 rect(-91,-55,217,1,'#b37a4e');rect(-91,-55,1,111,'#b37a4e');
 field(-91,56,217,12,'#3a2016',walnutLight,(i,j)=>.42+.16*Math.sin(j*1.4+i*.02)-.02*j);
 rect(-91,56,217,1,'#c98d5e');rect(-91,67,217,1,black);
 for(const i of [-84,104]){rect(i,68,15,4,black);rect(i+1,68,13,1,grey);for(let k=2;k<13;k+=2)rect(i+k,69,1,3,grey)}
 // Maker's mark, printed small in the front corner
 for(let i=0;i<28;i++){const a=i*Math.PI/14;dot(114+7*Math.cos(a),46+5*Math.sin(a),'#1f120b')}
 line(110,49,114,42,'#1f120b');line(114,42,118,49,'#1f120b');rect(110,49,9,1,'#1f120b');
 // The well around the platter, and its rim
 oval(2,6,RX+3,RY+2,'#2b170f');
 oval(0,5,RX+1,RY+1,black);
 field(-RX,5,2*RX+1,RY+3,null,tan,(i,j)=>Math.abs(Math.hypot((i-RX)/(RX+1),j/(RY+1))-.985)<.02?.35:0);
 oval(0,0,RX+1,RY+1,tan);oval(0,0,RX,RY,black,grey,(i,j)=>.3+.12*Math.sin(Math.hypot(i,j/SQUASH)*1.1));
 // Tonearm base and its rest
 const [px,py]=[Math.round(arm.x*RX),Math.round(arm.y*RY)];
 oval(px+1,py+3,17,12,'#2b170f');oval(px,py+1,17,12,grey);oval(px,py,17,12,black,tan,(i,j)=>.1+.3*(i<-6&&j<0));
 rect(px+9,py+34,4,9,black);rect(px+3,py+40,9,2,black);rect(px+3,py+36,2,5,tan);
}
// ---- The wall behind, which moves a little ----
// It redraws several times a second, so it writes its pixels directly. `most` is
// the densest a patch gets: cells above it can never be inked, so they are skipped.
const packed=hex=>{const n=parseInt(hex.slice(1),16);return (255<<24|(n&255)<<16|n&65280|n>>16)>>>0};
let bare=null;
function backdrop(t,level,lit){
 const {size:[w,h],lamp:[lx,ly,lr],deck}=plan(),floor=deck[1]+52;
 if(bare?.width!==w||bare.height!==h)bare=c.createImageData(w,h);
 const px=new Uint32Array(bare.data.buffer);px.fill(packed(paper));
 const dither=(x,y,wide,high,colour,most,amount)=>{
  const col=packed(colour);
  for(let j=0;j<high;j++)for(let i=0;i<wide;i++){
   const th=threshold(x+i,y+j);
   if(th<most&&th<amount(i,j))px[(y+j)*w+x+i]=col;
  }
 };
 for(let i=0;i<w;i++){
  const top=Math.floor(floor*.46+20*Math.cos(i*.031+t)+9*Math.sin(i*.07-t*.63));
  dither(i,top,1,floor-top,ink,.13,(_,j)=>.13*Math.sin(j/(floor-top)*Math.PI)**2);
 }
 // The lamp warms the wall, and warms it more when the music swells.
 if(lit){
  const reach=lr*(3.1+.7*level),left=Math.max(0,Math.floor(lx-reach)),glow=.27+.13*level;
  dither(left,0,Math.ceil(Math.min(w,lx+reach)-Math.max(0,lx-reach)),Math.ceil(ly+reach),orange,glow,
   (i,j)=>{const q=Math.hypot(i+left-lx,j-ly);return q<lr?0:glow*Math.max(0,1-(q-lr)/(reach-lr))**1.6*Math.min(1,.1+j/16)*Math.min(1,.25+(i+left)/18)});
 }
 // A deep pile rug
 const pile=floor+18;
 dither(0,pile,w,h-pile,tan,1,(i,j)=>(.16+.02*j)*(.6+.4*Math.sin(i*.9+j*2.1)*Math.sin(i*.23)));
 dither(0,pile,w,h-pile,orange,.3,(i,j)=>Math.sin(Math.PI*i/w)*(.3-j*.009)*(.5+.5*Math.sin(i*1.3-j)));
 c.putImageData(bare,0,0);
}
function furniture(lit){
 const {size:[w,h],lamp,crate,shelf,deck}=plan();
 return layer(w,h,()=>{
  const [lx,ly,lr]=lamp;
  for(let j=ly+lr;j<crate[1]-4;j++)dot(lx+Math.round(3*Math.sin((j-ly)*.12)),j,tea);
  donut(lamp,lit);ledge(shelf);crateBack(crate);if(plan().plant)plant(plan().plant);speaker(plan().speaker);
  at(...deck,standAndPlinth);
 });
}

// ---- The record ----
// Radius and direction of every pixel, worked out once for each size.
const maps={};
function mapFor(rx,ry){
 const key=rx+' '+ry;if(maps[key])return maps[key];
 const w=2*rx+1,h=2*ry+1,r=new Float32Array(w*h),turn=new Float32Array(w*h),light=new Float32Array(w*h),across=new Float32Array(w*h),down=new Float32Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=(i-rx)/(rx+.4),v=(j-ry)/(ry+.4),k=j*w+i,a=Math.atan2(v,u);
  r[k]=Math.hypot(u,v);turn[k]=a/(2*Math.PI);across[k]=u;down[k]=v;
  // Grooves throw light in a bow tie: a wide one from the lamp and a slim one.
  light[k]=.95*Math.abs(Math.cos(a+2.27))**26+.5*Math.abs(Math.cos(a+.72))**46+.13*Math.abs(Math.cos(a+2.5))**5;
 }
 const sheet=document.createElement('canvas');sheet.width=w;sheet.height=h;
 const g=sheet.getContext('2d'),image=g.createImageData(w,h);
 return maps[key]={w,h,r,turn,light,across,down,sheet,g,image};
}
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
// Five shades from shadow to glint. Two-colour vinyl has a second set, and `mix`
// says which one shows at a point on the disc: x and y turn with the record.
const black5=['#161514','#262422','#504945','#a08f7d','#fff1cd'].map(rgb),white5=['#8d8375','#bdb2a0','#ded3bf','#f3e9d5','#fffaf0'].map(rgb);
const clear5=['#2a2927','#47443f','#767068','#b9b0a2','#fff6e0'].map(rgb),blue5=['#123044','#1d5673','#3486a8','#8cc6d6','#fff1cd'].map(rgb);
const vinyls={
 black:{shades:black5},white:{shades:white5,pale:true},clear:{shades:clear5},
 sky:{shades:['#3f6f8c','#74a6c0','#a3cbdc','#cfe6ec','#fffaf0'].map(rgb),pale:true},
 violet:{shades:['#1d1330','#38215a','#5f3f8f','#a98bcb','#fff1cd'].map(rgb)},
 pink:{shades:['#8a4458','#bf6c82','#e096a6','#f3bfc6','#fff4e6'].map(rgb),pale:true},
 // Black and white, stirred together
 marble:{shades:white5,second:black5,pale:true,mix:(x,y)=>{const a=Math.atan2(y,x),d=Math.hypot(x,y);return Math.sin(3*a+9*d+2.2*Math.sin(6*x+4*y))+.7*Math.sin(5*a-13*d+3*Math.sin(5*y-3*x))+.4*Math.sin(23*x+17*y)>.25}},
 // A pool of blue in the middle, ragged at its edge
 cerulean:{shades:clear5,second:blue5,mix:(x,y)=>{const a=Math.atan2(y,x);return Math.hypot(x,y)<.74+.07*Math.sin(5*a)+.05*Math.sin(11*a+1)}},
 chocolate:{shades:['#8f3f55','#c4687c','#e58f9f','#f5bcc4','#fff4e6'].map(rgb),second:['#1f120d','#3a2218','#5f3b2a','#a87c5f','#fff1cd'].map(rgb),mix:x=>x<0}
};
// How far a point is outside a heart that just fits the platter; negative inside.
// Two round shoulders, and straight sides that meet at the tip.
function heartGap(x,y){
 x=Math.abs(x);
 return y>-.034?(x-(.98-y)*.759)*.797:Math.hypot(x-.38,y+.33)-.49;
}
// Fine uneven streaks pressed into the grooves. They turn with the record.
const streaks=Float32Array.from({length:97*128},(_,i)=>{const v=Math.sin(i*127.1+(i%97)*3.7)*43758.5;return v-Math.floor(v)});
const specks=Array.from({length:230},(_,i)=>({r:.42+.55*((i*.7548777)%1),turn:(i*.5698403)%1,t:.12+.8*((i*.31831)%1),big:i%6===0}));
// Swirls are worked out once, on a 256 by 256 grid over the record, then looked up.
const swirls=skin=>{
 if(!skin.mix||skin.map)return skin.map;
 skin.map=new Uint8Array(65536);
 for(let j=0;j<256;j++)for(let i=0;i<256;i++)skin.map[j<<8|i]=skin.mix((i-127.5)/126,(j-127.5)/126)?1:0;
 return skin.map;
};
function drawRecord(x,y,rx,ry,{record,letter='A',turned=0,dust,look}){
 rx=Math.max(4,Math.round(rx));ry=Math.max(1,Math.round(ry));
 const m=mapFor(rx,ry),{w,h,r,turn,light,image}=m,px=image.data,skin=vinyls[record.vinyl],label=rgb(record.label),print=rgb(record.print);
 const {across,down}=m,heart=record.shape==='heart',ct=Math.cos(turned*2*Math.PI),st=Math.sin(turned*2*Math.PI);
 // Label sizes are for an LP. A single's label is smaller, and its print with it.
 const swirl=swirls(skin),paperEdge=.335,shrink=record.single?1.16:1,mark=parseInt,bits=glyphs[letter];
 for(let k=0,q=0;k<r.length;k++,q+=4){
  const x=across[k]*ct+down[k]*st,y=down[k]*ct-across[k]*st;
  let d=r[k];const rim=heart?heartGap(x,y)+1:d;
  if(rim>1.006){px[q+3]=0;continue}
  const shades=swirl&&swirl[(y*126+128&255)<<8|(x*126+128&255)]?skin.second:skin.shades;
  let col;const i=k%w,j=(k/w)|0,th=threshold(i,j),spin=turn[k]-turned;
  if(d*shrink<paperEdge){
   d*=shrink;
   // Paper label, with print that shows it turning
   const a=spin*2*Math.PI,u=d*Math.cos(a),v=d*Math.sin(a);
   col=label;
   if(d<.028)col=shades[4];else if(d<.055)col=shades[0];
   else if(d>.318)col=print;
   else if(Math.abs(d-.27)<.012&&frac(spin)<.3&&frac(spin*60)<.62)col=print;
   else if(Math.abs(v-.12)<.012&&Math.abs(u)<.16&&frac(u*22)<.7)col=print;
   else{
    const gx=Math.floor((u+.055)/.0275),gy=Math.floor((v+.235)/.026);
    if(gx>=0&&gx<4&&gy>=0&&gy<6&&mark(bits[gy],16)&(1<<(3-gx)))col=print;
   }
  }else{
   const ring=Math.round(d*96),streak=streaks[ring*128+((spin%1+1)*128&127)];
   let v;
   if(rim>.982)v=.3+light[k]*.6;
   else{
    const g=look?look[Math.min(look.length-1,Math.floor(d*look.length))]:.4;
    // Quiet gaps are smooth: dark, with one clean glint where the light falls.
    v=g===0?.01+light[k]*(light[k]>.6?1:.12):(.24+.24*g)*(ring&1?1:.66)+light[k]*(.34+.5*g)*(.35+.9*streak);
   }
   const n=Math.max(0,Math.min(4,Math.floor(v*4+th)));
   col=shades[n];
  }
  px[q]=col[0];px[q+1]=col[1];px[q+2]=col[2];px[q+3]=255;
 }
 if(dust&&rx>40)for(const s of specks){
  if(dust[dustCell(s.r,s.turn)]<s.t)continue;
  const a=(s.turn+turned)*2*Math.PI,i=Math.round(rx+rx*s.r*Math.cos(a)),j=Math.round(ry+ry*s.r*Math.sin(a));
  if(heart&&heartGap(s.r*Math.cos(s.turn*2*Math.PI),s.r*Math.sin(s.turn*2*Math.PI))>-.03)continue;
  const [sr,sg,sb]=skin.pale?[110,96,80]:[214,200,170];
  for(let n=0;n<(s.big?2:1);n++){const q=(j*w+i+n)*4;px[q]=sr;px[q+1]=sg;px[q+2]=sb;px[q+3]=255}
 }
 m.g.putImageData(image,0,0);
 c.drawImage(m.sheet,Math.round(x)-rx,Math.round(y)-ry);
}
// How each ring of a side looks: 0 in a gap, brighter where the music is loud.
function lookOf(side,levels){
 return Float32Array.from({length:240},(_,i)=>{
  const r=(i+.5)/240,n=side.tracks.findIndex(t=>r<=t.r0+.001&&r>=t.r1-.001);
  if(n<0)return (r>side.size.start&&r<side.size.edge)||r<side.size.lock+.01?.1:0;
  const {r0,r1}=side.tracks[n],l=levels[n];if(!l)return .4;
  const j=Math.floor((r0-r)/(r0-r1)*l.length/2);let e=0,count=0;
  for(let q=Math.max(0,j-30);q<Math.min(l.length/2,j+30);q++){e+=l[q*2];count++}
  return .12+.85*(e/Math.max(1,count)/255)**1.3;
 });
}

// ---- The deck's moving parts ----
const project=([x,y])=>[x*RX,y*RY];
const liftOf=d=>d.down?0:parked(d)?5:d.height*13;
function drawArm(d){
 const [px,py]=project([arm.x,arm.y]),[nx,ny]=project(needleAt(d.swing)),z=liftOf(d),ty=ny-z;
 const dx=nx-px,dy=ty-py,len=Math.hypot(dx,dy),u=dx/len,v=dy/len;
 // Its shadow falls on the record
 if(!parked(d))for(let i=0;i<=len;i+=2)dot(px+dx*i/len+2,py+(ny-py)*i/len+4,black);
 // Counterweight and pivot
 line(px-u*15-2,py-v*15-2,px-u*8-2,py-v*8-2,tan,7);line(px-u*14-2,py-v*14-1,px-u*8-2,py-v*8-1,black,6);
 disc(Math.round(px),Math.round(py),5,tan);disc(Math.round(px),Math.round(py),4,black);dot(px-1,py-2,tea);
 // Black tube, picked out by the light on one side
 line(px-1,py-1,nx-u*12-1,ty-v*12-1,'#6d6258',4);line(px-1,py-1,nx-u*12-1,ty-v*12-1,black,3);line(px-1,py-1,nx-u*12-1,ty-v*12-1,tan);
 // Headshell with its finger lift, and the green stylus
 line(nx-u*15-4,ty-v*15-4,nx-4,ty-8,black,9);line(nx-u*14-3,ty-v*14-3,nx-3,ty-7,tan,7);line(nx-u*14-2,ty-v*14-2,nx-2,ty-6,'#2b2724',5);
 line(nx+3,ty-6,nx+11,ty-8,black,3);line(nx+3,ty-6,nx+11,ty-8,tea);
 dot(nx-1,ty-9,tea);dot(nx+1,ty-6,tea);
 rect(Math.round(nx)-2,Math.round(ty)-3,4,2,tea);rect(Math.round(nx)-1,Math.round(ty)-1,3,2,lime);
}
// Where the needle will land: a dotted line down to a bright mark
function dropLine(d,good){
 const [nx,ny]=project(needleAt(d.swing)),z=liftOf(d);
 for(let j=2;j<z;j+=2)dot(nx,ny-z+j,cream);
 const col=good?lime:orange;
 rect(Math.round(nx)-3,Math.round(ny),2,1,col);rect(Math.round(nx)+2,Math.round(ny),2,1,col);dot(nx,ny,col);
}
function drawLever(up){
 const [px,py]=project([arm.x,arm.y]).map(Math.round);
 rect(px+14,py+2,7,5,black);line(px+18,py+4,px+23,up?py-6:py+9,tan,3);line(px+18,py+4,px+23,up?py-6:py+9,black,2);
 rect(px+22,(up?py-9:py+8),4,3,tea);
}
function drawKnob(knob){
 const x=-67,y=44;
 oval(x+1,y+2,9,6,'#2b170f');oval(x,y,9,6,tan);oval(x,y,8,5,black);oval(x,y-3,8,5,tan);oval(x,y-3,7,4,black,grey,(i)=>.5-.05*i);
 const [i,j]=knob===33?[-6,-1]:knob===45?[6,-1]:[0,-4];
 line(x,y-3,x+i,y-3+j,cream);
 letters('33',-88,45,knob===33?'#f6b45f':'#c9a582');letters('45',-55,46,knob===45?'#f6b45f':'#c9a582');
 if(knob)rect(knob===33?-88:-55,knob===33?52:53,9,1,orange);
}
function drawBrush(x,y,flat){
 // A record brush: grey handle, black ends, fine bristles
 if(flat){rect(x-15,y+1,31,3,'#6d6258');for(let i=0;i<31;i+=2)rect(x-15+i,y+1,1,4,black);round(x-16,y-7,33,8,black,2);field(x-12,y-6,25,5,grey,tan,(i,j)=>.75-.18*j);return}
 round(x-4,y-19,9,38,black,2);field(x-3,y-15,7,30,grey,tan,(i)=>.8-.13*i);rect(x-3,y+16,7,2,grey);
}

// ---- Readouts, drawn into the scene ----
function meters([x,y],vu){
 for(let side=0;side<2;side++){
  const mx=x+8+side*22,lit=Math.round(vu[side]*14);
  for(let i=0;i<14;i++)rect(mx,y+62-i*3,18,2,i<lit?(i>11?red:i>8?brass:lime):'#2e2a27');
 }
}
function soundTag([x,y],on,hot){
 if(hot)round(x+3,y+4,50,15,cream,3);
 round(x+4,y+5,48,13,on?grey:orange,2);
 const label=on?'SOUND ON':'SOUND OFF';
 letters(label,x+4+Math.round((48-textWidth(label))/2),y+9,on?lime:black);
}
function shorten(text,space){
 if(textWidth(text)<=space)return text;
 const words=text.split(' ');
 while(words.length>1&&textWidth(words.join(' ')+'…')>space)words.pop();
 return words.join(' ').replace(/[ ,&/]+$/,'')+'…';
}
function twoLines(text,space){
 if(textWidth(text)<=space)return [text];
 const words=text.split(' ');let first=words.shift();
 while(textWidth(first+' '+words[0])<=space)first+=' '+words.shift();
 return [first,shorten(words.join(' '),space)];
}
// The side as the needle meets it. Outer edge on the right, as in the scene.
function board({title,artist,front,rpm,line:status,side,levels,needle,height,down,good,groove}){
 const [x,y,w,h]=plan().board,narrow=h<70;
 round(x-1,y-1,w+2,h+2,tan,4);round(x,y,w,h,black,3);
 // Long names give way to the speed: first the artist goes, then the end of the title.
 const space=w-20-textWidth(rpm),name=shorten(title,space);
 letters(name,x+7,y+6,cream);if(textWidth(name)+4+textWidth(artist)<=space)letters(artist,x+11+textWidth(name),y+6,tan);
 letters(rpm,x+w-7-textWidth(rpm),y+6,brass);
 const mx=x+7,my=y+16,mw=w-14,mh=narrow?26:32,mid=my+mh/2;
 const {lock,edge:rimR}=side?.size??cuts12,across=r=>mx+Math.round((r-lock)/(rimR-lock)*(mw-1));
 rect(mx,my,mw,mh,'#2a1d17');
 if(side){
  side.tracks.forEach((t,n)=>{
   const from=across(t.r1),to=across(t.r0),l=levels[n];
   for(let i=from;i<=to;i++){
    const f=(to-i)/Math.max(1,to-from);let v=side.blank?0:.3;
    if(l){const j=Math.floor(f*(l.length/2-1)),k=Math.max(1,Math.floor(l.length/2/(to-from)));v=0;for(let q=j;q<Math.min(l.length/2,j+k);q++)v+=l[q*2]/255;v/=k}
    const tall=Math.max(1,Math.round(v**1.7*(mh/2-1)*1.35)),done=t.g0+(t.g1-t.g0)*f<groove;
    rect(i,mid-tall,1,2*tall,l?(done?orange:i%2?'#8b5a3a':'#a56a42'):grey);
   }
   const name=String(n+1);letters(name,Math.round((from+to-textWidth(name))/2),my+mh+3,groove>=t.g0&&groove<t.g1&&down?orange:tan);
  });
  if(needle!==undefined&&needle<rimR+.05){
   // The marker sinks towards the music as the needle comes down.
   const nx=clamp(across(needle),mx+3,mx+mw-4),col=good?lime:cream,top=Math.round(my+(1-height)*(mh/2-7));
   for(let j=0;j<mh;j+=down?1:3)rect(nx,my+j,1,down?1:2,col);
   if(!down)for(let i=0;i<4;i++)rect(nx-3+i,top+i,7-2*i,1,col);
   if(down)rect(nx-1,mid-1,3,3,cream);
  }
 }else{
  // With nothing on the platter, it reads out the sleeve you are looking at.
  const lines=[...twoLines(caps(front.title),mw-8),shorten(caps(front.artist),mw-8)],top=my+Math.round((mh-(lines.length*9-3))/2);
  lines.forEach((text,i)=>letters(text,mx+Math.round((mw-textWidth(text))/2),top+i*9,i===lines.length-1?tan:tea));
 }
 letters(status,x+7,y+h-(narrow?9:11),tea);
}
function hintTag(text,x,y,up,bounce){
 const {size:[w],board:[bx,by,,bh]}=plan(),tw=textWidth(text)+10,n=bounce;
 // The arrow points at the part, and the words sit behind it.
 const ty=up?y+9:y-20;
 // Stay inside the picture, and beside the display rather than over it.
 let left=Math.round(clamp(x-tw/2,2,w-tw-2));
 if(x<bx&&ty<by+bh+2&&ty+14>by)left=Math.min(left,bx-tw-4);
 round(left-1,ty-1,tw+2,14,tan,3);round(left,ty,tw,12,black,2);letters(text,left+5,ty+3,cream);
 for(let i=0;i<5;i++){
  const ay=up?y+n+5-i:y-n-6+i;
  rect(x-5+i,ay,11-2*i,1,black);rect(x-4+i,ay,9-2*i,1,orange);
 }
}

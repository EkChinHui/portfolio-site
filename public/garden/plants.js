// The plants, each drawn once from a few simple strokes. A drawing has its
// origin where the pot stands, with y going up the screen as it gets smaller.
const TAU=Math.PI*2;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t;
const rgb=hex=>{const n=parseInt(hex.slice(1),16);return (0xff000000|(n&255)<<16|(n>>8&255)<<8|n>>16)>>>0};
const ramp=str=>str.split(' ').map(hex=>rgb('#'+hex));
// Every ramp runs from the darkest shade to the lightest.
const RAMPS={
 leaf:ramp('39411f 4f5d29 6c782e 8f9d49 a9b665 ced888'),
 lime:ramp('5f6b2c 7f8d3c a9b665 c3cd7c d9df9a e9ecbb'),
 glossy:ramp('26381f 38522a 4f7034 6d9145 93b35c bfd388'),
 deep:ramp('20372b 2f5440 47725a 5f9169 89b482 b3d3a8'),
 silver:ramp('3f4a35 5a6b4a 7c8f66 a3b487 c4cfa6 dde3c4'),
 gold:ramp('8f6a24 b98a37 d8a657 e6c07b f0d9a0 fbf1c7'),
 plum:ramp('3b1f36 5a2a50 7d3a6b a04d83 d3869b ebb9c4'),
 brown:ramp('4a2a1c 6e3c22 8b4a2b b4623a d67f4c f2c08d'),
 bark:ramp('35261d 523a2b 75543c 97704f b88f69 d3b18b'),
 straw:ramp('75543c 97704f b88f69 d3b18b ebdbb2 fbf1c7'),
 clay:ramp('5e3120 8b4a2b b4623a e78a4e f2c08d'),
 black:ramp('141413 1e1d1c 32302f 504945 928374'),
 sand:ramp('7a5a41 a67f5f cda47e e3c39a f3dfc0'),
 grey:ramp('3c3836 504945 7c6f64 a89984 d5c4a1'),
 white:ramp('928374 bdae93 d5c4a1 ebdbb2 fbf1c7'),
 slate:ramp('37464a 4f686a 6c9490 7daea3 b3d0c6'),
 soil:ramp('1f1713 2b1f18 3d2b20 523a2b 75543c'),
};

// The sheet being drawn on, and the breeze from -1 to 1 that moves the leaves.
const SHEET={w:220,h:220,x:110,y:205};
let px=null,breeze=0,gust=null;
function put(x,y,col){
 // Leaf tips move by whole pixels and the base stays put.
 if(gust){
  if(gust.flat)y+=Math.round(gust.move*Math.abs(x-gust.x)/gust.len);
  else x+=Math.round(gust.move*Math.abs(y-gust.y)/gust.len);
 }
 x=Math.round(x)+SHEET.x;y=Math.round(y)+SHEET.y;
 if(x>=0&&y>=0&&x<SHEET.w&&y<SHEET.h)px[y*SHEET.w+x]=col;
}
function dice(seed){
 return()=>{seed=seed+0x6d2b79f5|0;let n=Math.imul(seed^seed>>>15,1|seed);n^=n+Math.imul(n^n>>>7,61|n);return((n^n>>>14)>>>0)/4294967296};
}
// Pick a shade, mixing neighbours with the same dither as everything else.
function shade(colors,tone,x,y){
 const v=clamp(tone,0,.999)*(colors.length-1),i=v|0;
 return colors[v-i>threshold(x+64,y+256)?i+1:i];
}
// Let whatever is drawn next sway about (x, y).
function loose(x,y,angle,len,most=1.5){gust={x,y,len:Math.max(4,len),flat:Math.abs(Math.cos(angle))>.6,move:breeze*most}}
const still=()=>{gust=null};

// A leaf: walk from its base, turning towards the ground by `droop`, and fill
// across. `color` gets how far along (0 to 1), how far across (-1 to 1) and
// whether that side faces the light.
const oval_=t=>Math.sin(Math.PI*clamp(t*.96+.03,0,1))**.75;
const spear=t=>t<.35?mix(.35,1,t/.35):(1-t)/.65;
function blade(x,y,angle,len,wide,color,{droop=0,shape=oval_}={}){
 const n=Math.ceil(len*2);
 for(let i=0;i<=n;i++){
  const t=i/n,w=wide*shape(t),dx=Math.cos(angle),dy=Math.sin(angle);
  for(let k=-Math.ceil(w*2);k<=Math.ceil(w*2);k++){
   if(Math.abs(k/2)>w&&k)continue;
   const v=w?clamp(k/2/w,-1,1):0,col=color(t,v,v*(Math.abs(dx)<.2?-1:dx)<0);
   if(col)put(x-dy*k/2,y+dx*k/2,col);
  }
  x+=dx/2;y+=dy/2;angle+=droop*Math.cos(angle)/2;
 }
 return [x,y,angle];
}
// A plain leaf: one shade, lighter on the lit side, with a midrib.
const plain=(colors,tone,rib=true)=>(t,v,lit)=>colors[clamp(tone+(lit?1:0)-(rib&&Math.abs(v)<.12&&t<.85?1:0),0,5)];

// A stem through a list of points, thinning from r0 to r1, lit from the left.
function stem(points,r0,r1,colors){
 const path=[];
 points.forEach((q,i)=>{
  if(!i)return path.push(q);
  // Round the corners with a Catmull-Rom curve.
  const a=points[i-1],z=points[Math.max(0,i-2)],e=points[Math.min(points.length-1,i+1)];
  const n=Math.ceil(Math.hypot(q[0]-a[0],q[1]-a[1])*1.5);
  for(let s=1;s<=n;s++){
   const t=s/n,f=k=>.5*(2*a[k]+(q[k]-z[k])*t+(2*z[k]-5*a[k]+4*q[k]-e[k])*t*t+(3*a[k]-z[k]-3*q[k]+e[k])*t*t*t);
   path.push([f(0),f(1)]);
  }
 });
 path.forEach(([x,y],i)=>{
  const w=Math.max(1,Math.round(2*mix(r0,r1,i/path.length))),next=path[Math.min(i+1,path.length-1)],last=path[Math.max(0,i-1)];
  const steep=Math.abs(next[1]-last[1])>=Math.abs(next[0]-last[0]);
  for(let k=0;k<w;k++){
   const u=Math.round((steep?x:y)-(w-1)/2)+k,X=steep?u:Math.round(x),Y=steep?Math.round(y):u;
   put(X,Y,shade(colors,w>1?.8-.65*k/(w-1):.55,X,Y));
  }
 });
 return path;
}
// A spine with a row of leaflets on both sides, like a comb.
function comb(x,y,angle,len,wide,colors,tone,droop=.03){
 const n=Math.round(len);
 for(let i=1;i<=n;i++){
  const dx=Math.cos(angle),dy=Math.sin(angle);x+=dx;y+=dy;angle+=droop*Math.cos(angle);
  const w=i<2||i>=n?1:i>n-3?wide-1:wide;
  if(i%2)for(let k=1;k<=w;k++)for(const e of [-1,1])put(x-e*dy*k+dx*k*.4,y+e*dx*k+dy*k*.4,colors[clamp(tone+(e*dx>0?-1:0),0,5)]);
  put(x,y,colors[clamp(tone-1,0,5)]);
 }
}

// A pot of width w and height h, seen from a little above, with soil or gravel.
function pot({w,h,taper=3,rim=0,colors,top=colors[colors.length-2],fill='soil',look,ribs=0}){
 const ry=Math.max(2,Math.round(w*.09)),half=j=>w/2-(j<rim?0:(rim?1.5:0)+taper*j/h);
 for(let j=0;j<h+ry-1;j++){
  for(let x=-Math.ceil(w/2);x<w/2;x++){
   const across=(x+.5)/half(Math.min(j,h));
   if(Math.abs(across)>1)continue;
   // The foot of the pot curves like its rim.
   if(j>h-1+(ry-1)*Math.sqrt(1-across*across)-(ry-1)*.6)continue;
   const u=(across+1)/2,y=j-h;
   const n=look?look(u,j,x):.92-.75*u-(rim&&j===rim?.35:0)+(ribs&&(x&1)?-ribs:0)+(u>.95?.12:0);
   put(x,y,shade(colors,n,x,y));
  }
 }
 const roll=dice(w*7+h);
 for(let j=-ry;j<=ry;j++){
  const r=Math.round((w/2)*Math.sqrt(1-j*j/(ry*ry+.6)));
  for(let x=-r;x<r;x++){
   const inside=Math.abs(x+.5)<(w/2-2)*Math.sqrt(Math.max(0,1-j*j/((ry-.4)**2)));
   const n=roll();
   put(x,j-h,!inside?top:fill==='gravel'?(n<.3?RAMPS.grey[3]:n<.55?RAMPS.sand[2]:n<.75?RAMPS.white[2]:RAMPS.soil[3]):
    fill==='grit'?(n<.7?RAMPS.bark[3]:RAMPS.bark[4]):RAMPS.soil[n<.2?4:n<.5?3:2]);
  }
 }
}
// A see-through tub: the soil shows, with a rim and a few glints.
function tub(w,h,taper=3){
 const body=(u,j,x)=>u<.04||u>.95?.99:u>.1&&u<.17&&j>3&&j<h-3?.9:.25+.2*Math.sin(x*1.7+j*2.3);
 pot({w,h,taper,colors:[...RAMPS.soil,RAMPS.grey[3]],top:RAMPS.white[2],look:body});
}
function saucer(w,colors){
 for(let j=-2;j<=2;j++){const r=Math.round(w/2*Math.sqrt(1-j*j/6));for(let x=-r;x<r;x++)put(x,j-1,colors[j>0?1:j<-1?3:2])}
}
// Small hand-placed pictures. Each digit is a step on the ramp.
function bitmap(rows,x,y,colors,flip){
 rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch!=='.')put(x+(flip?row.length-1-i:i)-(row.length>>1),y+j,colors[+ch])}));
}

const draw={
 // A tall forked tree, thick with combs of leaflets that hang in bunches.
 everfresh(){
  pot({w:28,h:21,taper:4,rim:3,colors:RAMPS.black,fill:'gravel'});
  const roll=dice(5),limbs=[
   [[-10,-84],[-19,-102],[-34,-120],[-52,-138],[-62,-162]],
   [[-36,-122],[-52,-122],[-68,-116]],
   [[-10,-84],[0,-104],[9,-130],[8,-160],[11,-176]],
   [[7,-124],[-6,-144],[-16,-172]],
  ];
  // One leaf: a short stalk with pairs of combs that hang from it.
  const leaf=(x,y,side,len,tone)=>{
   const a=side<0?Math.PI+.3:-.3;
   loose(x,y,0,len);
   comb(x+side*len*.3,y-1,a+side*.95,len*.8,2,RAMPS.leaf,tone-1,.07);
   comb(x+side*len*.35,y-2,a+side*.1,len*.85,2,RAMPS.leaf,tone,.07);
   comb(x+side*len*.12,y,a+side*1.5,len*.6,2,RAMPS.leaf,tone-1,.05);
   still();
  };
  stem([[0,-22],[-1,-42],[-6,-62],[-10,-84]],2.1,1.6,RAMPS.bark);
  const nodes=[];
  for(const limb of limbs){
   const path=stem(limb,1.4,.6,RAMPS.bark);
   for(let i=20;i<path.length-6;i+=17)nodes.push([...path[i],0]);
   nodes.push([...path.at(-1),1]);
  }
  nodes.sort((a,b)=>b[1]-a[1]);
  nodes.forEach(([x,y,tip],i)=>{
   for(const side of i%2?[-1,1]:[1,-1])leaf(x,y-(side<0?3:0),side,17+roll()*3,2+(tip||roll()<.35?1:0));
   if(tip){loose(x,y,-1.5,12,1);comb(x,y,-1.9,11,2,RAMPS.leaf,4,.06);comb(x,y,-1.1,10,2,RAMPS.leaf,3,.06);still()}
  });
  leaf(-7,-64,-1,13,3);leaf(-2,-48,1,12,3);
 },
 // Its little one, in front.
 sprout(){
  pot({w:16,h:11,taper:2,rim:2,colors:RAMPS.black,fill:'gravel'});
  stem([[0,-12],[1,-20],[-1,-29]],.8,.5,RAMPS.bark);
  loose(0,-24,0,14,1);
  for(const [x,y,a,l,t] of [[0,-20,-.1,12,2],[0,-21,3.3,12,2],[-1,-27,-.5,12,3],[-1,-28,3.7,12,3],[-1,-29,-1.4,9,4]])comb(x,y,a,l,2,RAMPS.leaf,t,.05);
  still();
 },
 // A swollen foot, a thin trunk and whorls of long narrow fingers.
 bottle(){
  pot({w:40,h:25,taper:5,rim:2,colors:RAMPS.black,top:RAMPS.grey[2],fill:'grit'});
  blade(-5,-25,-1.75,13,5,(t,v)=>shade(RAMPS.brown,.55-.35*v,v*8|0,t*20|0));
  blade(3,-24,-1.45,17,6.5,(t,v)=>shade(RAMPS.brown,.6-.38*v,v*9|0,t*20|0),{shape:t=>t<.5?oval_(t+.12):mix(.98,.2,(t-.5)*2)});
  stem([[4,-36],[8,-52],[10,-76],[9,-96],[4,-108],[1,-124]],1.7,.9,RAMPS.bark);
  stem([[8,-96],[16,-108],[20,-118]],.9,.5,RAMPS.bark);
  stem([[2,-116],[-10,-126],[-16,-130]],.8,.5,RAMPS.bark);
  const whorl=(x,y,list,tone)=>{for(const [a,l] of list){loose(x,y,a,l,2);blade(x,y,a,l,1.45,plain(RAMPS.leaf,tone,false),{droop:.045,shape:spear});still()}};
  whorl(-17,-130,[[2.5,22],[3.3,27],[3.9,24],[-1.2,18],[1.5,24],[.9,20]],2);
  whorl(20,-118,[[.3,27],[-.4,30],[-1.1,24],[1.2,24],[1.9,22],[-2.2,18]],2);
  whorl(0,-126,[[-.3,32],[-.9,30],[-1.5,24],[-2.2,28],[-2.8,32],[2.7,26],[.6,26],[1.4,20]],3);
  whorl(0,-127,[[-1.2,16],[-2,15],[-.1,18],[3.2,18]],4);
 },
 // Two slim trunks wound round each other, under wide ferny fronds.
 jacaranda(){
  pot({w:32,h:20,taper:4,rim:5,colors:RAMPS.clay,fill:'gravel'});
  const a=[[-4,-21],[-6,-32],[1,-42],[3,-50],[-4,-58],[-5,-66],[2,-78]],b=[[3,-21],[3,-32],[-3,-42],[-3,-50],[4,-58],[5,-66],[1,-76]];
  stem(a,1.2,.8,RAMPS.bark);stem(b,1.2,.8,RAMPS.straw);stem(a.slice(3,5),1,1,RAMPS.bark);
  const frond=(x,y,angle,len,tone,colors=RAMPS.leaf)=>{
   loose(x,y,angle,len,2);
   const n=Math.round(len);
   for(let i=1;i<=n;i++){
    const dx=Math.cos(angle),dy=Math.sin(angle);x+=dx;y+=dy;angle+=.022*Math.cos(angle);
    put(x,y,colors[tone-1]);
    // Side sprigs, longest near the base, each with tiny teeth.
    if(i>5&&i%4===0)for(const e of [-1,1]){
     const l=Math.round(7*Math.sin(Math.PI*clamp(.25+.75*i/n,0,1))**.8)+1,q=angle+e*1.05;
     for(let k=1;k<=l;k++){
      const X=x+Math.cos(q)*k,Y=y+Math.sin(q)*k;
      put(X,Y,colors[clamp(tone+(e*dx<0?1:0),0,5)]);
      if(k%2&&k<l)put(X+dx,Y+dy,colors[clamp(tone+(e*dx<0?0:-1),0,5)]);
     }
    }
   }
   still();
  };
  frond(-4,-60,3.3,26,2);frond(4,-60,-.15,26,2);
  frond(1,-76,-.38,40,3);frond(1,-76,3.52,40,3);
  frond(1,-78,-1.05,36,4);frond(1,-78,4.2,36,4);
 },
 // Grown from a seed: a bare stem with a few big leaves hanging at the top.
 avocado(){
  tub(20,17,3);
  blade(0,-17,-1.6,6,3.6,(t,v)=>RAMPS.brown[v<0?2:1]);
  stem([[0,-21],[2,-34],[1,-48],[-2,-58],[-6,-62]],1,.6,RAMPS.lime.slice(0,4));
  const leaf=(x,y,a,l,w,tone,burn)=>{loose(x,y,a,l);blade(x,y,a,l,w,(t,v,lit)=>t+Math.abs(v)*.12>burn?RAMPS.brown[t>.93?2:3]:t+Math.abs(v)*.2>burn-.1?RAMPS.gold[2]:plain(RAMPS.leaf,tone)(t,v,lit),{droop:.06});still()};
  leaf(-1,-56,.54,17,4.2,1,2);leaf(-4,-61,2.79,20,4.6,1,.92);leaf(-5,-62,1.94,21,4.8,2,2);leaf(-3,-60,.99,16,3.8,3,2);
  leaf(-6,-62,3.84,8,2,4,2);
 },
 // Moss, wood and little ferns behind glass.
 jar(){
  const roll=dice(9),in_=(x,y)=>Math.abs(x)<15&&y>-46&&y<-2;
  for(let y=-46;y<0;y++)for(let x=-15;x<15;x++){
   const deep=y>-11+2*Math.sin(x*.4),n=roll();
   if(deep)put(x,y,RAMPS.soil[n<.3?3:n<.7?2:1]);
   else if(threshold(x+64,y+256)<.1)put(x,y,RAMPS.slate[1]);
  }
  stem([[9,-10],[2,-24],[-7,-40]],2.6,1.6,RAMPS.bark);
  for(let i=0;i<46;i++){const x=-13+roll()*26,l=4+roll()*9;blade(x,-9+roll()*3,-1.57+(roll()-.5)*.8,l,.4,()=>RAMPS.leaf[2+(i%4)])}
  for(const [x,h] of [[10,-34],[6,-29],[12,-27]]){for(let i=0;i<14;i++){const w=Math.round(i*.28)+1;for(let k=-w;k<=w;k++)if((k+i)&1)put(clamp(x+k,-14,13),h+i,RAMPS.deep[k<0?4:3])}}
  // The glass: walls, glints, a thick foot and a lid with a round knob.
  for(let y=-48;y<0;y++){put(-16,y,RAMPS.white[1]);put(15,y,RAMPS.white[0]);if(y>-42&&y<-8&&y%9)put(-13,y,RAMPS.white[3]);if(y>-40&&y<-24)put(-11,y,RAMPS.white[2])}
  for(let x=-17;x<17;x++){put(x,-1,RAMPS.white[1]);put(x,0,RAMPS.white[0]);if(Math.abs(x)<16)put(x,1,RAMPS.grey[1])}
  for(let j=0;j<6;j++){const w=j<2?14-(1-j)*4:18;for(let x=-w;x<w;x++)put(x,-54+j,shade(RAMPS.white,j===2||j===5?.95:.62-.02*x,x,j))}
  for(let j=-4;j<=4;j++){const w=Math.round(Math.sqrt(20-j*j));for(let x=-w;x<w;x++)put(x,-59+j,shade(RAMPS.white,.75-.08*(x+j),x,j))}
  put(-2,-61,RAMPS.white[4]);put(-1,-62,RAMPS.white[4]);
 },
 // Kinked woody stems that lean a long way out, tipped with threads.
 desert(){
  pot({w:30,h:25,taper:1,colors:RAMPS.sand,fill:'gravel'});
  const a=stem([[2,-26],[-6,-31],[-18,-32],[-26,-38],[-34,-50],[-46,-62],[-60,-70]],1.7,.6,RAMPS.bark);
  const b=stem([[-24,-36],[-28,-46],[-36,-58],[-42,-70],[-44,-78]],1.1,.6,RAMPS.bark);
  const tuft=(x,y,list)=>list.forEach(([g,l],i)=>{loose(x,y,g,l,2);blade(x,y,g,l,.4,()=>RAMPS[i%3?'leaf':'lime'][2+i%3],{droop:.09});still()});
  tuft(-60,-70,[[3.3,13],[3.9,14],[2.7,13],[-1.9,11],[-1.1,13],[1.9,14],[-.5,12],[4.4,12]]);
  tuft(-44,-78,[[3.5,14],[4.1,12],[-1.6,8],[-1,12],[-.4,14],[2.6,14],[.4,14]]);
  tuft(-51,-65,[[3.7,12],[2.4,13],[-1.3,11],[.9,12],[1.7,12]]);
  tuft(-38,-60,[[-.8,12],[-.2,13],[.8,12],[2.4,12],[3.6,11]]);
  tuft(-32,-48,[[-.5,9],[.5,10],[2.6,9]]);
 },
 // Golden Hahnii: short pointed blades in a rosette, green down the middle.
 hahnii(){
  pot({w:32,h:17,taper:4,rim:3,colors:RAMPS.clay});
  sword(0,-17,[[2.75,24],[.4,24],[3.3,27],[-.15,27],[3.75,26],[-.6,27],[4.1,28],[-1,28],[4.45,27],[-1.35,26],[2.9,17],[.15,17],[3.6,18],[-.45,18],[4.3,17],[-1.15,17]],4.2);
 },
 hahniiA(){
  pot({w:18,h:11,taper:2,rim:2,colors:RAMPS.clay});
  sword(0,-11,[[3.1,16],[.1,15],[3.8,18],[-.7,18],[4.5,19],[-1.3,16],[3.5,11],[-.3,11]],3.1);
 },
 hahniiB(){
  pot({w:18,h:12,taper:2,colors:RAMPS.white});
  sword(0,-12,[[3.2,14],[-.1,16],[3.9,16],[-.8,18],[4.6,17],[-.4,11]],3);
 },
 // A wide ribbed bowl of moss with a piece of bark.
 moss(){
  pot({w:54,h:17,taper:5,colors:RAMPS.white,ribs:.14});
  const roll=dice(4);
  const lump=(x,y,w,h,colors,tone)=>{for(let j=-h;j<=1;j++){const r=w*Math.sqrt(1-clamp(-j/h,0,1)**2);for(let i=-Math.round(r);i<r;i++)put(x+i,y+j,shade(colors,tone-.3*(i/w)-.35*(j+h)/h+roll()*.22,x+i,y+j))}};
  lump(-13,-16,10,5,RAMPS.leaf,.7);lump(16,-17,8,4,RAMPS.leaf,.62);lump(5,-19,10,6,RAMPS.brown,.62);
  lump(-3,-15,9,4,RAMPS.leaf,.85);lump(12,-14,9,3,RAMPS.leaf,.8);lump(-17,-14,5,2,RAMPS.lime,.6);
 },
 // Purple triangles in threes, folded like umbrellas on thin stalks.
 oxalis(){
  pot({w:32,h:24,taper:5,rim:7,colors:RAMPS.black,top:RAMPS.grey[2]});
  const big=['.......4.......','.....44433.....','...444433333...','.4444433333322.','444443323333222','.4443.332.32222','..43..3222..22.','......322...2..','.......2.......'];
  const small=['.....44....','...444333..','.4444333332','44443323222','.443.322.2.','..4..322...','......2....'];
  const shut=['...4...','..443..','.44433.','4443332','.433322','..3222.','...22..'];
  const list=[[-29,-30,shut,1],[30,-31,shut,0],[-25,-43,small,0],[25,-45,small,1],[-16,-58,big,0],[18,-61,big,1],[-6,-46,small,1],[9,-49,small,0],[-7,-72,small,0],[6,-75,big,0]];
  for(const [x,y] of list){loose(0,-24,-1.5,45,1.5);stem([[x*.18,-24],[x*.62,mix(-24,y,.62)],[x,y+3]],.4,.4,RAMPS.straw.slice(1,4));still()}
  for(const [x,y,rows,flip] of list){loose(0,-24,-1.5,45,1.5);bitmap(rows,x,y-1,RAMPS.plum,flip);still()}
  loose(0,-24,-1.5,45,1.5);
  stem([[1,-24],[-14,-56],[-19,-76]],.4,.4,RAMPS.straw.slice(1,4));bitmap(['5.5','454','.4.'],-19,-79,RAMPS.plum);
  still();
 },
 // A white ghost and a Fukurokuryuzinboku, sharing a painted bowl.
 columns(){
  pot({w:26,h:13,taper:6,colors:RAMPS.slate,fill:'gravel',look:(u,j)=>j===4||j===8?.95:.8-.7*u});
  for(let i=0;i<41;i++){
   // Cream, with rows of spines.
   const x=-6+Math.round(Math.sin(i*.09)*-1.5),y=-13-i,w=i>37?1:2;
   for(let k=-w;k<=w;k++)put(x+k,y,RAMPS.white[k<0?4:k<1?3:1]);
   if(i%4===1&&i<38){put(x-3,y,RAMPS.white[3]);put(x-4,y-1,RAMPS.white[2])}
   if(i%4===3&&i<38){put(x+3,y,RAMPS.white[1]);put(x+4,y-1,RAMPS.white[1])}
   if(i%4===2&&i<37)put(x,y,RAMPS.grey[2]);
  }
  for(let i=0;i<36;i++){
   // Green, stacked with round knobs.
   const x=5+Math.round(i*.05),y=-13-i,w=i>33?1:2;
   for(let k=-w;k<=w;k++)put(x+k,y,RAMPS.lime[k<0?2:k<1?1:0]);
   const j=i%5;
   if(i<33&&j<3)for(const s of [-1,1])for(let k=0;k<(j===1?2:1);k++)put(x+s*(3+k),y,RAMPS.lime[s<0?4-(j===0):2-(j===0)]);
   if(i<33&&j===4){put(x-1,y,RAMPS.lime[5]);put(x,y,RAMPS.lime[4]);put(x+1,y,RAMPS.lime[2])}
  }
 },
 // Shield leaves with pale veins, on a shaggy little trunk.
 alocasia(){
  saucer(36,RAMPS.brown);
  tub(28,16,4);
  const shield=t=>t<.22?mix(.55,1,t/.22):((1-t)/.78)**.8;
  const leaf=(sx,sy,x,y,a,l,w,colors,tone)=>{
   loose(sx,sy,-1.5,Math.abs(y-sy)+l,1.5);
   stem([[sx,sy],[mix(sx,x,.5)+(x>sx?-1:1),mix(sy,y,.65)],[x,y]],.8,.6,RAMPS.lime.slice(1,4));
   blade(x-Math.cos(a)*l*.2,y-Math.sin(a)*l*.2,a,l,w,(t,v,lit)=>{
    if(t<.16&&Math.abs(v)<.35)return 0;
    const vein=Math.abs(v)<.09||Math.abs((t*l*1.1-Math.abs(v)*w*.8+60)%6)<.9&&Math.abs(v)<.85;
    return colors[clamp(tone+(lit?1:0)+(vein?2:0),0,5)];
   },{droop:.02,shape:shield});
   still();
  };
  leaf(2,-34,12,-46,-.5,24,8,RAMPS.deep,0);
  leaf(-2,-36,-13,-56,2.2,26,8,RAMPS.leaf,2);
  leaf(3,-36,14,-42,1.05,28,10,RAMPS.deep,1);
  for(let i=0;i<24;i++){
   const w=4-(i>19?1:0)+(i%4===0?1:0);
   for(let k=-w;k<w;k++)put(k,-16-i,i%4===0?RAMPS.brown[1]:shade(RAMPS.brown,.75-.09*(k+4)+(i%4===1?.15:0),k,i));
   if(i%4===2){put(-w-1,-16-i,RAMPS.brown[4]);put(w,-15-i,RAMPS.brown[2])}
  }
  put(0,-40,RAMPS.brown[3]);put(1,-41,RAMPS.brown[4]);put(2,-42,RAMPS.brown[4]);
  leaf(4,-17,9,-21,.5,10,4,RAMPS.lime,1);
 },
 // Split hearts on long stalks, at the foot of a leaning moss pole.
 monstera(){
  pot({w:28,h:19,taper:4,colors:RAMPS.grey});
  const roll=dice(8);
  const pole=()=>{for(let i=0;i<54;i++){
   const x=Math.round(4+i*.15);
   for(let k=-3;k<=3;k++)put(x+k,-19-i,i%4===3||Math.abs(k)===3?RAMPS.glossy[0]:RAMPS.straw[clamp((roll()*3|0)+(k<0?1:0),0,3)]);
  }};
  const heart=t=>t<.3?mix(.62,1,Math.sin(t/.3*Math.PI/2)):((1-t)/.7)**.72;
  const leaf=(points,a,l,w,tone,slits)=>{
   const [x,y]=points.at(-1);
   loose(3,-20,-1.5,Math.abs(y+20)+l,1.5);
   stem([[3,-20],...points],.6,.5,RAMPS.lime.slice(0,3));
   blade(x-Math.cos(a)*l*.22,y-Math.sin(a)*l*.22,a,l,w,(t,v,lit)=>{
    if(t<.18&&Math.abs(v)<.3)return 0;
    if(slits.some(([at,side])=>v*side>.25&&Math.abs(t-at-Math.abs(v)*.14)<.062))return 0;
    return RAMPS.glossy[clamp(tone+(lit?1:0)+(Math.abs(v)<.1?1:0),0,5)];
   },{droop:.015,shape:heart});
   still();
  };
  leaf([[-12,-38],[-27,-46]],2.15,21,7,1,[[.4,1],[.62,-1]]);
  leaf([[16,-34],[26,-34]],1.2,20,7,1,[[.45,-1]]);
  pole();
  leaf([[-9,-30],[-19,-30]],1.95,20,7,2,[[.4,-1]]);
  leaf([[2,-38],[-3,-54]],2,23,8.5,3,[[.36,-1],[.58,-1],[.42,1]]);
  leaf([[12,-26],[20,-19]],1.45,21,7,2,[[.42,1]]);
  leaf([[-2,-26],[-6,-24]],1.85,26,9,2,[[.34,-1],[.56,-1],[.42,1],[.64,1]]);
 },
 // Staghorn ferns on boards. Papery shields hold on, and antlers hang.
 staghornA(){
  board(40,56,RAMPS.bark,.05);
  shieldFrond(1,-36,13,15);
  const o=[1,-33];
  antler(...o,-2.2,30,2.2,RAMPS.silver,2,[0]);
  antler(...o,-.5,30,3.6,RAMPS.silver,3,[0],.07);
  antler(...o,3.3,36,2.8,RAMPS.silver,1,[-.35,.3],.05);antler(...o,3,42,2.8,RAMPS.silver,2,[-.4,.05,.4],.045);
  antler(...o,2.5,42,3,RAMPS.silver,2,[-.35,.3],.04);antler(...o,1.6,34,3,RAMPS.silver,3,[-.3,.35]);
 },
 staghornB(){
  board(44,64,RAMPS.straw,.0);
  shieldFrond(0,-42,14,19);
  const o=[2,-32];
  antler(...o,-2.5,30,7,RAMPS.leaf,2,[-.7,-.3,.15,.55],.0,1);antler(...o,-.75,28,6.5,RAMPS.leaf,3,[-.5,0,.45],.0,1);
  antler(...o,-1.75,24,5.5,RAMPS.leaf,3,[-.45,.1,.5],.0,1);
  antler(...o,2.35,38,3.6,RAMPS.leaf,2,[-.45,.3],.04);antler(...o,1.35,58,4.4,RAMPS.leaf,2,[-.5,-.12,.3],.01);
 },
 // The climbing Hoya: narrow leaves in pairs on long wandering shoots.
 hoyaVine(){
  saucer(24,RAMPS.black);
  // Wires up to a hook.
  for(let i=0;i<=52;i++){for(const s of [-1,1])if(i<44)put(s*mix(10,0,i/44),-18-i,RAMPS.grey[2]);put(0,-18-i,RAMPS.grey[3])}
  bitmap(['.33','3..','3.3','.3.'],0,-74,RAMPS.grey);
  pot({w:22,h:16,taper:3,rim:2,colors:RAMPS.black});
  const pair=(x,y,l,tone,colors)=>{loose(x,y,1.5,l,1.2);for(const s of [-1,1])blade(x,y,1.57-s*.5,l,1.25,plain(colors,tone+(s<0?1:0),false),{shape:spear});still()};
  const shoot=(points,l,tone,step=11)=>{const path=stem(points,.5,.4,RAMPS.lime.slice(0,3));for(let i=8;i<path.length;i+=step)pair(...path[i],l*(1-.3*i/path.length),tone,i>path.length*.85?RAMPS.leaf:RAMPS.deep)};
  shoot([[0,-17],[-10,-36],[-19,-38],[-25,-26]],13,0);shoot([[0,-17],[10,-36],[18,-38],[24,-26]],13,0);
  shoot([[0,-17],[-3,-42],[-7,-58],[0,-65]],12,1);
  shoot([[0,-17],[-8,-46],[-16,-52],[-23,-45]],12,2);shoot([[0,-17],[7,-46],[14,-52],[21,-46]],12,2);
  shoot([[0,-17],[4,-36],[9,-40],[12,-30]],11,3);shoot([[0,-17],[-5,-33],[-10,-36],[-12,-28]],11,3);
  shoot([[4,-46],[16,-63],[32,-66],[47,-59]],11,2,10);
 },
 // The other Hoya: a few broad thick leaves.
 hoyaBroad(){
  pot({w:20,h:14,taper:3,colors:RAMPS.white});
  const leaf=(x,y,a,l,w,tone,colors=RAMPS.lime)=>{loose(x,y,a,l,1);blade(x,y,a,l,w,plain(colors,tone),{droop:.02});still()};
  stem([[1,-15],[0,-26],[3,-38],[2,-44]],1,.8,RAMPS.straw);
  leaf(2,-41,3.4,15,3.8,1,RAMPS.leaf);leaf(3,-41,-.1,17,4.4,0);
  leaf(1,-24,-.45,20,5.4,1,RAMPS.leaf);leaf(0,-23,3.6,16,4.6,2,RAMPS.leaf);
  leaf(2,-43,-.75,17,4.4,1);leaf(3,-42,.75,17,4.2,1);leaf(2,-44,4.1,13,3.6,2);
 },
 // Crinkled leaves in a wheel, on a thick stem in a round pot.
 rosette(){
  for(let y=-17;y<=1;y++){
   const w=Math.round(13*Math.sqrt(Math.max(0,1-((y+8)/10.5)**2)));
   for(let x=-w;x<w;x++)put(x,y,shade(RAMPS.grey,.72-.028*(x+13)-.012*(y+17)+.06*Math.sin(y*1.3+x*.3),x,y));
  }
  const roll=dice(3);
  for(let j=-2;j<=2;j++){const w=Math.round(8*Math.sqrt(1-j*j/5.5));for(let x=-w;x<w;x++){const n=roll();put(x,j-16,Math.abs(x+.5)>w-1.6||j===-2?RAMPS.grey[4]:n<.4?RAMPS.white[2]:n<.7?RAMPS.grey[3]:RAMPS.soil[3])}}
  stem([[1,-16],[-1,-23],[-5,-31]],2.2,1.8,RAMPS.straw);
  const wavy=(a,l,tone)=>{
   loose(-5,-33,a,l,1);
   blade(-5,-33,a,l,3.1,(t,v,lit)=>Math.abs(v)<.3&&t<.8?RAMPS.lime[3]:RAMPS.leaf[clamp(tone+(lit?1:0),0,5)],{droop:.015,shape:t=>oval_(t*.9+.08)*(.72+.34*Math.cos(t*l*1.6))});
   still();
  };
  for(const [a,l,t] of [[.5,15,1],[2.65,15,1],[1.2,13,1],[2,13,1],[0,17,2],[3.15,17,2],[-.45,17,3],[3.6,17,3],[-.95,16,3],[4.1,16,3],[-1.57,15,3],[.9,9,3],[2.3,9,3],[-.2,9,4],[3.4,9,4]])wavy(a,l,t);
 },
};
function sword(x,y,list,wide){
 for(const [a,l] of list){
  loose(x,y,a,l,1);
  blade(x+Math.cos(a)*2,y,a,l,wide,(t,v,lit)=>Math.abs(v)>.56||t>.94?RAMPS.gold[lit?3:2]:t*l%4<1.4?RAMPS.deep[lit?3:2]:RAMPS.deep[lit?2:1],{droop:.035,shape:t=>t<.45?mix(.62,1,t/.45):((1-t)/.55)**.7});
  still();
 }
}
function board(w,h,colors,tone){
 for(let y=-h;y<0;y++)for(let x=-w/2;x<w/2;x++){
  if((y===-h||y===-1)&&(x===-w/2||x===w/2-1))continue;
  const grain=Math.sin(x*.8+Math.sin(y*.11)*1.6)*.16+Math.sin(x*2.3+y*.05)*.08;
  put(x,y,x===w/2-1||y===-1?colors[0]:shade(colors,.5+tone+grain-.12*(x/w),x,y));
 }
}
function shieldFrond(x,y,w,h){
 for(let j=-h;j<=h;j++){
  const r=w*Math.sqrt(1-(j/h)**2)*(1+.08*Math.sin(j*1.7));
  for(let i=-Math.round(r);i<r;i++)put(x+i,y+j,shade(RAMPS.brown,.62-.3*i/w-.18*j/h+.12*Math.sin(Math.hypot(i,j+h)*1.1),x+i,y+j));
 }
 for(const [a,l] of [[-2,9],[-1.5,11],[-1,9]])blade(x,y-h+4,a,l,2.2,(t,v)=>RAMPS.brown[v<0?4:3]);
}
// One antler: a strap that widens, then splits into fingers.
function antler(x,y,angle,len,wide,colors,tone,fingers,droop=.05,up=0){
 loose(x,y,angle,len,up?1:1.5);
 const one=fingers.length===1,cut=one?1:up?.5:.52;
 const [u,v,a]=blade(x,y,angle,len*cut,wide,plain(colors,tone),{droop,shape:one?t=>oval_(t*.86+.12):t=>mix(.42,1,t**.8)});
 if(!one)fingers.forEach((f,i)=>{
  const s=(i-(fingers.length-1)/2)*wide*.62;
  blade(u-Math.sin(a)*s-Math.cos(a)*2,v+Math.cos(a)*s-Math.sin(a)*2,a+f,len*(1-cut)*(1-.12*(i%2)),wide*(up?.36:.48),plain(colors,tone,false),{droop,shape:t=>t<.75?mix(1,.8,t):1.6*(1-t)+.1});
 });
 still();
}

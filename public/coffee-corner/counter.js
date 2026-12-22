// The same threshold matrix and cell order as app/components/dither/core.ts.
const BAYER_8X8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
]
const threshold=(x,y)=>(BAYER_8X8[y&7][x&7]+.5)/64;
const counter=document.querySelector('#counter'), graph=counter.getContext('2d',{alpha:false,willReadFrequently:true});
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function dot(x,y,color){rect(Math.round(x),Math.round(y),1,1,color)}
function field(x,y,w,h,a,b,amount){
 if(a)rect(x,y,w,h,a);
 c.fillStyle=b;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  if(threshold(x+i,y+j)<(typeof amount==='function'?amount(i,j):amount))c.fillRect(x+i,y+j,1,1);
 }
}
function round(x,y,w,h,color,r=1){
 rect(x+r,y,w-2*r,h,color);
 for(let i=0;i<r;i++)rect(x+i,y+r-i,w-2*i,h-2*(r-i),color);
}
function line(x,y,u,v,color,size=1){
 const len=Math.max(1,Math.abs(u-x),Math.abs(v-y));
 for(let j=0;j<=len;j++)rect(Math.round(x+(u-x)*j/len),Math.round(y+(v-y)*j/len),size,size,color);
}
function disc(x,y,r,col){
 for(let i=-r;i<=r;i++){const w=Math.round(Math.sqrt(r*r-i*i));rect(x-w,y+i,2*w+1,1,col)}
}
function sparkle(x,y,r,col){
 rect(x-r,y,2*r+1,1,col);rect(x,y-r,1,2*r+1,col);
 if(r>2)rect(x-1,y-1,3,3,col)
}
const W=260,H=190,c=graph;
let paper,ink,edge,orange,brass,black,grey,tan,tea,red,green,blue;
function inks(){
 const light=document.documentElement.classList.contains('light');
 paper=light?'#fbf1c7':'#282828';ink=light?'#654735':'#ddc7a1';edge=light?'#4f3829':'#d4be98';
 orange='#e78a4e';brass='#d8a657';black='#191918';grey='#504945';tan='#928374';tea='#ebdbb2';red='#ea6962';green='#89b482';blue='#7daea3'
}
function oval(x,y,rx,ry,a,b,f){
 for(let j=-ry;j<=ry;j++){
  const dx=Math.round(rx*Math.sqrt(1-j*j/(ry*ry)));
  if(b)field(x-dx,y+j,dx*2+1,1,a,b,(i)=>f(i-dx,j));
  else rect(x-dx,y+j,dx*2+1,1,a);
 }
}
function metal(x,y,w,h){
 field(x,y,w,h,black,tea,(i,j)=>.43+.31*Math.cos(i*10/w-1.8)+.09*Math.sin(j*.4));
}
function ring(x,y,r){
 disc(x,y,r,tea);disc(x,y,r-1,tan);disc(x,y,r-2,black);
}
// Six-row bitmap type shared by the Silvia badge and both displays.
const glyphs={
 A:'699f99',B:'e9e99e',C:'788887',D:'e9999e',E:'f8e88f',F:'f8e888',
 G:'788b97',H:'99f999',I:'e4444e',J:'711196',K:'9aca99',L:'88888f',
 N:'9ddbb9',O:'699996',P:'e99e88',Q:'6999b7',R:'e99ea9',
 S:'78611e',T:'e44444',U:'999996',V:'999966',W:'999ff9',X:'996699',
 Y:'996444',Z:'f1248f','!':'444404','°':'4a4000',
 '0':'699996','1':'4c444e','2':'e1168f','3':'e1611e','4':'99f111',
 '5':'f8e11e','6':'68e996','7':'f12244','8':'696996','9':'699716','-':'000e00','–':'000f00','%':'912489'
};
// Wide glyphs need a fifth column for the diagonal or third dot.
const wideGlyphs={M:[17,27,21,17,17,17],'…':[0,0,0,0,0,21]};
// Punctuation only takes the room it needs.
const slimGlyphs={'.':[0,0,0,0,0,1],',':[0,0,0,0,1,2],'’':[1,2,0,0,0,0],'·':[0,0,0,2,0,0]};
const glyphWidth=ch=>ch===' '?2:wideGlyphs[ch]?5:ch==='.'?1:slimGlyphs[ch]?2:4;
function textWidth(str){
 let width=-1;
 for(const ch of str)width+=glyphWidth(ch)+1;
 return width;
}
function letters(str,x,y,col,size=1){
 for(const ch of str){
  const rows=wideGlyphs[ch]||slimGlyphs[ch],width=glyphWidth(ch);
  for(let j=0;j<6;j++){
   const row=rows?rows[j]:parseInt(glyphs[ch]?.[j]||'0',16);
   for(let i=0;i<width;i++)if(row&(1<<(width-1-i)))rect(Math.round(x)+i*size,Math.round(y)+j*size,size,size,col);
  }
  x+=(width+1)*size;
 }
}
function milkPanel(texture,degrees,cue){
 const lime='#b8c96d',amber='#fe9a52';
 // Stepped cursor, hatched fill and an unbroken target band, on the native grid.
 function meter(y,label,reading,value,max,lo,hi){
  const x=107,w=60,step=v=>Math.round((w-1)*v/max);
  const start=step(lo),end=step(hi),inside=value>=lo&&value<=hi;
  // Match the scoring boundaries even if a value rounds onto a zone edge.
  const level=value<lo?Math.min(step(value),start-1):value>hi?Math.max(step(value),end+1):step(value);
  letters(label,x,y,'#d4be98');
  letters(reading,x+w-textWidth(reading),y,value>hi?red:inside?lime:tea);
  const rail=y+8;
  field(x,rail,w,4,black,tan,.36);
  field(x,rail,level,4,black,orange,.62);
  rect(x+start,rail,end-start+1,4,lime);
  for(const i of [start,end])rect(x+i,rail-1,1,6,lime);
  const p=x+level;
  rect(p-1,rail,3,4,black);
  rect(p,rail-1,1,6,amber);
  rect(p-1,rail-1,3,1,tea);
  rect(p-1,rail+4,3,1,tea);
 }
 rect(104,62,66,44,black);
 meter(64,'FOAM',texture==='Smoothing'?'MIXING':texture.toUpperCase(),s.foam,100,43,70);
 meter(79,'MILK',degrees,s.milkTemp,75,55,65);
 const line=cue.toUpperCase();
 letters(line,Math.round(137-textWidth(line)/2),96,greatMilk()&&!s.valve?lime:amber);
}
function mugs(x,y,w,h,col,silver=false){
 for(let j=0;j<h;j++){
  const k=Math.floor((j/h)**2*w*.17);
  field(x+k,y+j,w-2*k,1,black,col,i=>.15+.55*(1-i/w)**2+.12*(j<h*.21));
 }
 oval(x+w/2,y+h,w/2-w*.17|0,2,black,col,()=>.34);
 oval(x+w/2,y,w/2,4,col);oval(x+w/2,y,w/2-1,3,black);
 oval(x+w/2,y+1,w/2-2,2,silver?tan:grey,black,i=>.65-i/w);
 if(silver){line(x+w,y+1,x+w+5,y+2,tea);line(x+w+5,y+2,x+w+4,y+12,tea);line(x+w+4,y+12,x+w-2,y+14,tan)}
}
function lcd(){
 // Raised touchscreen, independent of the faceplate
 rect(156,35,38,8,black);
 for(let j=0;j<36;j++){
  const x=143-Math.floor(j*.21);
  rect(x,4+j,70,1,black);
  if(!j||j===35)rect(x+1,4+j,68,1,tan);
  dot(x,4+j,grey);dot(x+69,4+j,grey);
 }
 if(!s.on)return;
 rect(146,9,59,25,black);rect(146,9,59,2,tea);
 rect(146,12,12,11,green);rect(146,24,12,10,tan);rect(192,12,13,11,blue);rect(192,24,13,10,green);
 rect(159,12,32,22,'#502e1e');
 for(let i=0;i<32;i++){
  const j=Math.round(pressureTarget(i*1.28)*1.8);
  field(159+i,33-j,1,j+1,black,brass,.52);
  dot(159+i,33-j,brass);
 }
 for(let i=0;i<s.samples.length;i++)dot(159+i*31/160,33-s.samples[i]*1.8,tea);
 letters(String(Math.round(s.temp)),s.temp>=100?145:147,14,black);
 letters(String(Math.round(s.yield)),194,14,black);
 letters(String(Math.round(s.time)),194,26,black);
 rect(149,28,6,1,tea);rect(152,25,1,7,tea);
 if(s.phase==='brew')rect(159+Math.floor(s.time*.77),13,1,21,tea);
}
function rocker(x,y,active,icon){
 round(x-7,y-7,15,14,tan);round(x-6,y-7,13,14,black);
 field(x-5,y-6,11,12,black,grey,(_,j)=>active?j/12:1-j/12);
 rect(x-5,y+(active?5:-6),11,1,active?tea:tan);
 rect(x-2,y+3,5,2,active?orange:'#733927');
 if(icon===0){rect(x-3,y-3,5,3,tea);rect(x+2,y-3,2,2,tea);rect(x-3,y+1,6,1,tea)}
 if(icon===1){line(x,y-5,x-2,y-1,tea);line(x,y-5,x+2,y-1,tea);rect(x-1,y,3,1,tea)}
 if(icon===2)for(let i=-3;i<=3;i+=3)for(let j=0;j<5;j++)dot(x+i+Number(j===2),y-4+j,tea);
 if(icon===3){line(x+1,y-5,x-2,y-1,tea);line(x-2,y-1,x+2,y-2,tea);line(x+2,y-2,x,y+1,tea)}
}
function chicken(){
 const y=75-(s.chirp>0?Math.ceil(4*Math.sin(s.chirp*8)):0);
 line(212,65,212,y-4,tan);
 disc(212,y,6,orange);disc(213,y-1,5,'#fabd2f');
 rect(208,y-6,9,2,red);rect(210,y-9,5,3,red);rect(211,y-10,3,2,tea);
 rect(215,y-2,2,2,black);line(218,y,220,y+1,orange);rect(209,y,3,3,tea);
 if(s.chirp>0){sparkle(224,y-7,2,brass);sparkle(229,y-3,1,orange)}
}
function silvia(){
 // Black shell, angled right side and cup warmer
 for(let j=0;j<21;j++){
  field(82+j,59-j,121,1,black,tan,(i)=>.44-.26*i/120);
  dot(82+j,59-j,edge);
  field(202+j,59-j,1,108,black,tan,(_,k)=>.12+.17*(j>18)+.1*(k<8));
  dot(202+j,166-j,tan);
 }
 line(102,39,222,39,edge);line(222,39,222,146,edge);
 for(let j=0;j<4;j++)rect(178-j*2,44+j*2,36,1,black);
 if(!milkGame())lcd();else steamScreen();
 if(s.fog>0)field(146,9,59,25,null,tea,(i,j)=>s.fog*(.08+.55*(j/25)**2+.09*Math.sin(i*.18)));

 mugs(100,32,26,19,blue);mugs(154,42,24,12,tan,true);mugs(125,43,24,13,tea,true);
 // Open bay
 rect(82,59,120,108,black);rect(82,59,120,1,tea);rect(81,60,1,107,edge);rect(201,60,1,107,tan);
 field(86,108,112,46,black,tan,(i,j)=>.08+.29*Math.exp(-j/14)+.08*(i>97||i<4));
 if(s.on)field(99,109,84,44,null,brass,(i,j)=>Math.max(0,.22-.008*Math.abs(i-42)-.002*j));
 field(83,60,117,48,black,tan,(i,j)=>.055+.1*Math.cos(i/34)**4+.18*(j<3));
 rect(82,107,119,1,grey);rect(90,109,20,1,tan);
 // Rancilio badge, rocker controls & lamps
 if(!milkGame()){rect(148,66,49,10,black);letters('RANCILIO',153,68,tea)}
 else{
  rect(170,66,29,7,black);
  c.save();c.translate(171,68);c.scale(.66,.75);letters('RANCILIO',0,0,tea);c.restore()
 }
 rocker(95,69,s.phase==='brew'||s.phase==='flush',0);rocker(95,84,s.hot,1);
 rocker(95,99,s.steam,2);rocker(122,74,s.on,3);
 for(const [y,on,color] of [[71,s.on,green],[79,s.on&&Math.abs(setpoint()-s.temp)>1,orange]]){
  disc(135,y,3,black);disc(135,y,2,on?color:grey);if(on)dot(134,y-1,tea)
 }
 // Group and screen
 metal(125,108,34,6);rect(124,108,36,1,tan);rect(127,114,30,2,tea);rect(129,116,26,1,black);
 // Knurled steam knob
 ring(185,97,13);disc(185,97,11,grey);disc(184,96,10,black);disc(184,96,7,tan);disc(184,96,6,black);
 for(let j=0;j<12;j++){const a=j*Math.PI/6;dot(184+9*Math.cos(a),96+9*Math.sin(a),tea)}
 const a=-Math.PI*.42-s.valve*.045;
 line(184,96,184+Math.cos(a)*8,96+Math.sin(a)*8,orange,2);
 // Removable tray and twin perforations
 field(79,151,124,15,black,tan,(x,y)=>.28+.3*(y<2||y>12));
 for(let j=0;j<3;j++)for(let i=0;i<18;i++){rect(84+6*i,153+j*4,4,2,black);rect(84+6*i,155+j*4,3,1,tan)}
 if(s.tray>0)field(107,153,Math.min(80,Math.ceil(s.tray)),9,null,blue,.38);
 rect(79,166,124,1,tea);rect(82,167,120,2,black);
 rect(87,169,14,2,tan);rect(183,169,14,2,tan);
 // Side brush and switch
 line(211,58,224,54,tan,2);ring(225,54,3);
 if(s.brush){
  const x=108+Math.round(s.brush*110);
  line(x,161,x+10,135,brass,2);field(x-2,156,7,7,black,brass,.65);sparkle(x+9,159,2,tea)
 }else{line(213,111,211,139,brass,2);rect(212,109,5,6,tan);field(211,103,7,7,black,brass,.6)}
 chicken();
}
function grinder(){
 const k=s.grindAnim>0?Math.round(Math.sin(clock*.13)):0;
 const y=58+(s.bell>0?7:0);
 c.save();c.translate(k,0);
 // Bellows and bright cap
 for(let i=0;i<4;i++){
  const j=y+Math.floor(i*(79-y)/4);
  rect(19,j,34,7,black);round(17,j,38,3,black);rect(18,j,35,1,tan);rect(20,j+1,6,1,grey);
 }
 oval(36,y-1,20,5,orange);line(23,y-4,44,y-4,brass);
 metal(19,78,34,9);
 oval(36,89,29,7,tea);oval(36,89,27,6,black);
 metal(8,90,57,9);rect(9,90,55,6,black);
 for(let i=0;i<24;i++)rect(11+i*2,91,1,(i+s.grind)%5===0?4:2,tan);
 rect(34,94,5,1,orange);rect(35,95,3,1,orange);
 for(let j=0;j<56;j++){
  const x=9+Math.floor(j*.08),w=j<24?54:31;
  field(x,99+j,w,1,black,tan,(i)=>.06+.43*Math.exp(-((i-6)**2)/22)+.26*(i>w-5));
  dot(x,99+j,edge);dot(x+w-1,99+j,grey);
 }
 round(35,114,23,12,black);rect(38,115,16,1,tan);rect(40,125,13,2,grey);
 ring(24,137,5);disc(24,137,2,s.grindAnim>0?orange:tan);
 if(s.grindAnim>0||(s.bell>.08&&s.puck==='loose'))for(let i=0;i<20;i++)dot(43+(i*7)%9,126+Math.floor((clock*.025+i*7)%12),orange);
 rect(35,145,28,3,tan);rect(37,146,26,1,black);
 oval(39,159,31,8,black,tan,(i,j)=>.08+.1*(j>4));line(13,164,23,167,tan);rect(23,167,34,1,edge);line(56,167,68,161,tan);
 c.restore();
}
function filter(x,y,locked){
 // Basket and black handle
 metal(x-13,y,27,7);rect(x-14,y,29,1,tea);rect(x-11,y+7,23,1,tan);
 if(!locked){
  oval(x,y,14,4,tea);oval(x,y,12,3,black);
  if(s.puck!=='empty')oval(x,y-1,11,s.puck==='loose'?4:2,'#643d28',s.puck==='spent'?tan:brass,()=>s.puck==='loose'?.55:.23);
 }
 const end=locked?x+34-Math.round(16*s.twist):x+26,dy=locked?7+Math.round(31*s.twist):16;
 line(x+10,y+2,end,y+dy,tea,3);
 line(x+15,y+3,end,y+dy,tan,6);line(x+15,y+4,end,y+dy+1,black,4);
 line(x+16,y+4,end,y+dy+1,grey);
 if(locked){rect(x-6,y+8,3,3,tan);rect(x+4,y+8,3,3,tan)}
}
function tamper(x,y){
 oval(x,y-13,10,8,black);rect(x-11,y-6,23,7,black);
 metal(x-10,y-5,21,5);rect(x-10,y-1,21,1,tea);metal(x-4,y-10,9,5);
 oval(x,y-13,8,6,black,orange,(i,j)=>.72-i*.04-j*.05);
 rect(x-5,y-17,6,1,tea)
}
function cup(x,y){
 const full=s.yield>0||s.water>0||s.latte;
 for(let j=0;j<4;j++)round(x+11+j,y+3+j,13-j*2,11-j*2,j<2?tea:black,3-j%2);
 for(let i=0;i<17;i++){
  const n=Math.round(7*(i/17)**2);
  field(x-16+n,y+i,33-2*n,1,tea,black,j=>.06+.56*(j/33)**2+.12*(i>13));
 }
 oval(x,y,16,4,tea);oval(x,y,14,3,grey);
 oval(x,y+1,13,2,full?(s.yield||s.latte?brass:blue):tan,black,()=>(s.yield||s.latte)?.25:.4);
 if(s.latte&&!s.art)oval(x,y,11,2,brass,tea,()=>s.foam>70?.85:.4);
 if(s.latte&&s.art)trayFoam(x,y+1);
 if(full&&!pumping())vapor(x-2,y-3,15,2,tan)
}
function jug(x,y,tilt=0){
 c.save();c.translate(x,y);c.rotate(tilt);
 round(9,4,9,15,tea,2);round(10,6,6,11,black);
 for(let i=0;i<26;i++){
  const n=Math.floor(i/8);
  metal(-10-n,i,21+n*2,1);
 }
 rect(-12,25,25,1,tea);oval(0,0,11,3,tea);oval(0,0,10,2,black);
 oval(0,1,8,1,s.milk>0?tea:grey);line(-12,-2,-9,5,tea);
 if(s.milkTemp>43)vapor(0,-3,12,2,tan);
 c.restore()
}
function vapor(x,y,h,count,col){
 for(let i=0;i<count;i++)for(let j=0;j<h;j++){
  const dx=Math.round(Math.sin(j*.5-clock*.004+i)*2);
  if(threshold(x+dx+i*5,j)<.92-j/h)dot(x+dx+i*5-3,y-j,col);
 }
}
// The latte close-up doubles the canvas so the milk can use finer pixels than
// the cup around it. Everything else keeps its usual grid.
function canvasSize(w,h,n){
 if(counter.width!==w*n||counter.height!==h*n){counter.width=w*n;counter.height=h*n}
 c.setTransform(n,0,0,n,0,0);
}
function draw(readout,text,label){
 const [wide,tall]=viewSize();
 canvasSize(wide,tall,s.pour?2:1);
 rect(0,0,wide,tall,paper);
 const t=clock/1700;
 if(s.pour){drawArt(s.pour);drawBand(t);return}
 for(let i=0;i<wide;i++){
  const h=Math.floor(89+21*Math.cos(i*.053+t)+9*Math.sin(i*.095-t*.63));
  field(i,h,1,168-h,null,ink,(_,j)=>.14*Math.sin(j/(168-h)*Math.PI)**2);
 }
 field(0,165,wide,25,paper,orange,(x,j)=>Math.sin(Math.PI*x/wide)*(.44-j*.017));
 rect(0,168,wide,1,tan);
 if(!closeup())drawMonitor(text,label);
 sparkle(23,31,3,orange);sparkle(32,23,1,ink);sparkle(238,36,2,orange);
 if(!milkGame())grinder();silvia();
 if(readout)milkPanel(...readout);
 const held=drag?.moved&&!drag.depth?drag.id:'';
 if(held!=='filter'&&s.place==='head')filter(142,116,true);else if(!milkGame()&&held!=='filter')filter(47,138,false);
 if(!milkGame()&&held!=='tamper')s.tamp>0?tamper(47,135-Math.floor(10*Math.abs(s.tamp-.28)*3)):tamper(83,183);
 if(held!=='cup')s.cup?cup(142,138):cup(115,168);
 const wx=s.wand?199:186, surface=milkGame()?(s.deep?132:141):135;
 if(held!=='jug'){
  if(s.jug)jug(wx,surface);
  else jug(239,148)
 }
 line(182,111,182,121,tea,2);line(182,121,wx-1,130,tea,2);line(wx-1,130,wx,141,tan,2);
 rect(180,114,6,7,grey);rect(181,114,1,7,tan);rect(wx-1,140,4,3,tea);
 if(s.jug){
  // The section of wand under the milk disappears below its surface.
  const tipY=surface+1;
  rect(wx-2,tipY,5,1,tea);
  for(let y=tipY+1;y<=142;y++)metal(wx-2,y,5,1);
 }else if(s.residue>0)rect(wx-1,139,4,3,tea);
 if(s.drip>0&&s.place==='head'&&!pumping()){
  const t=1.9-s.drip,dy=(t%.85)*18;
  if(dy<11)rect(t<.85?137:147,127+Math.floor(dy),1,2,brass);
 }
 if(s.valve&&s.on){
  if(s.hot)line(wx+1,143,wx+1,s.jug?145:157,blue);
  else if(s.temp>100){
   vapor(wx,s.jug?surface:140,15+Math.floor(s.valve*.21),s.jug?3:5,tea);
   if(s.jug)for(let j=0;j<8;j++)dot(wx-7+(j*7)%15,surface+Math.round(Math.sin(clock*.01+j)),tea)
  }
 }
 if(pumping()&&(s.phase==='flush'||s.time>4)){
  const h=catching()?(held==='cup'?Math.round(drag.y):138):155,wet=s.phase==='flush';
  for(const x of (s.place==='head'?[137,147]:[131,135,139,143,147,151])){
   for(let y=s.place==='head'?127:117;y<h;y++){
    if(wet?(Math.floor(clock/45)+y+x)%4:s.doseGrind===2||(y+Math.floor(clock/80))%3)dot(x,y,wet?blue:orange)
   }
   for(let j=0;j<3;j++)dot(x+j*2-2,h-1-((j+Math.floor(clock/75))%3),wet?blue:brass)
  }
 }
 if(held){
  const {x,y}=drag;
  if(held==='cup')cup(x,y);if(held==='jug')jug(x,y);if(held==='filter')filter(x,y,false);if(held==='tamper')tamper(x,y);
 }
 if(hints&&!held&&!s.tamp&&!s.grindAnim){
  const key=milkGame()?steamHint():suggest()[0];
  const zone=controls.find(a=>a.id===key);
  if(zone&&milkGame()){
   // Point at the part that needs attention, and shift the jug cue with the milk.
   const n=Math.round(Math.sin(clock*.006));
   if(key==='cup'){
    for(let i=0;i<4;i++)rect(139+i,128+n+i,7-2*i,1,orange);
   }else if(key==='jug'){
    const up=!s.deep;
    const x=wx+(s.wand?18:21),y=up?140-n:151+n;
    for(let i=0;i<2;i++){
     const v=y+(up?1:-1)*i*5;
     line(x-3,v+(up?3:-3),x,v,orange,2);line(x,v,x+3,v+(up?3:-3),orange,2)
    }
   }else{
    const x=185,y=77+n;
    for(let i=0;i<4;i++)rect(x-3+i,y+i,7-2*i,1,orange);
    for(let i=0;i<16;i++){
     const a=i*Math.PI/8;dot(185+15*Math.cos(a),97+15*Math.sin(a),orange)
    }
   }
  }else if(zone){
   const x=zone.x,y=Math.round(Math.max(4,(zone.id==='grind'?125:zone.y-zone.h/2-6)+Math.round(Math.sin(clock*.006))));
   for(let i=0;i<6;i++)rect(x-5+i,y+i-1,11-2*i,3,black);
   for(let i=0;i<5;i++)rect(x-4+i,y+i,9-2*i,1,orange);
  }
 }
 drawBand(t);
}
function drawBand(t){
 const b=document.querySelector('#band').getContext('2d');b.clearRect(0,0,360,6);b.fillStyle=orange;
 for(let y=0;y<6;y++)for(let x=0;x<360;x++){
  const n=.5+.25*Math.sin(x*.09+t*.4)*Math.cos(y*.21-t*.3)+.25*Math.sin((x+y)*.05-t*.25);
  if(threshold(x,y)<Math.sin(Math.PI*x/359)*(.12+.4*n))b.fillRect(x,y,1,1)
 }
}

function steamScreen(){
 // Keep the raised screen in the scene. Its pressure graph sleeps during steaming.
 for(let j=0;j<36;j++){
  const x=143-Math.floor(j*.21);
  rect(x,4+j,70,1,black);
  if(!j||j===35)rect(x+1,4+j,68,1,tan);
  dot(x,4+j,grey);dot(x+69,4+j,grey);
 }
 field(146,9,59,25,black,grey,(x,y)=>.45-.012*y);
 if(s.celebrated){
  disc(171,18,4,orange);disc(179,18,4,orange);
  for(let i=0;i<9;i++)rect(167+i,19+i,17-2*i,1,orange);
 }else{
  for(let k=0;k<3;k++)for(let j=0;j<12;j++){
   const x=167+k*8+Math.round(1.6*Math.sin(j*.48+k+clock*.002));
   rect(x,14+j,2,1,flowing()?brass:tan)
  }
  rect(163,28,24,1,tan)
 }
}

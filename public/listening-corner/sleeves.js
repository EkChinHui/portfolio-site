// Sleeve pictures, 60 pixels square. They borrow the colours and mood of each
// record and nothing else: none of them copies the real cover.
const SLEEVE=60;
const sleeveArt={
 // Late sun through a window, on a cream wall, with two stems leaning together.
 hers(){
  const wall='#f0dfc4',warm='#e9b48c',shade='#c9a582',glow='#fdf3dc',stem='#8a7355';
  rect(0,0,60,60,wall);
  field(0,0,60,60,null,warm,(i,j)=>.5-.011*i+.004*(j-20));
  field(0,34,60,26,null,shade,(i,j)=>.05+.016*j-.004*i);
  // Four slanting panes of light
  for(let j=0;j<34;j++){
   if(j>15&&j<18)continue;
   const x=20+Math.round(j*.32);
   field(x,12+j,12,1,null,glow,.86);field(x+15,12+j,12,1,null,glow,.74);
  }
  line(41,44,38,26,stem);line(43,44,45,24,stem);
  line(39,34,35,31,stem);line(44,33,48,31,stem);
  disc(37,24,3,'#d9775a');disc(36,23,1,'#f3b79b');disc(46,22,3,glow);disc(46,22,1,brass);
  round(37,43,11,12,'#fdf6e6',2);field(43,44,5,11,null,shade,.45);rect(38,43,9,1,shade);
  field(28,55,32,2,null,'#9b7b5c',(i,j)=>.7-.014*i);
  letters('HERS',5,5,'#8d6a4d');
  // A signature, not the signature
  line(45,9,47,4,'#3c2f2f');line(47,4,49,9,'#3c2f2f');line(49,9,52,4,'#3c2f2f');line(52,4,53,8,'#3c2f2f');line(53,8,57,6,'#3c2f2f');
 },
 // Midnight: a cello left leaning in the moonlight, and nobody there.
 bewitched(){
  const night='#17192a',dusk='#3b4268',glow='#8a86a0',moon='#fdf0d2',wood='#a4582f',deep='#5c2c1c',gold='#e0ac62';
  rect(0,0,60,60,night);
  field(0,0,60,60,null,dusk,(i,j)=>.62-.013*Math.hypot(i-42,j-24));
  field(0,0,60,60,null,glow,(i,j)=>.5-.03*Math.hypot(i-42,j-24));
  // A thin moon
  for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++)if(Math.hypot(i,j)<12&&Math.hypot(i+5,j+3)>=11.5)dot(42+i,25+j,moon);
  for(const [x,y] of [[8,18],[28,16],[33,30],[54,42],[5,33]])dot(x,y,moon);
  for(const [x,y] of [[11,26],[54,15]]){rect(x-1,y,3,1,moon);rect(x,y-1,1,3,moon)}
  // The floor, and the light across it
  field(0,51,60,9,'#10111d',dusk,(i,j)=>.5-.012*Math.abs(i-36)-.03*j);
  // The cello: neck, scroll, two bouts and a waist
  line(29,21,24,37,deep,2);rect(28,18,3,3,wood);dot(30,17,wood);
  for(const [x,y,rx,ry] of [[23,39,5,4],[20,49,7,6]]){oval(x,y,rx+1,ry+1,deep);oval(x,y,rx,ry,wood,gold,(i,j)=>.16+.05*i-.03*j)}
  rect(20,42,4,3,wood);line(25,34,20,48,'#1d1b1a');
  dot(19,43,deep);dot(18,45,deep);dot(24,44,deep);dot(23,46,deep);
  line(19,55,18,58,tan);
  letters('BEWITCHED',5,5,moon);
 },
 // First light through the window, and an alarm clock that has already gone off.
 goodmorning(){
  const wall='#1d2f26',deep='#14211b',pale='#dfe8d2',sun='#f1c65b',leaf='#5f8a63';
  rect(0,0,60,60,wall);field(0,0,60,60,null,leaf,(i,j)=>.34-.011*Math.hypot(i-43,j-32));
  rect(31,21,25,25,deep);field(33,23,21,21,'#9fc0a4',pale,(i,j)=>.1+.042*j);
  disc(44,39,5,sun);field(33,42,21,2,leaf,wall,.3);rect(43,23,1,21,deep);rect(33,32,21,1,deep);
  // Its light falls over the bedside table
  field(0,48,60,12,'#3a2a20','#8a6a48',(i,j)=>.12+.42*(j<2)+.3*Math.exp(-((i-38+j)**2)/90));
  line(12,48,9,51,tan);line(22,48,25,51,tan);
  disc(17,41,8,'#0f1814');disc(17,41,7,pale);disc(12,33,2,sun);disc(22,33,2,sun);rect(16,31,3,2,sun);
  line(17,41,17,36,wall);line(17,41,21,43,wall);dot(17,41,orange);
  letters('GOOD',5,5,pale);letters('MORNING',5,13,pale);
 },
 // Everything, on one page: a drawing of a heart, and a lot of empty lines.
 everything(){
  const desk='#5f7a4a',shade='#3a5233',page='#f7edd2',rule='#b7cba6',lead='#54663f';
  rect(0,0,60,60,desk);field(0,0,60,60,null,shade,(i,j)=>.1+.008*j+.12*Math.sin(j*.9+Math.sin(i*.1)));
  field(13,17,37,43,null,'#24341f',.7);
  rect(11,15,37,45,page);for(let y=25;y<60;y+=5)rect(15,y,31,1,rule);
  for(let y=18;y<60;y+=4){rect(9,y,4,1,tea);dot(13,y,shade)}
  letters('I KNOW:',17,18,lead);
  for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){const g=heartGap(i/6,j/6);if(g<=.06&&g>-.2)dot(29+i,37+j,'#c4574f')}
  line(18,54,25,53,lead);line(25,53,31,55,lead);
  // A pencil, put down
  line(38,57,53,33,'#e0ac45',3);line(53,33,55,30,'#d9775a',3);line(37,59,38,57,'#3c3836',2);
  letters('EVERYTHING',5,5,'#fbf3da');
 },
 // A letter that has not been opened yet.
 valentine(){
  const pink='#eaa5ae',rose='#cf6f7f',cream='#fbeddc',fold='#dcb9a6',wine='#7b2836';
  rect(0,0,60,60,pink);field(0,0,60,60,null,rose,(i,j)=>.02+.0075*j);
  field(9,26,45,29,null,wine,.5);
  rect(7,23,46,30,cream);field(7,23,46,30,null,fold,(i,j)=>.02+.01*j);
  line(7,52,25,39,fold);line(52,52,34,39,fold);
  for(let i=0;i<=23;i++){const y=23+Math.round(i*.85);rect(7+i,y,1,1,fold);rect(52-i,y,1,1,fold)}
  heart(30,41,7,wine);heart(29,40,6,'#c23b4b');dot(26,37,'#f3b7b7');
  for(const [x,y,r] of [[49,15,4],[12,17,3],[34,17,3]])heart(x,y,r,wine);
  letters('VALENTINE',5,5,wine);
 },
 // A daisy halfway through the question.
 honne(){
  const hot='#d5473a',deep='#8e2a2b',sky='#8bcbd3',sea='#4f8fa6',petal='#fdf1da',sun='#f3c04f';
  field(0,0,30,60,hot,deep,(i,j)=>.02+.008*j);field(30,0,30,60,sky,sea,(i,j)=>.02+.008*j);
  line(30,36,28,59,'#2f4a33',2);for(let i=0;i<8;i++)rect(30+i,50-Math.round(i*.6),1,3,'#2f4a33');
  for(const n of [0,1,3,4,5,6,8]){const a=n*Math.PI/5-1.4;for(const [q,s] of [[7,1],[9,2],[11,2],[13,1]])disc(Math.round(30+q*Math.cos(a)),Math.round(30+q*Math.sin(a)),s,petal);dot(30+8*Math.cos(a),30+8*Math.sin(a),'#e2c9a4')}
  disc(30,30,5,'#a86a24');disc(30,30,4,sun);dot(28,28,cream);
  for(const [x,y] of [[12,54],[46,50],[51,57]]){rect(x-2,y,5,2,petal);rect(x-1,y-1,3,4,petal)}
  letters('LOVE ME',4,5,petal);letters('NOT',43,14,'#1f3f4c');
 },
 // A ringed planet, humming.
 softsounds(){
  const space='#140f20',ember='#e4674f',violet='#7a4aa8',rose='#f0a58c';
  rect(0,0,60,60,space);
  field(0,0,60,60,null,violet,(i,j)=>.5-.014*Math.hypot(i-30,j-60));
  for(const r of [19,24,29,34])for(let k=0;k<r*7;k++){const a=k/(r*7)*2*Math.PI;if(k%4<2)dot(30+r*Math.cos(a),36+r*.94*Math.sin(a),r<24?ember:r<30?'#a0436a':'#5c3b86')}
  oval(30,36,12,12,ember,'#5b2352',(i,j)=>.34+.045*i+.05*j);
  field(22,28,8,5,null,rose,(i,j)=>.7-.09*i-.08*j);
  // Its ring goes behind, then in front
  for(let k=0;k<160;k++){const a=k/160*2*Math.PI,x=30+20*Math.cos(a),y=36+5*Math.sin(a)-.22*(20*Math.cos(a));if(Math.sin(a)>0||Math.abs(x-30)>12){dot(x,y,rose);dot(x,y+1,'#a65a6a')}}
  for(const [x,y] of [[7,20],[52,17],[9,50],[55,40],[46,55]])dot(x,y,'#fff1cd');
  letters('SOFT SOUNDS',4,5,'#fbe3d0');
 },
 // Looking out through the porthole.
 submarine(){
  const hull='#232b47',plate='#3a4668',steel='#a9b2c9',deep='#46598f',light='#b9c6e6';
  rect(0,0,60,60,hull);field(0,0,60,60,null,plate,(i,j)=>.7-.009*j-.004*i);
  disc(30,35,22,'#151a2d');disc(30,34,22,steel);disc(30,34,20,plate);disc(30,34,18,deep);
  for(let k=0;k<8;k++){const a=k*Math.PI/4+.39;disc(Math.round(30+20*Math.cos(a)),Math.round(34+20*Math.sin(a)),1,'#151a2d')}
  for(let j=-18;j<=18;j++)for(let i=-18;i<=18;i++)if(Math.hypot(i,j)<17.6&&threshold(30+i,34+j)<.5-.026*(j+18)+.3*Math.max(0,Math.sin((i-j*.5)*.55))*(1-(j+18)/36))dot(30+i,34+j,light);
  // One fish going by, and the bubbles you left
  oval(33,38,6,3,'#1b2340');for(let i=0;i<5;i++)rect(26-i,38-i,1,2*i+1,'#1b2340');dot(36,37,light);
  for(const [x,y,r] of [[20,42,1],[22,36,1],[19,31,2],[23,26,1]]){disc(x,y,r,light);if(r>1)disc(x,y,1,deep)}
  letters('SUBMARINE',5,4,'#e8ecf6');
 },
 // The back row, with trainers up on the seat in front.
 underdressed(){
  const night='#152a6b',royal='#2f57c4',pale='#8fb0ee',white='#f5efe0';
  field(0,0,60,60,night,royal,(i,j)=>(.5+.4*Math.sin(i*.75))*(.75-.02*j));
  // Two rows of velvet
  for(const x of [-6,14,34,54])seat(x,27,18,'#1f3f9a',royal);
  for(const x of [4,24,44])seat(x,43,18,'#27409a',pale);
  // The soles, seen from the stage
  for(const [x,y,lean] of [[24,28,-.16],[35,27,.16]])[4,6,8,8,8,7,6,5,5,6,7,7,6,4].forEach((w,j)=>{
   const from=x+Math.round(4-w/2-lean*(j-7));rect(from-1,y+j,w+2,1,'#0f1f52');rect(from,y+j,w,1,white);
   if(j>1&&j<12&&j%2&&j!==7)rect(from+1,y+j,w-2,1,j>8?orange:'#8fa4c8');
  });
  letters('UNDER',5,5,white);letters('DRESSED',5,13,white);
 },
 // Over a barn at night, the stars line up.
 universe(){
  const plum='#2a1733',rose='#b0476e',peach='#eaa06f',field1='#2f5a46',field2='#1c3a33',star='#fff1cd';
  rect(0,0,60,60,plum);field(0,0,60,40,null,rose,(i,j)=>-.25+.026*j);field(0,28,60,12,null,peach,(i,j)=>-.1+.05*j);
  disc(21,10,1,star);disc(37,10,1,star);
  for(let k=0;k<=12;k++){const a=Math.PI*(.12+.76*k/12);dot(29+15*Math.cos(a),14+10*Math.sin(a),star);if(k%3===0)dot(29+15*Math.cos(a),15+10*Math.sin(a),star)}
  for(const [x,y] of [[5,8],[54,6],[50,20],[8,24]])dot(x,y,'#c98aa0');
  field(0,40,60,20,field1,field2,(i,j)=>.2+.035*j);
  // The barn, with a light on
  for(let i=0;i<10;i++)rect(39+i,27-Math.min(i,9)*.6|0,1,14,'#54222f');for(let i=0;i<9;i++)rect(49+i,22+Math.round(i*.6),1,19-Math.round(i*.6),'#54222f');
  line(37,29,48,21,'#1d1020',2);line(48,21,59,29,'#1d1020',2);rect(45,33,7,8,'#f6c667');rect(48,33,1,8,'#54222f');
  field(41,41,16,5,null,'#f6c667',(i,j)=>.5-.1*j);
  letters('THE UNIVERSE',2,45,star);letters('SMILES',2,53,star);
 },
 // A trumpet on its side, and a microphone still warm.
 chet(){
  const dusk='#8c9da6',slate='#3f4c55',blush='#eeb3bb',gold='#d8a657',shine='#ffe9b0',shadow='#8f5d1e';
  field(0,0,60,60,dusk,slate,(i,j)=>.55-.016*Math.hypot(i-44,j-16));
  field(0,44,60,16,blush,'#b56a78',(i,j)=>.08+.035*j);
  // Microphone and stand
  rect(45,25,2,26,'#23262a');rect(40,51,12,2,'#23262a');
  round(41,13,10,14,'#23262a',3);field(42,14,8,12,tan,'#23262a',(i,j)=>j%3===2?.95:.2+.05*i);rect(41,20,10,1,shine);
  // Trumpet: bell, tubing, valves
  field(4,47,36,2,null,slate,.6);
  for(let i=0;i<10;i++){const h=1+Math.round((i/9)**2*6);rect(13-i,38-h,1,2*h+1,i>7?shine:gold)}
  line(13,37,39,37,gold,2);line(13,37,39,37,shine);
  line(17,43,34,43,gold,2);line(14,39,17,43,gold,2);line(34,43,37,39,gold,2);
  for(const x of [21,25,29]){rect(x,33,3,12,shadow);rect(x,33,2,12,gold);rect(x,31,2,1,shine);dot(x,30,tea)}
  rect(39,36,2,4,shine);
  letters('SINGS AGAIN',4,5,'#fdf3dc');
 },
 // One chair, one window, and a clock that is taking its time.
 lonelyhour(){
  const room='#23211f',ash='#4a4642',mist='#8f887e',pale='#e6dfd2';
  rect(0,0,60,60,room);field(0,0,60,60,null,ash,(i,j)=>.5-.013*Math.hypot(i-46,j-40));
  // Light from a window we can't see
  for(let j=0;j<30;j++){if(j===14||j===15)continue;const x=32+Math.round(j*.2);field(x,23+j,9,1,null,mist,.55);field(x+11,23+j,9,1,null,mist,.45)}
  field(0,53,60,7,'#171513',ash,(i,j)=>.4-.05*j);
  disc(48,13,8,'#0f0e0d');disc(48,13,7,pale);line(48,13,48,8,room);line(48,13,44,15,room);dot(48,13,orange);
  // The chair, and its shadow
  line(15,33,15,56,'#0c0b0a',2);line(26,44,26,56,'#0c0b0a',2);rect(15,43,13,3,'#0c0b0a');rect(15,33,3,1,mist);rect(15,43,13,1,mist);line(17,37,17,43,'#0c0b0a',2);
  field(18,56,30,2,null,'#0c0b0a',(i)=>.9-.03*i);
  letters('IN THE',5,5,pale);letters('LONELY',5,13,pale);letters('HOUR',5,21,pale);
 },
 // The morning after: one balloon left, and nobody to sweep up.
 afterlaughter(){
  const pink='#eda9b2',deep='#d67f93',mint='#93cdb9',ink2='#3a3a55',sun='#f0c14f',bluey='#6f9fd0';
  field(0,0,60,60,pink,deep,(i,j)=>.02+.007*j);
  field(0,47,60,13,mint,'#5f9d8d',(i,j)=>.1+.03*j);
  // Paper chains coming loose
  for(let i=0;i<60;i++){const y=17+Math.round(4*Math.sin(Math.PI*((i%30)/30)));if(i%6<4)rect(i,y,1,2,i%12<6?bluey:sun)}
  line(29,17,33,30,sun);
  // The balloon has begun to sag
  for(let i=0;i<14;i++)dot(38+Math.round(2*Math.sin(i*.6)),43+i,ink2);
  oval(38,33,8,9,sun,'#c98a2f',(i,j)=>.12+.03*i+.03*j);rect(37,42,3,2,'#c98a2f');line(34,28,35,26,'#fff1cd',2);line(43,37,41,40,'#a86a24');
  for(const [x,y,k] of [[5,50,0],[11,56,1],[17,51,2],[24,57,3],[30,52,1],[47,57,0],[52,51,3],[56,55,2],[20,47,3],[8,46,2]])rect(x,y,2+k%2,2-k%2,[ink2,sun,'#e4674f',bluey][k]);
  letters('AFTER',5,4,ink2);letters('LAUGHTER',5,11,ink2);
 },
 // The beach, from the top of the lighthouse.
 alvvays(){
  const sand='#ecd0a2',warm='#cf9f72',sea='#6fb3b5',foam='#fbf0dc',brick='#c4574a',ink2='#7a3b34';
  field(0,0,60,60,sand,warm,(i,j)=>.12+.1*Math.sin(i*.3+j*.5));
  for(let j=0;j<60;j++){const x=Math.round(66-j*.62+2.5*Math.sin(j*.33));if(x>=60)continue;field(x,j,60-x,1,sea,'#3f8791',(i)=>.05+.016*i);rect(x,j,2,1,foam);if(j%5<3)dot(x+5,j,foam)}
  for(const [x,y,w,h,col] of [[6,47,6,9,foam],[31,16,9,6,brick],[25,49,5,8,sea]]){rect(x+1,y+1,w,h,warm);rect(x,y,w,h,col);rect(x,y+2,w,1,ink2)}
  parasol(15,29,9,brick,foam);parasol(37,33,7,'#e0ac45',foam);parasol(47,13,6,sea,foam);parasol(17,49,6,'#5d86a8',foam);
  letters('ALVVAYS',5,5,ink2);
 },
 // Something in the water, watching. The plaster won't help.
 alligator(){
  const swamp='#16241b',weed='#38573a',moss='#6f8a4a',eye='#ecc34a';
  rect(0,0,60,60,swamp);field(0,22,60,38,null,weed,(i,j)=>.42*Math.max(0,Math.sin(j*1.1+Math.sin(i*.16)*1.6))*(1-j/50));
  field(0,0,60,22,'#22382b','#101a14',(i,j)=>.2+.02*j);
  disc(49,19,5,'#e9e2bd');for(let j=28;j<48;j+=3)rect(47-(j*7%4),j,5+(j*5%4),1,'#cfc99a');
  for(const [x,h] of [[3,20],[7,26],[11,17],[56,24],[52,15]]){line(x,30,x+(h%3)-1,30-h*.7,'#0c140f');rect(x+(h%3)-1,30-Math.round(h*.7),1,5,'#6d5a34')}
  // Two eyes and a snout, and the ripples round them
  for(const r of [15,20])for(let k=0;k<r*5;k++){const a=k/(r*5)*2*Math.PI;if(k%5<3)dot(27+r*Math.cos(a),43+r*.42*Math.sin(a),moss)}
  field(17,40,21,6,weed,moss,(i,j)=>.55-.1*j);round(20,48,14,5,weed,2);field(21,48,12,3,null,moss,.4);dot(23,49,swamp);dot(30,49,swamp);
  for(const x of [20,34]){disc(x,38,4,weed);field(x-3,34,7,4,null,moss,.5);disc(x,38,2,eye);rect(x,36,1,5,'#0c140f')}
  // A plaster, stuck on the corner
  for(let i=0;i<14;i++)line(43+i,59-i*.62,47+i,65-i*.62,i>4&&i<9?'#f3d3b0':'#d99f79',1);
  for(const [x,y] of [[50,57],[52,59],[52,56],[54,58]])dot(x,y,'#a8694a');
  letters('ALLIGATOR',5,4,'#e9e2bd');letters('BITES',5,12,'#e9e2bd');
 },
 // Full sail, and nowhere to be.
 oceanbreeze(){
  const sky='#7fd3d2',high='#2f9fb0',sea='#1b7f96',deep='#0f4f63',sail='#fdf6e3',coral='#ee8a63';
  field(0,0,60,40,sky,high,(i,j)=>.75-.022*j);
  field(0,38,60,22,sea,deep,(i,j)=>.12+.03*j);
  for(const [x,y,w] of [[3,43,9],[40,45,12],[18,52,14],[45,56,10],[2,56,8]])rect(x,y,w,1,sky);
  // The boat leans with the wind
  c.save();c.translate(12,2);
  for(let j=0;j<24;j++){const lean=Math.round(j*.12);rect(31-lean-Math.round(j*.02),14+j,1+Math.round(j*.62),1,sail);rect(28-lean-Math.round(j*.36),14+j,Math.round(j*.36),1,coral)}
  line(30,12,27,39,deep);for(let j=0;j<4;j++)rect(18+j*2,39+j,26-j*3,1,j?'#a4452f':sail);
  field(14,43,30,2,null,sail,.5);c.restore();
  // The breeze itself
  for(const [x,y,w] of [[4,25,11],[10,31,9],[2,37,8]]){rect(x,y,w,1,sail);line(x+w,y,x+w+1,y-2,sail);dot(x+w-1,y-3,sail)}
  letters('OCEAN',5,4,sail);letters('BREEZE',5,12,sail);
 },
 // City windows coming on, one evening in 1980.
 today(){
  const dusk='#5b3a6e',glow='#ef9a4f',hot='#f7c46a',block='#241630',lamp='#ffd98a';
  field(0,0,60,60,glow,dusk,(i,j)=>.98-.027*j);
  disc(41,32,9,hot);for(let j=33;j<42;j+=3)rect(31,j,20,1,'#d9714a');
  for(const [x,y,w,col] of [[0,34,11,block],[11,27,9,'#372048'],[20,38,10,block],[30,42,13,'#372048'],[43,30,8,block],[51,37,9,'#372048']]){
   rect(x,y,w,60-y,col);
   for(let j=y+3;j<54;j+=4)for(let i=x+2;i<x+w-2;i+=3)if((i*7+j*3)%5<2)rect(i,j,1,2,lamp);
  }
  line(15,27,15,20,block);line(47,30,47,25,block);dot(15,19,'#e4674f');
  // The last train, crossing the front
  rect(0,54,60,6,'#160d1f');rect(6,49,42,6,'#c9b7d6');rect(6,53,42,1,'#e58a43');for(let i=9;i<46;i+=5)rect(i,50,3,2,lamp);
  letters('TODAY',5,5,'#fff1cd',2);
 },
 // A table for two, held in two brushstrokes.
 rendezvous(){
  const canvas2='#f5eedd',sea='#4aa3c7',deep='#2b7da3',coral='#e4745a',ink2='#24485a';
  field(0,0,60,60,canvas2,'#d9cdb4',.05);
  for(let j=0;j<16;j++){const a=3+Math.round(2.5*Math.sin(j*1.9)),b=57+Math.round(2*Math.sin(j*2.3+1));field(a,27+j,b-a,1,j>8?deep:sea,j>8?sea:deep,(i)=>.25+.2*Math.sin(i*.5+j))}
  // Parasol, table, two glasses, two chairs
  for(let j=0;j<8;j++){const w=Math.round(17*Math.sqrt(1-((8-j)/8.6)**2));for(let i=-w;i<=w;i++)dot(30+i,17+j,Math.floor((i+w*1.02)/(w*.41+.01))%2?canvas2:coral)}
  rect(30,24,1,29,ink2);rect(20,41,21,2,ink2);line(30,52,24,55,ink2);line(30,52,36,55,ink2);
  for(const x of [23,35]){rect(x,35,4,3,coral);rect(x+1,38,1,3,ink2);rect(x-1,34,1,3,canvas2);rect(x+4,34,1,3,canvas2)}
  for(const [x,s] of [[11,1],[49,-1]]){line(x,35,x+s*2,46,ink2);rect(Math.min(x+s*2,x+s*9),46,8,2,ink2);line(x+s*2,47,x,55,ink2);line(x+s*8,47,x+s*9,55,ink2)}
  letters('RENDEZ-VOUS',3,5,ink2);
 },
 // The lamp by the armchair, left on.
 aglow(){
  const wall='#e6d6bb',rose='#c98f7c',warm='#f6bd62',glow='#fff0c4',wood='#7a4a3c';
  field(0,0,60,60,wall,rose,(i,j)=>.02+.013*Math.hypot(i-38,j-26));
  field(8,8,52,46,null,warm,(i,j)=>.85-.032*Math.hypot(i-30,j-19));field(18,14,40,26,null,glow,(i,j)=>.9-.055*Math.hypot(i-20,j-12));
  field(0,52,60,8,'#8f5b48',wood,(i,j)=>.7-.018*Math.abs(i-40));
  for(let j=0;j<12;j++){const w=5+Math.round(j*.42);rect(39-w,18+j,2*w+1,1,j%11?warm:orange)}
  field(32,20,13,9,null,glow,.6);rect(39,30,1,23,wood);rect(34,53,11,2,wood);
  // An armchair with a cushion
  round(6,32,20,20,wood,4);round(9,35,15,11,'#a4604c',3);round(4,40,6,13,'#93543f',2);round(22,40,6,13,'#93543f',2);rect(9,46,14,5,'#b7705a');rect(6,53,3,3,'#3f241d');rect(23,53,3,3,'#3f241d');
  letters('ALL AGLOW',5,4,wood);letters('AGAIN',5,12,wood);
 },
 // The band is on a break. The trombone kept its seat.
 roundtable(){
  const brick='#b5431f',amber='#e98f3c',wood='#7a3318',grain='#a8552a',gold='#f0c14f',pale='#f6e4b6';
  field(0,0,60,60,brick,amber,(i,j)=>.5-.012*Math.hypot(i-8,j-8));
  disc(31,41,21,'#5a1f10');disc(30,39,21,wood);oval(30,39,19,19,wood,grain,(i,j)=>.28+.22*Math.sin(Math.hypot(i*1.2,j)*1.1));
  // Glasses, each on its own ring
  for(const [x,y] of [[20,31],[40,30],[44,46]]){disc(x+1,y+1,4,'#5a1f10');disc(x,y,4,pale);disc(x,y,3,amber);disc(x,y,1,'#c9601f');dot(x-1,y-2,pale)}
  // Trombone
  line(15,52,44,38,'#5a1f10',2);line(14,50,43,36,gold);line(16,54,45,40,gold);line(43,36,45,40,gold);line(24,45,26,49,pale);line(33,41,35,45,pale);
  for(let i=0;i<7;i++){const h=1+Math.round((i/6)**2*5);rect(17-i,52-h+Math.round(i*.4),1,2*h+1,i>5?pale:gold)}
  letters('AT THE',5,4,pale);letters('ROUNDTABLE',5,12,pale);
 },
 // Four composers, one keyboard, a few shapes knocked loose.
 giganti(){
  const fog='#cdd5d3',cloud='#93a5aa',red2='#c53a32',ink2='#23262a',bluey='#3f6e94',ivory='#f7f0df';
  field(0,0,60,60,fog,cloud,(i,j)=>.04+.008*j);
  disc(46,27,7,red2);field(40,27,13,7,null,'#8e2420',.4);
  for(let j=0;j<14;j++)rect(8,20+j,14-j,1,bluey);rect(26,21,5,12,'#e0ac45');line(5,37,55,18,ink2);
  // Keys, running off the edge
  for(let k=0;k<8;k++){const x=k*8-2,lift=Math.round(3*Math.sin(k*.9));rect(x,40-lift,7,22,ivory);rect(x+7,40-lift,1,22,'#8d8375');rect(x,40-lift,7,1,'#fffaf0')}
  for(const k of [0,1,3,4,5,7]){const x=k*8+3,lift=Math.round(3*Math.sin(k*.9));rect(x,39-lift,5,12,ink2);rect(x+1,39-lift,1,10,grey)}
  letters('I GIGANTI',5,4,red2);letters('DEL JAZZ 58',5,12,red2);
 },
 // The hall just before the downbeat.
 chacksfield(){
  const night='#22386e',bluey='#4a6bb0',gold='#e3b23c',fold='#a8741f',ink2='#101a33',page='#f7edd2';
  field(0,0,60,60,night,bluey,(i,j)=>.62-.02*Math.hypot(i-30,j-34));
  // Curtains, and the light on the stage
  for(const s of [0,1])for(let j=13;j<53;j++){const w=8+Math.round(5*((j-33)/20)**2);for(let i=0;i<w;i++)dot(s?59-i:i,j,Math.sin(i*1.5)>.1?gold:fold)}
  field(0,53,60,7,'#8a5334',gold,(i,j)=>.6-.02*Math.abs(i-30));
  // Music stand and baton
  rect(30,40,1,15,ink2);line(30,53,24,57,ink2);line(30,53,36,57,ink2);
  for(let j=0;j<13;j++)rect(18+Math.round(j*.1),28+j,25,1,ink2);rect(19,27,11,11,page);rect(31,27,11,11,page);
  for(let y=29;y<37;y+=2){rect(20,y,9,1,'#c9bda6');rect(32,y,9,1,'#c9bda6')}
  for(const [x,y] of [[21,30],[25,33],[34,32],[38,29]]){rect(x,y,2,2,ink2);rect(x+1,y-3,1,3,ink2)}
  line(33,24,45,15,page);disc(33,24,1,'#e4745a');
  rect(0,0,60,14,ink2);letters('CHACKSFIELD',3,4,'#f0d58a');rect(0,13,60,1,gold);
 },
 // Two reels, a beam of light, and dust in it.
 reelmusic(){
  const dark='#33200f',brown='#6a4222',gold='#e0a848',light='#ffe7ac',steel='#c9b38a';
  field(0,0,60,60,dark,brown,(i,j)=>.42-.012*Math.hypot(i-14,j-42));
  for(let i=0;i<34;i++){const h=2+Math.round(i*.26);field(26+i,31-Math.round(i*.2)-h,1,2*h,null,light,()=>.62-.012*i)}
  for(const [x,y] of [[41,24],[49,30],[53,20],[46,21]])dot(x,y,'#fffaf0');
  // Film from one reel to the other
  line(8,54,44,56,'#120b06',4);for(let i=9;i<45;i+=4)rect(i,55+Math.round((i-8)/18),2,1,tea);
  for(const [x,y,r,t] of [[16,40,14,.2],[45,47,9,.8]]){disc(x+1,y+1,r,'#120b06');disc(x,y,r,gold);disc(x,y,r-1,steel);for(let k=0;k<5;k++){const a=t+k*2*Math.PI/5;disc(Math.round(x+r*.58*Math.cos(a)),Math.round(y+r*.58*Math.sin(a)),Math.round(r*.22),dark)}disc(x,y,Math.round(r*.16),dark);dot(x,y,light)}
  letters('REEL MUSIC',5,5,light);
 },
 // A guitar, close enough to hear the strings settle.
 baglioni(){
  const green2='#4f8a4b',leaf='#2f5c37',wood='#d29a55',dark='#7a4522',bluey='#6fb7e0',pale='#f5ecd0';
  field(0,0,60,60,green2,leaf,(i,j)=>.12+.007*j+.1*Math.sin((i+j)*.4));
  // Body, waist and rim
  for(const [r,col] of [[1,dark],[0,wood]]){disc(43,45,19+r,col);disc(21,42,14+r,col);rect(20,31-r,24,24+2*r,col)}
  oval(43,45,18,18,wood,'#b0713a',(i,j)=>.12+.16*Math.sin(j*1.3+Math.sin(i*.12))+.012*i);oval(21,42,13,13,wood,'#b0713a',(i,j)=>.1+.16*Math.sin(j*1.3+Math.sin(i*.12)));
  disc(32,43,8,dark);disc(32,43,7,pale);disc(32,43,6,'#24140b');
  // Neck to the left, bridge to the right
  rect(0,39,27,8,'#4a2a17');for(let x=3;x<27;x+=5)rect(x,39,1,8,tan);rect(49,38,4,11,dark);
  for(let k=0;k<6;k++)rect(0,40+Math.round(k*1.25),51,1,k<3?tea:'#c9a582');
  line(0,24,14,30,bluey,2);line(14,30,20,29,bluey,2);
  letters('PERSONALE',5,5,pale);letters('BAGLIONI',5,13,pale);
 }
};
// Shapes that more than one sleeve uses
function heart(x,y,r,col){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(heartGap(i/r,j/r)<=.04)dot(x+i,y+j,col)}
function parasol(x,y,r,a,b){
 field(x-r+2,y-r+3,2*r+1,2*r+1,null,'#a9794f',(i,j)=>Math.hypot(i-r,j-r)<r?.6:0);
 for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.hypot(i,j)<r+.3)dot(x+i,y+j,Math.floor(Math.atan2(j,i)/(Math.PI/4)+8.3)&1?a:b);
 dot(x,y,'#fffaf0');
}
function seat(x,y,w,dark,light){
 round(x,y,w,34,dark,4);field(x+2,y+1,w-4,12,null,light,(i,j)=>.7-.05*j-.02*Math.abs(i-w/2+2));rect(x+4,y,w-8,1,light);
}
const sleeveSheets={};
function sleeve(id){
 if(sleeveSheets[id])return sleeveSheets[id];
 const sheet=document.createElement('canvas'),was=c;
 sheet.width=sheet.height=SLEEVE;c=sheet.getContext('2d');
 sleeveArt[id]();
 c=was;return sleeveSheets[id]=sheet;
}

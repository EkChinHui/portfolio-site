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
 }
};
const sleeveSheets={};
function sleeve(id){
 if(sleeveSheets[id])return sleeveSheets[id];
 const sheet=document.createElement('canvas'),was=c;
 sheet.width=sheet.height=SLEEVE;c=sheet.getContext('2d');
 sleeveArt[id]();
 c=was;return sleeveSheets[id]=sheet;
}

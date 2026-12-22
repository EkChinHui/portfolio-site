// Drawing helpers shared by the hidden hobby pages: Coffee Corner, the garden and
// the Listening corner.
// They draw on `c`, the 2D context that each page declares for itself.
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
// Six-row bitmap type shared by every badge and display.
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
function wrap(str,width){
 const lines=[''];
 for(const word of str.split(' ')){
  const next=(lines.at(-1)+' '+word).trim();
  if(textWidth(next)>width&&lines.at(-1))lines.push(word);else lines[lines.length-1]=next;
 }
 return lines;
}
function drawBand(t){
 const b=document.querySelector('#band').getContext('2d');b.clearRect(0,0,360,6);b.fillStyle=orange;
 for(let y=0;y<6;y++)for(let x=0;x<360;x++){
  const n=.5+.25*Math.sin(x*.09+t*.4)*Math.cos(y*.21-t*.3)+.25*Math.sin((x+y)*.05-t*.25);
  if(threshold(x,y)<Math.sin(Math.PI*x/359)*(.12+.4*n))b.fillRect(x,y,1,1)
 }
}

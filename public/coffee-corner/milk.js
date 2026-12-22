// The coffee surface: a small incompressible fluid in a round cup.
// Velocities live on the faces of a 1 px grid. Foam and crema are carried by
// that flow at twice the visible resolution. Nothing here knows which design
// is being poured, so every shape comes from where and how the milk lands.
const RES=2,N=201,MID=100;
const CELLS=100,ROW=CELLS+1,HALF=50,RIM=48.5;
const limit=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const smooth=(lo,hi,n)=>{const t=limit((n-lo)/(hi-lo),0,1);return t*t*(3-2*t)};

const flowGrid=(()=>{
 const size=ROW*ROW,open=new Float32Array(size),openU=new Uint8Array(size),openV=new Uint8Array(size);
 const share=new Float32Array(size),cells=[[],[]];
 for(let j=0;j<CELLS;j++)for(let i=0;i<CELLS;i++){
  const r=Math.hypot(i+.5-HALF,j+.5-HALF);
  if(r>=RIM)continue;
  open[j*ROW+i]=1;
  // Rising milk is taken up mostly by the soft crema around the edge.
  share[j*ROW+i]=.12+smooth(20,46,r);
 }
 for(let j=0;j<CELLS;j++)for(let i=0;i<CELLS;i++){
  const k=j*ROW+i;
  if(!open[k])continue;
  if(i&&open[k-1])openU[k]=1;
  if(j&&open[k-ROW])openV[k]=1;
  cells[(i+j)&1].push(k);
 }
 const order=Int32Array.from([...cells[0],...cells[1]]),inverse=new Float32Array(size);
 for(const k of order)inverse[k]=1/(open[k-1]+open[k+1]+open[k-ROW]+open[k+ROW]);
 // Surface texels inside the cup, one [first,last] pair per row.
 const spans=new Int16Array(N*2);
 for(let j=0;j<N;j++){
  const w=Math.floor(Math.sqrt(Math.max(0,97*97-(j-MID)**2)));
  spans[2*j]=MID-w;spans[2*j+1]=Math.abs(j-MID)<97?MID+w:-1;
 }
 return {size,open,openU,openV,share,order,inverse,spans};
})();

function createMilk(){
 const {size,spans}=flowGrid,make=n=>new Float32Array(n);
 const m={
  foam:make(N*N),tone:make(N*N),foam2:make(N*N),tone2:make(N*N),
  u:make(size),v:make(size),u2:make(size),v2:make(size),p:make(size),rhs:make(size),
  backX:make(size),backY:make(size),wave:make(size),swell:make(size),energy:0,grip:0,load:0,trail:[]
 };
 // Crema tiger stripes. 0 is dark espresso, 1 golden crema, 2 milky.
 for(let j=0;j<N;j++)for(let i=spans[2*j];i<=spans[2*j+1];i++){
  const x=(i-MID)/RES,y=(j-MID)/RES,r=Math.hypot(x,y),angle=Math.atan2(y,x);
  // Folded sheets, drawn out into pale threads where the first milk went in.
  const a=x+7*Math.sin(y*.085+1.1)+3*Math.sin(y*.19-x*.07),b=y+8*Math.sin(x*.075+.6)+3*Math.sin(x*.17+y*.09);
  const sheet=Math.sin(a*.13+b*.21+angle),thread=1-Math.abs(Math.sin(a*.1-b*.16+.8*Math.sin(b*.07)));
  m.tone[j*N+i]=.5+.13*Math.sin(r*.3+angle*2)+.15*sheet+.42*thread**3*(.5+.5*Math.sin(a*.09+b*.05+2))*smooth(4,26,r);
 }
 return m;
}
// Is there foam close enough for a new pour to push against?
function foamNear(m,x,y,reach=10){
 for(let j=-reach;j<=reach;j+=2)for(let i=-reach;i<=reach;i+=2){
  if(i*i+j*j>reach*reach||Math.hypot(x+i,y+j)>47)continue;
  if(m.foam[(MID+Math.round((y+j)*RES))*N+MID+Math.round((x+i)*RES)]>.3)return true;
 }
 return false;
}
function stillMilk(m){
 for(const key of ['u','v','p','wave','swell'])m[key].fill(0);
 m.energy=0;m.load=0;m.trail=[];
}
// Bilinear lookup of a face or cell field. x and y are in grid units.
function lookup(a,x,y){
 x=limit(x,0,CELLS-.001);y=limit(y,0,CELLS-.001);
 const i=x|0,j=y|0,fx=x-i,fy=y-j,k=j*ROW+i;
 return (a[k]*(1-fx)+a[k+1]*fx)*(1-fy)+(a[k+ROW]*(1-fx)+a[k+ROW+1]*fx)*fy;
}
// Visit grid points near the short path covered by the stream in one step.
function nearStream(jet,reach,scale,offX,offY,max,visit){
 const x0=jet.x0*scale+offX,y0=jet.y0*scale+offY,dx=(jet.x1-jet.x0)*scale,dy=(jet.y1-jet.y0)*scale;
 const len2=dx*dx+dy*dy||1,R=reach*scale;
 const left=Math.max(1,Math.ceil(Math.min(x0,x0+dx)-R)),right=Math.min(max-1,Math.floor(Math.max(x0,x0+dx)+R));
 const top=Math.max(1,Math.ceil(Math.min(y0,y0+dy)-R)),bottom=Math.min(max-1,Math.floor(Math.max(y0,y0+dy)+R));
 for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
  const along=((i-x0)*dx+(j-y0)*dy)/len2,t=limit(along,0,1);
  const d=Math.hypot(i-x0-dx*t,j-y0-dy*t)/scale;
  if(d<=reach)visit(j*(max+1)+i,d,along,t);
 }
}
const TUNE={
 push:30,swing:80,pushR:4.5,pull:.22, // low spout: forward nudge, extra when swinging, reach, sideways drag
 blade:.75,bladeR:1.3,haul:.06,haulR:9, // high cut: a thin hard wake inside a wide gentle one
 swallow:3.5,                         // surface drawn under, per pixel cut
 line:1.25,carry:10,lag:4,            // the line it leaves: width, how far colour carries, how far behind it opens
 stop:15,                             // how firmly the surface settles after a cut
 friction:2.8,foamFriction:1,grip:3.4,visc:12, // how soon the surface settles, and sooner under a cut
 sharp:.05,lace:.55,                  // a trace of edge tension, crema folded between leaves
 sor:1.78,iters:34                    // pressure solver
};
// jet: x0,y0 to x1,y1 is the path this step; area is the surface it adds;
// lift 0 lays foam on top, 1 plunges under it; dwell 0..1 is how settled a high
// stream is, and lets it bring coffee up; slice 0..1 is how far it is into a cut; skin 0..1 opens dark crema;
// swing 0..1 is how hard the jug is being rocked.
function stirMilk(m,dt,jet){
 const g=flowGrid,{u,v,u2,v2,p,rhs}=m;
 if(jet){
  const vx=(jet.x1-jet.x0)/dt,vy=(jet.y1-jet.y0)/dt;
  const low=1-jet.lift,cut=jet.lift*jet.slice;
  // A low spout leans over the milk and nudges it away from the jug.
  // A high, moving stream slices: a thin strip races along with it while the
  // surface on both sides is only eased the same way.
  const push=low*(1-jet.skin)*Math.min(1,dt*14);
  const reach=low>.5?TUNE.pushR*2:TUNE.haulR*2;
  const top=TUNE.blade+TUNE.haul;
  const wake=low>.5?d=>Math.exp(-((d/TUNE.pushR)**2))
   :d=>(TUNE.blade*Math.exp(-d/TUNE.bladeR)+TUNE.haul*Math.exp(-((d/TUNE.haulR)**2)))/top;
  const pullX=vx*(low*TUNE.pull+cut*top),pullY=vy*(low*TUNE.pull+cut*top)+low*(TUNE.push+TUNE.swing*jet.swing);
  const grip=Math.min(1,push+cut);
  if(grip>0){
   nearStream(jet,reach,1,HALF,HALF-.5,CELLS,(k,d)=>{if(g.openU[k])u[k]+=(pullX-u[k])*grip*wake(d)});
   nearStream(jet,reach,1,HALF-.5,HALF,CELLS,(k,d)=>{if(g.openV[k])v[k]+=(pullY-v[k])*grip*wake(d)});
  }
  const kx=(jet.x1+HALF)|0,ky=(jet.y1+HALF)|0;
  if(g.open[ky*ROW+kx])m.swell[ky*ROW+kx]-=dt*(26+30*jet.lift);
 }
 // Outflow the pour asks for in each cell, balanced so the cup never overflows.
 for(const k of g.order)rhs[k]=0;
 let gain=0;
 if(jet){
  const cut=jet.lift*jet.slice,ran=Math.hypot(jet.x1-jet.x0,jet.y1-jet.y0);
  gain=jet.area/dt*(1-cut)*(1-jet.lift*(1-jet.dwell))-TUNE.swallow*ran/dt*cut;
  let sum=0;const near=[];
  nearStream(jet,3,1,HALF-.5,HALF-.5,CELLS,(k,d)=>{if(g.open[k]){const w=Math.exp(-d*d/2.2);near.push(k,w);sum+=w}});
  for(let i=0;i<near.length;i+=2)rhs[near[i]]=near[i+1]/sum*gain;
  if(!sum)gain=0;
 }
 if(gain){
  let sum=0;
  for(const k of g.order){
   const i=k%ROW,j=(k-i)/ROW,w=g.share[k]*(1-.85*m.foam[(2*j+1)*N+2*i+1]);
   u2[k]=w;sum+=w;
  }
  for(const k of g.order)rhs[k]-=u2[k]/sum*gain;
 }
 // Pressure keeps the surface whole: whatever arrives must push something else.
 for(const k of g.order)rhs[k]=u[k+1]-u[k]+v[k+ROW]-v[k]-rhs[k];
 const {order,inverse,open}=g,over=TUNE.sor,passes=jet?TUNE.iters:14;
 for(let n=0;n<passes;n++)for(let q=0;q<order.length;q++){
  const k=order[q];
  const next=(p[k-1]*open[k-1]+p[k+1]*open[k+1]+p[k-ROW]*open[k-ROW]+p[k+ROW]*open[k+ROW]-rhs[k])*inverse[k];
  p[k]+=(next-p[k])*over;
 }
 for(const k of order){
  if(g.openU[k])u[k]-=p[k]-p[k-1];
  if(g.openV[k])v[k]-=p[k]-p[k-ROW];
 }
 carry(m,dt);
 if(jet)land(m,dt,jet);
 // Momentum rides along, spreads and settles. Foam is stiffer than coffee.
 let energy=0;
 m.grip+=((jet?jet.lift:m.grip)-m.grip)*Math.min(1,dt*8);
 const settle=TUNE.friction+TUNE.grip*m.grip;
 for(const k of order){
  const i=k%ROW,j=(k-i)/ROW;
  const hold=Math.exp(-dt*(settle+TUNE.foamFriction*m.foam[(2*j+1)*N+2*i+1]));
  if(g.openU[k]){
   const a=u[k],b=(v[k]+v[k-1]+v[k+ROW]+v[k+ROW-1])/4;
   u2[k]=lookup(u,i-dt*a,j-dt*b)*hold;
  }else u2[k]=0;
  if(g.openV[k]){
   const a=(u[k]+u[k+1]+u[k-ROW]+u[k-ROW+1])/4,b=v[k];
   v2[k]=lookup(v,i-dt*a,j-dt*b)*hold;
   energy=Math.max(energy,Math.abs(v2[k]),Math.abs(u2[k]));
  }else v2[k]=0;
 }
 const visc=Math.min(.8,TUNE.visc*dt);
 for(const k of order){
  if(g.openU[k])u[k]=u2[k]+visc*((u2[k-1]+u2[k+1]+u2[k-ROW]+u2[k+ROW])/4-u2[k]);
  if(g.openV[k])v[k]=v2[k]+visc*((v2[k-1]+v2[k+1]+v2[k-ROW]+v2[k+ROW])/4-v2[k]);
 }
 ripple(m,dt);
 m.energy=energy;
}
// Trace every texel back along the flow. The cubic filter keeps thin layers crisp.
function carry(m,dt){
 const g=flowGrid,{u,v,backX,backY,foam,tone,foam2,tone2}=m;
 let most=0;
 for(const k of g.order){
  const i=k%ROW,j=(k-i)/ROW;
  const a=(u[k]+u[k+1])/2,b=(v[k]+v[k+ROW])/2,x=i-dt*a/2,y=j-dt*b/2;
  backX[k]=dt*lookup(u,x+.5,y);backY[k]=dt*lookup(v,x,y+.5);
  most=Math.max(most,Math.abs(backX[k]),Math.abs(backY[k]));
 }
 if(most<.0015)return;
 const {spans}=g;
 for(let j=0;j<N;j++){
  const first=spans[2*j],last=spans[2*j+1];
  if(last<0)continue;
  const gy=j/RES-.5,cj=Math.floor(gy),fy=gy-cj;
  for(let i=first;i<=last;i++){
   const q=j*N+i,gx=i/RES-.5,ci=Math.floor(gx),fx=gx-ci,k=cj*ROW+ci;
   const w0=(1-fx)*(1-fy),w1=fx*(1-fy),w2=(1-fx)*fy,w3=fx*fy;
   const dx=(backX[k]*w0+backX[k+1]*w1+backX[k+ROW]*w2+backX[k+ROW+1]*w3)*RES;
   const dy=(backY[k]*w0+backY[k+1]*w1+backY[k+ROW]*w2+backY[k+ROW+1]*w3)*RES;
   const shift=Math.abs(dx)+Math.abs(dy);
   if(shift<.002){foam2[q]=foam[q];tone2[q]=tone[q];continue}
   const x=limit(i-dx,1,N-2.001),y=limit(j-dy,1,N-2.001),l=x|0,t=y|0,s=x-l,r=y-t,b=t*N+l;
   const a0=s*(-.5+s*(1-.5*s)),a1=1+s*s*(-2.5+1.5*s),a2=s*(.5+s*(2-1.5*s)),a3=s*s*(-.5+.5*s);
   const b0=r*(-.5+r*(1-.5*r)),b1=1+r*r*(-2.5+1.5*r),b2=r*(.5+r*(2-1.5*r)),b3=r*r*(-.5+.5*r);
   const A=foam[b],B=foam[b+1],C=foam[b+N],D=foam[b+N+1];
   let f;
   // Flat areas need no filter at all.
   if(A===B&&A===C&&A===D)f=A;
   else{
    const e=b-N,h=b+N,o=b+2*N;
    f=b0*(a0*foam[e-1]+a1*foam[e]+a2*foam[e+1]+a3*foam[e+2])
     +b1*(a0*foam[b-1]+a1*A+a2*B+a3*foam[b+2])
     +b2*(a0*foam[h-1]+a1*C+a2*D+a3*foam[h+2])
     +b3*(a0*foam[o-1]+a1*foam[o]+a2*foam[o+1]+a3*foam[o+2]);
    f=limit(f,Math.min(A,B,C,D),Math.max(A,B,C,D));
    // Silky foam holds a clean edge instead of dissolving as it moves.
    f+=TUNE.sharp*m.silk*Math.min(1,shift)*f*(1-f)*(2*f-1);
   }
   foam2[q]=f;
   tone2[q]=(tone[b]*(1-s)+tone[b+1]*s)*(1-r)+(tone[b+N]*(1-s)+tone[b+N+1]*s)*r;
  }
 }
 m.foam=foam2;m.foam2=foam;m.tone=tone2;m.tone2=tone;
}
function land(m,dt,jet){
 const {foam,tone}=m,dx=jet.x1-jet.x0,dy=jet.y1-jet.y0,len=Math.hypot(dx,dy);
 const low=jet.lift<.5,cut=jet.lift*jet.slice;
 const core=low?limit(.5*jet.area/(len||.01),1,1.9):1.7;
 const lace=low?smooth(40,130,len/dt)*TUNE.lace:0;
 if(low)endCut(m);else if(cut>0)slice(m,jet,len,cut);
 nearStream(jet,core+2.2,RES,MID,MID,N-1,(q,d,along)=>{
  if((q%N-MID)**2+(Math.floor(q/N)-MID)**2>95*95)return;
  if(low&&jet.skin>0){
   // Landing on foam breaks its skin and lets a ring of crema through.
   foam[q]*=1-(1-smooth(core-.4,core+1.6,d))*jet.skin;
   return;
  }
  if(low){
   const cover=1-smooth(core-.3,core+.7,d),f=foam[q];
   // The stream sets the tone under it, so a pulse in the pour leaves a ripple.
   if(cover>0&&(jet.white*cover>f||cover>.6))foam[q]=f+(jet.white-f)*cover;
   // A swinging spout folds crema under its leading edge, which separates
   // the leaves even where neighbouring swings touch.
   else if(lace&&d>core+.2&&along>-.1)foam[q]*=1-lace*(1-smooth(core+.9,core+1.9,d));
   return;
  }
  // A high stream sinks. Held still it lifts coffee to the surface.
  const sink=jet.dwell*(1-cut)*(1-smooth(core-1,core+1,d));
  foam[q]*=1-sink;
  tone[q]+=(.2+.8*jet.white-tone[q])*sink*.6;
 });
}
// A cut drags the colour it came from: coffee into the milk, then milk out into
// the coffee. The line narrows as that runs out, so both ends finish in a point.
function slice(m,jet,len,cut){
 const {foam,trail}=m,cx=MID+jet.x1*RES,cy=MID+jet.y1*RES;
 let here=0,n=0;
 for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if(i*i+j*j<10){
  here+=foam[limit(Math.round(cy)+j,0,N-1)*N+limit(Math.round(cx)+i,0,N-1)];n++;
 }
 here/=n;
 m.load+=(here-m.load)*(1-Math.exp(-len/TUNE.carry));
 const gap=here-m.load;
 if(!len)return;
 trail.push({x0:jet.x0,y0:jet.y0,x1:jet.x1,y1:jet.y1,len,color:gap>0?0:jet.white,cut,
  width:TUNE.line*Math.min(1,Math.abs(gap)*1.15)-.06});
 // The line opens behind the stream, where the milk is no longer drawn under.
 let behind=0;
 for(const part of trail)behind+=part.len;
 while(trail.length&&behind-trail[0].len>TUNE.lag){behind-=trail[0].len;openCut(m,trail.shift())}
}
function openCut(m,{color,width,cut,...path}){
 if(width<=0)return;
 const {foam}=m;
 nearStream(path,width+.6,RES,MID,MID,N-1,(q,d)=>{
  if((q%N-MID)**2+(Math.floor(q/N)-MID)**2>95*95)return;
  foam[q]+=(color-foam[q])*limit((width+.3-d)/.6,0,1)*Math.min(1,width*2.5)*cut;
 });
}
// The part of a stroke that is over the coffee, or nothing if it misses the cup.
function overCup(x0,y0,x1,y1){
 const dx=x1-x0,dy=y1-y0,a=dx*dx+dy*dy,b=x0*dx+y0*dy,c=x0*x0+y0*y0-47*47;
 if(!a)return c<0?{x0,y0,x1,y1}:null;
 const h=b*b-a*c;
 if(h<=0)return null;
 const from=Math.max(0,(-b-Math.sqrt(h))/a),to=Math.min(1,(-b+Math.sqrt(h))/a);
 return from<to?{x0:x0+dx*from,y0:y0+dy*from,x1:x0+dx*to,y1:y0+dy*to}:null;
}
// Open the last stretch once the stream stops. It narrows to nothing, unless the
// cut ran out over the rim. The surface settles at once, or it would coast on and
// round off the tip.
function endCut(m,through){
 if(!m.trail.length)return;
 let left=m.trail.reduce((sum,part)=>sum+part.len,0);
 for(const part of m.trail){
  left-=part.len;openCut(m,{...part,width:part.width*(through?1:Math.min(1,left/TUNE.lag))});
 }
 m.trail.length=0;m.load=0;m.grip=TUNE.stop;
}
// Shallow ripples, only used to light the surface.
function ripple(m,dt){
 const {wave,swell}=m,{order,open}=flowGrid,k2=Math.min(.45,(34*dt)**2),keep=Math.exp(-dt*4.2);
 for(const k of order){
  const h=wave[k];
  swell[k]=(swell[k]+k2/dt*((wave[k-1]-h)*open[k-1]+(wave[k+1]-h)*open[k+1]+(wave[k-ROW]-h)*open[k-ROW]+(wave[k+ROW]-h)*open[k+ROW]))*keep;
 }
 for(const k of order)wave[k]+=swell[k]*dt;
}

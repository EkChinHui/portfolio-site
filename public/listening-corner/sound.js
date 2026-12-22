// Sound is off until the visitor asks for it. Until then no audio exists, and
// the needle's levels alone move the meters.
let ac=null,out=null,needleNode=null,sound=false,starting=null;
const pressed={},waiting=[];
let presser=null,owed=0;
// Presses both sides in the background, the one on top first.
function pressRecord(record){
 if(!presser){
  try{presser=new Worker('press.js')}catch{return}
  presser.onmessage=({data})=>{
   const {id,side,i,left,right,levels,rate,error}=data,key=id+side,cut=sideOf(id,side);owed--;
   // A slip in the notes leaves that one track quiet, and says where to look.
   if(error)return console.error('songs.js: '+id+', side '+side+', track '+(i+1)+': '+error);
   (pressed[key]??=[])[i]=levels;
   const track={type:'track',key,g0:cut.tracks[i].g0,left,right,rate};
   if(needleNode)needleNode.port.postMessage(track,[left.buffer,right.buffer]);else waiting.push(track);
   freshLook(key);
  };
 }
 for(const side of ['A','B'])if(!pressed[record.id+side]){
  pressed[record.id+side]=[];
  const count=musicOn(record.id,side).length;
  if(count){owed+=count;presser.postMessage({id:record.id,side})}
 }
}
// Keep one record's audio at a time, so a phone never holds the whole crate.
function forgetOthers(id){
 const keep=[id+'A',id+'B'];
 // Half a pressing is no use, so stop the plant and start again on the new one.
 if(owed&&!pressed[id+'A']){presser.onmessage=null;presser.terminate();presser=null;owed=0}
 for(const key of Object.keys(pressed))if(!keep.includes(key))delete pressed[key];
 for(let i=waiting.length;i--;)if(!keep.includes(waiting[i].key))waiting.splice(i,1);
 needleNode?.port.postMessage({type:'forget',keep});
}
// An iPhone on silent mutes a page's sound unless the page says it is playing music.
// Hand the speaker back when the sound is off, so other apps can carry on.
function asMusic(on){try{if(navigator.audioSession)navigator.audioSession.type=on?'playback':'auto'}catch{}}
// Safari may turn down the first request, and it stops the audio for a call, a lock
// or another app. Any tap or key after that wakes it, if the sound is meant to be on.
function wake(){if(ac&&ac.state!=='running'&&(sound||!needleNode))ac.resume().catch(()=>{})}
for(const type of ['touchend','click','keydown'])addEventListener(type,wake,{capture:true,passive:true});
async function startAudio(){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio||!window.AudioWorkletNode)throw new Error('No audio here');
 asMusic(true);
 ac=new Audio({latencyHint:'interactive'});
 out=ac.createGain();out.gain.value=0;out.connect(ac.destination);
 // Safari only wakes audio inside the tap itself, so ask before loading.
 wake();
 await ac.audioWorklet.addModule('groove.js');
 needleNode=new AudioWorkletNode(ac,'groove',{numberOfInputs:0,outputChannelCount:[2]});
 needleNode.connect(out);
 for(const track of waiting.splice(0))needleNode.port.postMessage(track,[track.left.buffer,track.right.buffer]);
}
async function setSound(on){
 if(on&&!ac){
  try{await (starting??=startAudio())}
  catch{ac=null;starting=null;asMusic(false);return false}
 }
 sound=on;settleSound();
 return true;
}
// Fades rather than cuts, then lets the audio hardware rest.
function settleSound(){
 if(!ac)return;
 const on=sound&&!document.hidden;
 clearTimeout(settleSound.rest);
 if(on){asMusic(true);wake()}
 out.gain.cancelScheduledValues(ac.currentTime);
 out.gain.setTargetAtTime(on?1:0,ac.currentTime,.025);
 if(!on)settleSound.rest=setTimeout(()=>{out.gain.value=0;ac.suspend();asMusic(false)},320);
}
function tellNeedle(d,key){
 if(!needleNode||!sound)return;
 needleNode.port.postMessage({type:'needle',key,at:d.groove,speed:d.record,down:d.down,
  dust:d.down?dustUnderNeedle(d):0,brush:d.brush&&d.disc?Math.min(1,Math.abs(d.record)*1.6+.15):0,
  lock:d.side?.lock??1e9,turns:d.side?.turns??100/180});
}
const thump=hit=>{if(sound)needleNode?.port.postMessage({type:'thump',hit})};
// Small sounds from the room: paper, the knob, the plush
function ping(freq=600,duration=.06,type='sine',power=.045,end=freq*.52){
 if(!sound||!ac)return;
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
 o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(power,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g).connect(out);o.start(t);o.stop(t+duration+.02);
}
let paperNoise=null;
function swish(duration=.35,power=.05,tone=2400){
 if(!sound||!ac)return;
 if(!paperNoise){paperNoise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=paperNoise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;
 src.buffer=paperNoise;f.type='bandpass';f.frequency.setValueAtTime(tone*.6,t);f.frequency.linearRampToValueAtTime(tone,t+duration);f.Q.value=.7;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(power,t+duration*.35);g.gain.linearRampToValueAtTime(0,t+duration);
 src.connect(f).connect(g).connect(out);src.start(t,Math.random()*.5);src.stop(t+duration+.02);
}

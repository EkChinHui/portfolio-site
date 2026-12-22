// Original music, written for this page. Each side has its own short pieces in
// the mood of the record. None of them is taken from the album.
//
// ADDING TRACKS TO A RECORD
// A record with no entry here still spins and crackles. To give it music, add one
// under the id it has in records.js. Sides can come one at a time, and a side can
// have any number of tracks; one to five of 30 to 60 seconds sit well.
//
//  submarine:{
//   A:[
//    {bpm:72,meter:4,style:'ballad',lead:'piano',strings:[2,4],
//     chords:'Cmaj7 Am7 Fmaj7 G7',
//     tune:'E5:2 G5:2 r:1 C5:1 E5:2 A5:3 G5:1 F5:2 D5:2'}
//   ]
//  },
//
// chords  One entry per bar. Split a bar with +, name a bass note after /.
//         Endings it knows are in `qualities` below: m 7 m7 maj7 9 sus dim7 ...
// tune    note:beats, with r for a rest. t is a third of a beat, so 2t is two.
//         It has to be as long as the chords: bars times `meter`.
// style   What the band does: ballad waltz late bossa triplets still dream swing
// lead    Who plays the tune: piano tines vibes celesta guitar cello harp reed flute
//         strings
// bass, brushes  true to add them.  strings  [first bar, last bar], counted from 0
// strum   For a waltz, who strums: guitar, unless you say harp
//
// Then say what is playing under `music` in records.js, for the collection log.
// To check your notes:  node public/listening-corner/songs.js
const songs={
 hers:{
  A:[
   {bpm:69,meter:4,style:'ballad',lead:'piano',strings:[4,13],
    chords:'Fmaj7 Am7 Bbmaj7 C7sus Dm7 Am7 Gm7 C9 Fmaj7 A7/E+Dm7 Bbm6 C7sus+C7 Fadd9',
    tune:'r:1 A4:1 C5:1 E5:1 D5:1.5 C5:2.5 r:.5 Bb4:.5 D5:1 F5:1.5 E5:.5 D5:1 C5:3 '+
     'r:1 F5:1 A5:1 G5:1 E5:2.5 C5:.5 D5:1 Bb4:1 D5:1 F5:1.5 D5:.5 E5:1.5 D5:.5 C5:1 G4:1 '+
     'A4:1 C5:1 G5:1.5 E5:.5 G5:1 E5:.5 C#5:.5 D5:2 F5:1.5 Db5:.5 Bb4:1 G4:1 Bb4:1 A4:1 G4:2 A4:4'},
   {bpm:104,meter:3,style:'waltz',lead:'celesta',bass:true,strings:[12,24],
    chords:'D F#m7 Bm7 Gmaj7 D/F# B7b9 Em7 A7 D F#m7 Bm7 Bm7/A Gmaj7 Gm6 D/F# A7 Bm F#m G D/F# Em7 A7sus D6 D',
    tune:'F#5:2 E5:1 C#5:3 D5:1 F#5:1 B5:1 A5:2 F#5:1 D5:2 A4:1 C5:1 B4:1 D#5:1 E5:2 G5:1 F#5:1 E5:1 C#5:1 '+
     'F#5:2 A5:1 C#6:2 A5:1 B5:1 F#5:1 D5:1 F#5:3 G5:1.5 F#5:.5 D5:1 Bb5:2 G5:1 F#5:2 D5:1 E5:2 C#5:1 '+
     'D5:1 F#5:1 B5:1 A5:3 B5:1 A5:1 G5:1 F#5:2 D5:1 G5:1 E5:1 B4:1 D5:2 E5:1 D5:3 r:3'},
   {bpm:62,meter:4,style:'late',lead:'reed',bass:true,brushes:true,
    chords:'Abmaj7 Fm9 Dbmaj7 Eb9sus Cm7 F7b9 Bbm7 Dbm6 Abmaj7/Eb Eb7 Abmaj9',
    tune:'r:1 C5:.5 Eb5:.5 G5:1.5 F5:.5 Eb5:3 r:1 r:1 F5:.5 Ab5:.5 C6:1.5 Ab5:.5 Bb5:2 F5:2 '+
     'r:.5 G5:.5 Bb5:1 G5:1 Eb5:1 Gb5:2 F5:1 Eb5:1 Db5:1 F5:1 Ab5:1.5 F5:.5 Ab5:1 Bb5:1 Ab5:1 E5:1 '+
     'Eb5:2.5 C5:.5 Eb5:1 Db5:1 C5:1 Bb4:2 C5:4'},
   {bpm:58,meter:4,style:'ballad',lead:'piano',strings:[3,9],
    chords:'Cm9 Abmaj7 Ebmaj7/G Bb/D Cm9 F9 Abm6 Bb7sus+Bb7 Ebadd9',
    tune:'r:2 G5:1 Eb5:1 C5:1.5 D5:.5 Eb5:2 r:1 D5:1 G5:1 Bb5:1 F5:3 D5:1 '+
     'G5:1.5 F5:.5 Eb5:1 D5:1 C5:1 Eb5:1 G5:1 A5:1 Cb6:2 Ab5:1 F5:1 Eb5:1 F5:1 Ab5:1 D5:1 Eb5:4'}
  ],
  B:[
   {bpm:112,meter:4,style:'bossa',lead:'flute',bass:true,brushes:true,
    chords:'Gmaj7 Gmaj7 Bm7 E7b9 Am7 Cm6 G/B Bbdim7 Am7 D9 Bm7 E7 Am7 Cm6+D7 Gmaj7 Gmaj7 Cmaj7 Cm6 Gmaj7 G6',
    tune:'r:1 B4:.5 D5:.5 F#5:2 E5:.5 D5:.5 B4:3 r:1 D5:.5 F#5:.5 A5:2 G#5:1.5 F5:.5 E5:2 '+
     'r:1 C5:.5 E5:.5 G5:2 Eb5:1.5 G5:.5 A5:2 G5:1 D5:1 B4:2 E5:1 Db5:1 Bb4:1 G4:1 '+
     'r:.5 A4:.5 C5:1 E5:1 G5:1 F#5:1.5 E5:.5 C5:2 D5:2 F#5:1 A5:1 B5:1.5 G#5:.5 E5:2 '+
     'r:1 C6:1 B5:.5 G5:1.5 Eb5:2 F#5:1 A5:1 G5:1.5 F#5:.5 D5:2 B4:4 E5:1 G5:1 B5:2 A5:2 G5:1 Eb5:1 D5:4 r:4'},
   {bpm:56,meter:4,style:'triplets',lead:'vibes',bass:true,brushes:true,strings:[4,10],
    chords:'C Em7 Am Fmaj7+Fm6 C/E A7 Dm7 G7 C+Fm6 C',
    tune:'E5:1 G5:2t E5:1t D5:1 C5:1 B4:2 D5:2t E5:1t G5:1 A5:4t G5:2t E5:1 C5:1 A4:1 C5:1 Ab4:1 C5:1 '+
     'G5:4t E5:2t C5:1 G4:1 C#5:1 E5:1 G5:1 A5:1 F5:5t E5:1t D5:1 A4:1 B4:1 D5:1 F5:4t D5:2t E5:2 F5:1 Ab5:1 G5:4'},
   {bpm:50,meter:4,style:'still',lead:'vibes',strings:[0,8],
    chords:'Em9 Cmaj7#11 G/B Am9 Em9/D Cmaj9 Bm7 Esus+E',
    tune:'r:1 F#5:1 G5:1 B5:1 F#5:4 r:1 D5:1 G5:1 A5:1 B5:2 G5:2 r:1 F#5:1 G5:1 D6:1 B5:3 G5:1 A5:1 F#5:1 D5:2 E5:4'},
   {bpm:66,meter:4,style:'ballad',lead:'reed',bass:true,brushes:true,strings:[0,11],
    chords:'Dm7 Am7 Gm7 C9 Fmaj7 A7/E+Dm7 Bbmaj7 Bbm6 F/A+Dm7 Gm7+C7 Fmaj9',
    tune:'r:1 F5:1 A5:1 G5:1 E5:2.5 C5:.5 D5:1 Bb4:1 D5:1 F5:1.5 D5:.5 E5:1.5 D5:.5 C5:1 G4:1 '+
     'A4:1 C5:1 G5:1.5 E5:.5 G5:1 E5:.5 C#5:.5 D5:2 r:.5 F5:.5 A5:1 D5:1.5 C5:.5 Db5:1.5 F5:.5 G5:2 '+
     'C5:2 F5:1 E5:1 D5:1 Bb4:1 G4:1 E5:1 F5:4'}
  ]
 },
 // Night music: a cello, a harp, and a little swing.
 bewitched:{
  A:[
   {bpm:63,meter:4,style:'dream',lead:'cello',strings:[4,11],
    chords:'Emaj9 C#m9 F#m9 B9sus G#m7 C#7b9 F#m9 Am6 E/G#+Gdim7 F#m7+B7b9 Emaj9',
    tune:'r:1 B3:1 G#3:1 F#3:1 E3:1.5 G#3:.5 D#4:2 r:.5 C#4:.5 E4:1 A3:1 G#3:1 F#3:2.5 E3:.5 F#3:1 '+
     'B3:1.5 D#4:.5 F#4:2 F4:1 D4:1 B3:1 G#3:1 A3:2 C#4:1 G#4:1 F#4:1.5 E4:.5 C4:2 '+
     'B3:1 E4:1 C#4:1 A#3:1 A3:1 C#4:1 D#4:1 C4:1 B3:4'},
   {bpm:120,meter:4,style:'swing',lead:'reed',bass:true,brushes:true,
    chords:'Bb6 G7 Cm7 F9 Dm7 G7b9 Cm7 F7 Bb7 Eb6 Ebm6 Bb/F G7 C9 Cm7 F7 Bb6+Bdim7 Cm7+F7 Bb6 Bb6',
    tune:'D5:1 F5:2t G5:1t r:1 D5:1 F5:2t D5:1t B4:1 r:2 C5:1 Eb5:2t F5:1t G5:1 Bb5:1 A5:2 r:1 G5:2t F5:1t '+
     'A5:2t F5:1t D5:2 r:1 Ab5:2t F5:1t D5:1 B4:2 r:1 C5:2t D5:1t Eb5:1 G5:1 F5:3 r:1 '+
     'r:1 D5:1 F5:1 Ab5:1 G5:2t Bb5:1t G5:2 r:1 r:1 Eb5:1 Gb5:1 C6:1 Bb5:3 r:1 '+
     'B5:2t A5:1t G5:1 F5:1 D5:1 E5:2 D5:1 Bb4:1 G5:2t F5:1t Eb5:1 D5:1 C5:1 A4:1 C5:1 Eb5:1 G5:1 '+
     'F5:2 D5:1 Ab5:1 G5:1 Eb5:1 C5:1 A4:1 Bb4:2 r:2 r:1 D5:1 G5:2'},
   {bpm:108,meter:3,style:'waltz',strum:'harp',lead:'flute',bass:true,strings:[8,23],
    chords:'Gm GmM7/F# Gm7/F Gm6/E Ebmaj7 Cm7 Am7b5 D7b9 Gm C9 Fmaj7 Bbmaj7 Ebmaj7 Am7b5 D7b9 Gm Cm7 F7 Bbmaj7 Ebmaj7 Am7b5 D7b9 Gm6 Gm6',
    tune:'D5:2 G5:1 F#5:2 D5:1 F5:1.5 D5:.5 Bb4:1 E5:3 Eb5:1 G5:1 D6:1 C6:2 G5:1 Eb5:1 G5:1 A5:1 F#5:3 '+
     'r:1 G5:1 Bb5:1 D6:2 Bb5:1 A5:2 E5:1 D5:1 F5:1 A5:1 G5:3 r:1 C5:1 Eb5:1 C6:1.5 A5:.5 F#5:1 G5:3 '+
     'Eb5:1 D5:1 C5:1 A5:2 F5:1 A5:1 F5:1 D5:1 G5:2 Bb5:1 A5:1.5 G5:.5 Eb5:1 D5:1 Eb5:1 F#5:1 G5:3 D5:3'},
   {bpm:66,meter:4,style:'late',lead:'piano',bass:true,brushes:true,strings:[6,11],
    chords:'Amaj7 F#m9 Bm7 E9sus C#m7 F#7b9 Bm7 Dm6 A/E+F#7 Bm7+E7b9 Amaj9',
    tune:'r:1 E5:.5 G#5:.5 C#6:1 B5:1 A5:1.5 G#5:.5 E5:2 r:.5 D5:.5 F#5:1 A5:1 F#5:1 B4:1 D5:1 F#5:2 '+
     'G#5:1.5 F#5:.5 E5:1 B4:1 C#5:1 A#4:1 G5:1 E5:1 D5:2 F#5:1 B5:1 A5:1 B5:1 F5:1 D5:1 '+
     'C#5:1 E5:1 F#5:1 A#5:1 B5:1 F#5:1 D5:1 F5:1 E5:4'}
  ],
  B:[
   {bpm:120,meter:4,style:'bossa',lead:'vibes',bass:true,brushes:true,strings:[8,18],
    chords:'Am7 D9 Gmaj7 Cmaj7 F#m7b5 B7b9 Em9 Em9 Am7 D9 Bm7 E7b9 Am7 Cm6 G/B Bbdim7 Am7 D7b9 G6 G6',
    tune:'r:.5 C5:.5 E5:1 G5:1 E5:1 F#5:2.5 E5:.5 C5:1 D5:1 B4:3 r:1 E5:1 G5:1 B5:1 '+
     'A5:1.5 C6:.5 A5:1 E5:1 D#5:2 F#5:1 A5:1 G5:4 r:2 F#5:1 D5:1 '+
     'E5:1.5 C5:.5 A4:1 C5:1 E5:2 F#5:1 C6:1 B5:1.5 A5:.5 F#5:2 G#5:1 F5:1 D5:1 B4:1 '+
     'C5:1 E5:1 A5:2 r:1 G5:1 Eb5:1 C5:1 D5:1.5 B4:.5 G5:2 E5:1 G5:1 E5:1 C#5:1 C5:2 E5:2 F#5:1 A5:1 Eb5:1 C5:1 B4:4 r:4'},
   {bpm:54,meter:4,style:'ballad',lead:'piano',
    chords:'Dbmaj9 Bbm9 Gbmaj7 Gbm6 Fm7 Bb7b9 Ebm9 Ab9sus+Ab7b9 Dbmaj9',
    tune:'r:1 Ab4:1 C5:1 Eb5:1 Db5:2.5 C5:.5 Ab4:1 Bb4:1 Db5:1 F5:1.5 Db5:.5 Eb5:2 Db5:1 A4:1 '+
     'C5:1.5 Eb5:.5 Ab5:2 F5:1 D5:1 Cb5:1 Ab4:1 Gb5:2 F5:1 Db5:1 Db5:1 Bb4:1 C5:1 A4:1 Ab4:4'},
   {bpm:58,meter:4,style:'triplets',lead:'cello',bass:true,brushes:true,strings:[4,10],
    chords:'Ebmaj7 Gm7 Cm7 Abmaj7+Abm6 Eb/G C7b9 Fm7 Bb7 Abm6 Ebadd9',
    tune:'Bb3:2t C4:1t D4:2 Bb3:1 G3:1 Bb3:1 F4:2 Eb4:2t D4:1t C4:1 G3:2 C4:1 Eb4:1 F4:1 Cb4:1 '+
     'Bb3:2 Eb4:1 G4:1 G4:2t E4:1t Db4:1 Bb3:2 Ab3:1 C4:1 Eb4:1 Ab4:1 F4:2 D4:1 Ab3:1 Cb4:1 Eb4:1 F4:1 Eb4:1 Bb3:4'},
   {bpm:60,meter:3,style:'dream',lead:'celesta',strings:[4,14],
    chords:'Abadd9 Fm7 Dbmaj7 Eb7sus Ab/C F7b9 Bbm9 Eb9sus Dbmaj7 Dbm6 Ab/C Bbm7 Eb7b9 Abadd9',
    tune:'C5:1 Eb5:1 Bb5:1 Ab5:2 Eb5:1 F5:1 Ab5:1 F5:1 Eb5:1.5 Db5:.5 Bb4:1 C5:2 Ab5:1 Gb5:1 Eb5:1 A4:1 F5:1 C5:1 Db5:1 '+
     'F5:3 Ab5:1.5 F5:.5 C5:1 Bb5:1 Ab5:1 E5:1 Eb5:2 C5:1 Db5:1 Bb4:1 Ab4:1 G4:1 Db5:1 E5:1 Eb5:3'}
  ]
 }
};
const steps={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const pitch=name=>{
 const [,n,sign,octave]=name.match(/^([A-G])([#b]?)(\d?)$/)??[];
 if(!n)throw new Error('Unknown note '+name);
 return steps[n]+(sign==='#'?1:sign==='b'?-1:0)+(octave===''?0:12*(+octave+1));
};
const qualities={'':[0,4,7],m:[0,3,7],6:[0,4,7,9],m6:[0,3,7,9],7:[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],
 9:[0,4,10,14],m9:[0,3,10,14],maj9:[0,4,11,14],add9:[0,4,7,14],sus:[0,5,7],'7sus':[0,5,7,10],'9sus':[0,5,10,14],
 '7b9':[0,4,10,13],dim7:[0,3,6,9],'maj7#11':[0,4,7,11,18],m7b5:[0,3,6,10],mM7:[0,3,7,11]};
function chord(name){
 const [main,under]=name.split('/'),[,root,kind]=main.match(/^([A-G][#b]?)(.*)$/);
 if(!qualities[kind])throw new Error('Unknown chord '+name);
 return {tones:qualities[kind].map(n=>pitch(root)+n),bass:pitch(under||root)};
}
// Bars and beats, with the last two bars easing off like a player would.
function clockOf(song){
 const bars=song.chords.split(' ').length,beats=bars*song.meter,ease=beats-2*song.meter;
 const at=b=>60/song.bpm*(b+.012*Math.max(0,b-ease)**2);
 return {bars,beats,at,seconds:at(beats)+2.2};
}
const songSeconds=song=>clockOf(song).seconds;
// Turns a song into a list of notes: {inst, midi, at, long, loud, pan}.
function perform(song,random){
 const {bars,beats,at}=clockOf(song),{meter,style}=song,strum=song.strum??'guitar',all=song.chords.split(' '),notes=[];
 const add=(inst,midi,beat,length,loud,pan=0,loose=.007)=>{
  const start=Math.max(0,at(beat)+(random()-.5)*2*loose);
  notes.push({inst,midi,at:start,long:at(beat+length)-at(beat),loud:loud*(1+(random()-.5)*.12),pan});
 };
 // A slow swell over the piece, so it breathes.
 const swell=b=>.8+.2*Math.sin(Math.PI*Math.min(1,b/beats*1.15));
 let last=[53,57,60,64];
 // Move each voice to the nearest tone of the next chord.
 const lead=(tones,low,high)=>{
  const voices=[],middle=last.reduce((a,b)=>a+b)/last.length;
  for(const tone of tones){
   let best=0;
   for(let m=tone%12;m<=high;m+=12)if(m>=low&&(!best||Math.abs(m-middle)<Math.abs(best-middle)))best=m;
   if(best&&!voices.includes(best))voices.push(best);
  }
  last=voices.sort((a,b)=>a-b);
  return last;
 };
 const near=(tone,low)=>{let m=(tone%12+12)%12;while(m<low)m+=12;return m};
 all.forEach((names,bar)=>{
  const parts=names.split('+'),span=meter/parts.length;
  parts.forEach((name,i)=>{
   const {tones,bass}=chord(name),b=bar*meter+i*span,k=swell(b),low=near(bass,style==='ballad'||style==='still'?36:33);
   const v=lead(tones,style==='bossa'?52:50,style==='bossa'?70:68),end=bar===bars-1;
   if(style==='ballad'){
    // A rolling left hand under the tune
    add('piano',low,b,span,.46*k,-.18);
    if(end)v.forEach((m,n)=>add('piano',m,b+.5+n*.14,span-.6,.26*k,-.1));
    else for(let n=1;n<span*2;n++)add('piano',v[[0,1,2,1,3,2,1,2][n]%v.length],b+n/2,Math.min(1.5,span-n/2),(n%2?.24:.3)*k,-.12+.05*(n%3));
   }
   if(style==='waltz'){
    add(strum,low+12,b,2.8,.5*k,-.25);
    if(!end)for(const n of [1,2])v.slice(-3).forEach((m,j)=>add(strum,m+(m<57?12:0),b+n+j*.02,.9,(n===1?.32:.26)*k,.22));
    else v.forEach((m,j)=>add(strum,m,b+j*.12,2.8,.3*k,.2));
   }
   if(style==='late'){
    v.forEach((m,n)=>add('tines',m,b+n*.02,span*.6,.32*k,.2));
    if(span>2&&!end)v.slice(1).forEach(m=>add('tines',m,b+2.5,1.3,.22*k,.2));
   }
   if(style==='bossa'){
    const hits=bar%2?[0,1.5,2.5]:[0,1,2.5,3.5];
    for(const h of hits)if(h<span&&!end)v.forEach((m,j)=>add('guitar',m,b+h+j*.012,.9,.3*k,.22));
    if(end)v.forEach((m,j)=>add('guitar',m,b+j*.1,3.6,.32*k,.2));
   }
   if(style==='triplets'){
    if(end)v.forEach((m,n)=>add('piano',m,b+n*.1,span,.3*k,-.15));
    else for(let n=0;n<span*3;n++)v.slice(-3).forEach(m=>add('piano',m,b+n/3,.34,(n%3?.17:.24)*k,-.15,.004));
   }
   if(style==='dream'){
    // The harp climbs through the chord and drifts back down.
    const reach=[...v,...v.map(m=>m+12)],path=span>3?[0,2,4,6,5,3,1]:span>2?[0,2,4,5,3]:[0,2,4];
    add('harp',low,b,span,.44*k,-.3);
    if(end)reach.forEach((m,n)=>add('harp',m,b+.3+n*.13,span,.26*k,-.3+.08*n));
    else path.forEach((p,n)=>add('harp',reach[p%reach.length],b+(n+1)/2,1.5,(n%2?.24:.3)*k,-.3+.08*p));
   }
   if(style==='swing'){
    if(end)v.forEach((m,j)=>add('guitar',m,b+j*.05,2.5,.3*k,.25));
    else for(let n=0;n<span;n++)v.slice(-3).forEach((m,j)=>add('guitar',m,b+n+j*.008,.42,(n%2?.3:.2)*k,.25));
   }
   if(style==='still'){
    add('piano',low,b,span,.36*k,-.1);
    v.forEach((m,n)=>add('guitar',m,b+n*.5,span-n*.5,.3*k,.3-.2*n));
   }
   if(song.bass){
    const m=near(bass,31),fifth=near(tones[2]??bass+7,31);
    if(style==='waltz')add('bass',m,b,2.6,.5*k);
    else if(style==='swing'){
     // A walking bass: up the chord, then a step below the next root
     const next=chord(parts[i+1]??(all[bar+1]??names).split('+')[0]),steps=[m,near(tones[1],m),near(tones[2],m),near(next.bass,31)-1];
     if(end)add('bass',m,b,3,.6*k);
     else for(let n=0;n<span;n++)add('bass',n===span-1?steps[3]:steps[n],b+n,.92,(n%2?.5:.58)*k);
    }
    else if(style==='bossa'){add('bass',m,b,1.4,.6*k);if(span>2&&!end)add('bass',fifth,b+2,1.8,.5*k)}
    else{add('bass',m,b,Math.min(span,3),.62*k);if(span>2&&!end)add('bass',m,b+span-.5,.5,.3*k)}
   }
   if(song.strings&&bar>=song.strings[0]&&bar<song.strings[1]){
    const rise=Math.min(1,.55+.15*(bar-song.strings[0]));
    v.forEach((m,n)=>add('strings',n===v.length-1?m+12:m,b,span+.15,.3*rise*k,-.5+n*.33,0));
   }
  });
  if(song.brushes&&bar<bars-1)for(let n=0;n<meter;n++){
   const b=bar*meter+n;
   if(style==='bossa'){for(const h of [0,.5])add('shaker',0,b+h,.2,h?.3:.2,.35)}
   else{add('swish',0,b,1,n%2?.42:.26,.3);if(n%2)add('brush',0,b,.3,.4,.25)}
   if(style==='swing'&&n%2)add('brush',0,b+2/3,.2,.2,.25);
   if(n===0||(style==='bossa'&&n===2))add('kick',0,b,.3,.34);
  }
 });
 let b=0;
 for(const item of song.tune.trim().split(/\s+/)){
  const [name,size]=item.split(':'),length=size.endsWith('t')?parseInt(size)/3:+size;
  // Lean on longer notes a little, and tuck the short ones in.
  if(name!=='r')add(song.lead,pitch(name)+(song.lead==='celesta'?12:0),b,length*(song.lead==='piano'?1.1:song.lead==='cello'?1.03:.97),(.5+.1*Math.min(1,length-.5))*swell(b),.06);
  b+=length;
 }
 if(Math.abs(b-beats)>.001)throw new Error('Tune is '+b+' beats, chords are '+beats);
 return notes;
}
// Run from a terminal, this file checks the music instead of playing it.
if(typeof process==='object'&&typeof window==='undefined'&&typeof importScripts==='undefined'){
 const band=['piano','tines','vibes','celesta','guitar','cello','harp','reed','flute','strings'],styles=['ballad','waltz','late','bossa','triplets','still','dream','swing'];
 for(const [id,sides] of Object.entries(songs))for(const [side,list] of Object.entries(sides))list.forEach((song,i)=>{
  let says;
  try{
   if(!styles.includes(song.style))throw new Error('There is no style called '+song.style);
   for(const who of [song.lead,song.strum??'guitar'])if(!band.includes(who))throw new Error('Nobody here plays '+who);
   const notes=perform(song,()=>.5);
   if(notes.some(n=>!Number.isFinite(n.midi+n.at+n.long)))throw new Error('A note or a length is not a number');
   says='ok, '+Math.round(songSeconds(song))+' seconds';
  }catch(e){says='PROBLEM: '+e.message;process.exitCode=1}
  console.log(id+' '+side+(i+1)+'  '+says);
 });
}

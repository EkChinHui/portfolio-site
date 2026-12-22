// The crate, in the order you flick through it. Each record needs a sleeve in
// sleeves.js under the same id. Its music goes in songs.js, whenever it is ready.
//
// rpm:    33 or 45
// vinyl:  one of the names under `vinyls` in scene.js
// label:  colour of the paper label, and print: of what is printed on it
// single: true for a 7-inch, which only uses the middle of the platter
// note:   what the copy is. why: a line on why it's loved. music: what was written
const records=[
 {id:'hers',artist:'Matt Maltese',title:'Hers',rpm:33,vinyl:'black',label:'#f3ead2',print:'#6b5a4b',
  note:'This one was on the platter when I took the photos for this page, and its signed sleeve lives on the ledge above the turntable. Black vinyl, with a plain white label.',
  why:'I love slow, melancholic music, and Matt Maltese is my favourite artist for sure.',
  music:'felt piano, strings and brushes'},
 {id:'bewitched',artist:'Laufey',title:'Bewitched',edition:'The Goddess Edition',rpm:45,vinyl:'green',label:'#ead9b8',print:'#39406b',
  note:'At the front of the crate in the photos I took for this page. Transparent green vinyl, cut at 45, so set the speed before you lower the needle.',
  why:'',music:'cello, harp, clarinet and brushes'},
 {id:'goodmorning',artist:'Matt Maltese',title:'Good Morning It\'s Now Tomorrow',rpm:33,vinyl:'black',label:'#dfe8d2',print:'#1d2f26',note:'Tonight Matthew, 2021.',why:''},
 {id:'everything',artist:'Laufey',title:'Everything I Know About Love',rpm:33,vinyl:'black',label:'#f4ead0',print:'#4b6a3c',note:'AWAL, 2022.',why:''},
 {id:'valentine',artist:'Laufey',title:'Valentine',rpm:45,vinyl:'chocolate',shape:'heart',single:true,label:'#f8dfd8',print:'#8a2f3d',note:'AWAL, 2025. A single cut in the shape of a heart, half chocolate brown and half strawberry pink. Only the middle seven inches play.',why:''},
 {id:'honne',artist:'Honne',title:'Love Me / Love Me Not',rpm:33,vinyl:'black',label:'#d5473a',print:'#fbeed6',note:'Atlantic, 2018. A double album.',why:''},
 {id:'softsounds',artist:'Japanese Breakfast',title:'Soft Sounds From Another Planet',rpm:33,vinyl:'violet',label:'#e4674f',print:'#1a1226',note:'Dead Oceans, 2017, on violet vinyl.',why:''},
 {id:'submarine',artist:'The Marías',title:'Submarine',rpm:33,vinyl:'clear',label:'#8fa0c4',print:'#232b47',note:'Nice Life and Atlantic, 2024, on ultra clear vinyl.',why:''},
 {id:'underdressed',artist:'Faye Webster',title:'Underdressed At The Symphony',rpm:33,vinyl:'white',label:'#2f57c4',print:'#f5efe0',note:'Secretly Canadian, 2024. A limited pressing.',why:''},
 {id:'universe',artist:'Khruangbin',title:'The Universe Smiles Upon You',rpm:33,vinyl:'white',label:'#b0476e',print:'#f7e6cf',note:'Night Time Stories. A limited repress of the 2015 album, on white vinyl.',why:''},
 {id:'chet',artist:'Chet Baker',title:'Sings Again',rpm:33,vinyl:'pink',label:'#f1e4c8',print:'#3f4c55',note:'Music On Vinyl, 2022. A limited, numbered reissue on pink vinyl.',why:''},
 {id:'lonelyhour',artist:'Sam Smith',title:'In The Lonely Hour',rpm:33,vinyl:'black',label:'#b9b2a6',print:'#23211f',note:'Capitol, a 2021 reissue.',why:''},
 {id:'afterlaughter',artist:'Paramore',title:'After Laughter',rpm:33,vinyl:'marble',label:'#f0c14f',print:'#3a3a55',note:'Fueled By Ramen, a 2023 reissue on black and white marbled vinyl.',why:''},
 {id:'alvvays',artist:'Alvvays',title:'Alvvays',rpm:33,vinyl:'cerulean',label:'#f0d9b4',print:'#7a3b34',note:'Polyvinyl, 2024. The remastered tenth anniversary edition.',why:''},
 {id:'alligator',artist:'Doechii',title:'Alligator Bites Never Heal',rpm:33,vinyl:'black',label:'#5d7a45',print:'#f0e3ba',note:'Top Dawg Entertainment and Capitol, a 2025 reissue.',why:''},
 {id:'oceanbreeze',artist:'Masayoshi Takanaka',title:'Ocean Breeze',rpm:33,vinyl:'black',label:'#58c3c6',print:'#12505f',note:'Kitty Records, 1982.',why:''},
 {id:'today',artist:'Ai Kanzaki',title:'Today',rpm:33,vinyl:'black',label:'#e58a43',print:'#3a2348',note:'Philips, 1980.',why:''},
 {id:'rendezvous',artist:'Jorge Dalto & Superfriends',title:'Rendez-Vous',rpm:33,vinyl:'black',label:'#f3ecdc',print:'#2b7da3',note:'Eastworld, 1983.',why:''},
 {id:'aglow',artist:'Peggy Lee',title:'All Aglow Again',rpm:33,vinyl:'black',label:'#7a4a3c',print:'#f3dfb4',note:'World Record Club. A compilation, in mono.',why:''},
 {id:'roundtable',artist:'Turk Murphy\'s Jazz Band',title:'At The Roundtable',rpm:33,vinyl:'black',label:'#e9d9ad',print:'#b5431f',note:'Roulette, 1959.',why:''},
 {id:'giganti',artist:'Copland, Burian, Martinů & Schulhoff',title:'I Giganti Del Jazz 58',edition:'Jazz Inspired Piano Compositions',rpm:33,vinyl:'black',label:'#c3ccce',print:'#c53a32',note:'Curcio, 1981. A compilation of four composers.',why:''},
 {id:'chacksfield',artist:'Frank Chacksfield & His Orchestra',title:'Chacksfield Plays The Beatles\' Song Book',rpm:33,vinyl:'black',label:'#27407a',print:'#f0d58a',note:'London Records, 1970, in a gatefold sleeve.',why:''},
 {id:'reelmusic',artist:'The Beatles',title:'Reel Music',rpm:33,vinyl:'black',label:'#d9a648',print:'#3a2218',note:'Capitol, 1982. A compilation, from the Jacksonville pressing.',why:''},
 {id:'baglioni',artist:'Claudio Baglioni',title:'Personale Di Claudio Baglioni',rpm:33,vinyl:'black',label:'#4f8a4b',print:'#f5ecd0',note:'RCA, 1976. A compilation.',why:''}
];

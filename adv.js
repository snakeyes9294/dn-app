/* Aventure : jeu de plateforme. Les noms et les visages des héros sont chargés à part (jamais dans ce fichier). */
(function(){
'use strict';
const TS=32,ROWS=14;
const RAR=['Commun','Rare','Épique','Légendaire'],RCOL=['#b9b2c9','#4fa3ff','#b35cff','#ffc93a'];
let N={title:'Aventure',salon:'Le Salon',h1:'Héros',h2:'Héroïne',h3:'Bourdon',h4:'Spitz',h5:'Spitz ciré',h6:'Ombre',h7:'Œuf',h8:'Lunettes',w7:'La Côte'};
const IMG={};let PHOTOS=[];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function mkRng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
const hash=(...a)=>{let h=2166136261;for(const v of a){h^=v;h=Math.imul(h,16777619)}return h>>>0};

/* ---------- les mondes ---------- */
const WORLDS=[
 {n:'La Maison',d:'Une nuit d\'orage. Les troupes du Grand Aspirateur ont envahi la maison.',sky:['#140c1c','#2e1826'],pal:{top:'#8a5634',fill:'#3d2519',edge:'#c08048',blk:'#9a5a30',q:'#e8a23a',tun:'#5d6272',tun2:'#3b3f4c'},bg:'house',en:['r','r','d','w','Y','D'],elite:0,mus:{ch:[[57,60,64,67],[53,57,60,64],[50,53,57,60],[52,55,59,62]],t:68}},
 {n:'Le Parc',d:'Le parc au crépuscule. Les ronces cachent des molosses.',sky:['#2a1e3e','#c0605a'],pal:{top:'#4f8a3a',fill:'#3a2a1e',edge:'#8ad060',blk:'#7a5a3a',q:'#e8b03a',tun:'#3f7a4a',tun2:'#2a5232'},bg:'park',en:['r','D','d','w','Y','G'],elite:.1,mus:{ch:[[55,59,62,66],[52,55,59,62],[57,60,64,67],[50,54,57,60]],t:72}},
 {n:'La Ville',d:'La ville la nuit, ses néons et ses égouts.',sky:['#0a0c1a','#24284a'],pal:{top:'#4a4e5a',fill:'#24262e',edge:'#7a8090',blk:'#6a3a34',q:'#e8c23a',tun:'#5a6a5a',tun2:'#3a463a'},bg:'city',en:['r','D','d','G','Y','w'],elite:.2,mus:{ch:[[50,53,57,60],[55,58,62,65],[48,52,55,58],[53,57,60,64]],t:76}},
 {n:'La Cuisine géante',d:'Tout est immense. Attention aux plaques brûlantes.',sky:['#2a1a14','#5a3020'],pal:{top:'#d8d2c4',fill:'#6a5a4a',edge:'#ffffff',blk:'#b86a3a',q:'#e8a23a',tun:'#a8aab4',tun2:'#6a6c76'},bg:'kitchen',en:['r','G','Y','w','d','D'],elite:.25,mus:{ch:[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65]],t:74}},
 {n:'Le Grenier hanté',d:'Sous les toits, des spectres éteignent les lumières.',sky:['#0c0a14','#1c1424'],pal:{top:'#6a4a30',fill:'#2a1c14',edge:'#9a7048',blk:'#5a4030',q:'#c8a050',tun:'#4a4a52',tun2:'#2e2e34'},bg:'attic',en:['r','S','w','G','d','Y'],elite:.3,mus:{ch:[[45,48,52,55],[41,45,48,52],[43,46,50,53],[40,43,47,50]],t:64}},
 {n:'La Forêt de givre',d:'La neige tombe. Le sol glisse.',sky:['#1a2a44','#6a8ab0'],pal:{top:'#eef6ff',fill:'#3a4a5e',edge:'#ffffff',blk:'#6a7a8a',q:'#8ad0ff',tun:'#6a8aa0',tun2:'#4a6478'},bg:'snow',en:['D','r','G','d','S','w'],elite:.35,ice:true,mus:{ch:[[62,66,69,73],[59,62,66,69],[55,59,62,66],[57,61,64,67]],t:70}},
 {n:'La Côte',d:'Falaises blanches, mer couchante et pirates de goudron.',sky:['#3a2a5a','#ff9a6a'],pal:{top:'#f0e6d0',fill:'#b89a70',edge:'#ffffff',blk:'#4a8ac0',q:'#f0c040',tun:'#3a7ab0',tun2:'#285a86'},bg:'coast',en:['r','D','G','Y','d','S'],elite:.45,mus:{ch:[[57,61,64,68],[54,57,61,64],[50,54,57,61],[52,56,59,62]],t:78}},
 {n:'Le Repaire',d:'Le cœur de la machine du Grand Aspirateur.',sky:['#0a0510','#2a0a1a'],pal:{top:'#3a2e44',fill:'#16101c',edge:'#ff3a5a',blk:'#4a2a3a',q:'#ff5a7a',tun:'#4a2a4a',tun2:'#2a162a'},bg:'lair',en:['r','D','G','S','Y','d','w'],elite:.6,mus:{ch:[[45,48,52,56],[44,47,50,53],[41,45,48,52],[40,44,47,50]],t:84}}
];
/* ---------- héros ---------- */
const HEROES=[
 {id:'h1',pow:'sprint',col:'#34507a',leg:'#1e2b44',pd:'Sprint : maintiens Pouvoir pour courir beaucoup plus vite.',un:0},
 {id:'h2',pow:'roll',col:'#b8484a',leg:'#2a2030',pd:'Roulade : fonce en roulant, intouchable, et renverse les ennemis.',un:0},
 {id:'h7',pow:'double',col:'#e8dcc0',leg:'#8a7a5a',pd:'Double saut : saute une deuxième fois en l\'air.',un:1},
 {id:'h3',pow:'glide',col:'#e0b028',leg:'#3a2a10',pd:'Plane : maintiens Saut en l\'air pour descendre doucement.',un:2},
 {id:'h6',pow:'shadow',col:'#1f3a8a',leg:'#10183a',pd:'Mode ombre : invisible et intouchable pendant 3 s.',un:3},
 {id:'h8',pow:'glasses',col:'#b83030',leg:'#1a1a22',pd:'Lunettes noires : voit les blocs cachés et les faux murs.',un:4}
];
/* ---------- armes ---------- */
const WEAP={
 oreiller:{n:'Oreiller',r:0,type:'melee',dmg:1,cd:.32,range:46,w:1,price:0,d:'Un bon coup de polochon devant toi.'},
 eau:{n:'Pistolet à eau',r:0,type:'shot',dmg:1,cd:.24,spd:540,life:.45,w:1,price:80,d:'Petits jets rapides.'},
 lampe:{n:'Lampe torche',r:1,type:'beam',dmg:1,cd:.5,range:150,w:2,price:220,d:'Éblouit les ennemis et chasse les spectres.'},
 chaussette:{n:'Chaussette lance-pierre',r:1,type:'arc',dmg:1,cd:.42,w:2,price:260,d:'Tir en cloche, passe par-dessus les obstacles.'},
 bulles:{n:'Pistolet à bulles',r:1,type:'bubble',dmg:0,cd:.6,spd:230,life:1.5,w:3,price:320,d:'Enferme l\'ennemi dans une bulle. Touche-la pour l\'éclater.'},
 tartine:{n:'Tartine-boomerang',r:2,type:'boom',dmg:1,cd:.7,w:4,price:480,d:'Part, touche tout, et revient.'},
 seche:{n:'Sèche-cheveux',r:2,type:'gust',dmg:0,cd:.45,range:120,w:5,price:520,d:'Rafale qui repousse et assomme.'},
 rouleau:{n:'Rouleau à pâtisserie',r:2,type:'melee',dmg:2,cd:.55,range:54,w:6,price:600,d:'Lourd et puissant. Casse les briques.'},
 tong:{n:'Tong légendaire',r:3,type:'shot',dmg:2,cd:.2,spd:660,life:.6,pierce:1,w:99,price:0,d:'Transperce tout. Récompense du Monde 6.'}
};
const WORDER=['oreiller','eau','lampe','chaussette','bulles','tartine','seche','rouleau','tong'];
/* ---------- tenues ---------- */
const COS=[
 ['hat-bonnet','hat','Bonnet rouge',0],['hat-band','hat','Bandeau',0],['hat-paille','hat','Chapeau de paille',1],['hat-tricorne','hat','Tricorne',1],['hat-forme','hat','Haut-de-forme',2],['hat-halo','hat','Auréole',2],['hat-couronne','hat','Couronne',3],['hat-flamme','hat','Couronne de flammes',3],
 ['cape-echarpe','cape','Écharpe',0],['cape-verte','cape','Cape de forêt',0],['cape-bleue','cape','Cape bleue',1],['cape-etoiles','cape','Cape étoilée',2],['cape-nuit','cape','Cape de la nuit',2],['cape-royale','cape','Cape royale',3],
 ['out-sweat','out','Sweat rouge',0],['out-hoodie','out','Hoodie vert',0],['out-pyjama','out','Pyjama étoilé',1],['out-aventurier','out','Tenue d\'aventurier',1],['out-armure','out','Armure',2],['out-officier','out','Manteau d\'officier',2],['out-or','out','Tenue en or',3],
 ['tr-poussiere','trail','Traînée de poussière',0],['tr-bulles','trail','Traînée de bulles',1],['tr-etincelles','trail','Étincelles',1],['tr-arc','trail','Arc-en-ciel',2],['tr-bleu','trail','Flammes bleues',2],['tr-comete','trail','Comète dorée',3]
].map(([id,s,n,r])=>({id,s,n,r}));
const COSI=Object.fromEntries(COS.map(c=>[c.id,c]));
const OUTC={'out-sweat':['#b83a3a','#2a2030'],'out-hoodie':['#3a8a4a','#20302a'],'out-pyjama':['#3a4a9a','#3a4a9a'],'out-aventurier':['#8a6a3a','#4a3a24'],'out-armure':['#8a90a0','#4a4e5a'],'out-officier':['#2a1e26','#14121a'],'out-or':['#e8b830','#b88a18']};
const CAPEC={'cape-echarpe':'#d84a4a','cape-verte':'#3a7a3a','cape-bleue':'#3a6ae0','cape-etoiles':'#2a2a7a','cape-nuit':'#4a1a8a','cape-royale':'#c0141c'};
/* ---------- montures ---------- */
const MOUNTS={
 v:{head:'h4',fur:'#f4f0ea',world:2,tiers:['Simple','Ressort','Arc-en-ciel','Disco'],pw:['Sauts plus hauts','Double rebond sur les ennemis','Onde de choc à chaque rebond','Attire les pièces et vole en planant'],cost:[0,15,35,70]},
 g:{head:'h5',fur:'#6e5a4c',world:3,tiers:['Simple','Pluie','Hélice','Tempête'],pw:['Ne glisse jamais, +1 coup encaissé','Plus rapide','Plane en l\'air','Éclairs automatiques sur les ennemis'],cost:[0,15,35,70]}
};
/* ---------- boss ---------- */
const BOSSES=[
 {n:'Baron Suie',st:'tophat',c:'#2a1e26',c2:'#9a4aff',hp:9,atk:['suck','spawn','charge']},
 {n:'La Faucheuse',st:'hood',c:'#2a3a22',c2:'#8aff4a',hp:10,atk:['charge','volley','spawn']},
 {n:'Le Collecteur',st:'helmet',c:'#3a3c2a',c2:'#ffb02a',hp:11,atk:['charge','slam','spawn']},
 {n:'Chef Brûlé',st:'chef',c:'#e8e2d6',c2:'#ff5a1a',hp:12,atk:['volley','slam','charge']},
 {n:'La Poupée',st:'doll',c:'#3a1a2a',c2:'#ff7ad8',hp:12,atk:['volley','spawn','slam','suck']},
 {n:'Le Golem de Givre',st:'ice',c:'#5a7a9a',c2:'#bfefff',hp:14,atk:['slam','charge','volley']},
 {n:'Capitaine Goudron',st:'pirate',c:'#1a1a22',c2:'#2ad0c0',hp:15,atk:['charge','volley','spawn','slam']},
 {n:'Le Grand Aspirateur',st:'master',c:'#0c0a0e',c2:'#ff1a1a',hp:20,atk:['suck','volley','slam','charge','spawn']}
];
const BOSS_REWARD=[
 {hero:'h7',abil:'wall',t:'Saut mural débloqué : glisse contre un mur et saute pour rebondir.'},
 {hero:'h3',abil:'pound',t:'Écrasement débloqué : en l\'air, appuie sur ▼ pour t\'écraser et casser les sols fissurés.'},
 {hero:'h6',t:''},{hero:'h8',t:''},{heart:1,t:'+1 cœur maximum.'},{weapon:'tong',t:'La Tong légendaire rejoint ton arsenal.'},{cos:'hat-flamme',t:''},{end:1,t:''}
];
/* ---------- sauvegarde ---------- */
const SKEY='dn-adv-save1';
function defSave(){return{v:1,coins:0,os:0,maxHp:3,done:{},keys:{},heroes:['h1','h2'],hero:'h1',cos:[],eq:{},weap:{oreiller:1},wq:'oreiller',mounts:{},mount:null,abil:{},boss:0,caught:{},seen:{}}}
let S=defSave();
function load(){try{const v=JSON.parse(localStorage.getItem(SKEY)||'null');if(v&&v.v===1)S=Object.assign(defSave(),v)}catch(e){}}
function save(){try{localStorage.setItem(SKEY,JSON.stringify(S))}catch(e){}}
const lid=(w,l)=>w+'-'+l;
const done=(w,l)=>!!S.done[lid(w,l)];
function wStickers(w){let n=0;for(let l=1;l<=6;l++){const d=S.done[lid(w,l)];if(d)n+=d.st.filter(Boolean).length}return n}
function totStickers(){let n=0;for(const k in S.done)n+=(S.done[k].st||[]).filter(Boolean).length;return n}
function unlocked(w,l){
 if(l===1)return w===1||done(w-1,'B');
 if(l==='B')return done(w,6);
 if(l==='S1')return !!S.keys[w];
 if(l==='S2')return w%2===0&&wStickers(w)>=18;
 return done(w,l-1);
}
function levelsOf(w){const a=[1,2,3,4,5,6,'B','S1'];if(w%2===0)a.push('S2');return a}

/* ---------- morceaux de niveaux (le bas = le sol) ----------
 # sol  B brique  ? bloc à pièce  P bloc bonus  h bloc caché  = plateforme fine  ^ pics  g grille piège  x sol fissuré
 f faux mur  T tunnel  J ressort  o pièce  * emplacement d'autocollant  k coffre  C point de passage  E sortie
 e ennemi au sol  a ennemi volant  w araignée  Y tourelle  M plateforme mobile  V plateforme verticale */
const CH=[
 {id:'start',d:0,r:["          ","          ","          ","##########","##########"]},
 {id:'blocks',d:1,r:["              ","    ?B?B?     ","              ","              ","   o o   e    ","##############","##############"]},
 {id:'blocks2',d:1,r:["       P        ","                ","    B?BBB?B     ","                ","                "," e      o o   e ","################","################"]},
 {id:'pit',d:1,r:["   o o o    ","            ","            ","####   #####","####   #####"]},
 {id:'stairs',d:1,r:["           #","          ##","   o     ###","        ####","  e    #####","############","############"]},
 {id:'tunnel',d:1,tun:1,r:["    o o     ","            ","     TT     ","  e  tt   e ","############","############"]},
 {id:'tunnel2',d:2,tun:1,r:["          ===   ","   o o          ","       TT       ","  e    tt    e  ","###    ######   ","###    #######  "].map(s=>s.padEnd(16))},
 {id:'secret',d:1,sec:1,r:["  #########   ","  #o * o  f   ","  #o k o  f   ","  #########=  ","              ","   e      o   ","##############","##############"]},
 {id:'hidden',d:1,sec:1,r:["      *      ","             ","      h      ","             ","    h        ","             "," e       o o ","#############","#############"]},
 {id:'plats',d:2,r:["         ===    ","    *           ","   ===     o o  ","        ===     ","  ===           ","                ","######    ######","######    ######"]},
 {id:'grate',d:2,r:["            ","    o  o    ","            ","  e     e   ","###gg##gg###","###gg##gg###"]},
 {id:'spikes',d:2,r:["     ===     ","    o o o    ","             ","  ^^^   ^^^  ","#############","#############"]},
 {id:'moving',d:2,r:["    o o o    ","             ","             ","    M        ","             ","##         ##","##         ##"]},
 {id:'spring',d:2,r:["       o       ","       o       ","       o       ","               ","    BBB?BBB    ","               ","   J       e   ","###############","###############"]},
 {id:'turret',d:2,r:["           ","           ","   ===     ","        Y  ","  #     #  ","###########","###########"]},
 {id:'drones',d:2,r:["                ","   a       a    ","                ","                ","     o o o      ","  e         e   ","################","################"]},
 {id:'spiders',d:3,r:["################","   w      w     ","                ","                ","   o  o  o  o   ","                ","################","################"]},
 {id:'corridor',d:3,r:["##################","##################","        ?         ","                  ","  e     o o    e  ","##################","##################"]},
 {id:'dog',d:3,r:["                  ","   ===        ===  ","                  ","        BB        ","  e            e  ","##################","##################"]},
 {id:'climb',d:3,r:["           ===    ","   o            * ","  ===   ===      ##","                  ","      ===         ","                  ","##            ####","##            ####"]},
 {id:'vert',d:3,r:["         ####","      o  ####","         ####","             ","   V         ","             ","             ","##        ###","##        ###"]},
 {id:'bricks',d:3,r:["                  ","  BBBBB?BBBBB      ","   o o o o        ","                  ","  BBBBBBBB  P     ","                  ","   e     e     e  ","##################","##################"]},
 {id:'bigpit',d:4,r:["    o   o   o     ","                  ","                  ","       ==         ","                  ","###            ###","###            ###"]},
 {id:'gaunt',d:4,r:["        a          ","                   ","   ===       ===   ","                   ","  Y    ^^^^    e   ","####          #####","####          #####"]},
 {id:'mpits',d:5,r:["   o     o     o    ","                    ","                    ","   M         M      ","                    ","##                ##","##                ##"]},
 {id:'tower',d:5,r:["        ===          ","                     ","    ===      ===     ","             a       ","  ===   ^^       ===  ","       ####          ","  e   ######     e   ","#####################","#####################"]},
 {id:'pound',d:3,need:'pound',sec:1,r:["   ##xx##    ","   #    #    ","   # *  #    ","  ##   ##    ","#############","#############"]},
 {id:'shaft',d:3,need:'wall',sec:1,r:["  #   #   ","  # * #   ","  #   #   ","  #   #   ","  #   #   ","  #   #   ","  #   #   ","          ","          ","##########","##########"]},
 {id:'check',d:0,r:["          ","          ","    C     ","##########","##########"]},
 {id:'end',d:0,r:["              #","             ##","            ###","     E     ####","          #####","###############","###############"]}
].map(c=>{const w=Math.max(...c.r.map(s=>s.length));const rows=c.r.map(s=>s.padEnd(w));while(rows.length<ROWS)rows.unshift(' '.repeat(w));return Object.assign(c,{rows,w})});
const CHI=Object.fromEntries(CH.map(c=>[c.id,c]));

const GROUNDE=['r','D','G'],AIRE=['d','S'];
function pickEnemy(rng,w,air){const pool=WORLDS[w-1].en.filter(e=>(air?AIRE:GROUNDE).includes(e));if(!pool.length)return air?'d':'r';return pool[rng()*pool.length|0]}

function makeRoom(rng,w,cont){
 const W=22,g=[];for(let y=0;y<ROWS;y++)g.push(Array(W).fill(' '));
 for(let x=0;x<W;x++){g[0][x]=g[1][x]='#';g[12][x]=g[13][x]='#'}for(let y=0;y<ROWS;y++){g[y][0]='#';g[y][W-1]='#'}
 const ents=[];const style=rng()*3|0;
 if(style===0){for(let x=3;x<W-3;x++)for(const y of[9,10])if((x+y)%2===0)ents.push({t:'o',x,y});}
 else if(style===1){for(const[x,y]of[[5,9],[9,7],[13,5],[17,7]]){g[y+1][x]=g[y+1][x+1]='=';ents.push({t:'o',x,y},{t:'o',x:x+1,y})}}
 else{for(let x=4;x<W-4;x+=2){g[11][x]='#';ents.push({t:'o',x,y:10},{t:'o',x:x+1,y:9})}}
 ents.push({t:'*',x:W>>1,y:4+(rng()*2|0)});if(style!==1)for(const x of[(W>>1)-1,W>>1,(W>>1)+1])g[7][x]='=';
 if(cont.chest)ents.push({t:'k',x:W-5,y:11});
 if(cont.key)ents.push({t:'K',x:3,y:11});
 g[10][W-4]='T';g[10][W-3]='T';g[11][W-4]=g[11][W-3]='t';
 return{g,W,ents,exitX:W-4,exitY:10,dark:true};
}

function genLevel(w,l){
 const sec=typeof l==='string',num=sec?(l==='S1'?7:9):l;
 const rng=mkRng(hash(w*131+num,7919));
 const dl=Math.min(6,1+(w-1)*.62+(num-1)*.28+(sec?1.2:0));
 const n=6+Math.floor(w*.55+num*.45)+(sec?3:0);
 const abil=k=>!!S.abil[k];
 const pool=CH.filter(c=>c.d>0&&c.d<=dl+.01&&!c.tun&&!c.sec);
 const secs=CH.filter(c=>c.sec&&c.d<=dl+.6&&(!c.need||abil(c.need)));
 const tuns=CH.filter(c=>c.tun&&c.d<=dl+.5);
 const seq=[];
 for(let i=0;i<n;i++){const hard=pool.filter(c=>c.d>=dl-1.6);const p=(hard.length&&rng()<.65)?hard:pool;seq.push(p[rng()*p.length|0])}
 seq.splice(1+(rng()*2|0),0,tuns[rng()*tuns.length|0]);
 seq.splice(3+(rng()*(n-4)|0),0,secs[rng()*secs.length|0]);
 if(secs.length>1&&rng()<.5)seq.splice(seq.length-1,0,secs[rng()*secs.length|0]);
 seq.splice(seq.length>>1,0,CHI.check);
 const parts=[CHI.start,...seq,CHI.end];
 const g=[];for(let y=0;y<ROWS;y++)g.push([]);
 const ents=[],slots=[],tunnels=[];let ox=0;
 const p=.5+.05*w;
 for(const c of parts){
  for(let y=0;y<ROWS;y++)for(let x=0;x<c.w;x++){
   let ch=c.rows[y][x];const X=ox+x;
   if(ch==='e'){ch=' ';if(rng()<p||c.d>=3)ents.push({t:pickEnemy(rng,w,false),x:X,y})}
   else if(ch==='a'){ch=' ';ents.push({t:pickEnemy(rng,w,true),x:X,y})}
   else if('owYMVKkC'.includes(ch)){ents.push({t:ch,x:X,y});ch=' '}
   else if(ch==='*'){slots.push({x:X,y});ch=' '}
   else if(ch==='E'){ents.push({t:'E',x:X,y});ch=' '}
   if(ch==='T'&&c.rows[y][x-1]!=='T')tunnels.push({x:X,y});
   g[y][X]=ch;
  }
  ox+=c.w;
 }
 // ennemis en plus selon le monde
 const extra=Math.floor(dl*1.6);
 for(let i=0;i<extra;i++){const x=14+(rng()*(ox-30)|0);for(let y=3;y<ROWS-1;y++){if(g[y+1][x]==='#'&&g[y][x]===' '&&g[y-1][x]===' '){ents.push({t:pickEnemy(rng,w,rng()<.25),x,y:rng()<.25?y-3:y});break}}}
 // glace en forêt
 if(WORLDS[w-1].ice)for(let x=0;x<ox;x++)for(let y=1;y<ROWS;y++)if(g[y][x]==='#'&&g[y-1][x]===' '&&rng()<.7)g[y][x]='I';
 // autocollants : un dans la salle du tunnel, deux dans le niveau
 const rooms=tunnels.map((t,i)=>makeRoom(mkRng(hash(w,num,i)),w,{chest:i===0,key:i===0&&w>=1&&num===3&&!sec}));
 const pickS=[];const sl=slots.slice();while(pickS.length<2&&sl.length)pickS.push(sl.splice(rng()*sl.length|0,1)[0]);
 for(const s of sl)ents.push({t:'o',x:s.x,y:s.y});
 let si=0;if(rooms[0]){rooms[0].ents.forEach(e=>{if(e.t==='*')e.si=si++})}
 for(const s of pickS)ents.push({t:'*',x:s.x,y:s.y,si:si++});
 while(si<3){ // complète avec un autocollant en hauteur
  const x=20+(rng()*(ox-40)|0);ents.push({t:'*',x,y:3,si:si++});
 }
 rooms.forEach((r,i)=>{if(i>0)r.ents=r.ents.filter(e=>e.t!=='*')});
 if(sec&&(w===2||w===3)&&l==='S1')ents.push({t:'wild',x:24,y:10,m:w===2?'v':'g'});
 if(sec)ents.push({t:'k',x:ox-9,y:10,gold:l==='S2'?2:1});
 return{w,l,g,W:ox,ents,rooms,tunnels,dl,name:WORLDS[w-1].n};
}

function genBoss(w){
 const W=34,g=[];for(let y=0;y<ROWS;y++)g.push(Array(W).fill(' '));
 for(let x=0;x<W;x++){g[12][x]=g[13][x]='#'}for(let y=0;y<ROWS;y++){g[y][0]=g[y][1]='#';g[y][W-1]=g[y][W-2]='#'}
 for(const[x,y,n]of[[5,8,4],[W-9,8,4],[15,5,4]])for(let i=0;i<n;i++)g[y][x+i]='=';
 return{w,l:'B',g,W,ents:[{t:'boss',x:W-8,y:9}],rooms:[],tunnels:[],dl:w,name:BOSSES[w-1].n,boss:true};
}
/* ---------- moteur ---------- */
const IN={l:0,r:0,d:0,u:0,j:0,a:0,p:0},PREV={};
let G=null;
const SOLID=new Set(['#','B','?','P','u','x','t','T','I','J']);
function tile(x,y){if(x<0||x>=G.mapW)return '#';if(y<0||y>=ROWS)return ' ';return G.map[y][x]}
function setT(x,y,c){if(x>=0&&x<G.mapW&&y>=0&&y<ROWS)G.map[y][x]=c}
function grateSt(x){const ph=(G.t+x*.11)%3.4;return ph>2.6?2:ph>2.0?1:0}
function solid(x,y){const c=tile(x,y);if(c==='g')return grateSt(x)!==2;return SOLID.has(c)}
const heroDef=id=>HEROES.find(h=>h.id===id)||HEROES[0];

function mkEnemy(s){
 const e={t:s.t,x:s.x*TS,y:s.y*TS,vx:0,vy:0,face:-1,hp:1,st:'walk',tm:0,w:26,h:26,ox:s.x*TS,oy:s.y*TS,spd:60,elite:false,stun:0,bub:0,hit:0};
 const W=WORLDS[G.lv.w-1];
 if(s.t==='r'){e.w=24;e.h=28}
 if(s.t==='D'){e.w=40;e.h=26;e.hp=2;e.spd=70}
 if(s.t==='G'){e.w=26;e.h=44;e.hp=2;e.spd=40}
 if(s.t==='d'){e.w=34;e.h=16;e.fly=1;e.vx=50}
 if(s.t==='S'){e.w=30;e.h=36;e.fly=1;e.ghost=1;e.hp=99}
 if(s.t==='w'){e.w=26;e.h=22;e.fly=1;e.st='wait';e.y=e.oy=(s.y)*TS}
 if(s.t==='Y'){e.w=28;e.h=30;e.hp=2;e.st='idle';e.tm=1+Math.random()}
 if(!e.fly||s.t==='d'){e.y=s.y*TS+TS-e.h}
 if(e.t!=='S'&&Math.random()<W.elite){e.elite=true;e.hp+=1;e.spd*=1.3}
 e.x+=(TS-e.w)/2;e.ox=e.x;e.oy=e.y;return e;
}
function mkEnt(s){
 if('rDGdSwY'.includes(s.t))return mkEnemy(s);
 const e={t:s.t,x:s.x*TS,y:s.y*TS,w:TS,h:TS,si:s.si,gold:s.gold,m:s.m};
 if(s.t==='o'){e.x+=8;e.y+=6;e.w=16;e.h=20}
 if(s.t==='*'){e.x+=2;e.y+=2;e.w=28;e.h=28}
 if(s.t==='M'){e.w=96;e.h=12;e.y+=10;e.ox=e.x;e.rng=3*TS;e.vx=60}
 if(s.t==='V'){e.w=96;e.h=12;e.y+=10;e.oy=e.y;e.rng=4*TS;e.vy=-50}
 if(s.t==='E'){e.w=40;e.h=64;e.y-=32;e.x-=4}
 if(s.t==='C'){e.h=64;e.y-=32}
 if(s.t==='k'){e.y+=6;e.h=26}
 if(s.t==='wild'){e.w=40;e.h=30;e.vx=0;e.vy=0;e.hits=0;e.face=1;e.tm=0;e.y=s.y*TS+TS-e.h}
 if(s.t==='boss'){const B=BOSSES[G.lv.w-1];Object.assign(e,{w:70,h:120,hp:B.hp,max:B.hp,st:'intro',tm:2.2,face:-1,vx:0,vy:0,B,inv:0,ai:0});e.y=12*TS-e.h}
 return e;
}

function startLevel(w,l){
 const lv=l==='B'?genBoss(w):genLevel(w,l);
 G={lv,map:lv.g,mapW:lv.W,room:-1,t:0,vw:600,ents:[],shots:[],parts:[],texts:[],camX:0,shake:0,flash:0,coins:0,os:0,st:[0,0,0],loot:[],key:false,cp:null,deaths:0,time:0,boss:null,msg:{t:lv.name,s:(l==='B'?'Boss':l==='S1'||l==='S2'?'Niveau secret':'Niveau '+w+'-'+l),tm:2.6},over:0,paused:false,dark:w===5};
 G.ents=lv.ents.map(mkEnt);G.main={map:lv.g,W:lv.W,ents:G.ents};
 G.rooms=lv.rooms.map(r=>({map:r.g,W:r.W,ents:null,spec:r.ents,exitX:r.exitX,exitY:r.exitY}));
 G.boss=G.ents.find(e=>e.t==='boss')||null;
 const prev=S.done[lid(w,l)];G.prevSt=prev?prev.st.slice():[0,0,0];
 const H=heroDef(S.hero);
 G.P={x:3*TS,y:11*TS-42+TS-1,w:20,h:42,vx:0,vy:0,face:1,ground:false,hp:S.maxHp,inv:0,coy:0,buf:0,dj:0,roll:0,rcd:0,sh:0,scd:0,pound:0,wall:0,wlock:0,cool:0,atk:0,anim:0,hero:H,
  mount:S.mount&&S.mounts[S.mount]?{id:S.mount,tier:S.mounts[S.mount].tier,on:true,zap:0}:null,fx:{cafe:0,couette:0,shield:0},safe:{x:3*TS,y:11*TS-42+TS-1},ext:0};
 G.P.y=12*TS-G.P.h;G.cp={x:G.P.x,y:G.P.y};
 musicFor(l==='B'?'boss':'w'+w);
}

function enterRoom(i){
 const R=G.rooms[i];if(!R.ents)R.ents=R.spec.map(mkEnt);
 G.ret={x:G.lv.tunnels[i].x*TS+16-G.P.w/2,y:G.lv.tunnels[i].y*TS-G.P.h};
 G.room=i;G.map=R.map;G.mapW=R.W;G.ents=R.ents;G.P.x=4*TS;G.P.y=12*TS-G.P.h;G.P.vx=G.P.vy=0;G.camX=0;G.flash=.5;sfxA('pipe');
}
function leaveRoom(){
 G.room=-1;G.map=G.main.map;G.mapW=G.main.W;G.ents=G.main.ents;G.P.x=G.ret.x;G.P.y=G.ret.y-4;G.P.vx=0;G.P.vy=-300;G.flash=.5;sfxA('pipe');
}

/* --- particules, textes --- */
function puff(x,y,col,n=8,sp=120,g=300,r=3){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=sp*(.3+Math.random()*.7);G.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-sp*.3,life:.5+Math.random()*.4,max:.9,col,r:r*(.6+Math.random()*.8),g})}}
function ftext(x,y,t,col='#ffd23f'){G.texts.push({x,y,t,col,life:1})}

/* --- dégâts --- */
function hurt(P,from){
 if(P.inv>0||P.roll>0||P.sh>0||P.fx.couette>0||G.over)return;
 if(P.fx.shield>0){P.fx.shield=0;P.inv=1;sfxA('shield');puff(P.x+10,P.y+20,'#9ad8ff',14);return}
 if(P.mount&&P.mount.on){P.mount.on=false;P.inv=1.4;P.vy=-380;sfxA('hurt');puff(P.x+10,P.y+30,'#fff',16);ftext(P.x,P.y-20,'Monture perdue !','#ff8a8a');return}
 P.hp--;P.inv=1.3;P.vy=-360;P.vx=(from&&from.x>P.x?-1:1)*220;G.shake=.25;sfxA('hurt');puff(P.x+10,P.y+20,'#ff5a5a',10);
 if(P.hp<=0)ko();
}
function ko(){G.over=1.6;G.deaths++;sfxA('ko')}
function respawn(){const P=G.P;if(G.room>=0)leaveRoom();P.x=G.cp.x;P.y=G.cp.y;P.vx=P.vy=0;P.hp=S.maxHp;P.inv=2;if(P.mount)P.mount.on=true;G.over=0;G.flash=.6}

function killE(e,how){
 if(e.dead)return;e.dead=true;G.shake=Math.max(G.shake,.08);
 puff(e.x+e.w/2,e.y+e.h/2,e.t==='r'||e.t==='S'?'#2a2030':'#8a8c96',14,160);puff(e.x+e.w/2,e.y+e.h/2,'#ff6a2a',5,100);
 const c=e.elite?3:(e.t==='G'||e.t==='D'?2:1);G.coins+=c;ftext(e.x,e.y,'+'+c);
 if(Math.random()<(e.elite?.4:.15)){G.os++;ftext(e.x,e.y-14,'+1 os','#fff')}
 sfxA('stomp');
}
function dmgE(e,d,dir){
 if(e.dead||e.hit>0)return false;
 if(e.ghost){e.flee=4;puff(e.x+15,e.y+18,'#bfe8ff',10);sfxA('ghost');return true}
 if(e.t==='G'&&dir&&Math.sign(dir)===-e.face&&e.stun<=0){puff(e.x+(e.face>0?e.w:0),e.y+14,'#bfefff',6,140);sfxA('clang');return true}
 e.hp-=d;e.hit=.18;if(e.hp<=0)killE(e);else{sfxA('hit');e.vx=(dir||0)*120}
 return true;
}

/* --- collisions --- */
function moveBody(o,dt,isP){
 const mv=o.vx+(o.push||0);
 o.x+=mv*dt;o.hitWall=0;
 const y0=Math.floor(o.y/TS),y1=Math.floor((o.y+o.h-1)/TS);
 if(mv>0){const tx=Math.floor((o.x+o.w)/TS);for(let y=y0;y<=y1;y++)if(solid(tx,y)){o.x=tx*TS-o.w-.01;o.vx=0;o.hitWall=1;break}}
 else if(mv<0){const tx=Math.floor(o.x/TS);for(let y=y0;y<=y1;y++)if(solid(tx,y)){o.x=(tx+1)*TS+.01;o.vx=0;o.hitWall=-1;break}}
 const pb=o.y+o.h;o.y+=o.vy*dt;o.ground=false;o.gtile=null;
 const x0=Math.floor((o.x+1)/TS),x1=Math.floor((o.x+o.w-1)/TS);
 if(o.vy>=0){const ty=Math.floor((o.y+o.h)/TS);
  for(let x=x0;x<=x1;x++){const c=tile(x,ty);if(solid(x,ty)||(c==='='&&pb<=ty*TS+1)){o.y=ty*TS-o.h;o.vy=0;o.ground=true;o.gtile=c;o.gx=x;o.gy=ty;break}}}
 else{const ty=Math.floor(o.y/TS);let best=null;
  for(let x=x0;x<=x1;x++){const c=tile(x,ty);if(solid(x,ty)||(isP&&c==='h')){const d=Math.abs((x+.5)*TS-(o.x+o.w/2));if(!best||d<best.d)best={x,d}}}
  if(best){o.y=(ty+1)*TS;o.vy=40;if(isP)bump(best.x,ty)}}
 // plateformes mobiles
 if(o.vy>=0)for(const m of G.ents)if((m.t==='M'||m.t==='V')&&o.x+o.w>m.x&&o.x<m.x+m.w&&pb<=m.y+3&&o.y+o.h>=m.y){o.y=m.y-o.h;o.vy=0;o.ground=true;o.plat=m;o.gtile='=';}
}
function bump(x,y){
 const c=tile(x,y);sfxA('bump');
 for(const e of G.ents)if(!e.dead&&e.vx!==undefined&&!e.fly&&e.x+e.w>x*TS&&e.x<x*TS+TS&&Math.abs(e.y+e.h-y*TS)<4)dmgE(e,9);
 if(c==='?'||c==='h'){setT(x,y,'u');G.coins++;sfxA('coin');ftext(x*TS+8,y*TS-10,'+1');puff(x*TS+16,y*TS,'#ffd23f',6,120)}
 else if(c==='P'){setT(x,y,'u');const k=pickPow();G.ents.push({t:'pu',k,x:x*TS+4,y:y*TS-26,w:24,h:24,vx:60,vy:-200});sfxA('pow')}
 else if(c==='B'){setT(x,y,' ');sfxA('break');puff(x*TS+16,y*TS+16,WORLDS[G.lv.w-1].pal.blk,12,200,700,4);if(Math.random()<.2){G.coins++;ftext(x*TS,y*TS,'+1')}}
}
function pickPow(){const r=Math.random();return r<.42?'choco':r<.7?'cafe':r<.88?'doudou':'couette'}
const ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

/* --- joueur --- */
function updP(dt){
 const P=G.P,H=P.hero,ice=(P.gtile==='I')&&!(P.mount&&P.mount.on&&P.mount.id==='g');
 const press=k=>IN[k]&&!PREV[k];
 const mt=P.mount&&P.mount.on?P.mount:null;
 let max=190;if(H.pow==='sprint'&&IN.p)max=310;if(P.fx.cafe>0)max*=1.3;if(mt&&mt.id==='g')max*=1.08+mt.tier*.05;
 const dir=P.wlock>0?0:(IN.r?1:0)-(IN.l?1:0);
 if(P.roll>0){P.roll-=dt;P.vx=P.face*430;}
 else if(P.pound>0){P.vx=0}
 else{
  const acc=P.ground?(ice?380:1500):900,fr=P.ground?(ice?150:1700):300;
  if(dir){P.vx+=dir*acc*dt;if(Math.abs(P.vx)>max)P.vx=Math.sign(P.vx)*Math.max(max,Math.abs(P.vx)-fr*dt);P.face=dir}
  else{const s=Math.sign(P.vx);P.vx-=s*fr*dt;if(Math.sign(P.vx)!==s)P.vx=0}
 }
 P.ext=0;
 // pouvoirs
 P.rcd-=dt;P.scd-=dt;
 if(press('p')){
  if(H.pow==='roll'&&P.rcd<=0){P.roll=.42;P.rcd=1.1;sfxA('roll')}
  if(H.pow==='shadow'&&P.scd<=0){P.sh=3;P.scd=9;sfxA('shadow')}
  if(H.pow==='glasses'){G.reveal=2.5;sfxA('pow')}
 }
 if(P.sh>0)P.sh-=dt;
 // saut
 if(P.ground){P.coy=.1;P.dj=0;P.wall=0}else P.coy-=dt;
 if(press('j'))P.buf=.13;else P.buf-=dt;
 const jv=720*(mt&&mt.id==='v'?1.12+mt.tier*.03:1)*(H.pow==='sprint'&&IN.p&&Math.abs(P.vx)>220?1.05:1);
 // saut mural
 if(!P.ground&&S.abil.wall&&P.vy>0){const sx=dir>0?Math.floor((P.x+P.w+2)/TS):dir<0?Math.floor((P.x-2)/TS):null;
  if(sx!==null&&(solid(sx,Math.floor((P.y+8)/TS))||solid(sx,Math.floor((P.y+P.h-8)/TS)))){P.wall=dir;P.vy=Math.min(P.vy,120);if(Math.random()<.3)puff(P.x+(dir>0?P.w:0),P.y+P.h-6,'#ccc',1,40)}else P.wall=0}
 if(P.buf>0){
  if(P.coy>0){P.vy=-jv;P.coy=0;P.buf=0;P.ground=false;sfxA('jump');puff(P.x+10,P.y+P.h,'#ddd',4,60)}
  else if(P.wall&&S.abil.wall){P.vy=-650;P.vx=-P.wall*300;P.face=-P.wall;P.wlock=.16;P.wall=0;P.buf=0;sfxA('jump')}
  else if((H.pow==='double'||(mt&&mt.id==='v'&&mt.tier>=1))&&!P.dj){P.vy=-640;P.dj=1;P.buf=0;sfxA('jump2');puff(P.x+10,P.y+P.h,'#fff',8,90)}
 }
 P.wlock-=dt;
 if(!IN.j&&P.vy<-280&&!P.spring)P.vy=-280;
 if(P.vy>=0)P.spring=0;
 // écrasement
 if(!P.ground&&S.abil.pound&&press('d')&&P.pound<=0){P.pound=1;P.vy=-150;sfxA('roll')}
 // gravité
 let gmax=900;if(((H.pow==='glide')||(mt&&((mt.id==='v'&&mt.tier>=3)||(mt.id==='g'&&mt.tier>=2))))&&IN.j&&P.vy>0)gmax=110;
 if(P.pound>0){P.vy=Math.min(P.vy+3400*dt,1000)}else P.vy=Math.min(P.vy+2200*dt,gmax);
 if(P.wall&&P.vy>120)P.vy=120;
 // succion du boss / grilles
 P.push=G.suck?G.suck*.17:0;
 const prevPlat=P.plat;P.plat=null;
 moveBody(P,dt,true);
 if(P.plat){const m=P.plat;P.x+=(m.dx||0);P.y+=(m.dy||0)}
 // atterrissage
 if(P.ground){
  if(P.pound>0){P.pound=0;G.shake=.25;sfxA('slam');puff(P.x+10,P.y+P.h,'#ddd',14,180);
   for(let dx=-1;dx<=1;dx++){const tx=Math.floor((P.x+P.w/2)/TS)+dx,ty=P.gy;const c=tile(tx,ty);if(c==='x'||c==='B'){setT(tx,ty,' ');puff(tx*TS+16,ty*TS+10,'#a8804a',10,220,700,4)}}
   for(const e of G.ents)if(!e.dead&&e.hp!==undefined&&Math.abs(e.x-P.x)<70&&Math.abs(e.y+e.h-(P.y+P.h))<40)dmgE(e,2)}
  if(P.gtile==='J'){P.vy=-1080;P.spring=1;P.ground=false;sfxA('spring')}
  if(P.ground&&P.gtile!=='g'&&P.gtile!=='='){P.safe={x:P.x,y:P.y}}
 }
 // tunnels
 if(press('d')&&P.ground&&P.gtile==='T'){
  const tx=P.gx;const left=tile(tx-1,P.gy)==='T'?tx-1:tx;
  if(G.room<0){const i=G.lv.tunnels.findIndex(t=>t.x===left&&t.y===P.gy);if(i>=0){enterRoom(i);return}}
  else{leaveRoom();return}
 }
 // chute
 if(P.y>ROWS*TS+60){hurt(P);if(!G.over){P.x=P.safe.x;P.y=P.safe.y-4;P.vx=P.vy=0;P.inv=1.5}}
 // pics
 const cx0=Math.floor(P.x/TS),cx1=Math.floor((P.x+P.w)/TS),cy=Math.floor((P.y+P.h-6)/TS);
 for(let x=cx0;x<=cx1;x++)if(tile(x,cy)==='^'&&P.y+P.h>cy*TS+14)hurt(P,{x:x*TS});
 // grilles ouvertes : aspiration
 if(P.ground){}else{const gx=Math.floor((P.x+10)/TS);for(let y=Math.floor((P.y+P.h)/TS);y<Math.min(ROWS,Math.floor((P.y+P.h)/TS)+3);y++)if(tile(gx,y)==='g'&&grateSt(gx)===2){P.vy+=900*dt;break}}
 // effets
 for(const k in P.fx)if(P.fx[k]>0&&k!=='shield')P.fx[k]-=dt;
 P.inv-=dt;P.anim+=Math.abs(P.vx)*dt*.05+dt;
 // traînée
 const tr=(S.eq[H.id]||{}).trail;if(tr&&Math.abs(P.vx)>60&&Math.random()<.5)G.parts.push(trailP(tr,P));
 // arme
 P.cool-=dt;P.atk-=dt;
 if(IN.a&&P.cool<=0)attack(P);
 // monture tempête
 if(mt&&mt.id==='g'&&mt.tier>=3){mt.zap-=dt;if(mt.zap<=0){const t=G.ents.find(e=>!e.dead&&e.hp!==undefined&&!e.ghost&&Math.abs(e.x-P.x)<220&&Math.abs(e.y-P.y)<160);if(t){mt.zap=2.5;G.bolts=[{x1:P.x,y1:P.y-40,x2:t.x+t.w/2,y2:t.y+t.h/2,l:.25}];dmgE(t,2);sfxA('zap')}else mt.zap=.3}}
 if(mt&&mt.id==='v'&&mt.tier>=3)for(const e of G.ents)if(e.t==='o'&&!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<120){e.x+=(P.x-e.x)*6*dt;e.y+=(P.y-e.y)*6*dt}
}
function trailP(tr,P){const c={'tr-poussiere':'#b8aa98','tr-bulles':'#9ad8ff','tr-etincelles':'#ffe14a','tr-arc':'hsl('+(G.t*300%360)+',90%,65%)','tr-bleu':'#4ab8ff','tr-comete':'#ffd23f'}[tr];
 return{x:P.x+10-P.face*8,y:P.y+P.h-6-Math.random()*20,vx:-P.face*30,vy:tr==='tr-bulles'?-40:-10,life:.6,max:.6,col:c,r:tr==='tr-comete'?4:2.5,g:tr==='tr-poussiere'?40:-20}}

/* --- armes --- */
function attack(P){
 const k=S.wq,W=WEAP[k],lvl=S.weap[k]||1;if(!W)return;
 const dmg=W.dmg+(lvl>=3?1:0),cd=W.cd*(lvl>=2?.82:1);P.cool=cd;P.atk=.16;
 const cx=P.x+P.w/2,cy=P.y+18,f=P.face;
 if(W.type==='melee'){sfxA('swing');const box={x:f>0?P.x+P.w:P.x-W.range,y:P.y-4,w:W.range,h:P.h+8};
  for(const e of G.ents)if(!e.dead&&e.hp!==undefined&&ov(box,e))dmgE(e,dmg,f);
  if(G.boss&&ov(box,G.boss))hitBoss(dmg);
  if(k==='rouleau')for(let y=Math.floor(box.y/TS);y<=Math.floor((box.y+box.h)/TS);y++){const x=Math.floor((f>0?box.x+box.w:box.x)/TS);if(tile(x,y)==='B')bump(x,y)}
  G.swing={x:cx,y:cy,f,l:.16,k}}
 else if(W.type==='shot'){G.shots.push({x:cx+f*14,y:cy,vx:f*W.spd,vy:0,life:W.life,dmg,k,p:1,pierce:W.pierce,r:k==='tong'?7:4});sfxA(k==='eau'?'squirt':'throw')}
 else if(W.type==='arc'){G.shots.push({x:cx,y:cy-6,vx:f*320+P.vx*.4,vy:-430,life:1.6,dmg,k,p:1,g:1300,r:6});sfxA('throw')}
 else if(W.type==='bubble'){G.shots.push({x:cx+f*16,y:cy,vx:f*W.spd,vy:-10,life:W.life,dmg:0,k,p:1,bub:1,r:10});sfxA('bubble')}
 else if(W.type==='boom'){G.shots.push({x:cx,y:cy,vx:f*460,vy:0,life:2.2,dmg,k,p:1,boom:1,r:9,t:0,hitset:new Set()});P.cool=99;sfxA('throw')}
 else if(W.type==='beam'){sfxA('beam');G.beam={f,l:.18};const box={x:f>0?cx:cx-W.range,y:cy-26,w:W.range,h:52};
  for(const e of G.ents)if(!e.dead&&e.hp!==undefined&&ov(box,e)){if(e.ghost){e.flee=4;puff(e.x+15,e.y+18,'#fff',8)}else{e.stun=1.4;dmgE(e,dmg,f)}}
  if(G.boss&&ov(box,G.boss))hitBoss(dmg)}
 else if(W.type==='gust'){sfxA('gust');G.gust={f,l:.3};const box={x:f>0?cx:cx-W.range,y:cy-30,w:W.range,h:60};
  for(const e of G.ents)if(!e.dead&&e.hp!==undefined&&ov(box,e)){if(e.ghost){e.flee=4}else{e.vx=f*420;e.stun=1.4;if(e.t!=='G'||e.face===f)e.hp-=.5;if(e.hp<=0)killE(e)}}
  for(let i=0;i<10;i++)G.parts.push({x:cx,y:cy+Math.random()*30-15,vx:f*(300+Math.random()*200),vy:Math.random()*40-20,life:.35,max:.35,col:'#ffffffaa',r:2,g:0})}
}
function updShots(dt){
 const P=G.P;
 for(const s of G.shots){
  s.life-=dt;if(s.g)s.vy+=s.g*dt;
  if(s.boom){s.t+=dt;if(s.t>.35){const dx=P.x+10-s.x,dy=P.y+18-s.y,d=Math.hypot(dx,dy)||1;s.vx+=dx/d*2400*dt;s.vy+=dy/d*2400*dt;const sp=Math.hypot(s.vx,s.vy);if(sp>520){s.vx*=520/sp;s.vy*=520/sp}if(d<22){s.life=0;P.cool=.15}}}
  s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(!s.boom&&!s.ghostShot&&solid(Math.floor(s.x/TS),Math.floor(s.y/TS))){s.life=0;puff(s.x,s.y,s.p?'#fff':'#444',5,80)}
  if(s.p){
   for(const e of G.ents){if(e.dead||e.hp===undefined||s.life<=0)continue;
    if(Math.abs(e.x+e.w/2-s.x)<e.w/2+s.r&&Math.abs(e.y+e.h/2-s.y)<e.h/2+s.r){
     if(s.boom){if(s.hitset.has(e))continue;s.hitset.add(e)}
     if(s.bub&&!e.ghost&&e.t!=='Y'){e.bub=3.5;e.vy=0;s.life=0;sfxA('bubble');continue}
     if(dmgE(e,s.dmg,Math.sign(s.vx))&&!s.pierce&&!s.boom)s.life=0}}
   const b=G.boss;if(b&&!b.dead&&s.life>0&&Math.abs(b.x+b.w/2-s.x)<b.w/2+s.r&&Math.abs(b.y+b.h/2-s.y)<b.h/2+s.r){if(!(s.boom&&s.hitset.has(b))){if(s.boom)s.hitset.add(b);if(hitBoss(s.dmg||.5)&&!s.pierce&&!s.boom)s.life=0;else if(!s.boom&&!s.pierce)s.life=0}}
  }else if(Math.abs(P.x+10-s.x)<10+s.r&&Math.abs(P.y+21-s.y)<21+s.r){if(P.roll<=0&&P.sh<=0){hurt(P,s);s.life=0}}
  if(s.x<G.camX-200||s.x>G.camX+G.vw+200||s.y>ROWS*TS+50)s.life=0;
 }
 G.shots=G.shots.filter(s=>s.life>0);
 if(!G.shots.some(s=>s.boom)&&P.cool>50)P.cool=.1;
}

/* --- ennemis --- */
function updE(e,dt){
 const P=G.P,seen=P.sh<=0;
 if(e.hit>0)e.hit-=dt;
 if(e.bub>0){e.bub-=dt;e.y-=20*dt;e.x+=Math.sin(G.t*3)*10*dt;if(ov(P,e)){killE(e);P.vy=Math.min(P.vy,-200)}if(e.bub<=0&&!e.fly)e.vy=0;return}
 if(e.stun>0){e.stun-=dt;if(!e.fly){e.vy+=2200*dt;e.vx*=.9;moveBody(e,dt)}}
 else switch(e.t){
 case 'r':{e.tm-=dt;const dx=P.x-e.x;
  if(e.st==='lunge'){if(e.ground&&e.vy>=0&&e.tm<1.6)e.st='walk'}
  else{e.vx=e.face*e.spd;if(seen&&e.ground&&e.tm<=0&&Math.abs(dx)<150&&Math.abs(P.y-e.y)<50){e.face=Math.sign(dx)||1;e.vy=-400;e.vx=e.face*250;e.st='lunge';e.tm=2;sfxA('growl')}}
  e.vy+=2200*dt;moveBody(e,dt);
  if(e.st==='walk'){if(e.hitWall)e.face*=-1;else if(e.ground&&!solid(Math.floor((e.x+(e.face>0?e.w+2:-2))/TS),Math.floor((e.y+e.h+4)/TS))&&tile(Math.floor((e.x+(e.face>0?e.w+2:-2))/TS),Math.floor((e.y+e.h+4)/TS))!=='=')e.face*=-1}
  break}
 case 'D':{const dx=P.x-e.x;
  if(e.st==='walk'){e.vx=e.face*e.spd;if(seen&&Math.abs(P.y+P.h-e.y-e.h)<40&&Math.abs(dx)<240&&Math.sign(dx)===e.face){e.st='growl';e.tm=.45;e.vx=0;sfxA('growl')}}
  else if(e.st==='growl'){e.vx=0;e.tm-=dt;if(e.tm<=0){e.st='charge';e.tm=1.6}}
  else if(e.st==='charge'){e.vx=e.face*(e.elite?440:370);e.tm-=dt;if(Math.random()<.4)puff(e.x+e.w/2,e.y+e.h,'#998',1,40);if(e.tm<=0){e.st='walk'}}
  else if(e.st==='dazed'){e.vx=0;e.tm-=dt;if(e.tm<=0){e.st='walk'}}
  e.vy+=2200*dt;moveBody(e,dt);
  if(e.hitWall){if(e.st==='charge'){e.st='dazed';e.tm=1.8;G.shake=.15;sfxA('clang')}else e.face*=-1}
  else if(e.st==='walk'&&e.ground&&!solid(Math.floor((e.x+(e.face>0?e.w+2:-2))/TS),Math.floor((e.y+e.h+4)/TS)))e.face*=-1;
  else if(e.st==='charge'&&e.ground&&!solid(Math.floor((e.x+(e.face>0?e.w+2:-2))/TS),Math.floor((e.y+e.h+4)/TS))){e.st='dazed';e.tm=1;e.vx=0}
  break}
 case 'G':{const dx=P.x-e.x;if(seen&&Math.abs(dx)<220&&Math.abs(P.y-e.y)<60){e.tm-=dt;if(e.tm<=0){e.face=Math.sign(dx)||1;e.tm=.9}}e.vx=e.face*e.spd;
  e.vy+=2200*dt;moveBody(e,dt);if(e.hitWall||(e.ground&&!solid(Math.floor((e.x+(e.face>0?e.w+2:-2))/TS),Math.floor((e.y+e.h+4)/TS)))){e.face*=-1;e.x+=e.face*2}break}
 case 'd':{e.x+=e.vx*dt;if(Math.abs(e.x-e.ox)>110){e.vx*=-1;e.x+=e.vx*dt*2}e.face=Math.sign(e.vx);e.y=e.oy+Math.sin(G.t*2+e.ox)*10;
  e.tm-=dt;const inBeam=seen&&Math.abs(P.x+10-(e.x+e.w/2))<40+(P.y-e.y)*.35&&P.y>e.y&&P.y-e.y<260;
  if(inBeam&&e.tm<=0){e.tm=3;e.alert=.8;sfxA('alarm');const n=G.ents.filter(x=>x.t==='r'&&x.spawned&&!x.dead).length;if(n<3){const r=mkEnemy({t:'r',x:Math.floor(e.x/TS),y:Math.max(0,Math.floor(e.y/TS)-2)});r.spawned=1;r.y=e.y-40;G.ents.push(r)}}
  if(e.alert>0)e.alert-=dt;break}
 case 'S':{if(e.flee>0){e.flee-=dt;e.x+=Math.sign(e.x-P.x)*80*dt;break}
  if(!seen)break;const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;if(d<420){e.x+=dx/d*(e.elite?70:52)*dt;e.y+=dy/d*(e.elite?70:52)*dt;e.face=Math.sign(dx)}break}
 case 'w':{const dx=Math.abs(P.x+10-(e.x+e.w/2));
  if(e.st==='wait'){if(seen&&dx<44&&P.y>e.y){e.st='drop';sfxA('drop')}}
  else if(e.st==='drop'){e.y+=480*dt;const ty=Math.floor((e.y+e.h)/TS);if(solid(Math.floor((e.x+e.w/2)/TS),ty)||e.y-e.oy>7*TS){e.y=Math.min(e.y,ty*TS-e.h);e.st='hold';e.tm=.7}}
  else if(e.st==='hold'){e.tm-=dt;if(e.tm<=0)e.st='up'}
  else if(e.st==='up'){e.y-=110*dt;if(e.y<=e.oy){e.y=e.oy;e.st='wait'}}
  break}
 case 'Y':{e.tm-=dt;const dx=P.x-e.x;e.face=Math.sign(dx)||1;if(e.tm<=0&&Math.abs(dx)<380&&seen){e.tm=e.elite?1.4:2.1;const t=.95,vx=dx/t,vy=(P.y-e.y)/t-.5*1300*t;G.shots.push({x:e.x+e.w/2,y:e.y,vx,vy,g:1300,life:2.5,r:7,k:'suie'});sfxA('cannon');puff(e.x+e.w/2,e.y,'#555',6,60)}break}
 }
 // contact avec le joueur
 if(e.dead)return;
 if(!ov(P,e))return;
 const pb=P.y+P.h-P.vy*(1/120)*1.5;
 if(P.roll>0||P.fx.couette>0){if(!e.ghost){dmgE(e,9,P.face)}return}
 if(P.vy>0&&pb<=e.y+12&&!e.ghost){
  P.vy=-(IN.j?640:420)*(P.mount&&P.mount.on&&P.mount.id==='v'?1.15:1);P.y=e.y-P.h;P.dj=0;
  if(e.t==='D'&&e.st!=='dazed'){sfxA('clang');puff(P.x+10,P.y+P.h,'#ccc',5);return}
  if(e.t==='Y'||e.t==='G'){e.hp--;e.hit=.2;sfxA('stomp');if(e.hp<=0)killE(e);return}
  killE(e);if(P.mount&&P.mount.on&&P.mount.id==='v'&&P.mount.tier>=2){for(const o of G.ents)if(!o.dead&&o.hp!==undefined&&!o.ghost&&o!==e&&Math.abs(o.x-e.x)<110&&Math.abs(o.y-e.y)<60)dmgE(o,1);puff(e.x,e.y+e.h,'#ff7ad8',16,200)}
  return}
 hurt(P,e);
}

/* --- boss --- */
function hitBoss(d){
 const b=G.boss;if(!b||b.dead||b.inv>0)return false;
 if(b.st!=='stun'){puff(b.x+b.w/2,b.y+40,'#ccc',4,100);sfxA('clang');return false}
 b.hp-=d;b.inv=.35;G.shake=.15;sfxA('bosshit');puff(b.x+b.w/2,b.y+b.h/2,b.B.c2,12,200);
 if(b.hp<=0){b.dead=true;b.st='dead';G.shake=1;G.flash=1;sfxA('bossdie');for(let i=0;i<6;i++)puff(b.x+Math.random()*b.w,b.y+Math.random()*b.h,['#fff',b.B.c2,'#ff8a3a'][i%3],20,300);
  G.ents.push(mkEnt({t:'k',x:Math.floor((b.x+b.w/2)/TS),y:10,gold:3}));G.ents.push(mkEnt({t:'E',x:G.mapW-5,y:11}))}
 return true;
}
function updBoss(b,dt){
 const P=G.P;b.inv-=dt;G.suck=0;
 const ph=b.hp>b.max*2/3?0:b.hp>b.max/3?1:2,sp=1+ph*.22;b.ph=ph;
 if(b.dead){b.y+=60*dt;return}
 b.tm-=dt;
 const L=2*TS+4,R=(G.mapW-2)*TS-b.w-4;
 const next=()=>{const a=b.B.atk;b.st=a[b.ai++%a.length];b.tm=0;b.sub=0;};
 switch(b.st){
  case 'intro':b.face=-1;if(b.tm<=0){b.st='idle';b.tm=1}break;
  case 'idle':b.face=Math.sign(P.x-b.x)||1;if(b.tm<=0)next();break;
  case 'stun':if(b.tm<=0){b.st='idle';b.tm=.7/sp}break;
  case 'charge':if(!b.sub){b.sub=1;b.tm=.7/sp;b.face=Math.sign(P.x-b.x)||1;sfxA('growl')}
   else if(b.sub===1){if(b.tm<=0){b.sub=2}}
   else{b.x+=b.face*(330*sp)*dt;if(Math.random()<.5)puff(b.x+b.w/2,b.y+b.h,'#776',1,60);if(b.x<=L||b.x>=R){b.x=clamp(b.x,L,R);G.shake=.4;sfxA('slam');b.st='stun';b.tm=2.1;puff(b.x+(b.face>0?b.w:0),b.y+b.h/2,'#fff',16,200)}}break;
  case 'suck':if(!b.sub){b.sub=1;b.tm=2.6;b.face=Math.sign(P.x-b.x)||1;sfxA('suck')}
   G.suck=-Math.sign(P.x-b.x)*(600+ph*200);if(Math.random()<.6)G.parts.push({x:b.x+b.w/2+b.face*(200+Math.random()*300),y:b.y+30+Math.random()*80,vx:-b.face*400,vy:0,life:.6,max:.6,col:'#ffffff55',r:2,g:0});
   if(b.tm<=0){b.st='stun';b.tm=1.8;G.suck=0}break;
  case 'spawn':if(!b.sub){b.sub=1;b.tm=1;for(let i=0;i<1+ph;i++){const e=mkEnemy({t:pickEnemy(Math.random,G.lv.w,false),x:6+Math.floor(Math.random()*(G.mapW-12)),y:2});e.y=2*TS;G.ents.push(e)}sfxA('alarm')}
   if(b.tm<=0){b.st='stun';b.tm=1.3}break;
  case 'volley':if(!b.sub){b.sub=1;b.n=3+ph;b.tm=.4}
   if(b.tm<=0&&b.n>0){b.n--;b.tm=.38/sp;const t=.9,dx=P.x-(b.x+b.w/2)+(Math.random()*80-40),vx=dx/t,vy=(P.y-b.y)/t-.5*1300*t;G.shots.push({x:b.x+b.w/2,y:b.y+20,vx,vy,g:1300,life:2.5,r:9,k:'boss',col:b.B.c2});sfxA('cannon')}
   if(b.n<=0&&b.tm<=0){b.st='stun';b.tm=1.4}break;
  case 'slam':if(!b.sub){b.sub=1;b.vy=-950;b.tx=clamp(P.x-b.w/2,L,R);sfxA('jump')}
   if(b.sub===1){b.x+=(b.tx-b.x)*2.4*dt;b.vy+=1800*dt;b.y+=b.vy*dt;if(b.y>=12*TS-b.h){b.y=12*TS-b.h;b.sub=2;G.shake=.5;sfxA('slam');
    for(const d of[-1,1])G.shots.push({x:b.x+b.w/2,y:12*TS-10,vx:d*(320*sp),vy:0,life:2,r:10,k:'wave',ghostShot:1});b.st='stun';b.tm=1.5}}break;
 }
 // contact
 if(ov(P,b)){
  const pb=P.y+P.h-P.vy/80;
  if(P.vy>0&&pb<=b.y+20){P.vy=-560;P.y=b.y-P.h;if(b.st==='stun')hitBoss(1);else sfxA('clang')}
  else if(b.st!=='stun')hurt(P,b);
  else P.vx=Math.sign(P.x-b.x)*260;
 }
}

/* --- objets --- */
function updEnt(e,dt){
 const P=G.P;
 if(e.t==='M'){const nx=e.ox+Math.sin(G.t*.9)*e.rng;e.dx=nx-e.x;e.x=nx;e.dy=0;return}
 if(e.t==='V'){const ny=e.oy+(Math.sin(G.t*.8)-1)*e.rng/2;e.dy=ny-e.y;e.y=ny;e.dx=0;return}
 if(e.t==='pu'){e.vy+=1400*dt;moveBody(e,dt);if(e.hitWall)e.vx=-e.vx||60;if(e.ground&&!e.vx)e.vx=60;
  if(ov(P,e)){e.dead=true;sfxA('powerup');const k=e.k;if(k==='choco'){P.hp=Math.min(S.maxHp,P.hp+1);ftext(P.x,P.y-10,'+1 ❤','#ff7a8a')}if(k==='cafe'){P.fx.cafe=8;ftext(P.x,P.y-10,'Café !')}if(k==='couette'){P.fx.couette=8;ftext(P.x,P.y-10,'Couette magique !')}if(k==='doudou'){P.fx.shield=1;ftext(P.x,P.y-10,'Doudou protecteur','#9ad8ff')}}return}
 if(e.t==='wild'){updWild(e,dt);return}
 if(e.t==='E'&&!G.won&&P.x+P.w>e.x+8&&P.x<e.x+e.w-8&&P.y<e.y+e.h){G.won=1.4;sfxA('win');return}
 if(!ov(P,e))return;
 if(e.t==='o'){e.dead=true;G.coins++;sfxA('coin')}
 else if(e.t==='*'){e.dead=true;G.st[e.si]=1;sfxA('sticker');G.flash=.3;ftext(e.x-20,e.y-10,'Autocollant '+(e.si+1)+'/3 !','#ff9ad8');puff(e.x+14,e.y+14,'#ff9ad8',20,200)}
 else if(e.t==='k'&&!e.open){e.open=true;const it=rollLoot(e.gold||0);G.loot.push(it);sfxA('chest');showLoot(it);puff(e.x+16,e.y,RCOL[it.r],24,220)}
 else if(e.t==='K'){e.dead=true;G.key=true;sfxA('sticker');ftext(e.x-20,e.y-10,'Clé du niveau secret !','#ffd23f')}
 else if(e.t==='C'&&!e.on){e.on=true;G.cp={x:e.x,y:12*TS-P.h-1};if(G.room<0)sfxA('check');ftext(e.x-20,e.y,'Point de passage','#9affc0');P.hp=Math.max(P.hp,Math.min(S.maxHp,P.hp+1))}
 else if(e.t==='E'&&!G.won){G.won=1.4;sfxA('win')}
}
function updWild(e,dt){
 const P=G.P;e.tm-=dt;const dx=e.x-P.x;
 const sp=e.caught?0:(e.hits===0?150:e.hits===1?210:260);
 if(e.caught){e.vx=0}else if(Math.abs(dx)<300||e.tm>0){e.face=dx>0?1:-1;e.vx=e.face*sp}else e.vx*=.9;
 e.vy+=2200*dt;moveBody(e,dt);
 if(e.hitWall&&e.ground){if(Math.random()<.5)e.vy=-640;else{e.face*=-1;e.x+=e.face*4;e.tm=.8}}
 if(e.ground&&!solid(Math.floor((e.x+(e.face>0?e.w+4:-4))/TS),Math.floor((e.y+e.h+4)/TS))&&Math.random()<.7)e.vy=-600;
 if(e.ground&&Math.random()<.01)e.vy=-500;
 if(e.x<2*TS){e.x=2*TS;e.face=1}
 if(e.caught)return;
 if(ov(P,e)&&P.vy>0&&P.y+P.h-8<=e.y+10){e.hits++;P.vy=-600;sfxA('stomp');puff(e.x+20,e.y,'#fff',12);e.tm=1.2;
  if(e.hits>=3){e.caught=true;G.caught=e.m;sfxA('fanfare');G.flash=.8;ftext(e.x-30,e.y-30,'Capturé !','#ffd23f');}
  else ftext(e.x,e.y-20,e.hits+'/3','#fff')}
}
function rollLoot(gold){
 const wts=[[62,30,7,1],[35,40,20,5],[0,30,45,25],[0,35,45,20]][gold];
 let r=Math.random()*100,rar=0;for(;rar<3;rar++){r-=wts[rar];if(r<0)break}
 const pool=COS.filter(c=>c.r===rar&&!S.cos.includes(c.id)&&!G.loot.some(l=>l.id===c.id));
 if(pool.length){const c=pool[Math.random()*pool.length|0];return{id:c.id,n:c.n,r:rar,s:c.s}}
 const v=[25,60,140,300][rar];return{coins:v,n:v+' pièces',r:rar};
}

/* --- boucle --- */
function step(dt){
 if(!G||G.paused)return;
 G.t+=dt;G.time+=dt;
 if(G.msg&&G.msg.tm>0)G.msg.tm-=dt;
 if(G.over>0){G.over-=dt;if(G.over<=0)respawn();return}
 if(G.won>0){G.won-=dt;G.P.vx*=.9;if(G.won<=0){G.won=-1;finishLevel()}return}
 if(G.reveal>0)G.reveal-=dt;
 updP(dt);
 const cx=G.camX,vw=G.vw;
 for(const e of G.ents){if(e.dead)continue;if(e.t==='boss'){updBoss(e,dt);continue}
  if(e.x<cx-300||e.x>cx+vw+300){if(e.t!=='M'&&e.t!=='V'&&e.t!=='wild')continue}
  if(e.hp!==undefined&&e.t!=='boss')updE(e,dt);else updEnt(e,dt)}
 G.ents=G.ents.filter(e=>!e.dead||e.t==='boss'||e.t==='k');
 if(G.room>=0)G.rooms[G.room].ents=G.ents;else G.main.ents=G.ents;
 updShots(dt);
 for(const p of G.parts){p.life-=dt;p.vy+=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}G.parts=G.parts.filter(p=>p.life>0);
 for(const t of G.texts){t.life-=dt;t.y-=30*dt}G.texts=G.texts.filter(t=>t.life>0);
 if(G.shake>0)G.shake-=dt;if(G.flash>0)G.flash-=dt*1.5;
 for(const k of['swing','beam','gust'])if(G[k]){G[k].l-=dt;if(G[k].l<=0)G[k]=null}
 if(G.bolts){G.bolts=G.bolts.filter(b=>(b.l-=dt)>0)}
 // caméra
 const P=G.P,tx=clamp(P.x+P.w/2-vw/2+P.face*50,0,Math.max(0,G.mapW*TS-vw));G.camX+=(tx-G.camX)*Math.min(1,dt*6);
 for(const k in IN)PREV[k]=IN[k];
}
/* ---------- dessin ---------- */
function rr(X,x,y,w,h,r){X.beginPath();X.roundRect(x,y,w,h,r)}
function glow(X,x,y,r,col){const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(x-r,y-r,2*r,2*r)}
function poly(X,p,c){X.beginPath();X.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)X.lineTo(p[i],p[i+1]);X.closePath();X.fillStyle=c;X.fill()}
function slit(X,x,y,w,col){X.save();X.shadowColor=col;X.shadowBlur=8;X.fillStyle=col;for(const d of[-1,1]){X.beginPath();X.moveTo(x+d*1.5,y);X.lineTo(x+d*(1.5+w),y-w*.5);X.lineTo(x+d*(1.5+w*.8),y+w*.25);X.closePath();X.fill()}X.restore()}

/* --- tuiles pré-dessinées par monde --- */
const TCACHE={};
function tiles(w){
 if(TCACHE[w])return TCACHE[w];
 const p=WORLDS[w-1].pal,T={};const mk=(f)=>{const c=document.createElement('canvas');c.width=c.height=TS*2;const X=c.getContext('2d');X.scale(2,2);f(X);return c};
 const R=mkRng(w*77);
 const fillTex=X=>{X.fillStyle=p.fill;X.fillRect(0,0,TS,TS);for(let i=0;i<6;i++){X.fillStyle='rgba(0,0,0,.18)';X.fillRect(R()*TS,R()*TS,3+R()*5,2)}X.fillStyle='rgba(255,255,255,.04)';X.fillRect(0,0,TS,1)};
 T['#']=mk(fillTex);
 T['#t']=mk(X=>{fillTex(X);X.fillStyle=p.top;X.fillRect(0,0,TS,10);X.fillStyle=p.edge;X.fillRect(0,0,TS,2);
  if(w===1){X.fillStyle='rgba(0,0,0,.25)';X.fillRect(15,2,1,8)}
  if(w===2){X.fillStyle=p.edge;for(let i=0;i<5;i++){X.fillRect(i*7+R()*3,-1,2,5)}}
  if(w===6||w===7){X.fillStyle='#fff';X.beginPath();for(let i=0;i<4;i++)X.arc(i*10+4,10,4,0,3.14);X.fill()}
  if(w===8){glow(X,16,2,14,'rgba(255,40,80,.35)')}});
 T['I']=mk(X=>{X.fillStyle='#bfe6ff';X.fillRect(0,0,TS,TS);X.fillStyle='#8ac8f0';X.fillRect(0,12,TS,TS);X.fillStyle='rgba(255,255,255,.8)';X.fillRect(3,3,12,2);X.fillRect(20,6,6,2)});
 T['B']=mk(X=>{X.fillStyle=p.blk;X.fillRect(0,0,TS,TS);X.fillStyle='rgba(0,0,0,.35)';X.fillRect(0,15,TS,2);X.fillRect(0,31,TS,1);X.fillRect(15,0,2,15);X.fillRect(7,17,2,15);X.fillRect(24,17,2,15);X.fillStyle='rgba(255,255,255,.15)';X.fillRect(1,1,13,2);X.fillRect(18,1,13,2)});
 const qb=(X,used)=>{X.fillStyle=used?'#4a4048':p.q;rr(X,1,1,TS-2,TS-2,5);X.fill();X.fillStyle='rgba(0,0,0,.3)';X.fillRect(2,TS-5,TS-4,3);if(!used){X.fillStyle='rgba(255,255,255,.35)';X.fillRect(4,3,TS-8,3);X.fillStyle='#2a1a10';X.font='800 22px "Baloo 2",sans-serif';X.textAlign='center';X.fillText('?',16,25)}X.fillStyle='rgba(0,0,0,.4)';for(const[a,b]of[[4,4],[TS-6,4],[4,TS-6],[TS-6,TS-6]])X.fillRect(a,b,2,2)};
 T['?']=mk(X=>qb(X));T['P']=T['?'];T['u']=mk(X=>qb(X,1));
 T['h']=mk(X=>{X.strokeStyle='rgba(255,255,255,.5)';X.setLineDash([4,3]);X.lineWidth=2;X.strokeRect(2,2,TS-4,TS-4)});
 T['=']=mk(X=>{X.fillStyle=p.blk;rr(X,0,0,TS,10,3);X.fill();X.fillStyle='rgba(255,255,255,.2)';X.fillRect(2,1,TS-4,2);X.fillStyle='rgba(0,0,0,.35)';X.fillRect(0,8,TS,2)});
 T['^']=mk(X=>{for(let i=0;i<3;i++){poly(X,[i*11,TS,i*11+5.5,14,i*11+11,TS],'#9aa0ac');poly(X,[i*11+5.5,14,i*11+11,TS,i*11+7,TS],'#5a5e68')}});
 T['x']=mk(X=>{fillTex(X);X.fillStyle=p.top;X.fillRect(0,0,TS,10);X.strokeStyle='#120a08';X.lineWidth=2;X.beginPath();X.moveTo(6,0);X.lineTo(12,12);X.lineTo(8,22);X.moveTo(12,12);X.lineTo(22,16);X.lineTo(28,30);X.stroke()});
 T['J']=mk(X=>{X.fillStyle='#3a3a44';X.fillRect(4,22,24,10);X.strokeStyle='#c0c4cc';X.lineWidth=3;X.beginPath();for(let i=0;i<4;i++){X.moveTo(6,22-i*4);X.lineTo(26,20-i*4)}X.stroke();X.fillStyle='#ff4a6a';rr(X,0,4,TS,8,4);X.fill()});
 T['T']=mk(X=>{X.fillStyle=p.tun;X.fillRect(0,0,TS,TS);X.fillStyle=p.tun2;X.fillRect(0,0,TS,8);X.fillStyle='rgba(255,255,255,.25)';X.fillRect(0,9,TS,3);X.fillStyle='rgba(0,0,0,.3)';for(let i=4;i<TS;i+=8)X.fillRect(i,16,3,3)});
 T['t']=mk(X=>{X.fillStyle=p.tun;X.fillRect(2,0,TS-4,TS);X.fillStyle='rgba(255,255,255,.2)';X.fillRect(6,0,4,TS);X.fillStyle='rgba(0,0,0,.25)';X.fillRect(TS-10,0,6,TS)});
 T['gC']=mk(X=>{X.fillStyle='#2a2428';X.fillRect(0,0,TS,TS);X.fillStyle='#5a5058';for(let i=2;i<TS;i+=6)X.fillRect(i,0,3,TS);X.fillStyle='#7a7078';X.fillRect(0,0,TS,3)});
 T['gO']=mk(X=>{X.fillStyle='#070405';X.fillRect(0,0,TS,TS);glow(X,16,30,24,'rgba(255,90,30,.5)')});
 TCACHE[w]=T;return T;
}

/* --- décors de fond --- */
function photoAt(i){return PHOTOS.length?PHOTOS[(i%PHOTOS.length+PHOTOS.length)%PHOTOS.length]:null}
function frame(X,x,y,w,h,i,col='#8a6a3a'){X.fillStyle=col;X.fillRect(x-4,y-4,w+8,h+8);X.fillStyle='#1a1418';X.fillRect(x,y,w,h);const im=photoAt(i);if(im){X.save();X.globalAlpha=.85;const s=Math.min(w/im.width,h/im.height)*.95;X.drawImage(im,x+w/2-im.width*s/2,y+h/2-im.height*s/2,im.width*s,im.height*s);X.restore()}}
function bgLayer(X,lv,camX,vw,top,H,par,seg,fn){const o=camX*par;const i0=Math.floor(o/seg)-1,i1=Math.floor((o+vw)/seg)+1;for(let i=i0;i<=i1;i++){X.save();X.translate(i*seg-o,top);fn(X,i,mkRng(hash(i,lv.w,par*100|0)));X.restore()}}
function drawBG(X,lv,camX,vw,vh,offY){
 const w=lv.w,W=WORLDS[w-1],H=ROWS*TS,top=offY;
 if(G.room>=0){X.fillStyle='#0c0810';X.fillRect(0,0,vw,vh);bgLayer(X,lv,camX,vw,top,H,.5,160,(X,i,r)=>{X.fillStyle='#16101a';X.fillRect(0,0,160,H);X.fillStyle='#1e1622';X.fillRect(10,40,60,30);X.fillRect(90,120,50,40)});return}
 const g=X.createLinearGradient(0,top,0,top+H);g.addColorStop(0,W.sky[0]);g.addColorStop(1,W.sky[1]);X.fillStyle=g;X.fillRect(0,0,vw,vh);
 const t=G.t;
 if(W.bg==='house'){
  bgLayer(X,lv,camX,vw,top,H,.25,90,(X,i,r)=>{X.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.08)';X.fillRect(0,0,45,H)});
  bgLayer(X,lv,camX,vw,top,H,.35,520,(X,i,r)=>{
   if(r()<.7){const x=40+r()*200;X.fillStyle='#0a0612';X.fillRect(x,70,150,150);const fl=(Math.sin(t*.7+i)>.985)?.6:0;if(fl){X.fillStyle='rgba(200,210,255,'+fl+')';X.fillRect(x,70,150,150)}
    X.strokeStyle='rgba(120,140,200,.35)';X.lineWidth=1;for(let k=0;k<18;k++){const rx=x+((k*37+t*90)%150),ry=70+((k*53+t*400)%150);X.beginPath();X.moveTo(rx,ry);X.lineTo(rx-3,ry+10);X.stroke()}
    X.strokeStyle='#4a3020';X.lineWidth=8;X.strokeRect(x,70,150,150);X.fillStyle='#4a3020';X.fillRect(x+71,70,8,150);X.fillRect(x,141,150,8);
    X.fillStyle='#5a1a2a';X.fillRect(x-30,60,30,200);X.fillRect(x+150,60,30,200)}
   const fx=300+r()*150;frame(X,fx,90+r()*40,70,56,i*3);frame(X,fx+20,190,44,56,i*3+1);
  });
  bgLayer(X,lv,camX,vw,top,H,.6,640,(X,i,r)=>{const k=r();
   if(k<.33){X.fillStyle='#2a1018';rr(X,60,300,220,70,20);X.fill();rr(X,40,270,40,100,14);X.fill();rr(X,260,270,40,100,14);X.fill();X.fillStyle='#3a1a24';rr(X,80,280,180,40,14);X.fill()}
   else if(k<.66){X.fillStyle='#24140e';X.fillRect(80,140,150,244);X.fillStyle='#120a08';for(let s=0;s<4;s++){X.fillRect(88,150+s*58,134,6);for(let b=0;b<10;b++){X.fillStyle=['#5a2a2a','#2a3a5a','#3a5a3a','#6a5a2a'][(b+s)%4];X.fillRect(92+b*13,160+s*58,10,40-((b*7+s)%3)*6)}X.fillStyle='#120a08'}}
   else{X.fillStyle='#1a1214';X.fillRect(150,200,8,184);X.fillStyle='#e8c070';X.beginPath();X.moveTo(120,200);X.lineTo(188,200);X.lineTo(172,160);X.lineTo(136,160);X.fill();glow(X,154,215,120,'rgba(255,190,90,.18)')}
   X.strokeStyle='rgba(255,220,150,.5)';X.lineWidth=1;X.beginPath();X.moveTo(0,30);X.quadraticCurveTo(320,80,640,30);X.stroke();for(let b=0;b<12;b++){const bx=b*53+20,by=30+Math.sin(b/11*3.14)*44;glow(X,bx,by,10,['rgba(255,200,90,.8)','rgba(255,120,160,.7)','rgba(140,200,255,.7)'][b%3])}
  });
 }else if(W.bg==='park'){
  X.fillStyle='rgba(255,200,150,.25)';X.beginPath();X.arc(vw*.7,top+120,50,0,7);X.fill();
  bgLayer(X,lv,camX,vw,top,H,.15,400,(X,i,r)=>{X.fillStyle='#3a2a4a';X.beginPath();X.moveTo(0,300);X.quadraticCurveTo(200,200+r()*60,400,300);X.lineTo(400,H);X.lineTo(0,H);X.fill()});
  bgLayer(X,lv,camX,vw,top,H,.4,260,(X,i,r)=>{for(let k=0;k<2;k++){const x=40+k*120+r()*40,h=120+r()*80;X.fillStyle='#1e1828';X.fillRect(x-6,380-h,12,h);X.beginPath();X.arc(x,380-h,50+r()*20,0,7);X.arc(x-30,380-h+20,34,0,7);X.arc(x+30,380-h+16,36,0,7);X.fill()}});
  bgLayer(X,lv,camX,vw,top,H,.7,480,(X,i,r)=>{X.fillStyle='#14101a';X.fillRect(200,220,6,164);X.fillStyle='#ffe0a0';X.beginPath();X.arc(203,216,9,0,7);X.fill();glow(X,203,216,90,'rgba(255,220,140,.25)');X.fillStyle='#120e16';rr(X,0,340,140,44,20);X.fill()});
  for(let k=0;k<14;k++){const x=(k*173+Math.sin(t*.5+k)*40-camX*.8)%vw,y=top+150+((k*97)%200)+Math.sin(t*1.3+k)*20;glow(X,(x+vw)%vw,y,6,'rgba(220,255,120,'+(.4+.4*Math.sin(t*3+k))+')')}
 }else if(W.bg==='city'){
  bgLayer(X,lv,camX,vw,top,H,.15,300,(X,i,r)=>{for(let k=0;k<4;k++){const x=k*75,h=160+r()*140;X.fillStyle='#14162a';X.fillRect(x,384-h,70,h);for(let wy=384-h+10;wy<380;wy+=16)for(let wx=x+6;wx<x+64;wx+=12)if(r()<.3){X.fillStyle='rgba(255,210,120,.5)';X.fillRect(wx,wy,6,8)}}});
  bgLayer(X,lv,camX,vw,top,H,.45,420,(X,i,r)=>{const h=200+r()*80;X.fillStyle='#0c0d18';X.fillRect(40,384-h,200,h);for(let wy=384-h+14;wy<370;wy+=22)for(let wx=52;wx<230;wx+=18)if(r()<.4){X.fillStyle=r()<.5?'rgba(255,200,100,.7)':'rgba(120,180,255,.5)';X.fillRect(wx,wy,10,12)}
   const c=['#ff3a8a','#3affd8','#ffd23a'][i%3+3>>0]||'#ff3a8a';X.save();X.shadowColor=c;X.shadowBlur=14;X.strokeStyle=c;X.lineWidth=3;rr(X,60,384-h+30,80,26,6);X.stroke();X.restore();X.fillStyle='#14161e';X.fillRect(300,240,8,144);X.fillStyle='#ffe0a0';X.fillRect(290,236,28,6);glow(X,304,250,80,'rgba(255,220,140,.2)')});
  X.strokeStyle='rgba(160,180,255,.25)';X.lineWidth=1;for(let k=0;k<60;k++){const x=(k*67+t*30)%vw,y=(k*131+t*500)%vh;X.beginPath();X.moveTo(x,y);X.lineTo(x-4,y+12);X.stroke()}
 }else if(W.bg==='kitchen'){
  bgLayer(X,lv,camX,vw,top,H,.2,64,(X,i,r)=>{X.strokeStyle='rgba(255,255,255,.06)';X.lineWidth=2;for(let y=0;y<H;y+=64)X.strokeRect(0,y,64,64)});
  bgLayer(X,lv,camX,vw,top,H,.5,560,(X,i,r)=>{const k=r();
   if(k<.4){X.fillStyle='#8a8c96';X.fillRect(80,0,10,180);X.beginPath();X.ellipse(85,210,40,50,0,0,7);X.fill();X.fillStyle='#6a6c76';X.fillRect(300,0,8,140);X.beginPath();X.moveTo(270,140);X.lineTo(338,140);X.lineTo(304,260);X.fill()}
   else if(k<.7){X.fillStyle='rgba(255,255,255,.12)';rr(X,100,150,140,234,20);X.fill();X.fillStyle='rgba(255,140,60,.35)';X.fillRect(110,250,120,124);X.fillStyle='#c0503a';X.fillRect(100,140,140,20)}
   else{X.fillStyle='#3a2014';X.fillRect(60,260,300,124);glow(X,210,300,110,'rgba(255,120,40,.35)');X.fillStyle='#ff6a2a';for(let f=0;f<8;f++){X.beginPath();X.ellipse(110+f*28,300+Math.sin(t*6+f)*3,8,16,0,0,7);X.fill()}}
  });
 }else if(W.bg==='attic'){
  X.fillStyle='#d8d8f0';glow(X,vw*.75,top+110,110,'rgba(200,210,255,.25)');
  bgLayer(X,lv,camX,vw,top,H,.2,600,(X,i,r)=>{X.fillStyle='#0a0810';X.beginPath();X.arc(300,120,60,0,7);X.fill();X.fillStyle='#c8ccec';X.beginPath();X.arc(300,120,52,0,7);X.fill();X.strokeStyle='#2a1c14';X.lineWidth=6;X.beginPath();X.moveTo(240,120);X.lineTo(360,120);X.moveTo(300,60);X.lineTo(300,180);X.stroke()});
  bgLayer(X,lv,camX,vw,top,H,.5,300,(X,i,r)=>{X.fillStyle='#1e140e';X.beginPath();X.moveTo(0,0);X.lineTo(150,60);X.lineTo(300,0);X.lineTo(300,20);X.lineTo(150,80);X.lineTo(0,20);X.fill();X.fillRect(140,60,20,324);
   for(let b=0;b<3;b++){const bx=r()*220,bw=40+r()*50,bh=30+r()*40;X.fillStyle='#2a1c12';X.fillRect(bx,384-bh-b*0,bw,bh);X.strokeStyle='#3a2a1a';X.strokeRect(bx,384-bh,bw,bh)}
   X.strokeStyle='rgba(255,255,255,.12)';X.lineWidth=1;for(let k=10;k<50;k+=12){X.beginPath();X.arc(0,0,k,0,1.57);X.stroke()}});
  for(let k=0;k<30;k++){const x=(k*89+Math.sin(t*.3+k)*30)%vw,y=top+((k*61+t*8)%H);X.fillStyle='rgba(255,240,220,.25)';X.fillRect((x+vw)%vw,y,2,2)}
 }else if(W.bg==='snow'){
  bgLayer(X,lv,camX,vw,top,H,.12,500,(X,i,r)=>{X.fillStyle='#4a6a90';X.beginPath();X.moveTo(0,260);X.lineTo(120,120+r()*40);X.lineTo(250,240);X.lineTo(380,100+r()*60);X.lineTo(500,260);X.lineTo(500,H);X.lineTo(0,H);X.fill();X.fillStyle='#e8f2ff';X.beginPath();X.moveTo(105,135);X.lineTo(120,120);X.lineTo(140,140);X.fill()});
  for(const[par,col,sz]of[[.35,'#2a3e58',1],[.65,'#18283c',1.4]])bgLayer(X,lv,camX,vw,top,H,par,180,(X,i,r)=>{for(let k=0;k<2;k++){const x=30+k*80+r()*30,h=(100+r()*60)*sz;X.fillStyle=col;for(let s=0;s<4;s++){X.beginPath();X.moveTo(x-30*sz+s*5,384-s*h/4);X.lineTo(x,384-h-s*0-(3-s)*0);X.lineTo(x+30*sz-s*5,384-s*h/4);X.fill()}X.fillStyle='rgba(255,255,255,.6)';X.beginPath();X.moveTo(x-8,384-h+20);X.lineTo(x,384-h);X.lineTo(x+8,384-h+20);X.fill()}});
 }else if(W.bg==='coast'){
  glow(X,vw*.6,top+250,220,'rgba(255,150,80,.5)');X.fillStyle='#ffd08a';X.beginPath();X.arc(vw*.6,top+250,46,0,7);X.fill();
  X.fillStyle='#3a5a9a';X.fillRect(0,top+270,vw,H);X.fillStyle='rgba(255,200,140,.35)';for(let k=0;k<20;k++){X.fillRect(vw*.6-60+Math.sin(t+k)*40,top+280+k*6,80-k*3,2)}
  bgLayer(X,lv,camX,vw,top,H,.4,480,(X,i,r)=>{X.fillStyle='#e8dcc8';X.beginPath();X.moveTo(0,384);X.lineTo(40,260);X.lineTo(200,240);X.lineTo(260,384);X.fill();
   for(let h=0;h<3;h++){const hx=60+h*50,hy=230-h*8;X.fillStyle='#f8f4ec';X.fillRect(hx,hy,40,34);X.fillStyle='#2a6ac0';if(h===1){X.beginPath();X.arc(hx+20,hy,16,3.14,0);X.fill()}X.fillStyle='#2a6ac0';X.fillRect(hx+14,hy+14,10,20)}
   X.fillStyle='#2a3a20';X.fillRect(380,250,6,134);for(let f=0;f<5;f++){X.save();X.translate(383,250);X.rotate(-1.2+f*.6);X.fillStyle='#3a6a2a';X.beginPath();X.ellipse(30,0,32,7,0,0,7);X.fill();X.restore()}});
 }else{ // repaire
  bgLayer(X,lv,camX,vw,top,H,.2,380,(X,i,r)=>{X.strokeStyle='#2a1020';X.lineWidth=18;X.beginPath();X.moveTo(0,40+r()*80);X.bezierCurveTo(120,200,260,0,380,120);X.stroke();X.strokeStyle='#3a1830';X.lineWidth=4;X.stroke()});
  bgLayer(X,lv,camX,vw,top,H,.45,340,(X,i,r)=>{const fx=60+r()*180,fy=60+r()*160;X.save();X.translate(fx,fy);X.rotate(Math.sin(t*.6+i)*.15);frame(X,-35,-28,70,56,i*5,'#5a1a2a');X.restore();X.strokeStyle='rgba(255,60,90,.25)';X.lineWidth=2;X.beginPath();X.moveTo(fx,fy+40);X.quadraticCurveTo(fx+40,fy+140,170,384);X.stroke()});
  for(let k=0;k<26;k++){const x=(k*97+camX*.1)%vw,y=top+H-((k*53+t*40)%H);glow(X,(vw-x),y,4,'rgba(255,80,60,.7)')}
 }
}

/* --- personnages --- */
function headDraw(X,id,cx,by,hw=34){
 const im=IMG[id];if(!im){X.fillStyle='#e8c8a8';X.beginPath();X.arc(cx,by-16,16,0,7);X.fill();return{x:cx-16,y:by-32,w:32,h:32}}
 let w=hw,h=w*im.height/im.width;if(h>42){h=42;w=h*im.width/im.height}X.drawImage(im,cx-w/2,by-h,w,h);return{x:cx-w/2,y:by-h,w,h};
}
function hatDraw(X,hat,hb){
 if(!hat)return;const cx=hb.x+hb.w/2,ty=hb.y+3,w=hb.w*.78;X.save();
 if(hat==='hat-bonnet'){X.fillStyle='#d83a3a';X.beginPath();X.ellipse(cx,ty+2,w/2,w*.4,0,3.14,0);X.fill();X.fillStyle='#fff';X.fillRect(cx-w/2,ty,w,4);X.beginPath();X.arc(cx,ty-w*.4,4,0,7);X.fill()}
 if(hat==='hat-band'){X.fillStyle='#222';X.fillRect(cx-w/2,ty+6,w,5);X.fillRect(cx+w/2-2,ty+6,9,3)}
 if(hat==='hat-paille'){X.fillStyle='#e8c860';X.beginPath();X.ellipse(cx,ty+2,w*.75,5,0,0,7);X.fill();X.beginPath();X.ellipse(cx,ty-3,w*.35,8,0,3.14,0);X.fill();X.fillStyle='#c03030';X.fillRect(cx-w*.35,ty-2,w*.7,3)}
 if(hat==='hat-tricorne'){poly(X,[cx-w*.7,ty+2,cx,ty-14,cx+w*.7,ty+2,cx,ty-2],'#2a1a14');X.fillStyle='#e8c26a';X.fillRect(cx-3,ty-6,6,3)}
 if(hat==='hat-forme'){X.fillStyle='#111';X.fillRect(cx-w*.55,ty,w*1.1,4);X.fillRect(cx-w*.33,ty-18,w*.66,19);X.fillStyle='#8a1a1a';X.fillRect(cx-w*.33,ty-4,w*.66,4)}
 if(hat==='hat-halo'){X.shadowColor='#fff6a0';X.shadowBlur=10;X.strokeStyle='#fff6a0';X.lineWidth=3;X.beginPath();X.ellipse(cx,ty-8,w*.4,4,0,0,7);X.stroke()}
 if(hat==='hat-couronne'||hat==='hat-flamme'){const f=hat==='hat-flamme';X.shadowColor=f?'#ff6a1a':'#ffd23f';X.shadowBlur=10;X.fillStyle=f?'#ff8a2a':'#ffd23f';X.beginPath();X.moveTo(cx-w*.4,ty+2);X.lineTo(cx-w*.45,ty-12);X.lineTo(cx-w*.2,ty-4);X.lineTo(cx,ty-16-(f?Math.sin(G?G.t*12:0)*3:0));X.lineTo(cx+w*.2,ty-4);X.lineTo(cx+w*.45,ty-12);X.lineTo(cx+w*.4,ty+2);X.fill();if(!f){X.fillStyle='#e8344f';X.beginPath();X.arc(cx,ty-4,2.5,0,7);X.fill()}}
 X.restore();
}
function drawHero(X,x,yb,o){
 const H=heroDef(o.hid),eq=o.eq||{},oc=OUTC[eq.out]||[H.col,H.leg],f=o.face||1;
 X.save();if(o.alpha!==undefined)X.globalAlpha=o.alpha;
 let by=yb;
 if(o.mount){by=drawMount(X,x,yb,o.mount.id,o.mount.tier,f,o.run)}
 // cape
 if(eq.cape){const c=CAPEC[eq.cape];X.fillStyle=c;const wv=Math.sin((o.t||0)*10)*4;X.beginPath();X.moveTo(x-6*f,by-30);X.quadraticCurveTo(x-20*f+wv,by-14,x-22*f+wv*f,by-(o.mount?6:2));X.lineTo(x-4*f,by-(o.mount?10:6));X.closePath();X.fill();
  if(eq.cape==='cape-etoiles'||eq.cape==='cape-royale'){X.fillStyle=eq.cape==='cape-royale'?'#ffd23f':'#fff';for(let i=0;i<3;i++)X.fillRect(x-(10+i*4)*f,by-24+i*6,2,2)}}
 // jambes
 X.strokeStyle=oc[1];X.lineWidth=6;X.lineCap='round';
 if(o.mount){X.beginPath();X.moveTo(x-2,by-10);X.lineTo(x+7*f,by-2);X.lineTo(x+5*f,by+10);X.stroke()}
 else if(o.roll){}
 else{const a=o.air?.6:Math.sin(o.run||0)*.7;X.beginPath();X.moveTo(x-3,by-12);X.lineTo(x-3+Math.sin(a)*9,by-2);X.moveTo(x+3,by-12);X.lineTo(x+3-Math.sin(a)*9,by-2-(o.air?4:0));X.stroke();
  X.fillStyle='#1a1418';X.fillRect(x-3+Math.sin(a)*9-4,by-4,8,4);X.fillRect(x+3-Math.sin(a)*9-4,by-4-(o.air?4:0),8,4)}
 if(o.roll){X.fillStyle=oc[0];X.beginPath();X.arc(x,by-14,14,0,7);X.fill();X.translate(x,by-16);X.rotate((o.t||0)*20*f);const hb=headDraw(X,o.hid,0,12,26);X.restore();return}
 // corps
 X.fillStyle=oc[0];rr(X,x-10,by-34,20,24,7);X.fill();
 if(eq.out==='out-or'){X.fillStyle='#fff6';X.fillRect(x-8,by-32,4,18)}
 if(eq.out==='out-pyjama'){X.fillStyle='#fff';for(const[a,b]of[[-5,-28],[3,-22],[-3,-16]])X.fillRect(x+a,by+b,2,2)}
 if(eq.out==='out-officier'||eq.out==='out-armure'){X.fillStyle='#e8c26a';X.fillRect(x-1,by-33,2,22)}
 // bras + arme
 X.strokeStyle=oc[0];X.lineWidth=5;X.beginPath();X.moveTo(x+4*f,by-28);const atk=o.atk>0;X.lineTo(x+(atk?18:10)*f,by-(atk?28:18));X.stroke();
 if(o.weapon)drawWeapon(X,o.weapon,x+(atk?20:11)*f,by-(atk?28:18),f,atk);
 const hb=headDraw(X,o.hid,x+2*f,by-30);hatDraw(X,eq.hat,hb);
 X.restore();
}
function drawWeapon(X,k,x,y,f,atk){
 X.save();X.translate(x,y);X.scale(f,1);if(atk)X.rotate(-.5);
 const c={oreiller:'#f4f0f8',eau:'#3ab0ff',lampe:'#e8c26a',chaussette:'#f1eee6',bulles:'#ff8ad8',tartine:'#e7a95a',seche:'#ff6aa0',rouleau:'#c89a60',tong:'#ffd23f'}[k]||'#fff';
 X.fillStyle=c;
 if(k==='oreiller'){rr(X,-2,-8,16,12,5);X.fill()}else if(k==='rouleau'){rr(X,-2,-4,22,7,3);X.fill();X.fillStyle='#8a6030';X.fillRect(-5,-3,4,5);X.fillRect(19,-3,4,5)}
 else if(k==='lampe'){X.fillRect(0,-3,12,6);X.fillStyle='#fff8c0';X.fillRect(11,-4,3,8)}else if(k==='tartine'){rr(X,0,-7,12,12,4);X.fill()}
 else{rr(X,0,-4,12,7,3);X.fill();X.fillStyle='rgba(0,0,0,.3)';X.fillRect(0,1,4,5)}
 X.restore();
}
function drawMount(X,x,yb,id,tier,f,run){
 const M=MOUNTS[id],gold=tier===3;const fur=gold?'#f0c850':M.fur;const a=Math.sin(run||0);
 X.save();
 if(tier>=2){glow(X,x,yb-20,60,gold?'rgba(255,210,60,.35)':'rgba(170,80,255,.3)')}
 // pattes
 X.strokeStyle=id==='g'?'#4a3c32':'#e0dcd4';if(gold)X.strokeStyle='#c8a030';X.lineWidth=6;X.lineCap='round';
 for(const[dx,ph]of[[-14,0],[-6,2],[10,1],[18,3]]){X.beginPath();X.moveTo(x+dx*f,yb-14);X.lineTo(x+dx*f+Math.sin((run||0)+ph)*5,yb-1);X.stroke()}
 if(tier===1){X.fillStyle=id==='g'?'#3a7ae0':'#ff7ad8';for(const dx of[-14,-6,10,18])X.fillRect(x+dx*f-4,yb-5,8,5)}
 // queue
 X.fillStyle=fur;X.beginPath();X.arc(x-24*f,yb-28,8,0,7);X.fill();
 if(id==='v'&&tier===2){for(let i=0;i<5;i++){X.fillStyle='hsl('+i*60+',90%,60%)';X.beginPath();X.arc(x-24*f,yb-28-i*5,6-i*.6,0,7);X.fill()}}
 // corps
 X.fillStyle=fur;X.beginPath();X.ellipse(x,yb-22,24,12,0,0,7);X.fill();
 if(id==='v'){for(let i=0;i<7;i++){X.beginPath();X.arc(x-18+i*6,yb-30+Math.sin(i)*2,6,0,7);X.fill()}}
 if(id==='g'){X.fillStyle='#f0c020';X.beginPath();X.ellipse(x-2*f,yb-28,20,8,0,3.14,0);X.fill();X.fillStyle='#d0d8e0';X.fillRect(x-14,yb-30,24,2)}
 // selle
 const sc=['#7a4a2a','#3a6ae0','#7a2ae0','#ffd23f'][tier];X.fillStyle=sc;rr(X,x-10,yb-36,20,10,4);X.fill();
 if(tier>=2){X.fillStyle='#ffd23f';X.fillRect(x-10,yb-28,20,2)}
 if(id==='v'&&tier===3){X.fillStyle='rgba(255,230,120,.85)';X.beginPath();X.moveTo(x-4,yb-30);X.quadraticCurveTo(x-30*f,yb-60-Math.sin((run||0)*2)*6,x-34*f,yb-36);X.fill()}
 // tête (photo)
 const im=IMG[M.head];const hx=x+26*f,hy=yb-34;
 if(im){X.save();X.translate(hx,hy);if(f<0)X.scale(-1,1);let w=30,h=w*im.height/im.width;if(h>34){h=34;w=h*im.width/im.height}if(gold)X.filter='sepia(.5) saturate(1.6) brightness(1.08)';X.drawImage(im,-w/2,-h/2,w,h);X.restore()}
 else{X.fillStyle=fur;X.beginPath();X.arc(hx,hy,12,0,7);X.fill()}
 if(id==='g'&&tier===2){X.fillStyle='#ffd23f';X.fillRect(hx-1,hy-26,2,8);X.fillRect(hx-10+Math.sin((run||0)*4)*4,hy-27,20,2)}
 if(gold){X.fillStyle='#ffd23f';X.beginPath();X.moveTo(hx-8,hy-14);X.lineTo(hx-9,hy-22);X.lineTo(hx-4,hy-17);X.lineTo(hx,hy-24);X.lineTo(hx+4,hy-17);X.lineTo(hx+9,hy-22);X.lineTo(hx+8,hy-14);X.fill()}
 X.restore();
 return yb-30;
}

/* --- ennemis --- */
function drawEnemy(X,e){
 const x=e.x,y=e.y,w=e.w,h=e.h,f=e.face||1,t=G.t,el=e.elite;
 X.save();
 if(e.hit>0)X.globalAlpha=.6;
 if(e.bub>0){X.strokeStyle='rgba(255,180,240,.8)';X.lineWidth=2;X.fillStyle='rgba(255,180,240,.2)';X.beginPath();X.arc(x+w/2,y+h/2,Math.max(w,h)*.75,0,7);X.fill();X.stroke()}
 switch(e.t){
 case 'r':{const sq=e.st==='lunge'?.85:1+Math.sin(t*8+x)*.04;X.translate(x+w/2,y+h);X.scale(f,sq);
  X.fillStyle='#120c12';X.beginPath();X.moveTo(-12,0);X.quadraticCurveTo(-16,-20,-4,-26);X.quadraticCurveTo(10,-30,13,-16);X.quadraticCurveTo(16,-6,12,0);X.fill();
  for(let i=0;i<8;i++){X.fillStyle='rgba(40,30,40,.7)';X.beginPath();X.arc(Math.sin(i*2.3+t*3)*12,-12+Math.cos(i*1.7+t*2)*12,2.5,0,7);X.fill()}
  X.strokeStyle='#120c12';X.lineWidth=3;X.lineCap='round';X.beginPath();X.moveTo(8,-14);X.lineTo(18,-4+Math.sin(t*10)*2);X.stroke();
  if(el){X.fillStyle='#8a1a1a';X.beginPath();X.ellipse(2,-24,11,6,0,3.14,0);X.fill()}
  slit(X,5,-18,5,el?'#ff2a6a':'#ff4a1a');break}
 case 'D':{X.translate(x+w/2,y+h);X.scale(f,1);const run=e.st==='charge'?t*30:t*8;
  X.strokeStyle='#2a2a30';X.lineWidth=4;for(const[dx,ph]of[[-12,0],[-5,2],[8,1],[14,3]]){X.beginPath();X.moveTo(dx,-12);X.lineTo(dx+Math.sin(run+ph)*4,0);X.stroke()}
  poly(X,[-20,-14,-12,-22,12,-22,20,-14,12,-8,-14,-8],el?'#6a2a30':'#3a3c44');poly(X,[14,-20,28,-26,32,-16,22,-10,14,-12],el?'#7a3a40':'#4a4c56');poly(X,[20,-24,22,-32,26,-24],'#2a2a30');
  X.fillStyle='#e8e2d0';for(let i=0;i<3;i++)poly(X,[24+i*3,-13,25+i*3,-10,26+i*3,-13],'#e8e2d0');
  slit(X,25,-20,3,e.st==='dazed'?'#888':'#ff7a1a');if(e.st==='dazed'){X.fillStyle='#ffd23f';for(let i=0;i<3;i++){X.beginPath();X.arc(Math.cos(t*6+i*2)*12+10,-34+Math.sin(t*6+i*2)*3,2,0,7);X.fill()}}
  if(e.st==='charge')for(let i=0;i<3;i++){X.fillStyle='rgba(200,200,210,.3)';X.beginPath();X.arc(-24-i*8,-14+i*2,4+i*2,0,7);X.fill()}break}
 case 'G':{X.translate(x+w/2,y+h);X.scale(f,1);
  X.fillStyle='#2a2c34';rr(X,-16,-38,10,22,4);X.fill();glow(X,-11,-27,12,'rgba(120,255,120,.4)');X.fillStyle='#5aaa5a';rr(X,-14,-36,6,18,3);X.fill();
  X.fillStyle='#1e1f26';X.fillRect(-6,-12,5,12);X.fillRect(2,-12,5,12);
  poly(X,[-8,-36,10,-36,12,-12,-9,-12],el?'#5a2a30':'#3a3d48');X.fillStyle='#8a1a1a';X.fillRect(-9,-22,21,3);
  X.fillStyle='#2a2c34';rr(X,-7,-50,16,15,5);X.fill();X.fillStyle='#7ad8ff';X.beginPath();X.arc(2,-44,2.2,0,7);X.arc(7,-44,2.2,0,7);X.fill();
  X.fillStyle='#4a4e5a';rr(X,10,-34,6,20,2);X.fill();X.fillStyle='#bfefff';X.save();X.shadowColor='#7ad8ff';X.shadowBlur=8;X.fillRect(18,-40,3,16);X.restore();break}
 case 'd':{X.translate(x+w/2,y+h/2);
  if(e.alert>0||true){const g=X.createLinearGradient(0,0,0,220);g.addColorStop(0,e.alert>0?'rgba(255,40,40,.4)':'rgba(255,60,60,.16)');g.addColorStop(1,'rgba(255,40,40,0)');X.fillStyle=g;X.beginPath();X.moveTo(-5,4);X.lineTo(5,4);X.lineTo(70,220);X.lineTo(-70,220);X.fill()}
  for(const d of[-1,1]){X.fillStyle='#1a1d26';X.beginPath();X.ellipse(d*20,-6,13,2.5+Math.sin(t*40)*1,0,0,7);X.fill()}
  poly(X,[-16,-6,16,-6,10,6,-10,6],el?'#4a2028':'#2a2e38');X.fillStyle='#0a0a0e';X.beginPath();X.arc(0,3,5,0,7);X.fill();glow(X,0,3,12,'rgba(255,40,40,.8)');X.fillStyle='#ff4a3a';X.beginPath();X.arc(0,3,2.5,0,7);X.fill();
  if(e.alert>0){X.fillStyle='#ffd23f';X.font='800 14px "Baloo 2"';X.textAlign='center';X.fillText('!',0,-14)}break}
 case 'S':{const a=e.flee>0?.25:.85;X.globalAlpha*=a;X.translate(x+w/2,y+h/2+Math.sin(t*2+x)*4);X.scale(f,1);
  const g=X.createLinearGradient(0,-20,0,22);g.addColorStop(0,'#4a4e5e');g.addColorStop(1,'rgba(30,32,40,0)');X.fillStyle=g;X.beginPath();X.moveTo(0,-20);X.bezierCurveTo(16,-20,18,0,16,12);X.lineTo(10,8);X.lineTo(4,20);X.lineTo(-2,10);X.lineTo(-10,18);X.lineTo(-14,6);X.bezierCurveTo(-18,-6,-12,-20,0,-20);X.fill();
  X.fillStyle='#08090e';X.beginPath();X.ellipse(2,-8,9,10,0,0,7);X.fill();slit(X,2,-8,4,el?'#ff6aa0':'#9ad8ff');break}
 case 'w':{X.strokeStyle='rgba(220,230,250,.6)';X.lineWidth=1;X.beginPath();X.moveTo(x+w/2,e.oy-6);X.lineTo(x+w/2,y+4);X.stroke();X.translate(x+w/2,y+h/2);
  X.strokeStyle='#22202a';X.lineWidth=2.5;for(const d of[-1,1])for(let i=0;i<4;i++){X.beginPath();X.moveTo(d*5,-2+i*2);X.lineTo(d*(14+i*2),-10+i*3+Math.sin(t*6+i)*2);X.lineTo(d*(18+i*2),6+i*3);X.stroke()}
  X.fillStyle='#1a1820';X.beginPath();X.ellipse(0,2,10,11,0,0,7);X.fill();glow(X,0,4,12,el?'rgba(255,60,90,.7)':'rgba(170,60,255,.7)');X.fillStyle=el?'#ff4a6a':'#b25aff';X.beginPath();X.ellipse(0,5,3.5,4.5,0,0,7);X.fill();
  X.fillStyle='#ff3a2a';for(const[a,b]of[[-3,-6],[3,-6],[-5,-3],[5,-3]]){X.beginPath();X.arc(a,b,1.3,0,7);X.fill()}break}
 case 'Y':{X.translate(x+w/2,y+h);X.fillStyle='#2a2c34';rr(X,-14,-18,28,18,4);X.fill();X.fillStyle=el?'#5a2a30':'#3a3c44';X.beginPath();X.arc(0,-18,11,3.14,0);X.fill();
  X.save();X.translate(0,-20);X.rotate(f>0?-.6:-2.54);X.fillStyle='#1a1a20';X.fillRect(0,-4,18,8);X.restore();glow(X,0,-14,10,'rgba(255,120,40,.5)');X.fillStyle='#ff7a1a';X.beginPath();X.arc(0,-12,2.5,0,7);X.fill();break}
 }
 X.restore();
}
function drawBoss(X,b){
 const B=b.B,f=b.face||-1,x=b.x+b.w/2,yb=b.y+b.h,t=G.t,rage=b.ph===2,stun=b.st==='stun';
 X.save();if(b.inv>0&&Math.sin(t*60)>0)X.globalAlpha=.5;
 X.translate(x,yb);X.scale(f*1.25,1.25);
 X.fillStyle='rgba(0,0,0,.4)';X.beginPath();X.ellipse(0,0,46,7,0,0,7);X.fill();
 // cuve dorsale : point faible
 X.fillStyle='#24262e';rr(X,-52,-96,26,56,8);X.fill();glow(X,-39,-68,30,stun?'rgba(255,255,255,.7)':rage?'rgba(255,60,30,.6)':B.c2+'99');X.fillStyle=rage?'#ff5a2a':B.c2;rr(X,-48,-90,18,44,6);X.fill();
 // jambes
 X.fillStyle='#121016';X.fillRect(-14,-36,10,36);X.fillRect(4,-36,10,36);X.fillStyle='#08070a';rr(X,-18,-6,16,6,2);X.fill();rr(X,2,-6,16,6,2);X.fill();
 // corps
 const mg=X.createLinearGradient(0,-100,0,-20);mg.addColorStop(0,B.c);mg.addColorStop(1,'#0c0a0e');X.fillStyle=mg;X.beginPath();X.moveTo(-22,-96);X.lineTo(22,-96);X.lineTo(30,-24);X.lineTo(-30,-24);X.closePath();X.fill();
 X.fillStyle=B.c2;X.globalAlpha*=.8;X.fillRect(-22,-62,44,4);X.globalAlpha=1;
 if(B.st==='chef'){X.fillStyle='#fff';X.fillRect(-20,-90,40,60)}
 // bras canon
 const arm=b.st==='suck'||b.st==='volley';X.strokeStyle='#3a3c44';X.lineWidth=9;X.lineCap='round';X.beginPath();X.moveTo(16,-86);X.lineTo(arm?40:30,arm?-74:-56);X.stroke();
 X.fillStyle='#2a2c34';rr(X,arm?36:24,arm?-84:-62,26,18,5);X.fill();X.fillStyle='#08070a';X.beginPath();X.ellipse(arm?62:50,arm?-75:-53,4,8,0,0,7);X.fill();if(arm)glow(X,64,-75,20,'rgba(255,80,40,.5)');
 // tête
 X.fillStyle='#1a1c22';rr(X,-14,-124,28,28,8);X.fill();
 const eye=stun?'#888':rage?'#ff2a1a':'#ffaa3a';
 if(B.st==='doll'){X.fillStyle='#f0e6e6';X.beginPath();X.arc(0,-110,15,0,7);X.fill();X.fillStyle='#3a1a2a';X.beginPath();X.arc(-5,-112,3,0,7);X.arc(5,-112,3,0,7);X.fill();X.strokeStyle='#3a1a2a';X.lineWidth=1;X.beginPath();X.moveTo(4,-124);X.lineTo(8,-106);X.stroke();X.fillStyle='#6a2a3a';X.beginPath();X.arc(0,-126,14,3.14,0);X.fill()}
 else if(B.st==='ice'){poly(X,[-16,-124,-10,-140,-4,-128,0,-144,4,-128,10,-140,16,-124],'#bfefff');slit(X,0,-112,6,eye)}
 else{for(const d of[-1,1]){X.fillStyle='#0a0a0e';X.beginPath();X.arc(d*6,-114,4.5,0,7);X.fill();glow(X,d*6,-114,9,eye+'cc');X.fillStyle=eye;X.beginPath();X.arc(d*6,-114,2,0,7);X.fill()}
  X.fillStyle='#4a4c56';poly(X,[-10,-108,10,-108,7,-98,0,-95,-7,-98],'#4a4c56')}
 if(B.st==='tophat'){X.fillStyle='#0c0a0e';X.fillRect(-18,-128,36,4);X.fillRect(-11,-152,22,25);X.fillStyle='#8a1a1a';X.fillRect(-11,-134,22,4)}
 if(B.st==='hood'||B.st==='master'){X.fillStyle=B.st==='master'?'#050405':'#1a2414';X.beginPath();X.moveTo(0,-142);X.bezierCurveTo(22,-140,24,-110,22,-92);X.lineTo(-22,-92);X.bezierCurveTo(-24,-110,-22,-140,0,-142);X.fill();X.fillStyle='#000';X.beginPath();X.ellipse(0,-112,12,14,0,0,7);X.fill();slit(X,0,-114,7,eye)}
 if(B.st==='helmet'){X.fillStyle='#e8b830';X.beginPath();X.arc(0,-122,16,3.14,0);X.fill();X.fillRect(-18,-123,36,4)}
 if(B.st==='chef'){X.fillStyle='#fff';X.beginPath();X.arc(-8,-136,9,0,7);X.arc(0,-142,10,0,7);X.arc(8,-136,9,0,7);X.fill();X.fillRect(-12,-132,24,8)}
 if(B.st==='pirate'){poly(X,[-24,-122,0,-142,24,-122,0,-128],'#111');X.fillStyle='#fff';X.beginPath();X.arc(0,-130,3,0,7);X.fill()}
 if(B.st==='master'){X.strokeStyle='#2a2a30';X.lineWidth=4;X.beginPath();X.moveTo(0,-98);X.bezierCurveTo(10,-70,40,-80,50,-40);X.stroke()}
 if(stun){X.fillStyle='#ffd23f';for(let i=0;i<4;i++){X.beginPath();X.arc(Math.cos(t*5+i*1.6)*20,-150+Math.sin(t*5+i*1.6)*4,3,0,7);X.fill()}}
 X.restore();
}
function drawWild(X,e){
 const m=MOUNTS[e.m];X.save();if(!e.caught&&Math.sin(G.t*4)>.6)glow(X,e.x+20,e.y+10,50,'rgba(255,230,120,.35)');drawMount(X,e.x+20,e.y+e.h,e.m,0,e.face,G.t*14);
 if(!e.caught){X.fillStyle='#ffd23f';X.font='800 12px "Baloo 2"';X.textAlign='center';X.fillText(e.hits+'/3',e.x+20,e.y-34)}X.restore();
}
function drawItem(X,e){
 const t=G.t;
 if(e.t==='o'){const s=Math.abs(Math.cos(t*3+e.x*.05));X.fillStyle='#ffd23f';X.beginPath();X.ellipse(e.x+8,e.y+10,7*s+1,9,0,0,7);X.fill();X.fillStyle='#fff6b0';X.fillRect(e.x+7,e.y+4,2*s,6)}
 else if(e.t==='*'){const y=e.y+Math.sin(t*3)*3;glow(X,e.x+14,y+14,34,'rgba(255,120,220,.45)');X.save();X.translate(e.x+14,y+14);X.rotate(Math.sin(t*2)*.12);X.fillStyle='#fff';rr(X,-14,-14,28,28,6);X.fill();const im=photoAt(e.si*7+G.lv.w*3);if(im){const s=22/Math.max(im.width,im.height);X.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s)}else{X.fillStyle='#ff7ad8';X.font='800 20px "Baloo 2"';X.textAlign='center';X.fillText('★',0,7)}X.restore()}
 else if(e.t==='k'){const gold=e.gold>=2;X.fillStyle=e.gold===3?'#ffd23f':gold?'#c9a030':e.gold===1?'#7a4ae0':'#8a5a2a';if(!e.open)glow(X,e.x+16,e.y+10,30,gold?'rgba(255,210,60,.4)':'rgba(255,200,120,.2)');rr(X,e.x+2,e.y+6,28,20,3);X.fill();X.fillStyle='rgba(0,0,0,.3)';X.fillRect(e.x+2,e.y+14,28,3);X.fillStyle='#e8c26a';X.fillRect(e.x+14,e.y+12,4,7);
  if(e.open){X.fillStyle='#2a1a10';X.fillRect(e.x+2,e.y,28,7)}else{X.fillStyle=X.fillStyle;rr(X,e.x+1,e.y,30,9,4);X.fill()}}
 else if(e.t==='K'){X.save();X.translate(e.x+16,e.y+16+Math.sin(t*3)*3);glow(X,0,0,24,'rgba(255,210,60,.5)');X.strokeStyle='#ffd23f';X.lineWidth=4;X.beginPath();X.arc(-6,0,6,0,7);X.moveTo(0,0);X.lineTo(12,0);X.lineTo(12,6);X.moveTo(7,0);X.lineTo(7,5);X.stroke();X.restore()}
 else if(e.t==='C'){X.fillStyle='#2a2028';X.fillRect(e.x+14,e.y+10,4,54);X.fillStyle=e.on?'#ffe08a':'#5a5058';rr(X,e.x+8,e.y,16,14,4);X.fill();if(e.on)glow(X,e.x+16,e.y+8,50,'rgba(255,220,140,.4)')}
 else if(e.t==='E'){glow(X,e.x+20,e.y+30,80,'rgba(255,210,130,.35)');X.fillStyle='#3a2414';rr(X,e.x,e.y,40,64,[20,20,0,0]);X.fill();X.fillStyle='#ffe0a0';rr(X,e.x+5,e.y+5,30,59,[16,16,0,0]);X.fill();X.fillStyle='rgba(255,255,255,.6)';X.font='800 11px "Baloo 2"';X.textAlign='center';X.fillStyle='#7a4a1a';X.fillText('SORTIE',e.x+20,e.y-6)}
 else if(e.t==='M'||e.t==='V'){X.fillStyle=WORLDS[G.lv.w-1].pal.blk;rr(X,e.x,e.y,e.w,e.h,4);X.fill();X.fillStyle='rgba(255,255,255,.2)';X.fillRect(e.x+3,e.y+2,e.w-6,2);X.fillStyle='#ffd23f';X.fillRect(e.x+e.w/2-6,e.y+5,12,3)}
 else if(e.t==='pu'){X.save();X.translate(e.x+12,e.y+12);glow(X,0,0,22,'rgba(255,255,255,.3)');X.font='20px serif';X.textAlign='center';X.textBaseline='middle';X.fillText({choco:'☕',cafe:'⚡',couette:'⭐',doudou:'🧸'}[e.k],0,1);X.restore()}
}

/* --- rendu complet --- */
function render(cv,X){
 const dpr=Math.min(2,window.devicePixelRatio||1),cw=cv.clientWidth,ch=cv.clientHeight;
 if(cv.width!==Math.round(cw*dpr)||cv.height!==Math.round(ch*dpr)){cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr)}
 const H=ROWS*TS;let sc=ch/H;if(cw/sc<13*TS)sc=cw/(13*TS);
 G.vw=cw/sc;const vh=ch/sc,offY=Math.max(0,vh-H);
 X.setTransform(dpr*sc,0,0,dpr*sc,0,0);X.imageSmoothingEnabled=true;
 const sx=G.shake>0?(Math.random()-.5)*12*G.shake*4:0,sy=G.shake>0?(Math.random()-.5)*10*G.shake*4:0;
 drawBG(X,G.lv,G.camX,G.vw,vh,offY);
 X.save();X.translate(-Math.round(G.camX)+sx,offY+sy);
 const T=tiles(G.lv.w),x0=Math.floor(G.camX/TS)-1,x1=Math.ceil((G.camX+G.vw)/TS)+1,rev=G.P.hero.pow==='glasses'||G.reveal>0;
 for(let y=0;y<ROWS;y++)for(let x=Math.max(0,x0);x<=Math.min(G.mapW-1,x1);x++){
  const c=G.map[y][x];if(c===' ')continue;let img=null;
  if(c==='#'){const up=y>0?G.map[y-1][x]:' ';img=(up==='#'||up==='I'||up==='x'||up==='t'||up==='T')?T['#']:T['#t']}
  else if(c==='f'){img=T['#'];X.drawImage(img,x*TS,y*TS,TS,TS);if(rev){X.fillStyle='rgba(120,220,255,'+(.25+.2*Math.sin(G.t*6))+')';X.fillRect(x*TS,y*TS,TS,TS)}continue}
  else if(c==='h'){if(rev)img=T['h'];else continue}
  else if(c==='g'){const s=grateSt(x);img=s===2?T['gO']:T['gC'];if(s===1&&Math.random()<.3)puff(x*TS+16,y*TS,'#b8a898',1,50,-50)}
  else img=T[c];
  if(img)X.drawImage(img,x*TS,y*TS,TS,TS);
 }
 for(const e of G.ents){if(e.dead&&e.t!=='k')continue;if(e.x+e.w<G.camX-80||e.x>G.camX+G.vw+80)continue;
  if(e.t==='boss')drawBoss(X,e);else if(e.t==='wild')drawWild(X,e);else if(e.hp!==undefined)drawEnemy(X,e);else drawItem(X,e)}
 // joueur
 const P=G.P;const blink=P.inv>0&&Math.sin(G.t*40)>0;
 if(!blink||G.over){
  const alpha=P.sh>0?.35:1;if(P.fx.couette>0)glow(X,P.x+10,P.y+10,50,'hsla('+(G.t*400%360)+',90%,70%,.5)');
  if(P.fx.shield>0){X.strokeStyle='rgba(150,220,255,.6)';X.lineWidth=2;X.beginPath();X.arc(P.x+10,P.y+10,34,0,7);X.stroke()}
  drawHero(X,P.x+P.w/2,P.y+P.h,{hid:P.hero.id,face:P.face,run:P.anim*1.6,air:!P.ground,atk:P.atk,weapon:S.wq,eq:S.eq[P.hero.id],t:G.t,roll:P.roll>0,alpha,mount:P.mount&&P.mount.on?P.mount:null});
 }
 if(G.swing){const s=G.swing;X.strokeStyle='rgba(255,255,255,.7)';X.lineWidth=4;X.beginPath();X.arc(s.x,s.y,40,s.f>0?-1.2:Math.PI-.6,s.f>0?.6:Math.PI+1.2);X.stroke()}
 if(G.beam){const b=G.beam,cx=P.x+10,cy=P.y+18;const g=X.createLinearGradient(cx,0,cx+b.f*150,0);g.addColorStop(0,'rgba(255,245,190,.7)');g.addColorStop(1,'rgba(255,245,190,0)');X.fillStyle=g;X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+b.f*150,cy-30);X.lineTo(cx+b.f*150,cy+30);X.fill()}
 for(const s of G.shots){X.save();X.translate(s.x,s.y);
  if(s.k==='suie'||s.k==='boss'){glow(X,0,0,s.r*2.2,s.k==='boss'?(s.col||'#f60')+'99':'rgba(255,90,30,.5)');X.fillStyle='#120c10';X.beginPath();X.arc(0,0,s.r,0,7);X.fill()}
  else if(s.k==='wave'){X.fillStyle='rgba(255,200,150,.8)';X.beginPath();X.ellipse(0,0,14,10,0,3.14,0);X.fill()}
  else if(s.bub){X.strokeStyle='rgba(255,170,240,.9)';X.fillStyle='rgba(255,170,240,.25)';X.lineWidth=2;X.beginPath();X.arc(0,0,s.r,0,7);X.fill();X.stroke()}
  else if(s.k==='tartine'){X.rotate(G.t*20);X.fillStyle='#e7a95a';rr(X,-8,-8,16,16,4);X.fill();X.fillStyle='#f6d6a0';rr(X,-5,-5,10,10,3);X.fill()}
  else if(s.k==='chaussette'){X.rotate(G.t*12);X.fillStyle='#f1eee6';rr(X,-4,-7,8,14,3);X.fill();X.fillStyle='#e94f64';X.fillRect(-4,-5,8,3)}
  else if(s.k==='tong'){X.shadowColor='#ffd23f';X.shadowBlur=12;X.fillStyle='#ffd23f';X.beginPath();X.ellipse(0,0,9,5,0,0,7);X.fill()}
  else{X.fillStyle='#6ac8ff';X.beginPath();X.arc(0,0,4,0,7);X.fill();X.fillStyle='rgba(106,200,255,.4)';X.fillRect(-Math.sign(s.vx)*12,-2,Math.sign(s.vx)*10,4)}
  X.restore()}
 if(G.bolts)for(const b of G.bolts){X.strokeStyle='#fff8a0';X.lineWidth=3;X.shadowColor='#ffe14a';X.shadowBlur=12;X.beginPath();X.moveTo(b.x1,b.y1);for(let i=1;i<6;i++)X.lineTo(b.x1+(b.x2-b.x1)*i/6+(Math.random()-.5)*20,b.y1+(b.y2-b.y1)*i/6);X.lineTo(b.x2,b.y2);X.stroke();X.shadowBlur=0}
 for(const p of G.parts){X.globalAlpha=Math.max(0,p.life/p.max);X.fillStyle=p.col;X.fillRect(p.x-p.r/2,p.y-p.r/2,p.r,p.r)}X.globalAlpha=1;
 X.font='800 14px "Baloo 2",sans-serif';X.textAlign='center';for(const t of G.texts){X.globalAlpha=Math.min(1,t.life*2);X.fillStyle='#000a';X.fillText(t.t,t.x+11,t.y+1);X.fillStyle=t.col;X.fillText(t.t,t.x+10,t.y)}X.globalAlpha=1;
 X.restore();
 // ombre / lumière
 if(G.dark||G.room>=0){const px=P.x+10-G.camX,py=P.y+offY;const g=X.createRadialGradient(px,py,40,px,py,G.room>=0?420:300);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,G.room>=0?'rgba(0,0,0,.55)':'rgba(4,2,8,.78)');X.fillStyle=g;X.fillRect(0,0,G.vw,vh)}
 if(WORLDS[G.lv.w-1].bg==='snow'&&G.room<0){X.fillStyle='rgba(255,255,255,.8)';for(let k=0;k<70;k++){const x=((k*97+G.t*(20+k%5*8)-G.camX*.3)%G.vw+G.vw)%G.vw,y=(k*61+G.t*(40+k%7*10))%vh;X.fillRect(x,y,2+k%2,2+k%2)}}
 const vg=X.createRadialGradient(G.vw/2,vh/2,vh*.35,G.vw/2,vh/2,G.vw*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');X.fillStyle=vg;X.fillRect(0,0,G.vw,vh);
 if(G.flash>0){X.fillStyle='rgba(255,255,255,'+Math.min(.8,G.flash)+')';X.fillRect(0,0,G.vw,vh)}
 if(G.over>0){X.fillStyle='rgba(10,0,8,'+Math.min(.8,(1.6-G.over)*1.2)+')';X.fillRect(0,0,G.vw,vh);X.fillStyle='#ff6a6a';X.font='900 34px "Baloo 2"';X.textAlign='center';X.fillText('K.O.',G.vw/2,vh/2);X.fillStyle='#fff';X.font='600 15px "Baloo 2"';X.fillText('Retour au dernier point de passage',G.vw/2,vh/2+26)}
 hud(X,G.vw,vh,offY);
}
function hud(X,vw,vh,offY){
 const P=G.P;X.save();X.textAlign='left';const y0=Math.max(8,offY*0+8);
 X.fillStyle='rgba(10,6,16,.6)';rr(X,8,y0,Math.max(150,S.maxHp*22+96),30,10);X.fill();
 for(let i=0;i<S.maxHp;i++){X.fillStyle=i<P.hp?'#ff4a6a':'rgba(255,255,255,.18)';X.font='18px sans-serif';X.fillText('♥',16+i*20,y0+22)}
 X.fillStyle='#ffd23f';X.font='800 16px "Baloo 2"';X.fillText('● '+G.coins,22+S.maxHp*20,y0+21);
 const sx=vw-104;X.fillStyle='rgba(10,6,16,.6)';rr(X,sx,y0,96,30,10);X.fill();
 for(let i=0;i<3;i++){const got=G.st[i]||G.prevSt[i];X.fillStyle=G.st[i]?'#ff7ad8':got?'rgba(255,122,216,.45)':'rgba(255,255,255,.16)';X.font='20px sans-serif';X.fillText('★',sx+10+i*28,y0+23)}
 if(G.key){X.fillStyle='#ffd23f';X.font='16px sans-serif';X.fillText('🗝',sx-26,y0+22)}
 const W=WEAP[S.wq];X.fillStyle='rgba(10,6,16,.6)';rr(X,8,y0+36,130,22,8);X.fill();X.fillStyle=RCOL[W.r];X.font='700 12px "Baloo 2"';X.fillText(W.n,16,y0+51);
 if(P.fx.cafe>0||P.fx.couette>0){X.fillStyle='#fff';X.fillText((P.fx.cafe>0?'⚡ ':'')+(P.fx.couette>0?'⭐ ':''),146,y0+51)}
 if(G.boss&&!G.boss.dead&&G.boss.st!=='intro'){const b=G.boss,bw=Math.min(360,vw-60),bx=(vw-bw)/2,by=vh-26;X.fillStyle='rgba(10,0,6,.75)';rr(X,bx-6,by-22,bw+12,34,8);X.fill();X.fillStyle='#f0e2c0';X.font='800 13px "Baloo 2"';X.textAlign='center';X.fillText(b.B.n,vw/2,by-8);X.fillStyle='#2a1218';X.fillRect(bx,by-2,bw,8);X.fillStyle=b.st==='stun'?'#fff':'#ff3a2a';X.fillRect(bx,by-2,bw*Math.max(0,b.hp)/b.max,8)}
 if(G.boss&&G.boss.st==='intro'){X.textAlign='center';X.fillStyle='rgba(0,0,0,.6)';X.fillRect(0,vh/2-40,vw,70);X.fillStyle='#ff5a4a';X.font='900 30px "Baloo 2"';X.fillText(G.boss.B.n,vw/2,vh/2+2);X.fillStyle='#e8c26a';X.font='600 14px "Baloo 2"';X.fillText('Frappe-le quand il est sonné',vw/2,vh/2+22)}
 else if(G.msg&&G.msg.tm>0){X.globalAlpha=Math.min(1,G.msg.tm);X.textAlign='center';X.fillStyle='#000a';X.fillRect(0,vh*.28,vw,60);X.fillStyle='#ffd23f';X.font='900 26px "Baloo 2"';X.fillText(G.msg.t,vw/2,vh*.28+30);X.fillStyle='#fff';X.font='600 14px "Baloo 2"';X.fillText(G.msg.s,vw/2,vh*.28+50)}
 X.restore();
}
/* ---------- son ---------- */
const hasAU=()=>typeof AU!=='undefined'&&AU.ctx&&!AU.cfg.mute&&AU.cfg.sfx>0;
function sfxA(n){if(!hasAU())return;const t=AU.ctx.currentTime,o=AU.sfx;try{switch(n){
 case 'jump':osc('square',300,t,.12,o,.05,.005,620);break;
 case 'jump2':osc('square',420,t,.12,o,.05,.005,900);break;
 case 'coin':osc('square',988,t,.05,o,.05,.002);osc('square',1319,t+.05,.18,o,.05,.002);break;
 case 'stomp':osc('square',220,t,.1,o,.08,.003,70);noise(t,.08,o,.08,'lowpass',600);break;
 case 'hurt':osc('sawtooth',300,t,.3,o,.1,.005,90);break;
 case 'ko':osc('triangle',400,t,.9,o,.15,.01,60);break;
 case 'bump':osc('square',140,t,.07,o,.08,.002,90);break;
 case 'break':noise(t,.2,o,.18,'lowpass',1400,1,300);break;
 case 'pow':osc('triangle',523,t,.1,o,.1);osc('triangle',784,t+.08,.18,o,.1);break;
 case 'powerup':[523,659,784,1047,1319].forEach((f,i)=>osc('triangle',f,t+i*.06,.12,o,.08));break;
 case 'sticker':[784,988,1175,1568].forEach((f,i)=>osc('sine',f,t+i*.07,.3,o,.12));break;
 case 'chest':[392,523,659,784,1047].forEach((f,i)=>osc('triangle',f,t+i*.08,.3,o,.1));noise(t,.4,o,.05,'highpass',4000);break;
 case 'check':osc('sine',660,t,.2,o,.12);osc('sine',990,t+.1,.3,o,.12);break;
 case 'win':case 'fanfare':[523,659,784,1047,784,1047,1319].forEach((f,i)=>osc('triangle',f,t+i*.11,i>4?.5:.14,o,.12));break;
 case 'pipe':osc('square',500,t,.25,o,.06,.005,120);break;
 case 'spring':osc('sine',200,t,.3,o,.15,.005,900);break;
 case 'slam':osc('sine',90,t,.4,o,.3,.003,40);noise(t,.3,o,.15,'lowpass',400);break;
 case 'roll':noise(t,.25,o,.08,'bandpass',800,1,2400);break;
 case 'shadow':osc('sine',600,t,.4,o,.08,.01,150);break;
 case 'swing':noise(t,.12,o,.12,'bandpass',1800,1.5,600);break;
 case 'throw':noise(t,.1,o,.08,'bandpass',2400,1,900);break;
 case 'squirt':noise(t,.08,o,.07,'highpass',3000);break;
 case 'bubble':osc('sine',400,t,.15,o,.1,.005,1200);break;
 case 'beam':osc('sine',1400,t,.2,o,.06,.005,900);break;
 case 'gust':noise(t,.35,o,.12,'bandpass',600,.8,2000);break;
 case 'hit':osc('square',260,t,.06,o,.07,.002,180);break;
 case 'clang':osc('square',1200,t,.08,o,.05,.001,800);osc('triangle',1800,t,.2,o,.04);break;
 case 'growl':osc('sawtooth',90,t,.35,o,.06,.02,70);break;
 case 'alarm':osc('square',880,t,.12,o,.05);osc('square',660,t+.14,.12,o,.05);break;
 case 'cannon':osc('sine',160,t,.2,o,.15,.003,60);noise(t,.15,o,.08,'lowpass',800);break;
 case 'drop':osc('sine',800,t,.3,o,.05,.005,200);break;
 case 'ghost':osc('sine',300,t,.4,o,.06,.05,600);break;
 case 'zap':noise(t,.25,o,.2,'highpass',2000);osc('sawtooth',80,t,.2,o,.1);break;
 case 'shield':osc('sine',900,t,.3,o,.1,.005,400);break;
 case 'suck':noise(t,2.4,o,.08,'bandpass',300,1,1600);break;
 case 'bosshit':osc('square',180,t,.15,o,.12,.002,90);noise(t,.15,o,.1,'lowpass',1200);break;
 case 'bossdie':for(let i=0;i<6;i++)noise(t+i*.15,.4,o,.18,'lowpass',900-i*100);[392,523,659,784,1047].forEach((f,i)=>osc('triangle',f,t+1+i*.12,.4,o,.12));break;
 case 'click':osc('sine',700,t,.05,o,.06);break;
}}catch(e){}}
function musicFor(k){if(typeof TRACKS==='undefined'||typeof music!=='function')return;
 if(!TRACKS.adv_boss){WORLDS.forEach((W,i)=>{TRACKS['adv_w'+(i+1)]={ch:W.mus.ch,kick:i===7?[0,6,8,14]:[0,10],snare:[4,12],mel:.3,scale:W.mus.ch[0].map(n=>n+12).concat([W.mus.ch[0][0]+24])}});
  TRACKS.adv_boss={ch:[[45,48,52,55],[44,47,50,53],[41,45,48,52],[43,47,50,53]],kick:[0,3,8,11],snare:[4,12],mel:.45,scale:[69,72,74,76,79]};
  TRACKS.adv_salon={ch:[[53,57,60,64],[50,53,57,60],[55,58,62,65],[48,52,55,59]],kick:[0],snare:[8],mel:.2,scale:[72,74,77,79,81]}}
 if(k==='boss')music('adv_boss',96);else if(k==='salon')music('adv_salon',62);else{const w=+k.slice(1);music('adv_'+k,WORLDS[w-1].mus.t)}}

/* ---------- interface ---------- */
let root,cv,cx,raf=0,last=0,acc=0,screen='salon',curW=1,salonCv=null;
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CSS=`
#adv{position:fixed;inset:0;z-index:60;background:#0b0710;color:#f3eaff;font-family:"Baloo 2",system-ui,sans-serif;overflow:hidden;-webkit-user-select:none;user-select:none;touch-action:none}
#adv button{font:inherit;color:inherit;border:0;cursor:pointer}
#adv .scr{position:absolute;inset:0;display:none;flex-direction:column;overflow:auto;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}
#adv .scr.on{display:flex}
#adv .top{display:flex;align-items:center;gap:10px;margin-bottom:8px}
#adv .top h2{margin:0;font-size:24px;flex:1;color:#e8c26a;line-height:1.1}
#adv .bk{width:42px;height:42px;border-radius:14px;background:#ffffff14;font-size:20px;flex:none}
#adv .pill{background:#ffffff14;border-radius:99px;padding:3px 12px;font-weight:800;font-size:15px;white-space:nowrap}
#adv .btn{background:linear-gradient(#ffcf4a,#e8a020);color:#2a1606!important;font-weight:800;border-radius:16px;padding:12px 18px;font-size:18px;box-shadow:0 4px 0 #8a5a10}
#adv .btn:active{transform:translateY(2px);box-shadow:0 2px 0 #8a5a10}
#adv .btn2{background:#ffffff16;border-radius:14px;padding:10px 14px;font-weight:700}
#adv .btn[disabled],#adv .btn2[disabled]{opacity:.4;pointer-events:none}
#adv .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
#adv .card{background:linear-gradient(#24162e,#170f1e);border:2px solid #3a2a48;border-radius:16px;padding:10px;text-align:center;position:relative}
#adv .card.sel{border-color:#ffd23f;box-shadow:0 0 0 2px #ffd23f55}
#adv .card.lock{opacity:.45}
#adv .card h4{margin:4px 0 0;font-size:16px;line-height:1.15}
#adv .card p{margin:2px 0 0;font-size:12.5px;opacity:.8;line-height:1.25}
#adv .r0{border-color:#6a6478}#adv .r1{border-color:#3a7ae0;box-shadow:0 0 12px #3a7ae044}#adv .r2{border-color:#a04aff;box-shadow:0 0 16px #a04aff55}#adv .r3{border-color:#ffc93a;box-shadow:0 0 24px #ffc93a77;background:linear-gradient(#4a3410,#1e140a)}
#adv .rt{font-size:11px;font-weight:800;border-radius:99px;padding:1px 8px;display:inline-block}
#adv canvas.pv{width:100%;height:auto;display:block;border-radius:10px}
#adv #salon-cv{position:absolute;inset:0;width:100%;height:100%}
#adv .salon-ui{position:relative;z-index:1;display:flex;flex-direction:column;height:100%;pointer-events:none}
#adv .salon-ui>*{pointer-events:auto}
#adv .menu{margin-top:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#adv .menu button{background:rgba(20,10,26,.82);border:1px solid #ffffff22;border-radius:16px;padding:10px 6px;font-weight:800;font-size:15px;backdrop-filter:blur(4px)}
#adv .menu button b{display:block;font-size:22px}
#adv .menu .play{grid-column:1/-1;background:linear-gradient(#ffcf4a,#e8a020);color:#2a1606;font-size:20px;box-shadow:0 4px 0 #8a5a10}
#adv .wtabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}
#adv .wtabs button{flex:none;min-width:44px;height:40px;border-radius:12px;background:#ffffff12;font-weight:800}
#adv .wtabs button.on{background:#ffd23f;color:#2a1606}
#adv .wtabs button.lock{opacity:.35}
#adv .wbox{border-radius:20px;padding:12px;margin-top:6px;flex:1;display:flex;flex-direction:column}
#adv .nodes{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px;margin-top:10px}
#adv .node{border-radius:16px;padding:10px 4px;background:rgba(10,5,14,.6);border:2px solid #ffffff22;font-weight:800;font-size:18px}
#adv .node small{display:block;font-size:12px;font-weight:600;opacity:.85}
#adv .node.dn{border-color:#4ee0a0}#adv .node.bs{border-color:#ff4a4a;background:rgba(60,0,10,.6)}#adv .node.sc{border-color:#ff7ad8;background:rgba(60,0,50,.5)}
#adv .node[disabled]{opacity:.35}
#adv #play{padding:0;display:none;background:#000}
#adv #play.on{display:grid}
#adv #play{grid-template-areas:"g" "c";grid-template-rows:1fr auto}
#adv #gcv{grid-area:g;width:100%;height:100%;display:block;touch-action:none}
#adv .ctl{grid-area:c;display:flex;justify-content:space-between;align-items:center;padding:10px max(14px,env(safe-area-inset-left)) max(14px,env(safe-area-inset-bottom));background:#0b0710;gap:10px}
@media (orientation:landscape){#adv #play{grid-template-areas:"l g r";grid-template-columns:auto 1fr auto;grid-template-rows:1fr}#adv .ctl{display:contents}#adv .pad{grid-area:l;align-self:end;padding:0 6px max(14px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))}#adv .acts{grid-area:r;align-self:end;padding:0 max(10px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) 6px}}
#adv .pad{display:grid;grid-template-columns:repeat(3,58px);grid-template-rows:58px 58px;gap:6px}
#adv .pad b,#adv .acts b{display:flex;align-items:center;justify-content:center;border-radius:18px;background:#ffffff16;border:1px solid #ffffff22;font-size:24px;touch-action:none}
#adv .pad b.on,#adv .acts b.on{background:#ffd23f55}
#adv .pad .l{grid-column:1;grid-row:2}#adv .pad .r{grid-column:3;grid-row:2}#adv .pad .d{grid-column:2;grid-row:2}#adv .pad .u{grid-column:2;grid-row:1;visibility:hidden}
#adv .acts{display:grid;grid-template-columns:62px 74px;grid-template-rows:62px 74px;gap:8px}
#adv .acts .j{grid-column:2;grid-row:2;background:#ffd23f33;border-color:#ffd23f88;font-size:16px;font-weight:800;border-radius:50%}
#adv .acts .a{grid-column:1;grid-row:2;font-size:14px;font-weight:800;border-radius:50%}
#adv .acts .p{grid-column:2;grid-row:1;font-size:13px;font-weight:800;border-radius:50%}
#adv .pz{position:absolute;top:max(8px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:40px;height:34px;border-radius:12px;background:rgba(10,6,16,.6);font-size:16px;z-index:3}
#adv .ov{position:absolute;inset:0;background:rgba(6,2,10,.82);display:none;align-items:center;justify-content:center;z-index:5;padding:16px}
#adv .ov.on{display:flex}
#adv .box{background:linear-gradient(#2a1a34,#160e1c);border:2px solid #4a3458;border-radius:22px;padding:18px;max-width:460px;width:100%;text-align:center;max-height:100%;overflow:auto}
#adv .box h3{margin:0 0 6px;font-size:24px;color:#e8c26a}
#adv .loot{animation:pop .5s cubic-bezier(.2,1.6,.4,1)}
@keyframes pop{from{transform:scale(.3);opacity:0}}
#adv .toastA{position:absolute;left:50%;top:60px;transform:translateX(-50%);background:#1a1020ee;border:2px solid #ffd23f;border-radius:16px;padding:8px 14px;font-weight:800;z-index:6;display:none;text-align:center}
#adv .rot{display:none}
`;
function ui(){
 if(root)return;
 const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
 root=el(`<div id="adv">
 <div class="scr" id="a-salon"><canvas id="salon-cv"></canvas><div class="salon-ui">
  <div class="top"><button class="bk" data-q>✕</button><h2 id="a-title"></h2><span class="pill" id="a-coins"></span></div>
  <div class="menu"><button class="play" data-go="map">▶ Jouer</button><button data-go="heroes"><b>🧑</b>Héros</button><button data-go="gear"><b>🛡</b>Arsenal</button><button data-go="mounts"><b>🐾</b>Montures</button><button data-go="ward"><b>👑</b>Tenues</button><button data-go="album"><b>★</b>Album</button><button data-go="shop"><b>🪙</b>Boutique</button></div></div></div>
 <div class="scr" id="a-map"><div class="top"><button class="bk" data-go="salon">←</button><h2>Carte du monde</h2><span class="pill" id="m-st"></span></div><div class="wtabs" id="m-tabs"></div><div class="wbox" id="m-box"></div></div>
 <div class="scr" id="a-heroes"><div class="top"><button class="bk" data-go="salon">←</button><h2>Héros</h2></div><div class="grid" id="h-grid"></div></div>
 <div class="scr" id="a-ward"><div class="top"><button class="bk" data-go="salon">←</button><h2>Tenues</h2><span class="pill" id="w-n"></span></div><canvas class="pv" id="w-pv" width="600" height="300" style="max-width:340px;margin:0 auto 8px"></canvas><div class="wtabs" id="w-tabs"></div><div class="grid" id="w-grid" style="margin-top:8px"></div></div>
 <div class="scr" id="a-gear"><div class="top"><button class="bk" data-go="salon">←</button><h2>Arsenal</h2><span class="pill" id="g-c"></span></div><div class="grid" id="g-grid"></div></div>
 <div class="scr" id="a-mounts"><div class="top"><button class="bk" data-go="salon">←</button><h2>Montures</h2><span class="pill" id="mo-os"></span></div><div class="grid" id="mo-grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))"></div></div>
 <div class="scr" id="a-album"><div class="top"><button class="bk" data-go="salon">←</button><h2>Album</h2><span class="pill" id="al-n"></span></div><div id="al-box"></div></div>
 <div class="scr" id="a-shop"><div class="top"><button class="bk" data-go="salon">←</button><h2>Boutique</h2><span class="pill" id="s-c"></span></div><div class="grid" id="s-grid"></div></div>
 <div class="scr" id="play"><canvas id="gcv"></canvas><button class="pz" id="pz">❚❚</button>
  <div class="ctl"><div class="pad"><b class="u" data-k="u">▲</b><b class="l" data-k="l">◀</b><b class="d" data-k="d">▼</b><b class="r" data-k="r">▶</b></div>
  <div class="acts"><b class="p" data-k="p">POUV.</b><b class="a" data-k="a">ARME</b><b class="j" data-k="j">SAUT</b></div></div></div>
 <div class="ov" id="a-ov"><div class="box" id="a-box"></div></div>
 <div class="toastA" id="a-toast"></div>
</div>`);
 document.body.appendChild(root);
 cv=root.querySelector('#gcv');cx=cv.getContext('2d');
 root.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){sfxA('click');go(b.dataset.go)}if(e.target.closest('[data-q]'))quit()});
 root.querySelector('#pz').onclick=()=>pause(true);
 // commandes tactiles : on suit chaque doigt pour pouvoir glisser d'une touche à l'autre
 const fingers=new Map();
 const keyAt=(x,y)=>{const t=document.elementFromPoint(x,y);return t&&t.dataset&&t.dataset.k&&root.contains(t)?t.dataset.k:null};
 const sync=()=>{for(const k of['l','r','d','u','j','a','p'])IN[k]=0;for(const k of fingers.values())if(k)IN[k]=1;root.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',!!IN[b.dataset.k]))};
 const ctl=root.querySelector('#play');
 ctl.addEventListener('pointerdown',e=>{const k=keyAt(e.clientX,e.clientY);if(!k)return;e.preventDefault();fingers.set(e.pointerId,k);try{e.target.releasePointerCapture(e.pointerId)}catch(_){}sync()});
 ctl.addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;const k=keyAt(e.clientX,e.clientY);const was=fingers.get(e.pointerId);if(k&&k!==was&&('lrd'.includes(k)===('lrd'.includes(was))))fingers.set(e.pointerId,k);sync()});
 for(const ev of['pointerup','pointercancel'])ctl.addEventListener(ev,e=>{fingers.delete(e.pointerId);sync()});
 ctl.addEventListener('contextmenu',e=>e.preventDefault());
 const KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowDown:'d',KeyS:'d',ArrowUp:'j',KeyW:'j',Space:'j',KeyZ:'j',KeyX:'a',KeyJ:'a',KeyC:'p',KeyK:'p',ShiftLeft:'p'};
 addEventListener('keydown',e=>{if(!root.classList.contains('show'))return;const k=KM[e.code];if(k&&screen==='play'){IN[k]=1;e.preventDefault()}if(e.code==='Escape'&&screen==='play')pause(!G.paused)});
 addEventListener('keyup',e=>{const k=KM[e.code];if(k)IN[k]=0});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&screen==='play'&&G&&!G.paused)pause(true)});
}
function atoast(t,ms=2200){const d=root.querySelector('#a-toast');d.innerHTML=t;d.style.display='block';clearTimeout(atoast.t);atoast.t=setTimeout(()=>d.style.display='none',ms)}
function go(s){
 screen=s;root.querySelectorAll('.scr').forEach(x=>x.classList.toggle('on',x.id===(s==='play'?'play':'a-'+s)));
 if(s!=='play'){cancelAnimationFrame(raf);raf=0;G&&(G.paused=true)}
 ({salon:showSalon,map:showMap,heroes:showHeroes,ward:showWard,gear:showGear,mounts:showMounts,album:showAlbum,shop:showShop}[s]||(()=>{}))();
 if(s!=='play'&&s!=='salon'&&s!=='map')musicFor('salon');
}
function quit(){cancelAnimationFrame(raf);raf=0;G=null;root.classList.remove('show');root.style.display='none';if(typeof window.advExit==='function')window.advExit()}

/* --- Salon --- */
function showSalon(){
 musicFor('salon');root.querySelector('#a-title').textContent=N.salon;root.querySelector('#a-coins').textContent='● '+S.coins+'   🦴 '+S.os;
 const c=root.querySelector('#salon-cv'),X=c.getContext('2d');let t0=performance.now();
 const loop=()=>{if(screen!=='salon'||!root.classList.contains('show'))return;const dpr=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}X.setTransform(dpr,0,0,dpr,0,0);drawSalon(X,w,h,(performance.now()-t0)/1000);salonCv=requestAnimationFrame(loop)};
 cancelAnimationFrame(salonCv);loop();
}
function drawSalon(X,w,h,t){
 const g=X.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2a1620');g.addColorStop(1,'#140a10');X.fillStyle=g;X.fillRect(0,0,w,h);
 for(let x=0;x<w;x+=36){X.fillStyle='rgba(255,255,255,.03)';X.fillRect(x,0,16,h*.72)}
 const fl=h*.72;X.fillStyle='#3a2216';X.fillRect(0,fl,w,h-fl);for(let x=0;x<w;x+=70){X.fillStyle='rgba(0,0,0,.25)';X.fillRect(x,fl,2,h-fl)}
 X.fillStyle='#6a1a24';X.beginPath();X.ellipse(w/2,fl+40,w*.42,26,0,0,7);X.fill();X.strokeStyle='#e8c26a55';X.lineWidth=2;X.beginPath();X.ellipse(w/2,fl+40,w*.38,20,0,0,7);X.stroke();
 // cheminée
 const fw=Math.min(300,w*.55),fx=w/2-fw/2,fy=fl-fw*.72;
 X.fillStyle='#4a3a36';X.fillRect(fx,fy,fw,fw*.72);X.fillStyle='#5a4a44';X.fillRect(fx-16,fy-14,fw+32,18);
 X.fillStyle='#0c0606';rr(X,fx+fw*.2,fy+fw*.22,fw*.6,fw*.5,[fw*.3,fw*.3,0,0]);X.fill();
 glow(X,w/2,fl-10,fw*.9,'rgba(255,140,50,'+(.3+.05*Math.sin(t*7))+')');
 for(let i=0;i<9;i++){const fx2=w/2-fw*.22+i*fw*.055,fh=fw*(.16+.08*Math.sin(t*8+i*1.7));const fg=X.createLinearGradient(0,fl-fh,0,fl);fg.addColorStop(0,'rgba(255,220,80,0)');fg.addColorStop(.4,'#ffb030');fg.addColorStop(1,'#ff5a1a');X.fillStyle=fg;X.beginPath();X.ellipse(fx2,fl-fh/2-4,fw*.04,fh/2,0,0,7);X.fill()}
 X.fillStyle='#2a1a10';X.fillRect(w/2-fw*.22,fl-8,fw*.44,8);
 // trophées des boss
 for(let i=0;i<8;i++){const tx=fx-6+i*(fw+12)/8+fw/16,ty=fy-18;if(i<S.boss){X.fillStyle='#ffd23f';X.beginPath();X.moveTo(tx-7,ty-16);X.lineTo(tx+7,ty-16);X.lineTo(tx+4,ty-6);X.lineTo(tx-4,ty-6);X.fill();X.fillRect(tx-1.5,ty-6,3,4);X.fillRect(tx-5,ty-2,10,2)}else{X.fillStyle='rgba(255,255,255,.08)';X.fillRect(tx-5,ty-12,10,10)}}
 // cadres : un par monde, rempli selon les autocollants
 for(let i=0;i<4;i++){const side=i<2?-1:1,k=i%2;const cxp=w/2+side*(fw/2+40+k*(Math.min(110,w*.18)));const fwid=Math.min(80,w*.15);const n=wStickers(i*2+1)+wStickers(i*2+2);
  X.save();X.globalAlpha=n?1:.35;frame(X,cxp-fwid/2,fy-10+k*30,fwid,fwid*.8,i*9+3,n>=36?'#ffd23f':'#8a6a3a');X.restore()}
 // guirlande
 X.strokeStyle='rgba(255,220,150,.4)';X.lineWidth=1;X.beginPath();X.moveTo(0,40);X.quadraticCurveTo(w/2,90,w,40);X.stroke();for(let b=0;b<16;b++){const bx=b*w/15,by=40+Math.sin(b/15*3.14)*48;glow(X,bx,by,9,['rgba(255,200,90,.8)','rgba(255,120,160,.7)','rgba(140,200,255,.7)'][b%3])}
 // héros devant le feu
 const H=heroDef(S.hero);const s=Math.min(1.8,h/360);X.save();X.translate(w/2-fw*.75,fl+30);X.scale(s,s);drawHero(X,0,0,{hid:H.id,face:1,run:0,eq:S.eq[H.id],t,mount:S.mount&&S.mounts[S.mount]?{id:S.mount,tier:S.mounts[S.mount].tier}:null});X.restore();
 if(S.caught.v||S.caught.g){X.save();X.translate(w/2+fw*.75,fl+30);X.scale(s,s);const m=S.mount==='v'?'g':'v';if(S.mounts[m])drawMount(X,0,0,m,S.mounts[m].tier,-1,0);X.restore()}
 const vg=X.createRadialGradient(w/2,h*.6,h*.2,w/2,h*.5,w*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.6)');X.fillStyle=vg;X.fillRect(0,0,w,h);
}

/* --- Carte --- */
function maxWorld(){let m=1;for(let w=2;w<=8;w++)if(done(w-1,'B'))m=w;return m}
function showMap(){
 const mw=maxWorld();if(curW>mw)curW=mw;
 root.querySelector('#m-st').textContent='★ '+totStickers()+' / 144';
 const tabs=root.querySelector('#m-tabs');tabs.innerHTML='';
 WORLDS.forEach((W,i)=>{const b=document.createElement('button');b.textContent=i+1;b.className=(i+1===curW?'on':'')+(i+1>mw?' lock':'');b.onclick=()=>{if(i+1>mw){atoast('Bats le boss du Monde '+i+' pour ouvrir ce monde');return}sfxA('click');curW=i+1;showMap()};tabs.appendChild(b)});
 const W=WORLDS[curW-1],box=root.querySelector('#m-box');const wn=curW===7?N.w7:W.n;
 box.style.background=`linear-gradient(160deg,${W.sky[1]}cc,${W.sky[0]})`;
 box.innerHTML=`<div style="font-size:22px;font-weight:800">Monde ${curW} · ${esc(wn)}</div><div style="opacity:.85;font-size:14px">${esc(W.d)}</div><div style="font-size:13px;margin-top:2px">★ ${wStickers(curW)} / 18 ${S.keys[curW]?' · 🗝 clé trouvée':''}</div><div class="nodes"></div>`;
 const nodes=box.querySelector('.nodes');
 for(const l of levelsOf(curW)){
  const u=unlocked(curW,l),d=S.done[lid(curW,l)],b=document.createElement('button');
  const isB=l==='B',isS=typeof l==='string'&&!isB;b.className='node'+(d?' dn':'')+(isB?' bs':'')+(isS?' sc':'');b.disabled=!u&&!isS;
  const label=isB?'☠ Boss':isS?(u?'✦ Secret':'?'):curW+'-'+l;
  const sub=isB?(d?'Vaincu':BOSSES[curW-1].n):isS?(u?(l==='S1'&&(curW===2||curW===3)?'Monture sauvage !':'Coffre rare'):(l==='S1'?'Trouve la clé (niv. 3)':'18 ★ du monde')):(d?'★'.repeat(d.st.filter(Boolean).length)+'☆'.repeat(3-d.st.filter(Boolean).length):(u?'Nouveau':'🔒'));
  b.innerHTML=label+'<small>'+sub+'</small>';
  b.onclick=()=>{if(!u){atoast(isS?(l==='S1'?'La clé est cachée dans un tunnel du niveau '+curW+'-3':'Trouve les 18 autocollants du monde'):'Termine le niveau précédent');return}sfxA('click');play(curW,l)};
  nodes.appendChild(b);
 }
}
function play(w,l){
 startLevel(w,l);go('play');G.paused=false;last=performance.now();acc=0;cancelAnimationFrame(raf);
 for(const k in IN)IN[k]=0;
 const loop=(now)=>{raf=requestAnimationFrame(loop);let dt=Math.min(.1,(now-last)/1000);last=now;if(!G)return;if(!G.paused){acc+=dt;while(acc>=1/120){step(1/120);acc-=1/120;if(!G||screen!=='play')return}}render(cv,cx)};
 raf=requestAnimationFrame(loop);
}
function pause(on){
 if(!G)return;G.paused=on;const ov=root.querySelector('#a-ov');
 if(!on){ov.classList.remove('on');last=performance.now();return}
 const id=lid(G.lv.w,G.lv.l);
 root.querySelector('#a-box').innerHTML=`<h3>Pause</h3><div style="opacity:.8;margin-bottom:12px">${esc(G.lv.name)} · ${esc(G.msg.s)}</div>
 <div style="display:grid;gap:10px"><button class="btn" id="p-res">Reprendre</button><button class="btn2" id="p-rst">Recommencer le niveau</button><button class="btn2" id="p-out">Quitter le niveau</button>
 <div style="font-size:13px;opacity:.7;margin-top:6px">Commandes clavier : flèches, Espace (saut), X (arme), C (pouvoir), ▼ (tunnel / écrasement)</div></div>`;
 ov.classList.add('on');
 root.querySelector('#p-res').onclick=()=>pause(false);
 root.querySelector('#p-rst').onclick=()=>{ov.classList.remove('on');play(G.lv.w,G.lv.l)};
 root.querySelector('#p-out').onclick=()=>{ov.classList.remove('on');G=null;go('map')};
}
function showLoot(it){atoast(`<span class="rt" style="background:${RCOL[it.r]};color:#1a1020">${RAR[it.r]}</span><br>${esc(it.n)}`,2400)}

/* --- fin de niveau --- */
function finishLevel(){
 const lv=G.lv,id=lid(lv.w,lv.l),prev=S.done[id],first=!prev;
 const st=[0,1,2].map(i=>G.st[i]||(prev?prev.st[i]:0));
 const newSt=[0,1,2].filter(i=>G.st[i]&&!(prev&&prev.st[i])).length;
 S.done[id]={st,t:prev?Math.min(prev.t,G.time):G.time};
 S.coins+=G.coins;S.os+=G.os+(first?2:0);
 const rewards=[];
 for(const it of G.loot){if(it.id){if(!S.cos.includes(it.id))S.cos.push(it.id)}else S.coins+=it.coins}
 if(G.key&&!S.keys[lv.w]){S.keys[lv.w]=1;rewards.push('🗝 Le niveau secret du Monde '+lv.w+' est ouvert !')}
 if(G.caught&&!S.caught[G.caught]){S.caught[G.caught]=1;S.mounts[G.caught]={tier:0};if(!S.mount)S.mount=G.caught;rewards.push('🐾 '+N[MOUNTS[G.caught].head]+' est ta monture ! Équipe-la dans Montures.')}
 if(lv.l==='B'&&first){
  S.boss=Math.max(S.boss,lv.w);const R=BOSS_REWARD[lv.w-1];
  if(R.hero&&!S.heroes.includes(R.hero)){S.heroes.push(R.hero);rewards.push('🧑 Nouveau héros : '+N[R.hero]+' !')}
  if(R.abil){S.abil[R.abil]=1;rewards.push('✨ '+R.t)}
  if(R.heart){S.maxHp++;rewards.push('❤ '+R.t)}
  if(R.weapon){S.weap[R.weapon]=1;rewards.push('🩴 '+R.t)}
  if(R.cos&&!S.cos.includes(R.cos)){S.cos.push(R.cos);rewards.push('👑 Légendaire : '+COSI[R.cos].n)}
  if(lv.w<8)rewards.push('🌍 Monde '+(lv.w+1)+' ouvert : '+(lv.w+1===7?N.w7:WORLDS[lv.w].n));
  else rewards.push('🏆 Tu as vaincu le Grand Aspirateur. Les souvenirs reviennent dans la maison !');
 }
 // légendaire du monde complet
 if(wStickers(lv.w)>=18&&!S.seen['full'+lv.w]){S.seen['full'+lv.w]=1;const pool=COS.filter(c=>c.r===3&&!S.cos.includes(c.id));if(pool.length){const c=pool[0];S.cos.push(c.id);rewards.push('👑 Monde complété à 100 % : '+c.n+' (Légendaire)')}}
 save();
 const ov=root.querySelector('#a-ov');const tm=Math.floor(G.time/60)+':'+String(Math.floor(G.time%60)).padStart(2,'0');
 root.querySelector('#a-box').innerHTML=`<h3>${lv.l==='B'?'Boss vaincu !':'Niveau terminé !'}</h3>
 <div style="font-size:30px;letter-spacing:6px">${st.map((s,i)=>`<span style="color:${G.st[i]?'#ff7ad8':s?'#ff7ad888':'#ffffff30'}">★</span>`).join('')}</div>
 <div style="opacity:.85">${newSt?newSt+' nouvel autocollant'+(newSt>1?'s':''):'Autocollants'} · ⏱ ${tm} · ● +${G.coins}${G.os?' · 🦴 +'+G.os:''}</div>
 <div class="grid" style="margin:12px 0;grid-template-columns:repeat(auto-fill,minmax(120px,1fr))">${G.loot.map(it=>`<div class="card loot r${it.r}"><span class="rt" style="background:${RCOL[it.r]};color:#1a1020">${RAR[it.r]}</span><h4>${esc(it.n)}</h4><p>${it.id?({hat:'Chapeau',cape:'Cape',out:'Tenue',trail:'Traînée'}[it.s]):'Doublon converti'}</p></div>`).join('')}</div>
 ${rewards.map(r=>`<div style="background:#ffd23f22;border:1px solid #ffd23f66;border-radius:12px;padding:8px;margin:6px 0;font-weight:700">${esc(r)}</div>`).join('')}
 <div style="display:flex;gap:10px;justify-content:center;margin-top:10px;flex-wrap:wrap"><button class="btn2" id="f-again">Rejouer</button><button class="btn" id="f-next">Continuer</button></div>`;
 ov.classList.add('on');
 root.querySelector('#f-again').onclick=()=>{ov.classList.remove('on');play(lv.w,lv.l)};
 root.querySelector('#f-next').onclick=()=>{ov.classList.remove('on');const L=levelsOf(lv.w);let nx=null;
  if(typeof lv.l==='number'&&lv.l<6)nx=[lv.w,lv.l+1];else if(lv.l===6)nx=[lv.w,'B'];else if(lv.l==='B'&&lv.w<8)nx=[lv.w+1,1];
  G=null;curW=nx?nx[0]:lv.w;go('map')};
 if(G.loot.some(l=>l.r===3)||lv.l==='B')sfxA('fanfare');
}

/* --- Héros --- */
function showHeroes(){
 const g=root.querySelector('#h-grid');g.innerHTML='';
 HEROES.forEach(H=>{const own=S.heroes.includes(H.id);const c=el(`<div class="card${S.hero===H.id?' sel':''}${own?'':' lock'}"><canvas class="pv" width="300" height="260"></canvas><h4>${esc(N[H.id])}</h4><p>${esc(H.pd)}</p><p style="margin-top:4px;color:#e8c26a">${own?(S.hero===H.id?'✔ Choisi':'Toucher pour choisir'):'🔒 Bats le boss du Monde '+H.un}</p></div>`);
  const X=c.querySelector('canvas').getContext('2d');X.scale(2,2);X.translate(75,118);X.scale(1.4,1.4);if(!own)X.filter='brightness(.2)';drawHero(X,0,0,{hid:H.id,face:1,eq:S.eq[H.id],t:0});
  c.onclick=()=>{if(!own){atoast('Héros verrouillé');return}S.hero=H.id;save();sfxA('click');showHeroes()};g.appendChild(c)});
}
/* --- Tenues --- */
let wardSlot='hat';
function showWard(){
 const H=heroDef(S.hero);S.eq[H.id]=S.eq[H.id]||{};const eq=S.eq[H.id];
 root.querySelector('#w-n').textContent=S.cos.length+' / '+COS.length;
 const pv=root.querySelector('#w-pv'),X=pv.getContext('2d');X.setTransform(2,0,0,2,0,0);X.clearRect(0,0,300,150);glow(X,150,90,90,'rgba(255,210,120,.2)');X.translate(150,140);X.scale(1.6,1.6);drawHero(X,0,0,{hid:H.id,face:1,eq,t:0,weapon:S.wq});
 const tabs=root.querySelector('#w-tabs');tabs.innerHTML='';
 [['hat','Chapeaux'],['cape','Capes'],['out','Tenues'],['trail','Traînées']].forEach(([k,n])=>{const b=document.createElement('button');b.textContent=n;b.style.padding='0 12px';b.className=k===wardSlot?'on':'';b.onclick=()=>{wardSlot=k;showWard()};tabs.appendChild(b)});
 const g=root.querySelector('#w-grid');g.innerHTML='';
 const none=el(`<div class="card${!eq[wardSlot]?' sel':''}"><h4>Aucun</h4><p>Retirer</p></div>`);none.onclick=()=>{delete eq[wardSlot];save();showWard()};g.appendChild(none);
 COS.filter(c=>c.s===wardSlot).forEach(c=>{const own=S.cos.includes(c.id);const d=el(`<div class="card r${c.r}${eq[wardSlot]===c.id?' sel':''}${own?'':' lock'}"><span class="rt" style="background:${RCOL[c.r]};color:#1a1020">${RAR[c.r]}</span><h4>${own?esc(c.n):'???'}</h4><p>${own?(eq[wardSlot]===c.id?'✔ Porté':'Toucher pour porter'):'À trouver dans les coffres'}</p></div>`);
  d.onclick=()=>{if(!own)return;eq[wardSlot]=c.id;save();sfxA('click');showWard()};g.appendChild(d)});
}
/* --- Arsenal --- */
function showGear(){
 root.querySelector('#g-c').textContent='● '+S.coins;const g=root.querySelector('#g-grid');g.innerHTML='';const mw=maxWorld();
 WORDER.forEach(k=>{const W=WEAP[k],lv=S.weap[k]||0,own=lv>0,avail=W.w<=mw;
  const up=own&&lv<3?Math.round((W.price||200)*(lv===1?.8:1.6)):0;
  const d=el(`<div class="card r${W.r}${S.wq===k?' sel':''}${own||avail?'':' lock'}"><span class="rt" style="background:${RCOL[W.r]};color:#1a1020">${RAR[W.r]}</span><canvas class="pv" width="200" height="80" style="max-width:120px;margin:4px auto"></canvas><h4>${esc(W.n)}${own?' · Niv. '+lv:''}</h4><p>${esc(W.d)}</p>
  <div style="display:flex;gap:6px;justify-content:center;margin-top:6px;flex-wrap:wrap">${own?`<button class="btn2" data-eq>${S.wq===k?'✔ Équipée':'Équiper'}</button>${lv<3?`<button class="btn2" data-up>Améliorer ● ${up}</button>`:''}`:avail&&W.price?`<button class="btn2" data-buy>Acheter ● ${W.price}</button>`:`<p>${W.price?'Monde '+W.w:'Récompense de boss'}</p>`}</div></div>`);
  const X=d.querySelector('canvas').getContext('2d');X.scale(2,2);X.translate(40,24);X.scale(2.4,2.4);drawWeapon(X,k,0,0,1,false);
  const q=s=>d.querySelector(s);
  if(q('[data-eq]'))q('[data-eq]').onclick=()=>{S.wq=k;save();sfxA('click');showGear()};
  if(q('[data-up]'))q('[data-up]').onclick=()=>{if(S.coins<up){atoast('Pas assez de pièces');return}S.coins-=up;S.weap[k]=lv+1;save();sfxA('powerup');showGear()};
  if(q('[data-buy]'))q('[data-buy]').onclick=()=>{if(S.coins<W.price){atoast('Pas assez de pièces');return}S.coins-=W.price;S.weap[k]=1;S.wq=k;save();sfxA('powerup');showGear()};
  g.appendChild(d)});
}
/* --- Montures --- */
function showMounts(){
 root.querySelector('#mo-os').textContent='🦴 '+S.os;const g=root.querySelector('#mo-grid');g.innerHTML='';
 for(const id of['v','g']){const M=MOUNTS[id],m=S.mounts[id];
  if(!m){const d=el(`<div class="card lock"><canvas class="pv" width="520" height="280"></canvas><h4>???</h4><p>Une monture sauvage se cache dans le niveau secret du Monde ${M.world}. Trouve la clé dans un tunnel du niveau ${M.world}-3, puis saute-lui dessus 3 fois pour la capturer.</p></div>`);
   const X=d.querySelector('canvas').getContext('2d');X.scale(2,2);X.translate(130,120);X.scale(2,2);X.filter='brightness(0)';drawMount(X,0,0,id,0,1,0);g.appendChild(d);continue}
  const t=m.tier,cost=M.cost[t+1];
  const d=el(`<div class="card r${t}${S.mount===id?' sel':''}"><span class="rt" style="background:${RCOL[t]};color:#1a1020">${RAR[t]}</span><canvas class="pv" width="520" height="280"></canvas><h4>${esc(N[M.head])} ${esc(M.tiers[t])}</h4>
   <p>${M.pw.slice(0,t+1).map(x=>'✦ '+esc(x)).join('<br>')}</p>${t<3?`<p style="margin-top:4px;opacity:.7">Prochain niveau (${RAR[t+1]}) : ${esc(M.pw[t+1])}</p>`:''}
   <div style="display:flex;gap:6px;justify-content:center;margin-top:8px;flex-wrap:wrap"><button class="btn2" data-eq>${S.mount===id?'✔ Montée':'Monter'}</button>${t<3?`<button class="btn" style="font-size:15px;padding:8px 12px" data-up>Faire évoluer 🦴 ${cost}</button>`:''}</div></div>`);
  const X=d.querySelector('canvas').getContext('2d');X.scale(2,2);X.translate(130,124);X.scale(2,2);drawHero(X,0,0,{hid:S.hero,face:1,eq:S.eq[S.hero],t:0,mount:{id,tier:t}});
  d.querySelector('[data-eq]').onclick=()=>{S.mount=S.mount===id?null:id;save();sfxA('click');showMounts()};
  const u=d.querySelector('[data-up]');if(u)u.onclick=()=>{if(S.os<cost){atoast('Il faut '+cost+' os. Les ennemis et les coffres en donnent.');return}S.os-=cost;m.tier++;save();sfxA('fanfare');showMounts()};
  g.appendChild(d)}
}
/* --- Album --- */
function showAlbum(){
 root.querySelector('#al-n').textContent='★ '+totStickers()+' / 144';const b=root.querySelector('#al-box');b.innerHTML='';
 WORLDS.forEach((W,i)=>{const w=i+1;const row=el(`<div class="card" style="text-align:left;margin-bottom:10px"><h4>Monde ${w} · ${esc(w===7?N.w7:W.n)} <span style="color:#ff7ad8">★ ${wStickers(w)}/18</span></h4><div style="display:grid;grid-template-columns:repeat(9,1fr);gap:4px;margin-top:6px"></div></div>`);
  const grid=row.querySelector('div');
  for(let l=1;l<=6;l++)for(let s=0;s<3;s++){const got=S.done[lid(w,l)]&&S.done[lid(w,l)].st[s];const c=document.createElement('canvas');c.width=c.height=80;c.style.cssText='width:100%;border-radius:8px;background:#ffffff10';
   const X=c.getContext('2d');if(got){X.fillStyle='#fff';X.fillRect(4,4,72,72);const im=photoAt(s*7+w*3);if(im){const k=64/Math.max(im.width,im.height);X.drawImage(im,40-im.width*k/2,40-im.height*k/2,im.width*k,im.height*k)}}else{X.fillStyle='#ffffff30';X.font='800 30px sans-serif';X.textAlign='center';X.fillText('?',40,52)}grid.appendChild(c)}
  b.appendChild(row)});
}
/* --- Boutique --- */
function showShop(){
 root.querySelector('#s-c').textContent='● '+S.coins+'  🦴 '+S.os;const g=root.querySelector('#s-grid');g.innerHTML='';
 const items=[
  {n:'Coffre mystère',d:'Une tenue au hasard (Commun à Légendaire).',p:150,f:()=>{G={loot:[]};const it=rollLoot(1);G=null;if(it.id)S.cos.push(it.id);else S.coins+=it.coins;return it}},
  {n:'Grand coffre',d:'Plus de chances d\'Épique et de Légendaire.',p:450,f:()=>{G={loot:[]};const it=rollLoot(2);G=null;if(it.id)S.cos.push(it.id);else S.coins+=it.coins;return it}},
  {n:'Cœur en plus',d:'+1 cœur maximum (jusqu\'à 6).',p:400*S.maxHp-800,ok:S.maxHp<6,f:()=>{S.maxHp++}},
  {n:'Sac d\'os',d:'+10 os pour faire évoluer tes montures.',p:250,f:()=>{S.os+=10}}
 ];
 items.forEach(it=>{const d=el(`<div class="card"><h4>${esc(it.n)}</h4><p>${esc(it.d)}</p><button class="btn2" style="margin-top:8px" ${it.ok===false?'disabled':''}>● ${it.p}</button></div>`);
  d.querySelector('button').onclick=()=>{if(S.coins<it.p){atoast('Pas assez de pièces');return}S.coins-=it.p;const r=it.f();save();sfxA(r&&r.r===3?'fanfare':'chest');if(r)showLootBig(r);showShop()};g.appendChild(d)});
}
function showLootBig(it){const ov=root.querySelector('#a-ov');root.querySelector('#a-box').innerHTML=`<div class="card loot r${it.r}" style="padding:20px"><span class="rt" style="background:${RCOL[it.r]};color:#1a1020;font-size:14px">${RAR[it.r]}</span><h3 style="margin-top:8px">${esc(it.n)}</h3><p>${it.id?'Ajouté à tes tenues':'Doublon converti en pièces'}</p></div><button class="btn" style="margin-top:12px" id="lb-ok">Super !</button>`;ov.classList.add('on');root.querySelector('#lb-ok').onclick=()=>ov.classList.remove('on')}

/* ---------- ouverture ---------- */
window.ADV={open(opts){
 opts=opts||{};if(opts.names)N=Object.assign(N,opts.names);if(opts.heads)Object.assign(IMG,opts.heads);if(opts.photos)PHOTOS=opts.photos.filter(Boolean);
 load();ui();root.style.display='block';root.classList.add('show');if(typeof audioInit==='function')try{audioInit()}catch(e){}
 go('salon');
 if(!S.seen.intro){S.seen.intro=1;save();const ov=root.querySelector('#a-ov');root.querySelector('#a-box').innerHTML=`<h3>${esc(N.title)}</h3><p>Une nuit d'orage, le <b style="color:#ff5a4a">Grand Aspirateur</b> envoie ses troupes dans la maison. Il aspire les souvenirs et la lumière : les cadres photo se vident un à un.</p><p>Traverse les 8 mondes, retrouve les <b style="color:#ff7ad8">144 autocollants</b>, bats ses lieutenants et rends ses souvenirs à la maison.</p><p style="opacity:.8;font-size:14px">◀ ▶ pour bouger, SAUT, ARME, POUV. (le pouvoir de ton héros). ▼ sur un tunnel pour y entrer.</p><button class="btn" id="i-ok">C'est parti</button>`;ov.classList.add('on');root.querySelector('#i-ok').onclick=()=>ov.classList.remove('on')}
},_dbg:{get G(){return G},get S(){return S},set S(v){S=v},IN,startLevel,step,play,go,genLevel,save}};
})();

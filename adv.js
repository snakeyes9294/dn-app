/* Aventure : jeu de plateforme. Les noms et les visages des héros sont chargés à part (jamais dans ce fichier). */
(function(){
'use strict';
const TS=32,ROWS=14;
const RAR=['Commun','Rare','Épique','Légendaire'],RCOL=['#b9b2c9','#4fa3ff','#b35cff','#ffc93a'];
let N={title:'Aventure',salon:'Le Salon',h1:'Héros',h2:'Héroïne',h3:'Bourdon',h4:'Spitz',h5:'Spitz ciré',h6:'Ombre',h7:'Œuf',h8:'Lunettes',w7:'La Côte'};
const IMG={};let PHOTOS=[];
// physique du héros (partagée avec le contrôle d'accessibilité des niveaux)
const PHY={run:240,sprint:360,accG:2300,accA:1400,frG:2600,frA:420,jump:790,grav:2450,fall:1000,cut:300};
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
 else{for(let x=6;x<W-5;x+=2){g[11][x]='#';ents.push({t:'o',x,y:10},{t:'o',x:x+1,y:9})}}
 ents.push({t:'*',x:W>>1,y:4+(rng()*2|0)});if(style!==1)for(const x of[(W>>1)-1,W>>1,(W>>1)+1])g[7][x]='=';
 if(style!==1){for(const x of[5,6,7,14,15,16])g[9][x]='=';for(let i=ents.length-1;i>=0;i--){const e=ents[i];if(e.t==='o'&&e.y===9&&g[9][e.x]==='=')ents.splice(i,1)}}
 if(cont.chest)ents.push({t:'k',x:W-5,y:11});
 if(cont.key)ents.push({t:'K',x:3,y:11});
 g[10][W-3]='T';g[10][W-2]='T';g[11][W-3]=g[11][W-2]='t';
 return{g,W,ents,exitX:W-3,exitY:10,dark:true};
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
 const lv={w,l,g,W:ox,ents,rooms,tunnels,dl,name:WORLDS[w-1].n};
 try{reachFix(lv)}catch(e){console.warn(e)}
 return lv;
}


/* --- contrôle d'accessibilité : simule les sauts du héros (physique du jeu) --- */
const RSOL=new Set(['#','B','?','P','u','x','t','T','I','J','g','h']);
function reachMap(g0,W,ents,start,targets,tunnels){
 const PW=20,PH=42,dt=1/120;const m=g0.map(r=>r.slice());
 for(const e of ents){if(e.t==='M')for(let i=0;i<6;i++)if(m[e.y]&&e.x+i<W&&m[e.y][e.x+i]===' ')m[e.y][e.x+i]='=';
  if(e.t==='V')for(let k=0;k<=4;k++)for(let i=0;i<3;i++){const y=e.y-k;if(y>=0&&e.x+i<W&&m[y][e.x+i]===' ')m[y][e.x+i]='='}}
 const t=(x,y)=>x<0||x>=W?'#':y<0||y>=ROWS?' ':m[y][x],sol=(x,y)=>RSOL.has(t(x,y));
 const got=new Set(),seen=new Set(),q=[],enter=new Set();
 const sim=(x,y,vx,dir,hold,drift,sprint)=>{let vy=0,ground=true,spring=false;const max=sprint?PHY.sprint:PHY.run;
  if(hold>=0){vy=-PHY.jump*(sprint&&Math.abs(vx)>PHY.run+20?1.05:1);ground=false}
  for(let i=0;i<300;i++){const tt=i*dt,d=(drift>0&&tt>drift)?0:dir;const acc=ground?PHY.accG:PHY.accA,fr=ground?PHY.frG:PHY.frA;
   if(d){vx+=d*acc*dt;if(Math.abs(vx)>max)vx=Math.sign(vx)*Math.max(max,Math.abs(vx)-fr*dt)}else{const s=Math.sign(vx);vx-=s*fr*dt;if(Math.sign(vx)!==s)vx=0}
   if(!(hold>=0&&tt<hold)&&vy<-PHY.cut&&!spring)vy=-PHY.cut;if(vy>=0)spring=false;vy=Math.min(vy+PHY.grav*dt,PHY.fall);
   x+=vx*dt;{const r0=Math.floor(y/TS),r1=Math.floor((y+PH-1)/TS);if(vx>0){const cx=Math.floor((x+PW)/TS);for(let r=r0;r<=r1;r++)if(sol(cx,r)){x=cx*TS-PW-.01;vx=0;break}}else if(vx<0){const cx=Math.floor(x/TS);for(let r=r0;r<=r1;r++)if(sol(cx,r)){x=(cx+1)*TS+.01;vx=0;break}}}
   const pb=y+PH;y+=vy*dt;ground=false;const c0=Math.floor(x/TS),c1=Math.floor((x+PW-1)/TS);
   if(vy>0){const r=Math.floor((y+PH)/TS);for(let c=c0;c<=c1;c++){const ch=t(c,r);if(RSOL.has(ch)||(ch==='='&&pb<=r*TS+1)){y=r*TS-PH;if(ch==='J'){vy=-1150;spring=true;break}vy=0;ground=true;break}}}
   else if(vy<0){const r=Math.floor(y/TS);for(let c=c0;c<=c1;c++)if(sol(c,r)){y=(r+1)*TS;vy=40;break}}
   for(const k in targets){const b=targets[k];if(x<b.x+b.w&&x+PW>b.x&&y<b.y+b.h&&y+PH>b.y)got.add(k)}
   const f2=Math.floor((y+PH-6)/TS);for(let c=c0;c<=c1;c++)if(t(c,f2)==='^'&&y+PH>f2*TS+14)return null;
   if(y>ROWS*TS+60)return null;if(ground&&i>2)return[x,y]}return null};
 const ok=(tx,fy)=>{const c=t(tx,fy);return(RSOL.has(c)||c==='=')&&c!=='J'&&!sol(tx,fy-1)&&!sol(tx,fy-2)&&t(tx,fy-1)!=='^'};
 const push=(tx,fy)=>{if(tx<0||tx>=W||fy<1||fy>=ROWS)return;const k=tx*16+fy;if(seen.has(k)||!ok(tx,fy))return;seen.add(k);q.push(tx,fy)};
 push(start[0],start[1]);
 const ACT=[];for(const dir of[-1,1])for(const sp of[0,1])for(const hold of[-1,0,.1,.3])for(const drift of[0,.15])for(const v of[0,1])ACT.push([dir,hold,drift,!!sp,v*dir*(sp?PHY.sprint:PHY.run)]);
 for(const hold of[.1,.3])ACT.push([0,hold,0,false,0]);
 for(let qi=0;qi<q.length;qi+=2){const tx=q[qi],fy=q[qi+1],px=tx*TS+TS/2-PW/2,py=fy*TS-PH;
  for(const k in targets){const b=targets[k];if(px<b.x+b.w&&px+PW>b.x&&py<b.y+b.h&&py+PH>b.y)got.add(k)}
  push(tx-1,fy);push(tx+1,fy);
  if(tunnels)tunnels.forEach((tn,i)=>{if(fy===tn.y&&(tx===tn.x||tx===tn.x+1))enter.add(i)});
  for(const a of ACT){const r=sim(px,py,a[4],a[0],a[1],a[2],a[3]);if(r)push(Math.floor((r[0]+PW/2)/TS),Math.round((r[1]+PH)/TS))}}
 const stand=[];for(let i=0;i<q.length;i+=2)stand.push([q[i],q[i+1]]);
 return{got,stand,enter:[...enter]};
}
const entBox=e=>e.t==='*'?{x:e.x*TS+2,y:e.y*TS+2,w:28,h:28}:e.t==='E'?{x:e.x*TS-4,y:e.y*TS-32,w:40,h:64}:{x:e.x*TS,y:e.y*TS,w:TS,h:TS};
const RCACHE={};
// déplace les autocollants inaccessibles vers un endroit atteignable
function reachFix(lv,g){
 const key=lv.w+'-'+lv.l+'-'+Object.keys(S.abil||{}).filter(k=>S.abil[k]).join('');
 const T={};lv.ents.forEach((e,i)=>{if(e.t==='*'||e.t==='E')T[i]=entBox(e)});
 const R=RCACHE[key]||(RCACHE[key]=reachMap(lv.g,lv.W,lv.ents,[3,12],T,lv.tunnels));
 const used=new Set(lv.ents.filter(e=>e.t==='*').map(e=>e.x));
 lv.ents.forEach((e,i)=>{if(e.t!=='*'||R.got.has(''+i))return;
  let best=null,bs=1e9;for(const[tx,fy]of R.stand){if(tx<8||tx>lv.W-10||used.has(tx))continue;if(lv.g[fy-3]===undefined)continue;
   if([fy-1,fy-2,fy-3].some(y=>RSOL.has(lv.g[y][tx])||lv.g[y][tx]==='='))continue;
   const sc=Math.abs(tx-e.x)+(fy>=12?12:0)+Math.abs(fy-3-e.y)*.5;if(sc<bs){bs=sc;best=[tx,fy]}}
  if(best){used.add(best[0]);e.x=best[0];e.y=best[1]-3;e.moved=1}});
 lv.reach=R;
}
function genBoss(w){
 const W=34,g=[];for(let y=0;y<ROWS;y++)g.push(Array(W).fill(' '));
 for(let x=0;x<W;x++){g[12][x]=g[13][x]='#'}for(let y=0;y<ROWS;y++){g[y][0]=g[y][1]='#';g[y][W-1]=g[y][W-2]='#'}
 for(const[x,y,n]of[[5,8,4],[W-9,8,4],[15,5,4]])for(let i=0;i<n;i++)g[y][x+i]='=';
 return{w,l:'B',g,W,ents:[{t:'boss',x:W-8,y:9}],rooms:[],tunnels:[],dl:w,name:BOSSES[w-1].n,boss:true};
}
/* ---------- moteur ---------- */
const IN={l:0,r:0,d:0,u:0,j:0,a:0,p:0},PREV={},TAP={};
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
 puff(e.x+e.w/2,e.y+e.h/2,e.t==='r'||e.t==='S'?'#2a2030':'#8a8c96',14,160);sparks(e.x+e.w/2,e.y+e.h/2,'#ffb04a',10,200);if(e.t!=='r'&&e.t!=='S')shards(e.x+e.w/2,e.y+e.h/2,'#5a5c66',6);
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
function sparks(x,y,col,n=8,sp=160){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=sp*(.4+Math.random()*.6);G.parts.push({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.45,max:.45,col,r:4+Math.random()*3,g:120})}}
function shards(x,y,col,n=8){for(let i=0;i<n;i++)G.parts.push({k:'shard',x:x+(Math.random()-.5)*20,y:y+(Math.random()-.5)*20,vx:(Math.random()-.5)*320,vy:-200-Math.random()*300,life:.9,max:.9,col,r:3+Math.random()*3,g:1400,rs:(Math.random()-.5)*20})}
function coinPop(x,y){G.parts.push({k:'coin',x,y,vx:0,vy:-430,life:.42,max:.42,r:8,g:1500});sparks(x,y-40,'#fff3a0',5,90)}
function bump(x,y){
 const c=tile(x,y);sfxA('bump');G.bmp=G.bmp||{};G.bmp[x+','+y]=G.t;
 for(const e of G.ents)if(!e.dead&&e.vx!==undefined&&!e.fly&&e.x+e.w>x*TS&&e.x<x*TS+TS&&Math.abs(e.y+e.h-y*TS)<4)dmgE(e,9);
 if(c==='?'||c==='h'){setT(x,y,'u');G.coins++;sfxA('coin');ftext(x*TS+8,y*TS-10,'+1','#ffd23f');coinPop(x*TS+16,y*TS-8)}
 else if(c==='P'){setT(x,y,'u');sparks(x*TS+16,y*TS,'#ffffff',10,180);const k=pickPow();G.ents.push({t:'pu',k,x:x*TS+4,y:y*TS-26,w:24,h:24,vx:60,vy:-200});sfxA('pow')}
 else if(c==='B'){setT(x,y,' ');sfxA('break');shards(x*TS+16,y*TS+16,TSTY[G.lv.w-1].blk[0],10);puff(x*TS+16,y*TS+16,'#ffffff',6,80);if(Math.random()<.2){G.coins++;ftext(x*TS,y*TS,'+1')}}
}
function pickPow(){const r=Math.random();return r<.42?'choco':r<.7?'cafe':r<.88?'doudou':'couette'}
const ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

/* --- joueur --- */
function updP(dt){
 const P=G.P,H=P.hero,ice=(P.gtile==='I')&&!(P.mount&&P.mount.on&&P.mount.id==='g');
 const press=k=>(IN[k]&&!PREV[k])||TAP[k];
 const mt=P.mount&&P.mount.on?P.mount:null;
 let max=PHY.run;if(H.pow==='sprint'&&IN.p)max=PHY.sprint;if(P.fx.cafe>0)max*=1.3;if(mt&&mt.id==='g')max*=1.08+mt.tier*.05;
 const dir=P.wlock>0?0:(IN.r?1:0)-(IN.l?1:0);
 if(P.roll>0){P.roll-=dt;P.vx=P.face*480;}
 else if(P.pound>0){P.vx=0}
 else{
  const acc=P.ground?(ice?420:PHY.accG):PHY.accA,fr=P.ground?(ice?160:PHY.frG):PHY.frA;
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
 const jv=PHY.jump*(mt&&mt.id==='v'?1.12+mt.tier*.03:1)*(H.pow==='sprint'&&IN.p&&Math.abs(P.vx)>PHY.run+20?1.05:1);
 // saut mural
 if(!P.ground&&S.abil.wall&&P.vy>0){const sx=dir>0?Math.floor((P.x+P.w+2)/TS):dir<0?Math.floor((P.x-2)/TS):null;
  if(sx!==null&&(solid(sx,Math.floor((P.y+8)/TS))||solid(sx,Math.floor((P.y+P.h-8)/TS)))){P.wall=dir;P.vy=Math.min(P.vy,120);if(Math.random()<.3)puff(P.x+(dir>0?P.w:0),P.y+P.h-6,'#ccc',1,40)}else P.wall=0}
 if(P.buf>0){
  if(P.coy>0){P.vy=-jv;P.coy=0;P.buf=0;P.ground=false;sfxA('jump');puff(P.x+10,P.y+P.h,'#ddd',4,60)}
  else if(P.wall&&S.abil.wall){P.vy=-700;P.vx=-P.wall*320;P.face=-P.wall;P.wlock=.16;P.wall=0;P.buf=0;sfxA('jump')}
  else if((H.pow==='double'||(mt&&mt.id==='v'&&mt.tier>=1))&&!P.dj){P.vy=-700;P.dj=1;P.buf=0;sfxA('jump2');puff(P.x+10,P.y+P.h,'#fff',8,90)}
 }
 P.wlock-=dt;
 if(!IN.j&&P.vy<-PHY.cut&&!P.spring)P.vy=-PHY.cut;
 if(P.vy>=0)P.spring=0;
 // écrasement
 if(!P.ground&&S.abil.pound&&press('d')&&P.pound<=0){P.pound=1;P.vy=-150;sfxA('roll')}
 // gravité
 let gmax=PHY.fall;if(((H.pow==='glide')||(mt&&((mt.id==='v'&&mt.tier>=3)||(mt.id==='g'&&mt.tier>=2))))&&IN.j&&P.vy>0)gmax=110;
 if(P.pound>0){P.vy=Math.min(P.vy+3400*dt,1000)}else P.vy=Math.min(P.vy+PHY.grav*dt,gmax);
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
  if(P.gtile==='J'){P.vy=-1150;P.spring=1;P.ground=false;sfxA('spring')}
  if(P.ground&&P.gtile!=='g'&&P.gtile!=='='){P.safe={x:P.x,y:P.y}}
 }
 // tunnels
 if(!IN.d)G.tunRel=true;
 if(IN.d&&G.tunRel!==false&&P.ground&&P.gtile==='T'){G.tunRel=false;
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
  P.vy=-(IN.j?700:460)*(P.mount&&P.mount.on&&P.mount.id==='v'?1.15:1);P.y=e.y-P.h;P.dj=0;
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
 if(e.t==='o'){e.dead=true;G.coins++;sfxA('coin');sparks(e.x+8,e.y+10,'#ffe680',6,110)}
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
 const P=G.P;G.look=(G.look||0)+((P.vx/PHY.run)*70-(G.look||0))*Math.min(1,dt*2.5);const tx=clamp(P.x+P.w/2-vw/2+G.look,0,Math.max(0,G.mapW*TS-vw));G.camX+=(tx-G.camX)*Math.min(1,dt*7);
 for(const k in IN)PREV[k]=IN[k];for(const k in TAP)delete TAP[k];
}
/* ---------- dessin ---------- */
function cA(c,a){if(typeof c!=='string'||c[0]!=='#')return'rgba(255,120,60,'+a+')';if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];const n=parseInt(c.slice(1,7),16);return isNaN(n)?'rgba(255,120,60,'+a+')':'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')'}
function rr(X,x,y,w,h,r){X.beginPath();X.roundRect(x,y,w,h,r)}
function glow(X,x,y,r,col){const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(x-r,y-r,2*r,2*r)}
function poly(X,p,c){X.beginPath();X.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)X.lineTo(p[i],p[i+1]);X.closePath();X.fillStyle=c;X.fill()}
function slit(X,x,y,w,col){X.save();X.shadowColor=col;X.shadowBlur=8;X.fillStyle=col;for(const d of[-1,1]){X.beginPath();X.moveTo(x+d*1.5,y);X.lineTo(x+d*(1.5+w),y-w*.5);X.lineTo(x+d*(1.5+w*.8),y+w*.25);X.closePath();X.fill()}X.restore()}

/* --- décors de fond --- */
function photoAt(i){const n=PHOTOS.length;if(!n)return null;for(let k=0;k<n;k++){const im=PHOTOS[((i+k)%n+n)%n];if(im)return im}return null}
function frame(X,x,y,w,h,i,col='#8a6a3a'){X.fillStyle=col;X.fillRect(x-4,y-4,w+8,h+8);X.fillStyle='#1a1418';X.fillRect(x,y,w,h);const im=photoAt(i);if(im){X.save();X.globalAlpha=.85;const s=Math.min(w/im.width,h/im.height)*.95;X.drawImage(im,x+w/2-im.width*s/2,y+h/2-im.height*s/2,im.width*s,im.height*s);X.restore()}}
/* --- personnages --- */
const HCACHE={};
function headImg(id){
 if(HCACHE[id]!==undefined)return HCACHE[id];
 let src=(HEADMAP[id]!==undefined&&PHOTOS[HEADMAP[id]])||IMG[id];if(!src||!(src.naturalWidth||src.width))return null;
 const t=trimImg(src),M=150,sc=Math.min(1,M/Math.max(t.width,t.height)),w=Math.round(t.width*sc),h=Math.round(t.height*sc),p=7;
 const c=document.createElement('canvas');c.width=w+p*2;c.height=h+p*2;const X=c.getContext('2d');
 const m=document.createElement('canvas');m.width=c.width;m.height=c.height;const MX=m.getContext('2d');MX.drawImage(t,p,p,w,h);MX.globalCompositeOperation='source-in';MX.fillStyle='#fff';MX.fillRect(0,0,m.width,m.height);
 for(let a=0;a<16;a++)X.drawImage(m,Math.cos(a/16*6.283)*5,Math.sin(a/16*6.283)*5);
 X.globalCompositeOperation='source-over';X.drawImage(t,p,p,w,h);c.pad=p/(w+p*2);
 return HCACHE[id]=c;
}
function headDraw(X,id,cx,by,hw=40){
 const im=headImg(id);if(!im){X.fillStyle='#ffd8b0';X.beginPath();X.arc(cx,by-18,18,0,7);X.fill();X.strokeStyle='#fff';X.lineWidth=3;X.stroke();return{x:cx-18,y:by-36,w:36,h:36}}
 let w=hw,h=w*im.height/im.width;if(h>48){h=48;w=h*im.width/im.height}
 X.fillStyle='rgba(0,0,0,.18)';X.beginPath();X.ellipse(cx,by-2,w*.34,4,0,0,7);X.fill();
 X.drawImage(im,cx-w/2,by-h+4,w,h);return{x:cx-w/2+w*.08,y:by-h+4+h*.06,w:w*.84,h:h*.84};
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
  X.fillStyle='#ff4a5a';rr(X,x-3+Math.sin(a)*9-5,by-5,10,5,2);X.fill();rr(X,x+3-Math.sin(a)*9-5,by-5-(o.air?4:0),10,5,2);X.fill();X.fillStyle='#fff';X.fillRect(x-3+Math.sin(a)*9-5,by-2,10,1.5);X.fillRect(x+3-Math.sin(a)*9-5,by-2-(o.air?4:0),10,1.5)}
 if(o.roll){X.fillStyle=oc[0];X.beginPath();X.arc(x,by-14,14,0,7);X.fill();X.translate(x,by-16);X.rotate((o.t||0)*20*f);const hb=headDraw(X,o.hid,0,12,26);X.restore();return}
 // corps
 {const bg=X.createLinearGradient(x-10,0,x+10,0);bg.addColorStop(0,oc[0]);bg.addColorStop(1,mix(oc[0].length===7?oc[0]:'#888888','#000000',.35));X.fillStyle=bg;rr(X,x-11,by-35,22,26,8);X.fill();X.strokeStyle='rgba(20,5,30,.55)';X.lineWidth=1.5;X.stroke();X.fillStyle='rgba(255,255,255,.28)';rr(X,x-8,by-33,6,14,3);X.fill();X.fillStyle='rgba(0,0,0,.25)';X.fillRect(x-11,by-15,22,3)}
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
 const im=headImg(M.head);const hx=x+26*f,hy=yb-34;
 if(im){X.save();X.translate(hx,hy);if(f<0)X.scale(-1,1);let w=38,h=w*im.height/im.width;if(h>40){h=40;w=h*im.width/im.height}if(gold)X.filter='sepia(.5) saturate(1.6) brightness(1.08)';X.drawImage(im,-w/2,-h/2,w,h);X.restore()}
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
 X.fillStyle='#24262e';rr(X,-52,-96,26,56,8);X.fill();glow(X,-39,-68,30,stun?'rgba(255,255,255,.7)':rage?'rgba(255,60,30,.6)':cA(B.c2,.6));X.fillStyle=rage?'#ff5a2a':B.c2;rr(X,-48,-90,18,44,6);X.fill();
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
 else{for(const d of[-1,1]){X.fillStyle='#0a0a0e';X.beginPath();X.arc(d*6,-114,4.5,0,7);X.fill();glow(X,d*6,-114,9,cA(eye,.8));X.fillStyle=eye;X.beginPath();X.arc(d*6,-114,2,0,7);X.fill()}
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
 if(e.t==='o'){const s=Math.abs(Math.cos(t*3+e.x*.05)),cx=e.x+8,cy=e.y+10+Math.sin(t*4+e.x*.1)*1.5;glow(X,cx,cy,15,'rgba(255,220,80,.35)');X.fillStyle='#c8760a';X.beginPath();X.ellipse(cx,cy,7*s+1.4,9,0,0,7);X.fill();X.fillStyle='#ffd23f';X.beginPath();X.ellipse(cx,cy,6*s+.7,8,0,0,7);X.fill();X.fillStyle='#ffef9a';X.fillRect(cx-1.2*s,cy-5,2.4*s,10);
  const sp=(t*1.3+e.x*.013)%2.5;if(sp<.3){const k=Math.sin(sp/.3*Math.PI)*5;X.fillStyle='#fff';X.fillRect(cx+3-k,cy-6,k*2,1.4);X.fillRect(cx+3-.7,cy-6-k,1.4,k*2)}}
 else if(e.t==='*'){const y=e.y+Math.sin(t*3)*3;glow(X,e.x+14,y+14,34,'rgba(255,120,220,.45)');X.save();X.translate(e.x+14,y+14);X.rotate(Math.sin(t*2)*.12);X.fillStyle='#fff';rr(X,-14,-14,28,28,6);X.fill();const im=photoAt(e.si*7+G.lv.w*3);if(im){const s=22/Math.max(im.width,im.height);X.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s)}else{X.fillStyle='#ff7ad8';X.font='800 20px "Baloo 2"';X.textAlign='center';X.fillText('★',0,7)}X.restore()}
 else if(e.t==='k'){const gold=e.gold>=2;X.fillStyle=e.gold===3?'#ffd23f':gold?'#c9a030':e.gold===1?'#7a4ae0':'#8a5a2a';if(!e.open)glow(X,e.x+16,e.y+10,30,gold?'rgba(255,210,60,.4)':'rgba(255,200,120,.2)');rr(X,e.x+2,e.y+6,28,20,3);X.fill();X.fillStyle='rgba(0,0,0,.3)';X.fillRect(e.x+2,e.y+14,28,3);X.fillStyle='#e8c26a';X.fillRect(e.x+14,e.y+12,4,7);
  if(e.open){X.fillStyle='#2a1a10';X.fillRect(e.x+2,e.y,28,7)}else{X.fillStyle=X.fillStyle;rr(X,e.x+1,e.y,30,9,4);X.fill()}}
 else if(e.t==='K'){X.save();X.translate(e.x+16,e.y+16+Math.sin(t*3)*3);glow(X,0,0,24,'rgba(255,210,60,.5)');X.strokeStyle='#ffd23f';X.lineWidth=4;X.beginPath();X.arc(-6,0,6,0,7);X.moveTo(0,0);X.lineTo(12,0);X.lineTo(12,6);X.moveTo(7,0);X.lineTo(7,5);X.stroke();X.restore()}
 else if(e.t==='C'){const px=e.x+10,top=e.y+2;X.fillStyle='#e8e0f0';X.fillRect(px,top,4,62);X.fillStyle='#ffd23f';X.beginPath();X.arc(px+2,top,5,0,7);X.fill();X.fillStyle='#6a5a7a';rr(X,px-6,e.y+60,16,6,3);X.fill();
  if(e.on){glow(X,px+16,top+14,46,'rgba(120,255,170,.35)');X.fillStyle='#3ae08a';X.beginPath();X.moveTo(px+4,top+4);for(let k=0;k<=8;k++)X.lineTo(px+4+k*3.6,top+4+Math.sin(t*8-k*.8)*2.5*(k/8));for(let k=8;k>=0;k--)X.lineTo(px+4+k*3.6,top+24+Math.sin(t*8-k*.8)*2.5*(k/8));X.fill();X.fillStyle='#fff';X.font='12px sans-serif';X.textAlign='center';X.fillText('♥',px+18,top+19+Math.sin(t*8-4)*1.2)}
  else{X.fillStyle='#8a7a9a';X.beginPath();X.moveTo(px+4,top+38);X.lineTo(px+26,top+45);X.lineTo(px+4,top+52);X.fill()}}
 else if(e.t==='E'){const cx=e.x+20;glow(X,cx,e.y+30,90,'rgba(255,220,140,.45)');X.fillStyle='#8a3a2a';rr(X,e.x-6,e.y-6,52,70,[26,26,0,0]);X.fill();const dg=X.createLinearGradient(0,e.y,0,e.y+64);dg.addColorStop(0,'#fff6c8');dg.addColorStop(1,'#ffb84a');X.fillStyle=dg;rr(X,e.x,e.y,40,64,[20,20,0,0]);X.fill();
  X.save();X.globalCompositeOperation='lighter';for(let k=0;k<5;k++){const a=t*1.5+k*1.26;X.fillStyle='rgba(255,255,255,.35)';X.beginPath();X.moveTo(cx,e.y+34);X.arc(cx,e.y+34,40,a,a+.2);X.fill()}X.restore();
  for(let k=0;k<9;k++){const a=Math.PI+k/8*Math.PI,lx=cx+Math.cos(a)*25,ly=e.y+20+Math.sin(a)*25;const on=Math.sin(t*6+k)>0;X.fillStyle=on?['#ff4a8a','#ffd23f','#4ae0ff'][k%3]:'#fff';X.beginPath();X.arc(lx,ly,2.6,0,7);X.fill()}
  X.save();X.translate(cx,e.y-18+Math.sin(t*3)*3);X.rotate(Math.sin(t*2)*.15);X.fillStyle='#ffd23f';X.beginPath();for(let k=0;k<10;k++){const r=k%2?5:11,an=k/10*6.283-1.57;X.lineTo(Math.cos(an)*r,Math.sin(an)*r)}X.fill();X.restore();
  X.font='800 11px "Baloo 2"';X.textAlign='center';X.lineWidth=3;X.strokeStyle='#5a1a2a';X.strokeText('SORTIE',cx,e.y-34);X.fillStyle='#fff';X.fillText('SORTIE',cx,e.y-34)}
 else if(e.t==='M'||e.t==='V'){X.fillStyle=WORLDS[G.lv.w-1].pal.blk;rr(X,e.x,e.y,e.w,e.h,4);X.fill();X.fillStyle='rgba(255,255,255,.2)';X.fillRect(e.x+3,e.y+2,e.w-6,2);X.fillStyle='#ffd23f';X.fillRect(e.x+e.w/2-6,e.y+5,12,3)}
 else if(e.t==='pu'){X.save();X.translate(e.x+12,e.y+12);glow(X,0,0,22,'rgba(255,255,255,.3)');X.font='20px serif';X.textAlign='center';X.textBaseline='middle';X.fillText({choco:'☕',cafe:'⚡',couette:'⭐',doudou:'🧸'}[e.k],0,1);X.restore()}
}

/* --- rendu complet --- */
const RS={wasG:true,land:0,lvy:0,lt:0,dust:0};
const GL=new Set(['#','x','f','I']);
function isG(x,y){return GL.has(tile(x,y))}
function groundY(x,y){const tx=Math.floor(x/TS);for(let ty=Math.max(0,Math.floor(y/TS));ty<ROWS;ty++){const c=tile(tx,ty);if(SOLID.has(c)||c==='='||c==='g')return ty*TS}return null}
function shadowAt(X,x,yf,w){const gy=groundY(x,yf-2);if(gy===null)return;const d=Math.max(0,gy-yf),s=Math.max(.25,1-d/240);X.fillStyle='rgba(20,0,30,'+(.3*s)+')';X.beginPath();X.ellipse(x,gy+1,w*s,4.5*s,0,0,7);X.fill()}
function drawTiles(X){
 const w=G.lv.w,t=G.t,x0=Math.max(0,Math.floor(G.camX/TS)-1),x1=Math.min(G.mapW-1,Math.ceil((G.camX+G.vw)/TS)+1),rev=G.P.hero.pow==='glasses'||G.reveal>0;
 const bmp=G.bmp||{};
 for(let y=0;y<ROWS;y++)for(let x=x0;x<=x1;x++){const c=G.map[y][x];if(!GL.has(c))continue;
  const up=tile(x,y-1),mask=(!GL.has(up)&&up!=='T'&&up!=='t'?1:0)|(!isG(x-1,y)?2:0)|(!isG(x+1,y)?4:0)|(y<ROWS-1&&!isG(x,y+1)?8:0);
  if(c==='x'){const sp=blockSprite(w,'x');X.drawImage(sp,x*TS,y*TS-6,TS,TS+6);continue}
  const sp=groundSprite(c==='I'?6:w,mask,(x*7+y*13)%6);X.drawImage(sp,x*TS,y*TS-12,TS,TS+12);
  if(c==='I'){X.fillStyle='rgba(160,230,255,.35)';X.fillRect(x*TS,y*TS,TS,TS);X.fillStyle='rgba(255,255,255,.6)';X.fillRect(x*TS+4+((t*30+x*9)%20),y*TS+2,6,2)}
  if(c==='f'&&rev){X.fillStyle='rgba(120,220,255,'+(.3+.2*Math.sin(t*6))+')';X.fillRect(x*TS,y*TS,TS,TS)}}
 for(let y=0;y<ROWS;y++)for(let x=x0;x<=x1;x++){const c=G.map[y][x];if(c===' '||GL.has(c))continue;
  const bt=bmp[x+','+y],bob=bt!==undefined&&t-bt<.22?(t-bt)/.22:0,by=y*TS-(bob?Math.sin(bob*Math.PI)*9:0);
  if(c==='?'||c==='P'){qBlock(X,x*TS,y*TS,w,t,bob);continue}
  if(c==='h'){if(rev){X.strokeStyle='rgba(255,255,255,'+(.4+.3*Math.sin(t*6))+')';X.setLineDash([4,3]);X.lineWidth=2;X.strokeRect(x*TS+2,y*TS+2,TS-4,TS-4);X.setLineDash([])}continue}
  if(c==='g'){const s=grateSt(x);if(s===2){X.fillStyle='#120614';X.fillRect(x*TS,y*TS,TS,TS);glow(X,x*TS+16,y*TS+30,26,'rgba(255,90,30,.55)')}else{X.fillStyle='#3a2a3a';X.fillRect(x*TS,y*TS,TS,TS);X.fillStyle='#8a7a8a';for(let i=2;i<TS;i+=6)X.fillRect(x*TS+i,y*TS,3,TS);X.fillStyle='#b8a8b8';X.fillRect(x*TS,y*TS,TS,3);if(s===1){X.fillStyle='rgba(255,60,60,'+(.3+.3*Math.sin(t*20))+')';X.fillRect(x*TS,y*TS,TS,3);if(Math.random()<.3)puff(x*TS+16,y*TS,'#b8a898',1,50,-50)}}continue}
  if('Bu=^JTt'.includes(c)){const sp=blockSprite(w,c);X.drawImage(sp,x*TS,by-sp.oy,TS,TS+sp.oy)}}
}
function drawParts(X){
 for(const p of G.parts){const a=Math.max(0,p.life/p.max),age=p.max-p.life;X.globalAlpha=a;
  if(p.k==='dust'){X.fillStyle=p.col;X.beginPath();X.arc(p.x,p.y,p.r*(1+age*3),0,7);X.globalAlpha=a*.55;X.fill()}
  else if(p.k==='shard'){X.save();X.translate(p.x,p.y);X.rotate(age*p.rs);X.fillStyle=p.col;X.fillRect(-p.r,-p.r*.7,p.r*2,p.r*1.4);X.fillStyle='rgba(255,255,255,.35)';X.fillRect(-p.r,-p.r*.7,p.r*2,2);X.restore()}
  else if(p.k==='coin'){const s=Math.abs(Math.cos(age*18));X.fillStyle='#c8860a';X.beginPath();X.ellipse(p.x,p.y,7*s+1,9,0,0,7);X.fill();X.fillStyle='#ffd23f';X.beginPath();X.ellipse(p.x,p.y,6*s+.5,8,0,0,7);X.fill()}
  else if(p.k==='spark'){X.save();X.globalCompositeOperation='lighter';X.fillStyle=p.col;const r=p.r*(1-age/p.max*.5);X.translate(p.x,p.y);X.rotate(age*4);X.fillRect(-r,-.8,r*2,1.6);X.fillRect(-.8,-r,1.6,r*2);X.restore()}
  else{X.fillStyle=p.col;X.beginPath();X.arc(p.x,p.y,p.r*.6,0,7);X.fill()}}
 X.globalAlpha=1;
}
function vignette(w,h){const k=Math.round(w)+'x'+Math.round(h);if(RS.vk===k)return RS.vc;const c=document.createElement('canvas');c.width=Math.ceil(w/2);c.height=Math.ceil(h/2);const X=c.getContext('2d');X.scale(.5,.5);const vg=X.createRadialGradient(w/2,h/2,h*.45,w/2,h/2,w*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(20,0,30,.3)');X.fillStyle=vg;X.fillRect(0,0,w,h);RS.vk=k;RS.vc=c;return c}
function render(cv,X){
 const now=performance.now(),fd=RS.lastNow?now-RS.lastNow:16;RS.lastNow=now;
 if(fd<200){RS.ft=RS.ft?RS.ft*.95+fd*.05:fd;RS.nq=(RS.nq||0)+1;
  if(RS.nq>90){if(RS.ft>24&&(RS.q||1)>.55){RS.q=Math.max(.55,(RS.q||1)-.15);RS.nq=0}else if(RS.ft<15&&(RS.q||1)<1){RS.q=Math.min(1,(RS.q||1)+.1);RS.nq=0}}}
 const dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1)*(RS.q||1)),cw=cv.clientWidth,ch=cv.clientHeight;
 if(!cw||!ch)return;
 if(cv.width!==Math.round(cw*dpr)||cv.height!==Math.round(ch*dpr)){cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr)}
 const H=ROWS*TS;let sc=ch/H;if(cw/sc<13*TS)sc=cw/(13*TS);
 G.vw=cw/sc;const vh=ch/sc,offY=Math.max(0,vh-H);
 X.setTransform(dpr*sc,0,0,dpr*sc,0,0);X.imageSmoothingEnabled=true;
 const P=G.P,dtR=Math.max(0,Math.min(.1,G.t-RS.lt));RS.lt=G.t;
 // impact à l'atterrissage, poussière de course
 if(P.ground&&!RS.wasG&&RS.lvy>250){RS.land=Math.min(1,RS.lvy/850);sfxA('land',RS.land);for(let i=0;i<6;i++)G.parts.push({k:'dust',x:P.x+P.w/2+(i-2.5)*5,y:P.y+P.h-3,vx:(i-2.5)*28,vy:-20-Math.random()*20,life:.4,max:.4,col:'#ffffff',r:3,g:0})}
 if(!P.ground)RS.lvy=P.vy;RS.wasG=P.ground;RS.land=Math.max(0,RS.land-dtR*5);
 if(P.ground&&Math.abs(P.vx)>150&&!G.won){RS.dust-=dtR;if(RS.dust<=0){RS.dust=.11;RS.stp=(RS.stp||0)+1;if(RS.stp%2===0)sfxA('step',G.room>=0?1:G.lv.w);G.parts.push({k:'dust',x:P.x+P.w/2-P.face*6,y:P.y+P.h-3,vx:-P.face*30,vy:-25,life:.35,max:.35,col:P.gtile==='I'?'#dff6ff':'#ffffff',r:3,g:-30})}}
 const sx=G.shake>0?(Math.random()-.5)*12*G.shake*4:0,sy=G.shake>0?(Math.random()-.5)*10*G.shake*4:0;
 drawBG(X,G.lv,G.camX,G.vw,vh,offY);
 X.save();X.translate(-Math.round(G.camX)+sx,offY+sy);
 drawTiles(X);
 // flèche au-dessus des tuyaux quand le héros est tout près
 {const px=P.x+P.w/2,py=P.y+P.h,x0=Math.max(0,Math.floor((px-90)/TS)),x1=Math.min(G.mapW-2,Math.floor((px+90)/TS));
  for(let x=x0;x<=x1;x++)for(let y=1;y<ROWS;y++){if(G.map[y][x]!=='T'||tile(x-1,y)==='T'||tile(x+1,y)!=='T')continue;
   const cx=(x+1)*TS,dy=Math.abs(py-y*TS);if(Math.abs(px-cx)>80||dy>110)continue;const on=Math.abs(px-cx)<34&&dy<6;
   const by=y*TS-62-Math.abs(Math.sin(G.t*6))*8;X.save();X.globalAlpha=on?1:.75;glow(X,cx,by,26,on?'rgba(255,230,90,.6)':'rgba(255,255,255,.3)');
   X.fillStyle=on?'#ffd23f':'#ffffff';X.strokeStyle='#3a1040';X.lineWidth=3;X.beginPath();X.moveTo(cx-11,by-8);X.lineTo(cx+11,by-8);X.lineTo(cx,by+8);X.closePath();X.stroke();X.fill();
   if(on){X.font='800 12px "Baloo 2",sans-serif';X.textAlign='center';X.lineWidth=3;X.strokeText(G.room>=0?'Sortir':'Entrer',cx,by-14);X.fillText(G.room>=0?'Sortir':'Entrer',cx,by-14)}X.restore()}}
 for(const e of G.ents){if(e.dead&&e.t!=='k')continue;if(e.x+e.w<G.camX-80||e.x>G.camX+G.vw+80)continue;
  if(e.hp!==undefined||e.t==='boss'||e.t==='wild'||e.t==='k'||e.t==='pu')if(!e.fly&&e.t!=='d'&&e.t!=='w')shadowAt(X,e.x+e.w/2,e.y+e.h,Math.min(30,e.w*.55));
  if(e.t==='boss')drawBoss(X,e);else if(e.t==='wild')drawWild(X,e);else if(e.hp!==undefined)drawEnemy(X,e);else drawItem(X,e)}
 // joueur
 const blink=P.inv>0&&Math.sin(G.t*40)>0;
 shadowAt(X,P.x+P.w/2,P.y+P.h,P.mount&&P.mount.on?28:14);
 if(!blink||G.over){
  const alpha=P.sh>0?.35:1;if(P.fx.couette>0)glow(X,P.x+10,P.y+10,50,'hsla('+(G.t*400%360)+',90%,70%,.5)');
  if(P.fx.shield>0){X.strokeStyle='rgba(150,220,255,.6)';X.lineWidth=2;X.beginPath();X.arc(P.x+10,P.y+10,34,0,7);X.stroke()}
  let ssx=1,ssy=1;const L=RS.land;
  if(L>0){ssx=1+.24*L;ssy=1-.24*L}else if(!P.ground&&P.roll<=0){if(P.vy<-150){ssx=.93;ssy=1.08}else if(P.vy>300){ssx=.96;ssy=1.04}}
  else if(P.ground&&Math.abs(P.vx)<10){ssy=1+Math.sin(G.t*3.2)*.025;ssx=1-Math.sin(G.t*3.2)*.015}
  const lean=P.ground&&P.roll<=0?Math.max(-.12,Math.min(.12,P.vx/190*.07)):0,bob=P.ground&&Math.abs(P.vx)>40?-Math.abs(Math.sin(P.anim*1.6))*2:0;
  X.save();X.translate(P.x+P.w/2,P.y+P.h+bob);X.rotate(lean);X.scale(ssx,ssy);
  drawHero(X,0,0,{hid:P.hero.id,face:P.face,run:P.anim*1.6,air:!P.ground,atk:P.atk,weapon:S.wq,eq:S.eq[P.hero.id],t:G.t,roll:P.roll>0,alpha,mount:P.mount&&P.mount.on?P.mount:null});
  X.restore();
 }
 if(G.swing){const s=G.swing;X.strokeStyle='rgba(255,255,255,.8)';X.lineWidth=5;X.beginPath();X.arc(s.x,s.y,40,s.f>0?-1.2:Math.PI-.6,s.f>0?.6:Math.PI+1.2);X.stroke();X.strokeStyle='rgba(255,220,120,.5)';X.lineWidth=10;X.stroke()}
 if(G.beam){const b=G.beam,cx=P.x+10,cy=P.y+18;const g=X.createLinearGradient(cx,0,cx+b.f*150,0);g.addColorStop(0,'rgba(255,245,190,.75)');g.addColorStop(1,'rgba(255,245,190,0)');X.fillStyle=g;X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+b.f*150,cy-30);X.lineTo(cx+b.f*150,cy+30);X.fill()}
 for(const s of G.shots){X.save();X.translate(s.x,s.y);
  if(s.k==='suie'||s.k==='boss'){glow(X,0,0,s.r*2.4,s.k==='boss'?cA(s.col||'#f60',.67):'rgba(255,90,30,.6)');X.fillStyle='#1a0c14';X.beginPath();X.arc(0,0,s.r,0,7);X.fill();X.fillStyle='rgba(255,120,60,.8)';X.beginPath();X.arc(-s.r*.3,-s.r*.3,s.r*.35,0,7);X.fill()}
  else if(s.k==='wave'){X.fillStyle='rgba(255,200,150,.85)';X.beginPath();X.ellipse(0,0,14,10,0,3.14,0);X.fill()}
  else if(s.bub){X.strokeStyle='rgba(255,170,240,.95)';X.fillStyle='rgba(255,170,240,.25)';X.lineWidth=2;X.beginPath();X.arc(0,0,s.r,0,7);X.fill();X.stroke();X.fillStyle='rgba(255,255,255,.7)';X.beginPath();X.arc(-s.r*.35,-s.r*.35,s.r*.22,0,7);X.fill()}
  else if(s.k==='tartine'){X.rotate(G.t*20);X.fillStyle='#e7a95a';rr(X,-8,-8,16,16,4);X.fill();X.fillStyle='#f6d6a0';rr(X,-5,-5,10,10,3);X.fill()}
  else if(s.k==='chaussette'){X.rotate(G.t*12);X.fillStyle='#f1eee6';rr(X,-4,-7,8,14,3);X.fill();X.fillStyle='#e94f64';X.fillRect(-4,-5,8,3)}
  else if(s.k==='tong'){X.shadowColor='#ffd23f';X.shadowBlur=12;X.fillStyle='#ffd23f';X.beginPath();X.ellipse(0,0,9,5,0,0,7);X.fill()}
  else{glow(X,0,0,12,'rgba(106,200,255,.5)');X.fillStyle='#bfeaff';X.beginPath();X.arc(0,0,4,0,7);X.fill();X.fillStyle='rgba(106,200,255,.5)';X.fillRect(-Math.sign(s.vx)*14,-2,Math.sign(s.vx)*12,4)}
  X.restore()}
 if(G.bolts)for(const b of G.bolts){X.strokeStyle='#fff8a0';X.lineWidth=3;X.shadowColor='#ffe14a';X.shadowBlur=12;X.beginPath();X.moveTo(b.x1,b.y1);for(let i=1;i<6;i++)X.lineTo(b.x1+(b.x2-b.x1)*i/6+(Math.random()-.5)*20,b.y1+(b.y2-b.y1)*i/6);X.lineTo(b.x2,b.y2);X.stroke();X.shadowBlur=0}
 drawParts(X);
 X.font='800 15px "Baloo 2",sans-serif';X.textAlign='center';for(const t of G.texts){const a=Math.min(1,t.life*2),pop=1+Math.max(0,t.life-.8)*1.5;X.globalAlpha=a;X.save();X.translate(t.x+10,t.y);X.scale(pop,pop);X.lineWidth=3.5;X.strokeStyle='rgba(30,10,40,.85)';X.strokeText(t.t,0,0);X.fillStyle=t.col;X.fillText(t.t,0,0);X.restore()}X.globalAlpha=1;
 X.restore();
 drawFront(X,G.vw,vh,offY);
 // ombre / lumière
 if(G.dark||G.room>=0){const px=P.x+10-G.camX,py=P.y+offY;const g=X.createRadialGradient(px,py,60,px,py,G.room>=0?460:320);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,G.room>=0?'rgba(0,0,10,.45)':'rgba(6,2,20,.72)');X.fillStyle=g;X.fillRect(0,0,G.vw,vh)}
 X.drawImage(vignette(G.vw,vh),0,0,G.vw,vh);
 if(G.flash>0){X.fillStyle='rgba(255,255,255,'+Math.min(.8,G.flash)+')';X.fillRect(0,0,G.vw,vh)}
 if(G.over>0){X.fillStyle='rgba(10,0,8,'+Math.min(.8,(1.6-G.over)*1.2)+')';X.fillRect(0,0,G.vw,vh);X.fillStyle='#ff6a6a';X.font='900 34px "Baloo 2"';X.textAlign='center';X.fillText('K.O.',G.vw/2,vh/2);X.fillStyle='#fff';X.font='600 15px "Baloo 2"';X.fillText('Retour au dernier point de passage',G.vw/2,vh/2+26)}
 // ouverture et fermeture en cercle
 let ir=-1;const maxR=Math.hypot(G.vw,vh);if(G.t<.7)ir=maxR*Math.pow(G.t/.7,1.6);else if(G.won>0)ir=maxR*Math.pow(Math.max(0,(G.won-.35)/1.05),1.6);
 if(ir>=0&&ir<maxR){const cx=P.x+P.w/2-G.camX,cy=P.y+offY;X.fillStyle='#120820';X.beginPath();X.rect(0,0,G.vw,vh);X.arc(cx,cy,Math.max(0,ir),0,7,true);X.fill('evenodd')}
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
/* ---------- style des mondes : couleurs vives, relief et lumière ---------- */
const HEADMAP={h1:54,h2:56,h3:2,h4:20,h5:12,h6:19,h7:1,h8:3}; // index des autocollants du jeu de cartes
function trimImg(im){
 try{const c=document.createElement('canvas'),w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;c.width=w;c.height=h;const X=c.getContext('2d');X.drawImage(im,0,0);
  const d=X.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=0,y1=0;
  for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){if(d[(y*w+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  if(x1<=x0||y1<=y0)return im;const o=document.createElement('canvas');o.width=x1-x0+2;o.height=y1-y0+2;o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);return o}catch(e){return im}
}
// palette des tuiles : dessus, reflet, bord, remplissage, ombre, motif
const TSTY=[
 {top:'#f0a848',hi:'#ffe2a0',lip:'#9a5422',f1:'#8a4a26',f2:'#4e2412',side:'#b8692e',tex:'wood',plat:'#c07a3a',blk:['#e85a4a','#b8302a'],tun:['#e0904a','#9a4e1e'],q:['#ffd84a','#ff9e1a']},
 {top:'#5ee05a',hi:'#c8ff8a',lip:'#2a9a3a',f1:'#a8643a',f2:'#5a3018',side:'#c07a48',tex:'dirt',plat:'#8a5a2a',blk:['#ff8a3a','#c8501a'],tun:['#3ad07a','#178a4a'],q:['#ffe14a','#ffa31a']},
 {top:'#8a96b8',hi:'#d8e2ff',lip:'#4a5270',f1:'#4a3a6a',f2:'#221a3a',side:'#6a5a8a',tex:'brick',plat:'#5a6a8a',blk:['#ff4a8a','#b0205a'],tun:['#4ad0b0','#1a7a6a'],q:['#4af0ff','#2a8aff']},
 {top:'#ffffff',hi:'#ffffff',lip:'#c8ccd8',f1:'#ffcf8a',f2:'#d8904a',side:'#ffe0b0',tex:'cabinet',plat:'#e8a86a',blk:['#ff6a5a','#d03a2a'],tun:['#e8ecf4','#9aa2b4'],q:['#ffd84a','#ff8a1a']},
 {top:'#a87ad8',hi:'#e2c8ff',lip:'#5a3a8a',f1:'#5a3a5a',f2:'#2a1630',side:'#7a5a8a',tex:'plank',plat:'#8a5a4a',blk:['#8a5ae0','#4a2a9a'],tun:['#6ae0a0','#2a8a5a'],q:['#c8ff4a','#5ad02a']},
 {top:'#ffffff',hi:'#ffffff',lip:'#a8d8ff',f1:'#5a9ae0',f2:'#2a4a9a',side:'#8ac0ff',tex:'ice',plat:'#bfe8ff',blk:['#6ac8ff','#2a78d0'],tun:['#8ae0ff','#3a8ac0'],q:['#fff27a','#ffb83a']},
 {top:'#fff6e0',hi:'#ffffff',lip:'#e0c898',f1:'#f0dcb0',f2:'#c8a070',side:'#fff0cc',tex:'stone',plat:'#4a9ae8',blk:['#ff5ab8','#c02a80'],tun:['#2a8aff','#1050c0'],q:['#ffe14a','#ff9a1a']},
 {top:'#ff3a6a',hi:'#ffa0b8',lip:'#8a1030',f1:'#3a2a4a',f2:'#120a1a',side:'#5a4a6a',tex:'metal',plat:'#5a4a6a',blk:['#ff3a3a','#8a0a1a'],tun:['#ff4a4a','#8a1a2a'],q:['#ff5ad8','#a01aff']}
];
const SPR={};
function sprite(key,w,h,ox,oy,f){let c=SPR[key];if(c)return c;c=document.createElement('canvas');c.width=w*2;c.height=h*2;const X=c.getContext('2d');X.scale(2,2);X.translate(ox,oy);f(X);c.ox=ox;c.oy=oy;c.w=w;c.h=h;SPR[key]=c;return c}
function texture(X,st,v){
 const R=mkRng(v*91+7);
 if(st.tex==='wood'){for(let y=4;y<TS;y+=9){X.fillStyle='rgba(0,0,0,.18)';X.fillRect(0,y,TS,1.5);X.fillStyle='rgba(255,220,160,.08)';X.fillRect(0,y+1.5,TS,1)}X.fillStyle='rgba(0,0,0,.15)';X.fillRect(6+v*9%20,4,1.5,9);X.fillRect(20-v*5%14,13,1.5,9)}
 else if(st.tex==='dirt'){for(let i=0;i<4;i++){const x=R()*TS,y=6+R()*(TS-8),r=2+R()*3.5;X.fillStyle='rgba(60,30,15,.35)';X.beginPath();X.ellipse(x,y+1,r,r*.7,0,0,7);X.fill();X.fillStyle=['#c8905a','#b07a4a','#d8a070'][i%3];X.beginPath();X.ellipse(x,y,r,r*.7,0,0,7);X.fill()}}
 else if(st.tex==='brick'){X.fillStyle='rgba(0,0,0,.3)';for(let y=0;y<TS;y+=8){X.fillRect(0,y,TS,1.5);const o=(y/8)%2?8:0;for(let x=o;x<TS;x+=16)X.fillRect(x,y,1.5,8)}X.fillStyle='rgba(255,255,255,.06)';X.fillRect(2,2,12,2)}
 else if(st.tex==='cabinet'){X.strokeStyle='rgba(120,60,20,.35)';X.lineWidth=1.5;X.strokeRect(4,4,TS-8,TS-8);X.fillStyle='#c88a3a';X.beginPath();X.arc(TS-9,TS/2,2,0,7);X.fill()}
 else if(st.tex==='plank'){for(let x=0;x<TS;x+=11){X.fillStyle='rgba(0,0,0,.25)';X.fillRect(x,0,1.5,TS)}X.fillStyle='#c8b8a0';X.beginPath();X.arc(4,5,1.3,0,7);X.arc(15,26,1.3,0,7);X.fill()}
 else if(st.tex==='ice'){for(let i=0;i<3;i++){const x=R()*TS,y=R()*TS;X.fillStyle='rgba(255,255,255,.18)';X.beginPath();X.moveTo(x,y);X.lineTo(x+6,y+3);X.lineTo(x+2,y+8);X.fill()}}
 else if(st.tex==='stone'){X.strokeStyle='rgba(150,110,60,.35)';X.lineWidth=1;X.strokeRect(1,1,TS/2-1,TS/2-1);X.strokeRect(TS/2,1,TS/2-1,TS/2-1);X.strokeRect(1,TS/2,TS-2,TS/2-1);if(v%3===0){X.fillStyle='#2a7ae0';X.fillRect(TS/2-3,TS-10,6,6)}}
 else if(st.tex==='metal'){X.strokeStyle='rgba(0,0,0,.4)';X.lineWidth=1.5;X.strokeRect(1,1,TS-2,TS-2);X.fillStyle='#8a7a9a';for(const[a,b]of[[4,4],[TS-5,4],[4,TS-5],[TS-5,TS-5]]){X.beginPath();X.arc(a,b,1.5,0,7);X.fill()}X.fillStyle='rgba(255,60,100,.15)';X.fillRect(0,TS/2-1,TS,2)}
}
// tuile de sol en relief : dessus visible, côtés éclairés, dessous ombré
function groundSprite(w,mask,v){
 const st=TSTY[w-1];return sprite('g'+w+'_'+mask+'_'+v,TS,TS+12,0,12,X=>{
  const top=mask&1,L=mask&2,Rr=mask&4,B=mask&8;
  const g=X.createLinearGradient(0,0,0,TS);g.addColorStop(0,st.f1);g.addColorStop(1,st.f2);X.fillStyle=g;X.fillRect(0,0,TS,TS);
  texture(X,st,v);
  if(L){const s=X.createLinearGradient(0,0,7,0);s.addColorStop(0,st.side);s.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=s;X.fillRect(0,0,7,TS);X.fillStyle='rgba(255,255,255,.25)';X.fillRect(0,0,1,TS)}
  if(Rr){const s=X.createLinearGradient(TS-8,0,TS,0);s.addColorStop(0,'rgba(0,0,0,0)');s.addColorStop(1,'rgba(0,0,0,.45)');X.fillStyle=s;X.fillRect(TS-8,0,8,TS)}
  if(B){X.fillStyle='rgba(0,0,0,.35)';X.fillRect(0,TS-5,TS,5);if(st.tex==='ice'){X.fillStyle='rgba(220,245,255,.9)';for(let i=0;i<3;i++){const x=4+i*10+v%4;X.beginPath();X.moveTo(x,TS);X.lineTo(x+4,TS);X.lineTo(x+2,TS+7+(i+v)%3*3);X.fill()}}}
  if(top){
   // dessus en perspective : une bande plus claire qui dépasse vers le haut
   X.fillStyle=st.lip;X.beginPath();X.roundRect(L?-0:0,-6,TS,16,L&&Rr?6:L?[6,0,0,6]:Rr?[0,6,6,0]:0);X.fill();
   const tg=X.createLinearGradient(0,-8,0,6);tg.addColorStop(0,st.hi);tg.addColorStop(1,st.top);X.fillStyle=tg;X.beginPath();X.roundRect(0,-8,TS,12,L&&Rr?6:L?[6,0,0,6]:Rr?[0,6,6,0]:0);X.fill();
   X.fillStyle='rgba(255,255,255,.35)';X.fillRect(L?4:0,-7,TS-(L?4:0)-(Rr?4:0),1.5);
   const R=mkRng(v*13+w);
   if(st.tex==='dirt'){for(let i=0;i<7;i++){const x=R()*TS;X.fillStyle=i%2?'#3ac83a':'#8af060';X.beginPath();X.moveTo(x-2,-4);X.quadraticCurveTo(x+(R()-.5)*4,-12-R()*5,x+1.5,-4);X.fill()}
    if(v%3===0){const x=6+R()*20,c=['#ff4a8a','#ffd84a','#6ac8ff','#ff8a3a'][v%4];X.strokeStyle='#2a8a2a';X.lineWidth=1.2;X.beginPath();X.moveTo(x,-4);X.lineTo(x,-13);X.stroke();X.fillStyle=c;for(let a=0;a<5;a++){X.beginPath();X.arc(x+Math.cos(a*1.26)*2.6,-14+Math.sin(a*1.26)*2.6,1.8,0,7);X.fill()}X.fillStyle='#fff';X.beginPath();X.arc(x,-14,1.2,0,7);X.fill()}}
   if(st.tex==='ice'||(st.tex==='stone'&&v%4===0)){X.fillStyle='#fff';for(let i=0;i<4;i++){X.beginPath();X.arc(i*9+3+v%3,-7,4.5,Math.PI,0);X.fill()}}
   if(st.tex==='stone'&&v%5===1){X.fillStyle='#ff4ab8';for(let i=0;i<5;i++){X.beginPath();X.arc(8+i*4+R()*3,-9-R()*4,2.2,0,7);X.fill()}X.fillStyle='#3a9a3a';X.fillRect(8,-6,18,2)}
   if(st.tex==='metal'){X.fillStyle='#ff3a6a';X.shadowColor='#ff3a6a';X.shadowBlur=6;X.fillRect(0,-1,TS,2);X.shadowBlur=0}
   if(st.tex==='brick'&&v%2===0){X.fillStyle='rgba(180,220,255,.25)';X.fillRect(2,-6,TS-4,3)}
   if(st.tex==='wood'){X.fillStyle='rgba(120,60,20,.35)';X.fillRect(TS/2-1,-7,1.2,10)}
  }
 });
}
function blockSprite(w,kind){
 const st=TSTY[w-1];return sprite('b'+w+kind,TS,TS+6,0,6,X=>{
  if(kind==='B'){const g=X.createLinearGradient(0,0,0,TS);g.addColorStop(0,st.blk[0]);g.addColorStop(1,st.blk[1]);X.fillStyle=g;X.beginPath();X.roundRect(0,0,TS,TS,4);X.fill();
   X.fillStyle='rgba(255,255,255,.35)';X.beginPath();X.roundRect(0,-5,TS,8,[5,5,0,0]);X.fill();X.fillStyle=st.blk[0];X.fillRect(0,-1,TS,2);
   X.fillStyle='rgba(0,0,0,.28)';X.fillRect(0,TS/2-1,TS,2);X.fillRect(TS/2-1,0,2,TS/2);X.fillRect(8,TS/2,2,TS/2);X.fillRect(24,TS/2,2,TS/2);X.fillStyle='rgba(255,255,255,.18)';X.fillRect(2,2,TS/2-4,2);X.fillRect(TS/2+2,2,TS/2-4,2)}
  else if(kind==='u'){X.fillStyle='#5a4a5a';X.beginPath();X.roundRect(0,0,TS,TS,5);X.fill();X.fillStyle='#7a6a7a';X.beginPath();X.roundRect(0,-5,TS,8,[5,5,0,0]);X.fill();X.fillStyle='rgba(0,0,0,.3)';for(const[a,b]of[[5,5],[TS-7,5],[5,TS-7],[TS-7,TS-7]])X.fillRect(a,b,2,2)}
  else if(kind==='='){X.fillStyle='rgba(0,0,0,.3)';X.fillRect(2,10,TS-4,3);X.fillStyle=st.plat;X.beginPath();X.roundRect(0,-4,TS,14,3);X.fill();X.fillStyle='rgba(255,255,255,.4)';X.beginPath();X.roundRect(0,-5,TS,6,[3,3,0,0]);X.fill();X.fillStyle='rgba(0,0,0,.25)';X.fillRect(0,7,TS,3);X.fillRect(TS/2-.5,-2,1,10)}
  else if(kind==='^'){for(let i=0;i<3;i++){const x=i*11;const g=X.createLinearGradient(x,0,x+11,0);g.addColorStop(0,'#f0f4ff');g.addColorStop(.5,'#a8b0c8');g.addColorStop(1,'#5a6078');X.fillStyle=g;X.beginPath();X.moveTo(x,TS);X.lineTo(x+5.5,10);X.lineTo(x+11,TS);X.fill();X.fillStyle='#ff5a5a';X.beginPath();X.arc(x+5.5,12,1.4,0,7);X.fill()}X.fillStyle='#4a4e60';X.fillRect(0,TS-4,TS,4)}
  else if(kind==='x'){const g=groundSprite(w,1,0);X.drawImage(g,0,-12,TS,TS+12);X.strokeStyle='rgba(20,8,4,.9)';X.lineWidth=2;X.beginPath();X.moveTo(5,-6);X.lineTo(12,8);X.lineTo(8,20);X.lineTo(14,TS);X.moveTo(12,8);X.lineTo(22,14);X.lineTo(27,TS);X.moveTo(22,14);X.lineTo(30,6);X.stroke();X.fillStyle='rgba(255,200,120,.25)';X.fillRect(13,8,2,3)}
  else if(kind==='J'){X.fillStyle='#2a2a3a';X.fillRect(4,24,24,8);X.strokeStyle='#e8ecf8';X.lineWidth=3;X.beginPath();for(let i=0;i<4;i++){X.moveTo(6,24-i*4);X.lineTo(26,22-i*4)}X.stroke();const g=X.createLinearGradient(0,0,0,12);g.addColorStop(0,'#ff8ab0');g.addColorStop(1,'#e02a6a');X.fillStyle=g;X.beginPath();X.roundRect(-1,2,TS+2,10,5);X.fill();X.fillStyle='rgba(255,255,255,.5)';X.fillRect(4,3,TS-8,2)}
  else if(kind==='T'||kind==='t'){const lip=kind==='T',x0=lip?-2:2,ww=lip?TS+4:TS-4;const g=X.createLinearGradient(x0,0,x0+ww,0);g.addColorStop(0,st.tun[1]);g.addColorStop(.25,st.tun[0]);g.addColorStop(.4,'#ffffff');g.addColorStop(.55,st.tun[0]);g.addColorStop(1,st.tun[1]);X.fillStyle=g;X.fillRect(x0,lip?2:0,ww,lip?TS-2:TS);
   if(lip){X.fillStyle=st.tun[1];X.beginPath();X.ellipse(TS/2,2,ww/2,5,0,0,7);X.fill();X.fillStyle='#120812';X.beginPath();X.ellipse(TS/2,2,ww/2-4,3.2,0,0,7);X.fill();X.fillStyle='rgba(0,0,0,.35)';X.fillRect(x0,TS-6,ww,3)}}
 });
}
function qBlock(X,x,y,w,t,bob){
 const st=TSTY[w-1];const by=y-(bob>0?Math.sin(bob*Math.PI)*10:0),p=Math.sin(t*3+x*.05)*.5+.5;
 glow(X,x+16,by+16,30,'rgba(255,220,90,'+(.18+.15*p)+')');
 const g=X.createLinearGradient(0,by,0,by+TS);g.addColorStop(0,st.q[0]);g.addColorStop(1,st.q[1]);X.fillStyle=g;X.beginPath();X.roundRect(x,by,TS,TS,6);X.fill();
 X.fillStyle='rgba(255,255,255,.5)';X.beginPath();X.roundRect(x,by-5,TS,8,[6,6,0,0]);X.fill();
 const sx=((t*40+x)%90)-20;if(sx>0&&sx<TS){X.save();X.beginPath();X.roundRect(x,by,TS,TS,6);X.clip();X.fillStyle='rgba(255,255,255,.45)';X.beginPath();X.moveTo(x+sx,by);X.lineTo(x+sx+6,by);X.lineTo(x+sx-4,by+TS);X.lineTo(x+sx-10,by+TS);X.fill();X.restore()}
 X.fillStyle='rgba(0,0,0,.25)';X.fillRect(x+2,by+TS-4,TS-4,3);
 X.fillStyle='#fff';X.font='900 22px "Baloo 2",sans-serif';X.textAlign='center';X.fillStyle='rgba(120,50,0,.6)';X.fillText('?',x+17,by+25);X.fillStyle='#fff';X.fillText('?',x+16,by+24);
}
/* ---------- décors des mondes : plans en parallaxe mis en cache + éléments animés ---------- */
const BGS=1.25,LCACHE=new Map(),LMAX=30;
function hexA(h,a){const n=parseInt(h.slice(1),16);return'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')'}
function mix(a,b,t){const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);const c=(s)=>Math.round(((A>>s)&255)*(1-t)+((B>>s)&255)*t);return'#'+((1<<24)+(c(16)<<16)+(c(8)<<8)+c(0)).toString(16).slice(1)}
function lgrad(X,y0,y1,stops){const g=X.createLinearGradient(0,y0,0,y1);stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g}
function seg(key,segW,H,draw){
 let c=LCACHE.get(key);if(c){LCACHE.delete(key);LCACHE.set(key,c);return c}
 c=document.createElement('canvas');c.width=Math.ceil(segW*BGS);c.height=Math.ceil(H*BGS);const X=c.getContext('2d');X.scale(BGS,BGS);draw(X);
 LCACHE.set(key,c);if(LCACHE.size>LMAX){const k=LCACHE.keys().next().value;const o=LCACHE.get(k);o.width=o.height=1;LCACHE.delete(k)}return c;
}
// un plan : segments mis en cache, puis éléments animés propres à chaque segment
function plane(X,w,li,camX,vw,top,H,par,segW,draw,live){
 const o=camX*par,i0=Math.floor(o/segW),i1=Math.floor((o+vw)/segW);
 for(let i=i0;i<=i1;i++){const sx=i*segW-o;
  if(draw){const c=seg(w+'_'+li+'_'+i,segW,H,X2=>draw(X2,i,mkRng(hash(i,w,li*7+3))));X.drawImage(c,sx,top,segW,H)}
  if(live){X.save();X.translate(sx,top);live(X,i,mkRng(hash(i,w,li*7+3)),G.t);X.restore()}}
}
/* --- petites briques de dessin --- */
function cloud(X,x,y,s,c1,c2){X.fillStyle=c2;for(const[a,b,r]of[[-30,6,20],[0,8,24],[30,6,19],[-14,-8,20],[14,-12,24]]){X.beginPath();X.arc(x+a*s,y+b*s+4*s,r*s,0,7);X.fill()}
 X.fillStyle=c1;for(const[a,b,r]of[[-30,4,18],[0,6,22],[30,4,17],[-14,-10,18],[14,-14,22]]){X.beginPath();X.arc(x+a*s,y+b*s,r*s,0,7);X.fill()}}
function hills(X,W,H,base,amp,col,r,n=4){X.fillStyle=col;X.beginPath();X.moveTo(0,H);X.lineTo(0,base);const ph=r()*6;for(let x=0;x<=W;x+=8){X.lineTo(x,base-Math.sin(x/W*Math.PI*n/2+ph)*amp*.5-Math.sin(x/W*Math.PI*n*1.3+ph*2)*amp*.25-amp*.4)}X.lineTo(W,H);X.fill()}
// collines raccordées entre segments : on travaille en coordonnée monde
function ridge(X,i,W,H,base,amp,col,f1,f2,edge){X.fillStyle=col;X.beginPath();X.moveTo(0,H);for(let x=0;x<=W;x+=6){const gx=i*W+x;X.lineTo(x,base-amp*(.55*Math.sin(gx*f1)+.3*Math.sin(gx*f2+1.7)+.15*Math.sin(gx*f2*2.3)))}X.lineTo(W,H);X.fill();
 if(edge){X.strokeStyle=edge;X.lineWidth=3;X.beginPath();for(let x=0;x<=W;x+=6){const gx=i*W+x,y=base-amp*(.55*Math.sin(gx*f1)+.3*Math.sin(gx*f2+1.7)+.15*Math.sin(gx*f2*2.3))+2;x?X.lineTo(x,y):X.moveTo(x,y)}X.stroke()}}
function tree(X,x,y,s,c,r){X.fillStyle=c.trunk;X.beginPath();X.moveTo(x-5*s,y);X.lineTo(x-3*s,y-60*s);X.lineTo(x+3*s,y-60*s);X.lineTo(x+5*s,y);X.fill();
 const blobs=[[0,-80,34],[-26,-62,26],[26,-64,27],[-12,-98,24],[14,-100,22],[0,-58,26]];
 X.fillStyle=c.dark;for(const[a,b,rr]of blobs){X.beginPath();X.arc(x+a*s+2*s,y+b*s+4*s,rr*s,0,7);X.fill()}
 X.fillStyle=c.mid;for(const[a,b,rr]of blobs){X.beginPath();X.arc(x+a*s,y+b*s,rr*s,0,7);X.fill()}
 X.fillStyle=c.lite;for(const[a,b,rr]of blobs.slice(0,5)){X.beginPath();X.arc(x+a*s-rr*s*.3,y+b*s-rr*s*.35,rr*s*.5,0,7);X.fill()}
 if(c.fruit){X.fillStyle=c.fruit;for(let k=0;k<5;k++){X.beginPath();X.arc(x+(r()-.5)*60*s,y-(60+r()*45)*s,3.2*s,0,7);X.fill()}}}
function pine(X,x,y,s,c1,c2,snow){for(let k=0;k<4;k++){const yy=y-k*26*s,w=(40-k*8)*s;X.fillStyle=c2;X.beginPath();X.moveTo(x-w-2,yy);X.lineTo(x,yy-44*s);X.lineTo(x+w+2,yy);X.fill();X.fillStyle=c1;X.beginPath();X.moveTo(x-w,yy-2);X.lineTo(x,yy-44*s);X.lineTo(x+w*.2,yy-2);X.fill();
  if(snow){X.fillStyle=snow;X.beginPath();X.moveTo(x-w*.75,yy-8*s);X.quadraticCurveTo(x,yy-2*s,x+w*.75,yy-8*s);X.lineTo(x+w*.3,yy-22*s);X.lineTo(x-w*.3,yy-22*s);X.fill()}}
 X.fillStyle='#4a2a1a';X.fillRect(x-4*s,y,8*s,12*s)}
function frameP(X,x,y,w,h,i,gold){X.fillStyle='rgba(0,0,0,.25)';X.fillRect(x-2,y+4,w+10,h+10);X.fillStyle=gold||'#e8b040';X.fillRect(x-5,y-5,w+10,h+10);X.fillStyle='rgba(255,255,255,.35)';X.fillRect(x-5,y-5,w+10,3);X.fillStyle='#fff8ee';X.fillRect(x,y,w,h);
 const im=photoAt(i);if(im){const s=Math.min(w/im.width,h/im.height)*.9;X.drawImage(im,x+w/2-im.width*s/2,y+h/2-im.height*s/2,im.width*s,im.height*s)}}
function lampGlow(X,x,y,r,c){glow(X,x,y,r,c)}
function windowLit(X,x,y,w,h,c){X.fillStyle=c;X.fillRect(x,y,w,h);X.fillStyle='rgba(255,255,255,.35)';X.fillRect(x,y,w,2)}

/* --- les 8 mondes --- */
const WBG=[
/* 1 La Maison : salon chaleureux un soir d'orage */
{sky:['#5a2a7a','#b8467a','#ff8a6a'],
 layers:[
  {par:.12,seg:600,d(X,i,r,H){X.fillStyle='rgba(255,255,255,.07)';for(let x=0;x<600;x+=40)X.fillRect(x,0,18,H);X.fillStyle='rgba(255,220,240,.12)';for(let x=20;x<600;x+=40)for(let y=20;y<H;y+=48){X.beginPath();X.arc(x+9,y+(x/40%2)*24,3,0,7);X.fill()}
   // grande fenêtre sur l'orage
   const wx=60+r()*180,wy=50;X.fillStyle='#2a1440';X.fillRect(wx-14,wy-14,212,232);const sg=lgrad(X,wy,wy+200,['#141a4a','#3a2a7a','#6a3a8a']);X.fillStyle=sg;X.fillRect(wx,wy,184,200);
   X.fillStyle='#fff';for(let k=0;k<14;k++)X.fillRect(wx+r()*184,wy+r()*120,1.5,1.5);X.fillStyle='#3a2a6a';X.beginPath();X.moveTo(wx,wy+200);for(let x=0;x<=184;x+=23)X.lineTo(wx+x,wy+150-r()*40);X.lineTo(wx+184,wy+200);X.fill();
   X.fillStyle='#ffd88a';for(let k=0;k<8;k++)X.fillRect(wx+8+r()*170,wy+160+r()*30,4,5);
   X.fillStyle='#f2d6b0';X.fillRect(wx+88,wy,8,200);X.fillRect(wx,wy+96,184,8);X.strokeStyle='#f2d6b0';X.lineWidth=10;X.strokeRect(wx,wy,184,200);
   X.fillStyle='#e8486a';X.beginPath();X.moveTo(wx-30,wy-24);X.quadraticCurveTo(wx+10,wy+100,wx-10,wy+250);X.lineTo(wx-40,wy+250);X.fill();X.beginPath();X.moveTo(wx+214,wy-24);X.quadraticCurveTo(wx+174,wy+100,wx+194,wy+250);X.lineTo(wx+224,wy+250);X.fill();
   X.fillStyle='#ff7a8a';X.fillRect(wx-44,wy-30,272,12);X.fillStyle='#ffd23f';X.beginPath();X.arc(wx-44,wy-24,8,0,7);X.arc(wx+228,wy-24,8,0,7);X.fill();
   const fx=wx+260+r()*60;frameP(X,fx,80+r()*30,64,52,i*3);frameP(X,fx+10,190,46,58,i*3+1,'#ff9ad0')},
   l(X,i,r,t){const wx=60+r()*180,wy=50;const fl=Math.max(0,Math.sin(t*.9+i*2.1)*12-11);if(fl>0){X.fillStyle='rgba(220,230,255,'+fl*.8+')';X.fillRect(wx,wy,184,200)}
    X.strokeStyle='rgba(170,190,255,.45)';X.lineWidth=1;X.beginPath();for(let k=0;k<22;k++){const rx=wx+((k*37+t*60)%184),ry=wy+((k*53+t*420)%200);X.moveTo(rx,ry);X.lineTo(rx-3,ry+9)}X.stroke()}},
  {par:.38,seg:520,d(X,i,r,H){const k=r();
   if(k<.5){// bibliothèque colorée
    const bx=60+r()*200;X.fillStyle='#7a3a2a';X.fillRect(bx,150,170,H-150);X.fillStyle='#5a2418';for(let s=0;s<5;s++){X.fillRect(bx+6,160+s*56,158,8);for(let b=0,x=bx+10;x<bx+156;b++){const bw=8+r()*8,bh=28+r()*16;X.fillStyle=['#ff5a6a','#3ab0ff','#ffd23f','#5ad07a','#b25aff','#ff9a3a'][(b+s*2)%6];X.fillRect(x,208+s*56-bh,bw,bh);X.fillStyle='rgba(255,255,255,.3)';X.fillRect(x+1,208+s*56-bh+4,bw-2,2);x+=bw+1}X.fillStyle='#5a2418'}}
   else{// horloge et plante
    const cx=120+r()*200;X.fillStyle='#8a4a2a';X.fillRect(cx-26,150,52,H-150);X.fillStyle='#fff6e0';X.beginPath();X.arc(cx,190,22,0,7);X.fill();X.strokeStyle='#5a2a1a';X.lineWidth=3;X.beginPath();X.moveTo(cx,190);X.lineTo(cx,174);X.moveTo(cx,190);X.lineTo(cx+12,194);X.stroke();X.fillStyle='#ffd23f';X.beginPath();X.arc(cx,290,12,0,7);X.fill();
    const px=cx+150;X.fillStyle='#ff7a4a';X.beginPath();X.moveTo(px-24,H);X.lineTo(px-30,330);X.lineTo(px+30,330);X.lineTo(px+24,H);X.fill();for(let l=0;l<9;l++){X.save();X.translate(px,330);X.rotate(-1.4+l*.35);X.fillStyle=l%2?'#2ac86a':'#5ae08a';X.beginPath();X.ellipse(0,-40,10,42,0,0,7);X.fill();X.restore()}}
   // guirlande
   X.strokeStyle='#5a2a3a';X.lineWidth=1.5;X.beginPath();X.moveTo(0,26);X.quadraticCurveTo(260,90,520,26);X.stroke()},
   l(X,i,r,t){for(let b=0;b<12;b++){const bx=b*43+20,by=26+Math.sin(bx/520*Math.PI)*31;const on=.55+.45*Math.sin(t*3+b*1.7);glow(X,bx,by+4,12,['rgba(255,210,90,','rgba(255,90,170,','rgba(90,200,255,','rgba(120,255,140,'][b%4]+on+')');X.fillStyle=['#ffd23f','#ff5aa0','#5ac8ff','#7aff8a'][b%4];X.beginPath();X.arc(bx,by+4,3,0,7);X.fill()}}},
  {par:.62,seg:640,d(X,i,r,H){const k=r();
   if(k<.4){// canapé bleu canard
    const x=80;X.fillStyle='#0a7a8a';X.beginPath();X.roundRect(x,300,240,84,18);X.fill();X.fillStyle='#14a0b0';X.beginPath();X.roundRect(x+20,270,200,60,16);X.fill();X.fillStyle='#0a6a78';X.beginPath();X.roundRect(x-16,290,40,94,14);X.roundRect(x+216,290,40,94,14);X.fill();
    X.fillStyle='#ffd23f';X.beginPath();X.roundRect(x+40,284,44,36,10);X.fill();X.fillStyle='#ff5a8a';X.beginPath();X.roundRect(x+150,284,44,36,10);X.fill();X.fillStyle='rgba(255,255,255,.2)';X.fillRect(x+24,274,190,4)}
   else if(k<.75){// cheminée
    const x=200;X.fillStyle='#c84a3a';X.fillRect(x,230,200,154);X.fillStyle='rgba(0,0,0,.15)';for(let y=236;y<384;y+=14)for(let xx=x+((y/14)%2)*14;xx<x+200;xx+=28)X.fillRect(xx,y,26,1.5);X.fillStyle='#f2d6b0';X.fillRect(x-14,220,228,16);X.fillStyle='#1a0a08';X.beginPath();X.roundRect(x+50,290,100,94,[40,40,0,0]);X.fill();
    frameP(X,x+76,160,48,44,i*5+2)}
   else{// lampe sur pied
    const x=300;X.fillStyle='#2a1a2a';X.fillRect(x-3,200,6,184);X.fillStyle='#ffcf6a';X.beginPath();X.moveTo(x-34,206);X.lineTo(x+34,206);X.lineTo(x+22,160);X.lineTo(x-22,160);X.fill();X.fillStyle='#ff9a4a';X.fillRect(x-34,202,68,6)}},
   l(X,i,r,t){const k=r();if(k>=.4&&k<.75){const x=200;glow(X,x+100,340,120,'rgba(255,150,60,.35)');for(let f=0;f<6;f++){const fh=26+Math.sin(t*9+f*1.3)*8;X.fillStyle=['#ffd23f','#ff8a2a','#ff5a3a'][f%3];X.beginPath();X.ellipse(x+68+f*13,380-fh/2,7,fh/2,0,0,7);X.fill()}}
    else if(k>=.75){glow(X,300,200,130,'rgba(255,210,120,'+(.3+.03*Math.sin(t*2))+')')}}}
 ]},
/* 2 Le Parc : grand soleil, collines vertes */
{sky:['#2a9aff','#7ad0ff','#d8f4ff'],sun:{x:.78,y:80,r:38,c:'#fff6a0',g:'rgba(255,240,150,.55)'},clouds:'#ffffff',
 layers:[
  {par:.08,seg:700,d(X,i,r,H){ridge(X,i,700,H,250,70,'#9ab8ff',.004,.011);ridge(X,i,700,H,262,40,'#b8ccff',.006,.017)}},
  {par:.22,seg:600,d(X,i,r,H){ridge(X,i,600,H,300,50,'#5ad07a',.006,.015,'#8af0a0');for(let k=0;k<3;k++){const x=r()*600;tree(X,x,330+r()*20,.55,{trunk:'#8a5a3a',dark:'#2a9a5a',mid:'#3ab86a',lite:'#7ae08a'},r)}}},
  {par:.45,seg:560,d(X,i,r,H){ridge(X,i,560,H,345,30,'#2ab04a',.008,.02,'#6ae06a');for(let k=0;k<3;k++){const x=40+k*180+r()*60;tree(X,x,370,.9+r()*.3,{trunk:'#7a4a2a',dark:'#1a8a3a',mid:'#2aaa4a',lite:'#8aea6a',fruit:r()<.5?'#ff4a6a':'#ffd23f'},r)}
   X.fillStyle='#fff';for(let x=0;x<560;x+=22){X.fillRect(x,350,6,34);X.beginPath();X.moveTo(x,350);X.lineTo(x+3,344);X.lineTo(x+6,350);X.fill()}X.fillRect(0,358,560,4);X.fillRect(0,372,560,4)}},
  {par:.7,seg:620,d(X,i,r,H){const k=r();if(k<.5){X.fillStyle='#3a2a3a';X.fillRect(300,220,7,164);X.fillStyle='#2a1a2a';X.beginPath();X.roundRect(288,208,31,18,6);X.fill();X.fillStyle='#fff6c0';X.fillRect(294,212,19,10)}
   else{X.fillStyle='#c86a3a';X.beginPath();X.roundRect(120,330,150,12,4);X.fill();X.fillRect(126,342,8,42);X.fillRect(256,342,8,42);X.fillStyle='#e88a4a';X.beginPath();X.roundRect(120,302,150,10,4);X.fill();X.beginPath();X.roundRect(120,316,150,10,4);X.fill()}
   for(let f=0;f<14;f++){const x=r()*620,c=['#ff4a8a','#ffd23f','#ff8a3a','#b25aff','#fff'][f%5];X.fillStyle='#2a9a3a';X.fillRect(x,368,2,16);X.fillStyle=c;for(let a=0;a<5;a++){X.beginPath();X.arc(x+1+Math.cos(a*1.26)*3.5,366+Math.sin(a*1.26)*3.5,2.6,0,7);X.fill()}X.fillStyle='#ffd23f';X.beginPath();X.arc(x+1,366,1.8,0,7);X.fill()}},
   l(X,i,r,t){// papillons
    for(let b=0;b<2;b++){const bx=100+b*260+Math.sin(t*.7+i+b)*80,by=260+Math.sin(t*1.3+b*2+i)*40,fl=Math.abs(Math.sin(t*14+b));X.fillStyle=b?'#ff6ab8':'#ffb83a';X.beginPath();X.ellipse(bx-4*fl,by,5*fl+1,4,0,0,7);X.ellipse(bx+4*fl,by,5*fl+1,4,0,0,7);X.fill();X.fillStyle='#2a1a2a';X.fillRect(bx-.8,by-3,1.6,6)}}}
 ],
 live(X,vw,vh,top,t){for(let k=0;k<4;k++){const x=((k*260-t*(18+k*4))%(vw+300)+vw+300)%(vw+300)-150,y=top+150+k*28;X.strokeStyle='#2a2a3a';X.lineWidth=1.6;const fl=Math.sin(t*8+k)*4;X.beginPath();X.moveTo(x-7,y+fl);X.quadraticCurveTo(x-3,y-3,x,y);X.quadraticCurveTo(x+3,y-3,x+7,y+fl);X.stroke()}}},
/* 3 La Ville : néons sous la pluie */
{sky:['#140a40','#5a1a7a','#ff3a8a'],sun:{x:.3,y:120,r:56,c:'#ffd0f0',g:'rgba(255,120,220,.5)',stripes:'#ff6ab0'},stars:true,
 layers:[
  {par:.1,seg:500,d(X,i,r,H){for(let k=0;k<7;k++){const x=k*72+r()*10,h=120+r()*150,w=56+r()*20;X.fillStyle='#4a2a8a';X.fillRect(x,384-h,w,h);X.fillStyle='rgba(255,180,255,.35)';for(let wy=384-h+8;wy<380;wy+=12)for(let wx=x+5;wx<x+w-6;wx+=9)if(r()<.35)X.fillRect(wx,wy,4,5)}}},
  {par:.3,seg:520,d(X,i,r,H){for(let k=0;k<4;k++){const x=k*130+r()*20,h=170+r()*130,w=100+r()*20;X.fillStyle='#2a1a5a';X.fillRect(x,384-h,w,h);X.fillStyle='#3a2a6a';X.fillRect(x,384-h,w,6);
    for(let wy=384-h+16;wy<370;wy+=20)for(let wx=x+8;wx<x+w-12;wx+=16)if(r()<.5){X.fillStyle=['#ffd88a','#7af0ff','#ff8ad8','#fff'][(wx+wy)%4];X.fillRect(wx,wy,9,11)}
    if(r()<.5){X.fillStyle='#1a1040';X.fillRect(x+w/2-2,384-h-30,4,30);X.fillStyle='#ff3a5a';X.beginPath();X.arc(x+w/2,384-h-30,3,0,7);X.fill()}}}},
  {par:.55,seg:600,d(X,i,r,H){const x=60+r()*140,h=220+r()*60;X.fillStyle='#1c1238';X.fillRect(x,384-h,240,h);for(let wy=384-h+20;wy<360;wy+=26)for(let wx=x+14;wx<x+230;wx+=22)if(r()<.45){X.fillStyle=r()<.5?'#ffcf6a':'#6ae0ff';X.fillRect(wx,wy,12,14)}
   X.strokeStyle='#3a2a5a';X.lineWidth=3;for(let s=0;s<3;s++){const sy=384-h+60+s*70;X.strokeRect(x+170,sy,60,40);X.beginPath();X.moveTo(x+170,sy+40);X.lineTo(x+230,sy+70);X.stroke()}
   X.fillStyle='#2a2040';X.fillRect(440,230,8,154);X.fillRect(420,226,40,6)},
   l(X,i,r,t){const x=60+r()*140,h=220+r()*60;const c=['#ff3a9a','#3affe0','#ffd23a'][((i%3)+3)%3];const on=Math.sin(t*7+i*3)>-.92?1:.2;X.save();X.globalAlpha=on;X.shadowColor=c;X.shadowBlur=18;X.strokeStyle=c;X.lineWidth=4;X.beginPath();X.roundRect(x+20,384-h+28,110,34,8);X.stroke();X.fillStyle=c;X.font='900 20px "Baloo 2",sans-serif';X.textAlign='center';X.fillText(['NUIT','CAFÉ','OPEN'][((i%3)+3)%3],x+75,384-h+52);X.restore();
    glow(X,444,240,90,'rgba(255,220,150,.35)')}}
 ],
 live(X,vw,vh,top,t){X.strokeStyle='rgba(200,170,255,.35)';X.lineWidth=1;X.beginPath();for(let k=0;k<70;k++){const x=(k*67+t*40)%vw,y=(k*131+t*620)%vh;X.moveTo(x,y);X.lineTo(x-4,y+14)}X.stroke();
  for(let k=0;k<2;k++){const a=Math.sin(t*.4+k*2)*.5;X.save();X.translate(vw*(.25+k*.5),top+384);X.rotate(a);const g=X.createLinearGradient(0,0,0,-400);g.addColorStop(0,'rgba(140,220,255,.18)');g.addColorStop(1,'rgba(140,220,255,0)');X.fillStyle=g;X.beginPath();X.moveTo(-6,0);X.lineTo(-60,-420);X.lineTo(60,-420);X.lineTo(6,0);X.fill();X.restore()}}},
/* 4 La Cuisine géante : carrelage menthe, soleil par la fenêtre */
{sky:['#5ad8c8','#9ef0dc','#fff0c8'],
 layers:[
  {par:.12,seg:512,d(X,i,r,H){X.strokeStyle='rgba(255,255,255,.4)';X.lineWidth=2;for(let y=0;y<H;y+=32)for(let x=0;x<512;x+=32)X.strokeRect(x,y,32,32);X.fillStyle='rgba(0,120,120,.08)';for(let y=0;y<H;y+=64)for(let x=(y/64%2)*32;x<512;x+=64)X.fillRect(x,y,32,32);
   const wx=100+r()*200;X.fillStyle='#fff';X.fillRect(wx-12,60,184,164);const g=lgrad(X,70,214,['#3ab0ff','#bfeaff']);X.fillStyle=g;X.fillRect(wx,72,160,140);cloud(X,wx+50,110,.6,'#fff','#e0f0ff');X.fillStyle='#ffe14a';X.beginPath();X.arc(wx+120,100,18,0,7);X.fill();X.fillStyle='#fff';X.fillRect(wx+76,72,8,140);X.fillRect(wx,138,160,8);
   X.fillStyle='#ff5a6a';for(let k=0;k<8;k++){X.beginPath();X.moveTo(wx-12+k*23,60);X.lineTo(wx+11+k*23,60);X.lineTo(wx-.5+k*23,82);X.fill()}X.fillStyle='#fff';for(let k=0;k<8;k++){X.beginPath();X.arc(wx-.5+k*23,62,4,0,7);X.fill()}}},
  {par:.35,seg:560,d(X,i,r,H){X.fillStyle='#c86a3a';X.fillRect(0,150,560,10);X.fillStyle='#a8542a';X.fillRect(0,160,560,4);
   for(let k=0;k<6;k++){const x=20+k*90+r()*20,h=40+r()*30,c=['#ff5a5a','#ffb83a','#5ad07a','#b25aff','#3ab0ff','#ff7ad8'][k];X.fillStyle='rgba(255,255,255,.55)';X.beginPath();X.roundRect(x,150-h,50,h,8);X.fill();X.fillStyle=c;X.beginPath();X.roundRect(x+4,150-h*.7,42,h*.7-3,6);X.fill();X.fillStyle='#e8c070';X.fillRect(x-2,150-h-8,54,10);X.fillStyle='rgba(255,255,255,.6)';X.fillRect(x+6,150-h+6,6,h-14)}
   for(let k=0;k<3;k++){const x=80+k*170;X.strokeStyle='#8a5a3a';X.lineWidth=2;X.beginPath();X.moveTo(x,164);X.lineTo(x,190);X.stroke();X.fillStyle='#e8884a';X.beginPath();X.arc(x,214,26,0,7);X.fill();X.fillStyle='#ffb06a';X.beginPath();X.arc(x-8,206,10,0,7);X.fill();X.fillStyle='#c86a3a';X.fillRect(x-4,184,8,10)}}},
  {par:.6,seg:620,d(X,i,r,H){const k=r();
   if(k<.5){// théière géante
    const x=180;X.fillStyle='#ff6a8a';X.beginPath();X.ellipse(x,320,90,64,0,0,7);X.fill();X.fillStyle='#ff9ab0';X.beginPath();X.ellipse(x-30,296,34,18,-.4,0,7);X.fill();X.fillStyle='#ff6a8a';X.beginPath();X.moveTo(x+80,320);X.quadraticCurveTo(x+150,300,x+150,250);X.lineTo(x+136,250);X.quadraticCurveTo(x+130,296,x+78,300);X.fill();
    X.strokeStyle='#ff6a8a';X.lineWidth=12;X.beginPath();X.arc(x-96,316,30,1.6,4.7);X.stroke();X.fillStyle='#fff';for(let d=0;d<6;d++){X.beginPath();X.arc(x-60+d*24,330,6,0,7);X.fill()}X.fillStyle='#e84a6a';X.beginPath();X.ellipse(x,258,40,10,0,0,7);X.fill();X.beginPath();X.arc(x,246,10,0,7);X.fill()}
   else{// corbeille de fruits
    const x=360;X.fillStyle='#c8843a';X.beginPath();X.moveTo(x-110,330);X.lineTo(x+110,330);X.lineTo(x+80,384);X.lineTo(x-80,384);X.fill();X.strokeStyle='rgba(0,0,0,.2)';X.lineWidth=2;for(let l=0;l<5;l++){X.beginPath();X.moveTo(x-100+l*8,340+l*9);X.lineTo(x+100-l*8,340+l*9);X.stroke()}
    for(const[a,b,rr,c]of[[-60,310,30,'#ff3a3a'],[0,300,34,'#ffb02a'],[60,312,28,'#8ad02a'],[-28,280,24,'#b25aff'],[32,278,26,'#ffd23f']]){X.fillStyle=c;X.beginPath();X.arc(x+a,b,rr,0,7);X.fill();X.fillStyle='rgba(255,255,255,.45)';X.beginPath();X.arc(x+a-rr*.35,b-rr*.4,rr*.3,0,7);X.fill()}}}}
 ],
 live(X,vw,vh,top,t){for(let k=0;k<4;k++){const a=.6+k*.12;X.save();X.translate(vw*(.15+k*.25)-((G.camX*.12)%300),top);X.rotate(-.25);const g=X.createLinearGradient(0,0,0,460);g.addColorStop(0,'rgba(255,250,210,'+(.18+.06*Math.sin(t+k))+')');g.addColorStop(1,'rgba(255,250,210,0)');X.fillStyle=g;X.fillRect(0,0,40+k*10,460);X.restore()}
  for(let k=0;k<14;k++){const x=(k*113+Math.sin(t*.5+k)*30)%vw,y=top+384-((k*61+t*30)%384);X.strokeStyle='rgba(255,255,255,.65)';X.lineWidth=1.2;X.fillStyle='rgba(180,240,255,.25)';X.beginPath();X.arc((x+vw)%vw,y,3+k%4,0,7);X.fill();X.stroke()}}},
/* 5 Le Grenier hanté : violet, rayons de lune, feux follets */
{sky:['#1a0a3a','#3a1a6a','#7a3aa0'],
 layers:[
  {par:.1,seg:640,d(X,i,r,H){X.fillStyle='#2a1450';X.beginPath();X.moveTo(0,0);X.lineTo(320,140);X.lineTo(640,0);X.fill();X.strokeStyle='#4a2a7a';X.lineWidth=4;for(let k=0;k<8;k++){X.beginPath();X.moveTo(k*80,0);X.lineTo(k*80,H);X.stroke()}
   const cx=320;X.fillStyle='#120830';X.beginPath();X.arc(cx,210,70,0,7);X.fill();const g=X.createRadialGradient(cx-10,200,6,cx,210,64);g.addColorStop(0,'#fffbe0');g.addColorStop(1,'#a8b8ff');X.fillStyle=g;X.beginPath();X.arc(cx,210,62,0,7);X.fill();X.fillStyle='rgba(120,130,200,.4)';X.beginPath();X.arc(cx+18,196,10,0,7);X.arc(cx-20,226,7,0,7);X.fill();X.strokeStyle='#5a3a2a';X.lineWidth=7;X.beginPath();X.moveTo(cx-62,210);X.lineTo(cx+62,210);X.moveTo(cx,148);X.lineTo(cx,272);X.stroke()},
   l(X,i,r,t){const cx=320;X.save();X.globalCompositeOperation='lighter';const g=X.createLinearGradient(cx,210,cx+200,460);g.addColorStop(0,'rgba(180,190,255,.22)');g.addColorStop(1,'rgba(180,190,255,0)');X.fillStyle=g;X.beginPath();X.moveTo(cx-40,240);X.lineTo(cx+40,180);X.lineTo(cx+300,460);X.lineTo(cx+90,460);X.fill();
    for(let k=0;k<16;k++){const dx=((k*41+t*6)%200),dy=((k*67+t*9)%200);X.fillStyle='rgba(255,255,230,'+(.3+.3*Math.sin(t*2+k))+')';X.fillRect(cx+20+dx+dy*.5,240+dy,2,2)}X.restore()}},
  {par:.35,seg:520,d(X,i,r,H){X.fillStyle='#6a3a2a';X.beginPath();X.moveTo(0,40);X.lineTo(260,120);X.lineTo(520,40);X.lineTo(520,60);X.lineTo(260,140);X.lineTo(0,60);X.fill();X.fillRect(250,130,20,H);X.fillStyle='rgba(255,200,150,.15)';X.fillRect(250,130,4,H);
   X.strokeStyle='rgba(230,230,255,.35)';X.lineWidth=1;for(let k=8;k<60;k+=12){X.beginPath();X.arc(0,40,k,0,1.2);X.stroke()}for(let a=0;a<1.2;a+=.3){X.beginPath();X.moveTo(0,40);X.lineTo(Math.cos(a)*62,40+Math.sin(a)*62);X.stroke()}
   for(let b=0;b<4;b++){const bx=r()*440,bw=50+r()*60,bh=36+r()*50;X.fillStyle=['#a86a3a','#8a5a3a','#c08048'][b%3];X.fillRect(bx,384-bh,bw,bh);X.fillStyle='rgba(0,0,0,.2)';X.fillRect(bx,384-bh,bw,5);X.fillStyle='#d8b070';X.fillRect(bx+bw/2-8,384-bh+bh/2-3,16,6)}}},
  {par:.6,seg:600,d(X,i,r,H){const k=r();
   if(k<.5){// cheval à bascule
    const x=200;X.fillStyle='#d84a4a';X.beginPath();X.ellipse(x,320,60,24,0,0,7);X.fill();X.beginPath();X.ellipse(x+56,284,18,30,.5,0,7);X.fill();X.fillStyle='#ffd23f';X.fillRect(x-40,336,6,34);X.fillRect(x+34,336,6,34);X.strokeStyle='#8a4a2a';X.lineWidth=6;X.beginPath();X.arc(x,250,140,1.2,1.95);X.stroke();X.fillStyle='#2a1a1a';X.beginPath();X.arc(x+62,276,3,0,7);X.fill();X.fillStyle='#fff';for(let m=0;m<5;m++){X.beginPath();X.arc(x+38+m*4,262+m*6,5,0,7);X.fill()}}
   else{// miroir ancien
    const x=380;X.fillStyle='#c8a050';X.beginPath();X.ellipse(x,260,56,90,0,0,7);X.fill();const g=lgrad(X,180,340,['#8a9ae0','#3a2a7a']);X.fillStyle=g;X.beginPath();X.ellipse(x,260,46,80,0,0,7);X.fill();X.fillStyle='rgba(255,255,255,.3)';X.beginPath();X.ellipse(x-18,230,8,36,.3,0,7);X.fill();X.fillStyle='#8a5a2a';X.fillRect(x-40,340,80,10);X.fillRect(x-36,350,8,34);X.fillRect(x+28,350,8,34)}}}
 ],
 live(X,vw,vh,top,t){X.save();X.globalCompositeOperation='lighter';for(let k=0;k<9;k++){const x=((k*157+Math.sin(t*.4+k)*60-G.camX*.5)%vw+vw)%vw,y=top+120+((k*71)%220)+Math.sin(t*1.1+k*2)*24;const c=k%3?'rgba(110,255,200,':'rgba(190,120,255,';glow(X,x,y,18,c+(.35+.25*Math.sin(t*3+k))+')');X.fillStyle=c+'.9)';X.beginPath();X.arc(x,y,2.4,0,7);X.fill()}X.restore()}},
/* 6 La Forêt de givre : aurores boréales */
{sky:['#06103a','#123a7a','#3a8ac8'],stars:true,aurora:true,
 layers:[
  {par:.08,seg:700,d(X,i,r,H){ridge(X,i,700,H,240,110,'#5a6ac8',.0045,.012);X.save();X.globalCompositeOperation='source-atop';X.fillStyle='rgba(255,255,255,.85)';X.fillRect(0,0,700,190);X.restore();ridge(X,i,700,H,280,50,'#7a8ad8',.006,.016)}},
  {par:.3,seg:560,d(X,i,r,H){ridge(X,i,560,H,330,24,'#dfefff',.007,.02);for(let k=0;k<6;k++)pine(X,30+k*95+r()*30,340+r()*10,.65+r()*.2,'#2a7a9a','#1a5a7a','#f4faff')}},
  {par:.55,seg:600,d(X,i,r,H){ridge(X,i,600,H,365,16,'#ffffff',.009,.024);const k=r();
   if(k<.45){const x=300;X.fillStyle='#8a4a2a';X.fillRect(x-70,300,140,80);X.fillStyle='rgba(0,0,0,.2)';for(let y=306;y<380;y+=12)X.fillRect(x-70,y,140,2);X.fillStyle='#fff';X.beginPath();X.moveTo(x-90,304);X.lineTo(x,240);X.lineTo(x+90,304);X.fill();X.fillStyle='#c83a3a';X.beginPath();X.moveTo(x-82,300);X.lineTo(x,248);X.lineTo(x+82,300);X.fill();X.fillStyle='#fff';X.fillRect(x-86,296,172,8);
    X.fillStyle='#ffcf6a';X.fillRect(x-48,320,30,26);X.fillRect(x+18,320,30,26);X.fillStyle='#5a2a1a';X.fillRect(x-34,320,3,26);X.fillRect(x+32,320,3,26);X.fillStyle='#4a2a1a';X.fillRect(x+40,236,16,40)}
   for(let k2=0;k2<4;k2++)pine(X,60+k2*150+r()*40,384,.9+r()*.3,'#1a8a6a','#0a5a4a','#ffffff')},
   l(X,i,r,t){const k=r();if(k<.45){glow(X,300,333,70,'rgba(255,190,90,.4)');for(let s=0;s<4;s++){const sy=230-((t*18+s*16)%64);X.fillStyle='rgba(230,235,255,'+(.5-((t*18+s*16)%64)/130)+')';X.beginPath();X.arc(348+Math.sin(t+s)*5,sy,6+s*1.5,0,7);X.fill()}}}}
 ]},
/* 7 La Côte : coucher de soleil sur la mer */
{sky:['#ff4a8a','#ff8a6a','#ffd06a'],sun:{x:.62,y:250,r:60,c:'#fff2a0',g:'rgba(255,200,90,.6)'},clouds:'#ffd0e0',sea:true,
 layers:[
  {par:.1,seg:640,d(X,i,r,H){if(r()<.6){const x=r()*400+100;X.fillStyle='#b85a9a';X.beginPath();X.moveTo(x-140,272);X.quadraticCurveTo(x,200,x+140,272);X.fill()}}},
  {par:.35,seg:560,d(X,i,r,H){X.fillStyle='#f6e6c8';X.beginPath();X.moveTo(0,H);X.lineTo(0,310);X.quadraticCurveTo(60,250,180,250);X.lineTo(320,240);X.quadraticCurveTo(450,250,560,310);X.lineTo(560,H);X.fill();
   for(let h=0;h<7;h++){const hx=40+h*66+r()*10,hy=262-((h*37)%40),hw=46+r()*16,hh=36+r()*18;X.fillStyle='#ffffff';X.fillRect(hx,hy-hh+30,hw,hh);X.fillStyle='rgba(0,40,120,.12)';X.fillRect(hx+hw-8,hy-hh+30,8,hh);
    if(h%3===1){X.fillStyle='#1a6ae0';X.beginPath();X.arc(hx+hw/2,hy-hh+30,hw/2.6,Math.PI,0);X.fill();X.fillStyle='#fff';X.fillRect(hx+hw/2-1,hy-hh+30-hw/2.6-8,2,8)}
    X.fillStyle='#1a6ae0';X.fillRect(hx+8,hy-hh+44,10,12);X.fillRect(hx+hw-20,hy-hh+44,10,12);X.fillStyle='#2a8aff';X.beginPath();X.roundRect(hx+hw/2-6,hy+30-18,12,18,[6,6,0,0]);X.fill();
    if(r()<.6){X.fillStyle='#ff3ab0';for(let b=0;b<8;b++){X.beginPath();X.arc(hx+r()*20,hy-hh+34+r()*16,4,0,7);X.fill()}X.fillStyle='#3a9a3a';X.fillRect(hx,hy-hh+48,3,30)}}}},
  {par:.62,seg:620,d(X,i,r,H){const k=r();for(let p=0;p<2;p++){const x=80+p*300+r()*80,h=160+r()*60;X.strokeStyle='#8a5a3a';X.lineWidth=10;X.beginPath();X.moveTo(x,384);X.quadraticCurveTo(x+30,384-h/2,x+10,384-h);X.stroke();X.strokeStyle='rgba(0,0,0,.15)';X.lineWidth=10;X.setLineDash([2,8]);X.stroke();X.setLineDash([]);
    for(let f=0;f<7;f++){X.save();X.translate(x+10,384-h);X.rotate(-2.6+f*.75);X.fillStyle=f%2?'#1aa04a':'#3ac86a';X.beginPath();X.moveTo(0,0);X.quadraticCurveTo(40,-18,78,8);X.quadraticCurveTo(40,-2,0,6);X.fill();X.restore()}X.fillStyle='#6a3a1a';X.beginPath();X.arc(x+4,384-h+6,6,0,7);X.arc(x+16,384-h+8,6,0,7);X.fill()}
   if(k<.5){X.fillStyle='#ff5a3a';X.beginPath();X.moveTo(380,350);X.lineTo(470,350);X.lineTo(450,372);X.lineTo(398,372);X.fill();X.fillStyle='#fff';X.beginPath();X.moveTo(426,346);X.lineTo(426,280);X.lineTo(460,340);X.fill()}}}
 ],
 live(X,vw,vh,top,t){for(let k=0;k<3;k++){const x=((k*300+t*(30+k*8))%(vw+200))-100,y=top+120+k*40+Math.sin(t*2+k)*10,fl=Math.sin(t*6+k)*5;X.strokeStyle='#fff';X.lineWidth=2.2;X.beginPath();X.moveTo(x-10,y+fl);X.quadraticCurveTo(x-4,y-4,x,y);X.quadraticCurveTo(x+4,y-4,x+10,y+fl);X.stroke()}}},
/* 8 Le Repaire : la machine du Grand Aspirateur */
{sky:['#12041e','#4a0a3a','#c8203a'],
 layers:[
  {par:.1,seg:600,d(X,i,r,H){for(let k=0;k<4;k++){const x=k*150+r()*30,h=200+r()*120,w=90+r()*40;X.fillStyle='#3a0a2a';X.fillRect(x,384-h,w,h);X.fillRect(x+w/2-10,384-h-60,20,60);X.fillStyle='rgba(255,90,60,.6)';for(let wy=384-h+14;wy<370;wy+=24)X.fillRect(x+10,wy,w-20,3)}}},
  {par:.35,seg:560,d(X,i,r,H){X.strokeStyle='#5a2a4a';X.lineWidth=16;X.beginPath();X.moveTo(0,90+r()*40);X.bezierCurveTo(160,40,260,200,560,110);X.stroke();X.strokeStyle='#7a3a5a';X.lineWidth=4;X.stroke();
   for(let k=0;k<2;k++){const x=100+k*260,y=230;X.fillStyle='#3a1a3a';X.beginPath();X.roundRect(x-40,y,80,154,14);X.fill();const g=lgrad(X,y+10,y+140,['#ff3a6a','#8a0a3a']);X.fillStyle=g;X.beginPath();X.roundRect(x-28,y+14,56,124,10);X.fill();X.fillStyle='rgba(255,255,255,.35)';X.fillRect(x-22,y+20,6,108)}}},
  {par:.62,seg:640,d(X,i,r,H){X.fillStyle='#4a1a3a';X.fillRect(0,60,640,14);for(let k=0;k<3;k++){const x=100+k*220;X.strokeStyle='#6a3a5a';X.lineWidth=4;X.beginPath();for(let c=0;c<10;c++){X.moveTo(x,74+c*14);X.arc(x,80+c*14,6,-1.5,4.7)}X.stroke();
    X.fillStyle='#8a1a2a';X.beginPath();X.moveTo(x-30+110,74);X.lineTo(x+30+110,74);X.lineTo(x+30+110,200);X.lineTo(x+110,180);X.lineTo(x-30+110,200);X.fill();X.fillStyle='#ffd23f';X.beginPath();X.arc(x+110,120,14,0,7);X.fill();X.fillStyle='#8a1a2a';X.beginPath();X.arc(x+110,120,8,0,7);X.fill()}}},
 ],
 live(X,vw,vh,top,t){// engrenages et braises
  for(let k=0;k<3;k++){const x=((k*380-G.camX*.48)%(vw+400)+vw+400)%(vw+400)-200,y=top+150+k*50;X.save();X.translate(x,y);X.rotate(t*(k%2?.6:-.6));X.fillStyle='rgba(120,40,80,.9)';X.beginPath();for(let a=0;a<12;a++){const an=a/12*6.283;X.lineTo(Math.cos(an)*46,Math.sin(an)*46);X.lineTo(Math.cos(an+.18)*56,Math.sin(an+.18)*56);X.lineTo(Math.cos(an+.34)*56,Math.sin(an+.34)*56);X.lineTo(Math.cos(an+.52)*46,Math.sin(an+.52)*46)}X.fill();X.fillStyle='#2a0a1e';X.beginPath();X.arc(0,0,16,0,7);X.fill();X.restore()}
  const lg=X.createLinearGradient(0,top+300,0,top+448);lg.addColorStop(0,'rgba(255,60,30,0)');lg.addColorStop(1,'rgba(255,90,30,.45)');X.fillStyle=lg;X.fillRect(0,top+300,vw,160);
  X.save();X.globalCompositeOperation='lighter';for(let k=0;k<30;k++){const x=((k*97-G.camX*.2+Math.sin(t+k)*20)%vw+vw)%vw,y=top+448-((k*53+t*50)%448);X.fillStyle='rgba(255,'+(120+k%5*20)+',40,'+(.5+.4*Math.sin(t*4+k))+')';X.beginPath();X.arc(x,y,1.6+k%3*.6,0,7);X.fill()}X.restore();
  const a=(t*3)%6.283;X.save();X.translate(vw-40,top+30);X.fillStyle='#ff2a2a';X.beginPath();X.arc(0,0,6,0,7);X.fill();X.globalCompositeOperation='lighter';X.fillStyle='rgba(255,40,40,.25)';X.beginPath();X.moveTo(0,0);X.arc(0,0,180,a,a+.5);X.fill();X.restore()}}
];
/* ciel commun : dégradé, astre, étoiles, nuages, aurore, mer */
function drawSky(X,B,vw,vh,top,t){
 X.fillStyle=lgrad(X,top,top+ROWS*TS,B.sky);X.fillRect(0,0,vw,vh);
 if(B.stars){for(let k=0;k<70;k++){const x=(k*137.5%1)*0+((k*733)%997)/997*vw,y=top+((k*421)%613)/613*260,a=.4+.5*Math.sin(t*2+k*1.7);X.fillStyle='rgba(255,255,255,'+a+')';X.fillRect(x,y,k%5?1.5:2.5,k%5?1.5:2.5)}}
 if(B.aurora){X.save();X.globalCompositeOperation='lighter';for(let b=0;b<3;b++){const c=['rgba(90,255,170,','rgba(120,200,255,','rgba(255,110,220,'][b];for(let x=-20;x<vw+20;x+=10){const y=top+70+b*30+Math.sin(x*.008+t*.5+b)*30+Math.sin(x*.02-t*.8)*10,h=90+Math.sin(x*.013+t+b)*40;const g=X.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c+'0)');g.addColorStop(.4,c+(.16+.08*Math.sin(x*.03+t*2))+')');g.addColorStop(1,c+'0)');X.fillStyle=g;X.fillRect(x,y,11,h)}}X.restore()}
 if(B.sun){const s=B.sun,x=vw*s.x,y=top+s.y;glow(X,x,y,s.r*4,s.g);X.fillStyle=s.c;X.beginPath();X.arc(x,y,s.r,0,7);X.fill();if(s.stripes){X.fillStyle=B.sky[1];for(let k=0;k<5;k++)X.fillRect(x-s.r,y+8+k*9,s.r*2,2+k*.8)}}
 if(B.sea){const sy=top+272;X.fillStyle=lgrad(X,sy,top+ROWS*TS,['#3a5ad0','#1a3a9a','#0a2a6a']);X.fillRect(0,sy,vw,vh-sy);const sx=vw*B.sun.x;X.save();X.globalCompositeOperation='lighter';for(let k=0;k<22;k++){const w=90-k*3.4+Math.sin(t*2+k)*14;X.fillStyle='rgba(255,210,140,'+(.45-k*.016)+')';X.fillRect(sx-w/2+Math.sin(t*1.5+k*1.3)*10,sy+4+k*7,w,2)}
  for(let k=0;k<40;k++){const x=((k*97+t*12)%vw),y=sy+10+((k*53)%150);X.fillStyle='rgba(255,255,255,'+(.25+.25*Math.sin(t*3+k))+')';X.fillRect(x,y,8,1.5)}X.restore()}
 if(B.clouds){for(let k=0;k<5;k++){const sp=6+k*3,x=((k*330-t*sp-G.camX*(.04+k*.01))%(vw+360)+vw+360)%(vw+360)-180,y=top+50+(k*47)%130;cloud(X,x,y,.7+k%3*.25,B.clouds,hexA(B.clouds,.6))}}
}
function drawRoomBG(X,vw,vh,top,camX,t){
 try{
 X.fillStyle=lgrad(X,top,top+ROWS*TS,['#0a1a3a','#1a2a5a','#2a1a4a']);X.fillRect(0,0,vw,vh);
 plane(X,'room',0,camX,vw,top,ROWS*TS,.4,400,(X,i,r)=>{X.fillStyle='#24305a';for(let k=0;k<5;k++){const x=r()*400,h=60+r()*120;X.beginPath();X.moveTo(x-30,0);X.lineTo(x,h);X.lineTo(x+30,0);X.fill()}
  for(let k=0;k<4;k++){const x=r()*400,y=360+r()*20,c=['#5af0ff','#ff6ad8','#ffd23f','#7aff8a'][k];X.fillStyle=c;X.beginPath();X.moveTo(x-10,y+24);X.lineTo(x-4,y-24-r()*20);X.lineTo(x+6,y+24);X.fill();X.fillStyle='rgba(255,255,255,.5)';X.beginPath();X.moveTo(x-6,y+10);X.lineTo(x-4,y-18);X.lineTo(x-1,y+10);X.fill()}},
  (X,i,r,t)=>{for(let k=0;k<4;k++){const x=r()*400,y=360+r()*20,c=['rgba(90,240,255,','rgba(255,106,216,','rgba(255,210,63,','rgba(122,255,138,'][k];glow(X,x,y,40,c+(.25+.15*Math.sin(t*2+k+i))+')')}});
 for(let k=0;k<20;k++){const x=(k*97+Math.sin(t+k)*10)%vw,y=top+((k*61+t*12)%448);X.fillStyle='rgba(200,240,255,'+(.3+.3*Math.sin(t*3+k))+')';X.fillRect(x,y,2,2)}
 }catch(e){}
 X.fillStyle=lgrad(X,top+ROWS*TS-96,top+ROWS*TS,['rgba(5,0,15,0)','rgba(5,0,15,.9)']);X.fillRect(0,top+ROWS*TS-96,vw,vh);
}
const DSTRIP={};
function depthStrip(w,B){if(DSTRIP[w])return DSTRIP[w];const H=ROWS*TS-250+2,c=document.createElement('canvas');c.width=4;c.height=H;const X=c.getContext('2d');
 X.fillStyle=lgrad(X,0,H,['rgba(255,255,255,0)',hexA(B.sky[2],.18)]);X.fillRect(0,0,4,H);X.fillStyle=lgrad(X,H-98,H,['rgba(12,2,30,0)','rgba(12,2,30,.55)','rgba(8,0,20,.95)']);X.fillRect(0,H-98,4,98);return DSTRIP[w]=c}
function drawBG(X,lv,camX,vw,vh,offY){
 const t=G.t;if(G.room>=0){drawRoomBG(X,vw,vh,offY,camX,t);return}
 const B=WBG[lv.w-1];drawSky(X,B,vw,vh,offY,t);
 B.layers.forEach((L,li)=>plane(X,lv.w,li,camX,vw,offY,ROWS*TS,L.par,L.seg,L.d?(X2,i,r)=>L.d(X2,i,r,ROWS*TS):null,L.l||null));
 if(B.live)B.live(X,vw,vh,offY,t);
 // brume de profondeur entre le décor et le jeu
 X.drawImage(depthStrip(lv.w,B),0,offY+250,vw,ROWS*TS-250+2);if(vh>offY+ROWS*TS){X.fillStyle='rgba(8,0,20,.95)';X.fillRect(0,offY+ROWS*TS,vw,vh)}
}
// météo et lumière au premier plan, après le jeu
function drawFront(X,vw,vh,offY){
 const w=G.lv.w,t=G.t;if(G.room>=0)return;
 if(w===6){X.fillStyle='rgba(255,255,255,.9)';for(let k=0;k<80;k++){const s=1+k%3,x=((k*97+t*(14+k%5*7)+Math.sin(t+k)*14-G.camX*(.2+s*.15))%vw+vw)%vw,y=(k*61+t*(30+s*18))%vh;X.beginPath();X.arc(x,y,s,0,7);X.fill()}}
 if(w===3){X.strokeStyle='rgba(220,200,255,.5)';X.lineWidth=1.3;X.beginPath();for(let k=0;k<40;k++){const x=(k*71+t*60)%vw,y=(k*173+t*900)%vh;X.moveTo(x,y);X.lineTo(x-6,y+20)}X.stroke()}
 if(w===2||w===7){for(let k=0;k<10;k++){const x=((k*131-t*30-G.camX*.3)%vw+vw)%vw,y=(k*89+t*40+Math.sin(t+k)*30)%vh;X.save();X.translate(x,y);X.rotate(t*2+k);X.fillStyle=w===2?(k%2?'#ffb0d0':'#fff'):'#ff8ad8';X.beginPath();X.ellipse(0,0,4,2.2,0,0,7);X.fill();X.restore()}}
 if(w===1){X.save();X.globalCompositeOperation='lighter';for(let k=0;k<16;k++){const x=((k*97-G.camX*.6+Math.sin(t*.6+k)*30)%vw+vw)%vw,y=(k*53+t*10)%vh;X.fillStyle='rgba(255,220,160,'+(.15+.15*Math.sin(t*2+k))+')';X.beginPath();X.arc(x,y,1.6,0,7);X.fill()}X.restore()}
}
/* ---------- son de l'aventure : musiques par monde, ambiances, bruitages ---------- */
const hasAU=()=>typeof AU!=='undefined'&&AU.ctx&&!AU.cfg.mute&&AU.cfg.sfx>0;
// iPhone : un petit son muet joué par le lecteur audio fait passer le son en mode « lecture »,
// pour que les bruitages s'entendent même quand le bouton silencieux est activé.
let SIL=null;
function silentUnlock(){
 try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch(e){}
 if(SIL)return;try{const sr=8000,n=sr/2,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  SIL=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));SIL.loop=true;SIL.setAttribute('playsinline','');const p=SIL.play();if(p&&p.catch)p.catch(()=>{SIL=null})}catch(e){SIL=null}}
function sfxOut(){if(!AA.sfxG){AA.sfxG=AU.ctx.createGain();AA.sfxG.gain.value=2;AA.sfxG.connect(AU.sfx)}return AA.sfxG}
const AA={song:null,key:null,step:0,next:0,bus:null,amb:null,ambN:[],ambT:0,ambK:null,vol:-1,timer:0};
function aaInit(){
 if(AA.bus||typeof AU==='undefined'||!AU.ctx)return!!AA.bus;const c=AU.ctx;
 AA.bus=c.createGain();AA.bus.gain.value=0;const comp=c.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;AA.bus.connect(comp).connect(AU.master);
 AA.rev=c.createConvolver();const len=c.sampleRate*2.2|0,b=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}AA.rev.buffer=b;
 AA.wet=c.createGain();AA.wet.gain.value=.28;AA.rev.connect(AA.wet).connect(comp);AA.send=c.createGain();AA.send.gain.value=1;AA.send.connect(AA.rev);
 AA.amb=c.createGain();AA.amb.gain.value=0;AA.amb.connect(AU.master);
 AA.sfxRev=c.createGain();AA.sfxRev.gain.value=0;AU.sfx.connect(AA.sfxRev);AA.sfxRev.connect(AA.rev);
 AA.timer=setInterval(aaSched,25);return true;
}
function aaVol(){if(!AA.bus)return;const v=AU.cfg.mute?0:AU.cfg.mus/100,on=AA.song?1:0,k=v*on;if(Math.abs(k-AA.vol)<.001)return;AA.vol=k;const t=AU.ctx.currentTime;AA.bus.gain.setTargetAtTime(k*.42,t,.3);AA.amb.gain.setTargetAtTime((AU.cfg.mute?0:Math.max(AU.cfg.mus,AU.cfg.sfx)/100)*on*.5,t,.5);AA.sfxRev.gain.setTargetAtTime(on*.12,t,.2)}
/* --- instruments --- */
function vo(type,f,t,a,d,v,out,det){const c=AU.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(det)o.detune.value=det;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);o.connect(g).connect(out);o.start(t);o.stop(t+a+d+.05);return o}
function lpf(f,q,out,f2,t,d){const c=AU.ctx,fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=f;fl.Q.value=q||.7;if(f2){fl.frequency.setValueAtTime(f,t);fl.frequency.exponentialRampToValueAtTime(f2,t+d)}fl.connect(out);return fl}
function wetOut(w){const c=AU.ctx,g=c.createGain();g.connect(AA.bus);const s=c.createGain();s.gain.value=w;g.connect(s).connect(AA.send);return g}
const INST={
 mallet(n,t,v,d){const o=wetOut(.35);vo('sine',mtof(n),t,.004,.5+d*.2,v,o);vo('sine',mtof(n)*4,t,.002,.08,v*.25,o)},
 epiano(n,t,v,d){const o=lpf(1400,.7,wetOut(.3));vo('sine',mtof(n),t,.01,d,v,o);vo('triangle',mtof(n)*2.003,t,.005,d*.35,v*.18,o)},
 flute(n,t,v,d){const o=lpf(2600,.6,wetOut(.35)),c=AU.ctx;const os=vo('triangle',mtof(n),t,.05,d,v,o);const l=c.createOscillator(),lg=c.createGain();l.frequency.value=5.2;lg.gain.value=mtof(n)*.008;l.connect(lg).connect(os.frequency);l.start(t+.12);l.stop(t+d+.2);vo('sine',mtof(n)*2,t,.06,d*.6,v*.15,o)},
 pluck(n,t,v,d){const o=lpf(3200,1.2,wetOut(.25),500,t,.35);vo('triangle',mtof(n),t,.003,.4,v,o);vo('square',mtof(n),t,.003,.12,v*.15,o)},
 synth(n,t,v,d){const o=lpf(2200,4,wetOut(.3),600,t,.2);vo('sawtooth',mtof(n),t,.004,.22,v,o,-6);vo('sawtooth',mtof(n),t,.004,.22,v*.7,o,7)},
 saw(n,t,v,d){const c=AU.ctx,o=lpf(1900,1.5,wetOut(.35));const a=vo('sawtooth',mtof(n),t,.02,d,v*.6,o,-8),b=vo('square',mtof(n),t,.02,d,v*.35,o,8);const l=c.createOscillator(),lg=c.createGain();l.frequency.value=5.5;lg.gain.value=mtof(n)*.006;l.connect(lg);lg.connect(a.frequency);lg.connect(b.frequency);l.start(t+.15);l.stop(t+d+.2)},
 brass(n,t,v,d){const o=lpf(500,2,wetOut(.3),2400,t,.08);vo('sawtooth',mtof(n),t,.04,d,v*.6,o,-5);vo('sawtooth',mtof(n),t,.04,d,v*.5,o,5);vo('sine',mtof(n-12),t,.04,d,v*.3,o)},
 bell(n,t,v,d){const o=wetOut(.55);vo('sine',mtof(n),t,.003,1.6,v,o);vo('sine',mtof(n)*2.76,t,.002,.35,v*.22,o);vo('sine',mtof(n)*5.4,t,.001,.12,v*.1,o)},
 box(n,t,v,d){const o=wetOut(.6);vo('sine',mtof(n+12),t,.002,.9,v,o);vo('triangle',mtof(n+24),t,.001,.15,v*.12,o)},
 steel(n,t,v,d){const o=wetOut(.4);vo('sine',mtof(n),t,.003,.6,v,o);vo('sine',mtof(n)*2,t,.003,.4,v*.4,o);vo('sine',mtof(n)*3.01,t,.002,.2,v*.2,o)},
 pad(ns,t,v,d){const o=lpf(900,.6,wetOut(.6));for(const n of ns){vo('sawtooth',mtof(n),t,.5,d,v,o,-9);vo('sawtooth',mtof(n),t,.5,d,v,o,9)}},
 bass(n,t,v,d,k){if(k==='saw'){const o=lpf(420,3,AA.bus,180,t,d);vo('sawtooth',mtof(n),t,.005,d,v*.7,o)}else{vo('sine',mtof(n),t,.008,d,v,AA.bus);vo('triangle',mtof(n+12),t,.005,d*.4,v*.15,AA.bus)}},
 kick(t,v){vo('sine',150,t,.002,.28,v,AA.bus).frequency.exponentialRampToValueAtTime(42,t+.22)},
 snare(t,v){noise(t,.16,AA.bus,v*.6,'bandpass',1800,.8);vo('triangle',190,t,.002,.08,v*.5,AA.bus);if(AA.send)noise(t,.12,AA.send,v*.3,'bandpass',2200,.7)},
 clap(t,v){for(let i=0;i<3;i++)noise(t+i*.012,.09,AA.bus,v*.5,'bandpass',1400,1.4);noise(t,.2,AA.send,v*.4,'bandpass',1300,1)},
 hat(t,v,o){noise(t,o?.18:.035,AA.bus,v,'highpass',o?6000:8000,.8)},
 shaker(t,v){noise(t,.05,AA.bus,v,'bandpass',6500,1.5)},
 brush(t,v){noise(t,.12,AA.bus,v,'bandpass',4200,.6,1800)}
};
/* --- morceaux : un par monde, plus le boss et le salon --- */
const SONGS={
 w1:{t:80,sw:.14,ch:[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],sc:[60,62,64,67,69,72,74,76,79],lead:'mallet',lv:.11,arp:'epiano',arpP:'broken',av:.05,bass:'sine',bp:'lofi',k:[0,7,10],s:[4,12],sn:'snare',h:'8',seed:3},
 w2:{t:118,sw:.06,ch:[[60,64,67],[55,59,62],[57,60,64],[53,57,60]],sc:[72,74,76,79,81,84,86,88],lead:'flute',lv:.1,arp:'pluck',arpP:'up16',av:.045,bass:'sine',bp:'oompah',k:[0,8],s:[4,12],sn:'clap',h:'8',sh:1,seed:7},
 w3:{t:100,sw:0,ch:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],sc:[69,71,72,74,76,79,81,84],lead:'saw',lv:.085,arp:'synth',arpP:'up16',av:.04,bass:'saw',bp:'pulse8',k:[0,4,8,12],s:[4,12],sn:'clap',h:'off',pad:1,seed:11},
 w4:{t:112,sw:.2,ch:[[50,53,57,60],[55,59,62,65],[48,52,55,59],[57,61,64,67]],sc:[62,64,65,67,69,71,72,74,76],lead:'mallet',lv:.12,arp:'epiano',arpP:'stab',av:.05,bass:'sine',bp:'walk',k:[0,10],s:[4,12],sn:'brush',h:'ride',seed:5},
 w5:{t:76,sw:.08,ch:[[57,60,64],[53,57,60,64],[50,53,57],[52,56,59]],sc:[69,71,72,74,76,77,80,81],lead:'box',lv:.1,arp:'pluck',arpP:'slow',av:.04,bass:'sine',bp:'long',k:[0],s:[12],sn:'snare',h:'',pad:1,seed:13},
 w6:{t:92,sw:.05,ch:[[52,55,59],[48,52,55,59],[55,59,62],[50,54,57]],sc:[76,78,79,81,83,86,88],lead:'bell',lv:.08,arp:'box',arpP:'up16',av:.025,bass:'sine',bp:'lofi',k:[0,8],s:[12],sn:'snare',h:'8',pad:1,seed:17},
 w7:{t:106,sw:.1,ch:[[53,57,60],[48,52,55],[50,53,57],[46,50,53]],sc:[65,67,69,72,74,77,79,81],lead:'steel',lv:.11,arp:'pluck',arpP:'skank',av:.05,bass:'sine',bp:'sync',k:[0,6,8],s:[4,12],sn:'snare',h:'',sh:1,seed:19},
 w8:{t:128,sw:0,ch:[[50,53,57],[46,50,53],[43,46,50],[45,49,52]],sc:[62,64,65,67,69,70,72,74],lead:'brass',lv:.085,arp:'synth',arpP:'up16',av:.035,bass:'saw',bp:'drive',k:[0,4,8,12],s:[4,12],sn:'snare',h:'16',pad:1,seed:23},
 boss:{t:142,sw:0,ch:[[52,55,59],[48,52,55],[50,54,57],[47,51,54]],sc:[64,66,67,69,71,72,74,76],lead:'brass',lv:.09,arp:'synth',arpP:'up16',av:.04,bass:'saw',bp:'drive16',k:[0,3,8,11],s:[4,12],sn:'clap',h:'16',pad:1,seed:29},
 salon:{t:68,sw:.16,ch:[[53,57,60,64],[50,53,57,60],[55,58,62,65],[48,52,55,59]],sc:[72,74,76,77,79,81,84],lead:'mallet',lv:.08,arp:'epiano',arpP:'broken',av:.05,bass:'sine',bp:'lofi',k:[0,10],s:[8],sn:'brush',h:'',seed:31}
};
function pc(n){return((n%12)+12)%12}
function nearestChord(n,ch){let best=n,bd=99;for(let o=-24;o<=24;o+=12)for(const c of ch){const m=c+o,d=Math.abs(m-n);if(d<bd){bd=d;best=m}}return best}
function compose(S){
 const r=mkRng(S.seed*977+1),RH=[[0,4,8,12],[0,3,6,8,12],[0,2,4,8,12,14],[0,6,8,12],[0,4,6,8,10,12],[0,3,6,10,12],[0,8,10,12,14]];
 const ev=[];let n=S.sc[Math.floor(S.sc.length/2)];const scl=S.sc;
 const gen=(bar,ch,rh,last)=>{const out=[];for(const st of rh){let i=scl.indexOf(nearestScale(n,scl));i=Math.max(0,Math.min(scl.length-1,i+Math.floor(r()*5)-2));n=scl[i];if(st%4===0)n=nearestChord(n,ch);out.push({s:bar*16+st,n})}
  if(last){out.length=Math.max(1,out.length-2);const root=nearestChord(n,[ch[0]]);out.push({s:bar*16+12,n:root,end:1})}return out};
 const nearestScale=(x,sc)=>sc.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);
 const rA=[RH[r()*RH.length|0],RH[r()*RH.length|0]],rB=[RH[r()*RH.length|0],RH[r()*RH.length|0]];
 const A0=gen(0,S.ch[0],rA[0]),A1=gen(1,S.ch[1],rA[1]);
 ev.push(...A0,...A1);
 ev.push(...A0.map(e=>({s:e.s+32,n:nearestChord(e.n,S.ch[2])})));ev.push(...gen(3,S.ch[3],rA[1],1));
 ev.push(...gen(4,S.ch[0],rB[0]),...gen(5,S.ch[1],rB[1]),...gen(6,S.ch[2],rB[0]),...gen(7,S.ch[3],[0,4,8],1));
 for(let i=0;i<ev.length;i++){const nx=i+1<ev.length?ev[i+1].s:128;ev[i].d=Math.min(8,Math.max(1,nx-ev[i].s))}
 return ev;
}
function aaPlay(k){
 if(!aaInit())return;if(AA.key===k)return;
 if(typeof music==='function'){AU.track=null}
 const S=SONGS[k];if(!S){AA.song=null;AA.key=null;aaVol();return}
 if(!S.mel)S.mel=compose(S);AA.song=S;AA.key=k;AA.step=0;AA.next=AU.ctx.currentTime+.08;AA.vol=-1;aaVol();
}
function aaStop(){AA.song=null;AA.key=null;AA.vol=-1;ambStop();if(AA.bus)aaVol()}
function aaSched(){
 if(!AU.ctx||!AA.bus)return;aaVol();const S=AA.song;if(!S)return;const c=AU.ctx;
 if(AA.next<c.currentTime-.3)AA.next=c.currentTime+.05;
 if(AU.cfg.mute||AU.cfg.mus<=0){const q=60/S.t/4;while(AA.next<c.currentTime+.12){AA.next+=q;AA.step++}return}
 while(AA.next<c.currentTime+.12){
  const t=AA.next,s=AA.step,bar=s>>4,st=s&15,ch=S.ch[bar%S.ch.length],sec=(bar>>3)%4,q=60/S.t/4,brk=sec===2;
  try{
  // batterie
  if(!brk){if(S.k.includes(st))INST.kick(t,.32);if(S.s.includes(st))INST[S.sn](t,.12)}else if(st===0&&bar%2===0)INST.kick(t,.2);
  if(S.h==='8'&&st%2===0)INST.hat(t,st%4===0?.018:.03);
  if(S.h==='16')INST.hat(t,st%4===2?.035:.018);
  if(S.h==='off'&&st%4===2)INST.hat(t,.04,1);
  if(S.h==='ride'&&[0,4,6,8,12,14].includes(st))noise(t,.25,AA.bus,.022,'highpass',7000,.5);
  if(S.sh&&!brk)INST.shaker(t,st%2?.012:.022);
  // basse
  const R=ch[0]-24,F=ch[Math.min(2,ch.length-1)]-24,bv=.26;
  switch(S.bp){
   case'lofi':if(st===0)INST.bass(R,t,bv,q*7);if(st===10)INST.bass(R,t,bv*.7,q*5);break;
   case'oompah':if(st%4===0)INST.bass(st%8===0?R:F,t,bv,q*2.5);break;
   case'pulse8':if(st%2===0)INST.bass(st%4===0?R:R+12,t,bv*.8,q*1.6,'saw');break;
   case'walk':if(st%4===0)INST.bass(ch[(st/4)%ch.length]-24,t,bv,q*3.6);break;
   case'long':if(st===0)INST.bass(R,t,bv,q*15);break;
   case'sync':if([0,3,6,10,12].includes(st))INST.bass(st===6||st===12?F:R,t,bv,q*2);break;
   case'drive':if(st%2===0)INST.bass(R,t,bv*.8,q*1.5,'saw');break;
   case'drive16':INST.bass(st%4===0?R:R+12,t,bv*.7,q*.9,'saw');break;
  }
  // accords / arpèges
  const av=S.av*(brk?1.2:1);
  switch(S.arpP){
   case'broken':if(st===0)ch.forEach((n,i)=>INST[S.arp](n,t+i*.03,av,q*10));if(st===10)ch.slice(1).forEach((n,i)=>INST[S.arp](n+12*(i===2),t+i*.02,av*.6,q*5));break;
   case'up16':{const seq=[0,1,2,1,2,3,2,1];INST[S.arp](ch[seq[st%8]%ch.length]+12*(seq[st%8]>=ch.length)+12,t,av*(st%4===0?1.2:.8),q*1.5);break}
   case'stab':if([0,3,10].includes(st))ch.forEach(n=>INST[S.arp](n,t,av*.8,q*2));break;
   case'slow':if(st%4===0)INST[S.arp](ch[(st/4)%ch.length]+12,t,av,q*4);break;
   case'skank':if(st%4===2)ch.forEach(n=>INST[S.arp](n+12,t,av*.7,q));break;
  }
  if(S.pad&&st===0)INST.pad(ch.map(n=>n-12),t,.012,q*15);
  // mélodie
  if(!brk){const loc=s%128;const oct=sec===1?12:0;for(const e of S.mel)if(e.s===loc){const d=e.d*q*.95;(INST[S.lead])(e.n+oct-(S.lead==='box'||S.lead==='bell'?12:0),t,S.lv*(e.end?1.1:1),d)}}
  }catch(e){}
  AA.next+=st%2===0?q*(1+S.sw):q*(1-S.sw);AA.step++;
 }
}
/* --- ambiances --- */
function ambStop(){for(const n of AA.ambN){try{n.stop?n.stop():n.disconnect()}catch(e){}}AA.ambN=[];clearInterval(AA.ambT);AA.ambT=0;AA.ambK=null}
function ambBed(type,freq,q,v,lfoF,lfoD){const c=AU.ctx,s=c.createBufferSource();s.buffer=AU.noise;s.loop=true;const f=c.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=c.createGain();g.gain.value=v;s.connect(f).connect(g).connect(AA.amb);s.start();AA.ambN.push(s);
 if(lfoF){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=lfoF;lg.gain.value=lfoD;l.connect(lg).connect(g.gain);l.start();AA.ambN.push(l)}return f}
function ambTone(f,v,type){const c=AU.ctx,o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.value=v;const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=300;o.connect(fl).connect(g).connect(AA.amb);o.start();AA.ambN.push(o)}
const AEV={
 thunder(t){noise(t,3,AA.amb,.35,'lowpass',180,.7,60);noise(t,.4,AA.amb,.12,'lowpass',900,.7,200)},
 bird(t){const b=2000+Math.random()*1800;for(let i=0;i<2+(Math.random()*3|0);i++)osc('sine',b*(1+Math.random()*.3),t+i*.11,.07,AA.amb,.03,.005,b*(.7+Math.random()*.6))},
 gull(t){for(let i=0;i<2;i++)osc('triangle',1300,t+i*.35,.28,AA.amb,.025,.03,800)},
 creak(t){const c=AU.ctx,o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(70,t);o.frequency.linearRampToValueAtTime(95,t+.6);f.type='bandpass';f.frequency.setValueAtTime(600,t);f.frequency.linearRampToValueAtTime(1400,t+.6);f.Q.value=6;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.1);g.gain.linearRampToValueAtTime(0,t+.65);o.connect(f).connect(g).connect(AA.amb);o.start(t);o.stop(t+.7)},
 steam(t){noise(t,.7,AA.amb,.06,'highpass',3500,.5)},
 clink(t){osc('sine',2400+Math.random()*900,t,.25,AA.amb,.025,.002);osc('sine',5100,t,.08,AA.amb,.01,.001)},
 chime(t){const n=[88,91,93,95,98][Math.random()*5|0];osc('sine',mtof(n),t,1.4,AA.amb,.02,.003)},
 pop(t){noise(t,.04,AA.amb,.05,'bandpass',900+Math.random()*900,2)},
 horn(t){osc('sawtooth',220,t,.5,lpf(700,1,AA.amb),.03,.03);osc('sawtooth',277,t,.5,lpf(700,1,AA.amb),.025,.03)}
};
function ambient(k){
 if(!aaInit()||AA.ambK===k)return;ambStop();AA.ambK=k;
 const ev=[];
 switch(k){
  case'w1':ambBed('highpass',2600,.5,.05,.13,.02);ambBed('lowpass',400,.7,.05);ev.push(['thunder',.012]);break;
  case'w2':ambBed('bandpass',500,.5,.025,.08,.02);ev.push(['bird',.06]);break;
  case'w3':ambBed('highpass',2000,.5,.07,.2,.02);ambTone(55,.03,'sawtooth');ev.push(['horn',.008],['thunder',.004]);break;
  case'w4':ambBed('lowpass',300,.7,.03);ev.push(['clink',.03],['steam',.01]);break;
  case'w5':ambBed('bandpass',420,4,.06,.09,.05);ev.push(['creak',.02],['chime',.012]);break;
  case'w6':ambBed('bandpass',700,2,.045,.07,.035);ev.push(['chime',.03]);break;
  case'w7':ambBed('lowpass',700,.6,.09,.11,.08);ev.push(['gull',.018]);break;
  case'w8':ambTone(48,.06,'sawtooth');ambTone(72,.025,'square');ambBed('lowpass',220,.7,.06);ev.push(['steam',.04],['clink',.02]);break;
  case'boss':ambTone(41,.05,'sawtooth');break;
  case'salon':ambBed('lowpass',260,.7,.07,.3,.03);ev.push(['pop',.06]);break;
 }
 if(ev.length)AA.ambT=setInterval(()=>{if(!AU.ctx||AU.ctx.state!=='running'||AU.cfg.mute)return;const t=AU.ctx.currentTime+.05;for(const[n,p]of ev)if(Math.random()<p)try{AEV[n](t)}catch(e){}},200);
}
function musicFor(k){if(typeof AU==='undefined'||!AU.ctx)return;aaPlay(k);ambient(k)}
/* --- bruitages --- */
function sfxA(n,arg){if(!hasAU())return;if(AU.ctx.state!=='running'){try{AU.ctx.resume()}catch(e){}}const t=AU.ctx.currentTime,o=sfxOut();try{switch(n){
 case 'jump':osc('square',280,t,.13,lpf(2200,1,o),.045,.004,640);osc('sine',420,t,.16,o,.06,.004,900);break;
 case 'jump2':osc('sine',520,t,.18,o,.07,.004,1300);osc('triangle',780,t+.04,.14,o,.04,.004,1600);noise(t,.12,o,.03,'highpass',5000);break;
 case 'coin':osc('square',988,t,.06,lpf(4000,1,o),.04,.002);osc('square',1319,t+.06,.22,lpf(4000,1,o),.045,.002);osc('sine',2637,t+.06,.25,o,.02,.002);break;
 case 'stomp':osc('sine',260,t,.14,o,.18,.002,60);noise(t,.08,o,.1,'lowpass',900);osc('square',600,t+.02,.06,lpf(1500,1,o),.03,.002,300);break;
 case 'hurt':osc('sawtooth',420,t,.32,lpf(1600,2,o),.08,.005,110);osc('square',300,t+.05,.25,lpf(1200,1,o),.04,.005,90);break;
 case 'ko':[392,330,262,196].forEach((f,i)=>osc('triangle',f,t+i*.16,.3,o,.12,.01,f*.97));break;
 case 'bump':osc('square',160,t,.08,lpf(1200,1,o),.08,.002,90);noise(t,.05,o,.06,'lowpass',700);break;
 case 'break':noise(t,.25,o,.2,'lowpass',2200,1,300);for(let i=0;i<4;i++)noise(t+.03+i*.04,.04,o,.08,'bandpass',1500+i*400,3);osc('sine',120,t,.15,o,.15,.002,50);break;
 case 'pow':osc('triangle',523,t,.1,o,.1);osc('triangle',784,t+.08,.18,o,.1);osc('sine',1568,t+.08,.2,o,.03);break;
 case 'powerup':[523,659,784,1047,1319,1568].forEach((f,i)=>{osc('triangle',f,t+i*.055,.14,o,.07);osc('sine',f*2,t+i*.055,.1,o,.02)});break;
 case 'sticker':[784,988,1175,1568,1976].forEach((f,i)=>osc('sine',f,t+i*.07,.4,o,.1));noise(t,.6,o,.03,'highpass',7000);break;
 case 'chest':noise(t,.15,o,.08,'lowpass',500);[392,523,659,784,1047,1319].forEach((f,i)=>osc('triangle',f,t+.15+i*.08,.35,o,.09));noise(t+.15,.7,o,.04,'highpass',6000);break;
 case 'check':osc('sine',660,t,.2,o,.12);osc('sine',990,t+.1,.3,o,.12);osc('sine',1320,t+.2,.4,o,.06);break;
 case 'win':case 'fanfare':[523,659,784,1047,784,1047,1319].forEach((f,i)=>{osc('triangle',f,t+i*.11,i>4?.6:.14,o,.11);osc('square',f/2,t+i*.11,i>4?.5:.1,lpf(1200,1,o),.03)});noise(t+.66,1,o,.04,'highpass',6000);break;
 case 'pipe':osc('square',520,t,.28,lpf(1800,1,o),.06,.005,110);osc('sine',260,t,.3,o,.06,.005,60);break;
 case 'spring':osc('sine',180,t,.35,o,.16,.004,1000);osc('triangle',360,t,.25,o,.05,.004,1600);break;
 case 'slam':osc('sine',100,t,.45,o,.32,.002,35);noise(t,.35,o,.18,'lowpass',500);noise(t,.12,o,.08,'bandpass',2500,2);break;
 case 'roll':noise(t,.28,o,.1,'bandpass',700,1.2,2600);osc('sine',200,t,.25,o,.04,.01,400);break;
 case 'shadow':osc('sine',700,t,.45,o,.08,.01,140);noise(t,.4,o,.04,'bandpass',900,2,300);break;
 case 'swing':noise(t,.14,o,.14,'bandpass',1600,1.5,500);break;
 case 'throw':noise(t,.12,o,.1,'bandpass',2600,1,800);break;
 case 'squirt':noise(t,.1,o,.08,'highpass',3000);osc('sine',900,t,.06,o,.03,.002,1500);break;
 case 'bubble':osc('sine',380,t,.16,o,.1,.004,1300);osc('sine',760,t+.05,.1,o,.04,.004,2000);break;
 case 'beam':osc('sine',1400,t,.22,o,.06,.005,900);osc('triangle',2100,t,.2,o,.02,.005,1300);break;
 case 'gust':noise(t,.4,o,.13,'bandpass',600,.8,2200);break;
 case 'hit':osc('square',280,t,.07,lpf(1800,1,o),.07,.002,160);noise(t,.05,o,.06,'bandpass',2000,1.5);break;
 case 'clang':osc('square',1200,t,.08,o,.04,.001,800);osc('triangle',1800,t,.25,o,.04);osc('sine',2700,t,.4,o,.02);break;
 case 'growl':osc('sawtooth',85,t,.4,lpf(500,2,o),.09,.03,65);noise(t,.4,o,.04,'lowpass',300);break;
 case 'alarm':osc('square',880,t,.12,lpf(2400,1,o),.05);osc('square',660,t+.14,.12,lpf(2400,1,o),.05);break;
 case 'cannon':osc('sine',160,t,.25,o,.18,.003,50);noise(t,.2,o,.1,'lowpass',900);break;
 case 'drop':osc('sine',800,t,.3,o,.05,.005,200);break;
 case 'ghost':osc('sine',320,t,.5,o,.05,.08,640);osc('sine',480,t+.1,.4,o,.03,.08,900);break;
 case 'zap':noise(t,.25,o,.18,'highpass',2200);osc('sawtooth',80,t,.22,lpf(900,1,o),.09);break;
 case 'shield':osc('sine',900,t,.35,o,.1,.005,400);osc('sine',1350,t,.3,o,.04,.005,600);break;
 case 'suck':noise(t,2.4,o,.08,'bandpass',300,1,1600);break;
 case 'bosshit':osc('square',180,t,.18,lpf(1400,1,o),.12,.002,80);noise(t,.18,o,.12,'lowpass',1400);osc('sine',90,t,.3,o,.15,.002,40);break;
 case 'bossdie':for(let i=0;i<6;i++){noise(t+i*.15,.45,o,.18,'lowpass',900-i*100);osc('sine',90-i*8,t+i*.15,.3,o,.12,.002,35)}[392,523,659,784,1047].forEach((f,i)=>osc('triangle',f,t+1+i*.12,.45,o,.12));break;
 case 'click':osc('sine',700,t,.05,o,.06);osc('sine',1400,t,.03,o,.02);break;
 case 'land':noise(t,.07,o,.06*(arg||1),'lowpass',500);osc('sine',110,t,.06,o,.06*(arg||1),.002,60);break;
 case 'step':{const w=arg||1;if(w===6)noise(t,.06,o,.022,'bandpass',2600,1.2);else if(w===2||w===7)noise(t,.05,o,.02,'bandpass',1200,.8);else if(w===8)osc('square',1800,t,.03,lpf(3000,1,o),.008,.001);else{noise(t,.04,o,.022,'lowpass',700);osc('sine',180,t,.03,o,.012,.001,120)}break}
}}catch(e){}}
/* ---------- dessins des menus : salon, icônes d'armes et de boutique, vignettes des mondes ---------- */
function drawSalon(X,w,h,t,sh){
 sh=sh||h;const fl=sh-58;
 // papier peint
 X.fillStyle=lgrad(X,0,fl,['#5a2a8a','#9a3a8a','#e0607a']);X.fillRect(0,0,w,fl);
 X.fillStyle='rgba(255,255,255,.06)';for(let x=0;x<w;x+=34)X.fillRect(x,0,15,fl);
 X.fillStyle='rgba(255,220,240,.14)';for(let x=17;x<w;x+=34)for(let y=24;y<fl;y+=40){X.beginPath();X.arc(x+7,y+((x/34|0)%2)*20,2.6,0,7);X.fill()}
 // plinthe
 X.fillStyle='#f2d6b0';X.fillRect(0,fl-14,w,14);X.fillStyle='rgba(0,0,0,.15)';X.fillRect(0,fl-2,w,2);
 // parquet
 X.fillStyle=lgrad(X,fl,h,['#c0763a','#8a4a22']);X.fillRect(0,fl,w,h-fl);X.fillStyle='rgba(0,0,0,.18)';for(let y=fl+14;y<h;y+=14){X.fillRect(0,y,w,1.5);for(let x=((y/14)%2)*40;x<w;x+=80)X.fillRect(x,y-14,1.5,14)}
 const fw=Math.min(260,w*.56),fx=w/2-fw/2,fh=Math.min(fw*.72,(fl-60)*.42),fy=fl-fh;
 // conduit de cheminée jusqu'au plafond
 {const cw=fw*.74,cx0=w/2-cw/2;X.fillStyle='#b8443a';X.fillRect(cx0,0,cw,fy);X.fillStyle='rgba(0,0,0,.12)';for(let y=6;y<fy;y+=13)for(let x=cx0+((y/13|0)%2)*13;x<cx0+cw;x+=26)X.fillRect(x,y,24,1.5);X.fillStyle='rgba(0,0,0,.18)';X.fillRect(cx0+cw-6,0,6,fy);X.fillStyle='rgba(255,255,255,.12)';X.fillRect(cx0,0,4,fy)}
 // fenêtre et lune
 const ww=Math.min(110,fx-30),wx=Math.max(14,(fx-ww)/2),wh=Math.min(ww*1.5,fy-90),wy=Math.max(70,fy-wh-40);
 if(ww>44&&wh>50){X.fillStyle=lgrad(X,wy,wy+wh,['#141a5a','#3a2a8a','#7a3aa0']);X.fillRect(wx,wy,ww,wh);X.fillStyle='#fff';for(let k=0;k<12;k++){const a=.5+.5*Math.sin(t*2+k);X.globalAlpha=a;X.fillRect(wx+((k*37)%ww),wy+((k*53)%(wh*.7)),1.6,1.6)}X.globalAlpha=1;
  glow(X,wx+ww*.68,wy+wh*.28,30,'rgba(255,250,200,.5)');X.fillStyle='#fff6d0';X.beginPath();X.arc(wx+ww*.68,wy+wh*.28,11,0,7);X.fill();
  X.strokeStyle='#f2d6b0';X.lineWidth=6;X.strokeRect(wx,wy,ww,wh);X.lineWidth=4;X.beginPath();X.moveTo(wx+ww/2,wy);X.lineTo(wx+ww/2,wy+wh);X.moveTo(wx,wy+wh/2);X.lineTo(wx+ww,wy+wh/2);X.stroke();
  X.fillStyle='#ff5a8a';X.beginPath();X.moveTo(wx-12,wy-10);X.quadraticCurveTo(wx+8,wy+wh*.5,wx-4,wy+wh+16);X.lineTo(wx-16,wy+wh+16);X.fill();X.beginPath();X.moveTo(wx+ww+12,wy-10);X.quadraticCurveTo(wx+ww-8,wy+wh*.5,wx+ww+4,wy+wh+16);X.lineTo(wx+ww+16,wy+wh+16);X.fill();
  X.fillStyle='#ffd23f';X.fillRect(wx-18,wy-14,ww+36,6)}
 // bibliothèque à droite
 const bx=Math.min(w-14-fw*.42,fx+fw+16),bw=w-bx-10;
 if(bw>40){const by=Math.max(80,fy-fh*1.1);X.fillStyle='#7a3a2a';X.fillRect(bx,by,bw,fl-by);X.fillStyle='#5a2418';const n=Math.floor((fl-by-10)/48);
  for(let s=0;s<n;s++){const sy=by+10+s*48;X.fillRect(bx+4,sy+40,bw-8,6);let x=bx+8;for(let b=0;x<bx+bw-12;b++){const bw2=7+((b*7+s*3)%6),bh=24+((b*5+s)%4)*4;X.fillStyle=['#ff5a6a','#3ab0ff','#ffd23f','#5ad07a','#b25aff','#ff9a3a'][(b+s*2)%6];X.fillRect(x,sy+40-bh,bw2,bh);X.fillStyle='rgba(255,255,255,.3)';X.fillRect(x+1,sy+44-bh,bw2-2,2);x+=bw2+1}X.fillStyle='#5a2418'}}
 // cheminée
 X.fillStyle='#c84a3a';X.fillRect(fx,fy,fw,fh);X.fillStyle='rgba(0,0,0,.14)';for(let y=fy+8;y<fl;y+=13)for(let x=fx+((y/13|0)%2)*13;x<fx+fw;x+=26)X.fillRect(x,y,24,1.5);
 X.fillStyle='#f2d6b0';X.fillRect(fx-14,fy-12,fw+28,16);X.fillStyle='rgba(255,255,255,.5)';X.fillRect(fx-14,fy-12,fw+28,3);
 const ox=fx+fw*.2,ow=fw*.6,oy=fy+fh*.32;X.fillStyle='#1a0a08';X.beginPath();X.roundRect(ox,oy,ow,fl-oy,[ow/2,ow/2,0,0]);X.fill();
 glow(X,w/2,fl-14,fw*.8,'rgba(255,150,50,'+(.32+.06*Math.sin(t*7))+')');
 X.fillStyle='#6a3a1a';X.beginPath();X.roundRect(w/2-ow*.36,fl-12,ow*.72,9,4);X.fill();
 for(let i=0;i<7;i++){const fx2=w/2-ow*.3+i*ow*.1,fhh=ow*(.32+.13*Math.sin(t*8+i*1.7));const fg=X.createLinearGradient(0,fl-fhh,0,fl);fg.addColorStop(0,'rgba(255,230,90,0)');fg.addColorStop(.35,'#ffc83a');fg.addColorStop(1,'#ff4a1a');X.fillStyle=fg;X.beginPath();X.ellipse(fx2,fl-fhh/2-8,ow*.07,fhh/2,0,0,7);X.fill()}
 // trophées des boss sur la cheminée
 for(let i=0;i<8;i++){const tx=fx+8+i*(fw-16)/7.0,ty=fy-12;if(i<S.boss){X.fillStyle='#ffd23f';X.beginPath();X.moveTo(tx-6,ty-15);X.lineTo(tx+6,ty-15);X.lineTo(tx+3,ty-6);X.lineTo(tx-3,ty-6);X.fill();X.fillRect(tx-1.5,ty-6,3,3);X.fillRect(tx-4,ty-3,8,3);X.fillStyle='rgba(255,255,255,.6)';X.fillRect(tx-4,ty-14,2,6)}else{X.fillStyle='rgba(255,255,255,.18)';X.beginPath();X.arc(tx,ty-5,3,0,7);X.fill()}}
 // bougies
 for(const cx of[fx-4,fx+fw+4]){X.fillStyle='#fff6e0';X.fillRect(cx-3,fy-30,6,18);glow(X,cx,fy-34,14,'rgba(255,210,90,.6)');X.fillStyle='#ffd23f';X.beginPath();X.ellipse(cx,fy-34+Math.sin(t*9+cx)*.8,2.4,4,0,0,7);X.fill()}
 // cadres : un par paire de mondes, rempli selon les autocollants
 const fr=Math.min(64,fw*.24,(fy-110)/2.2);for(let i=0;i<4;i++){const n=wStickers(i*2+1)+wStickers(i*2+2);const cxp=w/2+((i%2)-.5)*(fr+20),cyp=fy-40-(2-(i>>1))*(fr*.8+18);
  X.save();X.globalAlpha=n?1:.55;frameP(X,cxp-fr/2,cyp,fr,fr*.8,i*9+3,n>=36?'#ffd23f':'#e8b040');X.restore()}
 // tapis
 X.fillStyle='#2a7ab0';X.beginPath();X.ellipse(w/2,fl+22,w*.44,18,0,0,7);X.fill();X.strokeStyle='#ffd23f';X.lineWidth=2;X.beginPath();X.ellipse(w/2,fl+22,w*.38,13,0,0,7);X.stroke();X.strokeStyle='#ff7ab0';X.beginPath();X.ellipse(w/2,fl+22,w*.3,9,0,0,7);X.stroke();
 // plante
 {const px=Math.min(fx-22,40),py=fl;if(px>22){X.fillStyle='#ff7a4a';X.beginPath();X.moveTo(px-12,py);X.lineTo(px-15,py-26);X.lineTo(px+15,py-26);X.lineTo(px+12,py);X.fill();for(let l=0;l<7;l++){X.save();X.translate(px,py-26);X.rotate(-1.2+l*.4+Math.sin(t*1.5+l)*.04);X.fillStyle=l%2?'#2ac86a':'#5ae08a';X.beginPath();X.ellipse(0,-20,6,22,0,0,7);X.fill();X.restore()}}}
 // guirlande
 X.strokeStyle='rgba(60,20,40,.6)';X.lineWidth=1.2;X.beginPath();X.moveTo(0,46);X.quadraticCurveTo(w/2,96,w,46);X.stroke();
 for(let b=0;b<14;b++){const bx2=(b+.5)*w/14,by2=46+Math.sin((b+.5)/14*Math.PI)*25*2*.5*2;const on=.55+.45*Math.sin(t*3+b*1.7);glow(X,bx2,by2+3,10,['rgba(255,210,90,','rgba(255,90,170,','rgba(90,200,255,','rgba(120,255,140,'][b%4]+on+')');X.fillStyle=['#ffd23f','#ff5aa0','#5ac8ff','#7aff8a'][b%4];X.beginPath();X.arc(bx2,by2+3,3,0,7);X.fill()}
 // héros et monture sur le tapis
 const s=Math.max(1.2,Math.min(1.7,sh/340));const H=heroDef(S.hero);
 const hy=fl+22;X.fillStyle='rgba(30,0,30,.3)';X.beginPath();X.ellipse(w*.3,hy,26*s*.6,5*s*.6,0,0,7);X.fill();
 X.save();X.translate(w*.3,hy);X.scale(s,s*(1+Math.sin(t*3)*.02));drawHero(X,0,0,{hid:H.id,face:1,run:0,eq:S.eq[H.id],t,mount:null});X.restore();
 const mid=S.mount&&S.mounts[S.mount]?S.mount:(S.mounts.v?'v':S.mounts.g?'g':null);
 if(mid){X.fillStyle='rgba(30,0,30,.3)';X.beginPath();X.ellipse(w*.8,hy,30*s*.7,5*s*.6,0,0,7);X.fill();X.save();X.translate(w*.8,hy);X.scale(s*.85,s*.85);drawMount(X,0,0,mid,S.mounts[mid].tier,-1,Math.sin(t)*.3);X.restore()}
 // lueur chaude
 const vg=X.createRadialGradient(w/2,fl,20,w/2,fl,w*.9);vg.addColorStop(0,'rgba(255,170,80,.12)');vg.addColorStop(1,'rgba(30,0,40,.35)');X.fillStyle=vg;X.fillRect(0,0,w,h);
}
/* icônes des armes, dessinées dans un carré de 100 x 100 */
function weaponIcon(X,k){
 const sh=(c,a)=>{X.fillStyle=c;a()};X.save();X.lineJoin='round';X.lineCap='round';
 X.fillStyle='rgba(0,0,0,.25)';X.beginPath();X.ellipse(50,86,34,6,0,0,7);X.fill();
 switch(k){
 case'oreiller':{const g=lgrad(X,22,78,['#ffffff','#d8d0f0']);X.fillStyle=g;X.beginPath();X.moveTo(16,30);X.quadraticCurveTo(50,18,84,30);X.quadraticCurveTo(92,52,84,74);X.quadraticCurveTo(50,84,16,74);X.quadraticCurveTo(8,52,16,30);X.fill();X.strokeStyle='#a898c8';X.lineWidth=2;X.stroke();
  X.strokeStyle='rgba(150,130,200,.5)';X.beginPath();X.moveTo(30,40);X.quadraticCurveTo(50,52,70,40);X.stroke();X.fillStyle='#ff9ad0';for(const[a,b]of[[30,58],[50,64],[68,56]]){X.beginPath();X.arc(a,b,3,0,7);X.fill()}break}
 case'eau':{X.fillStyle='#2a9aff';X.beginPath();X.roundRect(14,32,58,24,10);X.fill();X.fillStyle='#ffd23f';X.beginPath();X.roundRect(60,38,26,10,4);X.fill();X.fillStyle='#ff5a8a';X.beginPath();X.moveTo(26,54);X.lineTo(42,54);X.lineTo(36,80);X.lineTo(22,80);X.fill();
  X.fillStyle='#7ad8ff';X.beginPath();X.roundRect(24,18,22,18,6);X.fill();X.fillStyle='rgba(255,255,255,.6)';X.fillRect(18,36,40,4);X.fillStyle='#bfeaff';for(let i=0;i<3;i++){X.beginPath();X.arc(92+i*0,43,3-i*.5,0,7);X.fill()}X.strokeStyle='#1a5ab0';X.lineWidth=2;X.beginPath();X.moveTo(44,56);X.quadraticCurveTo(48,66,42,68);X.stroke();break}
 case'lampe':{glow(X,84,46,26,'rgba(255,240,150,.7)');X.fillStyle=lgrad(X,36,58,['#ffe08a','#c8902a']);X.beginPath();X.roundRect(16,38,50,18,6);X.fill();X.fillStyle='#e8b040';X.beginPath();X.moveTo(64,34);X.lineTo(82,28);X.lineTo(82,66);X.lineTo(64,60);X.fill();X.fillStyle='#fff8c0';X.beginPath();X.ellipse(82,47,5,19,0,0,7);X.fill();X.fillStyle='#ff5a3a';X.beginPath();X.roundRect(34,34,10,6,2);X.fill();X.fillStyle='rgba(255,255,255,.5)';X.fillRect(20,41,40,3);break}
 case'chaussette':{X.fillStyle='#f4f0e8';X.beginPath();X.moveTo(36,14);X.lineTo(60,14);X.lineTo(60,56);X.quadraticCurveTo(62,76,44,80);X.lineTo(22,80);X.quadraticCurveTo(14,70,26,62);X.lineTo(36,56);X.fill();X.fillStyle='#e94f64';X.fillRect(36,22,24,7);X.fillRect(36,34,24,7);X.fillStyle='#3a8aff';X.beginPath();X.arc(28,72,6,0,7);X.fill();X.strokeStyle='#c8c0b0';X.lineWidth=2;X.beginPath();X.moveTo(36,14);X.lineTo(60,14);X.stroke();break}
 case'bulles':{X.fillStyle='#ff7ad8';X.beginPath();X.roundRect(16,40,48,22,10);X.fill();X.fillStyle='#b25aff';X.beginPath();X.roundRect(24,58,14,22,5);X.fill();X.fillStyle='#ffd23f';X.beginPath();X.arc(66,51,8,0,7);X.fill();
  for(const[a,b,r]of[[80,30,10],[70,16,6],[88,58,6]]){X.fillStyle='rgba(255,170,240,.25)';X.strokeStyle='rgba(255,140,230,.95)';X.lineWidth=2;X.beginPath();X.arc(a,b,r,0,7);X.fill();X.stroke();X.fillStyle='#fff';X.beginPath();X.arc(a-r*.35,b-r*.35,r*.22,0,7);X.fill()}break}
 case'tartine':{X.fillStyle='#c8803a';X.beginPath();X.moveTo(22,30);X.quadraticCurveTo(22,14,40,16);X.quadraticCurveTo(50,8,60,16);X.quadraticCurveTo(78,14,78,30);X.lineTo(76,80);X.lineTo(24,80);X.fill();X.fillStyle='#f6d6a0';X.beginPath();X.moveTo(30,32);X.quadraticCurveTo(30,22,42,24);X.quadraticCurveTo(50,18,58,24);X.quadraticCurveTo(70,22,70,32);X.lineTo(68,72);X.lineTo(32,72);X.fill();
  X.fillStyle='#ffd23f';X.beginPath();X.roundRect(38,40,24,16,4);X.fill();X.fillStyle='rgba(255,255,255,.6)';X.fillRect(41,42,8,3);X.strokeStyle='rgba(255,255,255,.7)';X.lineWidth=2;X.beginPath();X.arc(50,50,40,-.6,.2);X.stroke();break}
 case'seche':{X.fillStyle='#ff6aa0';X.beginPath();X.roundRect(20,26,56,30,14);X.fill();X.fillStyle='#e04a80';X.beginPath();X.moveTo(36,52);X.lineTo(52,52);X.lineTo(46,82);X.lineTo(32,82);X.fill();X.fillStyle='#3a2a3a';X.beginPath();X.ellipse(76,41,6,13,0,0,7);X.fill();
  X.strokeStyle='rgba(180,230,255,.9)';X.lineWidth=3;for(let i=0;i<3;i++){X.beginPath();X.moveTo(84,32+i*9);X.quadraticCurveTo(90,28+i*9,96,33+i*9);X.stroke()}X.fillStyle='rgba(255,255,255,.5)';X.fillRect(26,31,30,4);X.fillStyle='#ffd23f';X.beginPath();X.arc(36,41,5,0,7);X.fill();break}
 case'rouleau':{X.save();X.translate(50,52);X.rotate(-.3);X.fillStyle='#8a5a30';X.beginPath();X.roundRect(-46,-6,16,12,5);X.roundRect(30,-6,16,12,5);X.fill();X.fillStyle=lgrad(X,-14,14,['#f0c890','#c08a50']);X.beginPath();X.roundRect(-32,-14,64,28,10);X.fill();X.fillStyle='rgba(255,255,255,.4)';X.fillRect(-28,-10,56,4);X.fillStyle='rgba(255,255,255,.85)';X.beginPath();X.arc(10,6,3,0,7);X.arc(-12,4,2,0,7);X.fill();X.restore();break}
 case'tong':{glow(X,50,50,40,'rgba(255,210,60,.4)');X.fillStyle='#ffd23f';X.beginPath();X.ellipse(50,52,22,34,.3,0,7);X.fill();X.fillStyle='#ffb020';X.beginPath();X.ellipse(50,52,16,28,.3,0,7);X.fill();X.strokeStyle='#ff4a8a';X.lineWidth=5;X.beginPath();X.moveTo(44,36);X.lineTo(36,56);X.moveTo(44,36);X.lineTo(58,52);X.stroke();X.fillStyle='#fff';X.beginPath();X.arc(44,36,3.5,0,7);X.fill();
  X.fillStyle='#fff';for(const[a,b]of[[20,20],[82,24],[80,80]]){X.save();X.translate(a,b);X.rotate(t0());X.fillRect(-5,-1,10,2);X.fillRect(-1,-5,2,10);X.restore()}break}
 }
 X.restore();
}
function t0(){return G?G.t:performance.now()/1000}
function shopIcon(X,k){
 X.save();X.fillStyle='rgba(0,0,0,.25)';X.beginPath();X.ellipse(50,86,32,6,0,0,7);X.fill();
 if(k===0||k===1){const big=k===1,c1=big?'#ffd23f':'#c8843a',c2=big?'#c8901a':'#8a5020';if(big)glow(X,50,50,46,'rgba(255,220,80,.45)');X.fillStyle=c2;X.beginPath();X.roundRect(16,44,68,38,6);X.fill();X.fillStyle=c1;X.beginPath();X.roundRect(14,26,72,24,[12,12,4,4]);X.fill();X.fillStyle=big?'#fff6c0':'#e8c26a';X.fillRect(14,46,72,5);X.fillRect(46,26,8,56);X.fillStyle=big?'#ff4a8a':'#ffd23f';X.beginPath();X.roundRect(43,44,14,14,3);X.fill();if(big){X.fillStyle='#fff';for(const[a,b]of[[20,18],[84,20]]){X.fillRect(a-5,b-1,10,2);X.fillRect(a-1,b-5,2,10)}}}
 else if(k===2){glow(X,50,50,40,'rgba(255,80,120,.45)');X.fillStyle='#ff4a6a';X.beginPath();X.moveTo(50,80);X.bezierCurveTo(10,54,18,18,50,34);X.bezierCurveTo(82,18,90,54,50,80);X.fill();X.fillStyle='rgba(255,255,255,.55)';X.beginPath();X.ellipse(36,36,7,4,-.6,0,7);X.fill();X.fillStyle='#fff';X.font='900 22px "Baloo 2",sans-serif';X.textAlign='center';X.fillText('+1',50,60)}
 else{X.fillStyle='#b8865a';X.beginPath();X.moveTo(26,44);X.quadraticCurveTo(20,84,50,84);X.quadraticCurveTo(80,84,74,44);X.fill();X.fillStyle='#8a5a30';X.beginPath();X.ellipse(50,44,26,8,0,0,7);X.fill();X.strokeStyle='#ffd23f';X.lineWidth=3;X.beginPath();X.moveTo(30,50);X.quadraticCurveTo(50,58,70,50);X.stroke();
  X.fillStyle='#fff6e8';for(const[a,b,r]of[[40,30,-.5],[58,26,.4],[50,36,0]]){X.save();X.translate(a,b);X.rotate(r);X.beginPath();X.roundRect(-3,-10,6,20,3);X.fill();for(const yy of[-10,10]){X.beginPath();X.arc(-3,yy,4,0,7);X.arc(3,yy,4,0,7);X.fill()}X.restore()}}
 X.restore();
}
/* vignette d'un monde pour la carte */
const WTHUMB={};
function worldThumb(w){
 if(WTHUMB[w])return WTHUMB[w];const W=600,H=ROWS*TS,c=document.createElement('canvas');c.width=W;c.height=Math.round(H*.6);const X=c.getContext('2d');X.scale(1,.6);
 const keep=G;G={t:2,camX:0,lv:{w},room:-1};
 try{const B=WBG[w-1];drawSky(X,B,W,H,0,2);B.layers.forEach((L,li)=>plane(X,w+100,li,0,W,0,H,L.par,L.seg,L.d?(X2,i,r)=>L.d(X2,i,r,H):null,L.l||null));
  for(let x=0;x<W;x+=TS){const sp=groundSprite(w,x===0?3:1,(x/TS)%6);X.drawImage(sp,x,12*TS-12,TS,TS+12);X.drawImage(groundSprite(w,0,(x/TS+2)%6),x,13*TS,TS,TS)}}catch(e){console.warn(e)}
 G=keep;return WTHUMB[w]=c;
}
/* ---------- son ---------- */
/* ---------- interface ---------- */
let root,cv,cx,raf=0,last=0,acc=0,screen='salon',curW=1,salonCv=null;
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CSS=`
#adv{position:fixed;inset:0;z-index:60;background:radial-gradient(120% 70% at 50% 0%,#6a2a9a 0%,#2e1458 45%,#140a2a 100%);color:#f3eaff;font-family:"Baloo 2",system-ui,sans-serif;overflow:hidden;-webkit-user-select:none;user-select:none;touch-action:none}
#adv button{font:inherit;color:inherit;border:0;cursor:pointer}
#adv .scr{position:absolute;inset:0;display:none;flex-direction:column;overflow:auto;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}
#adv .scr.on{display:flex}
#adv .top{display:flex;align-items:center;gap:10px;margin-bottom:8px}
#adv .top h2{margin:0;font-size:24px;flex:1;color:#e8c26a;line-height:1.1}
#adv .bk{width:42px;height:42px;border-radius:14px;background:#ffffff14;font-size:20px;flex:none}
#adv .pill{background:#ffffff14;border-radius:99px;padding:3px 12px;font-weight:800;font-size:15px;white-space:nowrap}
#adv .btn{background:linear-gradient(#ffcf4a,#e8a020);color:#2a1606!important;font-weight:800;border-radius:16px;padding:12px 18px;font-size:18px;box-shadow:0 4px 0 #8a5a10}
#adv .btn:active{transform:translateY(2px);box-shadow:0 2px 0 #8a5a10}
#adv .btn2{background:linear-gradient(#ffffff26,#ffffff12);border-radius:14px;padding:10px 14px;font-weight:700}
#adv .btn[disabled],#adv .btn2[disabled]{opacity:.4;pointer-events:none}
#adv .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
#adv .card{background:linear-gradient(160deg,#4a2a7a,#2a1648);border:2px solid #6a4a9a;box-shadow:0 6px 16px #0006;border-radius:16px;padding:10px;text-align:center;position:relative}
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
#adv .menu button{background:linear-gradient(160deg,rgba(90,50,150,.92),rgba(40,18,80,.92));border:1px solid #ffffff22;border-radius:16px;padding:10px 6px;font-weight:800;font-size:15px;backdrop-filter:blur(4px)}
#adv .menu button b{display:block;font-size:22px}
#adv .menu .play{grid-column:1/-1;background:linear-gradient(#ffcf4a,#e8a020);color:#2a1606;font-size:20px;box-shadow:0 4px 0 #8a5a10}
#adv .wtabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}
#adv #m-tabs{display:grid;grid-template-columns:repeat(8,1fr);overflow:visible}#adv #m-tabs button{min-width:0}
#adv .wthumb{width:calc(100% + 24px);margin:-12px -12px 10px;border-radius:20px 20px 0 0;display:block;aspect-ratio:600/269;height:auto}
#adv .card canvas.pv{background:radial-gradient(circle,#ffffff14,#0000 70%)}
#adv .wtabs button{flex:none;min-width:44px;height:40px;border-radius:12px;background:linear-gradient(#ffffff2a,#ffffff12);border:1px solid #ffffff22;font-weight:800}
#adv .wtabs button.on{background:#ffd23f;color:#2a1606}
#adv .wtabs button.lock{opacity:.35}
#adv .wbox{border-radius:20px;padding:12px;margin-top:6px;flex:1;display:flex;flex-direction:column}
#adv .nodes{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px;margin-top:10px}
#adv .node{border-radius:16px;padding:10px 4px;background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(20,8,40,.55));border:2px solid #ffffff33;font-weight:800;font-size:18px;box-shadow:0 4px 0 #0004}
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
 const fingers=new Map(),downAt=new Map();
 const unlock=()=>{try{if(typeof AU!=='undefined'){if(!AU.ctx&&typeof audioInit==='function')audioInit();if(AU.ctx&&AU.ctx.state!=='running')AU.ctx.resume()}silentUnlock()}catch(_){}};
 const keyAt=(x,y)=>{const t=document.elementFromPoint(x,y);return t&&t.dataset&&t.dataset.k&&root.contains(t)?t.dataset.k:null};
 const sync=()=>{for(const k of['l','r','d','u','j','a','p'])IN[k]=0;for(const k of fingers.values())if(k)IN[k]=1;root.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',!!IN[b.dataset.k]))};
 const ctl=root.querySelector('#play');
 ctl.addEventListener('pointerdown',e=>{unlock();const k=keyAt(e.clientX,e.clientY);if(!k)return;e.preventDefault();fingers.set(e.pointerId,k);downAt.set(e.pointerId,performance.now());TAP[k]=1;try{e.target.releasePointerCapture(e.pointerId)}catch(_){}sync()});
 ctl.addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;const k=keyAt(e.clientX,e.clientY);const was=fingers.get(e.pointerId);if(k&&k!==was&&('lrd'.includes(k)===('lrd'.includes(was))))fingers.set(e.pointerId,k);sync()});
 // un appui très bref reste pris en compte au moins 90 ms (sinon il peut tomber entre deux images)
 for(const ev of['pointerup','pointercancel'])ctl.addEventListener(ev,e=>{const id=e.pointerId,held=performance.now()-(downAt.get(id)||0);downAt.delete(id);if(held<90)setTimeout(()=>{if(!downAt.has(id)){fingers.delete(id);sync()}},90-held);else{fingers.delete(id);sync()}});
 ctl.addEventListener('contextmenu',e=>e.preventDefault());
 const KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowDown:'d',KeyS:'d',ArrowUp:'j',KeyW:'j',Space:'j',KeyZ:'j',KeyX:'a',KeyJ:'a',KeyC:'p',KeyK:'p',ShiftLeft:'p'};
 addEventListener('keydown',e=>{if(!root.classList.contains('show'))return;const k=KM[e.code];unlock();if(k&&screen==='play'){if(!IN[k])TAP[k]=1;IN[k]=1;e.preventDefault()}if(e.code==='Escape'&&screen==='play')pause(!G.paused)});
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
function quit(){cancelAnimationFrame(raf);raf=0;G=null;aaStop();root.classList.remove('show');root.style.display='none';if(typeof window.advExit==='function')window.advExit()}

/* --- Salon --- */
function showSalon(){
 musicFor('salon');root.querySelector('#a-title').textContent=N.salon;root.querySelector('#a-coins').textContent='● '+S.coins+'   🦴 '+S.os;
 const c=root.querySelector('#salon-cv'),X=c.getContext('2d');let t0=performance.now();
 const loop=()=>{if(screen!=='salon'||!root.classList.contains('show'))return;const dpr=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}X.setTransform(dpr,0,0,dpr,0,0);const mn=root.querySelector('#a-salon .menu'),sh=mn?mn.getBoundingClientRect().top-c.getBoundingClientRect().top-4:h;drawSalon(X,w,h,(performance.now()-t0)/1000,Math.max(220,sh));salonCv=requestAnimationFrame(loop)};
 cancelAnimationFrame(salonCv);loop();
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
 box.innerHTML=`<canvas class="wthumb"></canvas><div style="font-size:22px;font-weight:800">Monde ${curW} · ${esc(wn)}</div><div style="opacity:.85;font-size:14px">${esc(W.d)}</div><div style="font-size:13px;margin-top:2px">★ ${wStickers(curW)} / 18 ${S.keys[curW]?' · 🗝 clé trouvée':''}</div><div class="nodes"></div>`;
 {const tc=box.querySelector('.wthumb'),im=worldThumb(curW);tc.width=im.width;tc.height=im.height;tc.getContext('2d').drawImage(im,0,0)}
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
  const d=el(`<div class="card r${W.r}${S.wq===k?' sel':''}${own||avail?'':' lock'}"><span class="rt" style="background:${RCOL[W.r]};color:#1a1020">${RAR[W.r]}</span><canvas class="pv" width="200" height="200" style="max-width:86px;margin:4px auto"></canvas><h4>${esc(W.n)}${own?' · Niv. '+lv:''}</h4><p>${esc(W.d)}</p>
  <div style="display:flex;gap:6px;justify-content:center;margin-top:6px;flex-wrap:wrap">${own?`<button class="btn2" data-eq>${S.wq===k?'✔ Équipée':'Équiper'}</button>${lv<3?`<button class="btn2" data-up>Améliorer ● ${up}</button>`:''}`:avail&&W.price?`<button class="btn2" data-buy>Acheter ● ${W.price}</button>`:`<p>${W.price?'Monde '+W.w:'Récompense de boss'}</p>`}</div></div>`);
  const X=d.querySelector('canvas').getContext('2d');X.scale(2,2);weaponIcon(X,k);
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
   const X=d.querySelector('canvas').getContext('2d');const o=document.createElement('canvas');o.width=520;o.height=280;const O=o.getContext('2d');O.scale(2,2);O.translate(130,132);O.scale(2.1,2.1);drawMount(O,0,0,id,0,1,0);O.setTransform(1,0,0,1,0,0);O.globalCompositeOperation='source-in';O.fillStyle='#160a2a';O.fillRect(0,0,520,280);
   X.fillStyle=lgrad(X,0,280,['#3a2a7a','#1a1040']);X.fillRect(0,0,520,280);X.globalAlpha=.25;X.drawImage(o,8,10);X.globalAlpha=1;X.drawImage(o,0,0);glow(X,300,120,110,'rgba(255,210,90,.25)');X.font='900 90px "Baloo 2",sans-serif';X.textAlign='center';X.lineWidth=8;X.strokeStyle='#160a2a';X.strokeText('?',300,150);X.fillStyle='#ffd23f';X.fillText('?',300,150);g.appendChild(d);continue}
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
 items.forEach((it,ii)=>{const d=el(`<div class="card"><canvas class="pv" width="200" height="200" style="max-width:80px;margin:2px auto"></canvas><h4>${esc(it.n)}</h4><p>${esc(it.d)}</p><button class="btn2" style="margin-top:8px" ${it.ok===false?'disabled':''}>● ${it.p}</button></div>`);
  {const X=d.querySelector('canvas').getContext('2d');X.scale(2,2);shopIcon(X,ii)}
  d.querySelector('button').onclick=()=>{if(S.coins<it.p){atoast('Pas assez de pièces');return}S.coins-=it.p;const r=it.f();save();sfxA(r&&r.r===3?'fanfare':'chest');if(r)showLootBig(r);showShop()};g.appendChild(d)});
}
function showLootBig(it){const ov=root.querySelector('#a-ov');root.querySelector('#a-box').innerHTML=`<div class="card loot r${it.r}" style="padding:20px"><span class="rt" style="background:${RCOL[it.r]};color:#1a1020;font-size:14px">${RAR[it.r]}</span><h3 style="margin-top:8px">${esc(it.n)}</h3><p>${it.id?'Ajouté à tes tenues':'Doublon converti en pièces'}</p></div><button class="btn" style="margin-top:12px" id="lb-ok">Super !</button>`;ov.classList.add('on');root.querySelector('#lb-ok').onclick=()=>ov.classList.remove('on')}

/* ---------- ouverture ---------- */
window.ADV={open(opts){try{silentUnlock()}catch(e){}
 opts=opts||{};if(opts.names)N=Object.assign(N,opts.names);if(opts.heads)Object.assign(IMG,opts.heads);if(opts.photos){PHOTOS=opts.photos.slice();for(const k in HCACHE)delete HCACHE[k]}
 load();ui();root.style.display='block';root.classList.add('show');if(typeof audioInit==='function')try{audioInit()}catch(e){}
 go('salon');
 if(!S.seen.intro){S.seen.intro=1;save();const ov=root.querySelector('#a-ov');root.querySelector('#a-box').innerHTML=`<h3>${esc(N.title)}</h3><p>Une nuit d'orage, le <b style="color:#ff5a4a">Grand Aspirateur</b> envoie ses troupes dans la maison. Il aspire les souvenirs et la lumière : les cadres photo se vident un à un.</p><p>Traverse les 8 mondes, retrouve les <b style="color:#ff7ad8">144 autocollants</b>, bats ses lieutenants et rends ses souvenirs à la maison.</p><p style="opacity:.8;font-size:14px">◀ ▶ pour bouger, SAUT, ARME, POUV. (le pouvoir de ton héros). ▼ sur un tunnel pour y entrer.</p><button class="btn" id="i-ok">C'est parti</button>`;ov.classList.add('on');root.querySelector('#i-ok').onclick=()=>ov.classList.remove('on')}
},_dbg:{get G(){return G},get S(){return S},set S(v){S=v},IN,startLevel,step,play,go,genLevel,save,musicFor,sfxA,AA,aaStop,SONGS,render,heroes:HEROES}};
})();

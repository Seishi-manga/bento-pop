'use strict';
// La simulation et ses écouteurs de collision appartiennent à cette partie.
games.merge = function createMerge(){
let acc=0,next=0,current=0,aim=180,ready=0,shake=0,particles=[],objects=[],pairs=[],engine,M,cool=[0,0,0];
let maxCombo=0,streak=0,previousFusion=-Infinity,rain=0;
let customer=0,chain=[],feverEnd=0,showers=[];
const fever=()=>clock<feverEnd-1e-6;
function combo(){
 streak=clock-previousFusion<3000?streak+1:1;
 previousFusion=clock;maxCombo=Math.max(maxCombo,streak);
 if(fever())return;
 chain=chain.filter(t=>clock-t<3000-1e-6);chain.push(clock);
 if(chain.length===3){feverEnd=clock+10000;audioEngine.impact();chain=[];shake=Math.max(4,shake)}
}
function worldDeck(){
 const supplies=[];
 for(const [i,n] of lessons[chapter].targets){
  const needed=n*2**Math.max(1,i-4);
  const number=i>=8?16:needed;
  supplies.push(...Array(number).fill(Math.min(4,i-1)))
 }
 if(chapter===8)create(8,80,floor-R[8]);
 if(chapter===9){create(9,95,floor-R[9]);create(8,265,floor-R[8])}
 return supplies
}

let deck=[],progress=[],settled=0,lastActivity=0;
const remaining=()=>lessons[chapter].limit+extra-used;
function makeDeck(){
 const supplies=GameState.currentCulture==='jp'?[
  [4,4], [1,1,1,1,1,1], [1,1,2,2,2,2,2,2], [3,3,1,1,3,3],
  [3,3,3,3,...Array(6).fill(4)], [...Array(16).fill(4),...Array(6).fill(1)],
  [...Array(16).fill(4)], [...Array(16).fill(4),...Array(6).fill(2)],
  [...Array(8).fill(3),...Array(8).fill(2),...Array(8).fill(1)],
  [...Array(16).fill(4)]
 ][chapter]:worldDeck();
 if(GameState.currentCulture==='jp'&&chapter===7)create(8,80,floor-R[8]);
 if(GameState.currentCulture==='jp'&&chapter===9){create(9,95,floor-R[9]);create(8,265,floor-R[8])}
 // Distribuer les paires par petits lots, avec des pièces intermédiaires.
 deck=[];
 while(supplies.length){
  const batch=supplies.splice(0,6);
  if(chapter>1)for(let k=batch.length-1;k>0;k--){const j=Math.floor(rand()*(k+1));[batch[k],batch[j]]=[batch[j],batch[k]]}
  deck.push(...batch);
  if(chapter>0)deck.push(Math.floor(rand()*3))
 }
}
let left=21,right=339;const floor=495,limit=166,spawn=117;
// Le service avance uniquement avec l'horloge de la partie.
const viewScale=.815, viewTop=97, viewLeft=180*(1-viewScale);
let order,chefAt,smoke=[],served=0;
const BONE=11, WASABI=12, ICE=13;
const radius=i=>R[i]??(i===BONE?26:i===ICE?25:22);
let gesture=null,rings=[],nextEvent=30000;
const PRESS=0,MOLD=1,QUAKE=2,GOLD=3;
const events=[
 {name:'Presse Bento',duration:12000},
 {name:'Moisissure Express',duration:15000}, // Diagnostic seulement
 {name:'Séisme',duration:2100},
 {name:"Pluie d’or · +20",duration:12000}
];
// Un seul enregistrement par profil pour débiter et améliorer ensemble.
// Réputation gagnée uniquement sur les commandes réussies.
const services=['Calme','Rush du Midi','Grand Service','Légende Étoilée'];
const waves=[[40,[2,3,4]],[33,[3,4,5]],[26,[4,5,6]],[20,[5,6,7,8]]];
let tier=0,promotion=-5000,crisis=null,wallL,wallR,backAt=null;
const rate=()=>tier<3?1+tier*.5:tier;
const speed=()=>1+Math.min(tier,10)*.08;
function promote(){

 if(served%5)return;
 tier++;promotion=clock;
 if(M)engine.gravity.y=1.36*speed();
 audioEngine.impact()
}
function walls(inset){
 left=21+inset;right=339-inset;
 if(M){
  M.Body.setPosition(wallL,{x:left-30,y:230});M.Body.setPosition(wallR,{x:right+30,y:230});
  for(const b of objects)if(b.isSleeping&&(b.position.x-b.r<=left+2||b.position.x+b.r>=right-2))M.Sleeping.set(b,false)
 }
 move(aim)
}
function resizeFood(b,r){
 if(!b||b.dead||b.r===r)return;
 if(M){
  const k=r/b.r;M.Sleeping.set(b,false);M.Body.scale(b,k,k);
  for(const o of objects)if(o.isSleeping&&Math.hypot(o.position.x-b.position.x,o.position.y-b.position.y)<r+o.r+3)M.Sleeping.set(o,false)
 }
 b.r=r
}
function startCrisis(kind){
 crisis={kind,at:clock,pulse:0,target:null,...events[kind]};
 audioEngine.hiss(920,1,.34,.19,0,2950)
}
function tickCrisis(){
 if(academy)return;
 if(backAt!==null){
  const u=clamp((clock-backAt)/650,0,1);walls(23.85*(1-u)**2);if(u===1)backAt=null
 }
 if(clock+1e-6>=nextEvent){
  nextEvent+=30000;
  if(!crisis)startCrisis([PRESS,QUAKE,GOLD][Math.floor(rand()*3)])
 }
 if(!crisis)return;
 const e=crisis,u=clamp((clock-e.at+1e-6)/e.duration,0,1);
 if(e.kind===PRESS)walls(318*.075*u);
 if(e.kind===QUAKE&&e.pulse<4&&clock-e.at>=e.pulse*510){
  shake=9;audioEngine.impact();
  const sign=e.pulse++%2?-1:1;
  for(const b of objects)if(b.position.y>limit){
   velocity(b,sign*4+rand()*9-4.5,-2-rand()*5)
  }
 }
 if(e.kind===MOLD){
  if(!e.target){
   const pool=objects.filter(b=>!b.dead&&b.i<BONE);
   if(pool.length){e.target=pool[Math.floor(rand()*pool.length)];e.target.mold=true}
  }
  const b=e.target;
  if(b&&!b.dead)resizeFood(b,R[b.i]*(1+.4*u))
 }
 if(u>=1){
  if(e.kind===PRESS){backAt=clock}
  if(e.target&&!e.target.dead){
   const b=e.target;resizeFood(b,R[b.i]);b.mold=false;
   if(M)for(const o of objects)if(o.isSleeping)M.Sleeping.set(o,false)
  }
  crisis=null
 }
}
function moldOverlay(b){
 c.save();c.translate(b.position.x,b.position.y);c.rotate(b.angle);
 const r=b.r;oval(0,0,r,r,'#773cb68c','#562769',3);
 for(let j=0;j<7;j++){
  const a=j*2*pi/7;oval(Math.cos(a)*r*.77,Math.sin(a)*r*.77,r*.16,r*.14,j%2?'#bce254':'#83c149','#43572f',1)
 }
 c.restore()
}

let hand=false,demoDrops=0,bravo=-4000;
function interruptDemo(){hand=false}

function beginDemo(){
 hand=!read('tutorial.hand');demoDrops=0;bravo=-4000;
 if(hand){save('tutorial.hand',1);if(!academy){current=next=1;order.type=2}move(77)}
}
function tickDemo(){
 if(!hand)return;
 if(clock>10000){hand=false;return}
 const progress=clamp((clock-demoDrops*3450)/2900,0,1);
 move(77+162*(.5-.5*Math.cos(progress*pi)));
 if(progress===1){
  drop();demoDrops++;
  if(demoDrops>=2)hand=false
 }
}
function overlay(){
 if(!academy){
  const n=served%5;
  rect(9,148,142,14,6,'#41271e',null);
  label('Réputation',42,155,9,cream);
  for(let j=0;j<5;j++)star(82+j*14,155,6,j<n?gold:'#a48765');
  if(crisis){
   const remain=Math.ceil((crisis.duration-clock+crisis.at)/1000);
   const alarm=Math.sin(clock/145)>0;
   rect(76,218,208,19,9,alarm?'#931e28':'#693016',gold,1.8);
   for(const x of [88,272]){oval(x,227,6,6,alarm?gold:'#ff6e4a');label('!',x,227,10)}
   label(crisis.name+' · '+remain+' s',180,227,12,cream,0,166)
  }
  const u=(clock-promotion)/2250;
  if(u>=0&&u<1){
   c.save();c.globalAlpha=Math.min(1,(1-u)*5);c.translate(180,282-16*Math.sin(pi*u));
   const k=.74+.26*Math.min(1,u*7)+.08*Math.sin(u*2*pi);c.scale(k,k);
   rect(-131,-29,262,58,14,'#713031',gold,3);
   label('SERVICE '+(tier+1)+'   ×'+rate(),0,-13,13,gold);
   label(services[Math.min(3,tier)],0,9,22,cream);star(-111,1,13);star(111,1,13);c.restore()
  }
 }
 if(hand){
  c.save();c.translate(viewLeft+aim*viewScale,viewTop+spawn*viewScale+4);
  c.globalAlpha=.78;c.rotate(-.27);
  const flash=clock%3450>2500;
  if(flash)oval(0,0,19,19,null,'#fff',3);
  path('M-8 32L-22 16Q-24 8 -17 9L-8 15V-2Q-8 -14 2 -9Q5 -8 5 1V9Q13 4 17 12Q24 9 28 16Q35 16 35 25L31 42Q28 50 21 51H6Q0 51 -8 32Z','#ffe8d2',ink,2.4);
  rect(-1,43,33,12,5,'#ff977e',ink,2);
  for(const x of [3,20]){oval(x,27,2,3,ink);oval(x,32,4,2,'#ff9290')}
  path('M8 28Q12 33 16 28',null,ink,1.7);c.restore()
 }
 const u=(clock-bravo)/1750;
 if(u>=0&&u<1){
  c.save();c.globalAlpha=Math.min(1,(1-u)*4);const x=academy?180:268,y=academy?140:143;
  c.translate(x,y+5*Math.sin(13*u));path('M0 0L-17 20H-7V42H7V20H17Z',gold,ink,2.5);c.restore();
  label('SUPER !',180,294-39*u,34+6*Math.sin(pi*u),gold,6)
 }
}

function arrive(){
 customer++;
 const kind=academy?'lesson':customer%5===0?'vip':customer%5===3?'kind':'normal';
 const wave=Math.min(tier,3);
 const menu=waves[wave][1].filter(i=>i!==order?.type);
 const type=academy?lessons[chapter].targets[0][0]:kind==='vip'?4+Math.floor(wave/2)+Math.floor(rand()*3):kind==='kind'?1+Math.floor(rand()*2):order?menu[Math.floor(rand()*menu.length)]:2;
 const duration=academy?Infinity:(kind==='vip'?12000:Math.max(14,waves[wave][0]-Math.max(0,tier-3))*1000)+money.patienceBonus;
 const goal=academy?lessons[chapter].targets[0][1]:kind==='vip'?1:kind==='kind'||!order?2:type>=5?1:type===4?2:2+Math.floor(rand()*2);
 order={kind,animal:order?(order.animal+1)%4:0,type,goal,
 zenUntil:0,count:0,wave:tier+1,duration,deadline:clock+850+duration,arrival:clock,
 completed:null,failed:false,thrown:false,hit:-1000}
 if(!academy)audioEngine.voice('hello',order.animal);if(kind==='vip')audioEngine.hiss(2500,1,.62,.16,0,5200)
}

function bone(x,y,r,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r/26,r/26);
 oval(0,0,25,25,'#776284',ink,2.4);
 oval(0,0,21,21,'#53455f','#b9a2c2',1.5);
 c.rotate(-.43);
 path('M10 0L17 -7L17 7Z',cream,cream,2);
 line(-8,0,13,0,cream,3);
 for(let i of [-4,2,8])path('M'+i+' -7l-3 7l3 7',null,cream,2.6);
 oval(-12,0,7,8,cream,ink,1.3);
 line(-15,-2,-11,2,ink,1.8);line(-15,2,-11,-2,ink,1.8);
 c.restore()
}
function throwBone(){
 const b=create(BONE,order.target,spawn);
 velocity(b,order.target<180?-.75:.75,3.8);
 if(M)M.Body.setAngularVelocity(b,.11);
 order.thrown=true;shake=Math.max(shake,3)
}
function clearNearby(a,b,n){
 for(const junk of objects){
  if(junk.dead||(junk.i!==BONE&&junk.i!==ICE&&!junk.mold))continue;
  if([a,b,n].some(p=>Math.hypot(junk.position.x-p.position.x,junk.position.y-p.position.y)<=junk.r+p.r+12)){
   if(junk.i===ICE&&--junk.hp>0){
    burst(junk.position.x,junk.position.y,1,0);audioEngine.bubble();continue
   }
   remove(junk);burst(junk.position.x,junk.position.y,2,0)
  }
 }
}
function zenActive(){return order.completed===null&&clock<order.zenUntil}
function teaTime(){
 if(order.failed){
  order.failed=false;order.completed=null;order.thrown=false;
  order.deadline=clock+10000
 }
 order.zenUntil=Math.max(clock,order.arrival+850)+10000;
 order.hit=clock;chefAt=clock
}
function patience(){
 const leftMs=clamp(order.deadline-clock,0,order.duration),part=leftMs/order.duration;
 const tint=zenActive()?'#26a9c5':part>.5?'#5ca65b':part>.2?'#f39722':'#df3838';
 rect(-56,15,84,8,4,'#e6dccd',null);
 if(part>0)rect(-56,15,84*part,8,4,tint,null);
 label(Math.ceil(leftMs/1000)+'s',44,19,12,part<=.2?'#c22829':ink);
}
function drawThrow(){
 if(!order.failed||order.thrown)return;
 const f=clamp((clock-order.completed-1970)/530,0,1);
 if(f===0)return;
 const endX=viewLeft+viewScale*order.target,endY=viewTop+viewScale*spawn;
 bone(183+(endX-183)*f,139+(endY-139)*f-100*f*(1-f),8+(viewScale*radius(BONE)-8)*f,7*f)
}
function resetShop(){customer=0;showers=[];chain=[];feverEnd=0;served=0;chefAt=-1000;smoke=[];order=null;arrive()}
function tickShop(ms=0){
 if(order.completed===null&&ms>0){
  const from=Math.max(clock-ms,order.arrival+850);
  order.deadline+=Math.max(0,Math.min(order.zenUntil,clock)-from)
 }
 if(!academy&&order.completed===null&&clock>=order.deadline){
  order.failed=true;order.completed=clock;order.target=65+rand()*230;audioEngine.voice('angry',order.animal)
 }
 if(order.failed&&!order.thrown&&clock-order.completed>=2500)throwBone();
 if(order.completed!==null&&clock-order.completed>=(order.failed?3280:1490)){
  if(academy)passed();else arrive()
 }
 if(showers.length)showers=showers.filter(p=>clock-p.at<1600);
 if(smoke.length)smoke=smoke.filter(p=>clock-p.at<850)
}
function award(points,fusion=false){
 const mult=(fever()?3:1)*(academy?1:rate())*(fusion?(10+GameState.skills.merge)/10:1);points=Math.round(points*mult);score+=points;
 if(score>best){best=score;save('best',best)}return points
}
function onFusion(type){
 chefAt=clock;GameState.updateDailyQuest(1,1);if(!read('tutorial.super')){bravo=clock;save('tutorial.super',1)}
 if(academy){
  lastActivity=clock;settled=0;
  if(order.completed!==null)return;
  const targets=lessons[chapter].targets;
  targets.forEach(([i,n],j)=>{if(type===i)progress[j]=Math.min(n,progress[j]+1)});
  if(targets.every(([,n],j)=>progress[j]>=n)){
   order.completed=clock;audioEngine.voice('happy',order.animal);order.bonus=award(500);shake=5
  }
  return
 }
 if(order.completed!==null||type!==order.type)return;
 order.count++;order.hit=clock;
 if(order.count===order.goal){
  order.completed=clock;audioEngine.voice('happy',order.animal);served++;order.bonus=award(order.kind==='vip'?2000:500);promote();shake=Math.max(shake,5)
 }
}
// Fin du lot de collisions : inclure aussi les créations simultanées.
function serve(){
 const vip=order.kind==='vip',kind=order.kind==='kind';
 for(const b of objects){
  if(b.dead)continue;
  const {x,y}=b.position;
  if(b.i>=WASABI)continue;
  if(vip?y>=(limit+floor)/2:kind?b.i!==BONE&&!b.mold:b.mold||b.i!==order.type)continue;
  remove(b);
  if(!kind)smoke.push({x,y,r:b.r,at:clock});
  else for(let j=0;j<5;j++)showers.push({x:x+rand()*40-20,y,at:clock+j*60,heart:true})
 }
 if(vip||kind)for(let j=0;j<26;j++)showers.push({x:36+rand()*288,y:kind?490:150,at:clock+rand()*450,heart:kind})
}
function shower(){
 for(const p of showers){
  const u=(clock-p.at)/1450;if(u<0||u>=1)continue;
  c.save();c.globalAlpha=Math.min(1,(1-u)*4);c.translate(p.x+12*Math.sin(u*7+p.x),p.y+(p.heart?-300*u:385*u*u));
  if(p.heart)heart(0,0,.92);else{
   c.scale(.25+.75*Math.abs(Math.cos(u*11+p.x)),1);
   oval(0,0,10,10,gold,'#a55619',2);star(0,0,6,'#fff7b4')
  }
  c.restore()
 }
}
function glitter(){
 for(const p of smoke){
  const u=(clock-p.at)/850;
  c.save();c.translate(p.x,p.y-27*u);c.globalAlpha=(1-u)**1.4;
  for(let n=0;n<9;n++){
   const a=n*2*pi/9+u*.48,r=p.r*(.45+u*1.35);
   oval(Math.cos(a)*r,Math.sin(a)*r,p.r*(.56+.25*u),p.r*.55,n%2?'#ffda69':'#fff0ac','#f6b634',1.5)
  }
  oval(0,0,p.r*.86,p.r*.86,'#fff5b4');
  for(let n=0;n<6;n++){
   const a=n*pi/3+u,r=p.r*(.6+u*2.15);
   star(Math.sin(a)*r,Math.cos(a)*r,4+4*Math.sin(pi*u),n%2?gold:cream)
  }
  c.restore()
 }
}
function chef(){
 const u=clamp((clock-chefAt)/390,0,1),hop=Math.sin(pi*u);
 c.save();c.translate(82,125-9*hop+Math.sin(clock/370));
 c.rotate(.1*Math.sin(2*pi*u));
 const cloth=money.vip?gold:cream;rect(-17,9,34,22,7,cloth,ink,2);
 line(-8,10,5,27,green,3);line(9,11,-4,27,green,3);
 oval(0,-2,22,19,'#372a24',ink,2);
 oval(0,2,21,16,'#ffd7af',ink,2);
 path('M-17 -9L-32 -18L-29 -6L-34 0L-17 -3Z',cloth,ink,2);
 rect(-23,-14,46,9,4,cloth,ink,2);
 if(money.vip){
  line(-18,-12,18,-12,'#fff3ad',1.8);
  star(0,-10,6,'#fff3a0');star(27,-9,4+Math.sin(clock/160),gold);star(-26,6,4,gold)
 }else oval(0,-9.5,3.5,3.5,red);
 c.save();c.translate(0,3);c.scale(.45,.45);face();c.restore();
 for(const d of [-1,1])oval(d*(17-5*hop),17-4*hop,6,5,'#ffdbb3',ink,2);
 c.restore()
}
function vipLight(x,elapsed){
 const u=elapsed/2000;if(u>=1)return;
 c.save();c.beginPath();c.rect(4,79,352,83);c.clip();c.globalAlpha=Math.min(1,(1-u)*3);
 c.translate(x,80);path('M-8 0L-42 77H42L8 0Z','#fff388aa',null);
 oval(0,73,41,7,'#fff5bf');for(let i=0;i<9;i++)star(Math.sin(i*17)*32,76-(i*33+elapsed/14)%75,3+i%3,'#fffdf3');c.restore()
}
function feverRain(){
 c.save();const elapsed=fever()?10000-feverEnd+clock:clock;
 c.globalAlpha=.78;
 for(let j=0;j<54;j++){
  const y=(j*57+elapsed*(.19+j%5*.033))%387+112;
  const x=23+j*127%306+Math.sin(j+clock/170)*8;
  if(j%3)oval(x,y,2,4,j%2?'#ffbf14':'#fff',null,1,clock/130+j);
  else star(x,y,4+Math.sin(j+clock/100)*2,'#ffb314')
 }
 c.restore()
}

function restaurant(){
 if(academy){
  const l=lessons[chapter],leftMoves=remaining();
  rect(6,79,348,82,14,'#deedc6',ink,2);
  label((chapter+1)+' · '+l.title,115,98,16,ink,0,205);
  rect(232,85,113,26,10,leftMoves<=3?'#ff9577':'#ffe09a',ink,1.8);
  label(leftMoves+' coup'+(leftMoves===1?'':'s'),289,98,15);
  const w=332/l.targets.length;
  l.targets.forEach(([i,n],j)=>{
   const x=14+j*w;
   rect(x+2,116,w-4,38,10,progress[j]>=n?'#9bd584':cream,null);
   food(i,x+w/2-24,135,16);label(progress[j]+'/'+n,x+w/2+17,135,16)
  });
  return
 }
 const t=clock,dt=order.completed===null?-1:t-order.completed;
 const walkIn=clamp((t-order.arrival)/850,0,1),out=clamp((dt-(order.failed?2700:910))/580,0,1);
 const x=184+210*((1-walkIn)**2+out*out),happy=dt>=0&&!order.failed;
 const jump=happy?13*Math.abs(Math.sin(pi*clamp(dt/850,0,1)*2)):0;
 rect(4,79,352,84,12,GameState.currentCulture==='jp'?'#dbe9c0':theme.palette[2],ink,2);
 for(let i=0;i<5;i++)oval(223+i*28,146,18,8+i%2*3,'#b4d497');
 rect(6,151,348,11,4,'#e6bb82',null);
 stall(GameState.currentCulture,theme);

 chef();rect(9,145,143,17,4,GameState.currentCulture==='jp'?'#ce804c':theme.palette[0],ink,2);
 rect(7,143,147,7,3,'#ffd595',ink,2);

 food(2,46,138,7);food(4,113,138,8);
 if(order.kind==='vip')vipLight(x,t-order.arrival);
 drawGuest(order,order.animal,x+(order.failed?2*Math.sin(t/19):0),jump,walkIn<1||out>0?Math.sin(t/64):0,happy);
 if(happy){
  for(let j=0;j<5;j++){
   let f=(dt-j*100)/770;
   if(f<0||f>1)continue;
   c.save();c.globalAlpha=1-f*f;heart(x+(j%2?1:-1)*(9+15*f),122-f*34,.5+.36*Math.sin(pi*f));c.restore()
  }
 }
 c.save();c.translate(281,112);
 const pop=1+.07*Math.sin(pi*clamp((t-order.hit)/300,0,1));
 c.scale(pop,pop);
 rect(-68,-29,136,58,14,order.failed?'#ffd3c5':happy?'#fff1a8':'#fffef4',ink,2.4);
 path('M-67 -2L-79 9L-65 11',order.failed?'#ffd3c5':happy?'#fff1a8':'#fffef4',ink,2.2);
 food(order.type,-45,-3,17);
 label(names[order.type],17,-15,13,ink,0,82);
 label(order.count+'/'+order.goal,17,4,17,happy?'#bd4626':green);
 if(happy)label('+'+order.bonus,0,19,14,'#b34520');
 else if(order.failed)label(order.thrown?'Arête lancée !':'Vite, du thé !',0,19,13,'#b32c20');
 else{
  patience();
  if(zenActive()){rect(-62,-27,34,13,6,'#aee9eb',ink,1);label('GEL',-45,-20,9)}
 }
 c.restore()
}
function create(i,x,y){
 let r=radius(i),b=M?M.Bodies.circle(x,y,r,{restitution:.16,friction:.29,frictionAir:.009,density:.0015},40):
 {position:{x,y},velocity:{x:0,y:0},angle:0,angularVelocity:0};
 Object.assign(b,{i,r,danger:0,born:clock,dead:false});if(i===WASABI)b.fuse=clock+3000;
 if(i===ICE)b.hp=2;
 objects.push(b);
 if(M)M.Composite.add(engine.world,b);return b
}
function remove(b){b.dead=true;if(M){
 M.Composite.remove(engine.world,b);
 for(const other of objects)if(other.isSleeping&&!other.dead&&Math.hypot(other.position.x-b.position.x,other.position.y-b.position.y)<other.r+b.r+5)M.Sleeping.set(other,false)
 }}
function velocity(b,x,y){if(M){if(b.isSleeping)M.Sleeping.set(b,false);M.Body.setVelocity(b,{x,y})}else b.velocity={x,y}}
function roll(){
 if(!academy)return rand()<1/7?(rand()<.5?WASABI:ICE):Math.floor(rand()*5);
 if(deck.length)return deck.shift();
 const targets=lessons[chapter].targets.filter(([,n],j)=>progress[j]<n);
 if(!targets.length)return 0;
 return Math.min(4,targets[Math.floor(rand()*targets.length)][0]-1)
}
function start(){
$('shake').onclick=()=>power(0);$('sticks').onclick=()=>power(1);$('tea').onclick=()=>power(2);
document.addEventListener('pointerdown',interruptDemo,true);
document.addEventListener('keydown',interruptDemo,true);

 M=window.Matter;objects=[];particles=[];pairs=[];

 if(M){
 engine=M.Engine.create({enableSleeping:true,positionIterations:10,velocityIterations:7});engine.gravity.y=1.36;
 let wall=(x,y,w,h)=>M.Bodies.rectangle(x,y,w,h,{isStatic:true,friction:.5});
 wallL=wall(left-30,230,60,650);wallR=wall(right+30,230,60,650);M.Composite.add(engine.world,[wallL,wallR,wall(180,floor+30,420,60)]);
 M.Events.on(engine,'collisionStart',e=>{for(let p of e.pairs)contact(p.bodyA,p.bodyB)})
 M.Events.on(engine,'collisionActive',e=>{for(const p of e.pairs)contact(p.bodyA,p.bodyB)});
 }
 ready=shake=0;resetShop();free=[true,true,true];cool=[0,0,0];aim=180;used=extra=settled=lastActivity=0;progress=academy?lessons[chapter].targets.map(()=>0):[];if(academy)makeDeck();current=roll();next=roll();beginDemo();updateButtons()
}

// Garder le smash actif pour tous les contacts simultanés du premier pas.
function contact(a,b){
 if(a.smash)a.touched=true;
 if(b.smash)b.touched=true;
 if(!a.mold&&!b.mold&&a.i!==undefined&&a.i===b.i&&a.i<10)pairs.push([a,b])
}
function drop(smash=false){
 if(state!=='play'||busy||dialogResolve||clock+1e-6<ready||(academy&&(remaining()<=0||order.completed!==null)))return;
 if(academy){used++;settled=0;lastActivity=clock}
 chefAt=clock;
 const b=create(current,aim,spawn);
 b.smash=smash;
 velocity(b,0,smash?23:1.3*speed());
 audioEngine.drop();
 if(smash)audioEngine.hiss(2100,.8,.14,.12,0,420);
 current=next;next=roll();ready=clock+350/speed();move(aim)
}
function move(x){const r=radius(current);aim=clamp(x,left+r+1,right-r-1)}
function track(e){
 const box=canvas.getBoundingClientRect(),scale=360/box.width;
 move(((e.clientX-box.left)*scale-viewLeft)/viewScale);
 if(!gesture||pointer!==e.pointerId)return false;
 const g=gesture,dy=(e.clientY-g.y)*scale,dx=Math.abs(e.clientX-g.x)*scale;
 const dt=e.timeStamp-g.t;
 if(dy>=40&&dy>dx*1.25&&dt<=300)return true;
 if(dy<0||dt>300||dx>30&&dx>dy)gesture={x:e.clientX,y:e.clientY,t:e.timeStamp};
 return false
}
function down(e){
 if(state!=='play'||busy||dialogResolve||pointer!==null||e.button!==0)return;
 pointer=e.pointerId;canvas.setPointerCapture(pointer);
 gesture={x:e.clientX,y:e.clientY,t:e.timeStamp};track(e)
}
function drag(e){
 if(hand)return;
 if(e.pointerId===pointer){
  if(track(e)){pointer=null;gesture=null;drop(true)}
 }else if(e.pointerType==='mouse'&&pointer===null&&!e.buttons)track(e)
}
function up(e){
 if(e.pointerId!==pointer)return;
 const smash=track(e);pointer=null;gesture=null;drop(smash)
}
function key(e){
 if(state!=='play'||dialogResolve||busy)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')move(aim+(e.key==='ArrowLeft'?-9:9));
 if(e.code==='Space'||e.key==='ArrowDown'){e.preventDefault();if(!e.repeat)drop(e.key==='ArrowDown')}
}
function shock(x,y,source,wasabi=false){
 const range=wasabi?122:146;
 rings.push({x,y,at:clock,range,wasabi});
 shake=Math.max(shake,6);audioEngine.impact();
 for(const b of objects){
  if(b.dead||b===source)continue;
  const dx=b.position.x-x,dy=b.position.y-y,d=Math.hypot(dx,dy)||1;
  if(d>range+b.r)continue;
  if(wasabi&&b.i<3){remove(b);burst(b.position.x,b.position.y,1,0);continue}
  const kick=(1-d/(range+b.r))*7;
  velocity(b,clamp(b.velocity.x+dx/d*kick,-10,10),clamp(b.velocity.y+dy/d*kick-2,-10,12))
 }
}
function tickBombs(){
 for(const b of objects)if(!b.dead&&b.i===WASABI&&clock+1e-6>=b.fuse){
  const {x,y}=b.position;remove(b);shock(x,y,b,true);burst(x,y,4,0)
 }
 if(rings.length)rings=rings.filter(r=>clock-r.at<380);
 if(objects.some(b=>b.dead))objects=objects.filter(b=>!b.dead)
}
function burst(x,y,i,pts){
 for(let j=0;j<15+i;j++){let a=rand()*pi*2,v=1+rand()*3;particles.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a)-1,f:[gold,red,'#8bd39c',cream][j%4],life:1,size:3+rand()*5})}
 if(pts)particles.push({x,y,pts,vx:0,vy:-1.35,life:1})
}
function merge(){
 const waiting=order.completed===null;
 for(let [a,b] of pairs){
 if(a.dead||b.dead||a.mold||b.mold)continue;
 let i=a.i+1,r=R[i],x=clamp((a.position.x+b.position.x)/2,left+r,right-r),y=Math.min(floor-r,(a.position.y+b.position.y)/2);
 remove(a);remove(b);let n=create(i,x,y);velocity(n,0,-1.7);clearNearby(a,b,n);
 const smash=a.smash||b.smash;
 if(smash)shock(x,y,n);
 combo();
 const pts=award(5*i*(i+1)*(smash?2:1),true);
 if(crisis?.kind===GOLD){
  rain+=20;GameState.coins+=20;GameState.saveAndRefreshUI('wallet');
  for(let j=0;j<4;j++)showers.push({x:x+rand()*60-30,y:y-90,at:clock+j*60})
 }
 onFusion(i);
 burst(x,y,i,smash?pts+" ×2":pts);audioEngine.ding();if(i>=5)shake=5;if(i===10&&!academy)toast('★ '+names[10]+' !')
 }
 if(waiting&&!order.failed&&order.completed!==null){if(academy){for(const b of objects)if(lessons[chapter].targets.some(([i])=>b.i===i))smoke.push({x:b.position.x,y:b.position.y,r:b.r,at:clock})}else serve()}
 for(const b of objects)if(b.touched)b.smash=false;
 pairs=[];objects=objects.filter(b=>!b.dead)
}
// Résolution de disques si le CDN est inaccessible au lancement de la partie.
function offline(dt){
 for(let b of objects){let p=b.position,v=b.velocity;v.y+=.36*speed()*dt;p.x+=v.x*dt;p.y+=v.y*dt;v.x*=.994;b.angle+=v.x*dt/b.r}
 for(let k=0;k<10;k++)for(let j=0;j<objects.length;j++){
 let a=objects[j],p=a.position,v=a.velocity,r=a.r;
 if(p.y>=floor-r){a.touched=true;p.y=floor-r;v.y=Math.min(0,-v.y*.1);v.x*=.86}
 if(p.x<left+r||p.x>right-r){a.touched=true;p.x=clamp(p.x,left+r,right-r);v.x*=-.2}
 for(let h=0;h<j;h++){
 let b=objects[h],q=b.position,u=b.velocity,x=q.x-p.x,y=q.y-p.y,s=r+b.r,d2=x*x+y*y;
 if(d2>s*s)continue;
 if(a.smash)a.touched=true;if(b.smash)b.touched=true;
 if(!a.mold&&!b.mold&&a.i===b.i&&a.i<10){contact(a,b);continue}
 let d=Math.sqrt(d2)||.001;if(!d2)x=d;x/=d;y/=d;
 let m=b.r*b.r/(b.r*b.r+r*r),gap=s-d;
 p.x-=gap*x*m;p.y-=gap*y*m;q.x+=gap*x*(1-m);q.y+=gap*y*(1-m);
 let imp=Math.max(0,(v.x-u.x)*x+(v.y-u.y)*y)*1.08;
 v.x-=imp*x*m;v.y-=imp*y*m;u.x+=imp*x*(1-m);u.y+=imp*y*(1-m)
 }}
}

function resume(){
 // Conserver les objectifs et la file de l’Académie quand il manque des coups.
 if(academy&&remaining()<=0)extra+=5;
 if(objects.some(b=>b.danger>2000)||!academy){
  for(const b of objects)remove(b);
  objects=[];pairs=[];rings=[];particles=[];shake=4;
  if(crisis)crisis.target=null
 }
 settled=0;lastActivity=clock;acc=0;ready=clock;move(aim);audioEngine.bubble()
}
function step(ms){
 clock+=ms;tickCrisis();tickShop(ms);if(state!=='play')return;tickDemo();if(M)M.Engine.update(engine,ms);else offline(ms/16.667);merge();tickBombs();
 for(let b of objects){
 if(academy&&order.completed!==null)break;
 let high=b.position.y-b.r<limit,still=Math.hypot(b.velocity.x,b.velocity.y)<.31&&Math.abs(b.angularVelocity)<.06;
 b.danger=high&&still?b.danger+ms:0;if(b.danger>2000){end();return}
 }
 if(academy&&remaining()===0&&order.completed===null){
  const quiet=objects.every(b=>b.isSleeping||Math.hypot(b.velocity.x,b.velocity.y)<.38);
  settled=quiet?settled+ms:0;
  if((settled>350&&clock-lastActivity>650)||clock-lastActivity>6000){end();return}
 }
 for(let p of particles){p.x+=p.vx*ms/16;p.y+=p.vy*ms/16;if(!p.pts)p.vy+=.005*ms;p.life-=ms/(p.pts?850:540)}
 particles=particles.filter(p=>p.life>0);shake=Math.max(0,shake-ms*.021)
}
function updateButtons(){
 ['shake','sticks','tea'].forEach((id,j)=>{let b=$(id),sec=Math.ceil((cool[j]-clock)/1000);
 if(j===2){b.hidden=academy;if(academy)return}const frozen=j===2&&zenActive();
 b.disabled=busy||academy&&(remaining()===0||order.completed!==null)||sec>0||frozen||(j===2&&order.completed!==null&&!order.failed);
 if(j===2){b.classList.toggle('urgent',order.failed&&!b.disabled);const caption=order.failed?'Thé Zen\nApaiser':frozen?'Thé Zen\nGel actif':'Thé Zen\nGel 10 s';if(b.firstChild&&b.firstChild.nodeValue!==caption)b.firstChild.nodeValue=caption}
 const t=frozen?'Reste '+Math.ceil((order.zenUntil-Math.max(clock,order.arrival+850))/1000)+' s':sec>0?sec+' s':money.vip?'VIP · Prêt':free[j]?'1 offert':'Voir une pub';
 if(b.firstElementChild.textContent!==t)b.firstElementChild.textContent=t})
}
function removable(b){return b.mold||b.i<2||b.i===BONE}
function power(j){if(state!=='play'||clock<cool[j]||academy&&(remaining()===0||order.completed!==null))return;guard(async()=>{
 if(j===2){if(academy||zenActive()||order.completed!==null&&!order.failed)return}
 else if(!objects.some(b=>!j||removable(b)))return toast(j?'Aucun petit plat, arête ou aliment moisi':'Le bento est vide');
 if(!await money.unlockPower(j))return;
 free[j]=false;cool[j]=clock+money.cooldown;
 if(j===2){teaTime();toast('Patience gelée pendant 10 s')}
 else if(j===1){for(let b of objects)if(removable(b)){remove(b);burst(b.position.x,b.position.y,b.i,0)}objects=objects.filter(b=>!b.dead)}
 else{shake=8;for(let b of objects){b.danger=0;velocity(b,rand()*12-6,-3-rand()*6)}}
 if(j===0)audioEngine.impact();else if(j===1)audioEngine.drop();else audioEngine.bubble()
 })}

function tile(i,x,y,r,b){
 if(i<WASABI)return food(i,x,y,r);
 c.save();c.translate(x,y);c.scale(r/24,r/24);
 if(i===ICE){
  oval(0,0,24,24,'#7bd8ff',ink,2.4);
  rect(-17,-17,34,34,8,'#b4f1ff','#efffff',2);
  path('M-14 -7L-7 -14H2L-14 3Z','#fff',null);
  if(b?.hp===1)path('M0 -23L-6 -12L4 -9L-2 0L13 5L4 12L9 21',null,'#267299',3);
  label(b?.hp??2,0,3,20,ink,3)
 }else{
  const time=b?Math.ceil((b.fuse-clock)/1000):3;
  oval(0,1,22,22,time===1&&Math.sin(clock/55)>0?'#ff8b60':'#93ce46',ink,2.5);
  path('M-6 -18Q-19 -31 -2 -25Q8 -36 8 -22Q24 -22 5 -14Z','#49963c',ink,2);
  line(6,-16,16,-24,ink,3);star(16,-24,6+Math.sin(clock/65),gold);
  for(const d of [-1,1])oval(d*13,1,2,4,ink);
  label(time,0,3,19,cream,3)
 }
 c.restore()
}
function drawEffects(){
 for(const b of objects)if(b.smash){
  const {x,y}=b.position,h=Math.min(115,y-spawn);
  if(h<2)continue;
  for(let j=0;j<3;j++){
   const w=b.r*(1-j*.3);
   path('M'+(x-w)+' '+y+'L'+x+' '+(y-h)+'L'+(x+w)+' '+y+'Z',['#ff6e3677','#ffcf45cc','#fffbdc'][j],null)
  }
 }
 for(const ring of rings){
  const f=(clock-ring.at)/380;
  if(f<0||f>=1)continue;
  const r=ring.range*(1-(1-f)**2);
  c.save();c.globalAlpha=1-f;
  oval(ring.x,ring.y,r,r,null,ring.wasabi?'#9ae348':'#ff9226',7);
  oval(ring.x,ring.y,r*.87,r*.87,null,cream,3);c.restore()
 }
}
function fireGauge(){
 const hot=fever(),ratio=hot?(feverEnd-clock)/10000:chain.filter(t=>clock-t<3000-1e-6).length/3;
 const x=left+5,w=right-left-10;
 rect(x,494,w,20,9,'#42211f',ink,1.5);
 if(ratio>0)rect(x+2,496,(w-4)*ratio,16,7,hot?'#ff9b16':'#de5436',null);
 label(hot?'COUP DE FEU ×3   '+((feverEnd-clock)/1000).toFixed(1)+' s':'COUP DE FEU   '+Math.round(ratio*3)+'/3',180,504,13,cream,3)
}
function game(){
 const spent=academy&&remaining()===0;
 rect(8,12,78,56,14,cream);rect(92,12,78,56,14,'#ffe191');
 label('SCORE',47,27,11);label(score,47,48,21,ink,0,69);
 label(academy?'RECORD':'SERVICE '+(tier+1),131,27,11);label(academy?Math.max(score,payout.previous):'×'+rate(),131,academy?48:41,academy?21:15,ink,0,69);if(!academy)label(services[Math.min(3,tier)],131,56,10,ink,0,70);
 rect(176,8,68,66,14,cream,ink,2);label('SUIVANT',210,20,10);if(!spent)tile(next,210,47,18);else label('—',210,47,18);
 restaurant();
 counter(513);
 c.save();c.beginPath();c.rect(0,163,360,360);c.clip();c.translate(viewLeft,viewTop);c.scale(viewScale,viewScale);
 c.save();c.translate((rand()-.5)*shake,(rand()-.5)*shake);
 const hot=fever();
 if(hot){c.shadowColor='#ffad00';c.shadowBlur=26+16*Math.sin(clock/102)}
 rect(left-10,149,right-left+20,355,10,'#f0d7a5',null);
 for(let i=0;i<6;i++)rect(left+i*(right-left)/6,151,(right-left)/6+.3,344,0,i%2?'#f7e4ba':'#fae9c5',null);
 c.globalAlpha=.22;food(10,180,330,49);label(names[10].toUpperCase(),180,394,13,ink,0,196);c.globalAlpha=1;
 for(let x of [left-14,right]){
 rect(x,145,14,357,6,hot?(Math.sin(clock/102)>0?'#ffe451':'#ffb900'):'#ce844d');line(x+5,153,x+5,487,'#f7c37b',3);
 for(let y=170;y<480;y+=71)line(x+10,y,x+10,y+20,'#a85e3b',1.4)
 }
 rect(left-15,495,right-left+30,18,8,hot?'#ffd21c':'#da9050');line(left-6,500,right+6,500,'#ffd489',3);
 if(hot){
  c.shadowBlur=0;rect(left-12,148,right-left+24,355,9,null,'rgba(255,244,138,'+(.6+.38*Math.sin(clock/102))+')',7);feverRain();
  for(let x of [left-7,right+7])for(let n=0;n<6;n++)star(x,173+n*57,5+Math.sin(clock/90+n)*2,'#fff9ac');

 }
 for(let x of [left-2,right+2])oval(x,504,3,3,ink);

 if(crisis?.kind===GOLD&&!hot)feverRain();
 let r=radius(current),stop=floor-r;
 for(let b of objects){let dx=b.position.x-aim,s=r+b.r;if(Math.abs(dx)<s)stop=Math.min(stop,b.position.y-Math.sqrt(s*s-dx*dx))}
 if(!spent){c.setLineDash([2,7]);line(aim,spawn,aim,Math.max(spawn,stop),green,2.5);c.setLineDash([]);
 if(stop>spawn+r)oval(aim,stop,r,r,'#ffffff55','#59905e88',1.6)}
 drawEffects();
 for(let b of objects){if(b.i>=WASABI){tile(b.i,b.position.x,b.position.y,b.r,b);continue}if(b.i===BONE){bone(b.position.x,b.position.y,b.r,b.angle);continue}let age=(clock-b.born)/1000;food(b.i,b.position.x,b.position.y,b.r,b.angle,.23*Math.sin(age*24)*Math.exp(-age*7));if(b.mold)moldOverlay(b)}
 glitter();shower();
 let d=objects.reduce((m,b)=>Math.max(m,b.danger),0);
 c.setLineDash([6,6]);line(left+2,limit,right-2,limit,'#de4944',2.4);c.setLineDash([]);
 if(d>100){rect(116,173,128,24,12,red,ink,2);label('Danger  '+((2000-d)/1000).toFixed(1)+' s',180,185,13,cream)}
 c.globalAlpha=clock+1e-6>=ready?1:.35;if(!spent)tile(current,aim,spawn,r);c.globalAlpha=1;
 for(let p of particles){c.globalAlpha=Math.min(1,p.life*3);if(p.pts)label('+'+p.pts,clamp(p.x,36,324),p.y,22,cream,4);else star(p.x,p.y,p.size*p.life,p.f)}
 fireGauge();c.restore();c.restore();drawThrow();
 for(let i=0;i<11;i++){let x=22+i*31.6;if(i<10)label('›',x+15.8,539,12,green);food(i,x,539,9+i*.33)}
 overlay();updateButtons()
}

function update(dt){
 acc+=dt;while(acc>=1000/120&&state==='play'){step(1000/120);acc-=1000/120}
}
function dispose(){
 if(engine){M.Events.off(engine);M.Composite.clear(engine.world,false);M.Engine.clear(engine)}
 document.removeEventListener('pointerdown',interruptDemo,true);
 document.removeEventListener('keydown',interruptDemo,true);
 for(const id of ['shake','sticks','tea']) $(id).onclick=null;
}
function audio(){
 const urgent=!academy&&order?.completed===null&&!zenActive()&&order.deadline-clock<4000;
 return {tension:fever()||!!crisis||urgent,crisis}
}
function help(){
 const info=academy?'Chaque lâcher coûte un coup. Seules les fusions comptent pour la recette.':'5 clients servis = service plus rapide et score accru. Toutes les 30 s, presse, séisme ou pluie d’or (+20 pièces par fusion). 1 chance sur 7 de tirer une bombe (3 s, nettoie les niveaux 1 à 3 proches) ou de la glace (2 fusions voisines).';
 return 'Vise et relâche. Balaye vite vers le bas pour un Smash. Fusion au premier contact = onde de choc et ×2. Trois fusions en 3 s activent le Coup de Feu ×3 pour 10 s. '+info
}
function debugCrisis(kind){
 if(!DEBUG_MODE||academy||!events[kind])return;
 interruptDemo();
 for(const [i,x] of [[2,100],[4,180],[3,265]])create(i,x,floor-R[i]-1);
 startCrisis(kind);tickCrisis()
}
return {resume,bestCombo:()=>maxCombo,rainCoins:()=>rain,
 rescueText:()=>academy&&remaining()<=0?(objects.some(b=>b.danger>2000)?'Bento vidé et +5 coups':'+5 coups'):'Vider le bento',
 debugCrisis:DEBUG_MODE?debugCrisis:null,start,update,draw:game,dispose,audio,down,drag,up,key,help,result:()=>served+' commandes'}
};

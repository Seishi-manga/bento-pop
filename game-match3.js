'use strict';
// La fiche et le HUD utilisent la même correspondance entre jetons et ingrédients.
games.match3=function createMatch(spec){
 const board=[],particles=[],fall=Array(49).fill(0);
 const goals=spec.ingredients.map(g=>({...g,got:0}));
 let selected=-1,press=null,chain=0,lastMatch=-5000,anim=-1000;
 let served=0,progress=0,kind='normal',happyUntil=-1,notice='',noticeEnd=0;
 const orderTypes=['normal','kind','bad','normal','vip'];
 // Un bonus voyage avec son plat. Les obstacles restent attachés à la case.
 const powers=Array(49).fill(null),covers=Array(49).fill(null),effects=[];
 const level=()=>Math.floor(served/3);
 const quota=()=>({normal:9,kind:6,bad:12,vip:15})[kind]+3*level();
 let nextEvent=30000,duoEnd=0,rainEnd=0;
 const duo=()=>!academy&&clock<duoEnd;
 let heat=0,hotUntil=0;
 const hot=()=>clock<hotUntil;
 // Charge en centièmes pour éviter les arrondis aux seuils.
 function charge(n){
  if(hot())return;
  heat+=n*(100+15*GameState.skills.match3);
  if(heat>=3000){
   heat=0;hotUntil=clock+10000;audioEngine.ding()
  }
 }
 const knife=()=>rand()<.5?'row':'column';
 function sample(list){return list.splice(Math.floor(rand()*list.length),1)[0]}
 function announce(text){notice=text;noticeEnd=clock+1200}
 function begin(type){
  selected=-1;press=null;
  if(type==='duo'){
   duoEnd=clock+10000;rainEnd=0
  }else{
   duoEnd=0;rainEnd=clock+2500;
   const pool=board.map((_,i)=>i).filter(i=>!covers[i]&&!powers[i]);
   const backup=board.map((_,i)=>i).filter(i=>!covers[i]&&powers[i]);
   for(let j=0;j<3;j++){
    const i=sample(pool.length?pool:backup);
    powers[i]=knife();explode(i,1)
   }
  }
  audioEngine.ding()
 }
 function update(){
  if(academy)return;
  if(clock>=nextEvent){
   nextEvent+=30000;begin(rand()<.5?'duo':'rain')
  }
 }
 function obstacles(){
  const pool=board.map((_,i)=>i).filter(i=>!covers[i]&&!powers[i]);
  let added=0;
  const limit=Math.min(2+level(),12-covers.filter(Boolean).length);
  while(pool.length&&added<limit){
   const i=sample(pool);
   covers[i]=(added+level())%2?'ice':'sauce';
   if(playable())added++;else covers[i]=null
  }
  if(added)announce('Palier '+(level()+1)+'  ·  +'+added+' obstacles')
 }
 const roll=()=>Math.floor(rand()*6);
 const xAt=i=>39+i%7*47,yAt=i=>214+Math.floor(i/7)*47;
 function scan(origins=null){
  const cells=new Set(),runs=[],lines=[];
  const pairs=duo()&&origins;
  for(const delta of [1,7])for(let row=0;row<7;row++){
   const base=delta===1?row*7:row;
   for(let start=0,end;start<7;start=end){
    end=start+1;
    while(end<7&&board[base+start*delta]===board[base+end*delta])end++;
    if(end-start<3){
     if(!pairs||end-start!==2)continue;
     // Deux voisins tombés ensemble ne forment pas une nouvelle paire.
     const i=base+start*delta;
     if(origins[i]>=0&&origins[i+delta]===origins[i]+delta)continue
    }
    runs.push(end-start);lines.push({start:base+start*delta,delta,size:end-start});
    for(let k=start;k<end;k++)cells.add(base+k*delta)
   }
  }
  return {cells,runs,lines}
 }
 function swap(a,b){
  [board[a],board[b]]=[board[b],board[a]];
  [powers[a],powers[b]]=[powers[b],powers[a]]
 }
 function playable(){
  for(let i=0;i<49;i++)for(const d of [1,7]){
   if(d===1?i%7===6:i>=42)continue;
   if(covers[i]||covers[i+d])continue;
   if(powers[i]||powers[i+d])return true;
   swap(i,i+d);const valid=scan().cells.size;swap(i,i+d);
   if(valid)return true
  }
  return false
 }
 function refillValue(i){
  // Quatre voisins au maximum et six plats, donc toujours un choix.
  const excluded=[board[i-7],board[i+7]];
  if(i%7)excluded.push(board[i-1]);
  if(i%7<6)excluded.push(board[i+1]);
  let v=roll();while(excluded.includes(v))v=(v+1)%6;
  return v
 }
 function reset(){
  for(let trial=0;trial<24;trial++){
   for(let i=0;i<49;i++){
    let v=roll();
    while(i%7>=2&&v===board[i-1]&&v===board[i-2]||i>=14&&v===board[i-7]&&v===board[i-14])v=(v+1)%6;
    board[i]=v
   }
   if(playable())return
  }
  // Motif de secours sans alignement, avec un échange garanti.
  for(let i=0;i<49;i++)board[i]=(i%7+Math.floor(i/7))%6;
  for(let row=0;row<6;row++)for(let col=1;col<6;col++){
   const i=row*7+col;
   if(covers[i]||covers[i+7])continue;
   board[i-1]=board[i+1]=board[i+7]=(board[i]+4)%6;return
  }
 }
 reset();
 function serve(){
  if(++progress<quota())return [0,0];
  const points=kind==='vip'?2000:kind==='bad'?750:500;
  const bonus=kind==='kind'?3000:kind==='vip'?2000:500;
  happyUntil=clock+500;audioEngine.voice('happy',served%4);
  progress=0;kind=orderTypes[++served%orderTypes.length];
  if(kind==='bad')audioEngine.voice('angry');
  return [points,bonus]
 }
 function explode(i,depth){
  if(particles.length>=180)return;
  for(let j=0;j<7;j++){
   const a=rand()*2*pi,r=16+rand()*39;
   particles.push({x:xAt(i),y:yAt(i),dx:r*Math.cos(a),dy:r*Math.sin(a),
    color:[gold,'#f8877c','#6dd9a5',cream][j%4],start:clock+Math.min(3,depth-1)*65})
  }
 }
 function refill(cells,safe){
  const origins=Array(49).fill(-1);
  for(let col=0;col<7;col++){
   let dst=col+42;
   for(let k=dst;k>=0;k-=7)if(!cells.has(k)){
    board[dst]=board[k];powers[dst]=powers[k];origins[dst]=k;
    fall[dst]=Math.max(fall[dst],(dst-k)/7);dst-=7
   }
   for(let n=(dst-col)/7+1;dst>=0;dst-=7){
    board[dst]=safe?refillValue(dst):roll();powers[dst]=null;fall[dst]=n
   }
  }
  return origins
 }
 function expand(hit,trigger,preferred,depth){
  const removed=new Set([...hit.cells,...trigger]);
  const pending=new Map();
  // Les grandes lignes choisissent leur point de création en premier.
  for(const {start,delta,size} of hit.lines.sort((a,b)=>b.size-a.size)){
   if(size<4)continue;
   const line=Array.from({length:size},(_,k)=>start+k*delta);
   const i=[...preferred,line[Math.floor(size/2)],...line].find(j=>line.includes(j)&&!powers[j]&&!pending.has(j));
   if(i!==undefined)pending.set(i,size>=5?'bomb':delta===1?'row':'column')
  }
  // Set visite aussi les nouvelles cases, chaque bonus ne part qu'une fois.
  for(const i of removed){
   const power=powers[i];if(!power)continue;
   if(effects.length<40)effects.push({i,power,start:clock+Math.min(3,depth-1)*65});
   const x=i%7,y=Math.floor(i/7);
   if(power==='bomb'){
    for(let r=Math.max(0,y-1);r<=Math.min(6,y+1);r++)
     for(let k=Math.max(0,x-1);k<=Math.min(6,x+1);k++)removed.add(r*7+k)
   }else for(let k=0;k<7;k++)removed.add(power==='row'?y*7+k:x+7*k)
  }
  for(const [i,power] of pending){removed.delete(i);powers[i]=power}
  if(pending.size)GameState.updateDailyQuest(3,pending.size);
  return removed
 }
 function resolve(a,b){
  selected=-1;
  if(covers[a]||covers[b]){announce('Aligne sur la case pour la libérer');return}
  const origins=board.map((_,i)=>i);
  if(board[a]!==board[b]){origins[a]=b;origins[b]=a}
  swap(a,b);
  let hit=scan(origins),depth=0,points=0,time=0,count=0;
  const trigger=[a,b].filter(i=>powers[i]);
  if(!hit.cells.size&&!trigger.length){
   swap(a,b);announce('Aucun alignement');
   if(!academy&&kind==='bad'){audioEngine.voice('angry');return {penalty:2000}}
   return
  }
  const oldLevel=level();
  chain=clock-lastMatch<3000?chain+1:1;lastMatch=clock;anim=clock;fall.fill(0);
  while(hit.cells.size||!depth&&trigger.length){
   depth++;
   const initialPoints=points;
   for(const i of hit.cells)if(covers[i]){covers[i]=null;points+=75;explode(i,depth)}
   const removed=expand(hit,depth===1?trigger:[],depth===1?[b,a]:[],depth);
   for(const i of removed){
    explode(i,depth);
    if(academy){
     const goal=goals.find(g=>g.tile===board[i]);
     if(goal&&goal.got<goal.need){goal.got++;count++}
    }else{
     const [bonus,ms]=serve();points+=bonus;time+=ms;count++
    }
   }
   for(const length of hit.runs){
    points+=(length===2?50:(length-2)*100)*(chain+depth-1);
    if(!academy)time+=length===2?100:450+(length-3)*300
   }
   const extra=[...removed].filter(i=>!hit.cells.has(i)).length;
   points+=extra*60*(chain+depth-1);
   if(!academy&&!hit.runs.length)time+=450;
   charge(removed.size);
   if(hot())points+=points-initialPoints;
   // Les retombées déclenchent encore des duos, mais le réassort ne
   // fabrique pas une suite infinie de nouvelles paires.
   const moved=refill(removed,duo()||depth>=6);
   hit=scan(moved);
   if(depth>=32&&hit.cells.size){reset();break}
  }
  if(!playable()){reset();announce('Nouveau plateau')}
  if(!academy&&level()>oldLevel)obstacles();
  const combo=chain+depth-1;
  return {combo,count,points,time,chime:true,message:(combo>1?'Combo ×'+combo+'  ':'')+'+'+points+(time?'  +'+(time/1000).toFixed(1)+' s':'')}
 }
 function cell(x,y){
  const col=Math.round((x-39)/47),row=Math.round((y-214)/47);
  return col>=0&&col<7&&row>=0&&row<7?row*7+col:-1
 }
 function tap(x,y){
  const i=cell(x,y),j=selected;
  if(i<0){selected=-1;return}
  if(covers[i]){selected=-1;announce('Aligne sur la case pour la libérer');return}
  if(j>=0&&Math.abs(j%7-i%7)+Math.abs(Math.floor(j/7)-Math.floor(i/7))===1)return resolve(j,i);
  selected=i===j?-1:i
 }
 function down(x,y){press={x,y,i:cell(x,y)}}
 function up(x,y){
  if(!press)return;
  const {x:x0,y:y0,i}=press;press=null;
  if(i<0)return;
  const dx=x-x0,dy=y-y0;
  if(Math.max(Math.abs(dx),Math.abs(dy))<12)return tap(x0,y0);
  const horizontal=Math.abs(dx)>Math.abs(dy);
  if(horizontal&&(i%7===0&&dx<0||i%7===6&&dx>0))return;
  const dest=i+(horizontal?Math.sign(dx):Math.sign(dy)*7);
  if(dest>=0&&dest<49)return resolve(i,dest)
 }
 function hud(done,time){
  if(academy){
   label(lessons[chapter].title,180,94,17,ink,0,320);
   const w=336/goals.length;
   goals.forEach(({name,tile,got,need},i)=>{
    const x=12+w*(i+.5);
    rect(x-w/2+2,111,w-4,66,10,got===need?'#b8e4a6':cream,ink,1.5);
    food(tile,x,127,13);label(name,x,149,11,ink,0,w-9);label(got+'/'+need,x,166,13,green)
   })
  }else{
   const happy=clock<happyUntil;
   drawGuest({kind,failed:kind==='bad'},served%4,45,happy?4:0,Math.sin(clock/300),happy);
   rect(83,86,262,76,15,kind==='vip'?'#ffde82':kind==='bad'?'#ffc1b7':cream,ink,2);
   const name={normal:'Client',vip:'VIP',bad:'Mauvais client',kind:'Gentil'}[kind];
   label(name+'  ·  '+progress+'/'+quota()+' plats',214,105,15,ink,0,238);
   label({normal:'Chaque ligne donne du temps',vip:'Service +2 000 pts',kind:'Service +3 s',bad:'Échange raté  −2 s'}[kind],214,127,13);
   label('Palier '+(level()+1)+'   ·   '+served+' servis   ·   Record '+read('rush.'+GameState.player+'.'+GameState.currentCulture+'.match3'),214,147,11,green,0,238);
   const party=duo(),rain=clock<rainEnd;
   rect(56,165,248,18,8,party?'#91428d':rain?'#b93030':'#534031',null);
   label(party?'FIESTA DUO   ·   2 plats   ·   '+Math.ceil((duoEnd-clock)/1000)+' s':
    rain?'PLUIE DE COUTEAUX   +3':'Événement dans '+Math.ceil((nextEvent-clock)/1000)+' s',180,174,11,cream)
  }
 }
 function badge(i,y){
  const power=powers[i];if(!power)return;
  c.save();c.translate(xAt(i),y);
  const bomb=power==='bomb',color=bomb?'#ff8b20':'#ed3054';
  rect(-21,-21,42,42,9,null,color,2.4);
  if(!bomb){
   c.save();if(power==='column')c.rotate(pi/2);
   for(const d of [-1,1]){
    c.scale(d,1);path('M15 -6L24 0L15 6Z',color,cream,1.3);c.scale(d,1)
   }
   c.restore()
  }
  c.translate(11,10);
  oval(0,0,11,11,bomb?'#4b2948':'#a81a43',cream,1.6);
  if(bomb){
   line(-4,-2,-7,-9,gold,1.3);line(0,-2,-2,-9,gold,1.3);
   path('M-8 -2H8Q6 6 0 6Q-6 6 -8 -2Z','#ff7661',cream,1.2);
   oval(0,-2,7,2,gold);star(6,-8,4+Math.sin(clock/120),gold)
  }else{
   if(power==='column')c.rotate(pi/2);
   path('M-9 -4H4V3H-4Q-9 3 -9 -4Z','#c6faff',cream,1.4);
   line(4,-2,9,-2,gold,3)
  }
  c.restore()
 }
 function coating(i){
  if(!covers[i])return;
  c.save();c.translate(xAt(i),yAt(i));
  if(covers[i]==='ice'){
   rect(-21,-21,42,42,8,'#48bfff66','#2494c0',2);
   path('M-18 -9L-9 -18H2L-18 2Z','#ffffffaa',null);
   c.translate(11,11);oval(0,0,10,10,'#127da7');
   for(let j=0;j<3;j++){line(0,-7,0,7,cream,2);c.rotate(pi/3)}
  }else{
   rect(-21,-21,42,42,8,'#bf421923','#a63819',2);
   path('M-20 -13Q-20 -21 -12 -21H13Q21 -21 20 -13V1Q17 10 12 1V-7Q6 -12 3 -5Q0 3 -5 -5L-6 -9Q-14 -14 -20 -6Z','#d05426','#952918',1.5);
   line(-12,-16,1,-16,'#ffb56f',2)
  }
  c.restore()
 }
 function beams(){
  for(let j=effects.length-1;j>=0;j--){
   const {i,power,start}=effects[j],u=(clock-start)/420;
   if(u>=1){effects.splice(j,1);continue}
   if(u<0)continue;
   c.save();c.translate(xAt(i),yAt(i));c.globalAlpha=1-u;
   if(power==='bomb'){
    const r=70*Math.min(1,.35+u*2);
    rect(-r,-r,r*2,r*2,16,'#ff8e2877',gold,6);
    oval(0,0,r*.87,r*.87,null,cream,4)
   }else{
    if(power==='column')c.rotate(pi/2);
    line(-350,0,350,0,'#ff144f',18*(1-u));
    line(-350,0,350,0,cream,7*(1-u))
   }
   c.restore()
  }
 }
 function draw(){
  rect(9,184,342,342,16,hot()?gold:duo()?'#c949a6':'#a86645');
  c.save();c.beginPath();c.rect(12,188,336,334);c.clip();
  const t=clamp((clock-anim)/230,0,1);
  board.forEach((v,i)=>rect(xAt(i)-22,yAt(i)-22,44,44,8,i===selected?gold:i%2?cream:'#ffe6bd',null));
  board.forEach((v,i)=>{
   const y=yAt(i)-Math.min(fall[i],3)*47*(1-t)**2;
   food(v,xAt(i),y,i===selected?21:18);badge(i,y)
  });
  for(let i=0;i<49;i++)coating(i);
  beams();
  c.restore();
  for(let j=particles.length-1;j>=0;j--){
   const p=particles[j],u=(clock-p.start)/440;
   if(u>=1){particles.splice(j,1);continue}
   if(u>=0)star(p.x+p.dx*u,p.y+p.dy*u+29*u*u,6*(1-u),p.color)
  }
  const ratio=hot()?(hotUntil-clock)/10000:heat/3000;
  rect(27,532,306,20,10,'#4e3029',ink,1.4);
  if(ratio>0)rect(29,534,302*ratio,16,8,hot()?'#ff9b14':'#da5341',null);
  label(hot()?'COUP DE FEU ×2   ·   '+Math.ceil((hotUntil-clock)/1000)+' s':
   'COUP DE FEU   ·   '+Math.floor(ratio*100)+' %',180,542,12,cream,2)
 }
 function hint(){
  if(clock<noticeEnd)return notice;
  if(duo())return 'Aligne 2 plats pour lancer une cascade !';
  if(powers.some(Boolean))return 'Échange un bonus pour le déclencher';
  if(covers.some(Boolean))return 'Aligne sur la glace ou la sauce';
  return spec.hint
 }
 return {tap,down,up,hud,draw,update,hint,tension:()=>hot()||duo(),
  debugEvent:typeof DEBUG_MODE!=='undefined'&&DEBUG_MODE&&!academy?type=>{
   nextEvent=clock+30000;begin(type)
  }:null}
};
games.match3.rules=j=>{
 const parts=lessons[j].ingredients.split(/, | et /);
 const free=[0,1,2,3,4,5],ingredients=[];
 for(const [i,name] of parts.entries()){
  // Privilégier les correspondances évidentes avant d'affecter les autres jetons.
  const key=name.toLowerCase();
  const preferred=GameState.currentCulture==='jp'?[/^riz/,/^edamame/,/concombre|nori/,/œuf|omelette/,/saumon/].findIndex(re=>re.test(key)):
   names.slice(0,6).findIndex(n=>key.includes(n.toLowerCase())||n.toLowerCase().includes(key));
  const index=free.includes(preferred)?free.indexOf(preferred):(j+i)%free.length;
  ingredients.push({name,tile:free.splice(index,1)[0],need:3*(1+Math.floor(j/4))})
 }
 return {ingredients,target:ingredients.reduce((s,g)=>s+g.need,0),limit:8+j+parts.length*2,
  goal:'Ingrédients à récolter',hint:'Glisse pour aligner 3 plats ou plus',
  help:'Glisse vers un voisin ou touche deux cases adjacentes. Aligne 4 plats pour un couteau laser, 5 ou plus pour une bombe ramen 3 × 3. Échange un bonus ou aligne-le pour le déclencher. Les plats retirés chargent le Coup de Feu (score ×2 pendant 10 s) et comptent pour la recette. En Rush, tous les 3 clients, les commandes grandissent et des cases se bloquent. Aligne dessus pour les libérer. Toutes les 30 s, trois couteaux apparaissent ou les paires suffisent pendant 10 s.'}
};

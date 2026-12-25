'use strict';
// Modèles résolus à rebours. Ordre des pièces dans chaque tube : bas → haut.
const bentoLayouts=[
 ["011","","001",""],
 ["","","200","211","102"],
 ["0021","","2112","","2001"],
 ["0020","1102","","","3331","2213"],
 ["0031","","2121","3323","0021",""],
 ["0010","1143","2223","","4334","","2401"],
 ["","4314","2214","3300","","0031","2214"],
 ["","1000","2121","3335","4212","","5535","4440"],
 ["0531","1226","","3354","4113","5662","","2454","0006"],
 ["0152","1125","2707","3336","4441","5574","6662","","3070",""]
];

// Les piles sont ordonnées du bas vers le haut. ~plat encode une cloche
// individuelle. Une fois exposé, un plat reste visible, même si on le recouvre.
games.sort=function createSort(spec){
 const capacity=academy?Math.max(...spec.layout.map(s=>s.length)):4;
 const first=academy?lessons[chapter].targets[0][0]:Math.floor(rand()*11);
 const initial=()=>spec.layout.map(s=>Array.from(s,d=>(first+Number(d))%11));
 let stacks=[],selected=-1,served=0,spawned=-1,born=-1000;
 let warning='',warnUntil=0,history=[],locked=-1,event=null,nextEvent=35000;
 const stage=()=>Math.min(3,Math.floor(served/3));
 const rate=()=>1+stage()*.5;
 const joker=()=>event?.kind==='joker'?stacks.length-1:-1;
 const fire=()=>event?.kind==='fire';
 const top=s=>s[s.length-1];
 const value=v=>v<0?~v:v;
 const complete=s=>s.length===capacity&&s.every(v=>value(v)===value(s[0]));
 const initialMoves=20;
 const costOf=(src,dst)=>!dst.length||top(src)===top(dst)?1:2;
 let landing=null;
 function feedback(text){warning=text;warnUntil=clock+1450}
 function reveal(s){if(top(s)<0)s[s.length-1]=~top(s)}
 function hide(s){
  const n=stage();
  if(!n)return;
  // Seul le sommet exposé peut partir.
  for(let k=0;k<Math.min(n,s.length-1);k++)if(s[k]>=0)s[k]=~s[k]
 }
 function shuffle(list){
  for(let i=list.length-1;i>0;i--){
   const j=Math.floor(rand()*(i+1));[list[i],list[j]]=[list[j],list[i]]
  }
  return list
 }
 function deal(keepTypes=false){
  if(academy)stacks=initial();
  else{
   const n=stage()+3;
   const dishes=keepTypes?[...new Set(stacks.flat().map(value))]:
    Array.from({length:n},(_,i)=>(first+served+i)%11);
   shuffle(dishes);
   // Cycle résoluble en vidant le sommet de la dernière pile accessible,
   // puis en remontant le cycle. La pile verrouillée est toujours pleine.
   const split=stage()>=2&&rand()<.5?2:1;
   const rows=dishes.map((v,i)=>{
    const s=Array(4-split).fill(v).concat(Array(split).fill(dishes[(i+1)%n]));
    hide(s);return s
   });
   const blocked=stage()&&served%3<2?rows[n-1]:null;
   stacks=shuffle([...rows,[]]);locked=stacks.indexOf(blocked);
   if(event?.kind==='joker')stacks.push([])
  }
  selected=spawned=-1;history=[];landing=null
 }
 deal();
 const types=[...new Set(stacks.flat().map(value))],credited=new Set();
 // Avec une case libre, toute pile accessible peut être décomposée.
 // Aucun besoin de recalculer une solution ou de remélanger après un service.
 function replace(index){
  if(served%3===0||index===joker()){deal();return}
  if(served%3===2)locked=-1;
  const occupied=new Set(stacks.flat().map(value));
  let fresh=(first+served+2)%11;
  while(occupied.has(fresh))fresh=(fresh+1)%11;
  const donor=stacks.filter((s,i)=>i!==index&&i!==locked&&i!==joker()&&s.length)
   .sort((a,b)=>b.length-a.length)[0];
  const next=Array(capacity-1).fill(fresh);
  next.push(donor.pop());donor.push(fresh);hide(next);
  stacks[index]=next;spawned=index;history=[];
 }
 function begin(kind){
  landing=null;event={kind,end:clock+15000};
  if(kind==='joker'){stacks.push([]);selected=spawned=-1;history=[]}
  audioEngine.ding()
 }
 function expire(){
  const wasJoker=joker()>=0;event=null;
  if(!wasJoker)return;
  const tray=stacks.pop();landing=null;selected=spawned=-1;history=[];
  // Répartir sans créer de colonne complète gratuite. Les places existent
  // puisque chaque famille contient exactement quatre plats.
  while(tray.length){
   const v=tray.pop();
   const choices=stacks.filter((s,i)=>i!==locked&&s.length<capacity&&
    !(s.length===capacity-1&&s.every(d=>value(d)===v)));
   const dst=choices.find(s=>top(s)===v)||choices.find(s=>!s.length)||choices[0];
   if(!dst){stacks.push([...tray,v]);deal(true);return}
   dst.push(v)
  }
  feedback('Joker terminé')
 }
 function update(){
  if(academy)return;
  if(event&&clock>=event.end)expire();
  if(clock>=nextEvent){
   nextEvent+=35000;begin(rand()<.5?'joker':'fire')
  }
 }
 function slot(i){
  const cols=stacks.length<=5?stacks.length:Math.ceil(stacks.length/2);
  const row=Math.floor(i/cols),count=row?stacks.length-cols:cols;
  const pitch=Math.min(82,340/count);
  return {x:180+(i%cols-(count-1)/2)*pitch,y:stacks.length<=5?449:343+row*187,
   h:stacks.length<=5?55:36,w:pitch-12}
 }
 function tap(x,y){
  if(y>=545&&y<590){
   if(x<180&&history.length){
    stacks=history.pop();selected=-1;landing=null;feedback('Annulé · coût conservé');return {recount:stacks.filter(complete).length}
   }
   if(x>=180){
    deal(true);feedback(academy?'Grille réinitialisée':'Nouvelle grille');
    return {recount:0,restart:academy}
   }
   return
  }
  const i=stacks.findIndex((s,i)=>{
   const p=slot(i);return Math.abs(x-p.x)<p.w/2+5&&y>=p.y-capacity*p.h-17&&y<p.y+12
  });
  if(i<0)return;
  if(i===locked){feedback('Encore '+(2-served%3)+' à servir');return}
  const dest=stacks[i];
  if(i===selected){selected=-1;return}
  if(selected<0){if(dest.length){selected=i;audioEngine.drop()}return}
  const source=stacks[selected];
  if(dest.length===capacity){feedback('Colonne pleine');return}
  const cost=costOf(source,dest),from=slot(selected),to=slot(i);
  history.push(stacks.map(s=>s.slice()));
  if(history.length>60)history.shift();
  const dish=source.pop();reveal(source);dest.push(dish);
  landing={at:clock,cost,dish,i,fromX:from.x,fromY:from.y-from.h*(source.length+.5)-9,
   x:to.x,y:to.y-to.h*(dest.length-.5),r:Math.min(to.w/2-6,to.h*.46),served:!academy&&complete(dest)};
  selected=-1;warnUntil=0;
  if(complete(dest)&&(!academy||!credited.has(dest[0]))){
   if(academy)credited.add(dest[0]);
   GameState.updateDailyQuest(2,1)
  }
  if(academy)return {cost,count:0,total:stacks.filter(complete).length,points:0,message:complete(dest)?'Colonne complète !':'',chime:complete(dest)};
  if(!complete(dest))return {cost,count:0,points:0,message:''};
  const points=250*rate()*(fire()?2:1),before=stage(),unlock=locked>=0&&served%3===1;
  served++;born=clock;replace(i);audioEngine.voice('happy',served%4);
  const rewardMoves=5+GameState.skills.sort;
  const text=stage()>before?'Palier '+(stage()+1):unlock?'Déverrouillé !':'Servi !';
  return {cost,count:1,points,rewardMoves,message:text+'  +'+points+' pts  ·  +'+rewardMoves+' coups'}
 }
 function hud(done,moves){
  if(academy){
   label(lessons[chapter].title,180,99,20,ink,0,320);
   label('Colonnes complètes   '+done+' / '+spec.target,180,131,16,green);
   if(stacks.length<=5){
    const w=308/types.length;
    types.forEach((v,i)=>{
     const x=26+(i+.5)*w,ok=stacks.some(s=>complete(s)&&s[0]===v);
     rect(x-w/2+3,151,w-6,57,12,ok?'#c3ed9c':cream,ink,1.8);
     food(v,x-14,169,14);
     label(ok?'✓':'×'+capacity,x+16,170,15,green);
     label(names[v],x,195,11,ink,0,w-16)
    })
   }
  }else{
   drawGuest({kind:'normal',failed:false},served%4,45,clock-born<460?5:0,Math.sin(clock/280),false);
   rect(83,83,261,64,16,fire()?'#ffe09b':cream,ink,2);
   label('Palier '+(stage()+1)+'   ·   '+served+' servis   ·   ×'+rate()*(fire()?2:1),213,101,15);
   const seconds=event?Math.ceil((event.end-clock)/1000):Math.ceil((nextEvent-clock)/1000);
   const name=fire()?'Coup de Feu  ×2':event?'Comptoir Joker':'Événement';
   rect(93,115,241,24,10,fire()?'#a23d23':event?'#62449b':'#326c59',null);
   label(name+'   ·   '+seconds+' s',213,127,13,cream);
   rect(18,154,324,9,4,'#ecd3a2',null);
   rect(18,154,324*clamp(moves/initialMoves,0,1),9,4,moves<=4?red:green,null)
  }
 }
 function dome(x,y,r){
  c.save();c.translate(x,y);c.scale(r/20,r/20);
  oval(0,-14,4,4,gold,ink,1.8);
  path('M-16 10Q-16 -13 0 -13Q16 -13 16 10Z','#9a8acb',ink,2);
  path('M-12 0Q-11 -7 -5 -8',null,'#fff6fb',2.4);
  rect(-19,9,38,5,2,gold,ink,1.6);label('?',0,0,17,cream,2);
  c.restore()
 }
 function padlock(x,y){
  path('M'+(x-10)+' '+y+'v-14a10 10 0 0 1 20 0v14',null,ink,8);
  path('M'+(x-10)+' '+y+'v-14a10 10 0 0 1 20 0v14',null,'#ffeebd',4);
  rect(x-20,y-5,40,31,8,gold,ink,2.4);
  label((served%3)+'/2',x,y+10,15)
 }
 function moveEffect(){
  if(!landing)return;
  const {at,x,y,cost,fromX,fromY,r,dish}=landing,age=clock-at;
  if(age>=700){landing=null;return}
  const t=clamp(age/145,0,1);
  if(t<1)food(dish,fromX+(x-fromX)*t,fromY+(y-fromY)*t-32*Math.sin(pi*t),r);
  const u=clamp((age-100)/600,0,1);
  c.save();c.globalAlpha=Math.min(1,(1-u)*3);
  if(cost===1){
   for(let j=0;j<5;j++){
    const a=2*pi*j/5,d=r*(.65+u*1.25);
    star(x+d*Math.cos(a),y+d*Math.sin(a),6*(1-u),'#36dc7c')
   }
  }else{
   const cy=y-19-u*30;
   rect(x-26,cy-12,52,24,10,'#c52d39',cream,1.5);
   label('-2 ⚠️',x,cy,14,cream)
  }
  c.restore()
 }
 function draw(){
  c.save();
  if(landing?.cost===2){
   const u=clamp((clock-landing.at)/230,0,1);
   c.translate(3*Math.sin(u*19)*(1-u),1.6*Math.sin(u*28)*(1-u))
  }
  stacks.forEach((s,i)=>{
   const {x,y,h,w}=slot(i),t=y-h*capacity;
   const active=selected===i,done=complete(s),wild=i===joker();
   c.save();
   if(i===spawned)c.translate(0,-32*Math.max(0,1-(clock-born)/300)**2);
   rect(x-w/2,t,w,y-t+6,10,active?'#ffe898':wild?'#ecdcff':done?'#d8f8b5':'#f9e3b6','#93552c',2);
   for(const sign of [-1,1]){
    const edge=x+sign*w/2;
    rect(edge-4,t,8,y-t,4,wild?'#ac80ed':fire()?'#ff8b49':'#bfc765',ink,1.6);
    line(edge-1,t+3,edge-1,y-4,'#fff5ad',1.8);
    for(let j=0;j<=2;j++)rect(edge-6,t+j*(y-t)/2-3,12,6,3,wild?'#8059b5':'#939949',ink,1.5)
   }
   rect(x-w/2-5,y-3,w+10,11,5,done?green:'#ce9950',ink,2);
   if(wild){
    if(!s.length)star(x,(t+y)/2,18,gold);
    rect(x-25,t-14,50,16,7,'#62449b',ink,1.5);
    label('JOKER',x,t-6,10,cream)
   }
   s.forEach((v,k)=>{
    if(landing?.i===i&&!landing.served&&clock-landing.at<145&&k===s.length-1)return;
    const lift=active&&k===s.length-1?9+2*Math.sin(clock/125):0;
    const cy=y-h*(k+.5)-lift,r=Math.min(w/2-6,h*.46);
    if(v<0)dome(x,cy,r);else food(v,x,cy,r)
   });
   if(i===locked){
    rect(x-w/2,t,w,y-t,9,'#36254380',null);
    padlock(x,(t+y)/2)
   }
   if(done)star(x,t-4,9);
   if(selected>=0&&!active&&i!==locked&&s.length<capacity){
    const cost=costOf(stacks[selected],s),cy=y-h*(s.length+.5);
    rect(x-15,cy-10,30,20,9,cost===1?'#287653':'#c52d39',cream,1.3);
    label('−'+cost,x,cy,13,cream)
   }
   c.restore()
  });
  moveEffect();c.restore();
  if(stacks.length<=5)label(academy?'Touche une pile, puis sa destination':
   'Record  '+read('rush.'+GameState.player+'.'+GameState.currentCulture+'.sort'),180,503,15,green);
  rect(26,550,145,35,12,history.length?cream:'#eadfc8',ink,2);
  label('Annuler',98,567,14,history.length?ink:'#987959');
  rect(189,550,145,35,12,'#ffc399',ink,2);
  label(academy?'Recommencer':'Remélanger',261,567,14)
 }
 function hint(){
  if(clock<warnUntil)return warning;
  if(academy||selected>=0)return spec.hint;
  if(joker()>=0)return 'Joker · une colonne en plus';
  if(fire())return 'Score doublé · +'+(5+GameState.skills.sort)+' coups par service';
  if(locked>=0)return 'Cadenas · '+(2-served%3)+' service'+(served%3?'':'s')+' avant ouverture';
  return '4 plats identiques = +'+(5+GameState.skills.sort)+' coups'
 }
 return {tap,hud,draw,moves:initialMoves,update,hint,tension:fire,
  debugEvent:typeof DEBUG_MODE!=='undefined'&&DEBUG_MODE&&!academy?kind=>{
   if(event)expire();nextEvent=clock+35000;begin(kind)
  }:null}
};
games.sort.rules=j=>({
 layout:bentoLayouts[j],target:bentoLayouts[j].length-2,limit:[8,11,15,22,24,27,29,39,44,46][j],
 goal:'Colonnes à compléter',hint:'Vide ou identique −1  ·  Différent −2',
 help:'Touche une pile, puis une autre colonne non pleine. Seul le plat du dessus part. Vide ou identique, dépense 1 coup. Plat différent, dépense 2 coups. Annuler ne rembourse pas les coups. Trie toutes les colonnes dans le budget indiqué.',
 rushHelp:'Départ avec 20 coups. Chaque colonne de 4 rend 5 coups, plus 1 par niveau de Baguettes Éclair. Deux services ouvrent le cadenas. Toutes les 35 s, une colonne Joker ou le score doublé pendant 15 s.'
});

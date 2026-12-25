'use strict';
// Le portefeuille est commun aux pays, les dix chantiers sont indépendants.
const Decor = (()=>{
 const zones=['Enseigne lumineuse','Comptoir','Toit et auvent','Luminaires','Sol et tapis','Plantes et déco','Marmite et four','Tenue du chef','Mascotte porte-bonheur','Terrasse VIP'];
 const destinations={
  jp:['Maison Sakura','Sakura rose','Indigo Edo','Jardin matcha','#ed8795','#384e88','#719a57'],
  ma:['Riad des étoiles','Zellige Bleu Fès','Luxe Palais Marrakech','Oasis Désert','#237acd','#b74755','#3e9d86'],
  fr:['Boulangerie de Paris','Rose poudré','Bleu royal','Jardin provençal','#da849b','#35629d','#97a858'],
  us:['Sunset Diner','Cerise rétro','Néon Miami','Menthe glacée','#d64b55','#954ab3','#46a39a'],
  it:['Trattoria Bella','Rouge toscan','Bleu Amalfi','Oliviers','#c65538','#268bba','#66844a'],
  mx:['Casa Fiesta','Dahlia','Azul Puebla','Agave','#df5680','#3d65b2','#389074'],
  kr:['Café Séoul','Pêche hanok','Néon Séoul','Céladon','#e48269','#7757c4','#459a90'],
  th:['Marché du Siam','Lotus','Soie de nuit','Jungle tropicale','#dc5782','#72419a','#478a69'],
  lb:['Cour des cèdres','Grenade','Bleu de Byblos','Cèdre','#bc4c60','#3979a3','#478563'],
  br:['Praia Tropical','Corail','Bleu Rio','Forêt tropicale','#ec7156','#287bb9','#449664']
 };
 const balance=w=>GameState.availableStars(w);
 function create(){
  const w=wallet(),id=GameState.currentCulture,info=destinations[id],panel=$('decorPanel');
  const room=GameState.decorProgress[id];
  const owned=()=>room.styles.length;
  const special=i=>money.vip||room.rewards.includes(i);
  const applied=i=>room.styles[i]===3&&!special(i)?0:room.styles[i];
  const price=i=>({stars:1+Math.floor(i/2),coins:50+50*i});
  const styles=[...info.slice(1,4),'Or & Diamant'];
  const swatches=[...info.slice(4), '#f9bf39'];
  let zone=academy?Math.min(9,owned()):0,preview=null,starsLeft=balance(w);
  let earnedHere=0,visits=0,elapsed=0,spark=-1000;
  // Conserver les cinquièmes de pièce entre les visites, même après une sortie.
  const tipUnits=()=>(1+Math.floor(owned()/3))*(5+GameState.skills.decor);
  const average=()=>(tipUnits()/5).toLocaleString('fr-FR');
  const entitled=()=>zone<owned();
  const current=()=>session===api&&state==='play'&&GameState.currentCulture===id&&GameState.player===w.id;
  function button(parent,text,action,cls='',disabled=false){
   const b=el8('button',text,cls);
   b.disabled=disabled;
   b.onclick=()=>{if(current())guard(action)};
   parent.append(b);return b
  }
  function focus(i){
   zone=i;preview=null;render()
  }
  function switchMode(){
   academy=!academy;
   focus(academy?Math.min(9,owned()):Math.min(zone,Math.max(0,owned()-1)));
   transition()
  }
  function commit(style){
   const changed=room.styles[zone]!==style;
   room.styles[zone]=style;
   if(changed)GameState.updateDailyQuest(4,1);
   GameState.saveAndRefreshUI('decor');preview=null;
   spark=clock;audioEngine.ding();render()
  }
  function buy(currency){
   if(!current()||!academy||zone!==owned()||gated(zone)||preview===null||preview===3)return;
   const cost=price(zone)[currency];starsLeft=balance(w);
   if(currency==='stars'){
    if(starsLeft<cost)return;
    w.starsSpent+=cost;starsLeft-=cost
   }else{
    if(w.coins<cost)return;
    w.coins-=cost
   }
   commit(preview);
   toast(owned()===10?'Restaurant terminé !':'Rénové · '+zones[zone])
  }
  async function premium(){
   if(!entitled())return;
   const index=zone;
   if(!special(index)){
    if(!sim&&!await modal('Regarder une publicité pour débloquer Or & Diamant sur cette zone ?','Voir la pub','Annuler'))return;
    const ok=await money.rewarded('decor');
    if(!ok||!current()||index!==zone)return;
    if(!special(index))room.rewards.push(index)
   }
   commit(3)
  }
  async function vip(){
   await money.purchase();
   if(current())render()
  }
  function choose(i){
   if(entitled()){
    if(i===3)return premium();
    commit(i)
   }else if(academy&&zone===owned()&&i<3){
    preview=i;render()
   }
  }
  function photo(){
   const out=document.createElement('canvas');
   out.width=1080;out.height=936;
   // Redessiner la scène sans jauge avant de la copier, même après un changement de style.
   draw(true);
   out.getContext('2d').drawImage(canvas,0,228,1080,936,0,0,1080,936);
   draw();
   const img=el8('img');img.src=out.toDataURL('image/png');img.alt=info[0];
   const p=modal(info[0]+' · '+theme.name,'Fermer');
   const a=el8('a','Enregistrer la photo PNG','photoLink');
   a.href=img.src;a.download='Bento-'+id+'.png';
   const box=$('msg');box.append(img,a,el8('small','Sur mobile, tu peux aussi maintenir le doigt sur la photo.'));
   return p
  }
  function render(){
   panel.replaceChildren();
   const top=el8('div',null,'decoTop');
   button(top,academy?'Studio Déco':'Rénover',switchMode);
   top.append(el8('b',owned()+'/10 rénovés'));
   button(top,'Photo PNG',photo,'snap',preview!==null);
   const nav=el8('div',null,'decoTabs');
   zones.forEach((name,i)=>{
    const tab=button(nav,String(i+1),()=>focus(i),i<owned()?'built':'');
    tab.setAttribute('aria-label',(i+1)+'. '+name+(i<owned()?' rénové':' à rénover'));
    tab.setAttribute('aria-pressed',String(i===zone))
   });
   const title=el8('b',(zone+1)+'. '+zones[zone]+(preview!==null?' · Aperçu':''),'decoTitle');
   const options=el8('div',null,'decoOptions');
   const ready=academy&&zone===owned()&&!gated(zone);
   styles.forEach((name,i)=>{
    const disabled=!entitled()&&(!ready||i===3);
    const b=button(options,name,()=>choose(i),'',disabled);
    b.style.setProperty('--swatch',swatches[i]);
    b.setAttribute('aria-pressed',String((preview??applied(zone))===i));
    if(i===3&&!special(zone)&&entitled())b.append(el8('small','▶ Pub'))
   });
   const actions=el8('div',null,'decoActions');
   let hint='';
   if(entitled()){
    hint='Styles débloqués · changement gratuit';
    if(academy&&owned()<10)button(actions,'Étape '+(owned()+1)+' →',()=>focus(owned()),'go');
    if(!special(zone))button(actions,'VIP · '+(money.price||'2,99 €'),vip,'snap');
    if(!actions.childElementCount)actions.append(el8('b',academy?'Restaurant terminé !':'Visites  +'+average()+' pièces / 10 s'))
   }else if(!academy||zone!==owned()){
    hint='Rénove dans l’ordre pour débloquer cette zone.';
    button(actions,'Rénover · '+zones[owned()],()=>{academy=true;focus(owned())},'go')
   }else if(gated(zone)){
    hint='Après la première zone, la suite nécessite le VIP.';
    button(actions,'Débloquer le VIP · '+(money.price||'2,99 €'),vip,'snap')
   }else{
    const p=price(zone);
    hint=starsLeft<p.stars&&w.coins<p.coins?'Gagne des étoiles en A, B, C ou des pièces en jouant.':
     preview===null?'Choisis un style, puis un moyen de paiement.':'Le paiement débloque les trois styles.';
    button(actions,'Payer '+p.stars+' ★',()=>buy('stars'),'snap',preview===null||starsLeft<p.stars);
    button(actions,'Payer '+p.coins+' pièces',()=>buy('coins'),'go',preview===null||w.coins<p.coins)
   }
   panel.append(top,nav,title,options,actions,el8('small',hint,'decoHint'))
  }
  function update(dt){
   clock+=dt;
   if(academy||!owned())return;
   elapsed+=dt;
   if(elapsed>=10000){
    const count=Math.floor(elapsed/10000),units=tipUnits()*count+w.tipCarry;
    const tips=Math.floor(units/5);
    w.tipCarry=units%5;elapsed%=10000;visits+=count;earnedHere+=tips;w.coins+=tips;
    GameState.saveAndRefreshUI('decor');audioEngine.bubble()
   }
  }
  function draw(photoOnly=false){
   rect(9,9,233,59,15,cream,ink,2);
   label((academy?'Rénovation':'Studio')+' · '+theme.name,125,26,15,ink,0,215);
   label(starsLeft+' ★ disponibles',72,49,12,'#946014',0,115);
   label(w.coins+' pièces',188,49,13,green,0,96);
   const ids=zones.map((_,i)=>i===zone&&preview!==null?preview:applied(i));
   paintRoom(id,info,swatches,ids,clock);
   if(!academy){
    const t=elapsed/10000;
    for(let i=0;i<2;i++){
     const x=70+i*193+Math.sin(clock/530+i)*4;
     const dx=owned()?(i?-1:1)*Math.max(0,.15-t,t-.86)*730:0;
     c.save();c.translate(0,216);
     drawGuest({kind:i?'kind':'normal',failed:false},(visits+i)%4,x-dx,3*Math.sin(clock/230+i),Math.sin(clock/115),true);
     if(!dx)heart(x,94+3*Math.sin(clock/190),.8);
     c.restore()
    }
    if(photoOnly)return;
    rect(99,351,162,28,12,cream,ink,1.5);
    label(owned()?'+'+average()+' / 10 s   ·   Gains +'+earnedHere:'Rénove pour gagner',180,363,12,ink,0,147);
    if(owned())rect(112,372,136*t,3,2,green,null)
   }
   if(photoOnly)return;
   const f=(clock-spark)/900;
   if(f<1)for(let k=0;k<16;k++)star(180+130*Math.cos(k*pi/8)*f,227+97*Math.sin(k*pi/8)*f,7*(1-f))
  }
  const api={
   start(){panel.hidden=false;canvas.setAttribute('aria-label',info[0]);render()},
   refresh:render,draw,update,tap(){},audio:()=>({tension:false}),result:()=>owned()+'/10',
   help:()=> 'Les étoiles disponibles additionnent tes meilleurs résultats en A, B et C. Les dépenser ne réduit pas le passeport. Après la première rénovation, les visiteurs paient toutes les 10 secondes dans le Studio actif. Une pub débloque Or & Diamant pour une zone de ce restaurant.',
   dispose(){panel.hidden=true;panel.replaceChildren();canvas.setAttribute('aria-label','World Bento Merge')}
  };
  return api
 }
 return {create,balance}
})();
games.decor=Decor.create;

// Scène recadrée à l’export, indépendante des boutons du Studio.
function paintRoom(id,info,palette,s,t){
 const color=i=>palette[s[i]],has=i=>s[i]!=null;
 const [a,b,h]=theme.palette;
 const arch=['ma','lb','it'].includes(id),tropical=['br','th'].includes(id);
 const neon=['us','kr'].includes(id),wood=['jp','kr','th'].includes(id);
 const trim=i=>s[i]===3?'#acffff':s[i]===2?'#fbdf9c':cream;
 const tile=(x,y,r,f,g)=>{
  c.save();c.translate(x,y);c.rotate(pi/4);
  rect(-r,-r,r*2,r*2,1,f,g,1.3);c.restore()
 };
 c.save();c.beginPath();c.rect(0,76,360,312);c.clip();
 const sky=c.createLinearGradient(0,76,0,290);
 sky.addColorStop(0,neon?'#49366d':tropical?'#67cdda':'#ffa988');
 sky.addColorStop(1,neon?'#da75ae':'#fff0c0');
 rect(0,76,360,312,0,sky,null);
 oval(313,122,25,25,neon?'#fff5cd':'#ffe796');
 for(let i=0;i<14;i++){
  const x=i*29-8,y=149+Math.sin(i*12.2)*28;
  if(tropical)oval(x,234,64,74,'#70b5a4');
  else{
   rect(x,y,28,155,2,neon?'#523963':'#bb7464',null);
   if(arch)oval(x+14,y,14,16,'#bb7464');
   for(let j=0;j<4;j++)rect(x+5,y+9+j*19,7,10,2,'#ffdea2',null)
  }
 }
 if(id==='jp')path('M-25 225L57 109L140 225Z','#837eab',null);
 if(tropical)for(let x of [18,342]){
  line(x,303,x,148,'#885338',8);
  for(let i=-2;i<=2;i++)oval(x+i*15,143+6*Math.abs(i),12,38,'#438e70',ink,1.5,i*.95)
 }
 rect(0,287,360,110,0,has(4)?'#dbaf84':'#c6a083',ink,2);
 for(let i=-5;i<7;i++)line(180+i*43,287,180+i*67,388,'#a4795b',1.3);
 for(let y of [311,345,383])line(0,y,360,y,'#ab8065',1.4);
 if(has(4)){
  if(s[4]===1)oval(180,340,143,40,color(4),trim(4),4);
  else path('M60 302H300L339 378H21Z',color(4),trim(4),4);
  for(let i=-4;i<=4;i++)tile(180+i*27,338,s[4]===2?9:6,trim(4),ink);
  for(let y of [316,360])line(82,y,278,y,trim(4),2)
 }else path('M33 337l20 7 -6 9 23 9M313 315l-17 8 9 6 -4 5',null,'#845640',2);
 // Façade et boiseries locales.
 rect(45,133,270,173,9,has(1)?b:'#997560',ink,3);
 for(let x=50;x<310;x+=20){
  if(id==='ma'||id==='mx')for(let y=155;y<299;y+=20)tile(x+6,y,6,a,h);
  else line(x+6,150,x+6,290,wood?'#522b2655':'#ffffff35',8)
 }
 if(arch)path('M78 265V206Q78 161 180 131Q282 161 282 206V265Z','#34404a',h,5);
 else rect(71,153,218,110,9,neon?'#382646':'#543d39',h,4);
 for(let x of [55,305])rect(x-6,148,12,143,4,a,ink,2);
 for(let y of [198,227]){
  for(let x of [97,260]){
   rect(x-12,y,36,5,2,'#d3a372',ink,1.4);
   if(has(1))food((y+x)%11,x+4,y-11,10)
  }
 }
 if(has(2)){
  const hue=color(2);
  if(wood||s[2]===1)path('M20 155Q53 157 74 119H286Q305 155 340 155L326 171H34Z',hue,ink,3);
  else path('M31 161L59 121H301L329 161Z',hue,ink,3);
  for(let k=0;k<12;k++){
   let x=36+k*24;
   const fill=id==='it'?[hue,cream,'#77ad70'][k%3]:k%2?trim(2):hue;
   if(s[2]===2)path('M'+x+' 155h24l-12 22Z',fill,ink,1.5);
   else rect(x,151,24,s[2]===1?13:22,7,fill,ink,1.7)
  }
 }else{
  for(let k=0;k<9;k++){
   if(k===2||k===7)continue;
   c.save();c.translate(38+k*32,135);c.rotate(k%2?.1:-.09);
   rect(0,0,31,26,2,k%2?'#8f6252':'#b7875c',ink,2);oval(8,7,2,2,ink);c.restore()
  }
 }
 if(has(0)){
  c.save();c.shadowColor=color(0);c.shadowBlur=23+6*Math.sin(t/300);
  rect(72,90,216,46,s[0]===0?6:23,color(0),ink,3);c.restore();
  rect(77,95,206,36,s[0]===0?4:18,null,trim(0),2);
  label(info[0],180,113,18,cream,3,155);
  for(let x of [91,269])if(s[0]===1)heart(x,113,.85);else star(x,113,8,trim(0))
 }else{
  c.save();c.translate(179,114);c.rotate(-.07);rect(-79,-18,158,36,4,'#996e52',ink,2);
  path('M-29 -17l12 10 -9 13 9 11',null,ink,2);
  for(const x of [-68,68])oval(x,0,3,3,'#654430');c.restore()
 }
 for(let x of [56,304]){
  if(has(3)){
   c.save();c.translate(x,166);c.rotate(.09*Math.sin(t/590+x));line(0,0,0,15);
   c.shadowColor='#ffe25b';c.shadowBlur=24;
   if(s[3]===1||id==='ma')tile(0,28,13,color(3),trim(3));
   else oval(0,29,14,s[3]===2?13:20,color(3),ink,2);
   c.shadowBlur=0;line(-7,12,7,12,ink,4);line(-7,45,7,45,ink,4);
   star(0,29,8,trim(3));line(0,48,0,56,red,4);c.restore()
  }else line(x,157,x+5,186,ink,2)
 }
 // Chef chat avec tablier, coiffe et écusson.
 c.save();c.translate(180,209+Math.sin(t/420)*2);
 const suit=has(7)?color(7):'#b6a493';
 rect(-27,10,54,46,16,suit,ink,2.4);
 path('M-24 -6L-24 -29L-8 -18H8L24 -29L24 -6',cream,ink,2.5);
 oval(0,-2,28,21,cream,ink,2.6);face(-2,.58);
 if(has(7)){
  if(s[7]===1)oval(0,-26,24,10,suit,ink,2,-.12);
  else if(s[7]!==0)for(let x of [-13,0,13])oval(x,-28,11,10,trim(7),ink,1.5);
  rect(-26,-22,52,10,4,suit,ink,2);
  star(0,-17,6,trim(7));path('M-15 17L0 33L15 17',null,trim(7),3);
  oval(0,36,3,3,trim(7))
 }
 c.restore();
 if(has(1)){
  rect(46,262,268,42,4,color(1),ink,3);
  for(let i=0;i<12;i++){
   const x=59+i*22;
   if(s[1]===0||id==='ma')tile(x,283,7,trim(1),ink);
   else if(s[1]===1)oval(x,282,7,7,trim(1),ink,1.3);
   else line(x,267,x,300,trim(1),3)
  }
  rect(34,253,292,13,6,trim(1),ink,2.5);
  food(10,217,238,16);food(3,148,243,11)
 }else{
  rect(42,257,276,39,2,'#916648',ink,2);
  for(let i=0;i<6;i++)line(49+i*46,262,82+i*46,287,'#c29b79',10);
  path('M184 258l-9 12 16 11 -7 14',null,ink,3)
 }
 if(has(5))for(let x of [30,330]){
  rect(x-15,277,30,31,7,color(5),ink,2);
  for(let k=-2;k<=2;k++){
   oval(x+k*7,264+Math.abs(k)*3,7,22,s[5]===2?'#4f9564':'#82b765',ink,1.6,k*.4);
   if(s[5]!==2)oval(x+k*8,246+Math.abs(k)*5,6,6,s[5]===1?gold:color(5),ink,1)
  }
  tile(x,291,6,trim(5),ink)
 }
 if(has(6)){
  const hue=color(6);
  if(s[6]===1||['fr','it'].includes(id)){
   rect(81,212,51,41,17,hue,ink,2);
   rect(90,222,33,28,12,ink,trim(6),2);
   path('M94 245L100 233L106 242L112 226L119 245Z',gold,null)
  }else{
   rect(81,228,50,24,10,hue,ink,2.5);
   if(id==='ma'||s[6]===2)path('M80 229L101 205H111L132 229Z',hue,ink,2);
   else oval(106,226,26,6,trim(6),ink,2);
   line(99,239,113,239,trim(6),3)
  }
  for(let k=0;k<3;k++)oval(96+k*10,208-(t/85+k*7)%21,4,7,'#fff7dd88')
 }
 if(has(8)){
  oval(269,249,22,5,color(8),ink,2);
  food([0,5,9,10][s[8]],269,229+Math.sin(t/230)*2,18);
  star(269,207,7,trim(8))
 }
 if(has(9)){
  for(let x of [134,226]){
   rect(x-14,308,28,39,7,color(9),ink,2);
   line(x-10,349,x-10,358);line(x+10,349,x+10,358)
  }
  line(180,327,180,368,ink,7);
  if(s[9]===0)rect(141,321,78,15,4,trim(9),ink,2);
  else oval(180,329,42,12,trim(9),ink,2);
  food(s[9]===2?9:10,180,316,14);star(204,327,7,gold)
 }
 if(s.includes(3))for(let k=0;k<9;k++)star(30+k*38,106+((k*89)%215),3+2*Math.sin(t/210+k),'#aaffff');
 c.restore()
}

'use strict';
function modal(msg,yes,no='',delay=0){
 releaseInput();$('shade').hidden=false;$('msg').textContent=msg;$('no').hidden=!no;$('no').textContent=no;
 let b=$('yes');b.disabled=!!delay;b.textContent=delay?delay+' s':yes;
 return new Promise(resolve=>{
 let timer=delay&&setInterval(()=>{if(document.hidden)return;if(--delay)b.textContent=delay+' s';else{clearInterval(timer);b.textContent=yes;b.disabled=false}},1000);
 dialogResolve=v=>{clearInterval(timer);$('shade').hidden=true;dialogResolve=null;resolve(v)};
 b.onclick=()=>dialogResolve(true);$('no').onclick=()=>dialogResolve(false)
 })
}
function updateVipLabel(){
 const b=$('buy');
 b.title=money.vip?'Pack VIP actif':'Pack VIP · '+(money.price||'2,99 €');
 b.setAttribute('aria-label',b.title)
}
function menus(){
 if(atResults())return;
 $('results').hidden=true;
 let play=state==='play';$('testOpen').hidden=!DEBUG_MODE||play;document.querySelector('main').classList.toggle('landing',!play);$('privacy').hidden=play||!money.privacy;$('menu').hidden=play;$('powers').hidden=$('pause').hidden=!play;
 $('catalog').hidden=true;
 $('powers').hidden=!play||mode!=='merge';
 if(!play&&session){
  detachInputs();session.dispose();session=null;
  $('menu').scrollTop=0;transition()
 }
 $('back').onclick=()=>{state='home';menus()};
 $('catalog').classList.remove('shopOpen','questOpen');
 if(!play)carousel();
 updateVipLabel();
 $('buy').disabled=false;
 $('restore').textContent=sim?'Mode test · Réinitialiser l’achat':'Restaurer mes achats'
}
async function guard(fn){if(busy||dialogResolve)return;busy=true;releaseInput();try{await fn()}catch(e){console.warn(e);toast('Service indisponible, réessaie plus tard')}finally{busy=false}}
$('privacy').onclick=()=>guard(async()=>{await window.Capacitor.Plugins.AdMob.showPrivacyOptionsForm();money.ad=null});
$('buy').onclick=()=>guard(()=>money.vip?modal('10 cuisines disponibles · Sushiman Doré actif\n+5 s de patience par client\nMeubles Or & Diamant\n3 pouvoirs sans pub • recharge 15 s\n1 seconde chance sans pub par partie','Fermer'):money.purchase());$('restore').onclick=()=>guard(()=>money.restore());
$('pause').onclick=()=>guard(async()=>{
 if(!await modal('Pause\n'+session.help(),'Reprendre','Menu principal')){state='home';menus()}
});
// Le joueur historique conserve ses clés. Les autres carnets sont locaux à cet appareil.
const players=['Chef 1','Chef 2','Chef 3','Chef 4'];
const levelStars=(j,id=GameState.currentCulture,p=GameState.player,m=mode)=>GameState.profile(p).stars[id][m][j];
// Une fiche partagée par recette, avec le meilleur résultat des quatre parcours.
const stageStars=(j,id=GameState.currentCulture,p=GameState.player)=>Math.max(...Object.keys(games).map(m=>clamp(levelStars(j,id,p,m),0,3)));
const pointsIn=(id,p=GameState.player)=>CULTURES[id].recipes.reduce((a,l,j)=>a+stageStars(j,id,p),0);
const totalStars=(p=GameState.player)=>codes.reduce((n,id)=>n+pointsIn(id,p),0);
const ranks=[[0,'Apprenti'],[30,'Sous-Chef'],[150,'Chef Étoilé'],[300,'Maître du Monde']];
const rankIndex=n=>ranks.reduce((a,[v],i)=>n>=v?i:a,0);
const trial=()=>theme.vip&&!money.vip;
const gated=j=>trial()&&j>0;
const el8=(tag,txt,cls)=>{let o=document.createElement(tag);if(txt!=null)o.textContent=txt;if(cls)o.className=cls;return o};
function flag(id){
 const b=el8('canvas',null,'flag'),old=c;b.width=180;b.height=120;c=b.getContext('2d');c.scale(3,3);
 const r='#ce2036',w='white',g='#008051',blue='#163b87';
 const band=(y,h,f)=>rect(0,y,60,h,0,f,null);
 band(0,40,w);
 switch(id){
 case 'jp':oval(30,20,12,12,r);break;
 case 'ma':band(0,40,r);c.beginPath();for(let j=0;j<=5;j++){let t=j*4*pi/5;c.lineTo(30+14*Math.sin(t),20-14*Math.cos(t))}paint(null,'#005b37',2.4);break;
 case 'fr':case 'it':case 'mx':rect(0,0,20,40,0,id==='fr'?blue:g,null);rect(40,0,20,40,0,r,null);if(id==='mx'){oval(30,21,6,6,g);oval(30,18,5,5,'#b07932')}break;
 case 'us':for(let i=0;i<13;i+=2)band(i*40/13,40/13,r);rect(0,0,26,21,0,blue,null);for(let i=0;i<5;i++)for(let j=0;j<4;j++)oval(3+5*i,3+5*j,1,1,w);break;
 case 'kr':c.translate(30,20);c.rotate(.55);oval(0,0,10,10,r);path('M-10 0A10 10 0 0 0 10 0Q5 -8 0 0Q-5 8 -10 0',blue,null);for(let i of [-1,1])for(let j=0;j<3;j++){line(i*(16+3*j),-5,i*(16+3*j),5,'black',1.8)}c.rotate(-1.1);for(let i of [-1,1])for(let j=0;j<3;j++)for(let d of [-1,1])line(i*(16+3*j),d,i*(16+3*j),5*d,'black',1.8);break;
 case 'th':band(0,40,r);band(7,26,w);band(13,14,blue);break;
 case 'lb':band(0,10,r);band(30,10,r);path('M30 9L22 18H26L19 23H24L17 27H43L36 23H41L34 18H38Z',g,null);line(30,26,30,30,g,3);break;
 case 'br':band(0,40,g);path('M4 20L30 3L56 20L30 37Z','#ffdf32',null);oval(30,20,10,10,blue);path('M21 17Q30 16 39 24',null,w,2);break
 }
 c=old;return b
}
function rotateCountry(delta){
 if(busy||dialogResolve)return;
 selectTheme(codes[(codes.indexOf(GameState.currentCulture)+delta+10)%10]);
 const bar=$('countryBar');bar.style.setProperty('--offset',delta>0?'6cqw':'-6cqw');
 for(const item of bar.querySelectorAll('.country'))item.classList.add('slide')
}
function carousel(){
 dashboard();
 const bar=$('countryBar');bar.replaceChildren();
 const arrow=d=>{const b=el8('button',d>0?'›':'‹','arrow');b.setAttribute('aria-label',d>0?'Pays suivant':'Pays précédent');b.onclick=()=>rotateCountry(d);return b};
 bar.append(arrow(-1));
 for(let d=-1;d<=1;d++){
  const id=codes[(codes.indexOf(GameState.currentCulture)+10+d)%10],n=pointsIn(id),btn=el8('button',null,'country');
  btn.setAttribute('aria-pressed',String(!d));
  const badge=el8('small',n+'/30');
  badge.prepend($('starsTotal').firstElementChild.cloneNode(true));
  btn.append(flag(id),CULTURES[id].name,badge);
  btn.onclick=()=>d?rotateCountry(d):world();bar.append(btn)
 }
 bar.append(arrow(1));
 const total=totalStars();
 $('starsTotal').lastElementChild.textContent=total+'/300';
 $('starsTotal').setAttribute('aria-label','Passeport · '+total+' étoiles sur 300');
 const id=GameState.currentCulture;
 for(const btn of document.querySelectorAll('.school [data-game]')){
  const m=btn.dataset.game,zones=GameState.decorProgress[id].styles.length;
  const n=m==='decor'?zones*3:GameState.stars[id][m].reduce((sum,v)=>sum+v,0);
  btn.querySelector('b').textContent=n+'/30';
  const details=m==='decor'?zones+' zones rénovées sur 10 · 3 points par zone':n+' étoiles sur 30';
  btn.setAttribute('aria-label',btn.firstElementChild.textContent+' · '+details);
  btn.title=details
 }
 for(const [side,index] of [['leftDish',2],['rightDish',4]]){
  const dish=$(side);dish.width=dish.height=256;
  dish.getContext('2d').drawImage(sprites[index],0,0,256,256)
 }
}
let swipe=null;
$('countryBar').onpointerdown=e=>{swipe=[e.clientX,e.clientY,e.pointerId]};
$('countryBar').onpointercancel=()=>swipe=null;
$('countryBar').onpointerup=e=>{
 if(!swipe||swipe[2]!==e.pointerId)return;
 const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];swipe=null;
 if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy))rotateCountry(dx<0?1:-1)
};
$('countryBar').onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotateCountry(e.key==='ArrowLeft'?-1:1);$('countryBar').querySelector('[aria-pressed=true]').focus()}};
// Adaptateur Capacitor facultatif. Le pont Android PlayGames expose submitScore et showLeaderboard.
// L'identifiant doit désigner un classement numérique, meilleur total en premier.
const PlayRanking={
 leaderboardId:'',
 async open(){
  if(GameState.testing)return modal('Les scores de la copie de test restent locaux.','Fermer');
  const bridge=window.Capacitor?.Plugins?.PlayGames,leaderboardId=this.leaderboardId;
  if(!native||!bridge||!leaderboardId)return modal('Classement mondial\nGoogle Play Games est indisponible sur cette version. Tes étoiles restent sur cet appareil.','Fermer');
  if(!await modal('Envoyer les '+totalStars()+' étoiles de '+players[GameState.player]+' à ton compte Google Play Games et ouvrir le classement mondial ?','Envoyer et ouvrir','Retour'))return;
  await bridge.submitScore({leaderboardId,score:totalStars()});await bridge.showLeaderboard({leaderboardId})
 }
};
function passport(){
 const list=$('entries'),n=totalStars(),rank=rankIndex(n),next=ranks[rank+1];
 $('catalog').hidden=false;$('catalog').scrollTop=0;list.replaceChildren();
 $('heading').textContent='Classement & Passeport';$('intro').textContent=players[GameState.player]+' · '+codes.filter(id=>pointsIn(id)===30).length+' / 10 badges';
 const hero=el8('div',null,'visit'),meter=el8('progress');meter.max=300;meter.value=n;
 hero.append(el8('h3',ranks[rank][1]+' · '+n+'/300 ★'),meter,el8('small',next?'Encore '+(next[0]-n)+' ★ pour devenir '+next[1]:'Les dix cuisines sont maîtrisées !'));
 const local=el8('button','Local'),global=el8('button','Mondial ↗');
 local.setAttribute('aria-pressed','true');local.onclick=passport;global.onclick=()=>guard(()=>PlayRanking.open());hero.append(local,global);
 const table=el8('table'),head=el8('tr');for(const h of ['Rang','Joueur','Titre','Étoiles'])head.append(el8('th',h));table.append(head);
 let prev=-1,pos=0;
 players.map((name,i)=>({name,i,total:totalStars(i)})).filter(x=>x.i===0||x.i===GameState.player||x.total>0||read('active.'+x.i)).sort((a,b)=>b.total-a.total).forEach(({name,i,total},j)=>{
  if(total!==prev)pos=j+1;prev=total;
  const row=el8('tr');for(let value of [pos,name+(i===GameState.player?' ●':''),ranks[rankIndex(total)][1],total])row.append(el8('td',value));table.append(row)
 });
 hero.append(table,el8('small','Joueur local · chaque chef garde ses étoiles'));
 for(let i=0;i<players.length;i++){
  const b=el8('button',players[i]);b.setAttribute('aria-pressed',String(i===GameState.player));
  b.onclick=()=>{GameState.player=i;save('active.'+i,1);carousel();passport()};hero.append(b)
 }
 const badges=el8('div',null,'stamps');list.append(hero,el8('h3','Badges · 30 étoiles par pays'),badges);
 for(const id of codes){
  const count=pointsIn(id),won=count===30,b=el8('button',null,won?'won':'');
  b.append(flag(id),CULTURES[id].name,el8('small',won?'🏅 '+CULTURES[id].items[10]:count+' / 30 ★'));
  b.onclick=()=>{selectTheme(id);if(mode==='decor')mode='merge';catalog(true)};badges.append(b)
 }
}
$('passport').onclick=passport;

function preview(id){
 const img=el8('canvas');img.width=280;img.height=120;const old=c;
 c=img.getContext('2d');c.scale(1.7,1.7);c.translate(2,-76);c.lineJoin=c.lineCap='round';stall(id,CULTURES[id]);c=old;return img
}
async function offerDialog(rush=false){
 const price=money.price||'2,99 €',panel=$('shade').firstElementChild;
 panel.classList.add('offer');
 const reply=modal('',(sim?'Tester le VIP':'Débloquer le VIP')+' · '+price,'Retour');
 const msg=$('msg'),previews=el8('div',null,'previews');
 for(const id of ['ma','fr','us']){const item=el8('b');item.append(preview(id),CULTURES[id].name);previews.append(item)}
 msg.append(el8('h2','★ Passeport VIP'),el8('b','10 cuisines · 100 recettes · 300 étoiles'),previews,
 el8('p','Japon, Maroc, France, USA, Italie, Mexique, Corée, Thaïlande, Liban et Brésil.'),
 el8('p','Tous les niveaux et Service Rush illimité, sans aucune publicité.'),
 el8('small','Chef doré · Meubles Or & Diamant · Pouvoirs sans pub'),
 el8('small',sim?'Simulation gratuite · Aucun paiement':'Achat unique · '+price));
 if(rush){const ad=el8('button','▶ 1 partie après une pub');ad.onclick=()=>dialogResolve('rush');msg.append(ad)}
 try{return await reply}finally{panel.classList.remove('offer')}
}
const singleGame=Symbol('reward');
async function askRush(){
 if(!trial())return start();
 const id=GameState.currentCulture;
 let play=false;
 await guard(async()=>{
  const result=await money.purchase(true);
  if(result==='rush')play=await money.rewarded('rush');else play=money.vip
 });
 if(play&&id===GameState.currentCulture&&['home','over'].includes(state))start(false,0,singleGame)
}
function paywall(j,campaign){
 return guard(async()=>{
  const id=GameState.currentCulture;await money.purchase();
  if(id===GameState.currentCulture&&money.vip){
   if(!campaign&&stageStars(j)||campaign&&(!j||starsAt(j-1)))recipeCard(j,campaign);
   else catalog(campaign)
  }
 })
}

function selectTheme(id){
 const t=CULTURES[id];if(!t||!['home','over'].includes(state))return;
 GameState.currentCulture=id;theme=t;names=t.items;colors=t.colors;dishNames=id==='jp'?japanNames:names;
 lessons=t.recipes;sprites=buildSprites();GameState.saveAndRefreshUI('culture');menus();audioEngine.controls();audioEngine.switchTrack()
}
function world(){
 const grid=$('entries');grid.replaceChildren();$('catalog').hidden=false;$('catalog').scrollTop=0;
 $('heading').textContent='Cuisines du monde';$('intro').textContent=money.vip?'Pass VIP · 10 destinations':'Japon gratuit · Niveau 1 offert dans chaque pays';
 const box=document.createElement('div');box.className='world';grid.append(box);
 for(const id of codes){
  const t=CULTURES[id],locked=t.vip&&!money.vip,btn=document.createElement('button');
  btn.setAttribute('aria-pressed',String(id===GameState.currentCulture));
  const img=preview(id);

  const title=document.createElement('b'),info=document.createElement('small');title.textContent=t.name;
  info.textContent=pointsIn(id)+'/30 ★ · '+(locked?'Niv. 1 gratuit':id===GameState.currentCulture?'En cours':'Accès libre');
  btn.append(img,title,info);box.append(btn);
  btn.onclick=()=>selectTheme(id);
 }
 $('back').onclick=menus
}
$('starsTotal').onclick=passport;
const starsAt=j=>clamp(levelStars(j),0,3);
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const earned=(l,n)=>n<=Math.floor(.75*l.limit)?3:n<=Math.floor(.9*l.limit)?2:1;
function recipeImage(i){
 const img=document.createElement('img');img.alt='';img.src=sprites[i].toDataURL();return img
}
function catalog(campaign){
 const list=$('entries'),total=lessons.filter((l,j)=>stageStars(j)>0).length;
 $('catalog').hidden=false;
 $('heading').textContent=(campaign?'Académie · '+titles[mode]:'Livre de Recettes')+' · '+theme.name;
 $('intro').textContent=campaign?lessons.reduce((t,l,j)=>t+starsAt(j),0)+' / 30 étoiles · 10 étapes':total+' / 10 fiches · Termine les niveaux pour les ouvrir.';
 list.replaceChildren();
 const rows=document.createElement('div');rows.id='lessons';list.append(rows);
 lessons.forEach((l,j)=>{
  const row=document.createElement('button'),n=campaign?starsAt(j):stageStars(j);
  const premium=gated(j);row.disabled=!premium&&(campaign?j>0&&!starsAt(j-1):!n);if(premium)row.className='premium';
  const icon=recipeImage(l.targets[0][0]);
  if(GameState.currentCulture==='jp'&&j===8)icon.src=chirashiIcon();
  row.append(icon);
  const title=document.createElement('b');title.textContent=(j+1)+'. '+l.title;row.append(title);
  const tip=document.createElement('span');tip.textContent=premium?'★ VIP':n?stars(n):row.disabled?'Verrouillé':rules(j).limit+' coups';
  row.append(tip);row.onclick=()=>recipeCard(j,campaign);rows.append(row)
 });
 if(!campaign){
  const button=document.createElement('button');button.textContent='Guide des 11 pièces';button.onclick=guide;rows.append(button)
 }
 $('catalog').scrollTop=0
}
function chirashiIcon(){
 const b=document.createElement('canvas'),old=c;b.width=b.height=180;c=b.getContext('2d');c.scale(1.8,1.8);
 path('M7 43 Q15 96 50 91 Q88 94 93 43Z','#de5346',ink,4);
 oval(50,42,43,20,cream,ink,4);food(4,27,34,19,-.25);food(3,53,24,17,.14);food(2,75,37,17);
 c.translate(50,69);c.scale(.65,.65);face();c=old;return b.toDataURL()
}
function guide(){
 $('heading').textContent='Guide des fusions';$('intro').textContent='Deux pièces identiques créent la suivante.';
 const entries=$('entries');entries.replaceChildren();
 dishNames.forEach((name,i)=>{
  const row=document.createElement('div');row.className='recipe';row.append(recipeImage(i));
  const title=document.createElement('b');title.textContent=name;row.append(title);
  const hint=document.createElement('span');hint.textContent=i?'2 × '+dishNames[i-1]:'Départ';row.append(hint);entries.append(row)
 });$('catalog').scrollTop=0
}
function recipeCard(j,campaign){
 if(gated(j))return paywall(j,campaign); if(campaign?j>0&&!starsAt(j-1):!stageStars(j))return;
 if(!campaign)mode=['merge','sort','match3'].sort((a,b)=>levelStars(j,GameState.currentCulture,GameState.player,b)-levelStars(j,GameState.currentCulture,GameState.player,a))[0];
 const l=lessons[j];$('catalog').hidden=false;$('catalog').scrollTop=0;
 $('heading').textContent=l.title;$('intro').textContent='Fiche '+(j+1)+' / 10   •   '+stars(campaign?starsAt(j):stageStars(j));
 const card=document.createElement('div');card.className='card';
 const entries=$('entries');entries.replaceChildren(card);
 function textLine(tag,value){const el=document.createElement(tag);el.textContent=value;card.append(el)}
  if(mode==='merge'){
 textLine('h3','À créer en '+l.limit+' coups maximum');
 for(const [i,n] of l.targets){
  const row=document.createElement('div');row.className='formula';
  row.append(recipeImage(i-1),' + ',recipeImage(i-1),' → ',recipeImage(i));
  const name=document.createElement('b');name.textContent=n+' × '+dishNames[i];row.append(name);card.append(row)
 }
 textLine('p','Seules les fusions comptent. Chaque ligne indique le nombre de créations à réussir.');
 if(j===9)textLine('p','Déjà dans le bento • '+names[9]+' et '+names[8]);else if(j===(GameState.currentCulture==='jp'?7:8))textLine('p','Déjà dans le bento • '+names[8]);
  }else{
   textLine('h3',rules(j).target+' '+rules(j).goal.toLowerCase());
   for(const g of rules(j).ingredients||[]){
    const row=el8('div',null,'formula');
    row.append(recipeImage(g.tile),el8('b',g.need+' × '+g.name));
    card.append(row)
   }
   textLine('p',rules(j).help);
   textLine('strong',rules(j).limit+' coups maximum');
  }
 textLine('h3','Dans l’assiette');textLine('p',l.ingredients);
 textLine('aside',l.fact);
 textLine('strong','★★★ ≤ '+Math.floor(rules(j).limit*.75)+' coups   ·   ★★ ≤ '+Math.floor(rules(j).limit*.9)+' coups');
 const btn=document.createElement('button');btn.className='primary';btn.textContent=campaign?'Commencer':'Rejouer';btn.onclick=()=>{if(!campaign&&j&&!starsAt(j-1)){catalog(true);return}start(true,j)};card.append(btn);
 const back=document.createElement('button');back.className='link';back.textContent=campaign?'Choix du niveau':'Toutes les fiches';back.onclick=()=>catalog(campaign);card.append(back)
}
$('book').onclick=()=>catalog(false);
for(const button of document.querySelectorAll('[data-game]')){
 button.onclick=()=>{
  if(busy||dialogResolve||session)return;
  mode=button.dataset.game;
  if(mode==='decor')start(!!button.closest('.school'));else if(button.closest('.school'))catalog(true);else askRush()
 }
}
$('back').onclick=()=>{state='home';menus()};
function atResults(){return state==='passed'||state==='over'}
function passed(){finish(true)}
function end(){finish(false)}
function finish(won){
 if(state!=='play'||!session)return;
 state=won?'passed':'over';detachInputs();
 $('powers').hidden=$('pause').hidden=true;
 const p=payout;
 if(won){
  const n=earned(rules(chapter),used),first=!stageStars(chapter);
  const previous=pointsIn(GameState.currentCulture),oldRank=rankIndex(totalStars());
  GameState.stars[GameState.currentCulture][mode][chapter]=Math.max(starsAt(chapter),n);
  GameState.saveAndRefreshUI('stars');
  const notes=[stars(n),used+' coups'];
  if(first)notes.push('Recette débloquée');
  if(previous<30&&pointsIn(GameState.currentCulture)===30)notes.push('Badge '+theme.name);
  if(oldRank<rankIndex(totalStars()))notes.push(ranks[rankIndex(totalStars())]);
  if(chapter===lessons.length-1)notes.push('Diplôme de Sushiman');
  p.notes=notes.join(' · ')
 }else audioEngine.sweep(193,36,.57,.17,0,'triangle');
 settle();renderResults();
 $('results').hidden=false;$('results').scrollTop=0;
 $('results').focus({preventScroll:true});
 if(!won&&!p.lossCounted){
  p.lossCounted=true;
  const losses=read('losses')+1;save('losses',losses);
  if(losses%3===0&&!money.vip)guard(()=>money.showInterstitialAd())
 }
}
function renderResults(){
 const p=payout,won=state==='passed',fmt=n=>n.toLocaleString('fr-FR');
 const i=GameState.campaigns.indexOf(mode),d=GameState.daily;
 const label=titles[mode]+(academy?' · '+lessons[chapter].title:' · '+theme.name);
 $('resultMode').textContent=label;
 $('resultTitle').textContent=won?'Victoire !':'Fin de partie';
 $('results').classList.toggle('victory',won);
 $('roundResult').hidden=!won;$('roundResult').textContent=p.notes||'';
 $('finalScore').textContent=fmt(score);
 $('recordBadge').hidden=score<=p.previous;
 $('endCombo').textContent='×'+session.bestCombo();
 $('endBest').textContent=fmt(Math.max(score,p.previous,read(p.record)));
 $('coinScore').textContent='+'+fmt(p.base);
 $('skillName').textContent=chefSkills[i][3]+' (+'+p.skill+' %)';
 $('coinSkill').textContent='+'+fmt(p.bonus);
 $('rainLine').hidden=!p.rain;$('coinRain').textContent='+'+fmt(p.rain);
 $('doubleLine').hidden=!p.doubled;$('coinDouble').textContent='+'+fmt(p.amount);
 $('coinTotal').textContent='+'+fmt(p.amount*(p.doubled?2:1));
 $('dailyTitle').textContent='Défi '+['Fusion','Tri','Match-3'][i];
 $('dailyCount').textContent=d.count[i]+'/'+d.targets[i]+' '+['fusions','colonnes','bonus'][i];
 $('endProgress').max=d.targets[i];$('endProgress').value=d.count[i];
 const resume=$('resumeRun');
 resume.hidden=won||p.continued;
 resume.textContent='Continuer · '+session.rescueText()+(money.vip?' · VIP':' · ▶ Pub');
 const double=$('double');
 double.disabled=p.doubled||!p.amount;
 double.textContent=p.doubled?'✓ Pièces doublées ×2':'Doubler les pièces '+(money.vip?'· VIP ×2':'🎬 ×2');
 $('resultNext').hidden=!won;
 $('resultNext').textContent=chapter===lessons.length-1?'Livre de recettes':gated(chapter+1)?'Niveau suivant · VIP':'Niveau suivant  ›';
 $('replay').textContent=!academy&&trial()?'REJOUER · ▶ PUB':'REJOUER'
}
async function resumeRun(){
 const p=payout;
 if(state!=='over'||p.continued)return;
 const ad=mode==='sort'?'sortMoves':mode==='merge'?'clean':academy?'moves':'matchTime';
 if(!money.vip&&!await money.rewarded(ad))return;
 if(state!=='over'||payout!==p||p.continued)return;
 session.resume();p.continued=true;state='play';last=performance.now();
 attachInputs();menus()
}
function leaveResults(){
 detachInputs();session.dispose();session=null;state='home';$('results').hidden=true
}
$('resumeRun').onclick=()=>guard(resumeRun);
$('double').onclick=()=>guard(doubleCoins);
$('resultHome').onclick=()=>{
 if(!atResults()||busy||dialogResolve)return;
 leaveResults();menus()
};
$('resultNext').onclick=()=>{
 if(state!=='passed'||busy||dialogResolve)return;
 const final=chapter===lessons.length-1;
 leaveResults();menus();catalog(!final);if(!final)recipeCard(chapter+1,true)
};
$('replay').onclick=async()=>{
 if(!atResults()||busy||dialogResolve)return;
 if(!academy&&trial()){
  let ok=false;
  await guard(async()=>{ok=await money.rewarded('rush')});
  if(!ok||!atResults())return
 }
 if(academy&&gated(chapter)){toast('Ce niveau nécessite le VIP');return}
 leaveResults();start(academy,chapter,singleGame);
 canvas.classList.remove('enter')
};
function frame(t){
 let dt=Math.min(80,Math.max(0,t-last));last=t;
 if(!document.hidden&&state==='play'&&!busy&&!dialogResolve){
  session.update(dt)
 }
 if(session&&!atResults()){
  c.lineJoin=c.lineCap='round';background();
  if(!paper){paper=document.createElement('canvas');paper.width=1080;paper.height=1920;paper.getContext('2d').drawImage(canvas,0,0)}
  session.draw()
 }
 audioEngine.update();requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{last=performance.now();releaseInput();audioEngine.visibility()});
// Une seule session reçoit les événements et les images de l'horloge commune.

const titles={merge:'Fusion',sort:'Tri Bento',match3:'Match-3',decor:'Studio Déco'};
const rules=j=>games[mode].rules?.(j)??lessons[j];
function transition(){
 canvas.classList.remove('enter');
 void canvas.offsetWidth;
 canvas.classList.add('enter')
}
function start(isAcademy=false,level=0,ticket=null){
 if(session||busy||dialogResolve)return;
 if(isAcademy&&gated(level))return paywall(level,true);
 if(mode!=='decor'&&!isAcademy&&trial()&&ticket!==singleGame)return askRush();
 if(isAcademy&&level>0&&!starsAt(level-1))return;
 academy=isAcademy;chapter=level;clock=score=used=extra=0;
 payout=null;if(mode!=='decor')beginPayout();
 audioEngine.enter();
 session=['merge','decor'].includes(mode)?games[mode]():arcade(games[mode]);
 state='play';last=performance.now();
 try{session.start();attachInputs();menus();transition()}
 catch(e){state='home';menus();throw e}
}
function live(){return state==='play'&&!busy&&!dialogResolve&&!document.hidden}
function position(e){
 const b=canvas.getBoundingClientRect();
 return [(e.clientX-b.left)*360/b.width,(e.clientY-b.top)*640/b.height]
}
function releaseInput(){
 if(pointer!==null&&canvas.hasPointerCapture(pointer))canvas.releasePointerCapture(pointer);
 pointer=null
}
function detachInputs(){
 releaseInput();
 canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=null;
 canvas.onlostpointercapture=canvas.onpointercancel=null;
 window.onkeydown=null
}
function attachInputs(){
 detachInputs();
 canvas.onpointerdown=e=>{
 if(!live()||pointer!==null||e.button!==0)return;
 if(session.down)return session.down(e);
 pointer=e.pointerId;canvas.setPointerCapture(pointer);
 session.tap(...position(e))
};
canvas.onpointermove=e=>{if(live())session.drag?.(e)};
canvas.onpointerup=e=>{
 if(e.pointerId!==pointer)return;
 if(live())session.up?.(e);
 pointer=null
};
canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(e.pointerId===pointer)pointer=null};
window.onkeydown=e=>{
 if(!live()||e.target.closest?.('button:focus-visible'))return;
 if(e.key==='Escape')$('pause').click();else session.key?.(e)
};
}
// Contrat des jeux à grille : règles, rendu, action et progression.
function arcade(factory){
 const spec=rules(chapter),record='rush.'+GameState.player+'.'+GameState.currentCulture+'.'+mode;
 let time=60000,done=0,flash='',until=0,streak=0,maxCombo=0;
 const round=factory(spec);
 time=round.time??time;
 const rushSort=mode==='sort'&&!academy;
 const limited=academy||rushSort;
 const help=rushSort?spec.help+' '+spec.rushHelp:spec.help;
 const remaining=()=>Math.max(0,(rushSort?round.moves:spec.limit)+extra-used);
 function resume(){
  if(mode==='sort')extra+=10;
  else if(academy)extra+=5;
  else time+=15000;
  until=0;audioEngine.bubble()
 }
 function apply(action){
  if(!action)return;
  if(action.penalty){
   time=Math.max(0,time-action.penalty);
   flash='−2 s';until=clock+800;
   if(!time)end();
   return
  }
  if(action.recount!==undefined){
   if(academy)done=action.recount;
   streak=0;if(action.restart){used=extra=score=maxCombo=0}
   until=0;return
  }
  // Débiter le déplacement et créditer la colonne avant de tester la défaite.
  // Une réserve épuisée ne laisse pas de dette après la publicité.
  used+=limited?Math.min(remaining(),action.cost??1):1;
  if(rushSort)extra+=action.rewardMoves??0;
  if(mode==='sort')streak=action.cost===1?streak+1:0;
  maxCombo=Math.max(maxCombo,mode==='sort'?streak:action.combo||0);
  const gain=action.count;
  done=action.total??(done+gain);
  score+=action.points??(gain*50);
  if(!academy){
   if(action.time)time=action.resetTime?action.time:time+action.time;
   if(score>read(record))save(record,score)
  }
  if(gain||action.chime)audioEngine.ding();else audioEngine.drop();
  flash=action.message??(gain?'+'+gain*50:'Essaie encore');until=clock+740;
  if(academy&&done>=spec.target){
   if(mode==='sort')score=done*250;
   audioEngine.voice('happy');passed()
  }else if(limited&&remaining()<=0)end()
 }
 function tap(x,y){apply(round.tap(x,y))}
 function draw(){
  rect(9,10,233,62,15,cream);
  label(titles[mode]+' · '+theme.name,125,27,15,ink,0,215);
  label(academy&&mode==='sort'?'Étape '+(chapter+1):score+' pts',62,52,16);
  label(limited?remaining()+(remaining()===1?' coup':' coups'):Math.ceil(time/1000)+' s',175,52,17,(limited?remaining()<=4:time<5000)?red:green,0,112);
  if(round.hud)round.hud(done,limited?remaining():time);else{
  label(academy?lessons[chapter].title:'Service Rush · Record '+read(record),180,104,21,ink,0,325);
  label(academy?spec.goal+'  '+done+'/'+spec.target:spec.rush,180,134,15,green,0,320);
  rect(20,152,320,10,5,'#edd3a8',null);
  const fraction=academy?Math.min(1,done/spec.target):time/60000;
  if(fraction>0)rect(20,152,320*fraction,10,5,green,null);
  }
  round.draw();
  const info=clock<until&&flash;
  if(mode==='sort')label(info||round.hint?.()||spec.hint,180,609,15,info?'#a43d22':ink,0,320);
  else{
   label(info||round.hint?.()||spec.hint,180,568,17,info?'#ae442b':ink,0,330);
   label(academy?'Étape '+(chapter+1)+' / 10':'Arcade · 60 secondes',180,607,13,green)
  }
 }
 return {
  start(){canvas.setAttribute('aria-label',help)},
  update(dt){
   clock+=dt;
   if(!limited&&(time=Math.max(0,time-dt))===0){end();return}
   round.update?.(dt)
  },
  resume,bestCombo:()=>maxCombo,
  rescueText:()=>mode==='sort'?'+10 mouvements':academy?'+5 coups':'+15 s',
  debugEvent:round.debugEvent,
  down:round.down?e=>{
   pointer=e.pointerId;canvas.setPointerCapture(pointer);
   round.down(...position(e))
  }:null,
  up:round.up?e=>apply(round.up(...position(e))):null,
  draw,tap,help:()=>help,audio:()=>({tension:(limited?remaining()<=3:time<4000)||!!round.tension?.()}),
  result:()=>titles[mode]+' · Record '+read(record),
  dispose(){canvas.setAttribute('aria-label','Glisse pour viser, relâche pour jouer.')}
 }
}

let storageWarning=false;
GameState.refresh=reason=>{
 if(!GameState.storageOK&&!storageWarning){storageWarning=true;toast('Espace indisponible · progression temporaire')}
 if(atResults()){renderResults();return}
 if(state==='home'){
  if($('catalog').classList.contains('questOpen')){dashboard();return}
  if(theme!==CULTURES[GameState.currentCulture]){selectTheme(GameState.currentCulture);return}
  if(reason!=='culture'&&$('catalog').hidden)menus()
 }
};
selectTheme(GameState.currentCulture);requestAnimationFrame(frame);
if(sim||GameState.testing)money.init();else {let booted=false;const boot=()=>{if(!booted&&window.CdvPurchase){booted=true;money.init()}};document.addEventListener('deviceready',()=>setTimeout(boot,100));window.addEventListener('load',()=>setTimeout(boot,500));setTimeout(()=>{if(!booted){booted=true;money.init()}},3500)}

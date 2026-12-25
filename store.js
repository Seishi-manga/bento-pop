'use strict';
// Mettre live à true après configuration du manifeste et de Google Play.
const CFG={live:false,reward:'REMPLACER_REWARDED',inter:'REMPLACER_INTERSTITIAL',sku:'remove_ads'};
const native=!!window.Capacitor?.isNativePlatform?.(),sim=!native||!CFG.live;
GameState.useSimulation(sim);
const MonetizationManager={
 get vip(){return this.isAdFree},
 get patienceBonus(){return this.vip?5000:0},
 get cooldown(){return this.vip?15000:0},
 async unlockPower(j){
  if(this.vip||free[j])return true;
  if(!sim&&!await modal('Regarder une publicité pour utiliser ce pouvoir ?','Voir la pub','Annuler'))return false;
  return this.rewarded()
 },
 get isAdFree(){return GameState.isAdFree},
 ad:null,store:null,
 set(v){
  GameState.isAdFree=v;
  GameState.saveAndRefreshUI();
  if(state==='play'){menus();session?.refresh?.()}
 },
 async init(){
 if(sim||GameState.testing)return;
 const P=window.CdvPurchase;
 if(P){try{
 const s=this.store=P.store;this.platform=P.Platform.GOOGLE_PLAY;
 s.register([{id:CFG.sku,type:P.ProductType.NON_CONSUMABLE,platform:this.platform}]);
 s.when().approved(t=>{if(t.products.some(p=>p.id===CFG.sku)){this.set(true);t.finish()}})
 .productUpdated(p=>{if(p.id===CFG.sku){this.price=p.pricing?.price;if(state==='home'||state==='over')updateVipLabel()}});
 s.error(e=>toast(e.message||'Achat indisponible'));
 const errors=await s.initialize([this.platform]);if(!errors?.length)this.set(s.owned(CFG.sku))
 }catch(e){console.warn(e)}}
 },
 async ads(){
 if(this.ad)return this.ad;
 const ad=window.Capacitor?.Plugins?.AdMob;if(!ad)throw Error('AdMob absent');
 if(!this.initialized){await ad.initialize();this.initialized=true}
 let info=await ad.requestConsentInfo();
 if(info.isConsentFormAvailable&&info.status==='REQUIRED')info=await ad.showConsentForm();
 this.privacy=info.privacyOptionsRequirementStatus==='REQUIRED';menus();if(!info.canRequestAds)throw Error('Publicité indisponible');
 return this.ad=ad
 },
 async purchase(rush=false){
 const action=await offerDialog(rush);
 if(action!==true)return action;
 if(sim||GameState.testing){this.set(true);return}
 let offer=this.store?.get(CFG.sku,this.platform)?.getOffer();
 if(!offer)return toast('Produit Google Play indisponible');
 let err=await offer.order();if(err)toast(err.message)
 },
 async restore(){
 if(sim||GameState.testing){if(await modal('Mode test\nRéinitialiser l’achat simulé ?','Réinitialiser','Retour'))this.set(false);return}
 if(!this.store)return toast('Google Play indisponible');
 let e=await this.store.restorePurchases();if(e)return toast(e.message);
 this.set(this.store.owned(CFG.sku));toast(this.isAdFree?'Achat restauré':'Aucun achat trouvé')
 },
 async rewarded(rescue=false,probe=false){
 if(DEBUG_MODE&&probe)return modal('Publicité récompensée • Diagnostic\nSimulation sans facturation','Recevoir 100 pièces','Annuler',2);
 if(this.vip)return true;
 if(sim||GameState.testing)return modal('Publicité récompensée • Test\n'+(rescue==='chest'?'Coffre Ultime · 2 000 pièces et 4 étoiles':rescue==='decor'?'Or & Diamant · cette zone uniquement':rescue==='coins'?'Doubler les pièces':rescue==='rush'?'1 partie Service Rush · '+theme.name:rescue==='matchTime'?'+15 secondes · Match-3':rescue==='clean'?'Nettoyage du bento':rescue==='sortMoves'?'+10 mouvements · Tri Bento':rescue==='moves'?'+5 coups':rescue?'Seconde chance':'Une utilisation supplémentaire'),rescue?'Continuer':'Utiliser','Annuler',3);
 let ad=await this.ads();await ad.prepareRewardVideoAd({adId:CFG.reward,isTesting:false});
 let reward=await ad.showRewardVideoAd();return Number(reward?.amount)>0
 },
 async showInterstitialAd(probe=false){
 if(DEBUG_MODE&&probe)return modal('Publicité interstitielle • Diagnostic\nSimulation sans facturation','Fermer','',2);
 if(this.isAdFree)return;
 if(sim||GameState.testing)return modal('Publicité interstitielle • Test','Fermer','',2);
 let ad=await this.ads();await ad.prepareInterstitial({adId:CFG.inter,isTesting:false});await ad.showInterstitial()
 }
};
const money=MonetizationManager;
const chefSkills=[
 ['merge','🔪','Fusion','Couteau de Maître',10,'% de points par fusion'],
 ['sort','🥢','Tri','Baguettes Éclair',1,'coup par colonne en Rush'],
 ['match3','🔥','Match-3','Wok Explosif',15,'% de charge du Coup de Feu'],
 ['decor','✨','Studio','Charisme Étoilé',20,'% sur les pourboires']
];
function persist(){GameState.saveAndRefreshUI('wallet')}
function wallet(id=GameState.player){return GameState.profile(id)}
let payout=null,shownDay='';
function coinLabel(node){
 const [before,after]=node.textContent.split('🪙');
 if(after===undefined)return;
 const coin=$('bank').firstElementChild.cloneNode(true);
 coin.classList.add('chefCoin');
 node.setAttribute('aria-label',before+'pièces'+after);
 node.replaceChildren(before,coin,after)
}
function panelCards(quests=false){
 const panel=$('catalog'),list=el8('div',null,'chefCards');
 panel.classList.toggle('shopOpen',!quests);panel.classList.toggle('questOpen',quests);
 panel.hidden=false;$('entries').replaceChildren(list);
 $('heading').textContent=quests?'DÉFIS QUOTIDIENS':'COMPÉTENCES DU CHEF';
 $('intro').textContent=players[GameState.player]+' · '+GameState.coins.toLocaleString('fr-FR')+' 🪙'+(quests?' · Retour à zéro à minuit':'');
 coinLabel($('intro'));return list
}
function chefCard(list,icon,mode,name,desc,value,max,caption){
 const card=el8('div',null,'chefCard'),meter=el8('progress'),btn=el8('button',caption);
 meter.max=max;meter.value=value;meter.setAttribute('aria-label',mode+' '+value+'/'+max);
 card.append(el8('span',mode,'modeName'),el8('span',icon,'emblem'),el8('b',name),el8('span',desc,'detail'),meter,btn);
 coinLabel(btn);list.append(card);return btn
}
function shop(){
 const list=panelCards();
 for(const [key,icon,mode,name,step,unit] of chefSkills){
  const n=GameState.skills[key],price=GameState.skillCost(n);
  const b=chefCard(list,icon,mode+' · '+n+'/10',name,'+'+(step*n)+' '+unit,n,10,
   n===10?'Niv. max.':'Niv. '+(n+1)+' · '+price+' 🪙');
  b.disabled=n===10||GameState.coins<price;
  b.setAttribute('aria-label',name+' · '+(b.getAttribute('aria-label')||b.textContent));
  b.onclick=()=>{
   if(!GameState.buySkill(key,n))return;
   audioEngine.impact();dashboard();shop()
  }
 }
}
function questsPanel(d){
 const list=panelCards(true),[a,b,c]=d.targets;
 const names=['Réaliser '+a+' fusions','Compléter '+b+' colonnes','Créer '+c+' bonus de grille','Changer ou rénover un élément'];
 chefSkills.forEach(([,icon,mode],i)=>{
  const n=d.count[i],max=d.targets[i],done=d.taken[i],ready=n===max;
  const btn=chefCard(list,icon,mode,names[i],n+' / '+max,n,max,done?'✓ Reçu':ready?'Réclamer +250 🪙':'+250 🪙');
  btn.disabled=done||!ready;btn.classList.toggle('claim',!btn.disabled);
  btn.onclick=()=>{
   if(GameState.claimQuest(d,i)){audioEngine.bubble();toast('+250 pièces')}
   dashboard()
  }
 });
 const box=el8('div',null,'chest'),can=d.taken.every(Boolean);
 box.append(el8('b','🎁 Coffre Ultime'),el8('span',d.chest?'✓ Coffre ouvert':'+1 000 🪙  et  +2 ⭐ de rénovation'));
 coinLabel(box.lastElementChild);
 if(!d.chest){
  const normal=el8('button',can?'Ouvrir le coffre':'Réclame les 4 récompenses');
  normal.disabled=!can;box.append(normal);
  normal.onclick=()=>guard(()=>openChest(d,false));
  if(can){
   const doubled=el8('button',money.vip?'Doubler · VIP':'Doubler via une pub','rewardAd');
   doubled.onclick=()=>guard(()=>openChest(d,true));box.append(doubled)
  }
 }
 $('entries').append(box)
}
async function openChest(d,double){
 if(d!==GameState.daily||d.chest||!d.taken.every(Boolean))return;
 if(double&&!await money.rewarded('chest'))return;
 if(GameState.claimChest(d,double)){
  audioEngine.ding();toast(double?'+2 000 pièces  +4 ⭐':'+1 000 pièces  +2 ⭐')
 }
 dashboard()
}
// La reprise conserve le même décompte. Seule la différence est créditée.
// Les pièces de Pluie d’or sont déjà versées pendant la partie.
function beginPayout(){
 const record=(academy?'academy.':'rush.')+GameState.player+'.'+GameState.currentCulture+'.'+mode;
 payout={owner:GameState.player,record,previous:read(record),paid:0,doubled:false,continued:false,
  lossCounted:false,skill:GameState.skills[mode]||0}
}
function settle(){
 const p=payout;
 p.base=Math.floor(score/10);
 p.bonus=Math.floor(p.base*p.skill/100);
 p.rain=session.rainCoins?.()||0;
 p.amount=p.base+p.bonus+p.rain;
 const due=p.amount*(p.doubled?2:1)-p.rain;
 if(due>p.paid){
  GameState.coins+=due-p.paid;p.paid=due;persist()
 }
 if(score>read(p.record))save(p.record,score)
}
async function doubleCoins(){
 const p=payout;
 if(!atResults()||p.doubled||!p.amount)return;
 if(!money.vip&&!await money.rewarded('coins'))return;
 if(payout!==p||!atResults()||p.doubled)return;
 p.doubled=true;settle();renderResults();audioEngine.ding()
}
function dashboard(){
 const w=wallet(),d=GameState.daily;shownDay=d.day;
 const value=w.coins.toLocaleString('fr-FR');
 $('bank').lastElementChild.textContent=w.coins>=100000?Intl.NumberFormat('fr-FR',{notation:'compact',maximumFractionDigits:1}).format(w.coins):value;
 $('bank').setAttribute('aria-label',value+' pièces · Défis quotidiens');
 const button=$('quests'),taken=d.taken.filter(Boolean).length;
 button.hidden=false;
 button.textContent='📋 Défis ('+taken+'/4)';
 const ready=d.targets.some((n,i)=>d.count[i]===n&&!d.taken[i])||taken===4&&!d.chest;
 button.classList.toggle('ready',ready);
 button.setAttribute('aria-label',button.textContent+(ready?' · Récompense disponible':''));
 if($('catalog').classList.contains('questOpen'))questsPanel(d);
}
$('workshop').onclick=()=>{shop();$('catalog').scrollTop=0};
$('quests').onclick=$('bank').onclick=()=>{questsPanel(GameState.daily);$('catalog').scrollTop=0};
function checkDay(){
 if(atResults()){renderResults();return}
 if(state==='home'&&shownDay!==new Date().toDateString())dashboard()
}
setInterval(checkDay,15000);
document.addEventListener('visibilitychange',checkDay);

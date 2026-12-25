'use strict';
if(DEBUG_MODE){
 const find=id=>document.getElementById(id);
 const panel=find('testPanel'),report=find('report'),button=find('testOpen');
 const note=msg=>find('testNote').textContent=msg;
 function summary(){
  find('testSummary').textContent=(GameState.testing?'Copie de test':'Partie normale')+' · '+GameState.coins+' pièces · '+GameState.availableStars()+' ★';
  find('fakeVip').textContent='Simuler achat VIP · '+(GameState.isAdFree?'ON':'OFF');
  find('resetTest').hidden=!GameState.testing;
  button.classList.toggle('sandbox',GameState.testing);
  button.textContent=GameState.testing?'🛠️ TEST •':'🛠️ TEST'
 }
 function open(){
  summary();panel.showModal()
 }
 button.hidden=false;
 button.onclick=open;
 find('testClose').onclick=()=>panel.close();
 function check(name,fn){
  const row=document.createElement('div');
  try{
   if(!fn())throw Error('absent ou incomplet');
   row.textContent='✅ OK · '+name;row.className='ok'
  }catch(e){
   row.textContent='❌ Erreur · '+name+' · '+e.message;row.className='err'
  }
  report.append(row)
 }
 function audit(){
  const startAt=performance.now();
  report.replaceChildren();
  const functions=(obj,keys)=>keys.every(k=>typeof obj[k]==='function');
  check('GameState et stockage',()=>GameState.saveAndRefreshUI()&&Number.isFinite(GameState.coins)&&Number.isFinite(GameState.availableStars()));
  for(const [id,title] of Object.entries({merge:'Merge',sort:'Sort',match3:'Match3',decor:'Decor'})){
   check(title,()=>{
    if(typeof games[id]!=='function')return false;
    if(id==='sort'||id==='match3'){
     for(let j=0;j<10;j++){
      const rules=games[id].rules(j);
      if(!rules?.limit||!functions(games[id](rules),['tap','hud','draw']))return false
     }
     return true
    }
    const test=games[id]();
    return functions(test,['start','update','draw','dispose','audio','help'])
   })
  }
  check('10 cuisines · 110 plats · 100 recettes',()=>{
   for(const id of GameState.countries){
    const t=CULTURES[id];
    if(!t?.name||t.items.length!==11||!t.items.every(Boolean)||t.recipes.length!==10||
     !t.recipes.every(r=>r?.title&&r.ingredients&&r.fact&&r.targets?.length)||!timbres[id]||!kitchens[id])
     throw Error(id)
   }
   return new Set(GameState.countries).size===10&&sprites.length===11
  });
  check('CulturalAudioEngine',()=>{
   CulturalAudioEngine.init();
   return functions(CulturalAudioEngine,['switchTrack','update','ding','voice'])&&!!CulturalAudioEngine.ctx&&CulturalAudioEngine.ctx.state!=='closed'
  });
  check('MonetizationManager',()=>functions(MonetizationManager,['init','purchase','rewarded','showInterstitialAd'])&&typeof money.vip==='boolean');
  check('Menu sans partie active',()=>!session&&pointer===null&&!window.onkeydown&&
   ['pointerdown','pointerup','pointermove','pointercancel','lostpointercapture'].every(e=>!canvas['on'+e])&&
   ['shake','sticks','tea'].every(id=>!$(id).onclick));
  check('Chargement JavaScript',()=>{if(bootErrors.length)throw Error(bootErrors.join(' / '));return true});
  note('Contrôles en '+Math.ceil(performance.now()-startAt)+' ms · '+(report.querySelector('.err')?'Erreur détectée':'Tout est prêt'))
 }
 find('audit').onclick=audit;
 function cheat(id,action){
  find(id).onclick=async()=>{
   try{
    if(session||busy||dialogResolve)return;
    GameState.beginTest();
    await action();summary()
   }catch(e){note('Erreur · '+e.message);if(!panel.open)open()}
  }
 }
 cheat('giveCoins',()=>{GameState.coins+=5000;GameState.saveAndRefreshUI();note('+5000 pièces dans la copie')});
 cheat('giveStars',()=>{GameState.profile().starBonus+=50;GameState.saveAndRefreshUI();note('+50 étoiles dépensables · passeport inchangé')});
 cheat('fakeVip',()=>{money.set(!GameState.isAdFree);note('VIP simulé · aucun achat réel')});
 for(const [i,id] of ['pressTest','moldTest','quakeTest','goldTest'].entries()){
  cheat(id,()=>{
   panel.close();mode='merge';start(false,0,singleGame);
   session.debugCrisis(i)
  })
 }
 for(const kind of ['joker','fire']){
  cheat(kind+'Sort',()=>{
   panel.close();mode='sort';start(false,0,singleGame);
   session.debugEvent(kind)
  })
 }
 for(const type of ['duo','rain']){
  cheat(type+'Match',()=>{
   panel.close();mode='match3';start(false,0,singleGame);
   session.debugEvent(type)
  })
 }
 for(const [i,id] of ['interTest','rewardTest'].entries()){
  cheat(id,async()=>{
   panel.close();
   const ok=i?await money.rewarded(false,true):await money.showInterstitialAd(true);
   if(ok&&i){GameState.coins+=100;GameState.saveAndRefreshUI()}
   note(ok?(i?'Récompense reçue · +100 pièces':'Interstitielle terminée'):'Annulée · aucune récompense');
   open()
  })
 }
 find('resetTest').onclick=()=>GameState.resetTest();
 summary()
}

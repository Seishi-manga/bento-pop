'use strict';
// Une seule horloge Web Audio. Les entrées sont dans l'ordre des destinations.
// Domaine public. J. S. Bach, Das wohltemperierte Klavier I, BWV 846/1.
// Prélude en do majeur, mesures 1 à 19, manuscrit de 1722, première page.
// https://commons.wikimedia.org/wiki/File:Bach-wtc1-prelude1-ms.jpg
// Lecture du dessin de doubles croches répété deux fois par mesure.
// Chaque ligne contient les cinq hauteurs écrites, do central = 60.
const BWV846=[
 [60,64,67,72,76],[60,62,69,74,77],[59,62,67,74,77],[60,64,67,72,76],
 [60,64,69,76,81],[60,62,66,69,74],[59,62,67,74,79],[59,60,64,67,72],
 [57,60,64,67,72],[50,57,62,66,72],[55,59,62,67,71],[55,58,64,67,73],
 [53,57,62,69,74],[53,56,62,65,71],[52,55,60,67,72],[52,53,57,60,65],
 [50,53,57,60,65],[43,50,55,59,65],[48,52,55,60,64]
];
const figures846=[0,1,2,3,4,2,3,4];
// Couleurs instrumentales du même extrait : attaque, décroissance, spectre.
const timbres={
 jp:[.006,.47,[1,.43,.22,.11,.08,.04,.03]],
 ma:[.009,.42,[1,.65,.32,.13,.06,.025]],
 fr:[.027,.69,[1,.44,.28,.18,.11,.061]],
 us:[.017,.54,[1,.04,.21,.03,.067]],
 it:[.005,.34,[1,.53,.26,.18,.11,.09,.04,.03]],
 mx:[.008,.46,[1,.59,.22,.14,.08]],
 kr:[.012,.51,[1,.32,.21,.08,.04,.05]],
 th:[.005,.32,[1,.08,.027,.19,.018]],
 lb:[.006,.49,[1,.5,.38,.16,.135,.066,.05]],
 br:[.015,.56,[1,.42,.13,.05,.024]]
};

const kitchens={
 jp:['Japon','i ra sha i','ya ta','koto'],
 ma:['Maroc','mar ha ba','wa hu','oud'],
 fr:['France','bon jur','wu hu','accordéon'],
 us:['USA','he lo','wu hu','synthé rétro'],
 it:['Italie','cha o','bra vo','mandoline'],
 mx:['Mexique','o la','bra vo','guitare'],
 kr:['Corée','an nyoŋ','a sa','gayageum'],
 th:['Thaïlande','sa wat di','ye','ranat'],
 lb:['Liban','mar ha ba','ya la','qanun'],
 br:['Brésil','o la','e ba','guitare douce']
};
const vowels={a:[870,1420,2840],e:[575,2030,2870],i:[340,2440,3200],o:[515,900,2530],u:[360,820,2400],m:[285,970,2050]};
const CulturalAudioEngine={
 ctx:null,music:!!read('music',1),effects:!!read('effects',read('sound',1)),
 bpm:95,selected:null,noise:null,step846:0,nextAt:0,volume:-1,
 combo:0,lastMerge:-Infinity,beatAt:0,lastTime:0,nextWarning:0,activeEvent:null,
 init(){
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC||document.hidden)return;
  if(!this.ctx){
   try{
    const a=this.ctx=new AC(),limit=a.createDynamicsCompressor();
    limit.threshold.value=-14;limit.ratio.value=5;limit.attack.value=.004;limit.release.value=.15;
    limit.connect(a.destination);
    this.fx=a.createGain();this.bgm=a.createGain();this.fx.connect(limit);this.bgm.connect(limit);
    this.fx.gain.value=this.effects?.79:0;this.bgm.gain.value=0;
    this.room=a.createBiquadFilter();this.room.type='lowpass';this.room.frequency.value=3750;
    this.room.connect(this.bgm);
    const space=a.createDelay(.3),wet=a.createGain();
    space.delayTime.value=.086;wet.gain.value=.105;
    this.room.connect(space).connect(wet).connect(this.bgm);
    this.switchTrack();this.timer=setInterval(()=>this.sequence(),36);
    a.onstatechange=()=>{if(a.state==='running')this.sequence()};
    this.noise=a.createBuffer(1,a.sampleRate,a.sampleRate);
    const samples=this.noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
   }catch{this.ctx=null;return}
  }
  if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
  this.sequence();
 },
 switchTrack(){
  if(!this.ctx||this.selected===GameState.currentCulture)return;
  const a=this.ctx,parts=timbres[GameState.currentCulture][2];
  this.tone=a.createPeriodicWave(new Float32Array(parts.length+1),Float32Array.from([0,...parts]));
  this.selected=GameState.currentCulture
 },
 note(at,step,seconds){
  const a=this.ctx,voice=figures846[step%8],key=BWV846[Math.floor(step/16)][voice];
  const [attack,decay]=timbres[this.selected];
  const osc=a.createOscillator(),amp=a.createGain();
  osc.setPeriodicWave(this.tone);
  osc.frequency.value=440*2**((key-69)/12);
  const duration=seconds*(voice===0?8:voice===1?7:1);
  const peak=(voice===0?.34:voice===1?.26:.235)*Math.min(1,Math.pow(440/osc.frequency.value,.43));
  const stop=at+duration+.17;
  amp.gain.setValueAtTime(.00001,at);
  amp.gain.exponentialRampToValueAtTime(peak,at+attack);
  amp.gain.exponentialRampToValueAtTime(peak*Math.exp(-duration/decay),at+duration);
  amp.gain.exponentialRampToValueAtTime(.00001,stop);
  osc.connect(amp).connect(this.room);
  osc.onended=()=>{osc.disconnect();amp.disconnect()};
  osc.start(at);osc.stop(stop+.01)
 },
 sequence(){
  const a=this.ctx;if(!a||a.state!=='running'||document.hidden)return;
  const t=a.currentTime,paused=!!dialogResolve||busy;
  const level=(!this.music||paused)?0:state==='play'?.43:.34;
  if(this.volume!==level){
   this.volume=level;this.bgm.gain.setTargetAtTime(level,t,level?.048:.012)
  }
  if(!level){this.nextAt=0;return}
  this.switchTrack();
  // L'horloge audio continue entre deux images. Pas de rafale après la veille.
  if(this.nextAt<t)this.nextAt=t+.018;
  while(this.nextAt<t+.145){
   const seconds=15/this.bpm;
   this.note(this.nextAt,this.step846,seconds);
   this.nextAt+=seconds;this.step846=(this.step846+1)%(16*BWV846.length)
  }
 },
 controls(){
  for(const [id,title,on] of [['sound','Effets et voix',this.effects],['music','Musique · Bach BWV 846 · '+kitchens[GameState.currentCulture][3],this.music]]){
   const b=$(id);b.setAttribute('aria-pressed',String(on));
   b.title=title+' · '+(on?'ON':'OFF');b.setAttribute('aria-label',b.title)
  }
 },
 toggle(which){
  this.init();if(!this.ctx)return toast('Web Audio indisponible');
  this[which]=!this[which];save(which,this[which]);this.controls();
  if(which==='effects'){
   this.fx.gain.setTargetAtTime(this.effects?.79:0,this.ctx.currentTime,.009);
   if(this.effects)this.drop()
  }else this.sequence()
 },

 // Un événement sonore se termine tout seul, même si le jeu change d'écran.
 play(node,at,length,volume,attack=.005){
  const g=this.ctx.createGain();g.gain.setValueAtTime(.00001,at);
  g.gain.linearRampToValueAtTime(volume,at+attack);g.gain.exponentialRampToValueAtTime(.00001,at+length);
  node.connect(g).connect(this.fx);return g
 },
 sweep(from,to,seconds,volume,delay=0,shape='sine',attack=.005){
  if(!this.effects||!this.ctx)return;
  const a=this.ctx,t=a.currentTime+delay,o=a.createOscillator();o.type=shape;
  o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+seconds*.86);
  const g=this.play(o,t,seconds,volume,attack);
  o.onended=()=>{o.disconnect();g.disconnect()};o.start(t);o.stop(t+seconds)
 },
 hiss(hz,q,dur,vol,delay=0,endHz=hz,attack=.004){
  if(!this.effects||!this.ctx)return;
  const a=this.ctx,t=a.currentTime+delay,src=a.createBufferSource(),f=a.createBiquadFilter();
  src.buffer=this.noise;src.loop=true;f.type='bandpass';f.Q.value=q;
  f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(endHz,t+dur);
  src.connect(f);const g=this.play(f,t,dur,vol,attack);
  src.onended=()=>{src.disconnect();f.disconnect();g.disconnect()};
  src.start(t,Math.random()*.7);src.stop(t+dur)
 },
 drop(){
  this.hiss(2700,1.3,.053,.34);this.sweep(620,144,.092,.23,0,'triangle');
  this.hiss(670,3,.12,.43,.01,355);
  if(['kr','mx','th','br','us'].includes(GameState.currentCulture))this.hiss(4300,.68,.26,.073,.04,6600)
 },
 ding(){
  const now=clock;
  this.combo=now-this.lastMerge<3000?Math.min(9,this.combo+1):0;this.lastMerge=now;
  const partial=1460+this.combo*128;
  this.hiss(4200,2,.04,.16);this.sweep(985,981,.49,.108);
  this.sweep(2610,2590,.24,.033);this.sweep(partial,partial*.997,.56,.075,.074,'sine',.009)
 },
 impact(){this.hiss(980,.66,.82,.22,0,3500,.058);this.sweep(165,33,.63,.31)},
 bubble(){
  this.sweep(136,554,.17,.22,0,'sine',.045);this.hiss(590,3,.19,.15,0,1160);
  this.sweep(94,366,.24,.22,.115,'sine',.06)
 },
 press(){
  this.hiss(315,4,.79,.53,0,90,.105);this.sweep(114,52,.65,.085,0,'sawtooth',.09);
  this.sweep(610,764,.43,.061,.17,'sine',.073)
 },
 heart(){
  this.sweep(105,44,.143,.26,0,'sine',.012);this.sweep(89,39,.154,.17,.132,'sine',.014)
 },
 // Voix stylisées. Une source glottique traverse trois résonateurs par syllabe.
 syllable(token,delay,pitch,end,len,angry){
  const a=this.ctx,at=a.currentTime+delay,first=token[0];
  const vowel=[...token].find(ch=>vowels[ch]&&ch!=='m')||'m';
  const consonant=first!==vowel;
  if('shjc'.includes(first))this.hiss(first==='s'?6000:3500,.9,.085,.16,delay,4200);
  if('tbdr'.includes(first))this.hiss(1800,1.3,.04,.17,delay,920);
  const t=at+(consonant?.026:0),o=a.createOscillator(),gain=a.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(pitch,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
  const filters=vowels[vowel].map((freq,j)=>{
   const f=a.createBiquadFilter(),amp=a.createGain();f.type='bandpass';f.Q.value=[4,6,8][j];
   const target=freq*(angry?.8:1.13);
   f.frequency.setValueAtTime(consonant?vowels.m[j]:target,t);f.frequency.linearRampToValueAtTime(target,t+.035);
   if(token.endsWith('n')||token.endsWith('ŋ')||angry)f.frequency.linearRampToValueAtTime(vowels.m[j],t+len);
   amp.gain.value=[1,.72,.44][j];o.connect(f).connect(amp).connect(gain);return [f,amp]
  });
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(angry?.42:.34,t+.017);
  gain.gain.linearRampToValueAtTime(.27,t+len*.71);gain.gain.linearRampToValueAtTime(0,t+len);
  gain.connect(this.fx);o.onended=()=>{o.disconnect();gain.disconnect();for(const pair of filters)for(const n of pair)n.disconnect()};
  o.start(t);o.stop(t+len)
 },
 voice(kind,animal=0){
  if(!this.ctx||!this.effects||document.hidden)return;
  if(kind==='angry'){
   this.syllable('hm',0,166,81,.215,true);this.hiss(1400,.7,.14,.27,.15,470);return
  }
  const happy=kind==='happy',words=kitchens[GameState.currentCulture][happy?2:1].split(' ');
  let offset=happy?.138:.08;
  const base=(happy?386:312)+15*animal;
  words.forEach((unit,i)=>{
   const last=i===words.length-1,duration=last?.187:.108;
   const start=base*(1+.09*Math.sin(i*3+.4)),finish=base*(last?(happy?1.32:1.17):.94);
   this.syllable(unit,offset,start,finish,duration,false);offset+=duration+.024
  })
 },
 enter(){
  this.init();this.lastMerge=-Infinity;this.combo=0;this.bpm=95;this.activeEvent=null;
  this.beatAt=0;this.lastTime=0
 },
 update(){
  const a=this.ctx;if(!a||document.hidden||a.state!=='running')return;
  const t=a.currentTime;if(t-this.lastTime<.026)return;
  const dt=Math.min(.09,t-this.lastTime);this.lastTime=t;
  const playing=state==='play'&&!dialogResolve&&!busy;
  const {tension,crisis}=playing ? session.audio() : {};
  const target=tension?135:95;
  this.bpm=clamp(this.bpm+clamp(target-this.bpm,-dt*14,dt*22),95,135);
  this.sequence();

  if(!playing){this.beatAt=0;return}
  if(tension&&t>=this.beatAt){this.heart();this.beatAt=t+60/this.bpm}
  if(!tension)this.beatAt=0;
  if(this.activeEvent!==crisis){this.activeEvent=crisis;this.nextWarning=0}
  if(crisis&&t>=this.nextWarning){
   if(crisis.kind===0)this.press();
   if(crisis.kind===1&&crisis.target&&!crisis.target.dead)this.bubble();
   this.nextWarning=t+(crisis.kind===0?2.45:1.66)
  }
 },
 visibility(){
  if(!this.ctx)return;
  if(document.hidden){this.nextAt=0;this.ctx.suspend().catch(()=>{})}
  else this.ctx.resume().catch(()=>{})
 }
};
const audioEngine=CulturalAudioEngine;
document.addEventListener('pointerdown',()=>audioEngine.init(),{capture:true,passive:true});
document.addEventListener('touchend',()=>audioEngine.init(),{capture:true,passive:true});
document.addEventListener('click',()=>audioEngine.init(),true);
document.addEventListener('keydown',()=>audioEngine.init(),true);
$('sound').onclick=()=>audioEngine.toggle('effects');
$('music').onclick=()=>audioEngine.toggle('music');

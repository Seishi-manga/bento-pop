'use strict';
let $=id=>document.getElementById(id),canvas=$('board'),c=canvas.getContext('2d'),
ink='#4A2E1B',cream='#fff9e9',red='#f45e52',green='#50845b',gold='#ffc749',
R=[11,15,20,25,30,36,43,51,60,71,84],
names=['Riz','Edamame','Maki','Tamago','Nigiri saumon','Onigiri','Gyoza','Takoyaki','California','Tempura','Ramen Royal'],
colors=[cream,'#a5dc6a','#354b39','#ffce46','#ff9175',cream,'#ffcb7a','#cf713c','#fff0cd','#ffb43c','#ed6254'],
rand=Math.random,pi=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
canvas.width=1080;canvas.height=1920;c.scale(3,3);
const read=(k,d=0)=>GameState.read(k,d),save=(k,v)=>GameState.write(k,v);
let state='home',score=0,best=read('best'),
clock=0,pointer=null,free=[],busy=false,toastTimer,dialogResolve;
function toast(t){clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=t;toastTimer=setTimeout(()=>$('toast').hidden=true,2200)}
let academy=false,chapter=0,used=0,extra=0,last=0;
const games=Object.create(null);
let mode="merge",session=null;

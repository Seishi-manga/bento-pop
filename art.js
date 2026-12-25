'use strict';
function paint(fill,stroke=ink,w=3){if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}}
function oval(x,y,r,h,f,s=null,w=3,a=0){c.beginPath();c.ellipse(x,y,r,h,a,0,2*pi);paint(f,s,w)}
function rect(x,y,w,h,r,f,s=ink,l=3){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,s,l)}
function line(x,y,X,Y,s=ink,w=3){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);paint(null,s,w)}
function path(d,f,s=ink,w=3){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}}
function label(t,x,y,size,color=ink,outline=0,max=350){
 c.textAlign='center';c.textBaseline='middle';c.font='1000 '+size+'px ui-rounded,"Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif';
 if(outline){c.strokeStyle=ink;c.lineWidth=outline;c.strokeText(t,x,y,max)}
 c.fillStyle=color;c.fillText(t,x,y,max)
}
function star(x,y,r,f=gold){c.save();c.translate(x,y);c.beginPath();for(let i=0;i<10;i++){let a=i*pi/5-pi/2,k=i%2?r*.48:r;c.lineTo(k*Math.cos(a),k*Math.sin(a))}c.closePath();paint(f,ink,r*.12);c.restore()}
function face(y=2,k=1){
 c.save();c.translate(0,y);c.scale(k,k);
 for(let d of [-1,1]){oval(d*29,8,8,5,'#ff8b93');oval(d*20,0,5,7,'#291c18');oval(d*20-1.3,-2.5,1.8,2,'white')}
 path('M-6 4 Q0 13 6 4',null,ink,3.4);c.restore()
}
function drawFood(i){
 const f=colors[i],rice=()=>oval(0,0,48,48,cream,ink,4);
 switch(i){
 case 0: oval(0,0,42,49,cream,ink,5);line(-20,-26,-13,-31,'#ebd7b3',6);face(1,.95);break;
 case 1: oval(0,1,48,45,f,ink,5,-.4);path('M-30 -22 Q-17 -38 3 -32',null,'#e6ffa4',7);path('M4 -37Q5 -56 28 -49Q21 -34 4 -37',green);face();break;
 case 2:case 8:
 oval(0,0,49,49,f,ink,4);oval(0,-2,i===2?39:38,38,i===2?cream:'#325749',ink,2);
 if(i===2){rect(-19,-31,38,23,10,'#86c667',ink,2);line(-9,-25,6,-25,'#c7ef8b',5)}
 else{oval(0,-2,32,32,cream);rect(-26,-22,27,19,6,'#ff875a',ink,2);rect(2,-24,23,24,7,'#a4d352',ink,2);
 for(let n=0;n<21;n++){let a=n*2.4;oval(43*Math.sin(a),43*Math.cos(a),2,3,'#e79239',null,0,a)}}
 face(9,.83);break;
 case 3:case 4:
 rect(-44,-25,88,66,29,cream,ink,4);rect(-48,-41,96,44,16,f,ink,4);
 if(i===3){rect(-11,-41,22,44,3,'#385645');line(-36,-28,-23,-28,'#fff39c',5)}
 else for(let j=-38;j<=27;j+=21)path('M'+j+' -36q2 15 16 31',null,'#ffddac',5);
 face(16,.87);break;
 case 5:path('M-46 17L-18 -38Q0 -61 18 -38L46 17Q56 43 26 44H-26Q-56 43 -46 17Z',cream,ink,4);rect(-17,21,34,23,4,'#385645');face(4,.91);break;
 case 6:path('M-49 10 Q-50 -40 0 -43 Q50 -40 49 10 Q45 44 0 44 Q-45 44 -49 10',f,ink,4);
 for(let j=-30;j<=30;j+=15)line(j,-37+j*j/60,j*.75,-17+j*j/90,'#b5672e',4);
 path('M-34 23Q0 44 34 23',null,'#e59339',6);face(5);break;
 case 7:oval(0,0,48,48,f,ink,4);path('M-46 -12Q-40 -48 0 -48Q40 -48 46 -12Q39 5 30 -9Q15 -16 6 -7Q-5 0 -19 -12Q-41 -1 -46 -12','#87412a');
 path('M-36 -18L14 -36L-13 -16L33 -27',null,cream,5);for(let x of [-25,3,22])line(x,-31,x+5,-26,green,5);face(9);break;
 case 9:path('M13 -29Q11 -64 32 -54L33 -42Q56 -52 47 -30L28 -20','#ff795f',ink,4);
 for(let n=0;n<2;n++){c.beginPath();for(let j=0;j<120;j++){let a=j*pi/60,r=44+3*Math.sin(a*12);c.lineTo(r*Math.cos(a),r*Math.sin(a)+3)}c.closePath();paint(f,n?null:ink,4)}
 path('M-29 1C-35 -32 24 -41 27 -9S-5 36 -11 23',null,'#ffe49a',10);face(3);break;
 case 10:
 for(let j of [0,10])line(5+j,-20,26+j*1.6,-55,ink,5);
 rect(-21,33,42,14,5,red,ink,3);
 path('M-49 -9Q-44 42 0 41Q44 42 49 -9Z',f,ink,4);
 oval(0,-12,49,20,'#ffecc5',ink,4);oval(0,-11,43,14,'#de853b');
 for(let j=-33;j<=9;j+=10)path('M'+j+' -8q8 -17 18 2',null,'#ffdf72',4);
 rect(-28,-39,19,26,3,'#375c49');oval(20,-23,14,16,cream,ink,2,.5);oval(20,-22,8,8,gold);
 for(let j=-3;j<=9;j+=6)oval(j,-18+j*.4,4,4,'#94d564',green,1.5);
 face(20,.84);break
 }}
const paints=[
'9fb544 b66a40 ffd898 f0a13b f7cf62 df9042 ebb359 e98443 e97d31 c7754c ffd564',
'986043 ff8da4 f0bc50 bc6442 9a5536 cf7b31 f3a739 f69283 d99654 f3c974 ffb44e',
'ffce54 e68b33 f4b347 ff82ab ff92c1 e76240 dfa34c d88947 ff8fa9 ffb63c f19d32',
'575172 f74e37 ffe2a8 dd8849 ffd36a e8b774 a36040 e36032 f1ab49 ffca4b ffc451',
'f14b3f ffcb39 d68841 eeb854 fcc044 ffd44a 8ab553 f8d291 e3653d a9ca43 ffb235',
'fff3da ffe4ac 41504a e39732 ec5035 d79753 f9c471 ce662f ffa4b5 b95633 f05b42',
'97d746 f6deb4 d78632 bfce55 ffc43b e38c33 95be65 f16541 ff7450 81c8cd ffd32c',
'e6b56c ab702b 75944f feb24e d59042 73b945 ddaa46 ffe3a1 e4bc78 c7633a c8d35b',
'93512f 925133 ffc963 e5a546 f3ac47 fff1cc 87429c ef8233 764334 b34d38 dd8545'];
function localDish(t,i){
 const f=t.colors[i],a=t.art[i],p=t.palette[0],d='#a04f27',g='#77ae44',w='#fff2cd',s='#eb5036',y='#ffc63d';
 const disk=(r=46,h=r)=>oval(0,0,r,h,f,ink,4),spots=(n,col,r=3)=>{for(let j=0;j<n;j++)oval(31*Math.cos(j*2.4)*Math.sqrt(j/n),-19+15*Math.sin(j*2.4)*Math.sqrt(j/n),r,r,col)};
 const dots=(col,n=6)=>{for(let j=0;j<n;j++)oval(-30+j*60/(n-1),-19+5*Math.sin(j*4),4,5,col)};
 let fy=7,k=.89;
 switch(a){
 case 'olive':case 'date':case 'bean':case 'tomato':case 'lime':case 'truffle':case 'nugget':case 'gnocchi':
  disk(a==='date'?35:45,46);
  if(a==='olive')oval(0,-29,12,8,d,ink,2);
  if(a==='date'||a==='bean')path('M-3 -41 Q14 -24 0 -7 M0 23 Q-5 32 2 43',null,ink,5);
  if(a==='tomato'||a==='lime')path('M0 -34Q15 -56 32 -43Q19 -25 0 -34L-24 -28L-7 -41Z',g);
  if(a==='gnocchi')for(let j=-22;j<=22;j+=11)line(j,-33,j-7,-14,'#daa568',5);
  if(a==='truffle'||a==='nugget')spots(21,a==='truffle'?ink:d,2);
  if(a==='truffle')path('M-46 17L-34 46H34L46 17Z','#ff98b9');
  break;
 case 'moon':path('M-49 14Q-41 -60 0 -40Q41 -58 49 14Q55 56 24 31Q0 15 -24 31Q-55 56 -49 14Z',f,ink,4);
  for(let j=-30;j<=30;j+=15)line(j,-34,j*.83,-16,d,3);fy=-2;break;
 case 'triangle':case 'slice':case 'drop':
  path(a==='drop'?'M0 -50C-9 -30 -45 -12 -42 14C-40 59 40 59 42 14C45 -12 9 -30 0 -50Z':'M-46 22L-8 -42Q0 -53 8 -42L46 22Q54 41 33 41H-33Q-54 41 -46 22Z',f,ink,4);
  if(a==='slice'){line(-40,30,40,30,d,10);oval(0,-15,9,9,s)}
  else path('M-30 27L8 16L19 -7',null,d,3);fy=9;k=.74;break;
 case 'pancake':case 'pie':case 'pizza':case 'ring':case 'donut':case 'maki':
  disk();
  if(a==='ring'||a==='donut'){oval(0,-10,15,15,cream,ink);fy=18;k=.76}
  if(a==='maki'){oval(0,0,36,36,w);dots(s,4)}
  if(a==='pizza'||a==='pie'){oval(0,0,38,38,a==='pizza'?s:w,d,2);for(let j=0;j<8;j++)oval(Math.sin(.785*j)*30,Math.cos(.785*j)*30,7,7,j%2?f:a==='pizza'?w:s);k=.7;fy=0}
  else spots(18,a==='pancake'?d:w,2);break;
 case 'square':case 'toast':case 'stack':case 'macaron':case 'burger':
  if(a==='burger'||a==='macaron'){
   for(let j=0;j<(i===10?2:1);j++){rect(-44,-19+j*20,88,22,10,a==='burger'?d:w);line(-43,-9+j*20,43,-9+j*20,a==='burger'?g:w,7)}
   rect(-44,i===10?20:4,88,22,11,f);path('M-46 -14Q-46 -47 0 -47Q46 -47 46 -14Z',f);dots(w);fy=-26;k=.68
  }else if(a==='stack'){
   for(let j=2;j>=0;j--){rect(-44,-36+j*25,88,30,9,f);line(-38,-13+j*25,38,-13+j*25,w,6)}
   dots(i===6?ink:y,4)
  }else{rect(-41,-39,82,78,13,f,ink,4);for(let j=-29;j<=29;j+=14)line(j,-32,j-6,-15,d);if(a==='toast'||i===6)dots(a==='toast'?s:g)}
  break;
 case 'stick':case 'fry':case 'roll':case 'wrap':case 'dog':case 'eclair':
  c.rotate(-.53);line(0,-51,0,54,ink,9);line(0,-51,0,54,'#ffc586',5);
  if(a==='stick'&&i!==3){for(let j=0;j<3;j++){rect(-28,-48+j*30,56,31,9,f);line(-19,-38+j*30,19,-38+j*30,j%2?g:d,5)}}
  else{rect(-28,-46,56,92,a==='fry'?7:24,f,ink,4);
   if(a==='dog'||a==='fry'||a==='eclair'||a==='stick')path('M-13 -33L11 -26L-13 -19L11 -12',null,a==='eclair'?w:y,6);
   else{oval(0,-32,23,11,w,ink,2);oval(-9,-32,8,7,g);oval(8,-31,6,6,s);line(-24,22,24,31,d)}
  }k=.69;break;
 case 'shell':case 'mold':case 'drink':
  if(a==='drink'){line(9,-20,17,-52,ink,8);line(9,-20,17,-52,s,4)}
  path('M-41 -29Q0 -52 41 -29L31 34Q0 51 -31 34Z',f,ink,4);
  for(let j=-3;j<=3;j++)line(10*j,-29,8*j,30,a==='mold'?d:w,3);
  if(a!=='shell')oval(0,-30,42,12,a==='drink'?cream:d,ink);break;
 case 'cake':
  rect(-35,0,70,43,11,f);for(let j=0;j<3;j++)oval(0,-j*15,43-j*11,14,i===10?y:cream,ink);
  oval(0,-44,8,8,s,ink,2);fy=21;break;
 case 'tajine':
  oval(0,23,49,21,d,ink);path('M-49 17L-10 -38H10L49 17Q0 36 -49 17Z',f,ink,4);rect(-12,-47,24,10,5,y);line(-19,-20,19,-20,w,4);fy=3;k=.72;break;
 case 'pot':case 'bowl':case 'platter':
  if(a==='pot'){disk(41,42);rect(-31,-41,62,18,8,f);oval(0,-39,32,8,d,ink);line(-39,21,39,21,w,4)}
  else{
   path('M-50 -9Q-45 47 0 46Q45 47 50 -9Z',i===10?y:t.palette[2],ink,4);
   oval(0,-10,49,20,w,ink);oval(0,-14,44,19,f);
   for(let j=0;j<7;j++)oval(33*Math.cos(j*2.4),-21+9*Math.sin(j*2.4),9,7,[g,s,w,y,d][(j+i)%5],ink,1.3);
   if(a==='platter')for(let j=-1;j<=1;j++)rect(j*24-9,-42,18,26,6,j?d:s,ink,2);
   if(t.name==='Maroc'){oval(0,-28,24,13,y);dots(s,5)}
   fy=20;k=.76
  }break;
 case 'taco':disk(47,37);dots(g);line(-33,-9,33,-9,s,5);break;
 case 'chili':path('M-35 -19Q-20 -57 23 -30Q54 0 18 42Q-8 61 -4 33Q4 14 -35 -19Z',f,ink,4);line(-20,-35,-26,-49,g,10);fy=-9;k=.68;break;
 case 'pineapple':path('M-20 -24L-31 -49L-8 -37L0 -58L13 -37L33 -49L20 -19Z',g);oval(0,8,39,42,f,ink,4);dots(d,5);break;
 case 'crab':case 'fish':case 'steak':
  if(a==='fish')path('M17 0L49 -31V31Z',f);
  if(a==='crab')for(let m of [-1,1]){oval(m*38,-26,13,16,f,ink);for(let j=0;j<3;j++)line(m*22,j*9,m*48,j*13,ink,4)}
  disk(40,33);if(a==='steak')dots(w);break;
 default:disk()
 }
 oval(-14,fy-18,6,3,'#ffffff90');face(fy,k)
}

function buildSprites(){return R.map((_,i)=>{let b=document.createElement('canvas');b.width=b.height=384;let old=c;c=b.getContext("2d");c.scale(3,3);c.translate(64,64);c.lineJoin=c.lineCap="round";GameState.currentCulture==='jp'?drawFood(i):localDish(theme,i);c=old;return b});}
let sprites;
function food(i,x,y,r,a=0,bounce=0){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r/50*(1+bounce),r/50*(1-bounce));c.drawImage(sprites[i],-64,-64,128,128);c.restore()
}

function heart(x,y,k){
 c.save();c.translate(x,y);c.scale(k,k);
 path('M0 8C-18 -3 -5 -12 0 -5C5 -12 18 -3 0 8','#ff6174',ink,1.8);
 c.restore()
}
function stall(id,t){
 const [a,b,h]=t.palette;
 if(id==='jp'){
 rect(15,86,129,69,4,'#92543a',ink,2);
 for(let i=0;i<9;i++)line(24+14*i,95,24+14*i,149,'#af6845',9);
 for(let j=0;j<7;j++)rect(10+j*20,84,20,21,5,j%2?'#e96150':'#ff8460',ink,1.5);
 path('M7 91L17 78H140L151 91Z','#3d655d',ink,2.5);
 for(let j=0;j<10;j++)line(20+j*13,80,16+j*13,88,'#7cb69a',2);
 for(let lx of [27,133]){
  line(lx,94,lx,131,ink,3);oval(lx,113,9,14,'#ff7055',ink,2);
  for(let y of [106,113,120])line(lx-6,y,lx+6,y,'#ffbb6c',1.5);
  rect(lx-5,97,10,4,1,ink,null);rect(lx-5,125,10,4,1,ink,null)
 }
 return}
 rect(14,86,131,69,4,b,ink,2);
 for(let i=0;i<9;i++)line(22+i*14,94,22+i*14,148,'#ffffff25',6);
 rect(8,80,143,18,6,a,ink,2);
 for(let x of [19,139])rect(x-4,93,8,56,3,h,ink,1.5);
 if(id==='ma'){
  for(let x=22;x<145;x+=15)for(let y=88;y<151;y+=15){c.save();c.translate(x,y);c.rotate(pi/4);rect(-5,-5,10,10,0,a,cream,1);c.restore()}
  path('M44 145V118Q44 103 80 82Q115 103 115 118V145Z','#163e51',h,3);
  for(let x of [30,130]){line(x,86,x,105,ink);oval(x,114,9,14,h,ink,2);line(x,103,x,125,cream,3);line(x-6,104,x+6,104,ink);line(x-6,125,x+6,125,ink)}
 }else if(id==='fr'){
  for(let i=0;i<10;i++)rect(9+i*14,80,14,24,5,i%2?cream:a,ink,1.5);
  for(let x of [26,120,134])oval(x,129,6,18,h,ink,2,.28)
 }else if(id==='us'||id==='kr'){
  rect(13,84,133,10,5,b,h,2);for(let x of [26,131])rect(x-8,103,16,34,6,a,h,2);
  if(id==='us'){for(let i=0;i<12;i++)rect(17+i*10,134,10,9,0,i%2?cream:ink,null)}
  else for(let x of [25,131])for(let y of [111,121,131])line(x-4,y,x+4,y,cream,2);
 }else if(id==='it'){
  for(let i=0;i<9;i++)rect(10+i*15,80,15,20,4,[a,cream,b][i%3],ink,1);
  path('M100 143V124A21 21 0 0 1 142 124V143Z',ink,h);
  path('M109 138L108 120L116 128L123 112L133 138Z','#ff7734',gold,2)
 }else if(id==='mx'){
  for(let i=0;i<8;i++){let x=10+i*17,y=83+Math.sin(i*.45)*9;rect(x,y,17,18,4,[a,b,h][i%3],ink,1);star(x+8,y+9,5,cream)}
  for(let x of [27,130]){line(x,140,x,111,'#8dc451',7);line(x-8,120,x+7,127,'#8dc451',6)}
 }else if(id==='th'||id==='br'){
  path('M6 101L28 79H129L153 101Z',h,ink,2);
  for(let j=0;j<12;j++)line(29+j*9,82,16+j*11,99,'#c98f37',2);
  if(id==='th')path('M4 123Q75 150 154 123L140 149H18Z',b,h,2);
  else for(let x of [24,132]){line(x,142,x,110,'#ad723e',5);for(let j=-1;j<2;j++)oval(x+j*8,111,12,5,'#83cb55',ink,1,j*.7)}
 }else{
  for(let y=99;y<148;y+=11)for(let x=15;x<144;x+=26)rect(x,y,25,11,2,h,'#987450',1);
  for(let x of [30,127])for(let j=0;j<3;j++){c.save();c.translate(x,98+9*j);path('M0 0L-16 18H16Z',a,ink,1);c.restore()}
 }
}
let paper;function background(){
 if(paper){c.drawImage(paper,0,0,360,640);return}
 c.fillStyle='#fff4d8';c.fillRect(0,0,360,640);
 for(let y=0;y<660;y+=24)for(let x=(y%48?0:24);x<380;x+=48){
 for(let r of [7,13,19]){c.beginPath();c.arc(x,y,r,pi,2*pi);paint(null,'#f8eaca',1.5)}
 }
}
function counter(top){
 rect(-8,top,376,660-top,0,'#e1edc6',ink,2.5);
 for(let x=0;x<360;x+=12)line(x,top+7,x+5,top+7,'#a4bf82',2)
}

function drawGuest(order,animal,x,jump,walk,happy){
 const fur=order.failed?"#ff5a47":['#f5ba78','#fffaf2','#fff9f5','#ff9045'][animal],dark='#382926';
 oval(x,157,20,3,'#93734a55');
 c.save();c.translate(x,134-jump-Math.abs(walk)*2);c.rotate(walk*.07);
 for(const d of [-1,1]){
  oval(d*8,20+walk*d*3,6,4,fur,ink,2);
  if(animal===1)oval(d*14,-12,7,7,dark,ink,2);
  else if(animal===2){
   oval(d*8,-18,5,12,fur,ink,2,d*.15);
   oval(d*8,-19,2,7,'#ffacb2',null,0,d*.15)
  }else{
   c.save();c.scale(d,1);
   path('M4 -11L17 -23L19 -3Z',animal===3?dark:fur,ink,2);
   path('M9 -11L16 -17L16 -6Z','#ffad9e',null);c.restore()
  }
 }
 oval(0,13,14,10,fur,ink,2);
 rect(-13,10,26,6,3,['#e26f57','#5caca2','#ef88a2','#7799cb'][animal],ink,1.5);
 oval(0,-1,20,16,fur,ink,2);
 if(animal===3)path('M-18 -2 Q-6 0 0 6 Q7 0 18 -2 Q17 13 0 14 Q-17 13 -18 -2',cream,null);
 if(animal===0)for(let j of [-5,0,5])line(j,-15,j,-11,'#c26d45',2);
 for(const d of [-1,1]){
  if(animal===1)oval(d*8,-1,5,6,dark,null,0,d*-.5);
  if(order.kind==='kind'&&!order.failed)heart(d*8,-1,.62);else if(happy)path('M'+(d*8-3)+' 0q3 -6 6 0',null,animal===1?cream:ink,2);
  else{oval(d*8,-1,2.4,3,'#201712');oval(d*8-1,-2,1,1,'white')}
  oval(d*13,4,3.5,2,'#ff9199');
  oval(d*(happy?19:14),happy?5:14+walk*d*2,4,4,animal===1?dark:fur,ink,1.6)
 }
 if(order.kind==='vip'){
  c.save();c.translate(0,animal===2?-24:-20);
  path('M-12 5L-15 -8L-6 -3L0 -13L6 -3L15 -8L12 5Z',gold,ink,2);
  line(-10,2,10,2,'#fff2a1',2);oval(0,-3,2.4,2.4,red);c.restore()
 }
 if(order.failed){
  line(-13,-7,-5,-4,ink,2.4);line(13,-7,5,-4,ink,2.4);
  path('M-4 8Q0 3 4 8',null,ink,2);
  c.save();c.translate(-14,-29);c.rotate(.14);
  for(let j=0;j<4;j++){path('M2 -9Q2 -2 9 -2',null,cream,4.6);path('M2 -9Q2 -2 9 -2',null,'#d72d21',2.7);c.rotate(pi/2)}
  c.restore()
 }else path('M-4 4Q-2 8 0 4Q2 8 4 4',null,ink,1.5);oval(0,2,1.7,1.2,ink);
 c.restore()
}

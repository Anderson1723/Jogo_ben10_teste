(() => {
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const W=canvas.width,H=canvas.height, WORLD={w:2200,h:1600};
const keys={};let camera={x:0,y:0},last=0,toastTimer=0,gameOver=false,kills=0;
const forms={
 ben:{name:'BEN — HUMANO',power:'Ataque básico',speed:2.8,damage:12,color:'#a8e52d',size:17,range:34},
 fourarms:{name:'QUATRO BRAÇOS',power:'Soco sísmico',speed:2.35,damage:28,color:'#d94b45',size:23,range:48},
 xlr8:{name:'XL8',power:'Investida supersônica',speed:5.4,damage:17,color:'#3698e8',size:16,range:42},
 diamondhead:{name:'DIAMANTE',power:'Rajada de cristais',speed:2.7,damage:19,color:'#5bd9d3',size:19,range:40},
 humungousaur:{name:'MOSSAURO',power:'Impacto gigante',speed:1.9,damage:36,color:'#d98d37',size:28,range:58},
 armored:{name:'QUATRO BRAÇOS BLINDADO',power:'Impacto blindado',speed:2.1,damage:39,color:'#c8a64a',size:25,range:53},
 kevin:{name:'KEVIN',power:'Absorção de energia',speed:2.9,damage:24,color:'#9b72d5',size:19,range:43}
};
let player, enemies, pickups, buildings, particles, current='ben';
function reset(){
 player={x:WORLD.w/2,y:WORLD.h/2,hp:100,maxHp:100,energy:100,dir:0,attack:0,special:0,inv:0};
 enemies=[];pickups=[];particles=[];kills=0;gameOver=false;current='ben';
 for(let i=0;i<24;i++){let a=Math.random()*Math.PI*2,d=260+Math.random()*700;enemies.push({x:clamp(player.x+Math.cos(a)*d,60,WORLD.w-60),y:clamp(player.y+Math.sin(a)*d,60,WORLD.h-60),hp:45+Math.random()*30,max:75,speed:0.7+Math.random()*.55,attack:0,phase:Math.random()*6,color:i%3===0?'#bd4a48':'#6b7d75'});}
 for(let i=0;i<22;i++)pickups.push({x:100+Math.random()*(WORLD.w-200),y:100+Math.random()*(WORLD.h-200),taken:false});
 makeWorld();selectForm('ben');say('Explore a cidade e enfrente os inimigos!');
}
function makeWorld(){
 buildings=[];
 for(let x=90;x<WORLD.w-120;x+=260)for(let y=100;y<WORLD.h-120;y+=250){
  if(Math.hypot(x-WORLD.w/2,y-WORLD.h/2)>230&&Math.random()>.22)buildings.push({x:x+Math.random()*45,y:y+Math.random()*35,w:100+Math.random()*65,h:85+Math.random()*70});
 }
}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function say(t){const el=document.getElementById('toast');el.textContent=t;el.classList.add('show');toastTimer=2.5}
function selectForm(f){if(!forms[f])return;current=f;document.querySelectorAll('.form-btn').forEach(b=>b.classList.toggle('active',b.dataset.form===f));document.getElementById('form-name').textContent=forms[f].name;document.getElementById('power-name').textContent=forms[f].power;say('Transformação: '+forms[f].name)}
function attack(){
 if(player.attack>0||gameOver)return;player.attack=.28;
 const f=forms[current],range=f.range+(current==='humungousaur'?10:0);
 let hit=0;
 enemies.forEach(e=>{let dx=e.x-player.x,dy=e.y-player.y,dist=Math.hypot(dx,dy),angle=Math.atan2(dy,dx),diff=Math.atan2(Math.sin(angle-player.dir),Math.cos(angle-player.dir));
 if(dist<range+18&&Math.abs(diff)<1.25){e.hp-=f.damage;hit++;burst(e.x,e.y,f.color,7);}});
 if(hit)say('Acertou '+hit+' inimigo(s)!');else say('Ataque!');
}
function special(){
 if(player.energy<25||player.special>0||gameOver){say('Energia insuficiente!');return}
 player.energy-=25;player.special=.55;
 const f=forms[current];let radius=current==='humungousaur'?190:current==='xlr8'?145:125;
 if(current==='xlr8'){player.x=clamp(player.x+Math.cos(player.dir)*130,30,WORLD.w-30);player.y=clamp(player.y+Math.sin(player.dir)*130,30,WORLD.h-30)}
 enemies.forEach(e=>{let d=Math.hypot(e.x-player.x,e.y-player.y);if(d<radius){e.hp-=current==='armored'?55:current==='humungousaur'?48:current==='kevin'?35:30;let a=Math.atan2(e.y-player.y,e.x-player.x);e.x=clamp(e.x+Math.cos(a)*45,20,WORLD.w-20);e.y=clamp(e.y+Math.sin(a)*45,20,WORLD.h-20);burst(e.x,e.y,f.color,12)}});
 if(current==='diamondhead'){for(let i=0;i<12;i++){let a=i*Math.PI/6;particles.push({x:player.x,y:player.y,vx:Math.cos(a)*4,vy:Math.sin(a)*4,life:.7,color:'#79f4ec',r:5})}}
 if(current==='kevin')player.hp=Math.min(100,player.hp+12);
 if(current==='armored')player.inv=.8;
 say(f.power+'!');
}
function burst(x,y,color,n){for(let i=0;i<n;i++){let a=Math.random()*Math.PI*2,s=1+Math.random()*3;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.35+Math.random()*.4,color,r:2+Math.random()*3})}}
function update(dt){
 if(gameOver)return;
 const f=forms[current];let mx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),my=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
 if(mx||my){let l=Math.hypot(mx,my);mx/=l;my/=l;player.dir=Math.atan2(my,mx);player.x=clamp(player.x+mx*f.speed*60*dt,25,WORLD.w-25);player.y=clamp(player.y+my*f.speed*60*dt,25,WORLD.h-25)}
 player.attack=Math.max(0,player.attack-dt);player.special=Math.max(0,player.special-dt);player.inv=Math.max(0,player.inv-dt);
 enemies.forEach(e=>{let dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy);if(d>27){e.x+=dx/d*e.speed*60*dt;e.y+=dy/d*e.speed*60*dt}else if(e.attack<=0&&player.inv<=0){player.hp-=7;e.attack=.8;burst(player.x,player.y,'#e95d50',4)}e.attack=Math.max(0,e.attack-dt)});
 enemies=enemies.filter(e=>{if(e.hp<=0){kills++;if(Math.random()<.35)pickups.push({x:e.x,y:e.y,taken:false});return false}return true});
 pickups.forEach(p=>{if(!p.taken&&Math.hypot(p.x-player.x,p.y-player.y)<30){p.taken=true;player.energy=Math.min(100,player.energy+22);player.hp=Math.min(100,player.hp+5);say('Núcleo coletado: +energia!')}});
 particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.life-=dt});particles=particles.filter(p=>p.life>0);
 camera.x=clamp(player.x-W/2,0,WORLD.w-W);camera.y=clamp(player.y-H/2,0,WORLD.h-H);
 if(player.hp<=0){player.hp=0;gameOver=true;say('Você foi derrotado! Reinicie para tentar novamente.')}
 document.getElementById('health-fill').style.width=player.hp+'%';document.getElementById('energy-fill').style.width=player.energy+'%';
 document.getElementById('enemy-count').textContent='Inimigos: '+enemies.length+' • Derrotados: '+kills;
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)document.getElementById('toast').classList.remove('show')}
}
function draw(){
 ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(-camera.x,-camera.y);
 ctx.fillStyle='#294a3c';ctx.fillRect(0,0,WORLD.w,WORLD.h);
 // quadras, ruas e marcações
 ctx.fillStyle='#394544';for(let x=0;x<WORLD.w;x+=260)ctx.fillRect(x-30,0,60,WORLD.h);
 for(let y=0;y<WORLD.h;y+=250)ctx.fillRect(0,y-25,WORLD.w,50);
 ctx.strokeStyle='#82918a';ctx.lineWidth=2;ctx.setLineDash([18,18]);
 for(let x=0;x<WORLD.w;x+=260){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,WORLD.h);ctx.stroke()}
 for(let y=0;y<WORLD.h;y+=250){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(WORLD.w,y);ctx.stroke()}ctx.setLineDash([]);
 // parques
 for(let x=120;x<WORLD.w;x+=520)for(let y=110;y<WORLD.h;y+=500){ctx.fillStyle='#376044';ctx.fillRect(x,y,115,100);for(let i=0;i<5;i++){ctx.fillStyle='#57834c';ctx.beginPath();ctx.arc(x+15+(i*23),y+20+(i%2)*45,10,0,Math.PI*2);ctx.fill()}}
 buildings.forEach(b=>{ctx.fillStyle='#1a292c';ctx.fillRect(b.x+7,b.y+8,b.w,b.h);ctx.fillStyle='#60716b';ctx.fillRect(b.x,b.y,b.w,b.h);ctx.fillStyle='#83948b';ctx.fillRect(b.x+6,b.y+6,b.w-12,9);ctx.fillStyle='#273d3e';for(let x=b.x+13;x<b.x+b.w-8;x+=25)for(let y=b.y+25;y<b.y+b.h-8;y+=25)ctx.fillRect(x,y,10,12)});
 // núcleo
 pickups.forEach(p=>{if(p.taken)return;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(performance.now()/500);ctx.fillStyle='#a6f13c';ctx.shadowColor='#a6f13c';ctx.shadowBlur=13;ctx.fillRect(-7,-7,14,14);ctx.restore()});
 enemies.forEach(e=>drawEnemy(e));
 drawPlayer();
 particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life*2);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1});
 ctx.restore();
 // minimapa
 ctx.fillStyle='#07110fdd';ctx.fillRect(W-145,12,132,100);ctx.strokeStyle='#8fb56c';ctx.strokeRect(W-145,12,132,100);
 const sx=120/WORLD.w,sy=88/WORLD.h;ctx.fillStyle='#e45a4d';enemies.forEach(e=>{ctx.fillRect(W-145+e.x*sx,WORLD.h?12+e.y*sy:12,2,2)});
 ctx.fillStyle='#a7f03b';ctx.beginPath();ctx.arc(W-145+player.x*sx,12+player.y*sy,3,0,Math.PI*2);ctx.fill();
 if(gameOver){ctx.fillStyle='#050908c9';ctx.fillRect(0,0,W,H);ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 38px Arial';ctx.fillText('FIM DE JOGO',W/2,H/2);ctx.font='16px Arial';ctx.fillText('Clique em REINICIAR JOGO para tentar novamente',W/2,H/2+35)}
}
function drawEnemy(e){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle='#111a18';ctx.beginPath();ctx.ellipse(0,8,16,19,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=e.color;ctx.fillRect(-11,-14,22,25);ctx.fillStyle='#e7d8b0';ctx.fillRect(-7,-10,4,3);ctx.fillRect(3,-10,4,3);ctx.fillStyle='#222';ctx.fillRect(-9,14,6,8);ctx.fillRect(3,14,6,8);ctx.fillStyle='#222';ctx.fillRect(-13,-18,26,5);ctx.fillStyle='#d94d43';ctx.fillRect(-13,-25,26,4);ctx.fillStyle='#78df3c';ctx.fillRect(-13,-25,26*(e.hp/e.max),4);ctx.restore()}
function drawPlayer(){
 const f=forms[current];ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.dir);
 if(player.inv>0){ctx.strokeStyle='#f5d66a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,f.size+13,0,Math.PI*2);ctx.stroke()}
 if(player.attack>0){ctx.strokeStyle=f.color;ctx.lineWidth=8;ctx.globalAlpha=.65;ctx.beginPath();ctx.arc(0,0,f.range, -1.1,1.1);ctx.stroke();ctx.globalAlpha=1}
 // pernas e corpo
 ctx.fillStyle='#17201d';ctx.fillRect(-f.size*.7,f.size*.35,f.size*.55,f.size*.8);ctx.fillRect(f.size*.15,f.size*.35,f.size*.55,f.size*.8);
 ctx.fillStyle=f.color;ctx.beginPath();ctx.roundRect(-f.size*.7,-f.size*.55,f.size*1.4,f.size*1.25,6);ctx.fill();
 // braços extras para Quatro Braços
 ctx.fillStyle=f.color;
 if(current==='fourarms'||current==='armored'||current==='humungousaur'){ctx.fillRect(-f.size*1.35,-f.size*.35,f.size*.45,f.size*.9);ctx.fillRect(f.size*.9,-f.size*.35,f.size*.45,f.size*.9);ctx.fillRect(-f.size*1.35,f.size*.35,f.size*.45,f.size*.8);ctx.fillRect(f.size*.9,f.size*.35,f.size*.45,f.size*.8)}
 else {ctx.fillRect(-f.size*1.05,-f.size*.2,f.size*.4,f.size*.85);ctx.fillRect(f.size*.65,-f.size*.2,f.size*.4,f.size*.85)}
 // cabeça e olhos
 ctx.fillStyle='#e9c49b';ctx.beginPath();ctx.arc(f.size*.15,-f.size*.65,f.size*.42,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#17211d';ctx.fillRect(f.size*.22,-f.size*.75,4,3);
 if(current==='xlr8'){ctx.fillStyle='#d9f5f4';ctx.beginPath();ctx.moveTo(-f.size,-f.size*.7);ctx.lineTo(-f.size*1.9,-f.size*1.2);ctx.lineTo(-f.size*1.1,-f.size*.3);ctx.fill()}
 if(current==='diamondhead'){ctx.fillStyle='#b7ffff';ctx.beginPath();ctx.moveTo(-f.size*.5,-f.size*.8);ctx.lineTo(-f.size*.15,-f.size*1.6);ctx.lineTo(f.size*.25,-f.size*.8);ctx.fill()}
 if(current==='armored'){ctx.strokeStyle='#f1d27a';ctx.lineWidth=5;ctx.strokeRect(-f.size*.8,-f.size*.55,f.size*1.6,f.size*1.25)}
 if(current==='kevin'){ctx.fillStyle='#292433';ctx.fillRect(-f.size*.8,-f.size*.55,f.size*1.6,f.size*.4)}
 // símbolo omnitrix
 ctx.fillStyle='#a9f331';ctx.beginPath();ctx.arc(-f.size*.1,0,5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#132016';ctx.lineWidth=2;ctx.stroke();
 ctx.restore();
}
function loop(t){let dt=Math.min((t-last)/1000||0,.033);last=t;update(dt);draw();requestAnimationFrame(loop)}
window.addEventListener('keydown',e=>{let k=e.key.toLowerCase();keys[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(k===' ')attack();if(k==='j')special();if(k==='0')selectForm('ben');if(k==='1')selectForm('fourarms');if(k==='2')selectForm('xlr8');if(k==='3')selectForm('diamondhead');if(k==='4')selectForm('humungousaur');if(k==='5')selectForm('armored');if(k==='6')selectForm('kevin');if(k==='e')say('Missão: derrote os inimigos e colete núcleos verdes!')});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll('.form-btn').forEach(b=>b.addEventListener('click',()=>selectForm(b.dataset.form)));
document.getElementById('restart').addEventListener('click',reset);
document.getElementById('mobile-attack').addEventListener('click',attack);document.getElementById('mobile-special').addEventListener('click',special);
document.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false))});
reset();requestAnimationFrame(loop);
})();
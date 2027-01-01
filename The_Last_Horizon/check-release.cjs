// Engine-level regression checks. Execute with Node, from the repository root.
// The browser still needs visual and input checks, as this replaces the renderer.
const fs=require('node:fs'),assert=require('node:assert/strict'),read=n=>fs.readFileSync(__dirname+'/dist/'+n+'.js','utf8');
global.THREE=require('./dist/three.js');
THREE.WebGLRenderer=class{setSize(){}setPixelRatio(){} render(w,c){c.updateMatrixWorld()}};
const nodes={};
const node=()=>({style:{setProperty(){}},classList:{toggle(){}},dataset:{},children:[],append(n){this.children.push(n)},replaceChildren(){},firstElementChild:{style:{}},getContext(){return new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get(o,k){return o[k]??(()=>{})}})}});
Object.assign(global,{location:{hash:''},Image:class{},document:{getElementById(id){return nodes[id]??=node()},createElement:node},innerWidth:1280,innerHeight:720,window:global,devicePixelRatio:1,addEventListener(){},cancelAnimationFrame(){},requestAnimationFrame(){},localStorage:{getItem(){return JSON.stringify({level:0,step:0,active:false,done:[0,1,2,3,4,5,6],fragments:[1,2]})},setItem(k,v){global.saved=JSON.parse(v)}}});
function checkExistingSaves(){
 const old=localStorage.getItem;
 function restore(data){
  localStorage.getItem=()=>JSON.stringify(data);
  const snippet=read('ui').split('function skyView(')[0];
  return eval([read('story'),snippet,'save'].join(';\n'))
 }
 const done=[0,1,2,3,4,5,6,7,8],fragments=[2,3,6];
 const r4=restore({done,fragments,active:false,level:0,step:0});
 assert.equal(r4.level,9);assert.equal(r4.step,0);assert(r4.active);assert.deepEqual(r4.done,done);assert.deepEqual(r4.fragments,fragments);
 const ongoing=restore({level:8,step:6,done:done.slice(0,8),fragments,active:true,checkpoints:{6:3}});
 assert.equal(ongoing.level,8);assert.equal(ongoing.step,6);assert.equal(ongoing.checkpoints[8],6);assert.equal(ongoing.checkpoints[6],3);
 const r5Done=[...done,9,10];
 const r5=restore({done:r5Done,fragments,active:false,level:0,step:0});
 assert.equal(r5.level,11);assert(r5.active);assert.deepEqual(r5.done,r5Done);assert.deepEqual(r5.fragments,fragments);
 const r5Open=restore({done,active:true,level:10,step:4,fragments,checkpoints:{9:2}});
 assert.equal(r5Open.level,10);assert.equal(r5Open.step,4);assert.equal(r5Open.checkpoints[9],2);
 const r6Done=[...r5Done,11,12];
 const r6=restore({done:r6Done,fragments,active:false,level:0,step:0});
 assert.equal(r6.level,13);assert(r6.active);assert.deepEqual(r6.done,r6Done);assert.deepEqual(r6.fragments,fragments);
 const r6Open=restore({done:r5Done,active:true,level:12,step:8,fragments,checkpoints:{11:3}});
 assert.equal(r6Open.level,12);assert.equal(r6Open.step,8);assert.equal(r6Open.checkpoints[11],3);
 const r7Done=[...r6Done,13,14];
 const r7=restore({done:r7Done,fragments,active:false,level:0,step:0});
 assert.equal(r7.level,15);assert(r7.active);assert.deepEqual(r7.done,r7Done);assert.deepEqual(r7.fragments,fragments);
 const r7Open=restore({done:r6Done,active:true,level:14,step:8,fragments,checkpoints:{13:7}});
 assert.equal(r7Open.level,14);assert.equal(r7Open.step,8);assert.equal(r7Open.checkpoints[13],7);
 const r8Done=[...r7Done,15,16];
 const r8=restore({done:r8Done,fragments,active:false,level:0,step:0});
 assert.equal(r8.level,17);assert(r8.active);assert.deepEqual(r8.done,r8Done);assert.deepEqual(r8.fragments,fragments);
 const open8=restore({done:r7Done,level:16,step:7,active:true,fragments,checkpoints:{15:2}});
 assert.equal(open8.level,16);assert.equal(open8.step,7);assert.equal(open8.checkpoints[15],2);
 const r9Done=[...r8Done,17,18];
 const r9=restore({done:r9Done,fragments,active:false,level:0,step:0});
 assert.equal(r9.level,19);assert(r9.active);assert.deepEqual(r9.done,r9Done);assert.deepEqual(r9.fragments,fragments);
 const pending9=restore({done:r8Done,level:18,step:2,active:true,fragments,checkpoints:{16:5}});
 assert.equal(pending9.level,18);assert.equal(pending9.step,2);assert.equal(pending9.checkpoints[16],5);
 const r10Done=[...r9Done,19,20];
 const r10=restore({done:r10Done,active:false,fragments,level:0,step:0});
 assert.equal(r10.level,21);assert(r10.active);assert.deepEqual(r10.done,r10Done);assert.deepEqual(r10.fragments,fragments);
 const open10=restore({done:r9Done,active:true,fragments,level:20,step:7,checkpoints:{19:5,18:2}});
 assert.equal(open10.level,20);assert.equal(open10.step,7);assert.equal(open10.checkpoints[19],5);assert.equal(open10.checkpoints[18],2);
 const r11=restore({done:[...r10Done,21,22],active:false,fragments,level:0,step:0});
 assert.equal(r11.level,23);assert(r11.active);
 const midway=restore({done:r10Done,active:true,step:8,level:22,checkpoints:{21:5}});
 assert.equal(midway.checkpoints[21],5);assert.equal(midway.checkpoints[22],8);
 localStorage.getItem=old;
 console.log('Existing saves verified. Finished Releases 4–11 open Chapters 10, 12, 14, 16, 18, 20, 22 and 24. Unfinished chapters keep separate checkpoints.')
}
checkExistingSaves();
async function runChecks(){
 loaded=Promise.resolve();const g=gameAPI,I=g.info;
 const tick=(t=.02)=>{for(let j=0;j<Math.round(t*50)&&mode==='play';j++)g.tick(.02)};
 const press=(k,t=.02)=>{g.keyDown(k);tick(t);g.keys.delete(k)};
 const clean=async()=>{await Promise.resolve();await Promise.resolve();tick()};
 const start=async(l,s)=>{level=l;step=s;await enter();if(mode!=='play')throw Error(nodes.screen.innerHTML);tick()};
 const confirm=(s,m='play')=>{
   let {p,task,life}=I();
   assert.equal(mode,m,JSON.stringify({mode,level,step,p,life,task}));
   assert.equal(step,s,'expected step '+s+' got '+JSON.stringify({mode,level,step,p,life,task}));
 };
 assert.equal(save.level,7);assert.equal(save.active,true);assert.deepEqual(save.fragments,[1,2]);
 // Start a separate campaign, then follow the opening seven chapters in order.
 const earlier=JSON.parse(JSON.stringify(save)),writes=new Map([[primarySlot,JSON.stringify(earlier)]]);
 localStorage.getItem=k=>writes.get(k)||null;localStorage.setItem=(k,v)=>writes.set(k,v);
 another=false;slot=primarySlot;switchStory();assert.equal(slot,secondSlot);assert.equal(save.level,0);
 menu();switchStory();assert.equal(save.level,7);assert.deepEqual(save.fragments,[1,2]);switchStory();assert.equal(save.level,0);
 chaptersPage();assert.equal((nodes.screen.innerHTML.match(/onclick="chooseChapter/g)||[]).length,25);assert(!nodes.screen.innerHTML.includes('Earlier chapters'));
 const go=async(n,s=0)=>{while(mode==='scene')advance();await clean();confirm(s);assert.equal(level,n)};
 const to=(x,z)=>{for(const [j,b,a,k] of [['x','KeyD','KeyA',x],['z','KeyS','KeyW',z]]){
  const diff=k-I().p[j];if(Math.abs(diff)>.1)press(diff>0?b:a,Math.abs(diff)/5.1)
 }};
 const q=()=>press('KeyQ'),e=()=>press('KeyE');
 const checkIf=(f,m=20)=>{for(let j=0;j<m*50&&mode==='play'&&!f();j++)tick();assert(f(),JSON.stringify({level,step,mode,pos:I().p,h:I().life,task:I().task,btn:I().btn}))};
 begin(0);await go(0);press('Space',1.22);confirm(1);to(0,-7.7);q();confirm(2);to(-3,-13);e();confirm(3);to(0,-16);press('KeyR');
 for(let j=0;j<9&&mode==='play'&&!I().fin;j++){tick(.68);press('KeyW',.24)}
 tick(3);confirm(3,'scene');await go(0,4);
 to(0,-14);e();tick(3.52);press('KeyR');q();press('KeyJ',3.85);press('KeyX');press('KeyJ',7.8);confirm(6);to(6,-10);checkIf(()=>I().d.boss.open);press('KeyX');press('KeyJ',11);confirm(7);
 to(5,-21);e();await go(1);console.log('Earth evacuation and walker complete.');
 to(0,-8);q();tick(.96);q();tick(.95);q();tick(.96);confirm(2);
 to(-.4,-37);e();e();e();to(6.4,-37);e();e();e();confirm(3);to(3,-55.5);g.keyDown('Space');press('KeyW',2.87);g.keys.delete('Space');confirm(4);
 to(-2.7,-74.6);tick(5);to(8.7,-74.6);checkIf(()=>step===5);press('KeyX');q();press('KeyJ',20);confirm(6);to(3,-92);e();await go(2);
 console.log('All three rifts, both spans, ledges and guardian complete.');
 q();to(-4.5,-2.4);e();to(.34,-6.8);e();to(4,-11.3);e();confirm(1);to(0,-12.8);e();confirm(1,'puzzle');
 for(const m of [39,42]){nodes.scrub.value=m;replay();pin(m)}solveCase();tick();
 to(6.68,-5.8);e();await go(2,3);to(-3,-25);to(2,-42);confirm(4);press('KeyJ',4);q();tick(.04);
 if(I().marker){const p=I().marker.clone();to(p.x,p.z)}
 e();await go(2,5);to(1,-8.7);e();await go(3);console.log('Veyra timeline, rooftop and courier verified.');
 const navigate=()=>{
  for(let f=0;f<700;f++){
   const {d,p}=I(),tar=d.target||d.route?.[d.index];if(!tar||mode!=='play'||p.distanceTo(tar)<2.7)return;
   const delta=tar.clone().sub(p);
   for(const [axis,k1,k2] of [['x','KeyD','KeyA'],['y','Space','KeyZ'],['z','KeyS','KeyW']]){
    if(Math.abs(delta[axis])>.83)g.keyDown(delta[axis]>0?k1:k2)
   }
   tick(.08);g.keys.clear()
  }
 };
 for(let i=0;i<3;i++){navigate();q()}confirm(1);navigate();e();tick(2);await go(3,2);to(0,-3.5);e();confirm(2,'puzzle');
 for(let i=0;i<20&&!balanced(device.tanks);i++){const [a,b]=nextPour(device.tanks);transfer(a);transfer(b)}commitDevice();tick(2.2);confirm(3);
 g.keyDown('Space');press('KeyW',5.4);g.keys.delete('Space');tick(.52);confirm(4);to(0,-34.7);e();confirm(4,'puzzle');
 for(let j=0;j<3;j++)for(let n=0;n<12&&device.dials[j]!==stars[j];n++)rotateStar(j,1);
 commitDevice();tick(2);await go(3,5);for(let j=0;j<6;j++){to(0,-3-j*5);q()}confirm(6);to(0,-35);e();tick(2);await go(4);console.log('Nerath dive, chambers, jumps, stars and twelve signatures verified.');
 navigate();e();confirm(1);navigate();q();tick(7.5);await go(4,2);
 q();press('KeyJ',17);await go(4,3);
 for(let j=0;j<4&&step===3;j++){q();press('KeyJ',7.7)}
 confirm(4);navigate();e();tick(2);await go(4,5);for(let j=0;j<3;j++){navigate();e()}tick(2);await go(5);console.log('Nyra decoy flight, convoy, docking and EVA verified.');
 to(-6.4,.56);e();to(0,-21.95);e();confirm(1,'puzzle');
 for(let j=0;j<3;j++){for(let u=0;u<200&&!vaultLock.pass;u++)moveNeedle(vaultLock.last+50);latch()}
 tick(2);await go(5,2);to(0,-9);e();tick(7);await go(5,3);
 for(let n=3;n<=4;n++){
  press('KeyW');for(let j=0;j<900&&mode==='play';j++){
   const d=I().d,b=d.barriers.find(v=>!v.done&&v.s+I().p.z<3.15);
   if(b){if(b.kind==='duck')press('KeyZ');else if(b.kind==='rift')q();else press('Space')}
   tick(.06)
  }await go(5,n+1)
 }
 to(0,-13);e();tick(2);await go(6);console.log('Disguise, vault, locator and both chases complete.');
 to(0,-7);q();to(0,-15);q();tick(3);await go(6,2);g.keyDown('KeyJ');press('KeyW',5);tick(9);g.keys.clear();confirm(3);to(0,-48);e();confirm(3,'puzzle');
 nodes.circuit.children=Array.from({length:12},()=>({focus(){}}));for(const [i,v] of relaySolution)while(gridState[i]!==v)turnTile(i);
 assert(relayTrace(gridState).solved);resume();g.unlock();tick(2);await go(6,4);
 for(const [x,z] of [[0,-2],[-4,-16],[4,-30]]){
  to(x,z);q();tick(4.2);to(x,z-5)
 }
 to(0,-42);e();tick(2);await go(6,5);
 q();press('KeyR');press('KeyJ',4.8);for(let j=0;j<6&&step<7;j++){q();press('KeyJ',4.25);press('KeyR')}confirm(7);to(0,-21.42);e();tick(2);await go(7);
 console.log('Atlas command, robot, relay, memories and copies verified. Campaign handoff to Kryos.');
 assert.equal(save.done.length,7);assert.deepEqual(save.done,[0,1,2,3,4,5,6]);menu();switchStory();assert.deepEqual(save.fragments,[1,2]);
 let checked=0;
 for(let l=0;l<total;l++)for(let s=0;s<objectives[l].length;s++){
  await start(l,s);pauseGame();resume();restart();await clean();tick(.35);
  confirm(s);assert.equal(checkpoint,s);I().world.updateMatrixWorld();
  I().world.traverse(o=>{assert(o.matrixWorld.elements.every(Number.isFinite));if(o.isMesh)assert(o.material)});checked++
 }
 console.log(checked+' checkpoints loaded, paused, resumed, restarted. Release 3 save advanced to Kryos.');
 await start(10,1);tick(32);confirm(1,'dead');restart();await clean();confirm(1);
 await start(10,4);tick(6.51);assert(I().life<100);
 await start(10,4);tick(3);press('KeyR');tick(3.51);assert.equal(I().life,100);
 await start(7,2);press('KeyW',.52);tick(8.1);
 assert.equal(I().p.z,-3.5);assert.equal(I().btn,'Q');
 await start(7,0);
 tick(30.34);assert(I().d.loop<1);assert.equal(I().p.z,1);tick(9);
 press('KeyW',1.56);press('KeyA',.98);press('KeyQ');assert(I().d.replaying);
 press('KeyW',1.56);press('KeyD',.98);tick(31);assert.equal(I().btn,'E');press('KeyE',1.6);await clean();confirm(1);
 tick(2);press('KeyW',.85);press('KeyQ');confirm(2);
 press('KeyW',1.73);tick(8.5);assert.equal(I().p.z,-3.5);press('KeyQ');press('KeyR');press('KeyW',3.2);confirm(2);
 assert.equal(I().d.span,1);press('KeyQ');press('KeyW',4.7);confirm(3);
 press('KeyE');confirm(3,'puzzle');fourHint();turnGear(1,-1);resume();tick();press('KeyE');confirm(3,'puzzle');resetFourth();
 let count=0;while(!noon(fourthPanel.hours)&&count++<15){const advice=gearAdvice(fourthPanel.hours);assert(advice);turnGear(...advice)}
 assert(noon(fourthPanel.hours));resume();g.advanceFourth();tick(1.65);await clean();confirm(4);
 press('KeyW',1.76);press('KeyE',16.2);confirm(5);
 press('KeyW',2.14);press('KeyQ');confirm(6);press('KeyW',2.36);press('KeyE',1.76);confirm(6,'scene');
 assert(save.done.includes(7));assert.equal(save.level,8);assert(save.active);
 console.log('Kryos complete, including echo, bridge timeout and rewind, clock hints and cutscenes.');
 while(mode==='scene'&&level===7)advance();
 while(mode==='scene'&&level===8)advance();
 await clean();confirm(0);assert.equal(level,8);
 press('KeyW',1.54);press('KeyQ');confirm(1);press('KeyQ');press('KeyJ',4);await clean();confirm(2);
 tick(2.86);press('KeyR');press('KeyQ');press('KeyJ',5.2);confirm(3);
 press('KeyW',3.62);press('KeyE');confirm(3,'puzzle');fourHint();tune(0,5);tune(1,2);resume();g.advanceFourth();tick(11.12);await clean();confirm(4);
 press('KeyW',1.69);press('KeyE');await clean();confirm(5);
 tick(60);confirm(5,'dead');restart();await clean();confirm(5);
 g.keyDown('KeyJ');
 for(let j=0;step===5&&mode==='play'&&j<450;j++){
  let D=I().d;const target=D.tanks.filter(t=>t.hp>0).sort((a,b)=>b.o.position.z-a.o.position.z)[0];
  if(target&&D.lane!==target.lane)press(D.lane<target.lane?'KeyD':'KeyA');
  if(D.tanks.length>=3)press('KeyQ');
  tick(.24)
 }
 assert.equal(I().d.score,13);assert.equal(I().d.hull,100);await clean();confirm(6);
 press('KeyW',1.96);press('KeyA',1.17);press('KeyQ');confirm(6);press('KeyR');
 press('KeyD',2.36);press('KeyW',1.18);press('KeyQ');confirm(7);assert.equal(I().d.warnings.length,0);
 press('KeyA',1.16);press('KeyW',.53);assert(I().d.people.every(o=>!o.visible));press('KeyE',7);confirm(7,'scene');
 while(mode==='scene')advance();
 await clean();assert.equal(mode,'play');assert.equal(level,9);assert.equal(save.done.length,9);assert.deepEqual(save.fragments,[1,2]);assert(save.active);
 console.log('Solkar complete. Turret restart, defence, rail repairs, evacuation and chapter transition verified.');
 press('KeyW',2.32);press('KeyE',11.3);await clean();confirm(1);
 tick(50);confirm(1,'dead');restart();await clean();confirm(1);
 function waitUntil(cond,max=10){
  for(let j=0;j<max*50&&mode==='play'&&!cond();j++)tick();
  if(!cond())throw Error('Timed out at '+JSON.stringify({mode,step,level,p:I().p,task:I().task,btn:I().btn,life:I().life}))
 }
 const playDuel=async (chief)=>{
  let dodged=0,caught=0;
  const d=I().d.duel;
  if(chief)press('KeyH');
  while(d.hp>0){
   waitUntil(()=>d.stage==='warn'&&d.left<(chief?1.82:.9));
   const red=d.red;
   press(red?'KeyC':'KeyR',.4);
   if(red){assert.equal(d.stage,'open');dodged++}else{assert(d.stored);press('KeyQ');caught++}
   if(chief&&d.hp)press('KeyF',2.65)
  }
  assert(caught>=1);if(chief)assert(dodged>=1);
  tick(5.3);await clean()
 };
 await playDuel(false);confirm(2);
 press('KeyW',1.95);press('KeyA',1.16);press('KeyE');press('KeyE');tick(.13);
 press('KeyD',2.36);press('KeyE');press('KeyE');press('KeyE',1.71);await clean();confirm(3);
 await playDuel(true);confirm(4);
 press('KeyW',1.57);press('KeyE');confirm(4,'puzzle');fifthHint();
 fifthTurn(0);fifthTurn(1);fifthTurn(1);fifthTurn(3);fifthTurn(2);fifthTurn(3);
 assert(fifthReady());resume();g.fifthSolved();tick(1.58);await clean();confirm(5);
 press('KeyW',1.26);press('KeyE',8.31);assert.equal(I().d.reading,1);
 press('KeyW',2.14);press('KeyE',11.97);await clean();confirm(6);
 press('KeyW',1.79);press('KeyE',3.75);confirm(7);press('KeyW',.77);press('KeyQ',8.31);confirm(7,'scene');
 assert(save.done.includes(9));assert.equal(save.level,10);
 console.log('Tharion complete. Checked missed parries, defeat, restart, reflection, sweep dodge, both mirrors, archive, recordings and Sun Lance.');
 while(mode==='scene')advance();
 await clean();confirm(0);assert.equal(level,10);
 press('KeyW',1.25);press('KeyE');confirm(1);
 press('KeyW',1.12);press('KeyA',.42);press('KeyQ',1.67);
 assert(I().d.beds[0].ok);press('KeyR');
 press('KeyD',.9);press('KeyW',1.08);press('KeyQ',1.67);assert(I().d.beds[1].ok);
 press('KeyA',.9);press('KeyW',1.08);press('KeyQ',1.7);confirm(2);
 press('KeyD',.46);press('KeyW',1.03);press('KeyE');confirm(2,'puzzle');
 fifthHint();fifthTurn(3);resume();tick();press('KeyE');confirm(2,'puzzle');
 for(let j=0;j<40&&!fifthReady();j++){
  fifthHint();const hint=nodes.advice.textContent.match(/Row (\d), column (\d)/);
  assert(hint);fifthTurn((+hint[1]-1)*4+(+hint[2]-1))
 }
 assert(fifthReady());resume();g.fifthSolved();tick();confirm(3);
 press('KeyW',1.04);press('KeyE',6.71);await clean();confirm(4);
 press('KeyW',2.89);press('KeyR');press('KeyW',5.41);tick(8);await clean();confirm(5);
 press('KeyW',1.8);press('KeyA',.46);press('KeyQ',1.68);assert(I().d.fissures[0].ok);
 press('KeyR');press('KeyW',2.97);press('KeyD',.92);press('KeyQ',1.68);assert(I().d.fissures[1].ok);
 press('KeyA',.46);press('KeyW',3.91);tick(2.91);await clean();confirm(6);
 press('KeyW',3.81);press('KeyE');confirm(7);press('KeyQ');press('KeyQ');press('KeyE',6.66);confirm(7,'scene');
 while(mode==='scene')advance();
 await clean();confirm(0);assert.equal(level,11);assert.equal(save.done.length,11);
 console.log('Hollow complete. Checked patients, shadow, circuit, ward link, shelter, both bridges, family, knock response and transition to Kaia.');
 press('KeyW',1.57);press('KeyQ',7);await clean();confirm(1);
 tick(36);confirm(1,'dead');restart();await clean();confirm(1);
 press('KeyR');g.keyDown('KeyJ');
 for(let j=0;j<170&&mode==='play'&&step===1;j++)press('KeyQ',.16);
 g.keys.delete('KeyJ');await clean();confirm(2);
 press('KeyW',1.82);assert.equal(I().btn,'Q');press('KeyQ',1.34);
 press('KeyW',2.74);press('KeyJ',1.58);assert.equal(I().d.cross,1);
 press('KeyW',1.4);assert.equal(I().btn,'Q');press('KeyQ',1.3);
 press('KeyW',2.61);press('KeyJ',3.28);await clean();confirm(3);
 assert(!nodes.balance6.hidden);tick(5);assert.equal(I().d.secured,0);
 press('KeyH');assert(I().d.support);press('KeyQ',.12);
 for(let j=0;j<340&&mode==='play'&&step===3;j++){
  if(I().d.temp>.54)press('KeyQ',.1);else if(I().d.temp<.46)press('KeyJ',.1);else tick(.1)
 }
 await clean();confirm(4);assert(nodes.balance6.hidden);
 press('KeyW',1.9);press('KeyE',17.1);await clean();confirm(5);
 press('KeyA',.98);press('KeyW',1.36);press('KeyQ');
 press('KeyD',1.96);press('KeyW',1.18);press('KeyR');press('KeyQ');
 press('KeyA',.98);press('KeyW',1.39);press('KeyQ');confirm(6);
 assert.equal(save.checkpoints[11],6);
 assert(nodes.touchKeys.children.some(b=>b.dataset.code==='KeyE'&&!b.hidden),'Boarding button must remain available after the rescue');
 press('KeyW',.74);press('KeyE',4.1);await clean();confirm(7);
 press('KeyH');assert(I().d.support);
 for(let j=0;j<510&&mode==='play'&&!I().fin;j++){
  const a=I().d.rings.find(g=>!g.checked).o.position,p=I().p;
  const x=a.x-p.x,y=a.y-p.y;
  if(Math.abs(x)>.96)press(x>0?'KeyD':'KeyA',.1);
  else if(Math.abs(y)>.83)press(y>0?'KeyW':'KeyS',.1);
  else tick(.1)
 }
 assert.equal(I().d.passed,5);tick(1.62);confirm(7,'scene');
 while(mode==='scene')advance();
 await clean();confirm(0);assert.equal(level,12);
 console.log('Aetheris complete. Checked shields, defeat, ice bridges, evacuation pressure, theft, rescue domes and five flight gates.');
 press('KeyW',1.84);press('KeyE',8.14);await clean();confirm(1);
 press('KeyQ');press('KeyR');press('KeyJ',9);await clean();confirm(2);
 for(let i=0;i<3;i++){
  press('KeyW',.6);assert.equal(I().btn,'Space');
  press('Space',1.33);assert.equal(I().d.current,i+1);assert(I().grounded);assert.equal(I().btn,'E');
  press('KeyE',.22);assert.equal(I().d.cables.length,i+1)
 }
 tick(1.6);await clean();confirm(3);
 press('KeyQ');press('KeyR');press('KeyJ',14);await clean();confirm(4);
 function checkPlate(){
  const {world,cam,d}=I();
  world.updateMatrixWorld(true);
  const plate=d.titan.plates[step-4].bar.getWorldPosition(new THREE.Vector3());
  const ray=new THREE.Raycaster(cam.position,plate.clone().sub(cam.position).normalize(),0,cam.position.distanceTo(plate));
  assert.equal(ray.intersectObject(d.titan.weapon,true).length,0,'Hammer covers plate '+step)
 }
 press('KeyQ');assert.equal(I().d.hp,11);
 tick(2.14);assert(I().life<100);restart();await clean();press('KeyR');tick(2.13);assert.equal(I().life,100);checkPlate();
 press('KeyQ');press('KeyJ',6.8);await clean();confirm(5);
 for(let i=5;i<=6;i++){
  press('KeyJ',.88);assert.equal(I().d.hp,13);
  press('KeyW',1.07);press(i===5?'KeyA':'KeyD',.8);
  assert.equal(I().btn,'Space');press('Space',1.17);assert(I().d.high);assert(I().d.exposed);checkPlate();tick(.43);checkPlate();
  press('KeyQ');press('KeyJ',10);await clean();confirm(i+1)
 }
 press('KeyW',1.45);press('Space');press('KeyW',1.66);assert.equal(I().btn,'E');
 press('KeyE');await clean();confirm(8);assert(!nodes.clutch6.hidden);
 press('Space');assert.equal(I().d.count,0);press('KeyH');assert(I().d.support);
 for(let j=0;j<3;j++){
  waitUntil(()=>nodes.ready6.textContent==='Lock now'&&I().d.cool<0);
  if(j===1)nodes.lock6.onclick();else press('Space');
  assert.equal(I().d.count,j+1)
 }
 tick(8);confirm(8,'scene');while(mode==='scene')advance();
 await clean();confirm(0);assert.equal(level,13);assert.equal(save.done.length,13);
 console.log('Malgrath complete. Checked beasts, guards, cables, shield, all three plates, gravity jumps, reactor timing and chapter transition.');
 const walk7=(x,z)=>{
  for(const [axis,positive,negative,target] of [['x','KeyD','KeyA',x],['z','KeyS','KeyW',z]]){
   const dif=target-I().p[axis];if(Math.abs(dif)>.09)press(dif>0?positive:negative,Math.abs(dif)/5.1)
  }
 };
 const see=async(n,t=14)=>{tick(t);await clean();confirm(n)};
 const submit=async(n,seq)=>{
  assert.equal(mode,'puzzle');hintSeven();submitSeven();assert.equal(mode,'puzzle');
  for(const i of seq)chooseSeven(i);assert(sevenReady());submitSeven();await see(n)
 };
 press('KeyW',1.78);press('KeyQ');await see(1);
 walk7(-5.55,-4.5);press('KeyE');assert.equal(I().d.scanned,1);
 walk7(5.55,-4.5);press('KeyE');assert.equal(I().d.scanned,2);
 walk7(0,-8.36);press('KeyE');await see(2);
 walk7(0,-8.36);press('KeyE');confirm(2,'puzzle');
 chooseSeven(1);chooseSeven(3);submitSeven();assert(!sevenReady());resume();tick();press('KeyE');
 assert.deepEqual(board7.picks,[1,3]);openSeven('proof',true);await submit(3,[0,2]);
 press('KeyQ');press('KeyW',3.76);assert.equal(I().life,100);press('KeyR');press('KeyW',4.21);assert.equal(I().btn,'E');
 press('KeyE');await clean();confirm(4);
 press('KeyW',1.75);press('KeyE');await submit(5,[2,0,1]);
 press('KeyW',1.68);press('KeyE');await see(6);
 press('KeyW',1.68);press('KeyE');await submit(7,[0,0,1,2]);
 press('KeyW',1.73);tick(4.4);assert.equal(I().btn,'E');press('KeyJ');assert(I().d.beat<1);tick(4.2);press('KeyE');await see(8);
 press('KeyW',1.61);press('KeyQ',4.8);tick(9.1);confirm(8,'scene');assert(save.done.includes(13));assert.equal(save.level,14);
 while(mode==='scene')advance();await clean();confirm(0);assert.equal(level,14);
 console.log('Elara complete. Tested incorrect evidence, reopening the case, the scanner gantry, signals, dial, prediction and creation record.');
 press('KeyW',2.57);press('KeyE');await see(1);
 for(let i=0;i<3;i++){
  press('KeyW',.64);assert.equal(I().btn,'Q');press('KeyQ');press(i===1?'KeyD':'KeyA',1.86);assert.equal(I().d.perfect,i+1);assert(I().grounded)
 }
 await see(2,2);tick(60);confirm(2,'dead');restart();await clean();confirm(2);
 press('KeyR');press('KeyQ');press('KeyJ',2.81);assert.equal(I().d.guards.filter(a=>a.hp>0).length,1);
 press('KeyQ');press('KeyJ',4.53);await clean();confirm(3);
 press('KeyW',.69);press('Space',3.32);assert(!I().d.trip);assert.equal(I().d.cursor,0);
 press('KeyH');assert(I().d.boost);
 for(let i=0;i<2;i++){
  if(i)press('KeyW',.69);
  press('Space',1.58);assert(I().d.trip);press('KeyQ');assert(I().d.trip.hook);tick(2.85)
 }
 await see(4,2);press('KeyW',1.69);press('KeyE');confirm(4,'puzzle');
 for(let i=0;i<5&&!sevenReady();i++){
  hintSeven();const clue=board7.msg.match(/stone (\d)/);assert(clue,board7.msg);chooseSeven(+clue[1]-1)
 }
 assert(sevenReady());submitSeven();await see(5);
 press('KeyQ');press('KeyR');press('KeyJ',3.6);assert(I().d.lift>0);
 press('KeyQ');assert(!I().d.lift);press('KeyJ',5.92);await clean();confirm(6);
 walk7(-5.2,-5);press('KeyE');tick(9);assert.equal(I().d.scanned,1);
 walk7(5.2,-7);press('KeyE');tick(9);assert.equal(I().d.scanned,2);
 walk7(0,-12.13);press('KeyE');await see(7);
 press('KeyW',2.06);press('KeyE');tick(12.12);assert(I().d.gift.visible);assert.equal(I().btn,'Q');
 press('KeyQ');await see(8);press('KeyW',1.8);press('KeyE');tick(7.21);
 assert.equal(I().d.record,1);press('KeyW',3.48);press('KeyE');
 for(const duration of [.48,2.66,4.17]){
  tick(duration);
  const {cam,world,d}=I();world.updateMatrixWorld(true);
  const visible=d.screens.filter(o=>{
   if(!o.visible||o.scale.y<.4)return false;
   const p=o.getWorldPosition(new THREE.Vector3()).project(cam);
   return Math.abs(p.x)<.93&&Math.abs(p.y)<.8&&Math.abs(p.z)<1
  });
  assert(visible.length>=6,'The gallery camera should frame both walls');
  if(d.clock>3)assert(visible.length>=20);
 }
 tick(3.8);confirm(8,'scene');
 while(mode==='scene')advance();
 await clean();confirm(0);assert.equal(level,15);assert.equal(save.done.length,15);
 console.log('Zevran complete. Checked sentinel, grapple, offer, recordings and transition into Eidolon.');
 press('KeyW',1.56);assert(I().life<100);restart();await clean();
 press('KeyQ');press('KeyW',4.26);press('KeyE');await see(1);
 function lockTest(){
  press('KeyE');assert.equal(mode,'puzzle');turn8();assert.equal(mode,'puzzle');
  pickHint8();lift8(0);resume();tick();press('KeyE');assert.equal(mode,'puzzle');
  const pins=I().d.pins;assert.equal(picks8,pins);
  for(let j=0;j<pins.length;j++){
   const i=step===1?j:pins.length-1-j;
   for(let m=0;m<3&&pins[i]!==2;m++)lift8(i)
  }
  assert(pins.every(p=>p===2));turn8()
 }
 walk7(0,-10);lockTest();await see(2);
 walk7(0,-8.41);press('KeyE');assert(!I().d.lamps[1].coins.visible);press('KeyE');
 walk7(-4,-7.48);press('KeyE');walk7(4,-7.48);press('KeyE');
 assert(!I().d.gate.userData.leaf.visible);
 walk7(4,-14.84);walk7(0,-14.84);press('KeyE');await see(3);
 press('KeyQ');assert(I().d.ready);walk7(3.38,-9.61);press('KeyE');await see(4);
 walk7(-5,-5.5);press('KeyE');assert(save.fragments.includes(15));walk7(0,-5.5);press('KeyE');await see(5,22);
 tick(36);confirm(5,'dead');restart();await clean();
 for(const phase of [5,6]){
  const d=I().d;
  press('KeyJ');assert.equal(d.hp,d.max);press('KeyH');assert(d.boost);press('KeyQ');tick(.45);
  for(let j=0;j<d.max;j++){
   const a=d.cast[d.target];assert(a.ring.visible);walk7(a.x,1);press('KeyJ',.11);
   assert.equal(d.hp,d.max-j-1);tick(.36)
  }
  await see(phase+1)
 }
 walk7(0,-5.4);lockTest();await see(8,18);
 walk7(0,-22.35);assert(I().d.cast.every(a=>!a.o.visible));
 press('KeyE');tick(7);confirm(8,'scene');while(mode==='scene')advance();await clean();
 assert.equal(level,16);confirm(0);assert.equal(save.done.length,16);
 console.log('Eidolon complete. Checked detection, veil, pins both ways, coins, witness, dinner, death, restart, both mirror fights and erased names.');
 walk7(-1.91,-4);assert.equal(I().d.index,1);assert(Math.abs(I().p.x-I().d.cast[0].o.position.x-5.76)<.01);
 walk7(1.86,-9);walk7(0,-14.44);await see(1);
 walk7(-4,-4);press('KeyE');assert(save.fragments.includes(16));walk7(0,-8.6);press('KeyE');tick(5);
 assert(I().d.front.visor.position.x>.6);await see(2);
 walk7(-3.38,-4);press('Space');walk7(-3.38,-12);press('KeyQ');assert.equal(I().d.index,1);
 walk7(3.38,-23);press('KeyQ');await see(3);
 tick(4.5);assert(I().life<100);press('KeyH');
 for(let j=0;j<2;j++){
  waitUntil(()=>I().d.phase==='incoming');press('KeyR');assert.equal(I().d.phase,'counter');press('KeyQ')
 }
 await see(4);walk7(0,-9);press('KeyE');await see(5,24);
 tick(35);confirm(5,'dead');restart();await clean();
 for(const phase of [5,6]){
  const d=I().d;if(phase===6)press('KeyH');
  for(let j=0;j<d.max;j++){
   waitUntil(()=>d.phase==='incoming');press(d.unblockable?'KeyC':'KeyR');
   assert.equal(d.phase,'counter');
   if(phase===6&&j>0){press('Key'+d.last);assert.equal(d.hp,d.max-j);assert.equal(d.phase,'counter')}
   press('Key'+(j%2?'F':'Q'));assert.equal(d.hp,d.max-j-1)
  }
  await see(phase+1)
 }
 press('KeyF');tick(8);assert.equal(I().d.stage,1);assert.equal(I().btn,'R');
 press('KeyR');await see(8);walk7(0,-11.27);press('KeyE');tick(7);assert(I().d.shutters[1].position.x>30);
 tick(6);confirm(8,'scene');while(mode==='scene')advance();
 await clean();confirm(0);assert.equal(level,17);assert.equal(save.done.length,17);assert.deepEqual(save.fragments,[1,2,15,16]);
 console.log('Garrison complete. Checked formation, failed parries, adaptive armour, mercy, shutters and transition.');
 walk7(5,-5.6);press('KeyE');assert(save.fragments.includes(17));
 walk7(-3.7,-6);press('KeyQ');assert.equal(I().d.count,1);walk7(3.71,-16.31);press('KeyQ');await see(1);
 tick(2.6);assert(I().life<100);assert.equal(I().d.convoy.position.z,-1);
 g.keyDown('KeyR');press('KeyW',6.34);tick(2);g.keys.delete('KeyR');await see(2);
 tick(44);confirm(2,'dead');restart();await clean();press('KeyQ');assert(I().d.heat>0);press('KeyF');
 press('KeyR');press('KeyJ',14.6);await see(3);
 tick(5);assert(I().life<100);press('KeyH');assert(I().d.boost);
 for(let i=0;i<6;i++){
  const d=I().d;
  while(d.index!==d.lane)press(d.lane<d.index?'KeyD':'KeyA');
  press('KeyJ',.99);assert.equal(d.count,i+1);tick(.23)
 }
 await see(4);assert.equal(I().d.party.length,11);
 walk7(0,-15);press('KeyE');tick(7);assert(I().d.king.visible);await see(5);
 for(const [x,z] of [[-3.97,-5],[3.85,-10],[0,-16.39]]){
  walk7(x,z);press('KeyR',1.12)
 }
 assert.equal(I().d.count,3);walk7(0,-20.62);press('KeyQ');tick(9.2);
 assert(I().d.city.every(a=>a.o.position.y<0));await see(6);
 walk7(0,-7.9);press('KeyR',6.43);assert.equal(I().d.count,11);await see(7,15);
 for(const [x,z] of [[-3.9,-6],[4.14,-13.82],[-3,-22.17]]){walk7(x,z);press('KeyE')}
 await see(8);
 press('KeyW',3.7);assert(I().p.z>-11);press('KeyQ');tick(.55);press('KeyR');
 walk7(0,-28);press('KeyQ');tick(.54);walk7(0,-43.5);press('KeyE');await see(9);
 walk7(0,-11);press('KeyE');tick(11);assert(!I().d.earth.visible);tick(8);confirm(9,'scene');while(mode==='scene')advance();
 await clean();confirm(0);assert.equal(level,18);assert.equal(save.done.length,18);
 console.log('Zero Hour complete. Checked convoy, shield, defeat, waves, cannon, frozen missiles, kinetic strike, every teammate, escape and observation port.');
 function boardTest(){
  press('KeyE');assert.equal(mode,'puzzle');submit9();assert.equal(mode,'puzzle');
  const b=matrix9;hint9();rotate9(0);resume();tick();press('KeyE');assert.equal(matrix9,b);
  if(b.radio){
   for(let i=0;i<3;i++)for(let j=0;j<4&&b.knobs[i]!==b.tune[i];j++)rotate9(i)
  }else{
   for(const i of b.path)for(let j=0;j<4&&!good9(b.tiles[i]);j++)rotate9(i)
  }
  assert(ready9());submit9()
 }
 walk7(0,-8.72);boardTest();await see(1);
 press('KeyW',2);assert(I().p.z>-6.2);press('KeyQ',1.88);assert.equal(I().d.count,1);
 walk7(0,-19);press('KeyQ',1.85);assert.equal(I().d.count,2);
 walk7(0,-34);press('KeyE');await see(2);
 press('KeyH');press('KeyR');assert(I().d.slow>7);walk7(0,-31);press('KeyE');await see(3);
 // Chapter 19. Touch and keyboard both need to reach the clocks from either rail.
 const tap9=code=>{
  const button=nodes.touchKeys.children.find(b=>b.dataset.code===code);
  assert(button&&!button.hidden,'Missing touch button '+code);
  button.setPointerCapture=()=>{};button.onpointerdown({pointerId:1});button.onpointerup();tick()
 };
 for(const side of ['KeyA','KeyD']){
  await start(18,2);tap9('KeyR');tap9('KeyH');
  assert(I().d.slow>7.9&&I().d.slow<=8);
  const remaining=I().d.slow;tap9('KeyH');assert(I().d.slow<remaining);
  press(side,.9);assert(Math.abs(I().p.x)>4.2);
  press('KeyW',5.45);assert.equal(I().btn,'');tap9('KeyE');confirm(2);
  press('KeyW',1.5);assert.equal(I().btn,'E');tap9('KeyE');tick(3);await clean();confirm(3)
 }
 for(const side of [-1,1]){
  await start(18,2);
  const first=I().d.marks[0];
  I().p.set(side*4.32,0,first.z);first.t=side*Math.PI/2-first.rate*.02;tick();
  assert.equal(I().life,100,'High swing must clear Lyra')
 }
 await start(18,2);
 const swing=I().d.marks[0];
 press('KeyW',1.82);assert(!swing.gate.visible);assert(I().d.marks[1].gate.visible);
 press('KeyS',.98);assert(swing.gate.visible);assert.equal(swing.bob.material.opacity,1);
 await start(18,2);
 const direct=I().d.marks[0];press('KeyR');
 I().p.set(0,0,direct.z);direct.t=-.16;tick();assert.equal(I().life,87);
 tick(.86);assert.equal(I().life,87,'One hit per continuous contact');
 tick(1.2);assert(!direct.contact);direct.t=0;tick();assert.equal(I().life,74);
 console.log('Pendulums checked on both rails, touch exit, active assist, overhead clearance and repeat contact.');
 await start(18,3);
 press('KeyQ');assert.equal(I().d.count,0);
 press('KeyH');press('KeyR');
 for(let i=0;i<3;i++){
  const a=I().d.marks[i];waitUntil(()=>a.ready,32);press('KeyQ');assert.equal(I().d.count,i+1)
 }
 await see(4);walk7(-2.9,-5);assert(I().p.z>-2.2);
 for(const [x,z] of [[-2.9,-10],[0,-20],[2.92,-30]]){
  walk7(x,I().p.z);press('KeyQ');walk7(x,z);assert(Math.abs(I().p.z-z)<.2);
 }
 press('KeyE');await see(5);walk7(4.21,-6);press('KeyE');assert(save.fragments.includes(18));
 walk7(-2.73,-10);press('KeyE');await see(6,19);walk7(.8,-9.27);
 for(let j=0;j<3;j++)press('KeyQ');tick(2.23);assert.equal(I().d.count,5);press('KeyE');await see(7);
 walk7(2.44,-11);boardTest();await see(8,16);walk7(0,-10);boardTest();await see(9,27);
 for(const [x,z] of [[-3,-6],[3,-14],[0,-22]]){walk7(x,z);press('KeyQ',1.66)}
 assert.equal(I().d.count,3);walk7(0,-29.42);press('KeyE');tick(10);assert(I().d.crew.every(a=>!a.visible));
 assert.equal(nodes.chat.textContent,'35:59:59');tick(5);confirm(9,'scene');while(mode==='scene')advance();
 console.log('A Universe in a Bottle complete. Checked both circuits, hints and retry, rewinds, slow time, clocks, phase crossing, knock, tuning, ending and transition to Orinth.');
 await clean();confirm(0);assert.equal(level,19);assert.equal(save.done.length,19);assert(save.active);
 assert.deepEqual(save.fragments,[1,2,15,16,17,18]);
 const doBoard10=seq=>{
  press('KeyE');assert.equal(mode,'puzzle');submit10();assert.equal(mode,'puzzle');
  hint10();const b=panel10;change10(seq[0]);resume();tick();press('KeyE');assert.equal(panel10,b);
  for(const i of seq.slice(1))change10(i);
  assert(ready10(b));submit10()
 };
 for(let mask=0;mask<16;mask++){
  const testBoard=panelState10('wheel');
  testBoard.slots=testBoard.slots.map((_,i)=>mask>>i&1);show10(testBoard);
  for(let j=0;j<4&&!ready10(testBoard);j++){hint10();const match=nodes.feed10.textContent.match(/\((\d)\)/);assert(match);change10(+match[1]-1)}
  assert(ready10(testBoard));resume()
 }
 walk7(-4.22,-5.46);tap9('KeyE');assert(save.fragments.includes(19));
 walk7(0,-11.9);press('KeyE');await see(1,15);
 press('KeyQ');walk7(-4.71,-8);press('KeyE');assert.equal(I().d.count,0);
 for(const [x,z] of [[0,-12],[-4.71,-8],[4.71,-8]]){walk7(x,z);press('KeyE')}
 await see(2);
 function upside10(turns){
  press('KeyQ');assert(!I().d.flip);
  for(let i=0;i<turns;i++){
   press('KeyW',3);assert.equal(I().btn,'Q');tap9('KeyQ');tick(.77);
   assert.equal(I().d.upper,i%2===0);assert.equal(I().d.count,i+1);
   if(i===0){
    tap9('KeyQ');tick(.78);assert(!I().d.upper);assert.equal(I().d.count,0);
    tap9('KeyQ');tick(.78);assert(I().d.upper)
   }
   if(step===7){press('KeyH');press('KeyR')}
  }
  press('KeyD',2.3);assert.equal(I().btn,'E');tap9('KeyE')
 }
 upside10(2);await see(3);walk7(0,-11.65);doBoard10([0,1,1,1,2,2]);await see(4);
 press('KeyR');press('KeyH');press('KeyW',7.31);assert.equal(I().life,100);
 tap9('KeyE');await see(5);
 for(const [x,z] of [[-3.7,-5],[3.7,-12.7],[0,-20.4]]){walk7(x,z);press('KeyE')}
 await see(6,17);walk7(0,-11.71);doBoard10([0,1,2]);await see(7,15);upside10(4);
 await see(8);
 for(const [x,z] of [[-3.4,-6],[3.4,-14],[0,-22]]){walk7(x,z);press('KeyQ',1.73)}
 await see(9);walk7(0,-12.1);press('KeyE');tick(6);assert(I().d.hunt.visible);tick(5);assert(!I().d.axiom.visible);
 tick(5);confirm(9,'scene');while(mode==='scene')advance();await clean();confirm(0);
 assert.equal(level,20);assert.equal(save.done.length,20);
 console.log('The Forgotten Equation complete. Checked camp, echo, both inversions including backtracking, barriers, dials, cycles, all 16 link states, wells and ambush.');
 for(const permutation of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){
  const wings=panelState10('fleet');wings.slots=permutation;show10(wings);
  for(let n=0;n<2&&!ready10(wings);n++){hint10();const m=nodes.feed10.textContent.match(/\((\d)\)/);assert(m);change10(+m[1]-1)}
  assert(ready10(wings));resume()
 }
 walk7(3,-3.65);press('KeyE');assert(save.fragments.includes(20));walk7(0,-8);doBoard10([0,0]);await see(1,7);
 function checkReticle10(){
  const {p,d,cam}=I();
  const aim=new THREE.Vector3(p.x,p.y+1,d.track.z).project(cam);
  const sight=d.reticle.position.clone().project(cam);
  assert(Math.hypot(aim.x-sight.x,aim.y-sight.y)<.0001)
 }
 press('KeyD',1);checkReticle10();tick(3.46);assert.equal(I().d.count,0);assert(I().d.boost);
 press('KeyQ',23);await see(2);
 tick(38);confirm(2,'dead');restart();await clean();confirm(2);assert.equal(I().life,100);
 g.keyDown('KeyQ');g.keyDown('KeyR');press('KeyJ',16);await see(3,.2);
 g.keyDown('KeyQ');tick(1.8);checkReticle10();press('KeyJ',.9);assert.equal(I().d.marks[0].hp,11);
 for(let i=0;i<2;i++){
  tick(1.94);assert.equal(I().btn,'E');tap9('KeyE');assert(I().d.marks[i].open);
  press('KeyJ',2.37);assert.equal(I().d.count,i+1)
 }
 await see(4,2);
 press('KeyQ',1.5);tap9('KeyE');tick(5);assert(I().d.fort.visible);await see(5,9);
 press('KeyQ',18.1);assert.equal(I().life,100);await see(6,2);
 press('KeyQ',11.3);await see(7,1);press('KeyH');press('KeyQ',7.8);assert.equal(I().btn,'E');
 tap9('KeyE');tick(7);assert(I().d.pod.visible);assert(I().d.halves[0].position.x<-5);
 await see(8,9);press('KeyQ',13.4);assert.equal(I().btn,'E');tap9('KeyE');
 tick(10);assert(I().d.crown.visible);
 const metals=new Set();I().d.king.traverse(o=>{if(o.isMesh)metals.add(o.material.color.getHex())});assert(metals.size>=4);
 tick(7);assert(I().d.fleet.every(o=>!o.visible));tick(4);confirm(8,'scene');
 while(mode==='scene')advance();
 console.log('The Last Flight of the Phoenix complete through fleet disappearance.');
 await clean();confirm(0);assert.equal(level,21);assert.equal(save.done.length,21);assert(save.active);
 function board11Test(answers){
  tap9('KeyE');assert.equal(mode,'puzzle');const state=console11;
  commit11();assert.equal(mode,'puzzle');hint11();pick11(0);
  resume();tick();press('KeyE');assert.equal(console11,state);
  if(state.cards){
   assert.equal(state.pick,0);
   pick11((answers[0]+1)%3);commit11();assert.equal(state.round,0);
   for(const a of answers){hint11();pick11(a);commit11()}
  }else{
   assert.deepEqual(state.selected,[0]);pick11(0);pick11(3);commit11();hint11();
   assert.equal(mode,'puzzle');pick11(3);for(const a of answers)pick11(a);commit11()
  }
  assert(state.closed);assert.equal(mode,'play')
 }
 tap9('KeyQ');assert.equal(I().d.count,0);
 walk7(4,-2.13);tap9('KeyE');assert(save.fragments.includes(21));walk7(.85,-6.37);
 for(let i=0;i<3;i++)tap9('KeyQ');tap9('KeyE');assert(!I().d.cinema);
 tick(2.14);assert.equal(I().d.count,5);tap9('KeyE');await see(1);
 tap9('KeyQ');assert(I().d.echo.visible);tick(6);assert(!I().d.echo.visible);
 press('KeyH');assert(I().d.echo.visible);walk7(-3.8,-6.5);tap9('KeyE');await see(2,9);
 for(const [x,z] of [[-3.6,-6.4],[3.6,-16.9]]){walk7(x,z);press('KeyQ',2.09)}
 await see(3,11);press('KeyW',1.33);assert(I().p.z>-2.6);
 g.keyDown('KeyQ');
 for(const [i,x] of [-4.4,4.4,0].entries()){
  walk7(x,I().p.z);walk7(x,-9.35*(i+1));assert(Math.abs(I().p.z+9.35*(i+1))<.18)
 }
 g.keys.delete('KeyQ');tap9('KeyE');await see(4,2);
 walk7(0,-8.61);board11Test([0,2,1]);await see(5,16);
 press('KeyH');g.keyDown('KeyQ');
 for(const [x,z] of [[-5,-7],[5,-7],[0,-11.6]]){walk7(x,z);tick(1.49)}
 g.keys.delete('KeyQ');await see(6,3);
 tap9('KeyR');tick(4.07);assert.equal(I().d.count,0);assert(I().life<100);
 press('KeyH');g.keyDown('KeyQ');const hp11=I().life;
 for(let j=1;j<=3;j++){waitUntil(()=>I().d.open);tap9('KeyR');assert.equal(I().d.count,j)}
 assert.equal(I().life,hp11);await see(7,10);
 walk7(0,-11.28);board11Test([1,0,2]);await see(8,13);
 press('KeyD',1);const heldAt=I().d.weaver.position.z;press('KeyQ',1.21);assert.equal(I().d.weaver.position.z,heldAt);
 walk7(0,1);g.keyDown('KeyQ');press('KeyW',5.2);assert.equal(I().d.cinema,'release');
 tick(6);assert(!I().d.tether.visible);await see(9,7);
 walk7(0,-10);tap9('KeyE');tick(11);confirm(9,'scene');while(mode==='scene')advance();
 await clean();confirm(0);assert.equal(level,22);assert.equal(save.done.length,22);
 console.log('Mira complete. Knock, pulse, rescues, false bridges, recall and retry, reflected blades, replicas, escort recovery, map and fleet restored.');
 walk7(4.79,-5.64);tap9('KeyE');assert(save.fragments.includes(22));walk7(0,-13.47);tap9('KeyQ');await see(1,10);
 g.keyDown('KeyA');g.keys.delete('KeyA');assert.equal(I().d.lane,0);
 press('ArrowRight',.22);assert.equal(I().d.lane,1);
 tap9('KeyQ');assert(!I().d.travel);tap9('KeyF');tap9('KeyQ');assert(!I().d.travel);
 g.keyDown('KeyR');
 for(const [i,k] of ['', 'KeyX','','KeyF','KeyX'].entries()){
  if(k)tap9(k);tap9('KeyQ');tick(.73);assert.equal(I().d.row,i+1)
 }
 await see(2,3);walk7(0,-11.43);board11Test([0,2,4]);await see(3,11);
 tick(16);confirm(3,'dead');restart();await clean();confirm(3);press('KeyR',6);await see(4,11);
 tick(42);confirm(4,'dead');restart();await clean();confirm(4);
 press('KeyH');g.keyDown('KeyR');press('KeyJ',16.17);await see(5,1.65);
 walk7(0,-10.73);board11Test([1,2,4]);await see(6,15);
 walk7(0,-9.21);press('KeyQ',2.12);tap9('KeyE');await see(7,10);
 tap9('KeyJ');tick(.85);tap9('KeyJ');assert.equal(I().d.hits,1);assert.equal(I().d.counter,1);
 tap9('KeyH');assert.match(nodes.chat.textContent,/Use Q next/);
 for(const k of ['Q','F','J','Q','F','J']){tick(.88);tap9('Key'+k)}
 assert.equal(I().d.hits,7);await see(8,15);
 walk7(-5,-6);tick(3.16);assert.equal(I().d.count,0);assert(I().life<100);
 for(const [i,[x,z]] of [[-5,-6],[5,-6],[0,-2]].entries()){
  walk7(x,z);waitUntil(()=>I().d.alert.visible);tap9('KeyC');tick(1.95);assert.equal(I().d.count,i+1)
 }
 await see(9,11);walk7(0,-7.1);press('KeyQ',2.54);assert(!I().d.wire.visible);walk7(0,-16.36);tap9('KeyE');
 tick(7);assert.equal(nodes.chat.textContent,'0.000000%');tick(3);assert(I().d.marks.every(o=>o.visible));
 tick(5);confirm(9,'scene');while(mode==='scene')advance();
 await clean();confirm(0);assert.equal(level,23);assert.equal(save.done.length,23);assert.deepEqual(save.fragments,[1,2,15,16,17,18,19,20,21,22]);assert(save.active);
 console.log('Atlas complete. Checked sentries, directives, adaptive counters, loop, prediction, handoff to Kaia.');
 const spot12=(a)=>{walk7(a.x,a.z);assert(Math.hypot(I().p.x-a.x,I().p.z-a.z)<.3,'missed '+I().d.type+' '+I().task+' / '+JSON.stringify(I().p))};
 const tap12=k=>tap9('Key'+k),hold12=(k,n=2.26)=>press('Key'+k,n);
 const pass12=async (s,n=22)=>{await see(s,n);assert(I().cam.position.toArray().every(Number.isFinite));};
 const nextNode=()=>I().d.nodes[I().d.count];
 const three12=fn=>{for(const a of I().d.nodes){spot12(a);fn(a)}};
 const answer12Test=seq=>{
  tap12('E');assert.equal(mode,'puzzle');pick12((seq[0]+1)%3);apply12();assert.equal(I().d.round,0);resume();tick();tap12('E');
  for(const i of seq){hint12();pick12(i);apply12()}assert.equal(mode,'play')
 };
 walk7(4,-1.33);tap12('E');assert(save.fragments.includes(23));
 walk7(0,-3);hold12('W');assert(I().p.z>-4.2);hold12('Q');walk7(0,-14);await pass12(1);
 three12(()=>hold12('R',1.38));await pass12(2);
 three12(a=>{const k=a.c===0x70ebff?'Q':'R';hold12(k==='Q'?'R':'Q',.26);hold12(k,1.44)});await pass12(3);
 walk7(0,-11);tap12('E');await pass12(4);
 walk7(0,-11);hold12('R');assert.equal(I().d.stage,0);hold12('Q');hold12('R');await pass12(5);
 for(const a of I().d.nodes.slice(0,11)){spot12(a);tap12('E');assert.equal(mode,'puzzle');assert.equal(pane12.i,a.n);apply12();tick()}
 assert.equal(I().d.talked.size,11);walk7(0,-16);tap12('E');await pass12(6);
 walk7(0,-10.5);tap12('E');pick12(2);apply12();assert.equal(mode,'puzzle');pick12(1);pick12(3);apply12();assert.deepEqual(save.gear12,{cells:[0,1],assault:true});await pass12(7);
 three12(()=>{tap12('R');tick(5);assert.equal(I().d.stage,0);tap12('R');tap12('J')});await pass12(8);
 three12(()=>tap12('E'));await pass12(9);walk7(0,-12);tap12('E');tick(18);confirm(9,'scene');while(mode==='scene')advance();await clean();confirm(0);assert.equal(level,24);assert(save.done.includes(23));
 console.log('Kaia complete. Checked all twelve conduits, surrender, all eleven conversations, workshop, kit expiry, seals, final audience and handoff.');
 const flyTest12=async(key,n)=>{
  hold12('A',.47);hold12('D',.24);assert(I().p.x<-.5);
  g.keyDown('KeyQ');if(key)g.keyDown('Key'+key);await pass12(n,26)
 };
 const guardTest12=()=>{
  const d=I().d;
  for(let j=0;j<3;j++){
   if(d.nodes.length)spot12(nextNode());
   waitUntil(()=>I().btn==='R');tap12('R');tap12('Q');assert.equal(d.count,j+1)
  }
 };
 const riftTest12=()=>{
  for(let j=0;j<4;j++){if(step===9)g.keyDown('KeyR');tick();tap12('Q');tick(1.01);assert.equal(I().d.count,j+1)}
  tap12('F')
 };
 const hurlTest12=()=>three12(()=>{hold12('Q',1.44);tick(.61)});
 await flyTest12('J',1);
 three12(()=>{hold12('Q',1.2);tap12('J')});await pass12(2);
 tick(40);confirm(2,'dead');restart();await clean();confirm(2);
 guardTest12();await pass12(3);hurlTest12();await pass12(4);
 riftTest12();await pass12(5);three12(()=>{tap12('R');tap12('J')});await pass12(6);
 tap12('J');tick(.83);tap12('J');assert.equal(I().d.count,1);
 for(const k of ['Q','F','J','Q','F']){tick(.89);tap12(k)}
 await pass12(7);guardTest12();await pass12(8);walk7(0,-10.5);answer12Test([1,2,0]);await pass12(9);
 tap12('Q');assert(!I().d.arc);riftTest12();await pass12(10);await flyTest12('',11);
 spot12(nextNode());hold12('Q');tick(60);assert.equal(I().d.count,0);spot12(nextNode());hold12('Q');tap12('R');tick(60);assert.equal(I().d.count,1);
 for(let i=0;i<2;i++){spot12(nextNode());hold12('Q',1.6)}
 await pass12(12);walk7(0,-10.5);answer12Test([1,2,0]);await pass12(13);
 console.log('Three fronts, defeat and restart, five Axioms, all six pairs and both versions of the minute verified.');
 hurlTest12();await pass12(14);riftTest12();await pass12(15);guardTest12();await pass12(16);await flyTest12('E',17);
 three12(()=>hold12('Q'));await pass12(18);
 for(const k of 'FJQERFJ'){waitUntil(()=>I().btn===k);tap12(k)}await pass12(19);
 walk7(6.32,-12.88);tap12('E');assert(save.fragments.includes(24));walk7(0,-14);tap12('E');assert(!I().d.cinema);
 for(const i of [1,1,0]){spot12(I().d.nodes[i]);tap12('E');assert.equal(pane12.kind,'fate');apply12();tick()}
 assert.equal(I().d.count,2);walk7(0,-14);tap12('E');await pass12(20);
 walk7(0,-10.5);answer12Test([0,1,2]);await pass12(21);walk7(0,-11.6);tap12('E');await pass12(22,26);
 const played=new Set;
 for(const [j,seq] of ['QRQ','JQE','QRE','RQE'].entries()){
  for(const k of seq){played.add(nodes.player.textContent);spot12(nextNode());hold12(k,1.49)}
  await pass12(23+j)
 }
 assert.equal(played.size,12);assert.equal(nodes.white12.style.opacity,0);
 walk7(0,-11.23);tap12('E');await pass12(27);
 walk7(1,-3.7);tap12('E');tick(14.2);assert(I().d.book.visible);assert(I().cam.position.toArray().every(Number.isFinite));
 tick(13);confirm(27,'scene');while(mode==='scene')advance();
 assert.equal(mode,'credits');assert.equal(save.done.length,25);assert(!save.active);contact12();assert.equal(mode,'scene');while(mode==='scene')advance();assert.equal(mode,'menu');
 console.log('Broken worlds, final strike, both futures, council, all twelve playable operators, restoration, roof, blank book, epilogue, credits and first contact verified.');

}
const engine=read('engine').replace('return {fifthSolved,advanceFourth,start,stop,resume,commit','return {tick,keyDown,keys,info:()=>({p:pos,d:sceneData,life,task,btn,marker,grounded,fin:finish,cam,interact,world,mode,step}),fifthSolved,advanceFourth,start,stop,resume,commit');
eval([read('lore'),read('story'),read('ui'),engine,'('+runChecks.toString()+')().catch(e=>{console.error(e);process.exitCode=1})'].join(';\n'));

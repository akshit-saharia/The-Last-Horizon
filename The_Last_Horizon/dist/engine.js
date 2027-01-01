'use strict';
window.gameAPI=(()=>{
const T=THREE,V=T.Vector3, PI=Math.PI, sin=Math.sin, cos=Math.cos, clamp=T.MathUtils.clamp;
const v=(x=0,y=0,z=0)=>new V(x,y,z), dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const world=new T.Scene(), cam=new T.PerspectiveCamera(58,1,.1,175);
let renderer,soft=false;
const canvas=document.createElement('canvas');
// Project the same meshes on a 2D canvas when the graphics driver has no WebGL.
function cpuRenderer(){
 soft=true;
 const ctx=canvas.getContext('2d',{alpha:true}),proj=new T.Matrix4(),m=new T.Matrix4();
 const normal=v(),sun=v(-.43,.86,.48).normalize(),lit=new T.Color(),tmp=new Float32Array(6000);
 let image,pixels,zBuffer,w,h;
 const palette=new Map();
 function tint(mat,value,fog){
  const key=(mat.id*32+value)*16+fog;
  if(palette.has(key))return palette.get(key);
  lit.copy(mat.color).multiplyScalar(value/10).lerp(world.fog.color,fog/17);
  const code=lit.getHex();
  const shade=(0xff000000|((code&255)<<16)|(code&65280)|(code>>>16))>>>0;
  palette.set(key,shade);return shade
 }
 function tri(i,j,k,mat,attr,idx,o){
  const ax=tmp[i],ay=tmp[i+1],az=tmp[i+2],bx=tmp[j],by=tmp[j+1],bz=tmp[j+2],cx=tmp[k],cy=tmp[k+1],cz=tmp[k+2];
  if(az>=1||bz>=1||cz>=1||az<0||bz<0||cz<0)return;
  const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay;
  const cross=ux*vy-uy*vx;
  if(cross>=-.02)return;
  const minX=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),maxX=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)));
  const minY=Math.max(0,Math.ceil(Math.min(ay,by,cy))),maxY=Math.min(h-1,Math.floor(Math.max(ay,by,cy)));
  if(minX>maxX||minY>maxY)return;
  let val=10;
  if(!mat.isMeshBasicMaterial){
   normal.fromBufferAttribute(attr,idx).transformDirection(o.matrixWorld);
   val=Math.floor(4+Math.max(0,normal.dot(sun))*10+Math.max(0,normal.y)*1.9)
  }
  const isDeck=o.userData.ground&&normal.y>.8;const col=tint(mat,val,Math.min(12,Math.floor(Math.max(0,cam.position.z-o.matrixWorld.elements[14]-12)*.185)));
  let texA,texB,texC,uA,uB,uC,vA,vB,vC;
  if(isDeck){
   const uv=o.geometry.attributes.uv;
   texA=1-az+.00114;texB=1-bz+.00114;texC=1-cz+.00114;
   uA=uv.getX(i/3)*texA;uB=uv.getX(j/3)*texB;uC=uv.getX(k/3)*texC;
   vA=uv.getY(i/3)*texA;vB=uv.getY(j/3)*texB;vC=uv.getY(k/3)*texC;
  }
  const da=vy/cross,db=-uy/cross,dc=-vx/cross,dd=ux/cross;
  const xa=bz-az,xb=cz-az,alpha=mat.opacity,invA=1-alpha;
  for(let y=minY;y<=maxY;y++){
   let a=(minX-ax)*da+(y-ay)*dc,b=(minX-ax)*db+(y-ay)*dd;
   for(let x=minX,off=w*y+x;x<=maxX;x++,off++,a+=da,b+=db){
    if(a<-.00003||b<-.00003||a+b>1.00003)continue;
    const z=az+a*xa+b*xb;
    if(z>=zBuffer[off])continue;
    if(alpha>=1){
     if(isDeck){
      const l=1-a-b,denom=1/(texA*l+texB*a+texC*b);
      const u=(uA*l+uB*a+uC*b)*denom,vt=(vA*l+vB*a+vC*b)*denom;
      const center=Math.abs(u-.5),depth=Math.abs(vt-.5),side=Math.max(center,depth);
      let shade=side>.489?.44:side>.464?.69:1;
      if(level===1){
       const arc=(center+depth);
       if(Math.abs(arc-.365)<.011)shade=.67;
       if(Math.abs(arc-.392)<.004)shade=.72;
       if(center*center+depth*depth<.0018)shade=.54
      }else{
       if(depth>.419&&depth<.45&&center<.15&&Math.floor(center*88)%2===0)shade=.38;
       if(side>.42&&Math.min(center,depth)>.421)shade=.48;
       if(depth<.34&&center>.429&&center<.439)shade=1.37;
      }
      const n=(((x*17+y*39)^((x+5)*(y+6)))&7)-4;
      const rr=Math.min(255,(col&255)*shade+n),gg=Math.min(255,((col>>>8)&255)*shade+n),bb=Math.min(255,((col>>>16)&255)*shade+n);
      pixels[off]=0xff000000|(bb<<16)|(gg<<8)|rr;
     }else pixels[off]=col;
     zBuffer[off]=z
    }
    else{
     const old=pixels[off],r=(col&255)*alpha+(old&255)*invA,g=((col>>>8)&255)*alpha+((old>>>8)&255)*invA,bl=((col>>>16)&255)*alpha+((old>>>16)&255)*invA;
     pixels[off]=((old?255:alpha*255)<<24)|(bl<<16)|(g<<8)|r
    }
   }
  }
 }
 function draw(o){
  const g=o.geometry,pos=g.attributes.position.array,norm=g.attributes.normal,ind=g.index?.array;
  const el=m.multiplyMatrices(proj,o.matrixWorld).elements;
  for(let i=0;i<pos.length;i+=3){
   const x=pos[i],y=pos[i+1],z=pos[i+2],r=1/(el[3]*x+el[7]*y+el[11]*z+el[15]);
   tmp[i]=(.5+(el[0]*x+el[4]*y+el[8]*z+el[12])*r*.5)*w;
   tmp[i+1]=(.5-(el[1]*x+el[5]*y+el[9]*z+el[13])*r*.5)*h;
   tmp[i+2]=(el[2]*x+el[6]*y+el[10]*z+el[14])*r
  }
  if(ind){for(let i=0;i<ind.length;i+=3)tri(ind[i]*3,ind[i+1]*3,ind[i+2]*3,o.material,norm,ind[i],o)}
  else for(let i=0;i<pos.length;i+=9)tri(i,i+3,i+6,o.material,norm,i/3,o)
 }
 const frustum=new T.Frustum();
 function render(scene,camera){
  const translucent=[],flares=[];zBuffer.fill(1);pixels.fill(0);
  scene.updateMatrixWorld();camera.updateMatrixWorld();
  proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(proj);
  scene.traverseVisible(o=>{
   if(o.userData.flare)flares.push(o);if(!o.isMesh||o.matrixWorld.elements[14]<camera.position.z-(level===4?103:72)||!frustum.intersectsObject(o))return;
   if(o.material.transparent)translucent.push(o);else draw(o)
  });
  translucent.forEach(draw);ctx.putImageData(image,0,0);
  ctx.globalCompositeOperation='lighter';
  for(const o of flares){
   const p=v().setFromMatrixPosition(o.matrixWorld),d=p.distanceTo(camera.position);p.project(camera);if(p.z>1||Math.abs(p.x)>1.2||Math.abs(p.y)>1.2)continue;
   const [tint,size]=o.userData.flare,x=(p.x*.5+.5)*w,y=(.5-p.y*.5)*h,r=Math.min(125,h*size*.46/d);
   const c='#'+tint.toString(16).padStart(6,'0');
   const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c+'76');g.addColorStop(.37,c+'28');g.addColorStop(1,c+'00');
   ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
  }
  ctx.globalCompositeOperation='source-over' 
 }
 return {render,setSize(width,height){
  w=canvas.width=Math.min(890,width);h=canvas.height=Math.floor(w*height/width);
  image=ctx.createImageData(w,h);pixels=new Uint32Array(image.data.buffer);zBuffer=new Float32Array(w*h);palette.clear()
 }}
}
try{const opt={alpha:true,antialias:true,powerPreference:'low-power'};const context=canvas.getContext('webgl2',opt)||canvas.getContext('webgl',opt);if(!context)throw Error('software');renderer=new T.WebGLRenderer({...opt,canvas,context});renderer.setPixelRatio(Math.min(1.3,devicePixelRatio))}catch{renderer=cpuRenderer()}
$('stage').replaceChildren(canvas);
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
 const sc=Math.min(1,1480/innerWidth);renderer.setSize(innerWidth*sc,innerHeight*sc,false);
 if(mode==='play')skyView(level)
}
addEventListener('resize',resize);resize();
const shapes={cube:new T.BoxGeometry(),rock:new T.DodecahedronGeometry(1,0),gem:new T.OctahedronGeometry(),sphere:new T.SphereGeometry(1,soft?6:12,soft?4:8),tube:new T.CylinderGeometry(1,1,1,soft?6:12),cone:new T.CylinderGeometry(.7,1,1,8),hoop:new T.TorusGeometry(1,.033,soft?3:6,soft?14:36),ring:new T.TorusGeometry(1,.012,4,32)};
const mats=new Map;
function material(color,lit=false,alpha=1){
 const key=color+':'+lit+':'+alpha;
 if(!mats.has(key)){
  let opts={color,opacity:alpha,transparent:alpha<1,depthWrite:alpha===1};
  mats.set(key,lit?new T.MeshBasicMaterial(opts):new T.MeshPhongMaterial({...opts,flatShading:true,shininess:28}))
 }
 return mats.get(key)
}
function put(parent,o,x=0,y=0,z=0){parent.add(o);o.position.set(x,y,z);return o}
const group=(p,...xyz)=>put(p,new T.Group(),...xyz);
function mesh(p,type,col,x,y,z,w,h,d,lit=false,alpha=1){
 const o=put(p,new T.Mesh(shapes[type],material(col,lit,alpha)),x,y,z);o.scale.set(w,h,d);return o
}
const box=(p,...args)=>mesh(p,'cube',...args);
function halo(p,x,y,z,r,color,flat=true,thin=false){
 const o=mesh(p,thin?'ring':'hoop',color,x,y,z,r,r,r,true);if(flat)o.rotation.x=PI/2;return o
}
const ink=0x101a2b,iron=0x35445a,edge=0x697f91,amber=0xffb054,red=0xff482d,cyan=0x70ebff;
const armor=[0x465974,0x656077,0x583c37,0x455973,0x794632,0x7795b3,0x3b355a,0x86704b,0x99aeac,0x497476,0x79464e,0x8b7051,0x64352b,0x722951,0x433368,0x403550];
function suit(parent,id){
 const root=group(parent),color=abilities[id][2],plate=armor[id],heavy=[4,7,12,15].includes(id),bot=id===9;
 const body=group(root,0,.94,0);if(heavy)body.scale.x=1.22;
 mesh(body,'cone',ink,0,.24,0,.32,.61,.21).rotation.z=PI;
 mesh(body,'cone',plate,0,.4,0,.41,.45,.26).rotation.z=PI;
 box(body,ink,0,.36,.19,.36,.56,.15);
 for(let j=0;j<4;j++)box(body,color,0,.2+j*.115,.272,.087,.073,.025,true);
 box(body,0x16202c,0,.04,0,.55,.14,.44);
 mesh(body,'tube',iron,0,.65,0,.21,.19,.19);
 const head=group(body,0,.86,-.03);
 mesh(head,'sphere',bot?plate:ink,0,0,0,.224,.267,.234);
 mesh(head,'sphere',plate,0,.09,.023,.23,.2,.22);
 box(head,color,0,.015,-.211,.337,.06,.047,true);
 box(head,color,0,.055,.229,.19,.025,.02,true);
 const cloth=[];
 if([0,2,6,7,13,15].includes(id)){
  const fabric=id===0?0xc65120:plate;
  mesh(body,'tube',fabric,0,.634,0,.32,.121,.28);
  let joint=group(body,-.21,.62,.18);
  for(let j=0;j<6;j++){
   box(joint,fabric,0,0,.1,(id>=13?.74:.168)*(1-j*.055),.04,.21);cloth.push(joint);joint=group(joint,0,0,.19)
  }
 }
 const legs=[],arms=[],knees=[];
 for(const k of [-1,1]){
  const leg=group(root,k*.175,.927,0);legs.push(leg);
  mesh(leg,'cone',plate,0,-.2,0,.15,.39,.164).rotation.x=PI;
  const knee=group(leg,0,-.393,0);knees.push(knee);
  mesh(knee,'sphere',ink,0,-.035,0,.122,.15,.137);
  mesh(knee,'cone',iron,0,-.253,0,.126,.339,.137).rotation.x=PI;
  box(knee,ink,0,-.44,-.039,.223,.185,.355);
  box(knee,color,0,-.37,.132,.154,.024,.02,true);
  const arm=group(body,k*.394,.52,0);arms.push(arm);
  arm.rotation.z=k*.14;
  mesh(arm,'tube',ink,0,-.135,0,.123,.34,.124);
  mesh(arm,'sphere',plate,0,-.03,0,heavy?.221:.17,.165,.196);
  box(arm,color,0,.004,.18,.135,.035,.02,true);
  const hand=group(arm,0,-.32,0);hand.rotation.x=.38;
  mesh(hand,'cone',plate,0,-.146,0,.146,.31,.149);
  mesh(hand,'tube',color,0,-.23,0,.15,.046,.15,true);
  mesh(hand,'sphere',ink,0,-.348,0,.119,.14,.13);
  if(k===1){
   if([7,12,14].includes(id)){
    box(hand,iron,0,-.32,0,.055,.07,2.1);mesh(hand,'gem',color,0,-.32,-1.21,.114,.114,.44,true);
    if(id===12)box(hand,plate,0,-.32,-.99,.41,.735,.41)
   }else if(id!==15&&!(level>=21&&id===8)){
    box(hand,ink,0,-.494,-.08,.156,.38,.216);
    box(hand,color,0,-.69,-.08,.12,.047,.12,true)
   }
  }
  if(id===2||id===6)box(body,color,k*.2,.25,.238,.046,1,.07,true).rotation.z=-k*.44;
  if(id===13||id===12||id===14)mesh(head,'gem',color,k*.2,.22,0,.053,.246,.07,true).rotation.z=-k*.4;
 }
 if(id===15){halo(body,0,.84,.25,.59,color,false);halo(body,0,.84,.25,.67,color,false,true)}
 if(id<=2||id===11){
  head.clear();
  const skin=id===0?0xb57450:0xb98065,hair=id===2?0x261915:0x15131e;
  mesh(head,'sphere',skin,0,.016,-.009,.19,.239,.203);
  mesh(head,'rock',hair,0,.113,.047,.225,.204,.208);
  mesh(head,'sphere',hair,0,.055,.116,.195,.17,.139);
  for(let j=-2;j<=2;j++){
   mesh(head,'rock',hair,j*.069,.195,-.012,.084,.086+.021*cos(j),.185).rotation.x=-.32;
  }
  for(let k of [-1,1]){
   mesh(head,'sphere',hair,k*.167,.055,.026,.044,.128,.14);
   mesh(head,'sphere',skin,k*.183,-.019,0,.037,.067,.041);
   box(head,iron,k*.2,-.024,.018,.028,.084,.051);
   box(head,ink,k*.082,.016,-.186,.063,.016,.011);
   if(id===1)mesh(head,'rock',hair,k*.173,-.066,.013,.072,.256,.214);
   for(let n=0;n<3;n++)box(body,ink,.266*k,.1+n*.125,.133,.085,.09,.17).rotation.z=k*.18;
   box(body,iron,k*.21,.384,.224,.05,.41,.058).rotation.z=-k*.32;
   box(body,ink,k*.292,.008,.081,.144,.19,.235);
  }
  if(id===1){
   mesh(head,'rock',hair,0,-.072,.16,.212,.28,.105);
   mesh(body,'cone',0x232233,0,-.32,.076,.36,.9,.235)
  }
  if(id===0)mesh(head,'rock',0x422b22,0,-.127,-.066,.162,.099,.147);
 }
 root.userData={legs,knees,arms,body,cloth,head};return root
}
function animateSuit(o,stride,walking,fire,jump){
 const {legs,knees,arms,body,cloth,head}=o.userData;
 if(!legs)return;
 for(let i=0;i<2;i++){
  const u=sin(stride+i*PI)*walking;
  legs[i].rotation.x=jump?(i?-.45:.7):u*.62;
  knees[i].rotation.x=jump?-.8:-.1-Math.max(0,cos(stride+i*PI))*.78*walking;
  arms[i].rotation.x=fire?(i?1.22:.39):.12-u*.54
 }
 body.position.y=.94+Math.abs(sin(stride))*.049*walking+.012*sin(time*3);
 body.rotation.x=-walking*.17;body.rotation.y=sin(stride)*.06*walking;
 head.rotation.x=walking*.11;
 cloth.forEach((c,j)=>{c.rotation.x=j?.08*sin(j-time*5):.59-walking*.64+sin(time*3)*.13;c.rotation.y=j?.13*sin(time*4-j):-.46})
}
function shipModel(parent){
 const root=group(parent);
 mesh(root,'cone',edge,0,1,0,.48,3,.35).rotation.x=-PI/2;
 mesh(root,'sphere',0x224671,0,1.19,-.38,.31,.26,.79);
 for(const k of [-1,1]){
  box(root,iron,k*.99,1,.38,1.86,.12,.93).rotation.y=-k*.46;
  box(root,edge,k*1.49,1.2,.68,.14,.66,.72).rotation.x=-.48;
  mesh(root,'tube',ink,k*.54,1,.6,.23,1.71,.23).rotation.x=PI/2;
  mesh(root,'tube',cyan,k*.54,1,1.48,.195,.06,.195,true).rotation.x=PI/2;
  mesh(root,'gem',cyan,k*.54,1,1.93,.153,.15,.63,true,.69)
 }
 return root
}
function drone(parent){
 const root=group(parent);
 mesh(root,'rock',iron,0,0,0,.68,.38,.49);
 mesh(root,'sphere',red,0,0,.44,.22,.15,.12,true);
 for(const k of [-1,1]){
  box(root,ink,k*.64,0,0,.34,.77,.38).rotation.z=-.3*k;
  box(root,red,k*.64,0,.2,.1,.48,.04,true).rotation.z=-.3*k;
  box(root,edge,k*.38,.05,.03,.48,.18,.32)
 }
 return root
}
const gold=0xffca66, teal=0x32f1d2, violet=0xb886ff, sage=0x729076,white=0xe4eced,stone=0xb8ad8d,slate=0x504f52,black=0x070d19;
let hero,pos,id,color,shadow,bubble,area,zone,seed,ceiling,camYaw,camPitch,orbit,run,dx,dz,speed,vy,grounded,air,fall,lastSafe,rest,climb,time=0,local=0,life,power,guard,shield,ultimate,shot,roll,inv,freeze,flash,shake,timer,finish,script,targets,interact,actors,blocks,floors,fx,bolts,aoes,foes,lights,parts,sceneData,marker,scroll,brief,hintTimer,task,detail,scan,caseLog,frag,barrier,nextLine,btn,subTime,jump,pressed,frame,cloaked;
const A=(color,x,y,z,w,h,d,lit=false,alpha=1)=>box(area,color,x,y,z,w,h,d,lit,alpha);
const B=(type,...param)=>mesh(area,type,...param);
const R=(...param)=>halo(area,...param);
const rng=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const point=(x,z,y=0)=>v(x,y,z),close=(a,b,r)=>dist(a,b)<=r;
const get=(o)=>o.position||o;
function txt(k,n){const el=$(k);if(el.textContent!==n)el.textContent=n}
function line(text,sec=4){txt('chat',text);subTime=sec}
function saveHere(n,msg){step=n;checkpoint=n;savePoint();local=0;brief=2.3;if(msg)line(msg)}
function gameOver(){stop();defeated()}
function cue(text,cb){finish=1.4;script=cb;line(text,1.4);stop()}
function glow(p,x,y,z,tint,size){
 if(soft){const n=group(p,x,y,z);n.userData.flare=[tint,size];return}
 const g=new T.Sprite(new T.SpriteMaterial({color:tint,map:glowMap,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.6}));
 g.scale.setScalar(size);put(p,g,x,y,z)
}
function canvasMap(w,paint){
 const c=document.createElement('canvas');c.width=c.height=w;paint(c.getContext('2d'),w);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map
}
const glowMap=soft?null:canvasMap(128,(c,w)=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.32,'#ffffff55');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,w)});
const surfaces=soft?[]:[0,1,2].map(i=>{
 let map=canvasMap(512,(c,w)=>{
  c.fillStyle=['#697785','#d9ceaa','#536075'][i];c.fillRect(0,0,w,w);
  for(let j=0;j<23000;j++){c.fillStyle=j%2?'#ffffff12':'#00000019';c.fillRect(Math.random()*w,Math.random()*w,Math.random()*5,Math.random()*3)}
  c.strokeStyle='#0c172477';c.lineWidth=4;c.strokeRect(1,1,w-2,w-2);
  c.lineWidth=2;c.strokeRect(14,14,w-28,w-28);
  if(i===1){
   c.save();c.translate(256,256);c.rotate(PI/4);c.strokeStyle='#746745af';c.strokeRect(-145,-145,290,290);c.strokeRect(-151,-151,302,302);c.restore()
  }else{
   for(let k=0;k<4;k++){
    c.save();c.translate(256,256);c.rotate(k*PI*.5);c.fillStyle='#111d29';c.fillRect(-219,-222,9,9);c.fillRect(-59,-236,118,8);
    for(let z=0;z<8;z++)c.fillRect(76+z*10,-224,5,15);c.restore()
   }
   c.fillStyle='#18243455';for(let n=0;n<13;n++)c.fillRect(160,268+n*7,191,3)
  }
 });return new T.MeshPhongMaterial({map,shininess:i===2?75:32,specular:i===2?0x9698c9:0x464448})
});
function floor(x,z,w,d,y=0,base=0x414957,detail=true){
 floors.push({x,z,w,d,y});
 const nx=Math.ceil(w/4.1),nz=Math.ceil(d/4.1);
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const tile=A(base,x-w/2+(i+.5)*w/nx,y-.245,z-d/2+(j+.5)*d/nz,w/nx-.012,.49,d/nz-.012);
  tile.userData.ground=true;
  if(!soft&&detail)tile.material=surfaces[level%3];
 }
}
function surface(x,z){
 let best=-50;for(const p of floors)if(Math.abs(x-p.x)<p.w*.5+.13&&Math.abs(z-p.z)<p.d*.5+.13)best=Math.max(best,p.y);
 return best
}
function obstacle(x,z,w,d,h=1,base=0){blocks.push({x,z,w,d,h,base})}
function obstructed(x,z,y){
 return blocks.some(b=>Math.abs(x-b.x)<b.w/2+.26&&Math.abs(z-b.z)<b.d/2+.26&&y<b.base+b.h-.04)
}
function crate(x,z,w=2,h=1.18){
 obstacle(x,z,w,1.3,h);
 A(iron,x,h/2,z,w,h,1.3);A(edge,x,h-.065,z,w+.1,.13,1.39);
 for(const k of [-1,1]){A(ink,x+k*w*.34,h/2,z,.12,h,1.38);A(amber,x+k*w*.34,h*.77,z+.7,.13,.078,.03,true)}
}
function terminal(x,z,c=cyan){
 const o=group(area,x,0,z);
 box(o,ink,0,.62,0,.48,1.22,.37);const display=group(o,0,1.3,0);display.rotation.x=-.52;
 box(display,iron,0,0,0,1.32,.78,.17);box(display,black,0,0,.1,1.18,.63,.04);
 for(let j=0;j<4;j++)box(display,c,-.19,.22-j*.139,.131,.63-j*.103,.044,.03,true);
 halo(display,.337,.031,.131,.15,c,false);glow(o,0,1.28,.25,c,1.56);
 return o
}
function rail(x,z,len,base=0,c=cyan){
 A(iron,x,base+.16,z,.25,.33,len);A(c,x,base+.345,z,.07,.02,len,true);
 for(let i=0;i<=len-1;i+=3.5)A(iron,x,base+.66,z-len/2+i,.113,1.26,.134);
 A(edge,x,base+1.2,z,.134,.14,len)
}
function elevated(x,z,w,d,y=0){
 floor(x,z,w,d,y,stone);A(0x514739,x,y-.6,z,w-.29,.22,d-.28);
 A(gold,x,y-.5,z,w+.01,.04,d+.02,true);
 for(const k of [-1,1]){
  B('rock',0x646351,x+k*w*.18,y-1.97,z,w*.41,1.64,d*.54);
  B('gem',0x544f47,x+k*w*.15,y-3.1,z,w*.32,2.8,d*.39)
 }
}
function plant(x,y,z,r){
 B('cone',0x4f4236,x,y+1.3*r,z,.2*r,3*r,.22*r).rotation.z=.18;
 for(let n=0;n<5;n++)B('rock',[0x698235,0x589b55,0x9dac44][n%3],x+r*cos(n*2),y+(3+sin(n*4)*.43)*r,z+sin(n*2)*r,r*1.36,r*.94,r*1.15);
}
function pillar(x,z,h,y=0){
 B('tube',stone,x,y+h*.5,z,.57,h,.57);
 for(let j of [0,.23,h-.33,h])B('tube',slate,x,y+j,z,.77,.21,.77);
 B('tube',gold,x,y+h-.165,z,.73,.056,.73,true);A(0xffe79d,x,y+h/2,z+.574,.084,h*.7,.035,true)
}
function memory(x,z,y=0){
 if(save.fragments.includes(level))return;
 const node=group(area,x,y+1.1,z);mesh(node,'gem',white,0,0,0,.19,.53,.19,true);halo(node,0,0,0,.45,white,false,true);glow(node,0,0,0,white,1.8);frag=node
}
function setup(){
 const key=new T.DirectionalLight([0xffe1ad,0xfff0c6,0xaeceff,0xb6faff,0xffd0aa,0xffe4d9,0xc9ffed,0xd5e6ff,0xffe0af,0xffd1ac,0xa2f2e4,0xffdfb6,0xffcfac,0x91b9fe,0xffe9c9,0xffdab7,0xffeddd,0xffdda4,0xaddbfe,0xffdb9c,0xffdfb5,0xffe7bf,0xb3ecff,0xffe6af,0xffd9a3][level],level===2?1.1:2.22);
 put(world,key,-7,11,-7);
 world.add(new T.HemisphereLight([0xe2f1ff,0xe3fffc,0x8999df,0x90efed,0xb3caff,0x9c9bea,0x75dabd,0xa6dfff,0xffcdaf,0xe9c7ef,0xb0bdd8,0x9ce4ff,0xd0bce8,0x859ac9,0xcbdeee,0xb59fe4,0x88c3ee,0xa2c3d9,0x93cde8,0xa6f6ed,0x93bcff,0xffd6e9,0x9bd6ff,0x88c4fb,0xbad6ff][level],0x795980,level===2?1.26:1.62));
 put(world,new T.DirectionalLight([0xff975e,0x8efaff,0xfc66dc,0xffce84,0x93c8ff,0xed78eb,0xffb396,0xffd87c,0xff6551,0xff9941,0x9e63e5,0xff9156,0xff5242,0xf472a5,0xad9aff,0xf389bf,0xfb795e,0xf07c49,0xe69dfd,0xffb868,0xff7145,0xc77bfe,0xf04f63,0xff7a33,0xee9055][level],1.42),7,3,4);
 world.fog=new T.FogExp2([0xab8281,0xbddedc,0x2b2143,0x0a4756,0x211d30,0x341d52,0x0e3542,0x164168,0x62312d,0xa36069,0x222345,0x7099ab,0x312945,0x252d51,0x81abb9,0x57375f,0x244360,0x764038,0x254364,0x23575b,0x141e38,0x593d76,0x0e253b,0x0c2440,0x382336][level],level===1?.019:level===3?.027:level===4||level===20?.008:.015);
 let pt=put(world,new T.PointLight(color,4.2,5.5),0,0,0);lights.push(pt);
 if(!soft){
  const xyz=[];for(let i=0;i<750;i++)xyz.push((rng()-.5)*53,rng()*16-3,rng()*100-95);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  parts=put(world,new T.Points(geo,new T.PointsMaterial({size:level===2?.035:.054,transparent:true,color:[0xffc77b,0xffffc7,0x81fcff,0x8affe1,0xffedc1,0xb0ccff,0x57ffdb,0xbefaff,0xff9343,0xffda91,0x96eddf,0xadeafe,0xff8054,0x73bbfe,0xffdb81,0xffdd92,0x9ae4fe,0xffbe78,0x8dffe5,0xffcb64,0x97daff,0xffe5ae,0x5ef3cd,0xffc277,0xffedc7][level],opacity:.78})))
 }
}
function civilian(i){
 const o=group(area),skin=[0xbc7351,0xeea16e,0x874939][i%3],cloth=[0x577c96,0xf0cb76,0x773d47,0x677164,0x676e77,0xb85a42][i];
 mesh(o,'sphere',skin,0,1.71,0,.21,.226,.19);
 mesh(o,'sphere',0x241921,0,1.815,.041,.216,.189,.196);
 mesh(o,'cone',cloth,0,1.13,0,.344,.712,.212).rotation.z=PI;
 const legs=[],arms=[];
 for(let k of [-1,1]){
  const leg=group(o,.158*k,.881,0);legs.push(leg);
  mesh(leg,'tube',ink,0,-.4,0,.117,.837,.124);box(leg,black,0,-.826,-.06,.223,.128,.314);
  const arm=group(o,.383*k,1.39,0);arms.push(arm);
  mesh(arm,'tube',cloth,0,-.29,0,.112,.66,.122);mesh(arm,'sphere',skin,0,-.63,0,.1,.131,.12)
 }
 o.userData.walk=(t,walking)=>legs.forEach((leg,k)=>{leg.rotation.x=walking?.58*sin(t+PI*k):0;arms[k].rotation.x=.24-leg.rotation.x});
 return o
}
function motif(){
 const D=sceneData;
 if(zone===1){
  D.floaters=[];
  for(let j=0;j<12;j++){
   const x=(j%2?1:-1)*(8+rng()*5);
   const o=B('rock',j%3?iron:edge,x,-3-rng()*6,-6-rng()*24,.56*rng()+.16,.52*rng()+.21,.41+rng());
   D.floaters.push(o)
  }
  D.planet.userData.bands=[];
  for(let i=-2;i<=2;i++){
   const y=i*1.27;
   const stripe=B('tube',i%2?0xc8edef:0x719db7,0,9.8+y,-42,Math.sqrt(25-y*y)+.036,.26,Math.sqrt(25-y*y)+.036,true,.45);
   stripe.rotation.z=.11;D.planet.userData.bands.push(stripe)
  }
  if(step>4)D.planet.userData.bands.forEach(o=>o.visible=false)
 }
 if(zone===3){
  const ally=D.orion=suit(area,11);ally.position.set(-2,0,-7.35);ally.scale.setScalar(.94);
  if(step>=2)ally.position.set(-2.6,0,-35.94);
  if(step>=4)ally.position.set(-4,2.34,-69)
 }
 if(zone===5){
  D.patrols=foes.slice();
  if(step===3)foes.forEach((f,j)=>{
   f.patrol=true;f.alert=false;
   f.home=j?point(2,-34):point(-3,-16.85);
   const beam=group(area,f.home.x,.07,f.home.z);
   f.field=beam;
   for(let i=0;i<13;i++){
    const d=i*.47+.43;
    box(beam,red,0,0,d,d*.96,.016,.38,true,.23)
   }
   for(const k of [-1,1])box(beam,red,k*1.57,.031,3.24,.049,.042,7.12,true,.87).rotation.y=k*.46;
   halo(beam,0,.02,0,1.02,red)
  })
 }
}
function direction(dt){
 const D=sceneData;
 if(zone===1){
  if(D.cinema){
   const t=1-clamp(D.disappear/3.2,0,1);
   D.planet.userData.bands.forEach((o,i)=>{o.scale.x=o.scale.z=D.planet.scale.x*.985;o.position.y=9.8+(i-2)*D.planet.scale.x*.253;o.visible=t<.79});
   $('sky').style.filter='brightness('+(1+1.7*t)+')';
   if(t>.49&&!D.rip){D.rip=true;line('Cassian  /  That’s Elarion. It’s folding in on itself.',2)}
  }else if(step>=5){
   $('sky').style.filter='none';D.planet.userData.bands.forEach(o=>o.visible=false);
   if(!D.ash){D.ash=true;skyView(0)}
   D.floaters.forEach((o,i)=>{o.rotation.x+=.65*dt;o.rotation.y+=.78*dt;o.position.y+=dt*(1.72+i*.14);if(o.position.y>19)o.position.y=-2})
  }
 }
 if(zone===3){
  const o=D.orion,target=step>=6?point(-.4,-90,2.34):step>=4?point(-4,-69,2.34):step>=2?point(-2.6,-35.94):step===0?point(-2,-7.35):point(-2.6,-35.94);
  const moving=dist(o.position,target)>.5;
  if(dist(o.position,target)>12){o.position.copy(target);sparks(target,violet,8)}
  else if(moving)o.position.lerp(target,Math.min(1,dt*2.76));
  o.rotation.y=Math.atan2(o.position.x-pos.x,o.position.z-pos.z);
  animateSuit(o,time*8,moving?1:0,false,false)
 }
 if(zone===5){
  for(const f of D.patrols){
   if(!f.patrol)continue;
   if(f.hp<=0||step!==3||f.alert){f.field.visible=false;continue}
   f.field.visible=freeze<=0;
   if(freeze>0)continue;
   const a=sin(time*1.46+f.i)*1.17;
   f.field.rotation.y=a;
   f.node.rotation.y=a;f.node.position.copy(f.home);f.node.position.y=1.56+sin(time*3)*.17;
   const rel=pos.clone().sub(f.home),forward=rel.z*cos(a)+rel.x*sin(a),across=rel.x*cos(a)-rel.z*sin(a);
   if(forward>0&&forward<6.6&&Math.abs(across)<forward*.48&&(!cloaked||forward<2.46)){
    f.alert=true;f.patrol=false;f.field.visible=false;f.cool=.92;line('Sentry alerted  /  Dodge or return fire.',1.74)
   }
  }
 }
}
function hangar(){
 floor(0,-11,14,32);floor(0,-28,12,4);
 for(const k of [-1,1]){
  rail(k*6.86,-11,32,0,amber);
  for(let j=0;j<6;j++){
   const z=1-j*5.34;
   A(ink,6.89*k,2.4,z,.42,5,.55);
   A(edge,6.53*k,2.2,z,.45,4.53,.43).rotation.z=k*.12;
   A(iron,5.4*k,4.68,z,3.33,.42,.55).rotation.z=-k*.59;
   A(amber,6.54*k,1.55,z+.3,.13,1.81,.04,true);
   if(j%2)A(iron,0,5.53,z,8.55,.37,.46)
  }
  A(ink,k*4.85,.025,-11,.32,.047,31.4);
  for(let j=0;j<22;j++)A(amber,k*4.85,.055,4-j*1.42,.119,.018,.72,true);
  for(let j=0;j<3;j++){
   A(iron,k*5.77,.51,-3-j*1.84,1.51,.48,.92);
   A(ink,k*5.77,.947,-3.38-j*1.84,1.46,1.05,.22).rotation.x=-.14
  }
 }
 crate(-3.24,-3.4,2.3);crate(3.64,-6.5,1.91);memory(5.41,-1);
 const beam=group(area,0,.86,-9.5);sceneData.beam=beam;
 box(beam,0xba4a19,0,0,0,13,1.55,1.1);
 for(let j=-5;j<=5;j++)box(beam,ink,j,0,.578,.34,1.46,.04).rotation.z=-.41;
 box(beam,amber,0,.76,.592,12.83,.09,.05,true);glow(beam,0,.22,.82,amber,4.56);
 beam.rotation.z=.081;
 terminal(-3,-13);
 for(let i=0;i<6;i++){
  const o=civilian(i);o.scale.setScalar(i===1?.61:.86);
  o.position.set(i%3*1.49-1.45,0,-14.7-Math.floor(i/3)*1.69);o.rotation.y=PI;
  o.userData.start=o.position.clone();actors.push(o)
 }
 A(iron,0,2.7,-28,12,5.6,4.5);A(black,0,1.98,-25.72,6.5,4,.29);
 for(const k of [-1,1]){
  A(cyan,3.24*k,1.95,-25.48,.124,4.18,.064,true);glow(area,3.24*k,2,-25.42,cyan,3.2);
  A(iron,6.8*k,2,-28,1.48,1.65,6.1);B('tube',ink,k*5.02,3,-25.28,.9,1.3,.9).rotation.x=PI/2;
  R(k*5.02,3,-24.57,.87,cyan,false)
 }
 A(cyan,0,4,-25.52,6.58,.13,.04,true);A(slate,0,.053,-24.2,6.54,.074,2.66);
 for(let j=0;j<28;j++){
  const o=B('rock',iron,(j%2?1:-1)*(9+rng()*17),rng()*23-8,-rng()*36,.25+rng(),.25+rng(),rng()+.21);fx.push({node:o,kind:'debris'})
 }
}
function city(){
 for(let i=0;i<29;i++){
  const k=i%2?-1:1,x=k*(13+rng()*20),z=10-rng()*56,h=rng()*18-2;
  A(0x172239,x,h-15,z,4.5,30,4.31);A(iron,x,h,z,4.69,.62,4.54);A(level===2||level===5?0xe886ff:cyan,x-k*2.27,h-8,z,.094,14.4,.31,true);
  for(let j=1;j<6;j++)A(level===2||level===5?[0x9277ff,0x54deea,0xf978b6][i%3]:amber,x,h-j*1.05,z+2.17,3.4,.113,.026,true)
 }
}
function plaza(){
 city();floor(0,-10,21,31);
 for(const k of [-1,1]){
  rail(k*10.46,-10,31);crate(k*4.4,-5,2.2);crate(k*6.74,-16,1.82);
  for(let j=0;j<5;j++){let z=2-6*j;
   A(ink,k*9.58,3,z,.21,6,.31);A(k===1?0xe08036:0x36778a,k*9.05,4.56,z,.85,2.71,.06);
   A(white,k*9,5.96,z,1.2,.083,.22,true)
  }
 }
 sceneData.planet=B('sphere',0x447692,0,9.8,-42,5,5,5);
 sceneData.rim=R(0,9.8,-42,5,0xafffff,false,true);
 terminal(0,-14);
 for(const x of [-6,6]){R(x,.035,-10,1.65,cyan);B('tube',iron,x,.06,-10,1.43,.1,1.43);B('tube',cyan,x,.139,-10,.71,.092,.71,true);glow(area,x,.43,-10,cyan,2.6)}
 for(let j=-2;j<=2;j++){A(ink,5+1.48*j,1.45,-24,1.45,2.95,3.3);A(j===0?0x196277:0x264451,5+1.48*j,1.9,-22.31,1.25,1.35,.13)}
 A(white,5,3.1,-24,7.53,.45,3.48);A(cyan,5,2.81,-22.12,7.31,.075,.05,true)
}
function buildWalker(){
 const node=group(area,0,0,-19.6);
 for(const k of [-1,1]){
  for(let i of [-1,1]){
   box(node,ink,k*1.51,.32,i,.95,.64,1.06);box(node,edge,k*1.19,1.31,i,.74,2.22,.63).rotation.z=k*.29
  }
  box(node,iron,k*1.61,2.92,0,1.16,1.14,1.91);box(node,red,k*1.61,2.92,1.01,.48,.46,.09,true)
 }
 mesh(node,'rock',iron,0,2.78,0,1.85,1.46,1.47);
 halo(node,0,2.92,1.35,.62,red,false);
 sceneData.core=mesh(node,'sphere',red,0,2.91,1.26,.55,.55,.55,true);
 sceneData.shell=mesh(node,'sphere',cyan,0,2.34,0,3.22,3,2.53,true,.2);
 return node
}
const islands=[[0,-2,11,14],[-5,-16,6,6],[1,-25,6,6],[3,-35,16,10]],edges=[[0,-8],[-5,-18],[1,-27]];
function temple(){
 for(const [x,z,w,d] of islands)elevated(x,z,w,d);
 for(const [x,z] of edges){
  R(x,.09,z,1.01,violet);R(x,.09,z,.83,white,true,true);
  glow(area,x,.46,z,violet,2.81)
 }
 for(let i=0;i<16;i++){
  const x=(i%2?-1:1)*(15+rng()*17),z=-rng()*95,y=rng()*13-6;
  B('rock',0x475746,x,y-1,z,4.31,2.46,4.17);B('gem',slate,x,y-3.3,z,3.7,4.33,3.7);
  if(!(i%3))plant(x,y,z,1.68);else pillar(x,z,5,y);
  if(i%3===2)B('tube',0xb2f7ff,x-2,y-8,z,1,18,.79,true,.47)
 }
 plant(-4.9,0,-3.4,1.12);plant(4.91,0,-6,.86);plant(-7.36,0,-15,.95);plant(3.71,0,-25,.94);
 for(const [x,z,w,d] of islands)for(const k of [-1,1]){
  for(let t=0;t<10;t++){
   const e=x+k*(w*.5-.11),j=z-d*.5+(t+.5)*d/10;
   B('rock',t%2?0x437146:0x75953d,e,.067,j,.31+rng()*.42,.14+rng()*.21,d*.094);
   if(t%3===0)B('gem',t%2?0xf5d8f5:0xd984e3,e,.4,j,.12,.33,.13,true)
  }
  A(0xffe8a5,x+k*1.38,.035,z,.057,.013,d-.49,true)
 }
 for(const [x,z] of edges){
  for(let k of [-1,1]){
   const a=x+k*1.66;
   B('cone',slate,a,.54,z,.24,1.12,.24);
   B('gem',violet,a,1.42,z,.191,.42,.17,true);glow(area,a,1.42,z,violet,1.98)
  }
 }
 memory(-4.06,-5.6);
 for(let k of [-1,1]){
  pillar(3+k*7,-39,6);plant(3+k*6,0,-32,1.43);
  const x=3+k*3.4;
  B('tube',stone,x,.61,-37,.71,1.24,.71);
  B('gem',k<0?gold:violet,x,1.68,-37,.34,.61,.34,true);
  R(x,1.69,-37,.73,k<0?gold:violet,false);
 }
 sceneData.rot=[1,2];sceneData.bridges=[];
 for(let j=0;j<2;j++){
  const o=group(area,3,-.16,-44-j*8);sceneData.bridges.push(o);
  box(o,stone,0,-.02,0,3.88,.36,7.92);
  for(const k of [-1,1])box(o,j? violet:gold,k*1.72,.175,0,.085,.027,7.81,true);
  for(let t=-2;t<=2;t++)box(o,slate,0,.17,t*1.48,3.18,.03,.068);
  halo(o,0,.2,0,1.39,j?violet:gold);
  for(let k of [-1,1])box(o,j?violet:gold,k*.31,.23,-.57,.083,.055,1,true).rotation.y=k*.72;
  o.rotation.y=sceneData.rot[j]*PI/2
 }
 elevated(3,-57.5,9,3);
 for(let i=1;i<=3;i++)elevated(3,-57.5-i*2.8,8,2.8,i*.78);
 for(let k of [-1,1]){
  const x=3+5.2*k;
  pillar(x,-59,9);B('tube',0x8ff6fd,x,2,-61,1.18,28,1.21,true,.58);
  for(let j=0;j<12;j++){
   const drop=B('gem',0xc2ffff,x+rng()*1.8-.9,rng()*14-3,-60,.066,.67,.072,true,.71);fx.push({node:drop,kind:'up'})
  }
 }
 elevated(3,-76,21,19.2,2.34);elevated(3,-91.6,11,12,2.34);
 for(let k of [-1,1]){
  for(let i=0;i<4;i++)pillar(3+k*9.75,-68-i*5,6+2*rng(),2.34);
  const x=3+5.71*k,z=-74.6;
  const node=group(area,x,2.38,z);
  halo(node,0,.08,0,1.91,gold);halo(node,0,.08,0,1.51,gold,true,true);
  for(let i=0;i<4;i++)box(node,gold,0,.087,0,.052,.032,2.86,true).rotation.y=i*PI/4;
  sceneData.seals.push(node);
  pillar(3+k*4,-85.28,8,2.34);plant(3+k*4.4,2.34,-93,1.23)
 }
 sceneData.door=A(slate,3,5.74,-85.23,7.16,6.86,.68);
 A(stone,3,10.31,-85.23,10.2,1.12,1.78);R(3,6,-84.77,2.31,gold,false);
 B('tube',slate,3,2.86,-92,1.13,.99,1.13);R(3,3.4,-92,.87,violet);
 sceneData.axiom=B('gem',violet,3,4.36,-92,.52,.99,.52,true);glow(area,3,4.63,-92,violet,3.95)
}
function guardian(){
 const g=group(area,3,2.34,-80.6);
 const color=0x807c67;
 mesh(g,'rock',color,0,3,0,1.95,2.34,1.34);
 mesh(g,'rock',stone,0,5.46,0,1.13,1.32,1);
 box(g,black,0,5.5,.881,1.55,.387,.23);box(g,gold,0,5.52,1.01,1.15,.12,.077,true);
 for(let k of [-1,1]){
  mesh(g,'rock',stone,2.27*k,4.29,0,1.06,1.11,1.19);
  mesh(g,'rock',color,2.83*k,2.49,.5,.92,1.24,.99);
  for(let j=0;j<3;j++)box(g,stone,2.88*k+.45*(j-1),1.16,.72,.39,1.02,.61);
  halo(g,k*2.72,2.31,.52,1,gold)
 }
 const wheel=group(g,0,5.01,-1.08);halo(wheel,0,0,0,3.31,gold,false,true);
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  box(wheel,stone,sin(a)*3.31,cos(a)*3.31,0,.91,.55,.64).rotation.z=-a;
  mesh(wheel,'gem',gold,sin(a)*3.31,cos(a)*3.31,.38,.084,.23,.12,true).rotation.z=-a
 }
 sceneData.wheel=wheel;
 sceneData.core=mesh(g,'gem',red,0,3.43,1.33,.63,1.05,.58,true);
 halo(g,0,3.43,1.46,1.12,gold,false);
 return g
}
function person(x,z,hue){
 const o=group(area,x,0,z);
 mesh(o,'sphere',hue,0,1.71,0,.19,.24,.188,true,.63);mesh(o,'cone',hue,0,1.13,0,.344,.712,.212,true,.62).rotation.x=PI;
 for(let k of [-1,1]){
  mesh(o,'tube',hue,.16*k,.41,0,.122,.84,.136,true,.59);
  mesh(o,'tube',hue,.39*k,1.1,0,.096,.69,.109,true,.62)
 }
 return o
}
function desk(x,z){
 A(ink,x,.96,z,3.46,.159,1.62);obstacle(x,z,3.38,1.56,1);
 A(0xb050ff,x,.922,z+.83,3.23,.043,.06,true);
 for(const k of [-1,1])A(iron,x+k*1.43,.5,z,.195,.96,1.47);
 A(iron,x-.46,1.74,z-.29,1.95,1.02,.1);A(black,x-.46,1.74,z-.219,1.91,.99,.06);
 for(let i=0;i<7;i++)A(i===1?violet:cyan,x-.77,2.1-i*.11,z-.166,.7+rng()*.53,.038,.024,true);
 A(white,x+.93,1.076,z+.185,.62,.086,.65).rotation.y=-.32
}
function lab(home=false){
 city();floor(0,-6,18,18);
 for(const k of [-1,1]){
  A(0x211d37,8.97*k,2.81,-6,.2,5.72,18);
  for(let j=0;j<4;j++){
   A(ink,8.78*k,2.66,1-4*j,.37,5.71,.42);
   A(k<0?0xfa68ac:cyan,8.55*k,2.46,1-4*j,.082,4.72,.071,true)
  }
  A(0xcd76ff,8.79*k,.2,-6,.06,.081,17.89,true)
 }
 for(let j=-3;j<=3;j++)A(ink,j*2.95,3.26,-14.95,.14,6.53,.23);
 A(ink,0,.4,-14.97,18,.79,.31);A(0xff5bba,0,.81,-14.88,18,.064,.09,true);
 A(ink,0,6.1,-12.71,18,.39,5.02);
 for(const k of [-1,1])A(cyan,k*4.66,5.86,-12.67,6.11,.043,.29,true);
 if(home){
  desk(0,-9);plant(-6.89,0,-11,1.29);
  A(0x57425c,-.03,.01,-7,8,.012,6);A(0x211a36,5,.49,-6,2.16,.97,5.12);
  A(ink,-6.3,1.99,-5.68,2.51,3.98,.52);A(amber,-6.3,.06,-5.39,2.46,.079,.016,true);
  return
 }
 desk(4,-11.35);desk(-5.61,-12.5);terminal(0,-12.82,gold);
 A(ink,-6.49,1.87,-3,2.68,3.81,.31);A(iron,-6.49,1.78,-2.81,2.39,3.57,.08);
 A(amber,-6.49,1.81,-2.75,.05,3.57,.05,true);terminal(-4.56,-2.41,gold);
 for(let j=0;j<5;j++){
  A(iron,6.68,.45+j*.72,-5.8,2.72,.68,.77);
  A(ink,6.68,.63+j*.72,-5.35,1.84,.061,.084);
 }
 const body=suit(area,11);body.rotation.z=PI/2;body.position.set(1.31,.284,-6.8);
 A(ink,2,.54,-7.91,1.07,.14,1.04).rotation.z=-1;A(iron,2.52,.46,-7.91,.12,.89,1.09);
 sceneData.ghost=person(-5.5,-3,amber);
 sceneData.clueNodes=[[-4.56,-2.41],[.33,-6.8],[4,-11.35]].map(([x,z])=>{const o=group(area,x,0,z);halo(o,0,.087,0,1.33,gold);mesh(o,'gem',gold,0,2,z===-6.8?0:.18,.115,.264,.11,true);return o});
 memory(-7.58,-8.52)
}
function roofs(){
 city();
 for(const [x,z,w,d] of [[0,-4,12,17],[-3,-17,5,10],[-2,-25,15,7],[2,-34,4,12],[1,-47,17,16]]){
  floor(x,z,w,d);
  for(let k of [-1,1]){
   A(ink,x+k*w*.5,-9,z,.23,18,d);
   A(k>0?0xfc63ce:cyan,x+k*w*.49,.039,z,.074,.08,d,true)
  }
 }
 for(let i=0;i<4;i++){
  const x=i%2?2.94:-5.11;
  A(ink,x,1.62,-21.72-i*1.76,.29,3.23,.36);
  A(0xfa54bf,x,3.27,-21.72-i*1.76,2.38,.11,.42,true)
 }
 crate(2.67,-6,2.49);crate(-4.91,-24.92,2.6);crate(7.32,-43.1);crate(-6.34,-52);
 sceneData.courier=drone(area);sceneData.courier.position.set(-2.8,2,-9.4);
 halo(sceneData.courier,0,0,0,1.16,gold,false);glow(sceneData.courier,0,.71,0,gold,3)
}
function sparks(p,c,n=10){
 for(let i=0;i<n;i++){
  const r=.063+rng()*.1,node=B('gem',c,p.x,p.y,p.z,r,r*1.4,r,true);
  fx.push({kind:'spark',node,vel:v(rng()*7-3.5,rng()*6,rng()*7-3.5),life:.35+rng()*.51})
 }
}
function wave(p,c,hit=false){
 const node=R(p.x,p.y+.12,p.z,.18,c);
 fx.push({kind:'wave',node,r:.18,hit,life:hit?3.6:1.06})
}
function laser(a,b,col,life=.14,r=.047){
 const p=a.clone().lerp(b,.5),node=A(col,p.x,p.y,p.z,r,r,a.distanceTo(b),true);
 node.lookAt(b);fx.push({kind:'beam',node,life})
}
function droneSquad(list){
 list.forEach(([x,z],i)=>{
  const node=drone(area);node.position.set(x,1.57,z);
  const bar=group(node,0,.71,0);box(bar,black,0,0,0,1.5,.101,.05,true);
  const hpbar=box(bar,red,0,0,.04,1.44,.07,.06,true);
  foes.push({node,x,z,i,bar,hpbar,hp:94,max:94,cool:1.98+i*.78,stun:0,dir:i%2?-1:1})
 })
}
function boss(){
 const node=level===0?buildWalker():guardian(),hp=level===0?550:650;
 const foe={node,hp,max:hp,cool:1.45,stun:0,boss:true,open:false};
 sceneData.boss=foe;foes.push(foe)
}
function live(){return foes.filter(f=>f.hp>0)}
function closest(){
 let best=Infinity,found;
 for(const f of live()){
  let p=f.node.position,d=dist(pos,p);
  if(d<best&&d<(level===2?18:35)){found=f;best=d}
 }
 return found
}
function hurt(amount,source){
 if(inv>0||roll>0||finish||jump||life<=0)return;
 if(shield>0){if(source)deal(source,level===1?40:12);wave(pos,color);return}
 inv=.81;shake=.28;life=Math.max(0,life-amount);
 $('wound').style.opacity=.55;if(life<=0)gameOver()
}
function deal(f,d){
 if(!f||f.hp<=0)return;
 if(f.patrol&&d<94){f.patrol=false;f.alert=true;f.field.visible=false}
 if(f.boss&&!f.open){if(subTime<=0)line(level===6?'Press Q to interrupt the shield.':level===0?'The shell absorbs every shot. Lure a missile onto a blue pad.':'The core is sealed. Wait for a slam.',2.5);return}
 f.hp-=d;ultimate=clamp(ultimate+d*.132,0,100);
 if(!f.boss)f.hpbar.scale.x=Math.max(.001,f.hp/f.max*1.44);
 if(f.hp<=0){
  if(f.field)f.field.visible=false;
  const p=f.node.position.clone().add(v(0,1,0));sparks(p,amber,f.boss?32:14);wave(f.node.position,red);
  area.remove(f.node);shake=f.boss?.58:.17;life=Math.min(100,life+9)
 }
}
function attack(melee=false){
 if(sceneData.cinema||finish||jump||shot>0||level===1&&step<4)return;
 const f=closest();if(!f)return;
 const p=f.node.position,d=dist(pos,p);
 if(melee&&d>(f.boss?5:3.75)){line('Close the distance for a strike.',1.26);return}
 if(level===5&&zone===12&&!sceneData.alert){
  if(melee&&cloaked){sceneData.impact=.42;deal(f,f.max);shot=.36;return}
  alarm()
 }
 if(level===17)sound8(melee?'clash':'pulse');
 const aim=p.clone().add(v(0,f.copy?(f.boss?2.17:1.24):f.boss?(level===0?2.88:3.4):0,0));
 hero.rotation.y=Math.atan2(pos.x-p.x,pos.z-p.z);shot=melee?.47:.224;
 if(level===1&&step<4)return;
 if(!melee){
  if(sceneData.host){
   for(let k of [-1,1])laser(pos.clone().add(v(.83*k,1.34,-.26)),aim,teal);
   deal(f,23)
  }else{laser(pos.clone().add(v(.41,1.31,-.17)),aim,color);deal(f,14)}
 }else{
  wave(pos,color);shake=.19;if(!sceneData.host)sceneData.slash=.46;
  const kill=f.hp<f.max*.27||f.patrol||(cloaked&&!f.boss);
  deal(f,kill?f.max:(level===1?83:54));
  if(kill){inv=1.15;sceneData.impact=.62}
 }
 sparks(aim,color,3)
}
function gravity(){
 if(power>0)return;
 power=5;
 wave(pos,color);sparks(pos.clone().add(v(0,1,0)),color);
 if(level===0){
  if(step===1&&Math.abs(pos.z+9.5)<4.43){saveHere(2,'“Go! I’ve got the girder. Use the console on the left.”');power=1;shake=.29;return}
  live().forEach(f=>{
   if(!f.boss){
    f.stun=3;f.node.position.x*=.24;f.node.position.z=pos.z-4-rng()*2
   }
   deal(f,60)
  })
 }else if(level===1){
  if(step<=1){
   const e=edges[sceneData.isle];
   if(e&&close(pos,point(...e),3.28)){
    const [x,z]=islands[++sceneData.isle];
    jump={a:pos.clone(),b:point(x,z+1),t:0};power=.74;inv=1.3;
    if(step===0)saveHere(1,'Orion  /  That second span is coming apart. Keep moving!')
   }else{power=0;line('Step onto the violet mark before opening a rift.',2)}
   return
  }
  const f=closest();if(f&&step===5){
   const at=f.node.position;pos.set(at.x,2.34,at.z+2.81);deal(f,77);inv=.81
  }else{power=1.58;inv=.75;moveBurst(2.65)}
 }else if(zone===4){
  power=.4;scan=!scan;line(scan?'Reconstruction active. Inspect the amber traces.':'Reconstruction paused.',2)
 }else{freeze=5;power=6.5;line('Time locked for five seconds.',2)}
}
function special(){
 if(ultimate<100){line('Land hits to charge your special attack.',1.9);return}
 ultimate=0;shake=.49;inv=2.5;
 line(['Singularity','Reality fracture','Chrono lock','','','Blackout','Network overload'][level],2.2);
 for(const f of live()){
  wave(f.node.position,color);f.stun=5;deal(f,162)
 }
 if(level===2)freeze=7;
 wave(pos,color);life=Math.min(100,life+19)
}
function shoot(f){
 const loc=f.node.position.clone();if(f.copy)loc.y+=1.32;
 const dir=pos.clone().add(v(0,1,0)).sub(loc).normalize().multiplyScalar(8.4);
 const node=B('sphere',red,loc.x,loc.y,loc.z,.145,.145,.145,true);
 glow(node,0,0,0,red,5);
 bolts.push({node,dir,life:3.4,source:f})
}
function targetBlast(f){
 const radius=level===0?2.33:2.55;
 const node=group(area,pos.x,surface(pos.x,pos.z)+.16,pos.z);
 halo(node,0,0,0,radius,red);
 mesh(node,'tube',red,0,0,0,radius,.047,radius,true,.18);
 const lock=halo(node,0,.04,0,radius,gold,true,true);
 aoes.push({node,lock,f,remaining:2.6});
 if(!f.open&&step!==5)line('Hold position on a seal. Dodge when the ring locks.',2);
 else if(level===0&&!f.open)line('Guide the strike to a blue pad. Dodge when it locks.',2)
}
function landBlast(o){
 const p=o.node.position;const b=o.f;
 laser(b.node.position.clone().add(v(0,3.4,0)),p,red,.5,.32);
 sparks(p,amber,22);shake=.41;
 if(close(pos,p,2.52))hurt(16,b);
 if(level===0&&!b.open&&Math.hypot(Math.abs(p.x)-6,p.z+10)<2.52){
  b.open=true;sceneData.shell.visible=false;sceneData.core.material=material(amber,true);
  line('Cassian  /  Now! The armour’s gone. Hit its core!');power=0
 }
 if(level===1&&step===4){
  for(const o of sceneData.seals)if(o.visible&&close(o.position,p,2.51)){
   o.visible=false;wave(p,gold);line('Orion  /  That worked! Now the other side.',2.8)
  }
  if(sceneData.seals.every(seal=>!seal.visible)){
   saveHere(5,'Zevran  /  Both seals are gone. Strike after it slams!');b.open=true;b.cool=3.42;sceneData.openFor=3.25;ultimate=100
  }
 }
}
function machines(dt){
 const D=sceneData;
 for(const f of live()){
  let p=f.node.position;f.stun-=dt;
  if(f.copy)continue;
  if(f.boss){
   if(level===1){
    D.wheel.rotation.z+=dt*.36;p.y=2.34+.24*sin(time*2);
    if(step===5){D.openFor-=dt;f.open=D.openFor>0}
    if(f.cool<1&&step===5)f.node.rotation.x=-.38*(1-f.cool);
    else f.node.rotation.x*=Math.exp(-8*dt);
    D.core.material=material(f.open?0xfef8c9:red,true);
   }
   if((level===1&&step<4)||finish)continue;
   f.cool-=dt;
   if(f.cool<=0){
    if(level===1&&step===5){f.node.rotation.x=.41;wave(point(p.x,p.z,2.34),red,true);shake=.37;D.openFor=3.32;f.cool=4.76;line('Core open  /  Fire or dash in with Q.',1.91)}
    else{targetBlast(f);f.cool=level===0?4.26:4.32}
   }
   continue
  }
  f.bar.quaternion.copy(f.node.quaternion).invert().multiply(cam.quaternion);
  if(f.stun>0||freeze>0||finish||f.patrol||cloaked&&!f.alert)continue;
  const d=dist(pos,p);
  p.y=1.59+sin(time*2+f.i)*.24;
  f.node.rotation.y=Math.atan2(pos.x-p.x,pos.z-p.z);
  if((level===2&&d>14.5)||d>31)continue;
  f.cool-=dt;
  const flank=f.dir*(f.i%2?3.44:5.8),back=f.i%3===1&&f.cool>2;
  const x=back?f.x:pos.x+flank,z=back?f.z:pos.z-(f.i%2?5.6:3.43);
  p.x=clamp(p.x+clamp(x-p.x,-1,1)*dt*2.62,-8.19,8.21);
  p.z+=clamp(z-p.z,-1,1)*dt*2.31;
  if(f.cool<0){shoot(f);f.cool=3.22+rng();if(rng()>.52)f.dir*=-1}
 }
 for(const b of bolts){
  if(freeze>0)continue;
  const p=b.node.position;p.addScaledVector(b.dir,dt);b.life-=dt;
  if(p.distanceTo(pos.clone().add(v(0,1,0)))<.88){hurt(8,b.source);b.life=0}
  if(obstructed(p.x,p.z,p.y))b.life=0;
  if(b.life<=0)area.remove(b.node)
 }
 bolts=bolts.filter(b=>b.life>0);
 for(const o of aoes){
  o.remaining-=dt;const p=o.node.position;
  if(o.remaining>1.12){p.x=pos.x;p.z=pos.z}
  else if(!o.warned){o.warned=true;line('LOCKED   /   C to dodge!',1)}
  o.lock.scale.setScalar(Math.max(.01,o.remaining));
  if(o.remaining<=0){if(o.f.hp>0)landBlast(o);area.remove(o.node)}
 }
 aoes=aoes.filter(o=>o.remaining>0)
}
function worldFX(dt){
 for(const f of fx){
  const node=f.node,p=node.position;
  if(f.kind==='debris'){node.rotation.x+=dt*.4;p.y+=dt*(1.4+.35*sin(p.x));if(p.y>16)p.y=-14;continue}
  if(f.kind==='up'){p.y+=6.4*dt;if(p.y>12)p.y=-7;continue}
  f.life-=dt;
  if(f.kind==='spark'){p.addScaledVector(f.vel,dt);f.vel.y-=dt*14;node.scale.multiplyScalar(.96)}
  if(f.kind==='wave'){
   f.r+=dt*(f.hit?6.2:10);node.scale.setScalar(f.r);
   if(f.hit&&Math.abs(dist(pos,p)-f.r)<.37&&pos.y<p.y+.55)hurt(11)
  }
  if(f.life<=0)area.remove(node)
 }
 fx=fx.filter(f=>f.life===undefined||f.life>0);
 if(frag)frag.rotation.y+=dt*2;
 if(parts)parts.position.y=level===2?-((time*5)%3):sin(time*.85)*1.7;
 lights[0].position.copy(pos).add(v(0,2.24,1.22));
 bubble.visible=shield>0||roll>0;bubble.scale.setScalar(level===0&&step===3?4.82:1.36);
 shadow.position.set(pos.x,surface(pos.x,pos.z)+.056,pos.z);
 if(Drop())return;
 if(sceneData.impact>0)sceneData.impact-=dt
}
function Drop(){
 if(pos.y<-4.3){
  pos.copy(lastSafe);vy=0;inv=1.4;grounded=true;
  line(level===1?'Orion  /  I’ve got your tether. Try the ledge again.':'Safety tether engaged. Try that crossing again.',2.34);return true
 }
 return false
}
function moveBurst(len){
 const x=pos.x+dx*len,z=pos.z+dz*len;
 if(surface(x,z)>-5&&!obstructed(x,z,pos.y)){pos.x=x;pos.z=z}
}
function mark(x,z,y=0,label=''){marker=point(x,z,y);detail=label}
function prompt(c,label,fn){btn=c;interact=fn;task=label}
function briefing(n){step=n;savePoint();checkpoint=n;enter()}
function earth(dt){
 const D=sceneData;
 if(zone===0){
  if(step===0){
   if(climb<=0)prompt('Space','Pull yourself up',()=>{climb=1;shake=.29});
   else{climb+=dt;pos.y=-2.06+2.06*clamp((climb-1)*1.04,0,1);pos.z=5.13-clamp((climb-1)*1.12,0,1)*1.39;
    if(climb>=2.08){climb=0;saveHere(1,'Cassian  /  The lift’s failing. I can get that beam off the doors.');lastSafe.copy(pos)}
   }
  }
  if(step===1){
   mark(0,-9.5,1.15,'Wreckage');
   if(pos.z<-5.16)prompt('Q','Lift the girder',gravity)
  }
  if(step>=2){
   D.beam.position.y=Math.min(9,D.beam.position.y+dt*5.52);D.beam.rotation.z+=dt*.37;
   if(D.beam.position.y>8)D.beam.visible=false
  }
  if(step===2){
   mark(-3,-13,1.24,'Console');
   if(close(pos,marker,2.86))prompt('E','Open evacuation route',()=>{saveHere(3,'Pilot  /  Bring the passengers under your shield. Move with them!');guard=0;shield=0})
  }
  if(step===3){
   const z=-15.38-D.escort*9.8;
   mark(0,z,1,'Evacuees');detail='Evacuation  '+Math.floor(D.escort*100)+'%';
   const covered=close(pos,marker,4.63)&&shield>0;
   if(!covered&&shield<=0)prompt('R',guard>0?'Shield recharging':'Deploy kinetic shield',useShield);
   if(!covered&&shield>0)task='Move closer to the passengers';
   if(covered){D.escort+=dt*.139;shield=Math.max(shield,2.3)}
   if((D.hit-=dt)<0){
    D.hit=1.62;let impact=point(rng()*5-2.5,z,covered?3:.14);
    laser(impact.clone().add(v(-5,12,1)),impact,covered?cyan:amber,.27,.18);sparks(impact,covered?cyan:red);
    if(!covered&&close(pos,marker,3.7)&&local>7)hurt(4)
   }
   for(const [i,o] of actors.entries()){
    o.position.z=o.userData.start.z-D.escort*10.94;o.rotation.y=0;
    o.userData.walk(time*7+i,covered);o.visible=o.position.z>-25.28
   }
   if(D.escort>=1&&!finish){
    cue('Pilot  /  All forty-three aboard. Cassian, jump!',()=>cut([['Centennial Day  /  Earth','It started as a salvage job. Just one replacement fuse for the observation deck.'],['Cassian','“A hundred years of interstellar travel. And no one’s fixed this thing.”']],()=>briefing(4),false,'Six hours earlier'))
   }
  }
 }else{
  if(step===4){
   mark(0,-14,1,'Replace fuse');
   if(close(pos,marker,2.71))prompt('E','Power up the observatory',()=>{
    saveHere(5,'Pilot  /  Where’s Elarion? It was right there.');D.disappear=3.2;D.cinema=true;stop()
   })
  }
  if(step===5){
   if(D.disappear>0){
    D.disappear-=dt;let r=5*clamp((D.disappear-.62)/1.96,0,1);
    D.planet.scale.setScalar(r);D.rim.scale.setScalar(r+.01);
    if(D.disappear<=0){D.cinema=false;D.rim.visible=D.planet.visible=false;shake=.71;earthFoes();line('Cassian  /  They’re firing on the crowd. Get behind me!',3.3)}
   }else if(!live().length){
    if(D.round===0){D.round=1;droneSquad([[-7.5,-20],[7,-19],[4,-17],[-4,-16]]);line('Another wing! Q pulls them in. R blocks fire. X releases a singularity.')}
    else{saveHere(6,'Pilot  /  Lure its missiles to one of the blue pads. That’ll short the armour.');boss();life=100;ultimate=100}
   }else detail='Machines remaining  '+live().length
  }
  if(step===6){
   const f=D.boss;
   if(!f.open){mark(pos.x<0?-6:6,-10,0,'Capacitor');if(close(pos,marker,2))task='Wait for the missile lock, then dodge'}
   if(f.hp<=0)saveHere(7,'Emergency channel  /  Cassian, the orbital elevator is falling. We need you up there.')
  }
  if(step===7){
   mark(5,-21,0,'Tram');if(close(pos,marker,2.93))prompt('E','Board the elevator tram',()=>cut([['Six hours later','The last shuttle clears the elevator. Cassian catches its ramp as the entire spine of the station tears away behind him.'],['Pilot','“I heard your call. What was the name of that place again?”']],finishChapter,false,'Back on the ground'))
  }
 }
}
function earthFoes(){droneSquad([[-7,-20],[6,-18],[-2,-21]])}
function bridge(i){
 const D=sceneData;
 D.rot[i]=(D.rot[i]+1)%4;if(i===0)D.rot[1]=(D.rot[1]+1)%4;
 shake=.12;
 if(D.rot.every(n=>n===0)){
  saveHere(3,'Orion  /  That’s it. Follow the waterfall. The one going up.');layBridge()
 }else line('Orion  /  Sun turns both spans. Moon turns only the far one. Both arrows must point ahead.',3.3)
}
function layBridge(){
 for(let i=0;i<2;i++){
  const node=sceneData.bridges[i];node.rotation.y=0;
  floors.push({x:3,z:-44-8*i,w:3.93,d:8,y:0})
 }
}
function skyTemple(dt){
 const D=sceneData;
 D.axiom.rotation.y+=dt*.86;
 D.bridges.forEach((o,j)=>{const goal=D.rot[j]*PI/2;const dif=goal-o.rotation.y;o.rotation.y+=Math.atan2(sin(dif),cos(dif))*clamp(dt*8,0,1)});
 if(step<=1){
  if(!jump&&D.isle===3){
   saveHere(2,'Orion  /  Look at the arrows in the stone. Turn both spans towards the far shore.');D.pathTimer=0
  }else if(!jump){
   const e=edges[D.isle];mark(e[0],e[1],.11,'Rift');
   if(close(pos,marker,3.28))prompt('Q','Cross the gap',gravity);
   if(D.isle===1){
    D.pathTimer+=dt;detail='Span collapse   '+Math.max(0,Math.ceil(9-D.pathTimer))+'s';
    if(D.pathTimer>6.5)shake=.13;
    if(D.pathTimer>9){D.pathTimer=0;D.isle=0;pos.set(0,0,-7);lastSafe.copy(pos);line('The span collapsed. Rift back across before it falls.',2.5)}
   }
  }
 }
 if(step===2){
  let l=point(-.4,-37),r=point(6.4,-37);
  const nearLeft=dist(pos,l)<dist(pos,r);
  const pick=nearLeft?0:1;
  const target=D.rot[0]?l:r;
  mark(target.x,target.z,1.5,D.rot[0]?'Sun wheel':'Moon wheel');
  const arrows=['↑','←','↓','→'];detail='Sun  '+arrows[D.rot[0]]+'     Moon  '+arrows[D.rot[1]]+'     /     Align  ↑ ↑';
  if(close(pos,nearLeft?l:r,2.55))prompt('E',nearLeft?'Sun  ·  turn both spans':'Moon  ·  turn far span',()=>bridge(pick))
 }
 if(step===3){
  mark(3,-65,2.34,'Waterfall steps');
  if(pos.z<-55&&pos.z>-64)prompt('Space','Hold and move forward to climb',leap);
  if(pos.z<-67&&pos.y>=2.27){saveHere(4,'Zevran  /  I can’t break the seals. Let’s see if he can.');life=100;guard=0;D.boss.cool=2.1}
 }
 if(step===4){
  const goal=D.seals.filter(o=>o.visible).sort((a,b)=>dist(a.position,pos)-dist(b.position,pos))[0];
  if(goal){mark(goal.position.x,goal.position.z,2.34,'Seal');detail='Seals broken  '+D.seals.filter(o=>!o.visible).length+' / 2';if(close(pos,marker,1.95))task='Wait for the lock, then dodge'}
 }
 if(step===5&&D.boss.hp<=0)saveHere(6,'Orion  /  Wait. The gate is opening. I haven’t even started the translation.')
 if(step===6){
  D.door.position.y=Math.min(15,D.door.position.y+dt*4.2);
  mark(3,-92,4,'The Axiom of Space');
  if(close(pos,marker,2.8))prompt('E','Take the Axiom',finishChapter)
 }
}
function collect(i){
 if(caseLog.includes(i))return;
 caseLog.push(i);line('Elara  /  '+evidence[i],4.4);
 if(caseLog.length===3)saveHere(1,'Elara  /  All three records match. Let’s see what they look like together.')
}
function trace(){
 saveHere(2,'Elara  /  The wound happened before he came inside. What did he hide?');scan=true
}
function detective(dt){
 const D=sceneData;
 if(zone===4){
  const ghost=D.ghost;ghost.visible=scan;
  const t=(local%8)/8;
  ghost.position.set(-4.56+t*11,0,-2.41-3.47*t-2.47*sin(t*PI));ghost.rotation.y=-1.5;
  D.clueNodes.forEach((n,i)=>n.visible=scan&&!caseLog.includes(i));
  if(step===0){
   detail='Evidence  '+caseLog.length+' / 3';
   if(!scan){prompt('Q','Activate reconstruction',gravity);return}
   const item=D.clueNodes.map((n,i)=>({p:n.position,i})).filter(a=>!caseLog.includes(a.i)).sort((a,b)=>dist(pos,a.p)-dist(pos,b.p))[0];
   mark(item.p.x,item.p.z,1.28,'Trace');
   if(close(pos,marker,2.75))prompt('E',['Read the lock','Inspect the wound','Check camera sync'][item.i],()=>collect(item.i))
  }else if(step===1){
   mark(0,-12.82,1,'Timeline');if(close(pos,marker,2.69))prompt('E','Reconstruct the timeline',timeline)
  }else{
   if(scan){mark(6.68,-5.8,1.65,'False wall');if(close(pos,marker,2.68))prompt('E','Open the compartment',()=>cut([['Elara','“A handwritten account of the Earth disaster. Dated last week.”'],['Security feed','A courier tears the last page free and shoots out through the maintenance hatch. Its light cuts across the rooftops.']],()=>briefing(3),false,'A page is missing'))}
   else prompt('Q','Replay the hidden trace',gravity)
  }
 }else if(zone===5){
  const courier=D.courier;
  if(freeze<=0){
   if(step===3){
    courier.position.z=Math.max(-47,Math.min(-9,pos.z-8));courier.position.x=3.44*sin(-courier.position.z*.15)
   }else{courier.position.x=1+sin(time*.87)*5.3;courier.position.z=-48+cos(time*.87)*3.4}
   courier.position.y=1.81+sin(time*4)*.31
  }
  if(step===3){
   const sentry=closest();
   if(sentry?.patrol&&dist(pos,sentry.node.position)<3.73)prompt('F','Silent takedown',()=>attack(true));
   const x=pos.z>-20?-3:2,z=pos.z>-10?-12:pos.z>-20?-21:pos.z>-27?-30:-42;
   mark(x,z,.32,'Rooftop crossing');
   if(pos.z<=-40.4){
    for(const foe of foes){area.remove(foe.node)}foes=[];
    saveHere(4,'Elara  /  It’s circling. I’ll need to lock it in time to get that page.');droneSquad([[-4,-52],[4,-52]]);power=0;life=100
   }
  }else if(live().length)detail='Sentries  '+live().length;
  else{
   marker=courier.position;detail=freeze>0?'Time lock   '+Math.ceil(freeze)+'s':'Recover the page';
   if(freeze<=0)prompt('Q','Freeze the courier',gravity);
   else if(close(pos,marker,3.26))prompt('E','Retrieve the page',()=>cut([['Dispatch','“Elara, what’s on it?”'],['Elara','“My address. Go home. I’ll take it from here.”']],()=>briefing(5),false,'Veyra  /  11:42 PM'))
  }
 }else{
  mark(.95,-8.7,1,'Notebook');if(close(pos,marker,2.77))prompt('E','Read the final page',finishChapter)
 }
}
// First Light — the Nerath expedition and the Elarion rescue
const jade=0x1a746f,verdigris=0x20535b,brass=0x986131,coral=0xff854d;
function arch(x,y,z,r,c=teal,alloy=brass){
 const p=group(area,x,y,z);
 for(const u of [-1,1]){
  mesh(p,'hoop',alloy,0,0,u*.34,r*1.08,r*1.08,r*1.08);
  halo(p,0,0,u*.43,r,c,false,true)
 }
 for(let j=0;j<12;j++){
  const a=j*PI/6,g=group(p,sin(a)*r*1.11,cos(a)*r*1.11,0);g.rotation.z=-a;
  box(g,alloy,0,0,0,r*.19,r*.21,1);
  box(g,c,0,0,.51,r*.112,r*.075,.05,true)
 }
 return p
}
function relic(x,y,z,c=amber){
 const p=group(area,x,y,z);
 mesh(p,'gem',c,0,0,0,.27,.64,.27,true);
 halo(p,0,0,0,.79,c,false,true);glow(p,0,0,0,c,2.5);
 for(let i of [-1,1])box(p,brass,i*.53,0,0,.12,.7,.15).rotation.z=i*.28;
 return p
}
function divingGear(){
 const {body,head,legs,knees}=hero.userData;
 if(id===11){
  head.clear();mesh(head,'sphere',brass,0,.06,0,.326,.35,.327);
  mesh(head,'sphere',0x0e263d,0,.04,-.115,.309,.271,.328);
  halo(head,0,.02,-.305,.236,amber,false);
  mesh(body,'tube',ink,0,.67,0,.37,.154,.34)
 }
 for(const k of [-1,1]){
  mesh(body,'tube',id===11?jade:iron,k*.167,.246,.289,.134,.73,.132);
  for(const h of [-.06,.47])mesh(body,'tube',id===11?gold:cyan,k*.167,h,.289,.14,.043,.14,true);
  if(id===11){
   box(knees[k===1?1:0],ink,0,-.666,-.151,.236,.554,.083).rotation.x=.22;
   box(head,teal,.308*k,.01,0,.072,.083,.205,true)
  }
 }
 box(body,ink,0,.25,.436,.21,.56,.047);
 for(let i=0;i<4;i++)box(body,id===11?teal:amber,0,.11+i*.085,.465,.148,.035,.022,true)
}
function seaLife(){
 const p=group(area,0,0,0),skin=0x123643;
 mesh(p,'sphere',skin,0,0,0,4.5,1.42,1.81);
 mesh(p,'sphere',0x418b94,1,-.68,0,3.58,.84,1.59);
 mesh(p,'rock',skin,3.23,.01,0,1.58,1.21,1.59);
 for(let s of [-1,1]){
  mesh(p,'gem',jade,-.68,-.6,2.53*s,1.79,.23,2.04).rotation.y=-.46*s;
  mesh(p,'sphere',gold,3.78,.19,1.23*s,.2,.16,.17,true);
  for(let j=0;j<7;j++)mesh(p,'gem',teal,2.6-j*.81,.29,(1.49+.24*sin(j*.58))*s,.19,.072,.107,true);
  for(let j=0;j<3;j++)mesh(p,'tube',ink,2.3-j*.32,-.19,1.57*s,.058,.8,.072).rotation.z=-.29
 }
 const tail=group(p,-3.2,0,0);
 mesh(tail,'cone',skin,-1.6,0,0,.65,3.8,.74).rotation.z=PI/2;
 for(let s of [-1,1])mesh(tail,'gem',skin,-3.6,0,s*1.25,1.1,.24,2.06).rotation.y=-.64*s;
 p.userData.tail=tail;return p
}
function deepWater(){
 const D=sceneData;zone=7;D.phys='dive';divingGear();
 pos.set(0,6,2);if(step===1)pos.set(-3,3,-46);
 D.route=[v(-3,4,-12),v(4,8,-29),v(-3,3,-46),v(0,5,-70)];D.index=step===1?3:0;
 D.signals=D.route.slice(0,3).map((p,j)=>{
  const n=relic(p.x,p.y+1,p.z);n.visible=!step;
  B('tube',verdigris,p.x,p.y*.5,p.z,.31,p.y,.31);
  B('tube',brass,p.x,p.y-.15,p.z,.71,.24,.71);
  return n
 });
 D.signals.forEach((g,j)=>g.visible=j===D.index);
 for(let i=0;i<3;i++){let z=-19-i*19;arch(0,6.6,z,7.2,teal,verdigris)}
 arch(0,6,-71,4.25,amber);B('tube',ink,0,6,-71.6,4.38,.54,4.38).rotation.x=PI/2;
 for(let r of [1,2.8,3.9])R(0,6,-71.24,r,gold,false,true);
 for(let i=0;i<10;i++){
  A(0x154454,0,-1.4,3-8*i,27,1.1,8.2);
  for(let s of [-1,1]){
   const z=4-i*8+rng()*2,x=(9+rng()*3)*s;
   const h=rng()*11+5;
   B('rock',verdigris,x,-1,z,4,h*.63,4.5);
   B('tube',0x183d42,x,h*.41,z,.83,h*1.18,.83);
   for(let j=0;j<3;j++)B('tube',brass,x,h*(.44+j*.25),z,1.03,.3,1.03);
   A(teal,x,h*.55,z+.84,.16,h*.77,.08,true);
   for(let j=0;j<5;j++){
    const e=1+rng()*3;
    B('gem',j%2?jade:0x2ca6a2,s*(6.6+rng()*2),.01,z+j, .41,e,.32).rotation.z=s*(rng()-.5);
    B('gem',j%3?coral:amber,s*(5.5+rng()*2),0,z+j,.19,rng()*1.58,.22,true).rotation.z=s*(rng()-.5)
   }
  }
 }
 D.whales=[seaLife(),seaLife()];D.whales[1].scale.setScalar(1.34);
 D.bubbles=Array.from({length:42},(_,j)=>{
  const r=.024+rng()*.056;
  return B('sphere',0x9cfaed,(rng()-.5)*13,rng()*14,2-rng()*70,r,r*1.1,r,true,.56)
 });
 D.fish=Array.from({length:28},(_,j)=>{
  const p=group(area,0,0,0);
  mesh(p,'gem',j%4?0x74cbd3:amber,0,0,0,.35,.13,.082);
  mesh(p,'gem',teal,-.32,0,0,.12,.14,.04,true);
  return p
 });
 memory(5,-20,4);
 line(step?'Orion  /  The light’s drawing them in. I’ll use the shield if they get close.':'Zevran  /  Swim toward the gold beacon. Q should wake it when you’re close.',5)
}
function oceanStep(dt){
 const D=sceneData;
 D.bubbles.forEach((o,j)=>{o.position.y=(o.position.y+dt*(.55+j%4*.26))%14;o.position.x+=dt*.15*sin(time*1.3+j)});
 D.whales.forEach((o,j)=>{
  const a=time*(j?.39:.56)+j*2.2;
  o.position.set(12*sin(a),j?6.65+2.9*cos(time*.69):8.9+2.2*sin(time*.82),j?-56:-23);
  o.rotation.y=cos(a)<0?PI:0;o.rotation.z=.123*sin(3*a);
  o.userData.tail.rotation.y=.51*sin(5*a);
  const d=o.position.distanceTo(pos.clone().add(v(0,1,0)));
  if(d<6.7&&!finish){detail='Leviathan near   ·   R to shield';if(d<3.5&&inv<=0&&shield<=0){hurt(13);pos.y=Math.max(.1,pos.y-1);line('Zevran  /  Dive under it!',2)}}
 });
 D.fish.forEach((o,j)=>{o.position.set(8*sin(time*.37+j*.14),3+j%4+cos(j+time),-11-Math.floor(j/7)*14+sin(j)*1.9);o.rotation.y=cos(time*.37+j*.14)<0?PI:0});
 const p=D.route[D.index];
 aimAt(p,detail||(!step?'Expedition logs   '+D.index+' / 3':'Outer lock'));
 if(!step){
  const g=D.signals[D.index];g.rotation.y=time*1.3;g.position.y=p.y+1+.24*sin(time*2);
  if(pos.distanceTo(p)<4.6)prompt('Q','Resonate with beacon',()=>{
   wave(p,teal);sparks(g.position,amber);g.visible=false;
   D.index++;power=0;
   if(D.index===3)saveHere(1,'Grandfather  /  The city knows my name, Orion. It knows yours, too.');
   else{D.signals[D.index].visible=true;line(D.index===1?'Grandfather  /  Expedition log, day 12. The city lights up when I whistle.':'Grandfather  /  Day 13. The leviathans follow the light. I’m switching off the lamps.',5)}
  })
 }else if(pos.distanceTo(p)<4.35)prompt('E','Cycle airlock',()=>cue('Orion  /  The seal is still holding.',()=>briefing(2)))
}
function chamber(){
 const D=sceneData;zone=8;D.phys='walk';D.device={tanks:[8,0,0],from:null,dials:[1,11,4]};
 pos.set(0,0,step===4?-29:step===3?-3:3);
 floor(0,0,14,12,0,verdigris,false);floor(0,-34,16,13,0,verdigris,false);
 A(0x197c94,0,-2.3,-16,42,.44,57,true,.74);
 for(let side of [-1,1])for(let i=0;i<6;i++){
  const z=3-i*8;
  pillar(9*side,z,8,-2);
  B('gem',verdigris,10*side,-1,z,3,4,3);
  for(let j=0;j<3;j++)B('gem',coral,(7+j*.4)*side,-1,z+j*.7,.12,1.55,.21,true).rotation.z=j*.31
 }
 const base=D.console=terminal(0,-3.5,gold);base.scale.setScalar(1.24);R(0,.03,-3.5,1.76,gold);
 for(let s of [-1,1]){
  rail(s*6.6,.2,11,0,teal);rail(s*7.6,-34,12,0,teal);
  for(let j=0;j<3;j++){
   const x=s*(3.1+j*1.2);
   B('tube',verdigris,x,1,-5,.47,2,.47);
   B('tube',brass,x,2,-5,.56,.18,.56);
   B('tube',teal,x,2.2,-5,.37,.25+j*.55,.37,true,.68)
  }
 }
 D.lifts=[[-.8,-9.3],[1.3,-14.6],[-1.3,-19.9],[.5,-25]].map(([x,z])=>{
  floor(x,z,4.7,4.1,0,0x3e655f,false);
  const a=area.children[area.children.length-2],b=area.children[area.children.length-1];
  const nodes=[a,b,A(brass,x,-.68,z,4.64,.38,4),A(teal,x,-.21,z,4.75,.11,4.13,true),R(x,.05,z,1.39,amber,true,true)];
  return nodes.map(o=>[o,o.position.y])
 });
 D.rise=step===2?-3:step===3?0:3;
 arch(0,3.4,-39,5.7);D.wheels=group(area,0,3.55,-36.9);
 for(let i=0;i<3;i++){
  let o=group(D.wheels,0,0,0);halo(o,0,0,0,1.3+i*.94,[teal,gold,cyan][i],false);
  mesh(o,'gem',white,0,1.3+i*.94,0,.21,.42,.21,true)
 }
 B('sphere',amber,0,3.55,-36.9,.62,.62,.62,true);glow(area,0,3.55,-36.7,gold,5);terminal(0,-34.7,teal);
 line(step===2?'Orion  /  Grandpa drew these three tanks in the margin of my atlas.':step===3?'Zevran  /  Watch the gaps. Space to jump.':'Orion  /  These rings are a clock. The stars above Nerath set the time.',4.75)
}
function chamberStep(dt){
 const D=sceneData;
 if(step>=3)D.rise+=dt;
 D.console.position.y=-2.6*clamp(D.rise*1.7,0,1);
 D.console.visible=D.rise<.6;
 D.lifts.forEach((lift,i)=>lift.forEach(([o])=>o.visible=D.rise>i*.32));
 for(let i=0;i<4;i++)for(const [o,base] of D.lifts[i])o.position.y=base-3.3*(1-clamp((D.rise-i*.32)*1.16,0,1));
 D.wheels.children.forEach((o,i)=>o.rotation.z=(.18+.11*i)*time*(i===1?-1:1)+i*3);
 if(step===2||step===4){
  const z=step===2?-3.5:-34.7;
  mark(0,z,.7,'Architect console');
  if(dist(pos,point(0,z))<2.45)prompt('E',step===2?'Operate flood chambers':'Align orbits',()=>mechanism(D.device))
 }else{
  const next=[[-.8,-9.3],[1.3,-14.6],[-1.3,-19.9],[.5,-25],[0,-30]].find(p=>p[1]<pos.z-1.8);
  if(next)mark(...next,.52,'Hold W + Space   ·   Jump the gaps');
  if(pos.z<-27.5&&grounded)saveHere(4,'Orion  /  These rings are a clock. The stars above Nerath set the time.')
 }
}
function commit(){
 if(level!==3||mode!=='play')return;
 if(step===2&&balanced(sceneData.device.tanks)){sceneData.rise=0;saveHere(3,'Zevran  /  There’s your bridge. Jump from the edge of each platform.')}
 else if(step===4&&stars.every((x,i)=>x===sceneData.device.dials[i]))cue('Orion  /  The last gate. It’s opening.',()=>briefing(5))
}
function vault(){
 const D=sceneData;zone=9;D.phys='walk';pos.set(0,0,step===5?3:-29);
 D.index=step===5?0:6;
 floor(0,-17,12,45,0,0x244553,false);D.pods=[];
 for(let i=0;i<6;i++){
  let z=-3-i*5;
  const pair=group(area,0,0,z);D.pods.push(pair);
  for(const k of [-1,1]){
   const o=group(pair,k*4.1,0,0);
   mesh(o,'tube',0x4c4942,0,2.75,0,1.46,5.5,1.46,false,.35);
   for(let j of [0,.55,4.92,5.48]){
    mesh(o,'tube',brass,0,j,0,1.58,.39,1.58);halo(o,0,j+.04,0,1.59,teal)
   }
   for(let j=0;j<9;j++){
    const l=group(o,0,1.1+j*.43,0);l.rotation.y=j*.65;
    box(l,teal,0,0,0,.085,.083,1.46,true);
    for(let s of [-1,1])mesh(l,'gem',white,0,0,s*.78,.119,.105,.119,true)
   }
   box(o,brass,-k*1.34,2.6,0,.19,4.74,.34);
   box(o,cyan,-k*1.45,2.6,0,.03,3.97,.07,true);
   glow(o,0,3,.3,cyan,4)
  }
  R(0,.053,z,1.81,brass)
 }
 D.planet=group(area,0,4.9,-37.8);
 mesh(D.planet,'sphere',0x248a9b,0,0,0,3,3,3,true,.75);
 for(let j=0;j<8;j++)halo(D.planet,0,0,0,3.05,cyan,false,true).rotation.y=j*.393;
 for(let i=-3;i<=3;i++)halo(D.planet,0,i*.8,0,Math.sqrt(9.3-.64*i*i),teal,true,true);
 for(let k of [-1,1])halo(D.planet,0,0,0,3.9,gold,true,true).rotation.z=k*.26;
 glow(area,0,5,-37,cyan,9);terminal(0,-35,amber);
 D.ping=R(0,.08,-3,1.9,amber);
 line(step===5?'Zevran  /  Twelve empty chambers. Who were they built for?':'Orion  /  The archive is showing Earth. Hand me the star chart.')
}
function vaultStep(){
 const D=sceneData;D.planet.rotation.y=time*.27;
 D.pods.forEach(p=>p.children.forEach(o=>{for(const strand of o.children)if(strand.isGroup)strand.rotation.y=strand.position.y*1.58+time*1.2}));
 if(step===5){
  const z=-3-D.index*5;
  D.ping.position.z=z;mark(0,z,0,'Signatures   '+D.index*2+' / 12');
  if(dist(pos,point(0,z))<2.95)prompt('Q','Compare signatures',()=>{
   const readings=['Orion  /  It’s us, Zev. Your DNA in one. Mine in the other.','Zevran  /  Elara Voss. Cassian Vale. Do those names mean anything to you?','Orion  /  Nyra Solen and Darius Kade. Both alive when this record was made.','Zevran  /  Two more matches. These chambers were expecting us.','Orion  /  Look at the age of the tissue samples. They predate the planet.','Orion  /  Twelve matches. Something’s happening to the wall.'];
   wave(pos,teal);line(readings[D.index],4.3);D.index++;
   if(D.index===6)saveHere(6)
  })
 }else{
  D.ping.visible=false;mark(0,-35,.88,'Earth   ·   Projection');
  if(dist(pos,point(0,-35))<2.7)prompt('E','Compare dates',()=>cue('Zevran  /  Orion, what’s that line?',finishChapter))
 }
}

// Flight uses metres in the same coordinate system as walking. Route points
// refer to the base of the player model, one metre below the engines.
function courier(){
 const ship=shipModel(world);
 box(ship,ink,0,1.03,1.54,.62,.38,.13);
 for(let i=0;i<3;i++)box(ship,i===0?white:coral,0,.92+i*.11,1.615,.49-i*.07,.037,.038,true);
 for(const s of [-1,1]){
  halo(ship,.54*s,1,1.54,.234,white,false);
  for(let j=0;j<4;j++)box(ship,0x263546,.54*s,1.212,.19+j*.14,.31,.061,.062)
 }
 mesh(ship,'gem',white,0,1,-.62,.49,.29,1.9);
 mesh(ship,'sphere',0x16324b,0,1.29,-.47,.347,.25,.79);
 for(const s of [-1,1]){
  const wing=group(ship,.68*s,1,.21);wing.rotation.y=-s*.62;
  box(wing,0xb65521,.65*s,.063,0,1.35,.11,.67);
  box(wing,white,.68*s,.1,.32,1.45,.096,.127);
  box(wing,ink,1.19*s,.08,.021,.142,.26,1.26);
  box(wing,cyan,1.19*s,.08,.64,.093,.18,.053,true);
  box(ship,0xba531c,s*.52,1.32,.9,.086,.72,.63).rotation.z=-s*.38;
  glow(ship,s*.54,1,1.53,cyan,2.2)
 }
 return ship
}
function freighter(x,y,z){
 const o=group(area,x,y,z);
 mesh(o,'cone',iron,0,0,0,2,14,2).rotation.x=-PI/2;
 mesh(o,'rock',white,0,.1,-5,2.57,2.21,3.04);
 box(o,edge,0,1.3,-4,4.55,1,4.6);
 for(let s of [-1,1]){
  box(o,ink,s*1.8,.13,1,1.35,2.7,9.2);
  box(o,0xb96528,s*2.13,-.27,1.05,1.36,1.48,8.68);
  for(let j=0;j<9;j++){
   box(o,white,s*2.18,.83,-3.7+j*1.05,1.33,.7,.91);
   box(o,cyan,s*2.862,.83,-3.7+j*1.05,.04,.24,.66,true)
  }
  mesh(o,'tube',iron,1.52*s,0,5.5,1.12,3.3,1.12).rotation.x=PI/2;
  mesh(o,'tube',cyan,1.52*s,0,7.23,.71,.23,.71,true).rotation.x=PI/2;
  halo(o,s*1.52,0,7.44,.97,white,false);glow(o,s*1.52,0,7.5,cyan,3)
 }
 o.rotation.y=.36;return o
}
function hunter(){
 const o=group(area);
 mesh(o,'rock',0x482a3c,0,0,0,.91,.5,1.14);
 box(o,red,0,0,.94,1.03,.18,.28,true);glow(o,0,0,1.1,red,1.86);
 for(let s of [-1,1]){
  box(o,0x873946,s*1.08,0,.19,1.6,.21,.68).rotation.y=-s*.42;
  box(o,ink,s*1.58,.18,.54,.18,1.39,1.88).rotation.z=-s*.52;
  box(o,red,s*1.3,.2,1.29,.29,.29,.47,true);
  box(o,red,s*1.78,.74,.58,.08,.09,1.56,true)
 }
 return o
}
function squadron(n){
 const D=sceneData;D.wave=n;D.flight=[];
 for(let i=0;i<n+2;i++){
  const node=hunter(),x=(i-(n+1)*.5)*6.3;
  node.position.set(x,8,-35);
  if(n===2&&i===0){
   node.scale.setScalar(1.37);
   for(let s of [-1,1]){box(node,gold,s*1.6,.19,1.44,.12,1.48,.057,true).rotation.z=-s*.52;box(node,iron,s*.66,.76,0,.11,1.25,1.25).rotation.z=-s*.51}
  }
  D.flight.push({node,hp:n===1?5:i===0?10:7,lane:x,phase:i*2.2,fire:2.36+i*1.29})
 }
 D.next=0
}
function orbitalStation(x,y,z){
 const o=group(area,x,y,z);
 for(let r of [7,8,16,16.9]){
  mesh(o,'hoop',iron,0,0,0,r,r,r);halo(o,0,0,.47,r,cyan,false,true)
 }
 for(let j=0;j<8;j++){
  const p=group(o);p.rotation.z=j*PI/4;
  box(p,edge,0,12,0,.94,11,2.2);box(p,ink,0,15,0,3.1,4.1,4.1);
  box(p,amber,0,15,2.1,2.74,.21,.14,true);
  if(j%2){
   box(p,iron,0,21,-.3,1,10,1);
   for(let k of [-1,1]){
    box(p,0x25335b,k*2.5,23,-.3,4.8,8,.32);
    for(let b=0;b<5;b++)box(p,edge,k*2.5,19+b*1.89,0,4.85,.094,.09)
   }
  }
 }
 mesh(o,'tube',ink,0,0,-2,6.83,6.74,6.83).rotation.x=PI/2;
 for(let r of [2.8,3.9,5.1])halo(o,0,0,1.87,r,teal,false,true);
 glow(o,0,0,1.95,teal,5);return o
}
function space(){
 const D=sceneData;zone=10;D.phys='ship';D.index=0;D.rocks=[];D.flight=[];D.convoy=100;
 D.route=[v(-2,6,-14),v(5,7,-28),v(-4,9,-46),v(-7,5,-67)];
 D.lanes=[v(-5,8,-18),v(4,12,-35),v(8,6,-55),v(-3,3,-75),v(-7,10,-96),v(4,7,-118),v(0,7,-143)];
 pos.set(0,7,4);
 if(step===1)pos.copy(D.route[0]);
 if(step===2)pos.set(0,7,2);
 if(step===4)pos.copy(D.lanes[5]);
 // Distant silhouettes at the edges frame the flight corridor.
 for(let j=0;j<62;j++){
  const x=(j%2?1:-1)*(18+rng()*34),z=7-rng()*(step>2?163:75),r=1+rng()*5;
  const rock=B('rock',j%3?0x524454:0x393846,x,rng()*48-15,z,r*1.31,r*.89,r);
  rock.rotation.set(rng()*4,rng()*4,rng()*6)
 }
 if(step<3){
  const ship=freighter(10,8,-35);D.civil=ship;
  const wreck=freighter(-12,11,-39);wreck.scale.setScalar(.65);wreck.rotation.set(.58,-.91,-.64);
  for(let j=0;j<25;j++){
   const o=A(j%4?iron:amber,-11+rng()*9,4+rng()*13,-23-rng()*20,.24,.25,rng()*1.8,j%4===0);
   o.rotation.set(rng()*3,rng()*4,rng()*4)
  }
  if(step<2){
   D.rec=relic(-2,7,-14);D.rec.visible=step===0;
   D.lure=false;D.index=step?1:0;
   D.hunters=[hunter(),hunter(),hunter()];
   D.gates=D.route.map((p,i)=>{const g=halo(area,p.x,p.y+1,p.z,3.81,i===1?amber:cyan,false);g.visible=i===1&&!!step;return g});
   line(step?'Cassian  /  Get close to the liner. Q can draw those fighters off.':'Cassian  /  That distress call is stuck in a loop. Fly to the recorder.',5.8)
  }else{
   squadron(1);line('Nyra  /  They’re on us. Hold J to fire. Dodge when the beams turn red.',5)
  }
 }else{
  D.station=orbitalStation(0,8,-149);
  D.index=step===3?0:6;D.gates=D.lanes.map((p,i)=>{
   const gate=group(area,p.x,p.y+1,p.z);halo(gate,0,0,0,4.08,i===D.index?gold:teal,false);
   for(let s of [-1,1])mesh(gate,'gem',white,s*4.06,0,0,.34,.52,.31,true);
   return gate
  });
  for(let i=0;i<6;i++){
   const p=D.lanes[i];for(let s of [-1,1]){
    const r=2+rng()*2.64,o=B('rock',i%2?0x6f5051:0x41425f,p.x+s*(5.54+r),p.y+1,p.z,r,r,r);
    D.rocks.push({node:o,r,hp:Infinity})
   }
   if(i>0){
    const prev=D.lanes[i-1],at=prev.clone().lerp(p,.5);
    const o=B('rock',0x9c6b51,at.x+2.6*sin(i*66),at.y+1,at.z,1.39,1.39,1.39);
    halo(o,0,0,0,1.05,coral,false,true);D.rocks.push({node:o,r:1.45,hp:2})
   }
  }
  line(step===3?'Nyra  /  I can see a route. Q to follow it. Shoot the loose rocks or go around.':'Cassian  /  Relay Nine. That’s the only station still transmitting.',5.2)
 }
}
function flyGuns(candidates,dt){
 const D=sceneData,me=pos.clone().add(v(0,1,0));
 const potential=candidates.filter(f=>f.hp>0&&isFinite(f.hp)&&f.node.position.z<pos.z-.8);
 let best=Infinity;D.lock=null;
 for(let f of potential){
  let p=f.node.position,radial=Math.hypot(p.x-me.x,p.y-me.y),score=radial+.113*(me.z-p.z);
  if(score<best&&radial<(D.assist>0?34:step===2?9.7:6.2)&&me.z-p.z<51){D.lock=f;best=score}
 }
 if(!(keys.has('KeyJ')||keys.has('Mouse'))||shot>0)return;
 shot=.16;const f=D.lock,target=f?f.node.position:me.clone().add(v(0,0,-45));
 for(let s of [-1,1])laser(me.clone().add(v(s*1.63,0,-.25)),target,cyan,.083,.068);
 if(f){
  --f.hp;sparks(target,amber,3);if(f.hp<=0){
   sparks(target,coral,24);wave(target,amber);area.remove(f.node);D.lock=null;shake=.09
  }
 }
}
function rescue(dt){
 const D=sceneData,me=pos.clone().add(v(0,1,0));D.civil.position.y=8+.44*sin(time*.63);
 if(step<=1){
  const p=D.route[D.index],near=pos.distanceTo(p)<5.1;
  for(let [j,o] of D.hunters.entries()){
   o.position.set((D.lure?pos.x:7)+7*cos(time*.84+j*2.1),8+2.6*sin(time*1.12+j*3),D.lure?pos.z-12:-35+6*sin(time*.84+j));
   o.rotation.z=.4*sin(time+j);
   if(Math.floor(time*1.43+j)%3===j&&time%1.31<dt)laser(o.position,D.lure?me:D.civil.position,red,.14)
  }
  aimAt(p,D.lure?'Decoy route   '+(D.index-2)+' / 2':step?'Civilian transport   ·   86 aboard':'Emergency recorder');
  if(!step&&near)prompt('E','Play frozen transmission',()=>{
   D.rec.visible=false;D.index=1;D.gates[1].visible=true;
   saveHere(1,'Civilian pilot  /  It’s Malgrath’s fleet! Get them away from us!')
  });
  if(step===1&&!D.lure&&near)prompt('Q','Project decoy course',()=>{
   D.gates[1].visible=false;D.index=2;D.gates[2].visible=D.lure=true;D.assist=6;wave(me,cyan);
   line('Nyra  /  Follow the blue rings. Give them room to escape.',4.3)
  });
  if(step===1&&D.lure&&near){
   D.gates[D.index].visible=false;
   if(D.index===3)cue('Cassian  /  They took the bait. Turn and burn!',()=>briefing(2));
   else D.gates[++D.index].visible=true
  }
 }else{
  D.civil.position.z=-37-.55*time;D.civil.position.x=12+.11*time;
  flyGuns(D.flight,dt);
  const left=D.flight.filter(o=>o.hp>0);
  detail='Wave '+D.wave+' / 2    ·    '+left.length+' fighters';
  for(const [i,f] of left.entries()){
   const p=f.node.position,a=time*.88+f.phase;
   p.x=f.lane+3.4*sin(a);p.y=8+3.81*cos(a*.68);p.z=-20+4.4*sin(a*.83);
   f.node.rotation.z=.48*cos(a);f.node.rotation.y=-.11*sin(a);
   f.fire-=dt;
   if(f.fire<1.14&&!f.aim){f.transport=(f.phase===0&&D.wave===2);f.aim=(f.transport?D.civil.position:me).clone()}
   if(f.aim&&f.fire>0){
    if(f.transport)detail='Leader targeting the transport';
    if(f.fire>.65&&!f.transport)f.aim.copy(me);
    laser(p,f.aim,f.fire<.65?red:coral,dt*1.1,.024)
   }else if(f.fire<=0){
    laser(p,f.aim,red,.28,.155);sparks(f.aim,red,9);
    if(f.transport)D.convoy=Math.max(0,D.convoy-8);
    else if(me.distanceTo(f.aim)<2.72)hurt(9);
    f.aim=null;f.fire=3.8+rng()*1.91
   }
  }
  if(D.convoy<=0){gameOver();return}
  if(!left.length&&!finish){
   if(!D.next){D.next=time+1.5;line(D.wave===1?'Cassian  /  Second wave! Their leader is targeting the liner.':'Civilian pilot  /  All eighty-six of us. You got us all out.',3)}
   if(time>D.next){
    if(D.wave===1)squadron(2);
    else cue('Nyra  /  The relay is beyond that belt.',()=>briefing(3))
   }
  }
 }
}
function belt(dt){
 const D=sceneData,me=pos.clone().add(v(0,1,0));D.station.rotation.z+=dt*.044;
 flyGuns(D.rocks,dt);
 for(let a of D.rocks)if(a.hp>0){
  const o=a.node;o.rotation.x+=dt*.21;o.rotation.z+=dt*.095;
  if(me.distanceTo(o.position)<a.r+1.07&&inv<=0){
   if(shield<=0&&roll<=0)hurt(9);inv=1.23;
   if(a.hp<Infinity){a.hp=0;area.remove(o);sparks(o.position,amber,14)}
   else{pos.x+=Math.sign(pos.x-o.position.x)*1.33;D.velocity.multiplyScalar(.35)}
  }
 }
 D.gates.forEach((o,i)=>{
  o.visible=i>=D.index&&i<D.index+3;o.children[0].material=material(i===D.index?gold:cyan,true,i===D.index?1:.45);
  o.rotation.z+=dt*.27
 });
 const p=D.lanes[D.index];
 aimAt(p,step===3?'Flight path   '+D.index+' / 6':'Relay Nine   ·   Docking clearance');
 if(step===3&&pos.distanceTo(p)<4.77){
  wave(p,teal);D.index++;if(D.index===3)line('Cassian  /  Every rock out here is falling toward the same empty spot.');
  if(D.index===6)saveHere(4,'Cassian  /  The station’s dark. We’ll have to cross on tethers.')
 }else if(step===4&&pos.distanceTo(p)<5.8)prompt('E','Secure docking clamps',()=>cue('Nyra  /  Switching to suit thrusters.',()=>briefing(5)))
}
function station(){
 const D=sceneData;zone=11;D.phys='eva';divingGear();D.index=step===5?0:2;
 D.route=[v(-3,7,-14),v(3,2,-32),v(0,6,-53)];
 pos.set(0,4,2);if(step===6)pos.copy(D.route[1]);
 D.tethers=D.route.slice(0,2).map((p,i)=>{
  const k=i===0?-1:1;
  A(iron,k*6,p.y+1,p.z,4,1.1,1.35);A(amber,k*6,p.y+1.3,p.z+.69,4,.12,.083,true);
  const g=relic(p.x,p.y+1,p.z);g.visible=i>=D.index;return g
 });
 for(let i=0;i<9;i++){
  const z=5-i*7.7;
  for(let k of [-1,1]){
   A(ink,k*8,5,z,1.5,14,1.37);
   A(iron,0,5+k*7,z,17,1.13,1.54);
   A(0x334862,k*7.99,5,z,1,13,1.52);
   A(i%2?red:cyan,k*7.04,5,z,.11,6,.147,true);
   for(let s of [-1,1]){
    A(edge,s*6.67,5+k*5.77,z,1.2,3.66,1.66).rotation.z=k*s*.75;
    A(iron,s*5.91,5+k*6.4,z,1.83,1.06,8.33);
    A(k>0?cyan:amber,s*5.91,5+k*5.81,z,.11,.095,7.13,true)
   }
  }
 }
 D.arcs=[-7,-24,-41].map(z=>{
  let p=group(area,0,5,z);
  box(p,red,0,0,0,13,.081,.073,true);
  for(let k of [-1,1])mesh(p,'sphere',coral,k*6.5,0,0,.42,.42,.42,true);
  return p
 });
 D.scrap=[];
 for(let j=0;j<32;j++){
  const o=A(j%4?edge:0xb56e54,(j%2?-1:1)*(4.5+rng()*2.28),1+rng()*8,-rng()*51,.78,.31,rng()+.33);
  D.scrap.push(o)
 }
 arch(0,6,-57,6.27,teal,iron);
 D.rift=group(area,0,6,-58);
 mesh(D.rift,'sphere',0x26436b,0,0,-1,5.9,5.9,.7);
 for(let i=0;i<5;i++){
  let q=group(D.rift,0,-4.35+i*2.03,.1);q.rotation.z=i%2?.45:-.45;
  box(q,white,0,0,0,.142,2.33,.16,true);glow(q,0,0,.17,cyan,3.91)
 }
 for(let i=0;i<51;i++){
  const a=rng()*6.28,r=2+rng()*3.2;
  mesh(D.rift,'gem',gold,sin(a)*r,cos(a)*r,-.28,.085,.11,.08,true)
 }
 memory(-4,-36,5);
 line(step===5?'Cassian  /  No gravity. Space to rise, Z to descend. Reconnect the two tethers.':'Nyra  /  There’s a light on the other side of that glass.',5)
}
function stationStep(dt){
 const D=sceneData,p=D.route[D.index];
 D.arcs.forEach((o,j)=>{
  const a=time*.77+j*1.74;o.rotation.z=a;
  if(Math.abs(pos.z-o.position.z)<.74&&Math.abs((pos.y-4)*cos(a)-pos.x*sin(a))<.84&&inv<=0){
   if(shield<=0){hurt(12);line('Cassian  /  Use your shield to pass through the arcs.',2.2)}
   inv=1.62
  }
 });
 D.scrap.forEach((o,j)=>{o.rotation.y+=dt*.3;o.rotation.x+=dt*.35;o.position.y+=dt*sin(time+j)*.38});
 aimAt(p,step===5?'Tethers   '+D.index+' / 2':'Observation window');
 if(pos.distanceTo(p)<3.14){
  if(step===5)prompt('E','Connect tether',()=>{
   const g=D.tethers[D.index];g.visible=false;
   R(g.position.x,g.position.y,g.position.z,.81,teal,false);sparks(g.position,teal,10);
   D.index++;if(D.index===2)saveHere(6,'Nyra  /  I know that sound. Listen. A crowd, cheering.');
   else line('Cassian  /  The next tether is below you. Hold Z to descend.')
  });
  else prompt('E','Look through the fracture',()=>cue('Nyra  /  That bridge…',finishChapter))
 }
}

function aimAt(p,label){sceneData.target=p;mark(p.x,p.z,p.y,label)}
function drift(dt){
 const D=sceneData,ship=D.phys==='ship',swim=D.phys==='dive',vel=D.velocity,p=D.target;
 const held=k=>+keys.has(k);
 let x=held('KeyD')+held('ArrowRight')-held('KeyA')-held('ArrowLeft')+stickX,z=held('KeyS')+held('ArrowDown')-held('KeyW')-held('ArrowUp')+stickZ;
 let rise=held('Space')-held('KeyZ');
 const fast=held('ShiftLeft')||held('ShiftRight'),assist=D.assist>0&&p;
 const forward=(ship?14:6.1)*(fast?1.55:1);
 let desired=v(x*(ship?9.66:5.75),rise*(ship?8.6:4.76),z*forward);
 if(p&&z<-.25&&p.z<=pos.z+1.5){
  const side=p.x-pos.x,altitude=p.y-pos.y;
  if(Math.abs(x)<.1&&(assist||Math.abs(side)<2.65))desired.x=clamp(side*1.9,-10,10);
  if(!rise)desired.y=clamp(altitude*(assist?2.3:.88),-8,8);
  if(assist&&Math.abs(side)>4&&Math.abs(p.z-pos.z)<6)desired.z*=.25
 }
 if(assist&&Math.abs(z)<.1&&Math.abs(x)<.1&&!rise)desired.copy(p).sub(pos).multiplyScalar(2).clampLength(0,forward);
 if(roll>0){desired.x=D.dodge*(ship?16:8);desired.z*=.62}
 vel.lerp(desired,1-Math.exp(-dt*(ship?6.27:swim?5.25:3.69)));
 pos.addScaledVector(vel,dt);speed=vel.length();run+=dt*(1.65+speed*.57);
 const wide=ship?14:swim?7.25:6.25;
 pos.x=clamp(pos.x,-wide,wide);pos.y=clamp(pos.y,.16,ship?15:swim?11.9:9.4);
 pos.z=clamp(pos.z,p?p.z-(ship?2.4:1.41):-12,ship&&step===2?7:6);
 if(ship&&step===2)pos.z=clamp(pos.z,-7,6);
 if(ship){
  hero.rotation.z=clamp(-vel.x*.061,-.66,.66)+(roll>0?2*PI*roll/.48*D.dodge:0);
  hero.rotation.x=clamp(vel.y*.034,-.41,.41);hero.rotation.y=-vel.x*.026;
  if(speed>9&&rng()<.45){
   const exhaust=pos.clone().add(v((rng()>.5?1:-1)*.53,1,1.99));
   laser(exhaust,exhaust.clone().add(v(0,0,.41+rng()*.48)),cyan,.104,.043)
  }
 }else{
  hero.rotation.x=-(swim?.37:.13)-Math.min(.75,speed*.114)+vel.y*.033;
  hero.rotation.z=-vel.x*.054;hero.rotation.y=-vel.x*.108;
  animateSuit(hero,run,.34+.26*sin(time*.55),false,false);
  hero.userData.arms.forEach((o,i)=>{o.rotation.z=(i?1:-1)*(.51+.21*sin(run));o.rotation.x=.75+.31*sin(run+i*.71)});
  hero.userData.head.rotation.x=-hero.rotation.x*.73
 }
}
function travelKey(code){
 const D=sceneData;
 if(btn===code.slice(3)&&interact){let act=interact;interact=null;act();return}
 if(code==='KeyR'&&D.phys!=='walk')useShield();
 if(code==='KeyQ'&&power<=0){
  if(level===4){
   D.assist=6;power=7.5;wave(pos,cyan);
   line(step===2?'Nyra  /  I’ve got their flight paths. Fire now!':'Stellar navigation   /   Plotting a course for six seconds.',2.42)
  }else{
   wave(pos,amber);power=1.33;
   if(marker){wave(marker,amber);line('Resonance   /   Follow the amber signal. Use Q when close.',2.53)}
  }
 }
 if(code==='KeyC'&&roll<=-.35&&D.phys!=='walk'){
  D.dodge=keys.has('KeyD')?1:keys.has('KeyA')?-1:pos.x>0?-1:1;roll=.48;inv=.89
 }
 if(code==='Space'&&D.phys==='walk'){
  if(zone!==8||step!==3||surface(pos.x,pos.z-2.2)<-5||!keys.has('KeyW'))leap()
 }
}
function travelStep(dt){
 const D=sceneData;
 D.target=null;
 if(level===3){
  if(step<2)oceanStep(dt);
  else if(step<5)chamberStep(dt);
  else vaultStep()
 }else if(step<3)rescue(dt);else if(step<5)belt(dt);else stationStep(dt)
}
function travelCamera(dt,snap=false){
 const D=sceneData;orbit-=dt;
 if(!pointer&&orbit<0){camYaw*=Math.exp(-dt*4);camPitch*=Math.exp(-dt*4)}
 const ship=D.phys==='ship',reach=(ship?7.8:5.14)*(innerHeight>innerWidth?1.34:1),v0=D.velocity;
 const height=(ship?3.36:2.71)+camPitch*5;
 const a=camYaw,reachNow=reach+(ship?-v0.z*.056:0);
 let desired=v(pos.x+sin(a)*reachNow,pos.y+height,pos.z+cos(a)*reachNow);
 let look=v(pos.x-5*sin(a),pos.y+(ship?1.68:1.12),pos.z-5.5*cos(a));
 if(D.target&&!pointer){
  look.x+=clamp((D.target.x-pos.x)*.21,-1.91,1.91);
  look.y+=clamp((D.target.y-pos.y)*.27,-1.71,2)
 }
 if(D.phys==='eva')desired.y=Math.min(10.75,desired.y);
 if(finish)desired.lerp(pos,.17);
 cam.position.lerp(desired,snap?1:1-Math.exp(-dt*8.21));
 if(shake>0)cam.position.y+=sin(time*70)*shake*.32;
 cam.lookAt(look);cam.updateMatrixWorld()
}
function travelHUD(){
 const D=sceneData,walk=D.phys==='walk',ship=D.phys==='ship',battle=level===4&&step===2;
 let p=D.target,delta=p?p.y-pos.y:0;
 if(p&&!$('waypoint').hidden){
  const guide=delta>2.45?'↑ Space  ':delta<-2.45?'↓ Z  ':p.z>pos.z+1?'↓ S  ':'';
  txt('waypoint',guide+Math.ceil(pos.distanceTo(p))+' m')
 }
 let tip=walk?'WASD   Move   ·   Space   Jump   ·   E   Use   ·   H   Hint':ship&&step===2?'Hold J   Fire    ·    C   Roll    ·    R   Shield    ·    H   Hint':'WASD   Move   ·   Space ↑   Z ↓   ·   '+(ship&&step===3?'J   Fire':'Shift   Boost')+'   ·   H   Hint';
 txt('tip',tip);
 if(walk)txt('power','Q   Relic resonance     ·     Tab   Journal');
 if(D.assist>0)txt('power','Guidance   '+Math.ceil(D.assist)+'s    ·    R  '+(guard>0?Math.ceil(guard)+'s':'Ready'));
 if(battle){
  $('enemy').hidden=false;txt('foeName','Civilian hull   ·   '+D.convoy+'%');$('foeHP').style.width=D.convoy+'%';$('foeHP').style.background='#75efdb'
 }
 if(battle&&!D.lock&&D.flight.some(f=>f.hp>0)&&!finish)txt('action','Move closer or press Q to acquire a target');
 if(D.lock&&!finish){
  const a=$('aim');a.hidden=!project(a,D.lock.node.position,.12,.23);txt('aim','Locked');a.classList.toggle('lock',true)
 }
}
function expedition(){
 const D=sceneData;D.velocity=v();D.assist=0;
 if(level===3){if(step<2)deepWater();else if(step<5)chamber();else vault()}
 else if(step<5)space();else station();
 shadow.visible=D.phys==='walk';
}

// Axiom locator, Veyra · Riven Ash
const rose=0xff448d,iris=0xbc83ff,steel=0x27304a,sea=0x64ffe2;
function ledge(x,z,w,d,c=iris,y=0){
 floor(x,z,w,d,y,steel,false);
 A(ink,x,y-.75,z,w-.2,.66,d-.3);
 for(let s of [-1,1]){
  A(c,x+s*(w*.5-.15),y+.03,z,.079,.052,d-.03,true);
  A(c,x,y-.36,z+s*d*.5,w,.068,.057,true)
 }
}
function shimmer(){
 const D=sceneData;
 D.veil=0;D.fabric=[];
 const {head,body}=hero.userData;
 mesh(head,'rock',0x33294e,0,.079,.023,.286,.31,.267);
 mesh(head,'sphere',0x13152b,0,.032,-.148,.217,.209,.154);
 halo(head,.095,.035,-.291,.076,amber,false);glow(head,.095,.05,-.32,amber,.32);
 mesh(body,'cone',0x29243f,0,-.17,.073,.386,.78,.31);
 for(let k of [-1,1]){
  box(body,iris,k*.166,.27,.291,.044,.356,.023,true).rotation.z=k*.65;
  box(body,0x70524b,k*.324,.038,.064,.14,.3,.256)
 }
 hero.traverse(o=>{if(o.isMesh&&o.material&&!o.material.transparent)D.fabric.push([o,o.material])});
 D.suitCover=group(body,0,0,0);
 mesh(D.suitCover,'cone',0xa8bac7,0,.29,0,.49,.66,.355).rotation.z=PI;
 for(let k of [-1,1])box(D.suitCover,cyan,k*.16,.26,.36,.117,.45,.044,true);
 D.suitCover.visible=false
}
function veilStep(dt){
 const D=sceneData;
 D.veil=Math.max(0,D.veil-dt);cloaked=D.veil>0;
 if(D.wasVeiled!==cloaked){
  D.fabric.forEach(([o,m])=>o.material=cloaked?material(iris,true,.18):m);
  D.wasVeiled=cloaked
 }
 D.suitCover.visible=!!D.uniform&&!cloaked;
 if(cloaked&&time% .11<dt)sparks(pos.clone().add(v(0,1,0)),iris,1)
}
function portal(x,z,r=1.5){
 const g=group(area,x,r,z);
 mesh(g,'sphere',0x2e0740,0,0,0,r*.82,r,.14,true,.82);
 for(let j of [0,1,2]){
  const ring=halo(g,0,0,.12+j*.033,r*(1-j*.066),[rose,iris,white][j],false,j!==0);
  ring.scale.x*=.8
 }
 glow(g,0,0,.28,rose,4);const rival=suit(g,14);
 rival.position.set(0,-r*.92,.24);rival.scale.setScalar(r*.83);rival.rotation.y=PI;
 rival.userData.arms[1].rotation.x=1.25;
 for(let k of [-1,1])mesh(rival.userData.head,'gem',red,k*.194,.27,0,.064,.22,.082,true).rotation.z=-k*.29;
 g.userData.rival=rival;return g
}
function heist(){
 const D=sceneData;zone=12;city();
 pos.set(0,0,step===1?-20:4);ledge(0,-9,19,32,iris);
 D.lock={angle:230,pins:0};D.alert=false;D.off=step===1;D.inVent=false;
 D.sweep=group(area);
 for(let side of [-1,1]){
  const x=side*8.9;
  rail(x,-9,30,0,iris);
  for(let i=0;i<5;i++){
   let z=4-i*6;
   A(steel,x,2.6,z,.68,5.2,.6);
   A(i%2?rose:iris,x-side*.36,2.8,z,.14,4.2,.22,true);
   A(iris,x-side*.72,5.16,z,2.24,.1,.25,true)
  }
  A(ink,side*6.6,3.6,-24.54,6,7.2,1);
  A(rose,side*6.38,3.9,-23.98,5.8,.066,.045,true)
 }
 B('tube',steel,0,3.28,-24.68,4.25,1.61,4.25).rotation.x=PI/2;
 arch(0,3.24,-23.74,3.81,gold,iron);R(0,3.24,-23.23,2.78,amber,false,true);
 for(let j=0;j<12;j++){
  const a=j*PI/6;
  A(iron,1.91*sin(a),3.24+1.91*cos(a),-23.45,.74,1.35,.51).rotation.z=-a
 }
 R(0,3.24,-23,.94,gold,false);A(gold,0,3.24,-23,.25,.87,.21,true);
 terminal(0,-21.95,gold);
 // Locker and service shaft flank the scanner.
 A(edge,-6.4,1.45,-.7,2.68,2.9,1.02);A(ink,-6.4,1.44,-.14,2.33,2.68,.17);
 for(let i of [-1,1])A(cyan,-6.4+i,1.44,.012,.06,2.54,.09,true);
 const display=suit(area,9);display.position.set(-6.4,.33,.23);display.rotation.y=PI;
 R(-6.4,.05,.58,1.47,cyan);terminal(3.75,-4.63,teal);R(3.75,.05,-4.63,1.31,teal);
 for(let j=0;j<5;j++){
  const z=-5.12-j*2.6;
  for(let k of [-1,1])A(iron,6.98+k*1.54,.76,z,.25,1.57,2.67);
  A(edge,6.98,1.55,z,3.32,.16,.33);
  A(gold,6.98,1.55,z+.19,3.12,.086,.04,true)
 }
 R(7,.06,-3,1.5,gold);
 for(let i=0;i<3;i++){
  box(D.sweep,red,-1.44,.5+i*.67,0,13.9,.056,.05,true);
 }
 for(let i of [-1,1])box(D.sweep,rose,-1.44+i*6.86,1.35,0,.27,2.7,.24,true);
 if(!step){
  droneSquad([[-4.5,-12],[3.47,-15],[-1,-17.5]]);
  for(let f of foes){
   f.patrol=true;f.field=group(area);
   halo(f.field,0,.07,0,3.35,red,true,true);
   mesh(f.field,'tube',red,0,.051,0,3.33,.045,3.33,true,.085)
  }
  memory(-7,-18);
  line('Riven  /  Blue locker on the left. Vent on the right. Or I can just disappear with Q.',6)
 }else line('Riven  /  Three pins. I missed these old locks.')
}
function quiet(){
 const D=sceneData;D.off=true;D.sweep.visible=false;
 for(const f of foes){if(f.field)f.field.visible=false;f.hp=0;area.remove(f.node)}
 for(const b of bolts)area.remove(b.node);bolts=[]
}
function alarm(){
 const D=sceneData;if(D.alert||D.off)return;
 D.alert=true;D.uniform=false;D.veil=0;
 for(const f of live()){f.patrol=false;f.alert=true;f.field.visible=false}
 line('Security  /  Intruder. Seal the vault!     ·     Hold J to fire. R blocks shots.',4.6)
}
function heistStep(dt){
 const D=sceneData;
 D.sweep.position.z=-10.8+sin(time*1.18)*3.72;D.sweep.visible=!D.off&&!D.alert;
 const low=keys.has('KeyZ')||D.inVent;
 D.inVent=pos.x>5.29&&pos.z<-5&&pos.z>-16.5;
 hero.scale.y=D.inVent||low?.55:1;
 if(!step){
  let seen=false;
  for(const f of live()){
   if(!f.patrol)continue;
   let p=f.node.position;p.x=f.x+2.12*sin(time*1.16+f.i);p.y=1.72+.15*sin(time*1.66+f.i);
   f.field.position.set(p.x,0,p.z);f.field.visible=!D.uniform&&!cloaked&&!D.off;
   if(dist(pos,p)<(low?1.35:3.35))seen=true
  }
  if(!D.uniform&&!D.inVent&&!cloaked&&!D.off&&(seen||Math.abs(pos.z-D.sweep.position.z)<.21&&pos.x<5.35))alarm();
  if(D.alert&&!D.off&&!live().length){quiet();line('Riven  /  A quiet entrance. As promised.')}
  if(D.alert&&!D.off){detail='Alarm   ·   '+live().length+' sentries';return}
  mark(0,-21.9,.5,D.off?'Security offline':D.uniform?'Disguised   ·   Staff clearance':D.inVent?'Maintenance duct':cloaked?'Invisible':'Security scanning');
  if(!D.uniform&&!D.off&&close(pos,point(-6.4,.56),2.33))prompt('E','Borrow a uniform',()=>{
   D.uniform=true;line('Riven  /  Evening shift. Sorry I’m late.');wave(pos,cyan)
  });
  if(!D.off&&close(pos,point(3.75,-4.63),2.4))prompt('E','Cut scanner power',()=>{quiet();wave(pos,teal);line('Zevran  /  The whole block just went dark.')});
  if(pos.x>5.2&&pos.z<-2&&pos.z>-5.1&&!low)task='Hold Z to enter the vent';
  if(close(pos,point(0,-21.95),2.72))prompt('E','Access the vault',()=>{
   quiet();saveHere(1);vaultPanel(D.lock)
  })
 }else{
  D.sweep.visible=false;mark(0,-21.95,.7,'Meridian   ·   Vault 12');
  if(close(pos,point(0,-21.95),2.87))prompt('E','Pick the vault lock',()=>vaultPanel(D.lock))
 }
}
function treasure(){
 const D=sceneData;zone=13;pos.set(0,0,3);
 ledge(0,-7,16,25,gold);
 for(let i=0;i<6;i++)for(let s of [-1,1]){
  const x=s*7.64,z=3-i*4.3;
  B('tube',steel,x,3.6,z,.71,7.5,.71);
  A(amber,x-s*.71,3.64,z,.088,6.9,.18,true);
  for(let j=0;j<3;j++)A(iron,x,1.2+j*2.42,z-2.1,1,2.28,3.94)
 }
 for(let i of [1,2,3,4])R(0,.047,-9,i,gold,true,true);
 B('tube',ink,0,.64,-9,1,1.23,1);B('tube',brass,0,1.23,-9,1.15,.16,1.15);
 D.compass=group(area,0,2.25,-9);
 for(let j=0;j<3;j++){let r=halo(D.compass,0,0,0,.63+j*.115,gold,false);r.rotation.y=j*1.04;r.rotation.x=j*.74}
 mesh(D.compass,'gem',white,0,0,0,.26,.52,.26,true);glow(D.compass,0,0,0,gold,4);
 D.portal=portal(0,-15,2.64);D.portal.visible=false;
 line('Zevran  /  We need that locator to find the Axioms. Be careful.')
}
function treasureStep(dt){
 const D=sceneData;D.compass.rotation.y+=dt;D.compass.rotation.x+=dt*.64;
 if(!D.cinema){
  mark(0,-9,2,'Axiom locator');
  if(dist(pos,point(0,-9))<2.7)prompt('E','Take the locator',()=>{
   D.compass.visible=false;D.cinema=true;D.intro=0;stop();wave(point(0,-9),amber);D.portal.visible=true;
   line('Varkon  /  I was wondering which door you’d choose.',3.25)
  });
 }else{
  D.intro+=dt;D.portal.scale.setScalar(clamp(D.intro*1.41,.01,1));D.portal.userData.rival.position.z=.2+D.intro*.34;
  if(D.intro>2.86&&!D.spear){
   D.spear=true;laser(v(.6,2,-13),pos.clone().add(v(-.84,.06,0)),rose,.45,.143);shake=.41;sparks(pos,rose,16);
   line('Riven  /  That answers my question about the exit.',2.6)
  }
  if(D.intro>5.46)briefing(3)
 }
}
function matchCoarse(){return !!window.matchMedia?.('(pointer: coarse)').matches}
function chase(){
 const D=sceneData;zone=14;pos.set(0,0,2);D.rail=true;D.go=false;D.stagger=0;D.duck=0;D.speed=step===3?8.9:9.5;
 const train=step===3;D.end=train?176:192;D.slices=[];D.buildings=[];
 const list=train?[[19,'jump'],[37,'rift',0],[56,'duck'],[76,'rift',-2],[93,'jump'],[111,'duck'],[133,'rift',2],[149,'jump'],[165,'rift',0]]:[[18,'gap'],[35,'duck'],[55,'rift',0],[73,'gap'],[91,'rift',-2],[107,'duck'],[126,'gap'],[145,'rift',2],[161,'gap'],[180,'rift',0]];
 const breaks=list.filter(o=>o[1]==='gap').map(o=>o[0]);
 const runs=train?Array.from({length:16},(_,i)=>[-13+i*14,1+i*14]):[-13,...breaks.map(x=>x+1.6)].map((a,i)=>[a,breaks[i]?breaks[i]-1.6:210]);
 for(let [start,end] of runs){
  const span=end-start,count=Math.ceil(span/14.5),len=span/count;
  for(let i=0;i<count;i++){
   const z=-(start+len*(i+.5)),g=group(area,0,0,z);D.slices.push(g);
   box(g,train?0x444963:0x334553,0,-.35,0,8,.7,len-.085);
   box(g,ink,0,train?-2.32:-11,0,7.8,train?3.46:21,len-.19);
   for(let k of [-1,1]){
    box(g,train?cyan:iris,k*3.86,.022,0,.11,.067,len-.12,true);
    box(g,iron,k*3.52,.068,0,.46,.14,len-.12);
    if(train){
     box(g,amber,k*3.91,-1.72,0,.058,.61,len-1.1,true);
     box(g,edge,k*3.11,-4.12,0,.55,.52,len);
     box(g,white,k*3.17,.122,0,.08,.04,len-.32,true)
    }else for(let j=0;j<4;j++)box(g,cyan,k*2.41,-1.37-j*1.77,len*.5,1.76,.17,.07,true);
    for(let j=-2;j<=2;j++)box(g,train?iron:ink,k*1.93,.043,j*len/5,3.39,.065,len/5-.09);
   }
  }
 }
 if(train){
  D.localTrain=group(area,-7.4,-1.31,-39);
  for(let j=0;j<4;j++){
   const o=group(D.localTrain,0,0,-j*12.6);
   box(o,white,0,0,0,4.25,3.71,12.29);box(o,steel,0,.37,0,4.34,1.81,12.34);
   box(o,0x872d4b,0,-1.45,0,4.31,.45,12.36);
   for(let b=-2;b<=2;b++)box(o,amber,2.19,.36,b*2.29,.094,1.19,1.9,true);
   for(let k of [-1,1])box(o,cyan,k*1.44,-.69,6.26,.83,.15,.08,true)
  }
 }
 for(let i=0;i<26;i++){
  const k=i%2?1:-1,h=4+rng()*21,g=group(area,k*(9+rng()*15),h,8-i*5.1);
  box(g,0x13182e,0,-22,0,5.6,44,6.7);
  box(g,[rose,cyan,iris][i%3],-k*2.81,-16,0,.05,32,.29,true);
  for(let j=1;j<=6;j++)box(g,i%2?amber:iris,0,-j*3.2,3.42,4.5,.166,.058,true);
  D.buildings.push(g)
 }
 D.barriers=list.map(([s,kind,x=0])=>{
  let g;
  if(kind==='rift')g=portal(x,-s,1.84);
  else{
   g=group(area,x,0,-s);
   if(kind==='gap'){
    for(let j=-2;j<=2;j++)for(let k of [-1,1])box(g,gold,j+k*.215,.17,2.44,.536,.072,.113,true).rotation.y=-k*.59;
    for(let k of [-1,1])box(g,amber,0,.18,k*1.61,8.15,.083,.13,true)
   }else{
    const y=kind==='duck'?1.87:.54;
    box(g,steel,0,y,0,8,1.06,.74);
    for(let k of [-1,1]){
     box(g,kind==='duck'?cyan:gold,0,y+k*.45,.4,8,.106,.083,true);
     box(g,ink,k*3.77,1.13,0,.32,2.26,.55)
    }
    for(let j=-3;j<=3;j++)for(let k of [-1,1])box(g,kind==='duck'?cyan:gold,j+.184*k,y,.42,.46,.094,.071,true).rotation.z=k*(kind==='duck'?.61:-.61)
   }
  }
  return {s,kind,x,g,done:false}
 });
 D.exit=arch(0,2,-D.end-4,4,teal,iron);
 D.runner=suit(area,14);D.runner.scale.setScalar(1.13);
 line(train?'Zevran  /  Jump on the maglev. Leave the rest to me.':'Varkon  /  Every way out belongs to me.',5)
}
function chaseMove(dt){
 const D=sceneData;
 if(!D.go&&(keys.has('KeyW')||keys.has('ArrowUp')||stickZ<-.2))D.go=true;
 if(!D.go)return;
 D.stagger-=dt;D.duck-=dt;
 let side=clamp(+keys.has('KeyD')+ +keys.has('ArrowRight')-keys.has('KeyA')-keys.has('ArrowLeft')+stickX,-1,1);
 speed=D.speed*(D.stagger>0?.44:1);run+=dt*speed*1.42;pos.z-=dt*speed;
 pos.x=clamp(pos.x+side*dt*7.44,-3.43,3.43);
 hero.rotation.y=-side*.38;hero.rotation.z=-side*.11;
 D.slide=(keys.has('KeyZ')||D.duck>0)&&grounded;
 hero.scale.y=D.slide?.48:1;
 vy-=dt*19.2;pos.y+=dt*vy;
 if(pos.y<=0){pos.y=0;vy=0;grounded=true;air=0}else{air+=dt;grounded=false}
}
function chaseStep(dt){
 const D=sceneData,train=step===3;D.runner.position.set(.65+sin(time*2),0,pos.z+4.9);animateSuit(D.runner,run,1,false,false);
 if(!D.go){task=matchCoarse()?'Push the stick up to run':'W   ·   Start running';detail='A / D   Steer    ·    Space   Jump    ·    Z   Slide';return}
 for(let o of D.buildings){
  o.position.z+=dt*(train?22:0);if(o.position.z>pos.z+19)o.position.z-=132
 }
 if(train){
  D.localTrain.position.z+=dt*24.6;
  if(D.localTrain.position.z>pos.z+69){D.localTrain.position.z=pos.z-94;D.localTrain.position.x*=-1}
 }
 if(!train)for(const g of D.slices){
  const behind=g.position.z-pos.z;
  if(behind>7.6){g.rotation.x+=dt*.72;g.position.y-=dt*13}
 }
 const s=-pos.z;
 detail=(train?'Maglev':'Skyline')+'   ·   '+Math.max(0,Math.ceil(D.end-s))+' m to safety';
 for(const b of D.barriers){
  let away=b.s-s;
  if(b.kind==='rift'){
   b.g.visible=away<24&&away>-2;b.g.scale.setScalar(clamp((24-away)/5,.04,1));
   b.g.userData.rival.userData.arms[1].rotation.x=1.07+.62*sin(time*4)
  }else if(away<-2)b.g.visible=false;
  if(b.done)continue;
  if(away<15&&away>0){
   task=b.kind==='rift'?(Math.abs(pos.x-b.x)<1.82?'A / D   ·   Dodge Varkon':'Hold your lane'):b.kind==='duck'?'Z   ·   Slide':(away<5.85?'Space   ·   Jump now':'Prepare to jump');
   if(b.kind!=='rift')btn=''
  }
  if(away<=0){
   b.done=true;
   let safe=cloaked||(b.kind==='rift'?Math.abs(pos.x-b.x)>1.71:b.kind==='duck'?D.slide:pos.y>.52);
   if(!safe){
    if(b.kind==='gap'){
     laser(pos.clone().add(v(0,.95,0)),v(3.71,.16,pos.z-3.63),gold,.42,.045);
     vy=4.65;grounded=false
    }
    hurt(16);D.stagger=.55;sparks(pos.clone().add(v(0,1,0)),rose,9);
    line(b.kind==='gap'?'Grapple caught the ledge. Jump a little earlier.':'Q   ·   Shadow veil lets you slip through.',1.25)
   }else if(!cloaked){sparks(pos,teal,4);life=Math.min(100,life+4)}
   if(b.kind==='rift')laser(b.g.position.clone(),v(b.x,1.3,pos.z+4),rose,.29,.13)
  }
 }
 if(s>D.end&&!finish)cue(train?'Zevran  /  Get off the train! The towers are coming down.':'Riven  /  I’ve lost him. Give me a minute.',()=>briefing(train?4:5))
}
function rooftop(){
 zone=15;pos.set(0,0,2);city();ledge(0,-6,13,21,iris);terminal(0,-13,iris);
 for(let k of [-1,1])rail(k*6.2,-6,20,0,iris);
 R(0,.053,-13,1.64,iris);memory(4.6,-6);
 line('Zevran  /  Riven? We’re across the bridge. What’s keeping you?')
}
function thiefStep(dt){
 veilStep(dt);
 if(step<2)heistStep(dt);else if(step===2)treasureStep(dt);else if(step<5)chaseStep(dt);
 else{
  mark(0,-13,.57,'Private channel');
  if(close(pos,point(0,-13),2.6))prompt('E','Open the private channel',()=>cue('Riven  /  Go ahead. I’ll catch up.',finishChapter))
 }
}

// Earth Defence Network · Atlas-9
function linkBot(parent){
 const bot=group(parent);
 mesh(bot,'rock',0x274550,0,1.4,0,.77,.58,.71);
 mesh(bot,'sphere',ink,0,1.54,-.29,.68,.32,.56);
 box(bot,sea,0,1.56,-.84,.78,.111,.08,true);
 for(let s of [-1,1]){
  box(bot,iron,.84*s,1.34,0,.7,.39,1.3);
  mesh(bot,'tube',ink,.83*s,1.34,-.35,.224,1.74,.22).rotation.x=PI/2;
  halo(bot,.83*s,1.34,.55,.26,sea,false);
  glow(bot,.83*s,1.34,.56,sea,1.36);
  box(bot,edge,.98*s,1.92,.28,.19,.74,.4).rotation.z=-s*.34;
  box(bot,amber,.98*s,1.98,.5,.081,.39,.051,true)
 }
 halo(bot,0,1.02,0,.72,sea);return bot
}
function signalWorld(len){
 const D=sceneData;D.shards=[];
 for(let j=0;j<54;j++){
  let s=j%2?1:-1,z=7-rng()*(len+12),x=s*(13+rng()*19),y=rng()*26-13,r=.38+rng()*1.18;
  const p=group(area,x,y,z);
  box(p,0x102332,0,0,0,r,7+rng()*18,r);
  box(p,j%7===0?gold:sea,0,1,r*.52,r*.053,6,.055,true);
  if(j%3===0)box(p,sea,0,4,0,r+.08,.091,r+.08,true);
  D.shards.push(p)
 }
 for(let i=0;i<24;i++){
  const o=B('gem',i%3?teal:amber,rng()*22-11,rng()*22-6,-rng()*len,.05,.14,.055,true);
  fx.push({node:o,kind:'up'})
 }
}
function identity(){
 const {head,body}=hero.userData;
 for(let k of [-1,1]){
  box(body,0xc4d0c8,k*.237,.45,.246,.22,.44,.097).rotation.z=k*.38;
  box(head,edge,.226*k,.023,-.021,.038,.174,.15);
  box(body,teal,k*.16,.254,.303,.071,.387,.031,true).rotation.z=k*.41
 }
 halo(body,0,.36,.326,.194,sea,false);glow(body,0,.36,.33,teal,.66)
}
function defence(){
 const D=sceneData;zone=16;signalWorld(64);
 ledge(0,-6,15,23,sea);ledge(0,-37,17,30,sea);
 for(let i=0;i<2;i++)for(let k of [-1,1]){
  const z=i?-37:-6;
  for(let j=0;j<5;j++){
   const x=(i?8:7)*k,w=z+(j-2)*4.63;
   A(ink,x,2,w,.81,4.12,1.61);A(steel,x,2.77,w,1.15,2.04,1.84);
   for(let b=0;b<4;b++)A(j===2?amber:teal,x,2.15+b*.394,w+.931,.75,.063,.061,true)
  }
 }
 D.trace=terminal(0,-7,gold);R(0,.085,-7,1.62,amber);D.pad=R(0,.071,-15,1.78,teal);
 R(0,.07,-24.5,1.82,teal);terminal(0,-48,amber);R(0,.08,-48,1.71,gold);
 D.firewall=group(area,0,0,-43.4);
 for(let j=-7;j<=7;j++)box(D.firewall,red,j,2,0,.048,4,.048,true,.71);
 D.firewall.visible=step<3;D.board=[1,2,0,1,0,3,1,1,2,0,3,2];
 const landmark=arch(0,3.8,-50,5.32,sea,steel);
 if(step<=1){
  pos.set(0,0,step===0?3:-8);
  D.shell=linkBot(area);D.shell.position.set(0,0,-24.5);
  if(!step)line('Cassian  /  Follow the amber trail. That’s where the order came from.');
  else line('Atlas-9  /  That sentry is still connected. I can use its eyes.')
 }else{
  D.host=true;pos.set(0,0,step===2?-24.5:-46);
  const body=suit(area,9);body.position.set(0,0,-15);
  if(step===2){
   droneSquad([[-4,-37],[4,-39]]);
   foes.forEach(f=>{f.hp=f.max=129});
   line('Atlas-9  /  Link established. The sentry’s weapons are online. Hold J to fire.',5)
  }else line('Atlas-9  /  The signal is going somewhere inside me.')
 }
}
function takeSentry(){
 const D=sceneData;
 D.cinema=true;D.transit=0;stop();line('Atlas-9  /  Transferring consciousness.',2.1);wave(pos,sea);
 D.spark=mesh(area,'sphere',white,0,1,-15,.18,.18,.18,true);glow(D.spark,0,0,0,sea,2.6)
}
function defenceStep(dt){
 const D=sceneData;
 D.pad.rotation.z+=dt;
 if(D.shell)D.shell.position.y=.16*sin(time*2.4);
 if(D.cinema){
  D.transit+=dt;const t=clamp(D.transit/2,0,1);
  D.spark.position.lerpVectors(pos,D.shell.position,t);D.spark.position.y=1.14+3*sin(t*PI);
  if(rng()<.65)sparks(D.spark.position,teal,1);
  if(D.transit>2.2)briefing(2);
  return
 }
 if(!step){
  mark(0,-7,.58,'Earth   ·   Command recorder');
  if(close(pos,point(0,-7),2.65))prompt('Q','Scan the attack order',()=>{
   saveHere(1,'Atlas-9  /  This signature is older than Earth’s cities. And it’s in my own code.');wave(pos,teal);
   for(let j=0;j<6;j++)A(teal,0,.105,-8.7-j*1.12,.067,.084,.74,true)
  })
 }else if(step===1){
  mark(0,-15,.19,'Transfer pad');
  if(close(pos,point(0,-15),2.77))prompt('Q','Inhabit the security robot',takeSentry)
 }else{
  hero.rotation.z=-dx*speed*.021;
  if(step===2){
   detail='Defence units   ·   '+live().length+' remaining';
   if(!live().length){
    D.firewall.visible=false;wave(point(0,-43),sea);
    saveHere(3,'Cassian  /  The barrier is down. Where does that cable lead?')
   }
  }else{
   mark(0,-48,.56,'Signal relay');
   if(close(pos,point(0,-48),2.66))prompt('E','Restore the relay',()=>relayPanel(D.board))
  }
 }
}
const fragments=[
 ['Memory 01   /   The shelter','Cassian catches a falling girder. Atlas pushes him clear. Everything below Atlas’s shoulders goes dark.'],
 ['Memory 02   /   The hangar','Cassian offers his hand. This time Atlas raises a weapon. The order to fire comes in his own voice.'],
 ['Memory 03   /   The bridge','The girl in the yellow raincoat covers his hand with hers. “You can put it down now.” The weapon lowers.']
];
function memoryHall(){
 zone=17;const D=sceneData;pos.set(0,0,3);signalWorld(61);D.index=0;D.frames=[];D.stairs=[];
 for(let j=0;j<4;j++){
  const x=[0,-4,4,0][j],z=-j*14;
  ledge(x,z,10,10,sea);
  if(j<3){
   const c=j===1?rose:j===2?gold:teal;
   const pad=R(x,.06,z-1.8,1.61,c);const frame=group(area,x,0,z-2.46);
   const echo=suit(frame,9);echo.position.set(1.42,.04,0);echo.rotation.y=1.57;
   const friend=suit(frame,j===2?9:0);friend.position.set(-1.42,.04,0);friend.rotation.y=-1.57;
   let prop;
   if(j===0){
    prop=box(frame,steel,0,2.37,-.12,4.92,.31,.42);
    friend.userData.arms.forEach(a=>a.rotation.x=2.79);
    echo.userData.arms.forEach(a=>a.rotation.x=1.52)
   }
   if(j===1){
    friend.userData.arms[1].rotation.x=1.32;
    prop=box(frame,red,0,1.44,.41,1.94,.034,.034,true);prop.visible=false
   }
   if(j===2){
    friend.scale.setScalar(.65);
    const {head,body,arms}=friend.userData;
    head.clear();mesh(head,'sphere',gold,0,.039,0,.326,.372,.345);
    mesh(head,'sphere',0x482e27,0,.018,-.173,.242,.252,.229);
    mesh(body,'cone',gold,0,.08,.02,.493,1.14,.39);
    arms.forEach(arm=>arm.children.at(-1).children.slice(3).forEach(o=>o.visible=false));
    echo.userData.arms[0].rotation.x=1.17;
    arms[1].rotation.x=2.05
   }
   frame.traverse(o=>{if(o.isMesh){
    const base=o.material.isMeshBasicMaterial||o.material.color.getHex()===gold;
    o.material=base?material(c,true,.92):material(o.material.color.getHex(),false,.78)
   }});
   halo(frame,0,.05,0,2.05,c,true,true);
   D.frames.push({x,z:z-1.8,pad,frame,c,echo,friend,prop});
   const nx=[-4,4,0][j],g=group(area,(x+nx)*.5,0,z-7);
   const w=Math.abs(nx-x)+3.63;
   for(let b=0;b<5;b++){
    box(g,0x19445a,0,-.21,1.64-b*.82,w,.42,.781);
    box(g,sea,0,.02,1.64-b*.82,w,.03,.055,true)
   }
   g.visible=false;D.stairs.push({g,w,y:-3})
  }
 }
 memory(-7.61,-14);arch(0,3,-44,4.26,rose,iron);
 line('Atlas-9  /  Thousands of lives. I remember all of them. None have happened yet.',5)
}
function restoreMemory(){
 const D=sceneData,i=D.index,b=D.stairs[i],{x,z,c,frame,pad}=D.frames[i];
 wave(point(x,z),c);pad.visible=false;hero.visible=false;shadow.visible=false;
 frame.position.y=.015;b.g.visible=true;D.activeMemory=D.frames[i];
 floors.push({x:b.g.position.x,z:b.g.position.z,w:b.w,d:4.18,y:0});
 D.index++;D.caption=fragments[i];D.replay=0;D.cinema=true;stop();line(D.caption[1],5.05)
}
function memoryStep(dt){
 const D=sceneData;
 for(const b of D.stairs)if(b.g.visible){b.y=Math.min(0,b.y+dt*2.42);b.g.position.y=b.y}
 if(D.cinema){
  D.replay+=dt;detail=D.caption[0];
  const {frame,friend,echo,prop}=D.activeMemory,t=D.replay;
  const ease=x=>{const u=clamp(x,0,1);return u*u*(3-2*u)};
  if(D.index===1){
   const push=ease((t-.38)*1.23),fall=ease((t-1.34)*1.68);
   echo.position.x=1.42-1.67*push;friend.position.x=-1.42-1.28*push;
   friend.rotation.z=-.32*push;friend.userData.arms.forEach(a=>a.rotation.x=2.79-push*1.89);
   prop.position.y=2.37-1.09*fall;prop.rotation.z=-.23*fall;echo.scale.y=1-.48*fall;
   if(t>1.75&&t<2.18&&rng()<.52)sparks(frame.position.clone().add(v(0,1.2,0)),sea,2)
  }else if(D.index===2){
   echo.userData.arms[1].rotation.x=.32+1.24*ease((t-.36)*.83);
   prop.visible=t>1.67&&t<1.99;
   friend.rotation.z=-.42*ease((t-1.87)*2.75)
  }else{
   const walk=ease(t*.77),lower=ease(t-1.47);
   friend.position.x=-1.42+1.53*walk;
   friend.userData.arms[1].rotation.x=2.05-lower*1.16;
   echo.userData.arms[0].rotation.x=1.17-lower*1.09;
   echo.userData.head.rotation.x=-lower*.45
  }
  if(t>3.64){
   frame.visible=false;hero.visible=true;shadow.visible=true;D.cinema=false;D.replay=0
  }
  return
 }
 if(D.index<3){
  const f=D.frames[D.index];f.frame.position.y=.14+.1*sin(time*2);
  mark(f.x,f.z,.45,'Recovered memories   '+D.index+' / 3');
  if(close(pos,point(f.x,f.z),3.21))prompt('Q','Recover memory '+num(D.index+1),restoreMemory)
 }else{
  mark(0,-42,.8,'Restricted memory');
  if(close(pos,point(0,-42),3.34))prompt('E','Cross the threshold',()=>cue('Atlas-9  /  Something is trying to keep me out.',()=>briefing(5)))
 }
}
function copyOfAtlas(x,z,i,boss=false){
 const node=suit(area,9);node.position.set(x,0,z);node.rotation.y=PI;
 node.traverse(o=>{
  if(o.isMesh)o.material=o.material.isMeshBasicMaterial?material(rose,true):material(o.material.color.getHex()===armor[9]?0x854153:0x321c32)
 });
 const {body,head}=node.userData;
 box(head,red,0,0,-.246,.37,.091,.055,true);glow(head,0,0,-.3,red,.94);
 halo(body,0,.35,-.29,.21,red,false);
 const bar=group(node,0,2.54,0);box(bar,black,0,0,0,1.76,.15,.05,true);
 const hpbar=box(bar,rose,0,0,.04,1.64,.082,.04,true);bar.visible=!boss;
 const max=boss?560:i===0?152:126;
 const f={copy:true,node,bar,hpbar,hp:max,max,cool:1.8+i*.74,stun:0,i,dir:i%2?1:-1,boss,open:false};
 if(boss){
  const D=sceneData;node.scale.setScalar(1.72);D.boss=f;D.exposed=0;D.attackCount=0;
  f.fence=mesh(node,'sphere',rose,0,1.08,0,1.24,1.43,1.24,true,.139);
  halo(f.fence,0,0,0,1,rose,false,true);halo(f.fence,0,0,0,1,rose,true,true);
  for(let s of [-1,1])for(let j=0;j<4;j++)mesh(body,'gem',j===0?red:0x794868,s*(.62+.3*j),.74-j*.18,.28,.15,.88,.099,j===0).rotation.z=-s*(.62+j*.061)
 }
 foes.push(f)
}
function mindArena(){
 zone=18;const D=sceneData;signalWorld(42);
 pos.set(0,0,step===7?-13:3);ledge(0,-9,22,32,sea);
 for(let i=1;i<=3;i++)R(0,.076,-8,2.96*i,i===3?amber:sea,true,true);
 for(let s of [-1,1])for(let j=0;j<6;j++){
  const z=3-j*4.41,x=s*10.63;
  B('gem',steel,x,2,z,.68,5.73,.94);A(j%2?rose:teal,x-s*.29,2.28,z,.11,5.1,.089,true)
 }
 D.door=group(area,0,0,-23.37);
 for(let j of [-1,1])box(D.door,gold,2.22*j,4,0,.19,8,.21,true);
 box(D.door,amber,0,8,0,4.6,.22,.21,true);box(D.door,0x381222,0,4,0,4.25,8,.1,true);
 D.key=terminal(0,-21.62,gold);
 D.battery=[-1,1].map(s=>{
  const o=drone(area);o.position.set(7.73*s,3.24,-9);halo(o,0,0,0,1.02,teal,false,true);return o
 });
 if(step===5){
  copyOfAtlas(-5,-11,0);copyOfAtlas(5,-13,1);copyOfAtlas(0,-18,2);
  line('Copy   /   We have seen how this ends.     ·     Q controls the defence array.',5)
 }else if(step===6){
  copyOfAtlas(0,-13,0,true);line('Original copy   /   Every time you open that file, they die.',4.5)
 }else line('Atlas-9  /  The voice giving the orders. I know it.')
}
function mindPulse(){
 const D=sceneData;if(power>0)return;
 const alive=live();if(!alive.length)return;
 power=step===6?6.3:5;wave(pos,sea);
 if(D.boss){
  D.exposed=4.45;D.boss.open=true;D.boss.fence.visible=false;
  line('Atlas-9  /  Shield interrupted. The core is open.',2.52)
 }
 for(const f of alive){
  for(let t of D.battery)laser(t.position,f.node.position.clone().add(v(0,f.boss?2:1.34,0)),sea,.53,.074);
  f.stun=f.boss?.68:1.83;deal(f,f.boss?34:48)
 }
}
function copyStep(dt){
 const D=sceneData;
 D.battery.forEach((n,i)=>n.position.y=3.1+.48*sin(time*1.8+i));
 D.door.children[3].material=material(step===7?0x9b6c32:0x381222,true);
 if(step===7){
  D.door.children[3].visible=false;mark(0,-21.42,1,'Original command file');
  if(close(pos,point(0,-21.42),2.5))prompt('E','Read the directive',()=>cue('Atlas-9  /  Show me the first order.',finishChapter));
  return
 }
 const group=live();
 if(!group.length){
  if(step===5){
   saveHere(6,'Copy  /  You always come back here.');power=0;life=100;copyOfAtlas(0,-14,0,true);wave(point(0,-14),rose)
  }else{
   saveHere(7,'Atlas-9  /  I need to know what I was made to do.');fx.forEach(f=>f.hit=false);D.door.children[3].visible=false;
   for(const o of aoes)area.remove(o.node);aoes=[];
   for(const b of bolts)area.remove(b.node);bolts=[]
  }
  return
 }
 detail=step===5?'Corrupted copies   ·   '+group.length:D.exposed>0?'Core exposed   '+Math.ceil(D.exposed)+'s':power>0?'Shield restoring   ·   Evade':'Q   ·   Interrupt shield';
 for(const f of group){
  const p=f.node.position,d=dist(p,pos);
  f.bar.quaternion.copy(f.node.quaternion).invert().multiply(cam.quaternion);
  f.node.rotation.y=Math.atan2(p.x-pos.x,p.z-pos.z);
  if(f.boss){
   D.exposed-=dt;f.open=D.exposed>0;f.fence.visible=!f.open;
   f.fence.rotation.y+=dt*1.6;
  }
  if(f.stun>0){f.node.rotation.x=-.34;continue}
  f.node.rotation.x=0;f.cool-=dt;
  const lunge=!f.boss&&f.i===0;
  const destX=clamp(pos.x+(lunge?0:f.boss?4*sin(time*.75):f.dir*4.8),-8,8);
  const destZ=clamp(pos.z-(lunge?1.43:f.boss?9:5.66),-18,2);
  const stride=lunge?3.8:f.boss?2.48:2.93;
  p.x+=clamp(destX-p.x,-1,1)*dt*stride;p.z+=clamp(destZ-p.z,-1,1)*dt*stride;
  animateSuit(f.node,time*6,Math.min(.87,Math.abs(destZ-p.z)+Math.abs(destX-p.x)),f.cool<.42,false);
  if(f.cool<0){
   if(f.boss){
    if(D.attackCount++%2===0){
     const target=groupBlast(pos.x,pos.z);
     D.timerShots.push({target,t:1.81,x:pos.x,z:pos.z});
     line('Move out of the red circle. C to dodge.',1.45)
    }else{
     wave(p,rose,true);laser(p.clone().add(v(0,2,0)),pos.clone().add(v(0,1,0)),rose,.24,.1);hurt(10,f)
    }
    f.cool=2.66
   }else if(lunge&&d<2.8){wave(p,rose);hurt(12,f);f.cool=2.32}
   else{shoot(f);f.cool=2.84+f.i*.15}
  }
 }
}
function groupBlast(x,z){
 const o=group(area,x,.11,z);halo(o,0,0,0,2.75,red);
 mesh(o,'tube',red,0,0,0,2.75,.061,2.75,true,.28);
 halo(o,0,.04,0,2.65,amber);return o
}
function atlasStep(dt){
 const D=sceneData;D.shards.forEach((o,i)=>o.position.y+=dt*.6*sin(i+.48*time));
 if(step<=3)defenceStep(dt);else if(step===4)memoryStep(dt);else copyStep(dt);
 for(const b of D.timerShots){
  b.t-=dt;b.target.children[2].scale.setScalar(Math.max(.04,b.t*1.45));
  if(b.t<=0||step===7){
   area.remove(b.target);if(step===7)continue;
   const p=point(b.x,b.z);sparks(p,red,19);wave(p,red);shake=.25;
   if(dist(pos,p)<2.74)hurt(21)
  }
 }
 D.timerShots=D.timerShots.filter(b=>b.t>0&&step!==7)
}
function unlock(){
 const D=sceneData;
 if(level===5&&step===1&&D.lock.pins===3)cue('Riven  /  And there’s the click.',()=>briefing(2));
 else if(level===6&&step===3&&relayTrace(D.board).solved)cue('Atlas-9  /  The origin is inside my memory.',()=>briefing(4))
}
function nextAct(){
 const D=sceneData;D.phys='walk';D.assist=0;D.timerShots=[];
 if(level===5){
  shimmer();
  if(step<2)heist();else if(step===2)treasure();else if(step<5)chase();else rooftop()
 }else{
  if(step!==2&&step!==3)identity();
  if(step<=3)defence();else if(step===4)memoryHall();else mindArena()
 }
}
function nextKey(code){
 const D=sceneData;
 if(interact&&code==='Key'+btn){
  const action=interact;interact=null;action();return
 }
 if(code==='KeyQ'&&power<=0){
  if(level===5){
   power=D.rail?5.45:9;D.veil=D.rail?2.68:6.5;wave(pos,iris);
   if(!D.rail)line('Shadow veil   /   Stay out of sight. Firing breaks the veil.',2.6)
  }else if(step===5||step===6)mindPulse();
  else{wave(pos,teal);if(marker)wave(marker,amber);line(D.host?'Sentry linked. Hold J to fire. R shields the chassis.':'Approach the amber marker and use the indicated control.',2.74)}
 }
 if(code==='Space'&&(!D.rail||D.go))leap();
 if(D.rail){
  if(code==='KeyZ')D.duck=.71;
  if(code==='KeyW'||code==='ArrowUp')D.go=true;
  return
 }
 if(code==='KeyR')useShield();
 if(code==='KeyC'&&roll<=-.41){roll=.35;inv=.72;if(!speed){dx=pos.x>1?-1:1;dz=0}}
 if(code==='KeyX'&&live().length)special();
 if(code==='KeyF'||code==='KeyJ'||code==='Mouse')attack(code==='KeyF')
}
function nextHUD(){
 const D=sceneData;
 let tip='WASD   Move   ·   E   Use   ·   Q   Power   ·   H   Hint';
 if(D.rail){
  tip='A / D   Steer    ·    Space   Jump    ·    Z   Slide    ·    H   '+(D.focus?'Full speed':'Slow time');
  txt('power',cloaked?'Veil active   '+Math.ceil(D.veil)+'s':'Q   Shadow veil   '+(power>0?Math.ceil(power)+'s':'Ready'))
 }else if(live().length&&!(level===5&&!D.alert)){
  tip='J   Fire    ·    C   Dodge    ·    R   Guard    ·    X   '+Math.floor(ultimate)+'%';
  if(D.host)txt('player','Atlas-9   /   Security robot');
  if(D.boss&&D.boss.hp>0)txt('foeName','Original copy   ·   '+(D.boss.open?'Exposed':'Shielded'))
 }else if(!step&&level===5){
  tip='Q   Veil    ·    Z   Crouch    ·    J   Fire    ·    H   Routes';
  $('aim').hidden=true
 }
 if(D.cinema){tip='';$('waypoint').hidden=true}
 txt('tip',tip);
}
function actCamera(dt,snap=false){
 const D=sceneData;
 let eye,look;
 if(D.rail){
  eye=v(pos.x*.72,3.73+pos.y*.47,pos.z+6.7);
  look=v(pos.x*.43,1.16,pos.z-6.5);
  if(D.stagger>0)eye.z+=D.stagger*2
 }else if(zone===13){
  eye=v(3.18,2.34,-5.11-D.intro*.67);look=v(0,2.33,-13)
 }else if(zone===16){
  eye=D.spark.position.clone().add(v(3.6,1.72,4.42));look=D.spark.position.clone()
 }else{
  const f=D.activeMemory.frame.position,t=D.replay;
  eye=v(f.x-1.82+t*.84,1.79+.38*sin(t),f.z+(innerWidth<innerHeight?8:5.4));look=f.clone().add(v(D.index===1?-.82:0,1.1,0));
  const pan=clamp((t-2.77)*1.18,0,1);
  eye.lerp(v(f.x+3,5.75,f.z+4),pan);look.lerp(D.stairs[D.index-1].g.position,pan)
 }
 cam.position.lerp(eye,snap?1:1-Math.exp(-dt*(D.rail?11:4)));
 if(shake>0)cam.position.y+=sin(time*65)*.19;
 cam.lookAt(look);cam.updateMatrixWorld()
}

// Release 4. Both chapters use the existing walk controller and save format.
const ice=0x9ddfff,deepIce=0x244664,fire=0xf46a24,asphalt=0x35313a;
function startFourth(){
 const D=sceneData;
 Object.assign(D,{phys:'walk',assist:0,cinema:false,clock:0,slow:0,panel:{hours:[8,6,9],trace:[0,7]},dials:[],flames:[],tanks:[],warnings:[],fly:[],ram:2.3});
 pos.set(0,0,1);
 if(level===7)kryos();else solkar()
}
function fourthMovie(name,words){
 const D=sceneData;D.cinema=name;D.elapsed=0;speed=0;stop();
 $('hud').classList.toggle('cinematic',true);
 if(name==='father'){pos.set(-.88,0,-7.26);hero.rotation.y=-.45}
 if(name==='design'){pos.set(-1.2,0,-28.9);hero.rotation.y=-.51}
 if(name==='lift'){D.people.forEach(o=>o.visible=false)}
 line(words,4)
}
function touchPoint(x,z,r,c,label,fn,desc='',height=0){
 mark(x,z,height,desc);
 if(close(pos,point(x,z),r))prompt(c,label,fn)
}
function spectral(o,shade,alpha){
 o.traverse(a=>{if(a.isMesh)a.material=material(shade,true,alpha)});
 return o
}
function lyraModel(o,older=false){
 const {head,body}=o.userData, hair=older?0xc6ced3:0x532517;
 head.clear();
 mesh(head,'sphere',0xc98d74,0,0,-.024,.192,.24,.202);
 mesh(head,'rock',hair,0,.126,.031,.218,.189,.231);
 mesh(head,'sphere',hair,0,.039,.139,.209,.2,.139);
 for(let k of [-1,1]){
  mesh(head,'rock',hair,k*.176,.042,.042,.066,.171,.19).rotation.x=-.36;
  box(head,ink,k*.083,.017,-.213,.057,.017,.01);
  mesh(body,'cone',white,k*.228,.35,-.067,.148,.393,.2).rotation.z=-k*.23;
  box(body,white,k*.2,.313,.179,.118,.502,.139).rotation.z=k*-.23
 }
 const braid=group(head,.04,.019,.282);
 for(let i=0;i<7;i++){
  const s=.099-i*.007;
  mesh(braid,'rock',i===5?brass:hair,sin(i*2.7)*.034,-i*.119,.078+i*.012,s,s*1.42,s).rotation.z=sin(i*3.57)*.48
 }
 halo(body,0,.343,.304,.175,ice,false);
 box(body,white,0,-.08,.21,.47,.084,.091);
 return braid
}
function regulator(x,y,z,r,c=gold){
 const D=sceneData,axle=group(area,x,y,z);
 halo(axle,0,0,0,r,c,false,true);
 halo(axle,0,0,.01,r*.79,ice,false,true);
 mesh(axle,'hoop',brass,0,0,0,r*.94,r*.94,r*.94);
 for(let j=0;j<12;j++){
  const a=PI*j/6;
  box(axle,sunMark(j),sin(a)*r*.9,cos(a)*r*.9,.055,r*.048,r*(j%3?.1:.2),.125,true).rotation.z=-a
 }
 function sunMark(j){return j%3?c:white}
 const hands=group(axle);
 box(hands,c,0,r*.34,.13,.075,r*.83,.112,true);
 mesh(axle,'gem',c,0,0,.17,.144,.144,.155,true);
 D.dials.push(hands);return hands
}
function pressure(x,z,c){
 const base=group(area,x,.04,z);
 mesh(base,'tube',deepIce,0,0,0,1.81,.126,1.81);
 halo(base,0,.069,0,1.72,c);
 halo(base,0,.069,0,1.47,c,true,true);
 for(let k=0;k<8;k++)box(base,c,1.22*sin(k*PI/4),.082,1.22*cos(k*PI/4),.099,.04,.386,true).rotation.y=k*PI/4;
 const light=group(base);
 halo(light,0,.17,0,1.36,teal);
 mesh(light,'tube',teal,0,.18,0,1.32,.064,1.32,true,.4);
 light.visible=false;glow(base,0,.2,0,c,2);return light
}
function kryos(){
 const D=sceneData;
 D.braid=lyraModel(hero);
 zone=step===0?20:step<4?21:22;
 const end=[-14,-47,-47,-47,-35,-35,-35][step];
 for(const k of [-1,1]){
  for(let z=1;z>end-8;z-=6.8){
   const x=(zone===20?10.8:zone===21?11.9:7.1)*k;
   const h=6+rng()*10;
   B('cone',deepIce,x,-1,z,1.24,h*2,1.24);
   A(ice,x-k*1.19,2,z,.066,10,.17,true);A(brass,x,5.33,z,2.63,.27,2.43);
   for(let i=0;i<3;i++){
    B('gem',i===1?0x4985af:deepIce,x+k*(1+rng()*6),-6+rng()*5,z+rng()*3,1.1,6+rng()*11,1.44).rotation.z=k*(rng()-.5)*.9
   }
   if(zone===22){
    A(ice,x-k*1.45,2,z-3.42,.1,4,4.6,true,.19);
    A(brass,x-k*1.45,4,z-3.42,.29,.23,4.9);
    A(cyan,x-k*1.45,.38,z-3.42,.18,.035,4.85,true);
    B('gem',ice,x,1.65,z-3.3,.31,1.44,.38,true,.4)
   }
  }
 }
 if(zone===20){
  floor(0,-5,20,18,0,deepIce);for(let k of [-1,1])rail(k*9.8,-5,18);
  D.route=[];D.echo=null;D.loop=0;D.nextSample=0;
  D.left=pressure(-5,-7,gold);D.right=pressure(5,-7,cyan);
  for(let j=0;j<12;j++){
   let a=j*PI/6;
   A(brass,sin(a)*2.06,3.14+cos(a)*2.06,-14.01,.031,1.14,.047).rotation.z=-a
  }
  R(0,3.14,-13.99,1.37,brass,false,true);
  R(0,3.14,-13.97,.72,gold,false,true);
  glow(area,0,3.14,-13.49,gold,1.27);
  arch(0,2.88,-13.7,4.02,ice);regulator(0,3.14,-13.82,3.38);
  for(let k of [-1,1]){
   A(deepIce,k*1.98,3.24,-14.65,3.92,6.9,.48);
   A(k===1?cyan:gold,k*.055,2.9,-14.34,.05,5.8,.086,true);
   const path=A(k===1?cyan:gold,k*2.52,.03,-3,.055,.046,9.47,true);path.rotation.y=-k*.559;
   for(let i=0;i<7;i++)A(ice,k*(4.85+i*.65),1.3,-13.46,.11,6.28,.11,true,.38)
  }
  line('Lyra  /  First the gold plate. I’ll leave an echo of myself there.',4.4)
 }else if(zone===21){
  D.tiles=[];D.pends=[];D.span=0;D.spanTime=step===2?8:0;
  floor(0,0,12,10,0,deepIce);floor(0,-20,9,6,0,deepIce);floor(0,-41,16,12,0,deepIce);
  pressure(0,-3.5,gold);pressure(0,-20,gold);
  for(const k of [-1,1]){rail(7.8*k,-41,12);rail(4.31*k,-20,6)}
  for(let j=0;j<2;j++){
   const z=-11-18*j;
   floors.push({x:0,z,w:4.8,d:12,y:0});
   for(let i=0;i<8;i++){
    const tile=group(area,0,0,z+5.25-1.5*i);
    box(tile,iron,0,-.285,0,4.8,.57,1.47);
    for(const k of [-1,1]){
     box(tile,brass,2.271*k,.038,0,.25,.12,1.5);
     box(tile,cyan,2.057*k,.039,0,.065,.046,1.44,true);
     box(tile,edge,.845*k,.012,0,1.6,.031,1.28)
    }
    D.tiles.push({tile,j,i,drop:step===1?0:step===2&&j===1?1:0,sign:i%2?1:-1})
   }
   for(let n=0;n<2;n++){
    const pz=z+2.75-5.5*n;
    const bar=group(area,0,6,pz);
    A(brass,0,6.3,pz,10,.27,.32);
    for(const k of [-1,1])A(deepIce,k*4.8,2.5,pz,.29,9,.38);
    box(bar,brass,0,-2.52,0,.148,5,.142);
    mesh(bar,'gem',brass,0,-5,0,.89,1.14,.32);
    halo(bar,0,-5,.17,1.01,red,false);
    mesh(bar,'gem',red,0,-5,.346,.18,.81,.16,true);
    D.pends.push({bar,pz})
   }
  }
  arch(0,5,-47,7.2,ice);
  for(let i=-1;i<=1;i++)regulator(i*4,3.2+1.7*(1-Math.abs(i)),-45,1.75);
  terminal(0,-42);memory(-5,-40);
  if(step===3)pos.z=-37;
  if(step===1)line('Zevran  /  That steel was new a second ago.',3.4);
  if(step===2){pos.z=-3.5;line('Lyra  /  R slows the blades. Run straight to the next ring.')}
 }else{
  floor(0,-15.5,11,39,0,deepIce);
  for(const k of [-1,1]){
   rail(k*5.35,-15.5,39);
   A(ice,2.46*k,.02,-15,.076,.045,38,true)
  }
  D.father=spectral(suit(area,11),cyan,.55);D.father.rotation.y=PI;
  D.father.position.set(0,.37,-9);R(0,.1,-9,1.38,cyan);glow(area,0,1,-9,cyan,2.8);
  D.father.visible=step===4;
  D.axiom=relic(0,1.7,-20,gold);D.axiom.visible=step!==6;
  D.cage=group(area,0,1.66,-20);
  for(let j=0;j<3;j++)halo(D.cage,0,0,0,1.52+j*.18,ice,false,true).rotation.y=j*PI/3;
  D.cage.visible=step!==6;R(0,.045,-20,2.14,gold);
  D.older=suit(area,5);lyraModel(D.older,true);D.older.position.set(0,0,-32.65);D.older.rotation.y=PI;
  arch(0,2.05,-31.3,3.6,cyan);A(ice,0,2.5,-31,6,5,.078,true,.27);
  for(const k of [-1,1])A(brass,k*2.75,2.45,-31.02,.174,5.34,.30);
  pos.z=step===4?1:step===5?-10:-21;memory(-3.8,-14)
 }
}
function rewindEcho(){
 const D=sceneData;
 if(!D.echo){D.echo=suit(area,5);lyraModel(D.echo);spectral(D.echo,gold,.52)}
 if(D.route.length&&D.route[D.route.length-1][0]===D.loop)D.route.pop();
 D.route.push([D.loop,pos.clone(),hero.rotation.y,run]);D.echo.visible=true;
 // Trim initial idle time while preserving the actual route and stride.
 const first=D.route.findIndex(row=>dist(row[1],point(0,1))>.035);
 D.playback=D.route[Math.max(0,first-1)][0];D.loop=0;D.idx=0;D.replaying=true;
 pos.set(0,0,1);vy=0;hero.rotation.y=camYaw=camPitch=0;stop();
 wave(pos,cyan);line('Lyra  /  There I go. Now for the blue plate.',2.8)
}
function loopCell(dt){
 const D=sceneData;
 // Freeze the loop when both plates are occupied so the action prompt can be read.
 if(!(D.replaying&&D.left.visible&&D.right.visible))D.loop+=dt;
 const left=point(-5,-7),right=point(5,-7);
 if(D.loop>=30){
  D.loop=0;D.replaying=false;D.nextSample=0;D.route=[];pos.set(0,0,1);vy=0;
  if(D.echo)D.echo.visible=false;
  wave(pos,ice);line('The loop reset. Walk to the gold plate and use Q to leave an echo.',3.6)
 }
 D.dials[0].rotation.z=-D.loop*PI/15;
 const info='Loop   ·   '+Math.ceil(30-D.loop)+' s';
 D.right.visible=close(pos,right,1.86);
 if(!D.replaying){
  if(D.loop>=D.nextSample){D.nextSample=D.loop+.05;D.route.push([D.loop,pos.clone(),hero.rotation.y,run])}
  D.left.visible=close(pos,left,1.86);
  touchPoint(-5,-7,1.86,'Q','Leave a time echo',rewindEcho,info+'   ·   Gold plate')
 }else{
  D.playback+=dt*(D.right.visible?2:1);
  const a=D.route,i=D.idx;
  while(D.idx+1<a.length&&a[D.idx+1][0]<=D.playback)D.idx++;
  const [t,p,y,r]=a[D.idx],next=a[D.idx+1],ghost=D.echo;
  ghost.position.copy(p);ghost.rotation.y=y;
  if(next)ghost.position.lerp(next[1],clamp((D.playback-t)/(next[0]-t),0,1));
  animateSuit(ghost,r,i!==D.idx||next&&dist(p,next[1])>.01?1:0,false,false);
  D.left.visible=!next&&close(ghost.position,left,1.86);
  if(!D.right.visible)mark(5,-7,0,info+'   ·   Blue plate');
  else if(!D.left.visible){
   const delay=Math.max(1,Math.ceil((D.route[D.route.length-1][0]-D.playback)/2));
   detail='Stay on blue   ·   Echo arriving in '+delay+' s'
  }
  else{detail='Both plates active';prompt('E','Break the loop',()=>{wave(pos,teal);cue('Zevran  /  There you are.',()=>briefing(1))})}
 }
}
function restoreSpan(){
 const D=sceneData;
 D.spanTime=8;wave(pos,cyan);
 D.restoring=pos.z<(D.span?-22.8:-4.81)?0:.8;
 if(step===1)saveHere(2,'Lyra  /  R slows the blades. Run straight to the next ring.');
 else line('Span rebuilt. Cross while it holds.',2)
}
function spanStep(dt){
 const D=sceneData;
 const beat=dt*(D.slow>0?.13:1);
 D.clock+=beat;D.spanTime=Math.max(0,D.spanTime-beat);D.restoring=Math.max(0,(D.restoring||0)-dt);
 if(step===1)touchPoint(0,-3.5,2.1,'Q','Reverse the bridge',restoreSpan,'Approach the amber ring');
 if(step===2){
  if(D.span===0&&pos.z<=-17.45){
   D.span=1;D.spanTime=0;line('Lyra  /  One more span. Q rewinds it.',3)
  }
  if(D.span===1&&pos.z<=-35.4){saveHere(3);D.spanTime=0}
  else{
   const z=D.span?-20:-3.5;
   if(!D.spanTime&&pos.z<(D.span?-22.8:-4.81)){pos.set(0,0,z);vy=0;wave(pos,cyan);line('You slipped back in time. Use Q to rebuild this span.',3.1)}
   if(!D.spanTime||close(pos,point(0,z),2.2)&&D.spanTime<4){
    touchPoint(0,z,2.6,'Q','Restore span',restoreSpan,'Span '+(D.span+1)+' / 2')
   }else mark(0,D.span?-37:-20,0,'Span '+(D.span+1)+' / 2   ·   '+Math.ceil(D.spanTime)+' s')
  }
 }
 D.tiles.forEach(({tile,j,i,sign},idx)=>{
  const a=D.tiles[idx],gone=step===1?clamp((local-.48-.065*i)*1.75,0,1):step===2&&(j>D.span||j===D.span&&!D.spanTime)?1:0;
  a.drop+=clamp(gone-a.drop,-dt*1.95,dt*2.1);
  const drop=a.drop;
  tile.position.y=-drop*drop*(7+i*.61);tile.rotation.x=drop*1.67*sign;tile.rotation.z=sign*drop*.81;
  tile.position.x=drop*sign*(i+1)*.47;tile.visible=drop<.98
 });
 D.pends.forEach(({bar,pz},i)=>{
  const angle=.94*sin(D.clock*2.5+i*1.84);
  bar.rotation.z=angle;
  if(step===2&&Math.abs(pos.z-pz)<.69&&Math.abs(pos.x-5*sin(angle))<1.04&&pos.y<1.5&&inv<=0){
   hurt(14);wave(pos,red);line('R slows time. Pass when the blade swings clear.',1.8)
  }
 });
 D.dials.forEach((h,i)=>h.rotation.z=-D.panel.hours[i]*PI/6);
 if(step===3)touchPoint(0,-42,2.52,'E','Open the regulator',()=>openFourth(D.panel),'Master regulator')
}
function cellBlock(dt){
 const D=sceneData;
 D.father.position.y=.36+.069*sin(time*3);D.axiom.rotation.y=time*1.14;
 D.cage.rotation.z=time*.7;D.cage.rotation.y=-time*.59;D.older.rotation.y=PI+.19*sin(time);
 if(step===4)touchPoint(0,-9,2.73,'E','Play recording',()=>fourthMovie('father','Dr Thorne  /  Lyra. That clock you fixed still runs a minute fast.'),'A familiar voice');
 if(step===5)touchPoint(0,-20,2.84,'Q','Reverse containment',()=>{
  D.cage.visible=D.axiom.visible=false;wave(point(0,-20),gold);sparks(point(0,-20,1.57),gold,27);
  saveHere(6,'Zevran  /  We have Time. Lyra? Who’s in that cell?')
 },'Axiom of Time');
 if(step===6)touchPoint(0,-30.5,2.85,'E','Look through the glass',()=>cue('Lyra  /  I know that scar.',finishChapter),'Movement in the last cell')
}
function foundryGun(parent,x,y,z,scale,hostile=false){
 const o=group(parent,x,y,z);o.scale.setScalar(scale);
 const c=hostile?red:cyan;
 box(o,ink,0,0,.25,.7,.73,1.33);
 for(const s of [-1,1]){
  box(o,hostile?0x81292b:fire,s*.36,.02,.02,.12,.54,1.44);
  for(let j=0;j<3;j++)box(o,c,s*.43,.025,j*.28-.21,.03,.3,.092,true);
 }
 for(let i=0;i<6;i++)mesh(o,'tube',[edge,ink,iron,ink,edge,ink][i],0,0,-.56-.36*i,i%2?.305:.37,.37,i%2?.305:.37).rotation.x=PI/2;
 for(const p of [-.8,-1.18,-1.56,-2.47])halo(o,0,0,p,.354,c,false);
 mesh(o,'tube',c,0,0,-2.56,.238,.08,.238,true).rotation.x=PI/2;
 glow(o,0,0,-2.65,c,1.1);return o
}
function dariusModel(){
 const D=sceneData,{head,body,arms}=hero.userData;
 head.clear();
 mesh(head,'sphere',0x874c36,0,.035,-.029,.206,.253,.215);
 mesh(head,'rock',0x2c2023,0,-.077,-.107,.21,.16,.179);
 for(let s of [-1,1]){
  mesh(head,'sphere',0x874c36,s*.196,.001,-.005,.046,.068,.06);
  box(head,ink,s*.091,.038,-.217,.057,.018,.02);
  const pack=group(body,s*.26,.33,.26);
  box(pack,ink,0,0,0,.29,.72,.35);
  box(pack,fire,0,.33,0,.32,.18,.4);
  for(let i=0;i<4;i++)box(pack,amber,0,.11-i*.11,.186,.193,.052,.027,true);
  box(arms[s===1?1:0],fire,0,.084,0,.375,.211,.417).rotation.z=-s*.18;
 }
 D.gun=foundryGun(body,.44,.28,-.56,.55);D.gun.visible=step>0&&step<5;
}
function blaze(x,y,z,s=1){
 const D=sceneData,o=group(area,x,y,z);
 mesh(o,'gem',red,0,.93,0,.7,1.65,.64,true,.73);
 mesh(o,'gem',gold,.19,.64,.35,.4,1.26,.41,true);
 glow(o,0,1,0,fire,4.6);
 for(let j=0;j<3;j++)mesh(o,'rock',0x423441,.37*j,2.6+1.31*j,0,.85+j*.32,1.31,.95+j*.21,false,.74);
 D.flames.push({o,s});return o
}
function scrapHeap(x,z){
 const p=group(area,x,0,z);
 for(let i=0;i<15;i++){
  const o=box(p,[iron,edge,fire,ink,brass][i%5],2.31*(rng()-.5),.19+rng()*.44,(rng()-.5)*1.78,.35+rng()*.86,.31,.5);
  o.rotation.set(rng(),rng()*3,rng()-.5)
 }
 halo(p,0,.106,0,1.73,gold);glow(p,0,.91,0,gold,2.4);return p
}
function wreckTank(x,z,lane,hp,velocity=0){
 const o=group(area,x,0,z);
 for(const k of [-1,1]){
  box(o,ink,1.18*k,.49,0,.84,.94,3.97);
  box(o,0x893d34,k*1.17,.95,0,.92,.23,3.86);
  for(let j=0;j<5;j++)mesh(o,'tube',iron,1.6*k,.47,j*.72-1.44,.32,.13,.32).rotation.z=PI/2;
  box(o,red,1.18*k,.56,2,.45,.116,.048,true)
 }
 box(o,iron,0,.92,0,2.28,.83,3.26);box(o,0x693331,0,1.54,-.17,2.16,.56,1.73);
 const turret=foundryGun(o,0,1.59,.51,.82,true);turret.rotation.y=PI;
 box(o,black,0,2.53,0,2.66,.23,.095,true);
 const hpbar=box(o,red,0,2.54,.063,2.57,.117,.09,true);
 const t={o,lane,hp,max:hp,hpbar,velocity,turret};
 sceneData.tanks.push(t);return t
}
function solkar(){
 const D=sceneData;
 zone=step<4?23:step<6?24:25;
 dariusModel();const width=zone===24?24:20,end=zone===23?-42:zone===24?-60:-32;
 floor(0,end/2+3,width,6-end,0,asphalt,false);
 for(let s of [-1,1]){
  const x=s*(width/2-.16);
  rail(x,end/2,-end,0,amber);
  A(fire,s*(width/2-1),.012,end/2,.16,.025,-end+4,true);
  for(let i=0;i<8;i++){
   const z=-8*i+1,h=5+15*rng(),xx=x+s*(5+6*rng());
   A(0x2e2a39,xx,h/2-4,z,5.3,h+6,5.51);
   for(let j=0;j<4;j++)A(j===3?red:amber,xx-2.69*s,h-2*j-2,z,.065,.102,4.52,true);
   A(iron,xx,h-1,z,5.7,.51,6.05);
   if(i%2===1)blaze(xx,h,z,1.6);
   if(i%2===0)blaze(x+s*1.4,-1,z-4,1.32);
   for(let j=0;j<3;j++)A(white,x*.38,.015,z-j*2.63,.103,.03,1.39)
  }
  const skiff=shipModel(area);D.fly.push(skiff);
 }
 if(zone===23){
  for(let s of [-1,1]){
   crate(s*7.9,-6,2);crate(s*7.4,-21,2.7);
   A(iron,8.91*s,3.92,-17,1.36,8.76,2);A(amber,8.91*s,4.28,-15.935,.148,6.48,.08,true)
  }
  A(iron,0,7.94,-17,18.14,.85,1.69);A(fire,0,7.85,-16.12,16,.18,.08,true);
  D.heap=scrapHeap(0,-7);D.heap.visible=step===0;
  D.wall=[];
  if(step<2)for(let i=-2;i<=2;i++){
   const wall=group(area,3.21*i,0,-16.88);
   box(wall,ink,0,2.19,0,3.17,4.4,1.2);
   box(wall,iron,0,2.23,.63,2.96,3.88,.32);
   for(let k of [-1,1]){
    box(wall,fire,k*1.18,2.2,.82,.14,4.23,.118,true);
    box(wall,gold,k*.44,2.21,.9,.23,1.43,.13,true).rotation.z=k*.69
   }
   for(let j=-1;j<=1;j+=2){
    box(wall,ink,0,2.22+j*1.69,.85,2.33,.278,.082);
    for(let k=0;k<6;k++)box(wall,edge,-.96+k*.39,2.22+j*1.69,.91,.13,.26,.07).rotation.z=-.36
   }
   D.wall.push(wall)
  }
  D.wallHP=12;
  if(step===2){
   wreckTank(0,-32,0,7);wreckTank(-5.4,-24,-1,6);wreckTank(5.4,-26,1,6);
   line('Launch control  /  Three crawlers. Watch the ground for incoming shells.',3.4)
  }
  D.ruin=foundryGun(area,0,.8,-31,1.4,true);D.ruin.rotation.set(.12,2.3,.23);
  D.ruin.visible=step===3;D.burnt=blaze(-1.98,0,-31,.7);D.burnt.visible=step===3;
  pos.z=[1,-7,-11,-16][step];
  if(step<=1)line(step?'Darius  /  Aim for the seams. Hold J to fire.':'Launch control  /  There’s an old drill in the wreckage ahead.');
  memory(-5.8,-26)
 }else if(zone===24){
  D.battery=group(area,0,0,-9);
  mesh(D.battery,'cone',iron,0,.75,0,2.17,1.55,2.17);
  halo(D.battery,0,1.53,0,1.81,gold);
  D.pivot=group(D.battery,0,2.01,0);
  for(let s of [-1,1])foundryGun(D.pivot,.68*s,0,0,1.28);
  D.bands=[];
  for(let i=-1;i<=1;i++){
   const x=i*7;
   A(iron,x,.015,-34,6.85,.03,48);
   for(let s of [-1,1])A(amber,x+3.36*s,.049,-34,.067,.05,48,true);
   for(let j=0;j<7;j++)for(let s of [-1,1])A(edge,x+s*.78,.065,-17-j*6,.25,.044,2.08).rotation.y=-s*1.05;
   const lane=group(area,x,.086,-34);D.bands.push(lane);
   box(lane,cyan,0,0,0,6.44,.021,48,true,.17);
   for(let s of [-1,1])box(lane,cyan,s*3.17,.051,0,.111,.067,48,true);
   lane.visible=i===0
  }
  A(red,0,.123,-13.75,22,.1,.17,true);
  D.tower=group(area,13.4,0,-29);
  for(let j=0;j<5;j++){
   box(D.tower,iron,0,1.64+j*3,0,4-j*.39,3,4-j*.39);
   box(D.tower,cyan,0,2.56+j*3,0,4.09-j*.39,.145,4.09-j*.39,true)
  }
  mesh(D.tower,'tube',edge,0,16,0,3,2,3);
  halo(D.tower,0,17.15,0,2.8,cyan);box(D.tower,edge,0,19,0,.35,5,.35);
  D.mal=suit(area,12);D.mal.position.set(9.55,0,-28);D.mal.scale.setScalar(1.96);D.mal.rotation.y=-1.24;D.mal.visible=false;
  D.fleet=[-1,1].map(s=>{const o=freighter(s*16,2.3,-18);o.scale.setScalar(.75);o.rotation.y=0;return o});
  if(step===5){
   D.lane=0;D.round=0;D.waveAt=.61;D.stick=0;D.hull=100;D.score=0;
   hero.visible=shadow.visible=false;pos.z=-8;
   line('Launch control  /  A and D change lanes. Hold J to fire. Q hits all three.',4.7)
  }
 }else{
  D.scrap=[scrapHeap(-6,-9),scrapHeap(6,-15)];
  D.scrap.forEach((o,i)=>{o.visible=step===6;if(step===7)forgeRail(i)});
  D.shuttle=freighter(0,2.76,-26);D.shuttle.rotation.y=0;
  D.ramp=A(edge,0,.86,-17.45,2.82,.18,5.53);D.ramp.rotation.x=.37;
  for(const k of [-1,1])box(D.ramp,cyan,k*1.35,.11,0,.07,.03,5.37,true);
  D.ramp.visible=step===6;
  D.people=[];
  for(let i=0;i<6;i++){
   const o=civilian(i);o.position.set(i%2?2:-2,0,1-i*2);D.people.push(o);o.visible=step===6
  }
  terminal(0,-17.8,gold);R(0,.08,-17.8,1.42,amber);
  pos.z=step===6?1:-12;
  if(step===6)line('Darius  /  We still have a ship. I need steel on both sides of her.',4)
 }
}
function forgeRail(i){
 const D=sceneData,x=D.scrap[i].position.x;
 D.scrap[i].visible=false;
 for(let j=0;j<8;j++){
  const z=-4-j*3.62;
  A(edge,x,.16,z,.87,.32,3.51);
  A(cyan,x,.34,z,.37,.058,3.54,true);
  if(step===6)sparks(point(x,z,1),cyan,3)
 }
 if(step===6){
  wave(pos,gold);life=Math.min(100,life+23);
  if(!D.scrap.some(o=>o.visible)){
   for(const w of D.warnings)area.remove(w.blast);
   D.warnings=[];
   saveHere(7,'Launch control  /  Both rails are live! Give the order!')
  }else line('One rail live. Get to the other pile.',2)
 }
}
function targetFourth(lane){
 const D=sceneData;
 return D.tanks.filter(t=>t.hp>0&&(step!==5||t.lane===lane)).sort((a,b)=>dist(pos,a.o.position)-dist(pos,b.o.position))[0]
}
function destroyFourth(t,n,from,heavy){
 const p=t.o.position.clone();p.y+=1.47;
 laser(from,p,heavy?gold:cyan,.17,heavy?.28:.108);
 sparks(p,amber,heavy?14:4);t.hp=Math.max(0,t.hp-n);t.hpbar.scale.x=2.57*t.hp/t.max;
 if(!t.hp){
  wave(t.o.position,red);sparks(p,fire,16);area.remove(t.o);shake=.21;life=Math.min(100,life+7);
  if(step===5)sceneData.score++;else blaze(p.x-.42,0,p.z,.43)
 }
}
function siegeFire(heavy=false){
 const D=sceneData;
 if(D.cinema||finish||heavy&&power>0||!heavy&&shot>0)return;
 if(step===5){
  let used=false;
  for(const lane of heavy?[-1,0,1]:[D.lane]){
   const t=targetFourth(lane);
   if(!t)continue;
   used=true;destroyFourth(t,heavy?4:1,v(.68*(lane||1),2,-11.2),heavy)
  }
  if(!used)return;
  D.kick=.18;shot=.227;if(heavy)power=6.5
 }else if(step===1||step===2){
  const t=targetFourth(),panel=D.wall[Math.min(4,Math.floor((12-D.wallHP)/2.4))];
  if(step===2&&!t)return;
  const p=step===1?panel.position:t.o.position;
  hero.rotation.y=Math.atan2(pos.x-p.x,pos.z-p.z);
  const start=pos.clone().add(v(.54,1.28,-1.84).applyAxisAngle(v(0,1,0),hero.rotation.y));
  if(step===1){
   const hit=p.clone().add(v(0,2.24,1));
   laser(start,hit,heavy?gold:cyan,.14,heavy?.24:.087);sparks(hit,amber,9);
   D.wallHP=Math.max(0,D.wallHP-(heavy?5:1));
   D.wall.forEach((o,i)=>{if((12-D.wallHP)>=Math.round((i+1)*2.4)&&o.visible){o.visible=false;wave(o.position,fire)}})
  }else destroyFourth(t,heavy?5:1,start,heavy);
  shot=.247;if(heavy)power=3.5;shake=heavy?.28:.076
 }
}
function incoming(dt){
 const D=sceneData;
 D.ram-=dt;
 const attackers=D.tanks.filter(t=>t.hp>0);
 if(D.ram<=0&&(step===6||attackers.length)){
  const blast=groupBlast(pos.x,pos.z),p=attackers.length?attackers[Math.floor(rng()*attackers.length)].o.position.clone().add(v(0,1.75,1.2)):v(-9,22,pos.z-11);
  D.warnings.push({blast,from:p,left:1.45});D.ram=step===6?3.8:2.48;
  if(subTime<=0)line(step===6?'Hammer strike! Move or use R.':'Incoming shell! Dodge with C or use R.',1.18)
 }
 for(const w of D.warnings){
  w.left-=dt;const o=w.blast;
  o.children[2].scale.setScalar(Math.max(.05,w.left*1.81));
  if(w.left<=0){
   laser(w.from,o.position,red,.25,.22);wave(o.position,fire);sparks(o.position,amber,15);
   if(close(pos,o.position,2.75))hurt(step===6?19:17);
   area.remove(o)
  }
 }
 D.warnings=D.warnings.filter(w=>w.left>0)
}
function steerLane(n){
 const D=sceneData;
 D.lane=clamp(D.lane+n,-1,1);D.bands.forEach((b,i)=>b.visible=i===D.lane+1)
}
function towerDefence(dt){
 const D=sceneData;
 if(Math.abs(stickX)<.28)D.stick=0;
 else if(Math.abs(stickX)>.48&&D.stick!==Math.sign(stickX))steerLane(D.stick=Math.sign(stickX));
 D.pivot.rotation.y+=(-D.lane*.338-D.pivot.rotation.y)*Math.min(1,dt*11);
 D.kick=Math.max(0,(D.kick||0)-dt);D.pivot.position.z=D.kick*1.23;
 if(!D.tanks.some(t=>t.hp>0)){
  if(D.round===3){D.mal.visible=true;fourthMovie('hammer','Launch control  /  Malgrath is at the defence tower!');return}
  D.waveAt-=dt;
  if(D.waveAt<=0){
   const waves=[[0,-1,1],[1,0,-1,1],[-1,1,0,-1,1,0]];
   waves[D.round].forEach((l,i)=>wreckTank(7*l,-34-4.6*i,l,D.round===2?5:4,2.02+.26*D.round));
   D.waveAt=2.1;D.round++;if(D.round>1)line(D.round===2?'First transport clear. Another column on the road.':'Second ship away. Last wave!',2.3)
  }
 }
 D.fleet.forEach((o,i)=>{
  if(D.round>i+1){o.position.y+=dt*2.83;o.position.z-=dt*5.2}
 });
 for(const t of D.tanks)if(t.hp>0){
  t.o.position.z+=dt*t.velocity;
  if(t.o.position.z>-13.75){
   t.hp=0;area.remove(t.o);D.hull=Math.max(0,D.hull-25);shake=.51;wave(t.o.position,red);
   if(D.hull===0){gameOver();return}
   line('Transport hit! Switch to the nearest threat and hold J.',1.49)
  }
 }
 D.tanks=D.tanks.filter(t=>t.hp>0);
 if(keys.has('KeyJ')||keys.has('Mouse'))siegeFire();
 detail='Wave '+Math.max(1,D.round)+' / 3   ·   '+['Left','Centre','Right'][D.lane+1]+' lane   ·   '+D.score+' destroyed';
 const t=targetFourth(D.lane);
 if(!t&&D.tanks.length){
  const threat=[...D.tanks].sort((a,b)=>b.o.position.z-a.o.position.z)[0];
  task=threat.lane<D.lane?'◀   A   ·   Switch left':'Switch right   ·   D   ▶'
 }
}
function solkarStep(dt){
 const D=sceneData;
 D.flames.forEach(({s,o},i)=>o.scale.set(s,s*(1+.16*sin(time*9+i)+.1*cos(time*15+i)),s));
 D.fly.forEach((o,i)=>{const t=(time*13+i*39)%82;o.position.set((i?1:-1)*(36-t),10+sin(t*.078)*3,-29-t*.26);o.rotation.y=i?1.32:-1.32;o.rotation.z=i?-.24:.24});
 if(step===0)touchPoint(0,-7,2.54,'Q','Forge siege cannon',()=>{
  D.heap.visible=false;D.gun.visible=true;wave(pos,gold);sparks(point(0,-7,1.2),amber,22);
  saveHere(1,'Darius  /  This’ll do. Hold J to open a hole in that barricade.')
 },'Salvage the drill');
 else if(step<=2){
  if(keys.has('KeyJ')||keys.has('Mouse'))siegeFire();
  if(step===1){
   detail='Barricade   ·   '+Math.ceil(100*D.wallHP/12)+'%';
   if(!D.wallHP)cue('Darius  /  Road’s open. Send them through!',()=>briefing(2))
  }else{
   const active=D.tanks.filter(t=>t.hp>0);detail=3-active.length+' / 3 crawlers down';
   if(!active.length){
    for(const w of D.warnings)area.remove(w.blast);
    D.warnings=[];D.ruin.visible=D.burnt.visible=true;
    saveHere(3,'Darius  /  Hear those five pulses? I know that sequence.');return
   }
   for(const t of active){
    const p=t.o.position;p.z+=dt*Math.max(0,Math.min(1.34,(p.distanceTo(pos)-7)*.6,-15-p.z));
    t.turret.rotation.y=Math.atan2(p.x-pos.x,p.z-pos.z)
   }
   incoming(dt)
  }
 }else if(step===3)touchPoint(0,-31,3.12,'E','Inspect shutdown sequence',()=>openFourth(D.panel),'Damaged gun');
 else if(step===4)touchPoint(0,-9,3.45,'E','Man the battery',()=>briefing(5),'Launch corridor');
 else if(step===5)towerDefence(dt);
 else{
  D.people.forEach(o=>{if(o.visible){
   o.position.z-=dt*(step===7?5.4:2.65);
   o.position.y=clamp((-o.position.z-15)*.38,0,1.65);
   o.position.x=Math.sign(o.position.x)*Math.max(.52,2-o.position.y*.91);
   o.userData.walk(time*9,true);if(o.position.z<-19.44)o.visible=false
  }});
  D.ramp.visible=D.people.some(o=>o.visible);
  if(step===6){
   incoming(dt);if(mode!=='play')return;
   const nearest=D.scrap.map((o,i)=>({o,i})).filter(t=>t.o.visible).sort((a,b)=>dist(a.o.position,pos)-dist(b.o.position,pos));
   const {o,i}=nearest[0];touchPoint(o.position.x,o.position.z,2.73,'Q','Rebuild launch rail',()=>forgeRail(i),2-nearest.length+' / 2 rails online')
  }else if(D.people.some(o=>o.visible))mark(0,-17.8,0,'Boarding   ·   '+D.people.filter(o=>!o.visible).length+' / 6');
  else touchPoint(0,-17.8,2.66,'E','Launch transport',()=>fourthMovie('lift','Darius  /  Take her up. I’ve got the line.'),'Launch control')
 }
}
function fourthCamera(dt,snap){
 const D=sceneData,t=D.elapsed||0;
 let eye=v(0,11.7,1),look=v(0,0,-23);
 if(D.cinema==='father'){
  const a=t<8.93?1:-1;eye.set(a*(2.85-.047*t),1.8,-6.4-.047*t);
  look.set(-.39,1.61,-8.41);
  if(t>=13){eye.set(1.43,1.78,-9.44);look.set(-.86,1.61,-7.22)}
 }
 if(D.cinema==='design'){
  eye.set(3.7-.25*t,1.67,-27.8);look.set(0,1,-31);
  if(t>=5){eye.set(1.27,1.66,-31.2);look.set(-1.2,1.48,-28.9)}
 }
 if(D.cinema==='hammer'){
  eye.set(4.25-t*.76,2.18+t*.46,-20.5+t*1.14);look.set(11+Math.max(0,t-2)*1.36,3.81,-28)
 }
 if(D.cinema==='lift'){eye.set(6,3+t,-12);look.copy(D.shuttle.position)}
 if(innerHeight>innerWidth&&step===5&&level===8&&!D.cinema){eye.z=8;eye.y=17}
 cam.position.lerp(eye,snap?1:1-Math.exp(-dt*6));if(shake>0)cam.position.y+=shake*.37*sin(time*64);
 cam.lookAt(look);cam.updateMatrixWorld()
}
function movieFourth(dt){
 const D=sceneData,last=D.elapsed,t=D.elapsed+=dt;
 const at=n=>t>=n&&last<n;
 switch(D.cinema){
  case 'father':
   D.father.position.y=.34+.067*sin(time*4);
   if(at(3.81))line('Dr Thorne  /  You tried to rewind my death. You opened a passage into the Hollow.',5.2);
   if(at(8.93))line('Dr Thorne  /  It’s still open, love. Please stop reaching for me.',4);
   if(at(13))line('Lyra  /  I only wanted another minute.',2.8);
   if(at(15.87)){D.father.visible=false;D.cinema=false;saveHere(5)}
   break;
  case 'design':
   if(at(3.2))line('Darius  /  I built that gun to cut people out of collapsed mines.',3.94);
   if(at(7.24))line('Darius  /  They changed the barrel. Left my name on the controller.',3.45);
   if(at(10.75))briefing(4);
   break;
  case 'hammer': {
   const wind=clamp(t/1.67,0,1),hit=clamp((t-1.67)/.43,0,1);
   D.mal.userData.arms[1].rotation.x=wind*2.38-hit*2.84;
   D.mal.userData.body.rotation.x=.21*wind-.81*hit;
   if(at(2.1)){
    const p=point(12.55,-28.21);shake=1.1;wave(p,red);sparks(p,gold,46);blaze(13.4,0,-29,1.91);
    line('Launch control  /  Tower down! The last ship is still on the ground.',4.3)
   }
   const fall=clamp((t-2.1)/2.3,0,1);
   D.tower.rotation.z=-fall*fall*1.46;D.tower.position.y=-fall*2.8;
   if(at(4.36)){shake=.61;sparks(point(17,-29,1.6),fire,38)}
   if(at(6.44))briefing(6);
   break
  }
  case 'lift':
   D.ramp.visible=false;D.shuttle.position.set(0,2.76+t*t*.74,-26-Math.max(0,t-1.7)**2*4);
   D.shuttle.rotation.x=.16*clamp(t-1.5,0,1);
   if(at(1.5)){wave(point(0,-22),cyan);line('Launch control  /  We’re clear. Kade, do you copy?',3.18)}
   if(at(4.91))cue('Darius  /  I’m here.',finishChapter)
 }
}
function advanceFourth(){
 const D=sceneData;
 if(step!==3||mode!=='play'||finish||D.cinema)return;
 if(level===7&&noon(D.panel.hours)){
  D.dials.forEach(h=>h.rotation.z=0);
  wave(point(0,-42),ice);cue('Lyra  /  It’s noon in every cell.',()=>briefing(4))
 }else if(level===8&&D.panel.trace.join()==='5,2')fourthMovie('design','Foundry archive  /  Original designer. Darius Kade.')
}
function fourthStep(dt){
 const D=sceneData;
 D.slow=Math.max(0,D.slow-dt);
 if(D.cinema)movieFourth(dt);
 else if(level===8)solkarStep(dt);
 else if(step===0)loopCell(dt);
 else if(step<4)spanStep(dt);
 else cellBlock(dt)
}
function fourthKey(code){
 const D=sceneData;
 if(interact&&code==='Key'+btn){const go=interact;interact=null;go();return}
 if(level===8&&step===5){
  if(['KeyA','ArrowLeft','KeyF'].includes(code))steerLane(-1);
  if(['KeyD','ArrowRight','KeyX'].includes(code))steerLane(1);
  if(code==='KeyQ')siegeFire(true);return
 }
 if(code==='Space')leap();
 if(level===7){
  if(code==='KeyR'&&step===2&&guard<=0){guard=6;D.slow=4.85;wave(pos,ice);line('Time slowed',1.39)}
  if(code==='KeyQ'&&step===2&&D.spanTime>0)restoreSpan();
  return
 }
 if(code==='KeyR')useShield();
 if(code==='KeyC'&&roll<=-.41){roll=.35;inv=.63;if(!speed){dx=pos.x>0?-1:1;dz=0}}
 if(code==='KeyQ')siegeFire(true)
}
function fourthHUD(){
 const D=sceneData;
 const r=guard>0?Math.ceil(guard)+'s':'Ready';
 let tip='WASD   Move    ·    Shift   Run    ·    E   Use    ·    H   Hint';
 if(level===7){
  txt('power',step===2?'Q   Rewind   ·   R   '+(D.slow>0?'Slowed '+Math.ceil(D.slow)+'s':guard>0?r:'Slow time'):'Q   Time reversal');
  if(step===0)tip='WASD   Move   ·   Q   Echo   ·   E   Use   ·   H   Hint';
  if(step===2)tip='Shift   Run   ·   R   Slow   ·   Q   Restore   ·   H   Hint'
 }else{
  txt('power','Q   '+(step===5?'Barrage':step===1||step===2?'Heavy shell':'Mass forge')+(power>0?'   '+Math.ceil(power)+'s':'')+(step!==5?'    ·    R   Shield   '+r:''));
  if(step===0||step===6)tip='WASD   Move   ·   Q   Forge   ·   R   Shield   ·   H   Hint';
  if(step===1||step===2)tip='Hold J   Fire   ·   Q   Heavy shell   ·   C   Dodge   ·   H   Hint';
  if(step===2&&targetFourth()){
   const aim=$('aim');aim.hidden=!project(aim,targetFourth().o.position,1.55);txt('aim',' ')
  }
  if(step===5&&!D.cinema){
   tip='A / D   Switch lane   ·   Hold J   Fire   ·   Q   Barrage';
   const locked=targetFourth(D.lane);
   if(locked){
    $('aim').hidden=!project($('aim'),locked.o.position,.84);
    txt('aim',' ')
   }
   $('enemy').hidden=false;txt('foeName','Transport integrity   '+D.hull+'%');$('foeHP').style.width=D.hull+'%';
   $('foeHP').style.background=D.hull<40?'#ff7753':'#80ebff'
  }
 }
 txt('tip',D.cinema?'':tip);
 if(D.cinema){txt('badge','');txt('power','');txt('action','');$('waypoint').hidden=true}
}
function poseFourth(){
 const D=sceneData;
 if(D.braid){D.braid.rotation.x=-.16-.17*sin(run)*Math.min(speed,5)*.2;D.braid.rotation.z=.11*cos(run)}
 if(level===8&&D.gun.visible){
  hero.userData.arms[1].rotation.x=1.24;hero.userData.arms[0].rotation.x=.97;
  D.gun.position.z=-.56+Math.max(0,shot)*.57
 }
}

// Release 5 • Tharion and the Hollow
const sandstone=0xd19868, lapis=0x253452, plasma=0xffde76, mint=0x7dffbc, bruise=0x543e77;
function beginFifth(){
 const D=sceneData;
 Object.assign(D,{phys:'walk',assist:0,cinema:false,panel:fifthInitial(),swirl:[],clock:0,
   casting:0,reach:0,duel:null,tap:0});
 pos.set(0,0,1);
 if(level===9)tharion();else ward()
}
function sceneFive(name,words){
 const D=sceneData;D.cinema=name;D.clock=0;speed=0;stop();line(words,3.8);
 $('hud').classList.toggle('cinematic',true)
}
function endFive(n,msg){
 const D=sceneData;D.cinema=false;D.clock=0;saveHere(n,msg);stop()
}
function fifthSolved(){
 if(!fifthReady()||mode!=='play'||finish||sceneData.cinema)return;
 if(level===9&&step===4){wave(pos,plasma);cue('Archive  /  Opening the first record.',()=>briefing(5))}
 else if(level===10&&step===2){
  wave(pos,mint);saveHere(3,'Mira  /  One dream. Twelve beds. I’m going in.')
 }
}
function litPool(x,z,c,r=1.52){
 const o=group(area,x,.074,z);
 mesh(o,'tube',c,0,0,0,r,.041,r,true,.14);halo(o,0,.024,0,r,c);halo(o,0,.036,0,r*.76,c,true,true);
 for(let n=0;n<4;n++){
  const a=n*PI/2;
  mesh(o,'gem',c,sin(a)*r,.068,cos(a)*r,.104,.107,.19,true).rotation.y=a
 }
 glow(o,0,.38,0,c,1.84);return o
}
function lightLine(parent,a,b,c,r=.04,alpha=1){
 const m=a.clone().lerp(b,.5),o=box(parent,c,m.x,m.y,m.z,r,r,a.distanceTo(b),true,alpha);
 o.lookAt(b);return o
}
function spearFighter(o,other=false,chief=false){
 const {body,head,arms}=o.userData,metal=other?white:brass,c=other?(chief?0xff7148:cyan):plasma;
 if(!other){
  head.clear();
  mesh(head,'rock',0x3e6593,0,.039,0,.218,.268,.211);
  mesh(head,'cone',0x355181,0,-.075,-.055,.178,.229,.163).rotation.z=PI;
  for(let k of [-1,1]){
   box(head,plasma,k*.082,.035,-.194,.084,.024,.027,true).rotation.z=k*.17;
   mesh(head,'gem',stone,k*.209,.142,.053,.067,.274,.102).rotation.x=.92
  }
  for(let j=-2;j<=2;j++)mesh(head,'gem',lapis,.064*j,.225,.079,.052,.115,.239).rotation.x=-.33;
 }else{
  mesh(head,'cone',metal,0,.148,.018,.274,.194,.251);
  box(head,black,0,.032,-.201,.429,.111,.081);
  box(head,c,0,.024,-.249,.324,.034,.026,true);
  halo(head,0,.074,.201,chief?.524:.384,c,false,true)
 }
 for(let k of [-1,1]){
  const arm=arms[k<0?0:1];
  mesh(arm,'cone',metal,0,.043,0,.239,.252,.254).rotation.z=PI;
  mesh(arm,'tube',brass,0,-.083,0,.242,.059,.239);
  box(body,lapis,k*.145,.235,.254,.19,.632,.091).rotation.z=-k*.19;
  box(body,metal,k*.165,.24,.295,.054,.741,.086).rotation.z=k*.44
 }
 const hand=arms[1].children.find(o=>o.isGroup);
 // Replace the common short weapon with an articulated two-ended spear.
 for(const o of [...hand.children].slice(3))hand.remove(o);
 const spear=group(body,.565,.192,-.324);
 mesh(spear,'tube',lapis,0,.02,0,.054,3.53,.054);
 for(let j of [-1,1]){
  for(let i=0;i<4;i++)mesh(spear,'tube',i%2?c:brass,0,j*(1.24+i*.116),0,.081,.092,.081,i%2===1);
  mesh(spear,'gem',metal,0,1.69*j,0,.151,.311,.126);
  mesh(spear,'gem',c,0,1.97*j,0,.09,j>0?.487:.24,.071,true)
 }
 spear.rotation.x=-.61;glow(spear,0,2.024,0,c,.94);return spear
}
function holyPillar(x,z,h){
 const b=group(area,x,0,z);
 mesh(b,'cone',sandstone,0,h/2-2,0,1.04,h+4,1.04);
 for(const y of [.23,h*.74,h-.19]){
  mesh(b,'tube',brass,0,y,0,1.075,.386,1.075);
  mesh(b,'tube',plasma,0,y+.24,0,1.092,.052,1.092,true)
 }
 box(b,lapis,0,h*.54,.976,.84,h*.75,.088);
 box(b,gold,0,h*.54,1.028,.069,h*.66,.026,true);
 mesh(b,'gem',brass,0,h+1.28,0,.727,1.87,.723);
 if(Math.abs(x)<12)obstacle(x,z,1.84,1.84,8)
}
function solarGate(z,r=4.6){
 const o=arch(0,r*.67,z,r,plasma,brass);
 for(let k of [-1,1]){
  const q=box(o,lapis,k*(r+.42),1.7,0,.65,12,1.51);
  q.rotation.z=-k*.085;
  box(o,gold,k*(r+.55),2.43,.812,.068,9,.061,true).rotation.z=-k*.085;
 }
 const disc=group(o);
 for(let i=0;i<16;i++){
  const a=i*PI/8;
  mesh(disc,'gem',i%2?gold:brass,sin(a)*r*.876,cos(a)*r*.876,0,.097,r*.147,.097,i%2!==0).rotation.z=-a
 }
 sceneData.swirl.push(disc);return o
}
function court(w,d,front,open=false){
 const z=front-d*.5;
 floor(0,z,w,d,0,0x8b5e4d,false);
 for(const k of [-1,1]){
  for(let j=0;j<3;j++)A([lapis,brass,plasma][j],k*(w/2-[.55,.65,.89][j]),.04,z,[.86,.37,.043][j],.044,d,j===2);
  A(brass,k*2.48,.025,z,.147,.039,d);
  for(let i=0;i<d-1;i+=3.05){
   A(0x684047,k*(w*.25+1),.013,front-1.5-i,w*.5-3.58,.024,.06);
   A(gold,k*2.48,.058,front-1.5-i,.175,.044,.39,true)
  }
  for(let i=0;i<d;i+=8.45){
   if(!open)holyPillar((w*.5+.14)*k,front-3.7-i,6.3+rng()*5.1);
   const b=group(area,k*(w*.5+6+rng()*10),-15,front-i*1.75);
   mesh(b,'rock',0x744655,0,0,0,4,13,4);
   mesh(b,'cone',sandstone,0,7,0,1.15,rng()*23+9,1.15);
   halo(b,0,10,0,3,plasma,false,true)
  }
 }
}
function keeper(x,z){
 const o=suit(area,7);o.position.set(x,0,z);o.rotation.y=PI;
 spearFighter(o,true);o.scale.setScalar(1.12);
 mesh(o.userData.body,'cone',white,0,-.144,.028,.416,1.33,.364);
 halo(o.userData.head,0,.063,.297,.562,plasma,false,true);return o
}
function mirrorBeam(m){
 const D=sceneData;
 if(m.beam)area.remove(m.beam);
 const a=m.o.position.clone(),target=v(0,3.46,-21.4);
 const dir=target.clone().sub(a).applyAxisAngle(v(0,1,0),m.turn*PI/4);
 m.o.rotation.y=Math.atan2(dir.x,dir.z);
 const b=a.clone().add(dir);
 m.beam=lightLine(area,a,b,m.turn?gold:mint,m.turn?.051:.103,.83);
 m.gem.material=material(m.turn?plasma:mint,true);
 m.glass.visible=!m.turn
}
function makeDuel(chief){
 const D=sceneData;
 const o=suit(area,7),lance=spearFighter(o,true,chief);
 o.position.set(0,0,-6.14);o.rotation.y=PI;o.scale.setScalar(chief?1.4:1.14);
 const shell=mesh(o,'sphere',chief?red:cyan,0,1.12,0,1.21,1.46,1.21,true,.13);
 for(let i=0;i<2;i++)halo(shell,0,0,0,1,chief?fire:cyan,false,true).rotation.y=i*PI/2;
 const ring=halo(area,0,.119,0,2,plasma);
 D.duel={o,lance,chief,shell,ring,stage:'draw',left:2.1,hp:chief?10:4,max:chief?10:4,
  swing:0,assist:false,deflect:false,evaded:false,red:false,stored:false,hit:0};
 pos.set(0,0,.13);
 for(const r of [2.1,2.25,5.95,6.14])R(0,.074,-3,r,r>6?gold:lapis,true,true);
 for(let j=0;j<16;j++){
  const a=j*PI/8;A(brass,5.48*sin(a),.066,5.48*cos(a)-3,.197,.08,.79).rotation.y=a
 }
 line(chief?'First Spear  /  You used to know which side you stood on.':'Keeper  /  Remember your training. Catch my strike when the ring turns gold.',3.75)
}
function tharion(){
 const D=sceneData;
 D.lance=spearFighter(hero);
 if(step===0){
  zone=30;court(13,23,4);solarGate(-15.6);D.speaker=keeper(0,-12.1);
  for(let k of [-1,1])for(let i=0;i<3;i++){
   const g=keeper(k*4.58,-3-4*i);g.rotation.y=k*1.44;g.scale.setScalar(.98)
  }
  litPool(0,-10,gold,1.41);line('Zevran  /  Soren, they’ve closed the gate.')
 }else if(step===1||step===3){
  zone=31;court(20,22,7);solarGate(-13,5.68);makeDuel(step===3);
 }else if(step===2){
  zone=32;court(21,26,4);solarGate(-21.44);D.solar=relic(0,3.46,-21.4,plasma);D.mirrors=[];
  for(let k of [-1,1]){
   const x=k*6,z=-9;
   let o=group(area,x,1.64,z);
   B('cone',lapis,x,.61,z,.51,1.3,.51);litPool(x,z,gold,1.67);
   mesh(o,'hoop',brass,0,0,0,1.32,1.32,1.32);
   halo(o,0,0,0,1.19,gold,false,true);
   const gem=mesh(o,'gem',gold,0,0,0,.46,.78,.44,true);
   const glass=halo(o,0,0,0,1.36,mint,false);
   const m={o,gem,glass,turn:k===1?5:6};D.mirrors.push(m);mirrorBeam(m)
  }
  memory(6.5,-16.86);line('Soren  /  The mirrors used to light the crystal on feast days.',3.3)
 }else if(step<=5){
  zone=33;court(17,39,4);solarGate(-34,6.35);terminal(0,-7,gold);
  D.book=group(area,0,2.42,-8.4);
  for(let i=-1;i<=1;i++){
   box(D.book,lapis,i*1.25,0,0,1.15,2.66,.25);
   for(let j=0;j<7;j++)box(D.book,plasma,i*1.25,.92-j*.29,.14,.28+rng()*.59,.054,.032,true)
  }
  D.book.visible=step===4;D.reading=0;D.pools=[litPool(0,-15,gold),litPool(0,-26,gold)];
  D.city=[];
  for(let i=0;i<26;i++){
   const x=(i%2?1:-1)*(2.71+rng()*4.8),z=-11-rng()*18,h=2+rng()*5.3;
   const o=group(area,x,.14,z);
   box(o,cyan,0,h*.5,0,1.25,h,1.32,true,.29);
   mesh(o,'gem',gold,0,h,0,.69,1.39,.69,true,.51);
   for(let j=0;j<3;j++)box(o,ice,0,h*.33+.33*j,.67,.77,.04,.08,true);
   D.city.push(o)
  }
  if(step===5)pos.z=-8.66;
  memory(-5.23,-13)
 }else{
  zone=34;court(16,28,5);solarGate(-21.1,6.36);
  D.god=suit(area,15);D.god.position.set(0,0,-15);D.god.rotation.y=PI;D.god.scale.setScalar(1.34);
  D.god.visible=step===7;
  D.friend=suit(area,2);D.friend.position.set(2.62,0,-8.66);D.friend.rotation.y=.57;
  A(white,0,.05,-8,9,.044,.159,true);litPool(0,-15,plasma,2.6);
  D.islands=[];
  for(let i=0;i<12;i++){
   const b=B('rock',sandstone,(i%2?-1:1)*(7+i*.45),-1-rng()*3,-13+i*.59,.68,.91,.69);
   D.islands.push(b)
  }
  if(step===7)pos.z=-8.1;
  else line('Zevran  /  Where did everybody go?',3)
 }
}
function turnMirror(m){
 if(!m.turn)return;
 m.turn=(m.turn+1)%8;mirrorBeam(m);
 sparks(m.o.position,m.turn?gold:mint,8);
 if(!m.turn){
  wave(m.o.position,mint);const D=sceneData;
  if(D.mirrors.every(x=>!x.turn)){
   detail='2 / 2 beams aligned';marker=null;D.solar.scale.setScalar(1.41);
   sparks(D.solar.position,plasma,28);cue('First Spear  /  Lay down your weapon.',()=>briefing(3))
  }else line('Soren  /  One beam holds. Now the other side.',2.3)
 }
}
function hitDuel(d,n){
 if(d.hp<=0)return;
 d.hp=Math.max(0,d.hp-n);d.hit=.257;
 sparks(d.o.position.clone().add(v(0,1.52,0)),gold,12);shake=.21;
 if(!d.hp){
  d.stage='yield';d.shell.visible=d.ring.visible=false;d.stored=false;wave(d.o.position,plasma);
  sceneFive('mercy',d.chief?'First Spear  /  Finish it, Soren.':'Keeper  /  You still know the old forms.')
 }
}
function duelAction(code){
 const D=sceneData,d=D.duel;
 if(!d||!d.hp)return;
 if(code==='KeyQ'&&d.stored){
  d.stored=false;d.stage='open';d.left=2.6;D.casting=.46;
  const end=d.o.position.clone().add(v(0,1.42,0));
  laser(pos.clone().add(v(.4,1.27,-.37)),end,gold,.34,.23);
  wave(pos,plasma);wave(d.o.position,plasma);d.shell.visible=false;
  life=Math.min(100,life+14);hitDuel(d,2);
  if(d.hp)line(d.chief?'Armour open. Hold F to follow up.':'Keeper  /  Again.',1.84);
  return
 }
 if(d.stage!=='warn'||d.deflect||d.evaded)return;
 if(d.left>(d.assist?2.22:1.19)){
  if(code==='KeyR'||code==='KeyC')line('Watch the ring. Wait for it to close.',.81);
  return
 }
 if(code==='KeyR'&&!d.red){
  d.deflect=true;d.left=Math.min(.32,d.left);shield=.87;wave(pos,plasma)
 }
 if(code==='KeyC'&&d.red){
  d.evaded=true;d.left=Math.min(.29,d.left);roll=.34;inv=.94;dx=pos.x>0?-1:1;dz=0
 }
}
function duelTick(dt){
 const D=sceneData,d=D.duel,p=d.o.position;
 d.hit=Math.max(0,d.hit-dt);d.left-=dt;
 const separation=dist(p,pos),angle=Math.atan2(p.x-pos.x,p.z-pos.z);
 d.o.rotation.y=angle;hero.rotation.y=Math.atan2(pos.x-p.x,pos.z-p.z);
 d.o.userData.arms[1].rotation.x=1.03;
 d.o.userData.body.rotation.x=-.1+d.hit*1.33;
 d.shell.visible=d.stage!=='open'&&d.stage!=='caught';
 d.shell.rotation.y+=dt;
 d.ring.visible=d.stage==='warn';
 if(d.stage==='draw'){
  d.lance.rotation.x=-.56;d.lance.rotation.z=.18;
  if(separation>3.75)p.lerp(pos,Math.min(.16,dt*1.3));
  animateSuit(d.o,time*7,separation>3.75?.78:0,false,false);
  detail='Watch the spear';
  if(d.left<=0){
   d.stage='warn';d.left=d.chief?2.1:2.42;
   d.deflect=d.evaded=false;d.red=d.chief&&d.swing%3===1;
   d.swing++
  }
 }else if(d.stage==='warn'){
  const hot=d.left<=(d.assist?2.22:1.19),f=clamp(d.left/2.2,0,1);
  d.ring.position.set(pos.x,.144,pos.z);
  d.ring.material=material(hot?(d.red?red:plasma):ice,true);
  d.ring.scale.setScalar(1.12+f*2.41);
  d.lance.rotation.x=.68-f*1.06;d.lance.rotation.z=d.red?-1.42:.16;
  task=hot?(d.red?'C   •   Evade now':'R   •   Parry now'):'Wait for the ring';
  if(d.evaded||d.deflect)task=d.evaded?'Evaded':'Parried';
  if(d.left<=0){
   const target=pos.clone().add(v(0,1,0));
   laser(p.clone().add(v(0,1.56,0)),target,d.red?red:plasma,.19,.069);
   d.lance.rotation.x=-1.53;d.lance.rotation.z=0;
   if(d.deflect){
    d.stored=true;d.stage='caught';sparks(target,plasma,21);line('Plasma captured. Send it back with Q.',2)
   }else if(d.evaded){
    d.stage='open';d.left=2.51;line('Guard down. Hold F for a spear combo.',2)
   }else{
    if(!d.red||dist(pos,p)<7.4)hurt(d.chief?15:12);
    if(mode!=='play')return;
    wave(pos,red);d.stage='draw';d.left=1.13;
    line(d.red?'Press C on red to sidestep.':'Press R when the ring turns gold.',1.73)
   }
  }
 }else if(d.stage==='caught'){
  task='Q   •   Return plasma';detail='Spear charged';d.lance.rotation.x=-1.32;
 }else if(d.stage==='open'){
  d.lance.rotation.x=-1.19;
  if(d.chief){
   task='Hold F   •   Spear combo';detail='Armour open   ·   '+Math.ceil(d.left)+' s';
   if(keys.has('KeyF')||keys.has('Mouse')||keys.has('KeyJ')){
    if(separation>3.44){
     pos.lerp(p,Math.min(.195,dt*3.82));pos.y=0
    }else if(D.casting<=0){
     D.casting=.51;D.reach++;
     const l=pos.clone().add(v(0,1.4,0)),r=p.clone().add(v(0,1.26,0));
     laser(l,r,plasma,.105,.062);hitDuel(d,1)
    }
   }
  }
  if(d.left<=0&&d.hp){d.stage='draw';d.left=1.26}
 }
}
function sorenStep(dt){
 const D=sceneData;
 D.swirl.forEach(o=>o.rotation.z+=dt*.093);
 if(D.duel){duelTick(dt);return}
 if(step===0)touchPoint(0,-11,2.91,'E','Petition the Keeper',()=>sceneFive('vow','Soren  /  Sound the bronze bells. Solkar called for our help.'),'Council of Tharion');
 if(step===2){
  D.solar.rotation.y=time;
  const list=D.mirrors.filter(a=>a.turn).sort((a,b)=>dist(a.o.position,pos)-dist(b.o.position,pos));
  if(list.length){
   const m=list[0],p=m.o.position;
   touchPoint(p.x,p.z,2.75,'E','Turn the mirror',()=>turnMirror(m),2-list.length+' / 2 beams aligned')
  }
 }
 if(step===4||step===5){
  D.city.forEach((o,i)=>{
   o.visible=step===5&&D.reading===1;
   o.scale.y=.031+.017*sin(time*2+i)
  });
  if(step===4)touchPoint(0,-7,2.56,'E','Unseal the tablets',()=>fifthOpen(D.panel),'The original scriptures');
  else{
   const z=D.reading?-26:-15;
   touchPoint(0,z,2.36,'E',D.reading?'Play the second record':'Play the first record',()=>{
    wave(point(0,z),plasma);D.pools[D.reading].visible=false;
    sceneFive(D.reading?'restore':'first',D.reading?'Archive  /  One cycle later. A hand reaches into the ashes.':'Archive  /  Tharion. Final census, nine million years ago.')
   },D.reading?'The rebuilding':'The lost city')
  }
 }
 if(step===6)touchPoint(0,-8,2.06,'E','Stand with Zevran',()=>{
  D.god.visible=true;wave(point(0,-15),gold);sceneFive('god','Vaelith  /  That was a private record.')
 },'The silent court');
 if(step===7)touchPoint(0,-14,3.76,'Q','Unleash the Sun Lance',()=>{
  pos.set(0,0,-10.4);hero.rotation.y=0;wave(pos,plasma);
  sceneFive('spear','Soren  /  Then you should have left it buried.')
 },'Sun Lance ready')
}
function doctor(o){
 const {head,body,arms}=o.userData;
 head.clear();
 mesh(head,'sphere',0x9d5d41,0,.012,-.032,.204,.241,.213);
 mesh(head,'rock',0x201a23,0,.126,.057,.229,.194,.218);
 mesh(head,'sphere',0x191723,0,.234,.235,.143,.133,.136);
 for(const k of [-1,1]){
  box(head,ink,k*.087,.041,-.22,.056,.014,.013);
  mesh(head,'sphere',0x201a23,.174*k,.031,.04,.06,.165,.183);
  mesh(head,'tube',mint,k*.215,-.023,0,.069,.049,.069,true).rotation.z=PI/2;
  mesh(arms[k===1?1:0],'cone',white,0,-.071,.021,.186,.266,.188);
  box(body,white,k*.202,.32,.184,.127,.493,.141).rotation.z=-k*.135
 }
 box(body,lapis,0,.341,.263,.376,.371,.112);
 for(let i=0;i<3;i++){
  const a=i*2*PI/3;
  mesh(body,'gem',mint,.089*sin(a),.34+.089*cos(a),.331,.039,.082,.031,true).rotation.z=-a
 }
}
function bed(x,z,i){
 const o=group(area,x,0,z),s=x<0?-1:1;
 box(o,0x536776,0,.6,0,3.43,.91,1.62);
 box(o,white,0,1.14,0,3.39,.22,1.69);
 for(const side of [-1,1]){
  box(o,edge,side*1.66,.87,0,.1,1.67,1.86);
  box(o,ink,0,.26,side*.68,3.89,.43,.19);
  box(o,cyan,0,.57,side*.816,2.87,.045,.045,true)
 }
 const patient=civilian(i);
 o.add(patient);patient.rotation.set(0,0,-s*PI/2);patient.position.set(-s*.91,1.47,0);
 mesh(o,'rock',0x5d8d92,-s*.41,1.39,0,1.07,.286,.68);
 const glass=mesh(o,'sphere',0x88d4e8,0,1.16,0,1.79,.91,.93,true,.124);
 const screen=group(o,s*1.43,2.23,-.62);screen.rotation.y=-s*.67;
 box(screen,iron,0,0,0,1.92,1.04,.14);box(screen,black,0,0,.076,1.81,.92,.017,true);
 let x0=-.74,y0=0;
 const trace=group(screen,0,0,.123);
 for(let j=0;j<9;j++){
  const y=[0,.037,-.144,.312,-.248,.02,-.067,0,0][j];
  lightLine(trace,v(x0,y0),v(x0+.163,y),mint,.039);x0+=.163;y0=y
 }
 const lamp=box(o,amber,0,.864,.827,2.34,.104,.047,true);
 const field=litPool(x-s*2.52,z,amber,1.19);
 obstacle(x,z,3.32,1.71,2);
 return {o,lamp,trace,glass,field,p:point(x-s*2.52,z),amount:0,ok:false}
}
function bloom(x,z,s=1,parent=area){
 const o=group(parent,x,0,z);o.scale.setScalar(s);
 for(let j=0;j<7;j++){
  const leaf=group(o);leaf.rotation.y=j*2.4;
  const h=.51+.42*sin(j*2.9);
  mesh(leaf,'gem',j%2?0x36b894:mint,0,.31+h*.37,.42,.113,.59+h*.28,.132,j%2===1).rotation.x=.65;
  mesh(leaf,'gem',mint,0,.81+h*.32,.742,.052,.13,.042,true)
 }
 glow(o,0,.58,0,mint,1.74);return o
}
function shadeAt(x,z){
 const o=group(area,x,0,z);mesh(o,'rock',0x151021,0,1.89,0,.37,.53,.34);
 mesh(o,'cone',0x151021,0,1.05,0,.52,1.58,.39).rotation.x=PI;
 for(const s of [-1,1]){
  mesh(o,'gem',0x221334,s*.35,1.07,0,.19,1.27,.21).rotation.z=s*.26;
  mesh(o,'gem',0xff87bb,s*.109,1.93,.317,.047,.149,.046,true).rotation.z=-s*.42;
  for(let i=0;i<3;i++)mesh(o,'gem',bruise,s*(.46+i*.132),1.34,0,.078,.46+i*.3,.113).rotation.z=s*(.4+i*.17)
 }
 halo(o,0,1.83,-.13,.74,violet,false,true);glow(o,0,1.89,.27,0xa548f6,1.6);
 return o
}
function shadowHunt(dt){
 const D=sceneData,o=D.shade;
 D.rest-=dt;o.visible=true;
 const near=dist(pos,o.position);
 o.position.y=.19+.19*sin(time*3.4);o.rotation.y=Math.atan2(pos.x-o.position.x,pos.z-o.position.z);
 if(near<3.65&&shield>0){
  D.rest=2.75;wave(o.position,mint);sparks(o.position,violet,9);
  o.position.set(pos.x>0?-4.7:4.7,.24,pos.z-7.6)
 }
 if(D.rest>0){o.scale.setScalar(.72+.06*cos(12*time));return}
 o.scale.setScalar(1.16);
 const move=dt*(step===1?1.66:2.08);
 if(near>1.19){
  o.position.x+=(pos.x-o.position.x)*move/near;
  o.position.z+=(pos.z-o.position.z)*move/near
 }else if(inv<=0){
  hurt(14);D.rest=1.16;wave(pos,violet);
  if(mode==='play')line('R   •   Repel the shadow with your shield.',1.51)
 }
 if(near<5.16&&shield<=0&&guard<=0)detail='Shadow approaching   ·   R to repel'
}
function wardRoom(){
 const D=sceneData;
 zone=35;floor(0,-16,15,40,0,0x253746,false);
 D.beds=[];D.strips=[];
 // The emergency circuit lights only the aisle. The three monitors wake in sequence.
 for(let j=0;j<5;j++){
  const z=-2-7.37*j;
  A(ink,0,7.12,z,15.37,.21,.44);
  D.strips.push(A(mint,0,6.98,z,5.79,.065,.23,true));
  const cabinet=group(area,(j%2?1:-1)*6.69,0,z);
  box(cabinet,iron,0,.84,0,.68,1.68,1.8);
  for(let i=0;i<3;i++)box(cabinet,edge,j%2?-.36:.36,.49+i*.42,0,.09,.34,1.64)
 }
 for(let i=0;i<3;i++){
  const x=i===1?-6.4:6.4,z=-10-i*5.48;
  bloom(x,z,.78);bloom(x+.26,z+1.17,.36)
 }
 for(const s of [-1,1]){
  A(0x1d3645,s*7.81,1.43,-16,.69,3.31,41);
  A(0x94fff3,s*7.33,4.76,-16,.093,3.82,40,true,.1);
  A(mint,s*7.32,3.11,-16,.096,.058,40,true);
  A(amber,s*.83,.031,-1,.064,.041,9,true);
  for(let j=0;j<8;j++){
   const z=2-j*5.03;
   A(iron,s*7.37,3.41,z,.68,7.04,.45);
   A(black,s*6.33,6.14,z,3.57,.56,.48).rotation.z=-s*.44;
   A(black,s*5.13,.09,z,.28,.16,5.05);
   const a=A(cyan,s*6.99,2.74,z,.061,3.82,.093,true);
   const b=A(ice,s*2,.034,z,.049,.032,3.99,true);
   D.strips.push(a,b);
   A(0x668293,s*4.73,.025,z,4.26,.039,.068)
  }
 }
 D.breaker=terminal(0,-5,amber);D.breaker.visible=step===0;
 for(let i=0;i<3;i++){
  const b=bed(i===1?4.83:-4.83,-10-i*5.48,i);D.beds.push(b);
  if(step>=2)saveBed(b,false)
 }
 D.monitor=terminal(0,-26,mint);D.monitor.visible=step!==3;
 D.chair=group(area,0,0,-32.13);
 box(D.chair,iron,0,.64,0,2.04,1.19,1.89);
 box(D.chair,white,0,1.59,-.6,1.89,2.27,.42).rotation.x=-.36;
 for(let s of [-1,1])box(D.chair,lapis,s*.89,1.27,0,.247,.316,1.98);
 halo(D.chair,0,2.53,-1.11,1.72,mint,false);
 halo(D.chair,0,2.53,-1.11,1.91,ice,false,true);glow(D.chair,0,2.33,0,mint,3.51);
 D.shade=shadeAt(0,-24);D.shade.visible=step===1;D.rest=1;
 pos.z=[1,-5,-21,-27][step];memory(4.56,-16.37);
 if(!step)line('Mira  /  Atlas, give me a light. I can’t see the beds.',3.37);
 if(step===1)line('Hold Q inside each amber ring. R can drive the shadow back.',4.4)
}
function saveBed(b,visual=true){
 b.ok=true;b.amount=1;b.lamp.material=material(mint,true);b.field.visible=false;
 b.glass.material=material(mint,true,.21);bloom(b.o.position.x,b.o.position.z-.88,.78);
 if(!visual)return;
 wave(b.p,mint);life=Math.min(100,life+16);sparks(b.p,mint,12)
}
function hollowStreet(length){
 const D=sceneData;D.towers=[];
 for(const k of [-1,1]){
  for(let j=0;j<Math.ceil(length/6);j++){
   const h=6+16*rng(),z=2-j*6.71,x=k*(11+rng()*4);
   const p=group(area,x,-6,z);
   box(p,0x28263d,0,h*.5,0,5.3,h,4.83);
   box(p,bruise,0,h-.11,0,5.68,.53,5.19);
   for(let n=0;n<5;n++)box(p,n%3?0xa99ae3:mint,-2.68*k,h-n*1.75-2,0,.036,.169,2.86,true);
   mesh(p,'cone',0x776591,0,h+1.15,0,.91,3.61,.91);
   D.towers.push(p);
   const a=group(area,k*(7+rng()*6),rng()*5+3,z);
   mesh(a,'rock',bruise,0,0,0,.654,.81,.613);D.swirl.push(a)
  }
 }
}
function walkway(from,to){
 const center=(from+to)*.5,length=from-to;
 floor(0,center,13.62,length,0,0x544464,false);
 for(const k of [-1,1]){
  A(0x8f84bc,k*5.75,.072,center,1.93,.14,length);
  A(0xe5beff,k*4.69,.092,center,.084,.054,length,true);
  for(let j=from-1;j>to;j-=3.7){
   const l=group(area,5.94*k,.09,j);
   box(l,lapis,0,1.12,0,.138,2.29,.138);
   mesh(l,'gem',0xffd0a6,0,2.44,0,.166,.517,.166,true);
   glow(l,0,2.44,0,0xffbd78,1.66)
  }
 }
}
function dreamDoor(z){
 arch(0,2.43,z,3.7,violet,lapis);
 R(0,2.43,z,2.94,ice,false,true);
 glow(area,0,2.43,z,violet,6.8)
}
function street(){
 const D=sceneData;zone=step===4?36:step===5?37:38;
 hollowStreet(48);
 if(step===4){
  walkway(5,-42);dreamDoor(-38.4);D.refuges=[];D.pulse=5.81;
  for(const [x,z] of [[-2,-8],[2,-18],[-2,-29]]){
   const o=litPool(x,z,mint,2.86);D.refuges.push(o);bloom(x+1.68,z,.88)
  }
  D.front=group(area,0,0,-41);A(bruise,0,-1,-25,22,.41,47);
  for(let j=0;j<3;j++)box(D.front,violet,0,.17+j*.47,0,14,.147,.16,true);
  box(D.front,violet,0,1.45,0,14,2.9,.073,true,.154);
  D.front.visible=false;
  for(let i=0;i<18;i++){
   const o=civilian(i%6);o.position.set((i%2?-1:1)*(3.36+rng()*.98),0,-rng()*36);
   o.rotation.y=rng()*6.3;o.scale.setScalar(.7+rng()*.41);spectral(o,i%2?ice:0xf1b8fc,.48)
  }
  line('Atlas-9  /  I can see people. Billions of them. Whole cities are still here.',4.6)
 }else if(step===5){
  walkway(5,-10);walkway(-16,-25);walkway(-31,-45);dreamDoor(-41.51);
  D.fissures=[-10,-25].map((z,i)=>{
   const o=group(area,0,0,z-3),x=i===0?-2.33:2.33;
   box(o,0x257468,0,-.261,0,6.5,.48,6.04);
   for(let n=0;n<11;n++){
    const beam=box(o,n%2?mint:teal,0,0,n*.539-2.72,6.21,.101,.099,true);
    beam.rotation.y=sin(n)*.044
   }
   for(const s of [-1,1])for(let j=0;j<5;j++)bloom(s*2.94,j*1.3-2.45,.54,o);
   const ring=litPool(x,z+1.7,gold,1.63);
   o.visible=false;A(violet,0,-2.88,z-3,14,.26,6,true);
   return {o,z,ring,amount:0,ok:false,p:point(x,z+1.7)}
  });
  D.family=[civilian(2),civilian(5),civilian(1)];D.trail=[];
  D.family.forEach((a,i)=>{a.position.set(i-1,0,2+i*.91);if(i===1)a.scale.setScalar(.72)});
  D.shade=shadeAt(4,-9);D.rest=1.5;
  line('Mira  /  Stay behind me. I can grow a way across.',3.7)
 }else{
  walkway(5,-29);D.child=civilian(1);D.child.position.set(0,0,-18.9);D.child.rotation.y=PI;D.child.scale.setScalar(.693);
  mesh(D.child,'cone',0xfabd26,0,.967,0,.404,.86,.295);mesh(D.child,'rock',0xffbc2b,0,1.43,-.23,.414,.28,.268);
  D.prints=[];
  for(let i=0;i<22;i++){
   const p=B('sphere',gold,sin(i*.27)*1.39+(i%2?.146:-.146),.059,-i*.78,.084,.034,.185,true);
   D.prints.push(p)
  }
  D.seniors=[];
  for(let i=0;i<12;i++){
   const x=(i%6-2.5)*2.03,z=-22.15-Math.floor(i/6)*2.53;
   const o=suit(area,i);o.position.set(x,0,z);o.rotation.y=PI;
   if(i===8)doctor(o);
   if(i!==9)mesh(o.userData.head,'rock',0xaab3c3,0,.112,.074,.231,.174,.185);
   o.visible=false;D.seniors.push(o)
  }
  memory(4.11,-7.5);
  if(step===7){pos.z=-17.63;D.tap=0;line('Her daughter  /  Three taps. You remember what comes next.',3.6)}
  else line('Mira  /  That little coat. I sewed the button back on myself.',3.5)
 }
}
function ward(){
 doctor(hero);
 if(step<=3)wardRoom();else street()
}
function mend(b,dt){
 const D=sceneData,inRange=close(pos,b.p,2.56);
 mark(b.p.x,b.p.z,0,detail);
 if(!inRange)return;
 task='Hold Q   •   '+(step===1?'Stabilise':'Grow bridge')+'   '+Math.floor(b.amount*100)+'%';
 if(!keys.has('KeyQ'))return;
 hero.rotation.y=Math.atan2(pos.x-b.o.position.x,pos.z-b.o.position.z);
 b.amount=Math.min(1,b.amount+dt*.683);D.casting=.23;
 const target=b.o.position.clone().add(v(0,step===1?1.38:.52,0));
 if(D.emit<=0||!D.emit){
  D.emit=.127;laser(pos.clone().add(v(.22,1.34,.067)),target,mint,.167,.039);sparks(target,mint,2)
 }
 if(step===5){
  b.o.visible=true;b.o.scale.z=b.amount;b.o.position.z=b.z-3*b.amount;b.ring.rotation.y+=dt*1.8
 }
 if(b.amount<1)return;
 if(step===1){
  saveBed(b);
  const n=D.beds.filter(o=>o.ok).length;
  if(n===3){
   D.shade.visible=false;saveHere(2,'Mira  /  The same heartbeat, down to the skipped beat. Look at the monitor.')
  }else line(n===1?'Patient  /  The street is coming apart.':'Patient  /  She keeps tapping on the glass.',2.65)
 }else{
  b.ok=true;b.ring.visible=false;wave(pos,mint);life=Math.min(100,life+17);
  floors.push({x:0,z:b.z-3,y:0,w:6.49,d:6});
  line('The crossing is safe. Keep the family close.',2.29)
 }
}
function crossDream(dt){
 const D=sceneData;
 D.pulse-=dt;
 const t=D.pulse;
 D.front.visible=t<2.6;
 D.front.position.z=-43+clamp((2.6-t)/2.6,0,1)*50;
 const safe=shield>0||D.refuges.some(o=>close(pos,o.position,2.87));
 if(t<2.6&&D.front.position.z>=pos.z-.39&&!D.passed){
  D.passed=true;
  if(!safe){hurt(25);wave(pos,violet);line('Use R or stand in a green circle to stop the next wave.',2.31)}
  else{wave(pos,mint);life=Math.min(100,life+9);line('Living shield held.',1.52)}
 }
 if(t<=0){D.passed=false;D.pulse=6.47}
 mark(0,-37,0,safe?'Inside a living shield':t>2.6?'Next wave   ·   '+Math.ceil(t-2.6)+' s':'Incoming wave');
 if(t<3.22&&!safe&&!D.passed)task=guard>0?'Find shelter in a green circle':'R   •   Shield now';
 if(pos.z<-35.44&&mode==='play')sceneFive('refuge','Atlas-9  /  Vaelith moved them here before their worlds disappeared.')
}
function leadFamily(dt){
 const D=sceneData;
 shadowHunt(dt);if(mode!=='play')return;
 if(pos.z<-39.58||!D.trail.length||dist(pos,D.trail[0])>.12){D.trail.unshift(pos.clone());if(D.trail.length>38)D.trail.pop()}
 D.family.forEach((o,i)=>{
  let p=D.trail[Math.min(D.trail.length-1,(i+1)*8)].clone();
  p.x=clamp(p.x+(i-1)*.48,-2.87,2.87);p.y=0;
  const d=dist(o.position,p);
  if(d>.16){
   o.rotation.y=Math.atan2(o.position.x-p.x,o.position.z-p.z);
   o.position.lerp(p,Math.min(1,dt*7/d))
  }
  o.userData.walk(time*10+i,d>.19)
 });
 const b=D.fissures.find(b=>!b.ok);
 if(b){
  detail=D.fissures.filter(b=>b.ok).length+' / 2 living bridges';
  mend(b,dt)
 }else{
  mark(0,-41.51,0,'Bring the family to the arch');
  if(pos.z<-39.58){
   if(D.family.every(o=>o.position.z<-34))cue('Survivor  /  She said you’d come for her.',()=>briefing(6));
   else task='Wait for the family'
  }
 }
}
function miraStep(dt){
 const D=sceneData;
 D.emit=(D.emit||0)-dt;
 if(zone===35){
  D.strips.forEach((o,i)=>o.visible=step>1||step===1&&local>.024*i||i%5===0&&sin(time*3+i*4)>.24);
  D.beds.forEach((b,i)=>{
   b.trace.visible=step>1||step===1&&local>.19*i;
   b.field.visible=step===1&&!b.ok;b.trace.scale.y=1+.43*sin(time*7)
  });
  if(step===0)touchPoint(0,-5,2.32,'E','Restore power',()=>{
   D.breaker.visible=false;wave(pos,mint);saveHere(1,'Atlas-9  /  Three beds are failing. Hold Q beside each one.')
  },'Emergency breaker');
  if(step===1){
   const list=D.beds.filter(o=>!o.ok).sort((a,b)=>dist(a.p,pos)-dist(b.p,pos));
   detail=3-list.length+' / 3 patients stable';shadowHunt(dt);if(mode!=='play')return;
   mend(list[0],dt)
  }
  if(step===2)touchPoint(0,-26,2.46,'E','Trace the signal',()=>fifthOpen(D.panel),'Ward monitor');
  if(step===3){
   D.monitor.visible=false;
   touchPoint(0,-31,2.64,'E','Enter the shared dream',()=>{
    pos.set(0,0,-30.07);hero.rotation.y=0;wave(pos,mint);sceneFive('chair','Mira  /  If I stop breathing, pull me out.')
   },'Neural chair')
  }
 }else{
  D.swirl.forEach((o,i)=>{o.rotation.y+=dt*.66;o.position.y+=dt*.31*sin(time+i)});
  D.towers.forEach((o,i)=>o.rotation.z=.075*sin(i+time*.4));
  if(step===4)crossDream(dt);
  else if(step===5)leadFamily(dt);
  else{
   D.prints.forEach((o,i)=>o.visible=step===6&&o.position.z<pos.z+.01&&i<3+(time*6)%28);
   if(step===6)touchPoint(0,-18.6,2.92,'E','Kneel beside her',()=>{
    pos.set(0,0,-17.63);hero.rotation.y=0;D.tap=0;
    saveHere(7,'Her daughter  /  Three taps. You remember what comes next.')
   },'A yellow raincoat');
   if(step===7){
    const beat=Math.floor((local%4)/.47),knock=Math.floor(local/4)*3+beat;
    if(D.tap===0&&beat<3&&D.knocks!==knock){
     D.knocks=knock;wave(D.child.position,gold)
    }
    detail='Three taps mean “I’m here.”';
    if(D.tap<2)prompt('Q','Tap back   ·   '+D.tap+' / 2',()=>{wave(pos,mint);D.tap++;if(D.tap===2)line('Mira  /  Two means “I know.”',3)});
    else prompt('E','Take her hand',()=>sceneFive('reunion','Her daughter  /  Mum?'))
   }
  }
 }
}
function sceneStep5(dt){
 const D=sceneData,last=D.clock,t=D.clock+=dt,at=n=>t>=n&&last<n;
 switch(D.cinema){
  case 'vow':
   if(at(3.39))line('Keeper  /  Against the hand that made our world? No one will answer that bell.',4.4);
   if(at(7.86))line('Soren  /  Then let me read what that hand wrote.',3);
   if(at(10.76))briefing(1);break;
  case 'mercy':
   D.duel.o.position.y=-.48*clamp(t*1.53,0,1);
   D.duel.o.userData.body.rotation.x=-.62*clamp(t,0,1);
   if(at(2.32))line(D.duel.chief?'Soren  /  Stand up. I came for the truth.':'Soren  /  You were a good teacher.',2.62);
   if(at(5))briefing(step+1);break;
  case 'first':
  case 'restore':{
   const first=D.cinema==='first';
   const rise=first?Math.min(1,t*.87)*clamp(5.1-t,0,1):clamp((t-1)/3,0,1);
   D.city.forEach((o,i)=>{
    o.visible=true;o.scale.y=.004+rise*(.98+.032*sin(i+t));o.position.y=.18+.11*cos(i+2*t)
   });
   if(at(3.79)){
    line(first?'Archive  /  Last living citizen lost. No rescue craft reached the surface.':'Archive  /  Reconstruction complete. Author of this world, Vaelith.',4);
    wave(pos,first?red:gold);shake=.43
   }
   if(at(7.86)){
    if(first){D.reading=1;D.cinema=false;line('Soren  /  We died here. All of us.',2.56)}
    else line('Zevran  /  Your people were right. He did make your world.',3.53)
   }
   if(!first&&at(11.52))briefing(6);
   break
  }
  case 'god':
   D.god.position.y=Math.max(0,2.3-t);
   if(at(3.33))endFive(7,'Zevran  /  Soren, wait!');break;
  case 'spear':{
   const rush=clamp((t-1.5)*2.4,0,1);
   pos.z=-10.4-rush*2.1;hero.rotation.y=0;D.lance.rotation.x=-.31-rush*1.26;
   D.god.userData.arms[0].rotation.x=1.26*rush;
   if(at(1.93)){
    shake=.53;wave(point(0,-14),plasma);sparks(point(.46,-14.5,1.29),plasma,35);
    laser(v(.55,1.31,-12.5),v(.44,1.27,-14.3),gold,.72,.085)
   }
   if(at(2.64))line('Soren  /  He caught it. With two fingers.',2.84);
   if(t>5){
    D.islands.forEach((o,i)=>{o.position.y+=dt*(i*.44+.8);o.rotation.z+=dt*.69});
    shake=.24;D.friend.rotation.y=2.79
   }
   if(at(6.51))cue('Zevran  /  We’re lifting off the mountain!',finishChapter);
   break
  }
  case 'chair':
   if(at(2.96)){line('Atlas-9  /  Mira? Your signal is coming from a city.',3.26);wave(pos,mint)}
   if(at(6.43))briefing(4);break;
  case 'refuge':
   if(at(3.59))line('Mira  /  This is the Hollow. It’s a refuge. And it’s breaking up.',4.07);
   if(at(6.27)){shake=.59;wave(pos,violet)}
   if(at(7.73))briefing(5);break;
  case 'reunion':
   if(at(2.37)){line('Mira  /  I’m here. I’ve got you.',3.6);wave(pos,plasma)}
   D.seniors.forEach((o,i)=>{
    const a=t-3.18-i*.18;
    if(a>=0){o.visible=true;o.position.z=-22.15-Math.floor(i/6)*2.53+clamp(a,0,1.6)*.89;animateSuit(o,t*8,a<1.6?.51:0,false,false)}
   });
   if(at(6.41))finishChapter();break
 }
}
function cameraFive(dt,snap){
 const D=sceneData,t=D.clock;
 let eye=pos.clone().add(v(0,3.59,5.81)),look=pos.clone().add(v(0,1.27,-3));
 if(D.duel){
  const p=D.duel.o.position;
  const mid=pos.clone().lerp(p,.5),delta=pos.clone().sub(p);
  const length=Math.max(2.8,delta.length());delta.y=0;delta.normalize();
  const side=v(delta.z,0,-delta.x);
  const wide=innerWidth<innerHeight?1.58:1;
  eye=mid.clone().addScaledVector(delta,wide*(4+length*.7)).addScaledVector(side,wide*(3.56+length*.15));
  eye.y=3.64;look=mid.clone();look.y=1.23;
  if(D.cinema==='mercy'){eye=mid.clone().addScaledVector(side,5.5);eye.y=1.87}
 }
 switch(D.cinema){
  case 'vow':eye.set(3.69-.1*t,1.97,-8.24);look.set(-.13,1.67,-11.16);break;
  case 'first':case 'restore':eye.set(3*sin(t*.36),5.7+.22*t,-8.75);look.set(0,2.29,-20.27);break;
  case 'god':eye.set(-2.1,1.26,-6.54);look.set(0,2.28,-14.55);break;
  case 'spear':
   eye.set(t<4.99?4.61-.39*t:5+(t-5)*2.1,t<4.99?1.68:3.46,-12.62);
   look.set(0,1.38,-13.7);break;
  case 'chair':eye.set(3.02-t*.23,1.67,-27.93);look.set(0,1.6,-31);break;
  case 'refuge':eye.set(-2+t*.62,4.2,-29);look.set(0,5.8,-41);break;
  case 'reunion':
   if(t<3.15){eye.set(2.44,.97,-17.59);look.set(0,.953,-18.25)}
   else{eye.set(1.13,1.17+t*.36,-14.2+t*.62);look.set(0,1.35,-22.5)}break
 }
 cam.position.lerp(eye,snap?1:1-Math.exp(-dt*6.9));
 if(shake>0)cam.position.y+=shake*.21*sin(time*76);
 cam.lookAt(look);cam.updateMatrixWorld()
}
function poseFive(){
 const D=sceneData,{body,arms,legs}=hero.userData;
 if(level===9){
  const d=D.duel;
  arms[1].rotation.x=1.08;
  if(D.cinema==='spear'){
   if(D.clock>5){body.position.y=.57;body.rotation.x=-.39;legs[0].rotation.x=.83}
   return
  }
  D.lance.rotation.z=.126;D.lance.rotation.x=-.76;
  if(d&&d.stored){
   D.lance.rotation.x=-1.19;D.lance.rotation.z=1.09;
   if(rng()>.87)sparks(pos.clone().add(v(.4,1.31,-.61)),gold,1)
  }else if(D.casting>0){
   const arc=sin(Math.min(1,D.casting/.51)*PI);
   body.rotation.y=arc*(D.reach%2?1.15:-1.16);
   D.lance.rotation.x=-.57-arc*1.08;D.lance.rotation.z=.16+arc*.53;arms[1].rotation.x=1.34
  }
 }else{
  if(D.casting>0){arms[0].rotation.x=1.43;arms[1].rotation.x=1.24}
  if(step===7){body.position.y=.546;body.rotation.x=-.38;legs[0].rotation.x=1.21;arms[1].rotation.x=1.26}
 }
}
function stepFive(dt){
 const D=sceneData;
 D.casting=Math.max(0,D.casting-dt);
 if(D.cinema)sceneStep5(dt);
 else if(level===9)sorenStep(dt);else miraStep(dt)
}
function keyFive(code){
 const D=sceneData;
 if(interact&&code==='Key'+btn){const go=interact;interact=null;go();return}
 if(D.duel){duelAction(code);return}
 if(level===10&&step===7)return;
 if(code==='Space')leap();
 if(level===10&&code==='KeyR'&&guard<=0){
  guard=5.5;shield=3.46;wave(pos,mint);life=Math.min(100,life+6);sparks(pos.clone().add(v(0,1.08,0)),mint,7)
 }
}
function hudFive(){
 const D=sceneData,d=D.duel;
 $('grain').classList.toggle('blackout',level===10&&step===0);
 let tip='WASD   Move   ·   Shift   Run   ·   E   Use   ·   H   Hint';
 const special=level===9?'Q   Plasma reflection':'Q   Mend    ·    R   '+(shield>0?'Shield active':guard>0?Math.ceil(guard)+'s':'Shield');
 txt('power',special);
 if(d&&!D.cinema){
  $('enemy').hidden=false;
  txt('foeName',d.chief?'First Spear':'Sanctuary guardian');
  $('foeHP').style.width=Math.ceil(100*d.hp/d.max)+'%';
  txt('power',d.stored?'Q   Return plasma':d.assist?'Parry assist on':'R   Parry   ·   C   Evade');
  tip=d.chief?'R   Parry   ·   C   Evade   ·   F   Strike   ·   H   Assist':'R   Parry on gold   ·   Q   Return   ·   H   Assist'
 }else if(level===10&&(step===1||step===4||step===5)){
  tip='Hold Q   Mend   ·   R   Shield   ·   H   Hint';
  if(shield>0)bubble.scale.setScalar(2.04)
 }
 if(level===9&&step===7)txt('power','Q   Sun Lance');
 if(level===10&&step===7){tip='Q   Tap   ·   E   Take hand';txt('power',D.tap<2?'Reply   ·   '+D.tap+' / 2':'Signal answered')}
 txt('tip',tip);
 $('action').classList.toggle('returnNow',!!d&&(d.stored||d.stage==='warn'&&d.left<=1.19));
}

// Release 6. Each stage restores its own scenery and controls on checkpoint reload.
const clay6=0xbf7257,ember6=0xff623a,blood6=0xcf193f;
function sixStart(){
 const D=sceneData;
 Object.assign(D,{phys:'walk',assist:0,cinema:false,elapsed:0,flames:[],windmills:[],flotilla:[],spar:0,
  pack:[],alerts:[],sway:[],rest:1.85,fireTime:0,support:false,casting:0});
 pos.set(0,0,1);
 if(level===11)buildAether();else buildFragments()
}
function sceneSix(name,caption,seconds=3.4){
 for(const f of fx)if(f.kind==='wave')f.hit=false;
 const D=sceneData;D.cinema=name;D.elapsed=0;speed=0;stop();line(caption,seconds);
 $('hud').classList.toggle('cinematic',true)
}
function links6(x,z,id,ry=PI){
 const o=suit(area,id);o.position.set(x,0,z);o.rotation.y=ry;return o
}
function lostRock(x,y,z,s,alive=false){
 const D=sceneData,o=group(area,x,y,z);
 mesh(o,'rock',alive?0x736352:0x483e51,0,-1.36,0,2.4,2.23,2.38);
 mesh(o,'gem',alive?0x574943:0x403448,-.5,-2.02,0,1.41,2.74,1.56);
 mesh(o,'cone',alive?0x799748:0x604d62,0,.22,0,2.22,.72,2.27);
 if(alive){
  mesh(o,'tube',stone,.21,2.15,.24,.34,3.51,.34);mesh(o,'tube',gold,.21,3.65,.24,.42,.086,.42,true);
  mesh(o,'rock',0x3c7555,-.96,1.11,.41,1.01,1.02,.96);
  box(o,ice,.36,-4.96,2.06,.62,11.14,.14,true,.56)
 }else for(let j=0;j<3;j++)box(o,ember6,0,-j*.55,2.1,.13,1,.13,true).rotation.z=j*.76;
 o.scale.setScalar(s);o.rotation.y=rng()*2.48;D.sway.push({o,y,s});return o
}
function horizon6(alive){
 for(let j=0;j<16;j++){
  const s=j%2?1:-1,z=4-6.45*Math.floor(j/2);
  lostRock(s*(16+rng()*16),-7+rng()*15,z,1.11+rng()*1.43,alive)
 }
}
function embankment(x,z,w,d,sky=true){
 floor(x,z,w,d,0,sky?0xbda983:0x4a4658,false);
 B('rock',sky?0x806950:0x574559,x,-2.52,z,w*.62,2.4,d*.545);
 const rim=sky?brass:iron;
 for(const s of [-1,1]){
  A(rim,x+s*(w*.5-.32),.037,z,.58,.066,d);
  A(sky?gold:amber,x+s*(w*.5-.7),.053,z,.053,.057,d,true);
  A(rim,x,.042,z+s*(d*.5-.21),w,.075,.42);
  for(let j=0;j<d-1;j+=3.48){
   A(rim,x+s*(w*.5-.84),.081,z+d*.5-1-j,1.34,.135,.191);
   A(sky?0x776148:0x847584,x+s*w*.25,.012,z+d*.5-1-j,w*.44,.022,.049)
  }
 }
}
function aetherPillar(x,z,h){
 const o=group(area,x,0,z);
 mesh(o,'cone',stone,0,h/2,0,.69,h,.69);
 for(let i of [.24,h*.78,h]){
  mesh(o,'tube',brass,0,i,0,.79,.35,.79);
  mesh(o,'tube',plasma,0,i+.2,0,.78,.062,.78,true)
 }
 for(let i=0;i<4;i++)box(o,0x866d55,.587*sin(i*PI*.5),h*.43,.587*cos(i*PI*.5),.066,h*.65,.07);
 mesh(o,'gem',cyan,0,h+.94,0,.251,.69,.251,true);glow(o,0,h+.94,0,cyan,1.6)
}
function breezewheel(x,y,z,r){
 const o=group(area,x,y,z);
 mesh(o,'hoop',brass,0,0,0,r,r,r);halo(o,0,0,0,r*.893,plasma,false,true);
 for(let i=0;i<8;i++){
  const a=i*PI*.25,m=group(o,0,0,0);m.rotation.z=a;
  mesh(m,'gem',i%2?stone:brass,0,r*.744,.06,r*.082,r*.254,.158).rotation.z=.255;
  box(m,cyan,0,r*.975,0,.108,r*.18,.108,true)
 }
 sceneData.windmills.push(o);return o
}
function kaiaModel(){
 const {body,arms,head}=hero.userData;
 head.clear();mesh(head,'sphere',0xb97850,0,.038,-.017,.212,.243,.206);
 mesh(head,'rock',white,0,.134,.077,.231,.226,.231);
 mesh(head,'tube',brass,0,.099,-.011,.233,.049,.248);
 mesh(head,'gem',gold,0,.087,-.242,.044,.089,.032,true);
 for(const s of [-1,1]){
  box(head,ink,s*.087,.043,-.204,.063,.018,.018);
  mesh(head,'rock',white,.19*s,.024,.057,.073,.2,.154);
  mesh(head,'gem',gold,s*.22,-.073,.02,.031,.108,.031,true);
  mesh(body,'cone',clay6,s*.24,.37,.062,.149,.445,.227);
  const arm=arms[s===1?1:0];
  mesh(arm,'cone',brass,0,-.027,0,.203,.189,.227);
  const hand=arm.children.find(p=>p.isGroup);for(const a of [...hand.children].slice(3))hand.remove(a);
  halo(hand,0,-.33,0,.193,s===1?ember6:cyan);
  mesh(hand,'gem',s===1?amber:ice,0,-.404,-.024,.131,.182,.134,true);glow(hand,0,-.37,-.05,s===1?ember6:cyan,.88)
 }
 sceneData.hair=group(head,0,.095,.187);
 for(let j=-2;j<=2;j++)mesh(sceneData.hair,'gem',j%2?0xc9d5df:white,j*.071,-.25,.166,.098,.55-Math.abs(j)*.073,.135).rotation.x=-.46;
 for(let j=-1;j<2;j++)mesh(body,'gem',j===0?brass:0x883532,j*.167,-.314,.275,.125,.53,.062).rotation.z=j*.155
}
function aerial(x,y,z,s=1){
 const o=shipModel(area);o.position.set(x,y,z);o.scale.setScalar(s);return o
}
function fleet6(){
 for(let s of [-1,1]){
  const o=freighter(s*18,9,-37);o.rotation.y=PI+s*.21;o.scale.setScalar(1.33);
  for(let j=0;j<3;j++){
   const a=aerial(s*(10+j*3.5),4+j*1.2,-23-4*j,.81);a.rotation.y=PI;
   sceneData.flotilla.push(a)
  }
 }
}
function iceWall(x,z,w){
 const o=group(area,x,.08,z);
 for(let i=-4;i<=4;i++){
  const h=2.11+rng()*1.81;
  mesh(o,'gem',i%2?0x549acc:ice,i*w/9,.42,0,w/8,h,.74,false,.87).rotation.z=-i*.084;
  mesh(o,'gem',cyan,i*w/9,.28,.47,.053,h*.76,.055,true)
 }
 return o
}
function buildAether(){
 const D=sceneData;zone=40+step;kaiaModel();
 if(step===7){flightStart();return}
 horizon6(true);fleet6();
 if(step<=1){
  embankment(0,-8,21,26);
  for(let s of [-1,1]){
   for(let i=0;i<3;i++)aetherPillar(10.2*s,-i*8,5.11+i*1.25);
   const o=aerial(7.9*s,-.08,-14,1.29);o.rotation.y=-s*.75
  }
  breezewheel(0,4.8,-22.2,5.64);
  D.cass=links6(-3.8,-10,0,-1.57);D.zev=links6(3.8,-10,2,1.57);
  D.wall=iceWall(0,-10,6.52);D.wall.rotation.y=PI/2;D.wall.visible=false;
  D.circle=litPool(0,-7.42,cyan,1.93);D.circle.visible=step===0;
  if(step===0)line('Kaia  /  I can put ice between them. I need to get closer.');
  else{
   D.cass.position.x=-8;D.zev.position.x=8;D.cass.rotation.y=D.zev.rotation.y=0;pos.z=-4.17;
   D.nextFlight=0;D.stage=0;spawnDrones6();
   line('Kaia  /  Freeze orange shields with Q. Shatter blue ones with J.',4.6)
  }
 }else if(step===2){
  D.cross=0;D.gaps=[];D.folks=[];
  embankment(0,0,12,10);embankment(0,-19,13,10);embankment(0,-39,14,12);
  for(let j=0;j<2;j++){
   const z=-5-19*j,deck=group(area,0,0,z);
   litPool(0,z+1.6,cyan,1.54);
   for(let s of [-1,1]){
    aetherPillar(5.6*s,z,4.49);
    A(0x4ab1d4,s*2.87,-6.06,z,.93,13.1,.51,true,.59);
    A(ice,s*2.68,-6.21,z+.08,.13,13.1,.59,true,.81)
   }
   for(let i=0;i<12;i++){
    box(deck,i%2?ice:0x78b5d4,0,-.19,-.375-.75*i,5.54,.415,.747);
    for(let s of [-1,1])mesh(deck,'gem',cyan,s*2.72,.14,-.375-.75*i,.15,.34+rng()*.68,.26,true,.77)
   }
   deck.visible=false;
   const wall=iceWall(0,z-11.78,9.61);wall.traverse(o=>{if(o.isMesh)o.material=material(o.scale.x>.11?deepIce:amber,o.scale.x<.11)});
   D.gaps.push({z,wall,deck,growth:0,melt:0,formed:false});
  }
  for(let i=0;i<4;i++){const c=civilian(i);c.position.set((i-1.5)*.97,0,2.3+i*.55);D.folks.push(c)}
  memory(4.56,-19);breezewheel(0,3.1,-43,4.24);
  line('Cassian  /  The road’s gone. Can you make us another?',3.5)
 }else if(step===3){
  embankment(0,-3,18,17);pos.z=-2;
  litPool(0,-2,cyan,3.28);D.sphere=mesh(area,'sphere',ice,0,0,-2,8.1,8.1,8.1,true,.092);
  D.hoops=[0,1,2].map((j)=>{let q=R(0,.2,-2,5.29+j*.73,ice,false,true);q.rotation.y=j*1.04;return q});
  D.evacs=[-1,0,1].map(i=>{const o=freighter(i*8,1.35,-21.5);o.rotation.y=0;o.scale.setScalar(.66);return o});
  D.temp=.49;D.secured=0;D.sent=0;D.wrong=0;D.first=true;
  line('Kaia  /  Keep the pressure steady until all three are through.',3.53)
 }else if(step===4){
  embankment(0,-5,15,19);
  D.thief=links6(-1.99,-10.2,6,2.53);D.thief.userData.arms[1].rotation.x=1.29;
  D.lyra=links6(3,-11,5,1.37);lyraModel(D.lyra);
  D.hunter=links6(.37,-11.72,14);D.hunter.visible=false;
  D.crystals=[relic(1.83,1.67,-11,ice),relic(3.8,1.67,-11,plasma)];
  D.cut=group(area,.37,1.45,-12.1);halo(D.cut,0,0,0,1.86,violet,false);mesh(D.cut,'sphere',black,0,0,0,1.86,1.88,.09,true);
  D.cut.visible=false;terminal(0,-9.1,violet);litPool(0,-9,violet);
  line('Lyra  /  Someone is transmitting from our deck.',3)
 }else{
  embankment(0,-11,20,32);
  D.families=[[-5,-6],[5,-12],[0,-19]].map(([x,z],i)=>{
   const ring=litPool(x,z,cyan,2.14);
   for(let k of [-1,1]){
    const o=civilian((i*2+(k+1)/2)%6);o.position.set(x+k*.68,0,z-.51);o.rotation.y=PI;
    if(k<0)o.scale.setScalar(.75)
   }
   const cap=B('sphere',ice,x,0,z,2.5,2.5,2.5,true,.28);
   cap.visible=step>5;ring.visible=!cap.visible;
   return {ring,cap,p:point(x,z)}
  });
  const ship=freighter(0,1.93,-29.67);ship.scale.setScalar(.67);ship.rotation.y=0;
  A(amber,0,.147,-23.52,3.48,.29,2.65);litPool(0,-22.69,gold);
  D.pilot=links6(2.16,-23.55,3);D.pilot.scale.setScalar(.96);
  if(step===6)pos.z=-18;
  memory(-7.1,-13.3);line(step===5?'Kaia  /  Ice domes. I can keep the air inside.':'Nyra  /  The skiff’s ready. Get aboard!',3.52)
 }
}
function spawnDrones6(){
 const D=sceneData;
 D.stage++;
 const teams=[[-4,3.7],[-6,0,6],[-5,0,5]];
 teams[D.stage-1].forEach((x,i)=>{
  const o=drone(area);o.position.set(x,3.2,-13-i*2);
  const shell=mesh(o,'sphere',ember6,0,0,0,1.55,1.24,1.16,true,.25);
  const ring=halo(o,0,0,.47,1.45,amber,false);
  const t={o,shell,ring,home:x,index:i,hot:(i+D.stage)%2===1,hp:3};
  D.pack.push(t);droneShield(t)
 })
}
function droneShield(t){
 t.shell.material=material(t.hot?ember6:ice,true,.32);
 t.ring.material=material(t.hot?amber:cyan,true)
}
function firstThreat(){
 return sceneData.pack.filter(t=>t.hp>0).sort((a,b)=>dist(pos,a.o.position)-dist(pos,b.o.position))[0]
}
function skyShot(cold){
 const D=sceneData,target=firstThreat();if(!target)return;
 if(!cold&&target.hot){if(subTime<.06)line('Orange shield. Press Q to freeze it.',1.73);return}
 if(cold&&!target.hot)return;
 if(!cold&&D.fireTime>0)return;
 const to=target.o.position;
 D.fireTime=cold?.13:.23;D.casting=.3;D.cold=cold;
 hero.rotation.y=Math.atan2(pos.x-to.x,pos.z-to.z);
 const start=pos.clone().add(v(cold?-.44:.44,1.35,-.54));
 laser(start,to,cold?cyan:amber,.16,.13);sparks(to,cold?ice:ember6,8);
 if(cold){target.hot=false;droneShield(target);wave(to,cyan);return}
 target.hp--;
 if(!target.hp){wave(to,ember6);sparks(to,plasma,12);area.remove(target.o);life=Math.min(100,life+6);shake=.156}
}
function redZone(dt,delay,damage){
 const D=sceneData;
 D.rest-=dt;
 if(D.rest<0){
  const o=groupBlast(pos.x,pos.z);o.position.y=pos.y+.1;
  D.alerts.push({o,left:1.74});D.rest=delay
 }
 for(const a of D.alerts){
  a.left-=dt;a.o.children[2].scale.setScalar(Math.max(.03,a.left*1.5));
  if(a.left<=0){
   const p=a.o.position;laser(p.clone().add(v(1.1,22,-.86)),p,ember6,.23,.27);
   sparks(p,amber,15);wave(p,red);area.remove(a.o);
   if(dist(pos,p)<2.76&&pos.y<1.18)hurt(damage)
  }
 }
 D.alerts=D.alerts.filter(a=>a.left>0)
}
function fightSky(dt){
 const D=sceneData;
 D.pack=D.pack.filter(t=>t.hp>0);
 D.pack.forEach(t=>{
  const p=t.o.position;
  p.x=t.home+sin(time*1.48+t.index)*1.73;p.y=2.9+sin(2*time+t.index)*.61;
  t.o.rotation.y=Math.atan2(pos.x-p.x,pos.z-p.z);
  t.ring.rotation.y=sin(time)*.48
 });
 if(!D.pack.length){
  if(D.stage===3){cue('Nyra  /  The landing deck is clear. Get those people moving!',()=>briefing(2));return}
  if(!D.nextFlight){D.nextFlight=1.43;line('Another flight through the clouds!',1.39)}
  D.nextFlight-=dt;if(D.nextFlight<=0){D.nextFlight=0;spawnDrones6()}
  return
 }
 redZone(dt,3.01,12);if(mode!=='play')return;
 const t=firstThreat();detail='Flight '+D.stage+' / 3   ·   '+D.pack.length+' airborne';
 task=t.hot?'Q   •   Freeze orange shield':'Hold J   •   Fire';
 if(D.alerts.some(a=>dist(pos,a.o.position)<2.8)&&shield<=0)task='Move or use R   •   Incoming strike';
 if(keys.has('KeyJ')||keys.has('Mouse'))skyShot(false)
}
function crossIce(dt){
 const D=sceneData,g=D.gaps[D.cross];if(!g)return;
 const {z,wall,deck}=g;
 const tag='Crossing '+(D.cross+1)+' / 2';
 if(!g.formed){
  touchPoint(0,z+1.6,2.47,'Q','Freeze the waterfall',()=>{
   D.casting=.5;D.cold=true;deck.visible=true;g.formed=true;wave(point(0,z),ice)
  },tag)
 }else if(g.growth<1){
  g.growth=clamp(g.growth+dt*.97,0,1);deck.scale.z=g.growth;detail='Water turning to ice';
  if(g.growth===1)floors.push({x:0,z:z-4.5,y:0,w:5.48,d:9});
  else if(rng()>.47)sparks(point(0,z-9*g.growth),ice,2)
 }else{
  mark(0,z-11,0,tag+'   ·   Debris');
  if(dist(pos,point(0,z-11))<4.26){
   task='Hold J   •   Melt debris   '+Math.floor(g.melt*100)+'%';
   if(keys.has('KeyJ')||keys.has('Mouse')){
    D.casting=.22;D.cold=false;hero.rotation.y=Math.atan2(pos.x,pos.z-z+11);
    if(D.fireTime<=0){
     D.fireTime=.113;
     const p=point((rng()-.5)*2.51,z-11.5,.8);sparks(p,amber,5);laser(pos.clone().add(v(.37,1.26,-.4)),p,amber,.146,.128)
    }
    g.melt=clamp(g.melt+dt*.81,0,1);wall.scale.y=1-.99*g.melt;
    if(g.melt===1){
     wall.visible=false;wave(wall.position,amber);D.cross++;
     if(D.cross===2)cue('Cassian  /  Both crossings are open.',()=>briefing(3));
     else line('Zevran  /  Get to the next fall. I’ll bring them across.',2.51)
    }
   }
  }
 }
 D.folks.forEach((o,i)=>{
  const limit=Math.max(pos.z+1.87+i*1.03,g.growth<1?z+1.26:-35);
  const move=o.position.z>limit;
  if(move)o.position.z-=dt*4.3;
  o.userData.walk(time*8+i,move)
 })
}
function windStep(dt){
 const D=sceneData;
 const cool=keys.has('KeyQ'),warm=keys.has('KeyJ')||keys.has('Mouse');
 if(cool||warm)D.first=false;
 const gust=(.107+.037*sin(time*1.56))*(Math.floor(time/4.88)%2?-1:1);
 if(!D.first)D.temp=clamp(D.temp+dt*((D.support?.36:1)*gust+(warm?.413:0)-(cool?.413:0)),0,1);
 const balanced=D.temp>=.33&&D.temp<=.67;
 if(balanced&&!D.first){D.secured+=dt;D.wrong=0;life=Math.min(100,life+dt*2.1)}
 else if(!balanced&&!D.first){
  D.wrong+=dt;if(D.wrong>4){hurt(D.support?3:7);D.wrong=0}
 }
 const cold=D.temp<.33,shade=balanced?mint:cold?ice:ember6;
 D.hoops.forEach((o,i)=>{o.rotation.z+=dt*(.84+i*.23);o.rotation.y+=dt*(D.temp+.18);o.material=material(shade,true)});
 D.sphere.material=material(shade,true,.091);
 D.evacs.forEach((o,i)=>{
  const s=clamp((D.secured-i*5.5)/5.5,0,1);
  o.position.y=1.35+9*s*s;o.position.z=-21.5-31*s*s;o.visible=s<1
 });
 if(Math.floor(D.secured/5.5)>D.sent){
  D.sent++;wave(pos,mint);
  if(D.sent===3){cue('Nyra  /  Three ships clear. The air is yours.',()=>briefing(4));return}
  line(D.sent===1?'Nyra  /  First ship away. Keep it steady.':'Zevran  /  One left. I’m with you, Kaia.',2.18)
 }
 detail=D.sent+' / 3 transports away'+(D.support?'   ·   Calm wind':'');
 task=D.first?'Tap Q or J to take control':balanced?'Pressure steady   ·   Hold the line':cold?'Hold J   •   Warm the air':'Hold Q   •   Cool the air'
}
function flightStart(){
 const D=sceneData;
 D.skiff=shipModel(area);hero.visible=shadow.visible=false;
 pos.set(0,4.7,0);D.rings=[];D.rocks=[];D.distance=0;D.passed=0;D.serial=0;D.drift=v();
 D.screen=mesh(D.skiff,'sphere',cyan,0,1,0,2.23,1.41,2.31,true,.18);
 for(let j=0;j<4;j++)flightGate();
 for(let i=0;i<26;i++){
  const o=B('rock',i%2?0x9a6755:0x695873,(i%2?-1:1)*(11+rng()*19),rng()*28-9,-rng()*118,2,4,3);
  o.scale.multiplyScalar(.4+rng()*1.19);D.rocks.push(o)
 }
 line('Nyra  /  Get through five rings. I’ll hold the engines together.',3.4)
}
function flightGate(){
 const D=sceneData;
 const pattern=[[0,5],[4.61,6.2],[-4.31,5.22],[-3.5,2.92],[3.18,6.92],[5.32,3.84],[-4.13,6.21],[0,4.96]];
 const [x,y]=pattern[D.serial%pattern.length];
 const o=group(area,x,y,-36-D.serial*36+D.distance);
 halo(o,0,0,0,3.11,cyan,false);halo(o,0,0,0,3.47,white,false,true);
 for(let i=0;i<8;i++)mesh(o,'gem',ice,sin(i*PI/4)*3.28,cos(i*PI/4)*3.28,0,.118,.274,.127,true).rotation.z=-i*PI/4;
 const b=group(area,x>0?-2.55:3.5,y+1,-51-D.serial*36+D.distance);
 mesh(b,'rock',0x6d5353,0,0,0,1.96,2.11,1.99);
 box(b,ember6,0,0,1.92,.145,3.21,.091,true).rotation.z=.51;
 D.rings.push({o,b,checked:false,struck:false});D.serial++
}
function flySix(dt){
 const D=sceneData;
 const held=k=>keys.has(k)?1:0;
 const x=held('KeyD')-held('KeyA')+held('ArrowRight')-held('ArrowLeft')+stickX;
 const y=held('KeyW')-held('KeyS')+held('ArrowUp')-held('ArrowDown')-stickZ;
 const pace=dt*(D.support?6.6:11.8);
 D.drift.lerp(v(x,y,0),1-Math.exp(-dt*8));
 pos.x=clamp(pos.x+D.drift.x*dt*7.13,-8,8);pos.y=clamp(pos.y+D.drift.y*dt*5.44,1.31,9.11);
 D.skiff.position.copy(pos);D.skiff.position.y-=1;
 D.skiff.rotation.z=-D.drift.x*.54;D.skiff.rotation.x=D.drift.y*.26;D.screen.visible=shield>0;
 D.distance+=pace;
 for(const o of D.rocks){
  o.position.z+=pace*1.3;o.rotation.z+=dt*.33;
  if(o.position.z>12)o.position.z=-102
 }
 for(const g of D.rings){
  const a=g.o.position,b=g.b.position;a.z+=pace;b.z+=pace;g.o.rotation.z+=dt*.57;g.b.rotation.x+=dt*.59;
  if(!g.checked&&a.z>=0){
   g.checked=true;
   if(Math.hypot(a.x-pos.x,a.y-pos.y)<3.19){
    D.passed++;wave(pos,cyan);life=Math.min(100,life+9);sparks(pos,ice,11);
    if(D.passed===5){cue('Kaia  /  There’s no air left down there.',finishChapter);return}
    line(D.passed===3?'Zevran  /  The sea. It’s turning to steam.':'Slipstream caught   ·   '+D.passed+' / 5',1.49)
   }else line('Missed it. Follow the next blue ring.',1.29)
  }
  if(!g.struck&&b.z>=-1){
   g.struck=true;
   if(Math.hypot(b.x-pos.x,b.y-pos.y)<2.41){hurt(18);sparks(pos,amber,18);if(mode!=='play')return}
  }
 }
 while(D.rings[0].b.position.z>11){
  const old=D.rings.shift();area.remove(old.o,old.b);flightGate()
 }
 const next=D.rings.find(g=>!g.checked).o.position;
 const dx6=next.x-pos.x,dy6=next.y-pos.y;
 detail=D.passed+' / 5 rings   ·   '+Math.ceil(-next.z)+' m'+(D.support?'   ·   Slow flight':'');
 task=Math.hypot(dx6,dy6)<2.87?'On course':Math.abs(dx6)>Math.abs(dy6)?(dx6>0?'D   •   Right':'A   •   Left'):(dy6>0?'W   •   Climb':'S   •   Dive')
}
function kaiaStep(dt){
 const D=sceneData;
 if(step===0){
  animateSuit(D.cass,time*4,0,true,false);animateSuit(D.zev,time*5,0,true,false);
  D.cass.userData.arms[0].rotation.x=1.33;D.zev.userData.arms[0].rotation.x=1.43;
  if(D.spar<=0){
   D.spar=.62;const p=v(0,1.46,-10);
   for(let s of [-1,1])laser(v(3.32*s,1.4,-10),p,s===1?violet:cyan,.25,.085);
   sparks(p,gold,6)
  }
  touchPoint(0,-7.42,2.59,'Q','Raise an ice wall',()=>{
   D.circle.visible=false;D.wall.visible=true;D.wall.scale.y=.03;wave(point(0,-10),cyan);
   sceneSix('clash','Kaia  /  Look up! Those aren’t our ships.')
  },'Reach the blue circle')
 }else if(step===1)fightSky(dt);
 else if(step===2)crossIce(dt);
 else if(step===3)windStep(dt);
 else if(step===4){
  D.crystals.forEach(o=>o.rotation.y+=dt*1.18);
  touchPoint(0,-9.1,2.54,'E','Open Riven’s channel',()=>sceneSix('theft','Seraphyne  /  Riven, I paid for the location of those crystals. Where are they?',4.17),'Open transmission')
 }else if(step===5){
  redZone(dt,3.8,14);if(mode!=='play')return;
  const remain=D.families.filter(f=>!f.cap.visible).sort((a,b)=>dist(pos,a.p)-dist(pos,b.p));
  const f=remain[0];
  if(f)touchPoint(f.p.x,f.p.z,2.77,'Q','Seal the air',()=>{
   f.cap.visible=true;f.ring.visible=false;D.casting=.43;D.cold=true;wave(f.p,ice);life=Math.min(100,life+9);
   if(remain.length===1){
    for(const a of D.alerts)area.remove(a.o);
    D.alerts=[];saveHere(6,'Nyra  /  The others have vanished. Kaia, get to the skiff!')
   }else line('Shelter sealed. Move to the next family.',1.9)
  },3-remain.length+' / 3 shelters   ·   R to shield')
 }else if(step===6)touchPoint(0,-22.69,2.68,'E','Board the skiff',()=>sceneSix('deck','Nyra  /  I’m the last one. You can let go now.'),'Last flight');
 else flySix(dt)
}
function beast6(x,z){
 const o=group(area,x,0,z),h=group(o,0,1.1,.95),legs=[];
 mesh(o,'rock',0x442b37,0,1.1,0,.96,.76,1.55);
 box(o,iron,0,1.45,-.34,1.79,.51,1.82);
 for(const k of [-1,1]){
  mesh(h,'gem',brass,.41*k,.45,.28,.144,.654,.129).rotation.z=-.39*k;
  box(h,ember6,.286*k,.18,.686,.41,.086,.05,true).rotation.z=k*.3;
  for(const n of [-1,1]){
   const joint=group(o,.727*k,1.125,n*.869);legs.push(joint);
   mesh(joint,'rock',0x753d36,0,-.13,0,.372,.44,.431);
   box(joint,ink,0,-.61,.119,.318,.83,.385).rotation.x=-.23;
   box(joint,iron,0,-.966,.193,.44,.25,.754);
   box(joint,red,0,-.912,.562,.35,.075,.041,true)
  }
  for(let i=0;i<3;i++)box(o,red,k*.926,1.53,-.72+.357*i,.072,.293,.112,true)
 }
 mesh(h,'rock',iron,0,.157,0,.644,.56,.739);box(h,ink,0,-.196,.428,.752,.33,.91);
 halo(h,0,-.15,.912,.223,red,false);glow(h,0,0,.854,red,1.65);
 o.userData={legs,h};return o
}
function malgrath6(x,z,scale){
 const o=links6(x,z,12),{body,head,arms}=o.userData;o.scale.setScalar(scale);
 for(let k of [-1,1]){
  mesh(head,'gem',brass,k*.227,.32,.047,.069,.287,.079).rotation.z=-k*.39;
  mesh(arms[k<0?0:1],'rock',0x77382d,0,.053,.01,.284,.281,.341);
  for(let j=0;j<3;j++)box(body,0x9c4439,k*.208,.127+j*.124,-.18,.257,.095,.14).rotation.z=.16*k;
  box(head,red,k*.083,.032,-.23,.129,.028,.032,true).rotation.z=k*.189
 }
 mesh(body,'tube',iron,0,-.025,0,.276,.19,.223);
 box(body,brass,0,.009,-.234,.146,.128,.072);
 for(const [j,leg] of o.userData.legs.entries()){
  const k=j?1:-1;leg.position.x=.212*k;leg.rotation.z=.119*k;
  const knee=o.userData.knees[j];
  mesh(knee,'rock',0x77382d,0,-.109,-.064,.194,.281,.158);
  box(knee,brass,0,-.155,-.201,.22,.043,.047);
  mesh(body,'gem',0x743132,k*.293,.006,0,.13,.247,.254).rotation.z=.15*k;
  for(let i=0;i<3;i++)mesh(arms[j],'gem',brass,k*(.091+i*.055),.284-i*.043,.039,.052,.171,.059).rotation.z=-k*.59
 }
 const core=group(body,0,.394,-.321);
 mesh(core,'tube',black,0,0,0,.214,.093,.214).rotation.x=PI/2;
 halo(core,0,0,-.066,.191,red,false);halo(core,0,0,-.072,.132,amber,false,true);
 mesh(core,'gem',red,0,0,-.081,.104,.124,.063,true);glow(core,0,0,-.128,red,.78);
 const hand=arms[1].children.find(a=>a.isGroup);
 for(const a of [...hand.children].slice(3))hand.remove(a);
 const weapon=group(hand,0,-.31,0);
 box(weapon,brass,0,0,-.359,.071,.08,2.1);
 const hammer=group(weapon,0,0,-1.176);
 box(hammer,ink,0,0,0,.622,.814,.458);
 for(let k of [-1,1]){
  box(hammer,0x703341,0,k*.354,0,.734,.23,.513);
  box(hammer,red,0,k*.374,-.274,.55,.056,.03,true)
 }
 halo(hammer,0,0,-.248,.192,amber,false);
 const plates=[[0,.402,-.475],[.438,.534,-.273],[-.438,.534,-.273]].map(([a,b,c])=>{
  const shell=group(body,a,b,c);
  mesh(shell,'rock',0x8c4330,0,0,0,.303,.324,.128);
  const hoop=halo(shell,0,.01,-.133,.203,red,false);
  const bar=box(shell,red,0,0,-.154,.071,.256,.026,true);return {shell,hoop,bar}
 });
 return {o,plates,core,hammer,weapon,hand,body,arms}
}
function bareKade(){
 const {head,body,arms}=hero.userData;
 head.clear();
 mesh(head,'sphere',0x874c36,0,.035,-.029,.206,.253,.215);
 mesh(head,'rock',0x2c2023,0,-.077,-.107,.21,.16,.179);
 for(const part of [...body.children])if(part.isMesh)body.remove(part);
 body.scale.x=1.03;
 mesh(body,'tube',0x322831,0,.075,0,.287,.22,.23);
 for(let i=0;i<3;i++)box(body,0x69565a,0,.06+i*.13,.24,.36,.05,.04);
 mesh(body,'cone',0x292d38,0,.301,0,.433,.634,.289).rotation.z=PI;
 box(body,edge,0,.312,.277,.061,.528,.054);
 for(let s of [-1,1]){
  const arm=arms[s===1?1:0];
  mesh(arm,'sphere',0x292d38,0,-.076,.031,.214,.247,.211);
  for(const c of [...arm.children])if(c.isMesh&&c.position.y>-.06)c.material=material(0x222b38);
  const hand=arm.children.find(c=>c.isGroup);
  for(const a of [...hand.children].slice(3))hand.remove(a);
  mesh(hand,'tube',0x874c36,0,-.18,0,.151,.334,.15)
 }
}
function squadSix(x,z,kind){
 const o=kind==='beast'?beast6(x,z):links6(x,z,12,0);
 if(kind==='guard'){o.scale.setScalar(1.13);o.userData.arms[1].rotation.x=.938}
 const base=group(o,0,kind==='guard'?2.8:2.51,0);
 box(base,black,0,0,0,2.18,.19,.047,true);
 const hpbar=box(base,red,0,0,.046,2.07,.087,.029,true);
 const hp=kind==='guard'?5:9;
 sceneData.pack.push({o,hp,max:hp,kind,hpbar,home:x,start:point(x,z),time:rng()*4,attack:0,charge:0})
}
function fragment6(x,z,y,w,d,amount,phase){
 const o=group(area,x,y,z);
 box(o,0x515060,0,-.31,0,w,.59,d);
 mesh(o,'rock',0x51384b,0,-1.93,0,w*.62,1.85,d*.61);
 mesh(o,'gem',0x463854,.15,-2.45,.21,w*.41,3.14,d*.39);
 for(let k of [-1,1]){
  box(o,brass,k*(w/2-.167),-.1,0,.33,.36,d);
  box(o,cyan,k*(w/2-.38),.069,0,.074,.079,d,true);
  box(o,iron,0,-.031,k*(d/2-.21),w,.176,.36);
  for(let i=0;i<3;i++)box(o,amber,k*(w/2-.13),-.25,-2+i*1.94,.33,.16,.65,true)
 }
 const floor6={x,z,w,d,y};floors.push(floor6);
 const f={o,x,z,y,w,d,amount,phase,floor6};sceneData.slabs.push(f);return f
}
function fragmentPad(f,offset=0){
 const o=group(f.o,0,.078,offset);halo(o,0,0,0,1.29,cyan);halo(o,0,.03,0,.94,white,true,true);
 for(let j=0;j<2;j++)for(let s of [-1,1])box(o,cyan,s*.25,.05,j*.45-.33,.1,.046,.68,true).rotation.y=.85*s;
 glow(o,0,.31,0,cyan,1.63);return o
}
function buildFragments(){
 const D=sceneData;zone=48+step;D.slabs=[];D.jump6=null;D.hammerTime=2;D.count=0;
 horizon6(false);
 if(step<7){dariusModel();D.gun.visible=true}else bareKade();
 if(step===0||step===1||step===3){
  embankment(0,-9,21,27,false);
  for(let s of [-1,1]){
   for(let i=0;i<3;i++){
    const o=A(iron,9*s,1.21,-i*6.7,1.33,4+rng()*4,1.34);
    o.rotation.z=s*(.2+rng()*.65);
    blaze(s*8.6,.08,-2-i*6.5,.74)
   }
  }
  D.cable=terminal(-6.42,-2,cyan);
  if(step===0){
   D.wreck=beast6(0,-10);D.wreck.rotation.z=.99;D.wreck.position.y=-.47;
   mesh(area,'gem',amber,0,.99,-9.06,.22,.35,.22,true);glow(area,0,.99,-9,amber,1.69);
   litPool(0,-8.23,gold);line('Darius  /  There. Pull the cover back.')
  }else{
   D.stage=0;D.nextFlight=0;nextSquad();
   if(step===3){
    D.cable.position.x=0;D.cable.position.z=-18;
    lightLine(area,v(0,.94,-18),v(-10,2,-31),cyan,.12);
    line('Cassian  /  Don’t let them cut our line!',3.17)
   }else line('Darius  /  I’ve got the beasts. Stay off the red lanes.',3.4)
  }
  memory(6.24,-6.31)
 }else if(step===2){
  D.cables=[];D.current=0;D.waiting=false;
  [[0,0,0,0],[-3.3,-12,1.1,1.71],[3.64,-24,2.1,1.82],[0,-36,.6,1.31]].forEach(([x,z,y,a],i)=>{
   const f=fragment6(x,z,y,8.62,8.2,a,i*1.73);
   f.pad=fragmentPad(f,-2.12);f.pad.visible=i<3;
   const peg=group(f.o,0,0,.43);box(peg,iron,0,.57,0,.74,1.18,.64);f.lamp=halo(peg,0,1.18,0,.48,i?amber:mint);
   f.peg=peg
  });
  line('Kaia  /  Jump from the blue marks. I’ll keep the fragments close.',3.72)
 }else{
  buildTitan()
 }
}
function nextSquad(){
 const D=sceneData;D.stage++;
 if(step===1){
  squadSix(-3.87,-12,'beast');squadSix(3.68,-14,'guard');squadSix(0,-20,'guard')
 }else if(D.stage===1){
  squadSix(-5.4,-14,'guard');squadSix(5.4,-14,'guard');squadSix(0,-12,'beast')
 }else{
  squadSix(-4.15,-16,'beast');squadSix(4.15,-18,'beast')
 }
}
function energy6(from,to,c,powerShot){
 hero.rotation.y=Math.atan2(pos.x-to.x,pos.z-to.z);
 const a=from.clone().add(v(.52,1.3,-1.64).applyAxisAngle(v(0,1,0),hero.rotation.y));
 laser(a,to,c,.14,powerShot?.274:.089);sparks(to,c,powerShot?16:4);
 shot=.22;shake=powerShot?.25:.068;if(powerShot)power=3.8
}
function gunSix(heavy=false){
 const D=sceneData;if(finish||D.cinema||D.jump6||heavy&&power>0||!heavy&&shot>0)return;
 if(step===1||step===3){
  const t=firstThreat();if(!t)return;
  const p=t.o.position.clone().add(v(0,1.25,0));
  energy6(pos,p,heavy?plasma:cyan,heavy);
  t.hp=Math.max(0,t.hp-(heavy?5:1));t.hpbar.scale.x=2.07*t.hp/t.max;
  if(t.hp===0){
   if(t.lane)area.remove(t.lane);
   area.remove(t.o);sparks(p,ember6,20);wave(t.o.position,red);life=Math.min(100,life+9)
  }
 }else if(step>=4&&step<=6){
  if(!D.exposed){if(heavy&&subTime<.3)line('Armour sealed. Wait for a gold plate.',1.44);return}
  const a=D.titan.plates[step-4],p=a.shell.getWorldPosition(v());
  energy6(pos,p,heavy?gold:cyan,heavy);
  D.hp=Math.max(0,D.hp-(heavy?5:1));
  a.shell.scale.setScalar(heavy?1.4:1.15);
  if(!D.hp){
   a.shell.visible=false;D.exposed=false;wave(p,amber);sparks(p,ember6,28);
   clearHammer6();sceneSix(step===4?'split':step===5?'crack':'strip',step===4?'Malgrath  /  Then fight without ground beneath you.':step===5?'Kaia  /  One more plate. Get to the other side!':'Darius  /  Reactor exposed. I have to reach it by hand.')
  }
 }
}
function fightBeasts(dt){
 const D=sceneData;
 D.pack=D.pack.filter(t=>t.hp>0);
 if(!D.pack.length){
  if(step===3&&D.stage===1){
   if(!D.nextFlight){D.nextFlight=1.83;line('Cassian  /  Two more on your flank!',1.6)}
   D.nextFlight-=dt;if(D.nextFlight<=0)nextSquad()
  }else cue(step===1?'Kaia  /  The first fragment is in reach.':'Cassian  /  The cable is holding. You’re clear!',()=>briefing(step+1));
  return
 }
 detail=(step===3?'Wave '+D.stage+' / 2   ·   ':'')+D.pack.length+' hostiles';
 let threat=false;
 for(const t of D.pack){
  const p=t.o.position; t.time+=dt;
  if(t.kind==='guard'){
   p.x=t.home+sin(t.time*1.26)*2.33;
   t.o.rotation.y=Math.atan2(p.x-pos.x,p.z-pos.z);animateSuit(t.o,t.time*6,.37,true,false)
  }else{
   const running=t.charge>0;
   t.o.userData.legs.forEach((a,i)=>a.rotation.x=sin(t.time*11+i*PI/2)*(running?.7:.17));
   t.o.userData.h.position.y=1.12+.1*sin(t.time*6);
   t.attack-=dt;
   if(running){
    t.charge-=dt;p.lerpVectors(t.start,t.end,clamp(1-t.charge/.81,0,1));
    if(dist(pos,p)<2.14&&pos.y<1.14)hurt(15);
    if(t.charge<=0){t.attack=2.19;t.start.copy(p)}
   }else if(t.lane){
    threat=true;
    if(t.attack<=0){area.remove(t.lane);t.lane=null;t.charge=.81}
   }else if(t.attack<=0){
    t.end=point(clamp(pos.x,-8,8),p.z<-7?2.7:-17);
    const axis=t.end.clone().sub(p),mid=p.clone().lerp(t.end,.5);
    t.lane=A(ember6,mid.x,.155,mid.z,3.18,.046,axis.length(),true,.49);
    t.o.rotation.y=t.lane.rotation.y=Math.atan2(axis.x,axis.z);t.attack=1.9
   }
  }
  if(mode!=='play')return
 }
 redZone(dt,3.39,12);
 if(threat&&shield<=0)task='C   •   Dodge the charge     /     R   •   Shield';
 if(mode==='play'&&(keys.has('KeyJ')||keys.has('Mouse')))gunSix()
}
function buildTitan(){
 const D=sceneData;
 D.titan=malgrath6(0,step<7?-14:-19,3.46);
 const M=D.titan;
 D.hp=step===4?11:13;D.maxHP=D.hp;D.exposed=false;D.high=false;
 M.plates.forEach((p,i)=>p.shell.visible=i>=step-4);
 D.breakers=[];
 if(step<=6){
  const base=fragment6(0,-2,0,13,14,0,0);
  if(step===4){
   for(const s of [-1,1]){
    const a=fragment6(s*10,-2,0,6.9,14,0,0);D.breakers.push(a);
    for(let i=0;i<3;i++)mesh(a.o,'rock',iron,s,0,-4+4*i,1.13,1.26,1.41)
   }
   line('Malgrath  /  I’ve been carrying a piece of your world. Do you recognise it?',4)
  }else{
   const dir=step===5?-1:1;
   D.lift=fragmentPad(base,-2.42);D.lift.position.x=dir*4.1;
   for(let i=0;i<4;i++)mesh(D.lift,'gem',ice,1.32*sin(PI*i/2),.63,1.32*cos(PI*i/2),.09,.57,.09,true);
   D.highRock=fragment6(dir*7.97,-10.3,3.92,6.42,6.72,1.08,1.53);
   line('Kaia  /  A gravity surge. Take the blue pad on your '+(dir<0?'left.':'right.'),3)
  }
  fragment6(0,-15.11,0,8,7,0,0)
 }else{
  embankment(0,-8,8.1,26,false);
  for(let j=0;j<5;j++){
   for(let s of [-1,1])blaze(4.16*s,0,-j*4,.71);
   A(red,0,.051,-4*j,7.2,.02,.061,true,.7)
  }
  M.body.rotation.x=-.59;M.o.position.y=-1.11;M.weapon.visible=false;
  if(step===7){
   litPool(0,-15.33,amber,1.6);D.rest=.46;
   line('Kaia  /  Your armour’s gone. Jump when the red wave reaches you!',3.81)
  }else{
   pos.z=-15.24;D.angle=0;D.cool=0;
   D.heirs=[15,13,14].map((id,i)=>{
    const a=links6((i-1)*9,-26,id);a.scale.setScalar(2.48);a.position.y=i===1?7:4.61;
    spectral(a,blood6,.54);a.visible=false;return a
   });
   line('Darius  /  Three contacts. One at a time.',2.48)
  }
 }
}
function slideSix(dt){
 const D=sceneData;
 for(const f of D.slabs){
  if(!f.amount)continue;
  const x=f.x+sin(time*1.14+f.phase)*f.amount;
  if(!D.jump6&&(step===2?D.slabs[D.current]===f:D.high))pos.x+=x-f.floor6.x;
  f.floor6.x=f.o.position.x=x
 }
 if(step===2)D.cables.forEach((line,i)=>{
  const a=D.slabs[i].o.position.clone().add(v(0,1.21,.43)),b=D.slabs[i+1].o.position.clone().add(v(0,1.21,.43));
  line.position.copy(a).lerp(b,.5);line.scale.z=a.distanceTo(b);line.lookAt(b)
 });
 if(!D.jump6)return false;
 const j=D.jump6;j.t=clamp(j.t+dt/.99,0,1);
 const q=j.target.o.position.clone();q.z+=step===2?1.35:0;
 pos.lerpVectors(j.start,q,j.t);pos.y+=sin(PI*j.t)*(step===2?3.51:4.37);
 hero.rotation.y=Math.atan2(j.start.x-q.x,j.start.z-q.z);
 inv=.46;if(rng()>.42)sparks(pos,cyan,1);
 if(j.t>=1){
  grounded=true;vy=air=0;lastSafe.copy(pos);D.jump6=null;wave(pos,cyan);hero.rotation.y=0;
  if(step===2){D.current++;D.waiting=true}
  else{D.high=true;for(const a of D.alerts)area.remove(a.o);D.alerts=[];D.hammerTime=5.12;D.exposed=true;clearHammer6();line('Darius  /  I have a clear shot.',1.55)}
 }
 return true
}
function launchSix(f){
 const D=sceneData;if(D.jump6)return;
 D.jump6={start:pos.clone(),target:f,t:0};speed=0;grounded=false;roll=0;
 wave(pos,cyan)
}
function tetherSix(){
 const D=sceneData,f=D.slabs[D.current],p=f.o.position;
 if(D.waiting){
  touchPoint(p.x,p.z+.43,3,'E','Secure return cable',()=>{
   D.waiting=false;f.lamp.material=material(mint,true);wave(pos,mint);
   D.cables.push(A(cyan,0,0,0,.063,.063,.03,true));
   if(D.current===3)cue('Darius  /  Pull that line tight.',()=>briefing(3));
   else line('Cable secured   ·   '+D.current+' / 3',1.48)
  },'Landing '+D.current+' / 3',f.y)
 }else if(D.current<3){
  touchPoint(p.x,p.z-2.12,2.32,'Space','Leap to the next fragment',()=>launchSix(D.slabs[D.current+1]),D.current+' / 3 cables secured',f.y)
 }
}
function clearHammer6(){
 const D=sceneData;
 if(D.warning){area.remove(D.warning);D.warning=null}
 D.titan.arms[1].rotation.x=0
}
function hammerSix(dt){
 const D=sceneData,M=D.titan,p=M.plates[step-4],open=step===4||D.high;
 M.body.position.y=.941+.017*sin(time*2.61);
 M.o.rotation.y=PI+Math.atan2(pos.x,pos.z-M.o.position.z)*.62;
 if(!open){
  const a=D.lift.getWorldPosition(v());
  touchPoint(a.x,a.z,2.45,'Space','Ride the gravity surge',()=>launchSix(D.highRock),'Reach the blue pad');
  redZone(dt,4.83,12);if(mode!=='play')return
 }else{
  D.hammerTime-=dt;
  if(D.exposed){
   task='Hold J   •   Fire     /     Q   •   Heavy round';
   detail='Armour open   ·   '+Math.ceil(D.hammerTime)+' s';
   M.arms[1].rotation.x=.54-.46*clamp((D.hammerTime-4.28)*1.31,0,1);
   if(D.hammerTime<=0){D.exposed=false;D.hammerTime=2.35}
  }
  if(!D.exposed){
   if(!D.warning){
    D.warning=groupBlast(pos.x,pos.z);D.warning.position.y=pos.y+.13;
    D.titan.arms[0].rotation.x=.84
   }
   M.arms[1].rotation.x=clamp(2.58-D.hammerTime*.91,.25,2.23);
   D.warning.children[2].scale.setScalar(Math.max(.04,D.hammerTime*1.19));
   task='Move out of red     /     R   •   Shield';
   if(D.hammerTime<=0){
    const a=D.warning.position;
    if(dist(pos,a)<2.83&&pos.y<a.y+1.27)hurt(16);
    if(mode!=='play')return;
    sparks(a,ember6,24);wave(a,red);wave(point(0,-14),red,true);shake=.344;
    M.arms[0].rotation.x=.24;clearHammer6();D.exposed=true;D.hammerTime=5.1
   }
  }
 }
 // Swing the head of the hammer outside the firing line while a plate is open.
 const raised=D.warning?clamp((2.38-D.hammerTime)*1.35,0,1):0;
 M.hand.rotation.x=.09;
 M.weapon.rotation.set(-.97+raised*1.17,-1.46+raised*1.14,0,'YXZ');
 M.arms[1].rotation.z=.42-.3*raised;
 const m=material(D.exposed?plasma:red,true);
 p.hoop.material=p.bar.material=m;
 p.hoop.scale.setScalar(.22+.026*sin(time*6));
 p.shell.scale.lerp(v(1,1,1),1-Math.exp(-dt*10));
 if(keys.has('KeyJ')||keys.has('Mouse'))gunSix()
}
const arcsSix=[55,208,118];
function alignedSix(){
 const D=sceneData;return (D.angle-arcsSix[D.count]+360)%360<=102-D.count*12
}
function lockSix(){
 const D=sceneData;
 if(mode!=='play'||level!==12||step!==8||D.cinema||D.cool>0||finish)return;
 if(!alignedSix()){line('Wait for the needle to enter the gold arc.',1.39);D.cool=.22;return}
 D.count++;D.cool=.42;wave(pos,amber);sparks(D.titan.core.getWorldPosition(v()),amber,15);
 if(D.count===3){
  sceneSix('inherit','Darius  /  Safety’s off. Pull!',2.38);shake=.49;
  D.burst=D.titan.core.getWorldPosition(v());
  return
 }
 line(D.count===1?'First contact closed.':'Two locked. One left.',1.43)
}
$('lock6').onclick=lockSix;
function kadeStep(dt){
 const D=sceneData;
 if(slideSix(dt))return;
 if(step===0)touchPoint(0,-8.23,2.58,'E','Inspect the beast’s reactor',()=>{
  D.reactor=halo(area,0,.94,-9.11,.77,amber,false);
  glow(area,0,.91,-9.01,amber,3.3);
  sceneSix('inspect','Darius  /  Solkar steel. That’s my shutdown circuit.',3.14)
 },'Scan the wreck');
 else if(step===1||step===3)fightBeasts(dt);
 else if(step===2)tetherSix();
 else if(step<=6)hammerSix(dt);
 else if(step===7){
  D.rest-=dt;
  if(D.rest<=0){D.rest=2.45;wave(point(0,-18),red,true);shake=.19}
  touchPoint(0,-15.33,2.39,'E','Reach the reactor',()=>briefing(8),'Space to jump   ·   C to dodge')
 }else{
  D.cool-=dt;D.angle=(D.angle+dt*(103+D.count*24)*(D.support?.5:1))%360;
  detail=D.support?'Precision assist on':'Three manual contacts';
  task=''
 }
}
function cinemaSix(dt){
 const D=sceneData,t=D.elapsed+=dt,at=n=>t>=n&&t-dt<n,unit=(a,b)=>clamp((t-a)/(b-a),0,1);
 if(D.cinema==='clash'){
  D.wall.scale.y=.03+unit(0,.65);
  D.cass.rotation.y=-1.57*(1-unit(.6,2.1));D.zev.rotation.y=-D.cass.rotation.y;
  D.flotilla.forEach(o=>o.position.z+=dt*6);
  if(at(1.72))line('Zevran  /  Malgrath. Cassian, take the left.',2.68);
  if(at(4.45))line('Cassian  /  On your mark.',1.95);
  if(t>6.38)briefing(1)
 }else if(D.cinema==='theft'){
  if(at(4.24))line('Riven  /  You said you’d bring my family back.',3.25);
  if(at(7.62)){D.cut.visible=true;D.hunter.visible=true;wave(D.hunter.position,violet);line('Lyra  /  Behind you!',1.88)}
  if(t>7.61){
   D.hunter.userData.arms[1].rotation.x=1.37;
   D.crystals.forEach((o,i)=>{
    o.position.lerpVectors(v(1.83+i*1.97,1.67,-11),v(.11+.53*i,1.44,-11.28),unit(7.65,9.14));
    o.rotation.y+=dt*5;o.visible=t<10.4
   });
   if(at(9.53))line('Varkon  /  Space and Time. That makes three for Vaelith.',3.62);
   if(at(10.4)){D.cut.visible=D.hunter.visible=false;sparks(D.hunter.position,violet,22)}
   if(at(13.21))line('Atlas-9  /  The core is shrinking. He’s crushing Aetheris.',3.43)
  }
  if(t>=16.7)briefing(5)
 }else if(D.cinema==='deck'){
  D.pilot.position.z-=dt*1.49;animateSuit(D.pilot,t*9,1,false,false);
  if(at(2.14))wave(pos,cyan);if(t>3.58)briefing(7)
 }else if(D.cinema==='inspect'){
  D.reactor.rotation.z=t*2;
  if(at(3.2))line('Darius  /  The same one’s in his chest. If I get close enough, I can overload it.',4.4);
  if(t>7.71)briefing(1)
 }else if(D.cinema==='inherit'){
  const k=unit(.62,2.1);
  D.titan.o.rotation.x=-k*1.35;D.titan.o.position.y=-1.11-k*1.84;
  D.titan.o.scale.setScalar(3.46*(1-unit(1.81,3.34)));
  if(at(1.96)){sparks(D.burst,red,37);line('Kaia  /  Darius, get away from him!',2.56)}
  if(t>=2)D.heirs.forEach((o,i)=>{
   o.visible=true;
   const end=o.position.clone().add(v(0,3,0)),f=unit(2,4.46);
   const to=D.burst.clone().lerp(end,f);to.y+=sin(PI*f)*2;
   if(t<5.7){
    const bend=D.burst.clone().lerp(to,.5);
    bend.x+=sin(3*t+i*2)*.82*f;bend.z+=cos(4*t+i)*.79*f;
    laser(D.burst,bend,blood6,.128,.238);laser(bend,to,blood6,.128,.238);
    laser(D.burst,bend,red,.075,.133);laser(bend,to,red,.075,.133)
   }
   if(t<6.12&&sin(t*21+i)>.63)sparks(to,rose,2)
  });
  if(at(4.6))line('Atlas-9  /  Transfer detected. Three recipients.',2.86);
  if(t>7.53)finishChapter()
 }else{
  D.titan.body.rotation.x=-.38*unit(0,1.46);
  if(D.cinema==='split'){
   D.breakers.forEach((a,i)=>{
    a.o.position.x+=(i?1:-1)*dt*2.51;a.o.position.y-=dt*t*2.53;a.o.rotation.z+=(i?-1:1)*dt*.78
   });
   if(at(.73)){wave(point(0,-11),red);shake=.54}
  }
  if(D.cinema==='strip'){
   if(at(1.44)){
    sparks(pos.clone().add(v(0,1,0)),ember6,24);
    D.gun.visible=false;
    for(let s of [-1,1]){
     const node=B('rock',iron,pos.x+s*.5,pos.y+1.4,pos.z,.32,.42,.25);
     fx.push({kind:'spark',node,vel:v(3*s,4,-1),life:1.1})
    }
   }
   if(at(2.36))line('Kaia  /  Your suit won’t make it.',2);
   if(at(4.5))line('Darius  /  Then I’ll leave it here.',2.22)
  }
  if(t>(D.cinema==='strip'?6.8:3.56))briefing(step+1)
 }
}
function stepSix(dt){
 const D=sceneData;D.fireTime-=dt;D.casting-=dt;D.spar-=dt;
 D.flames.forEach(({s,o},i)=>o.scale.set(s,s*(1+.16*sin(time*9+i)+.1*cos(time*15+i)),s));
 D.sway.forEach(({o,y},i)=>{o.position.y=y+sin(time*.66+i)*1.04;o.rotation.y+=dt*.06});
 D.windmills.forEach(o=>o.rotation.z+=dt*.38);
 D.flotilla.forEach((o,i)=>{o.position.y=4+(i%3)*1.21+.52*sin(time+i)});
 if(D.cinema)cinemaSix(dt);else if(level===11)kaiaStep(dt);else kadeStep(dt)
}
function keySix(code){
 const D=sceneData;
 if(D.jump6)return;
 if(level===12&&step===8){if(code==='Space')lockSix();return}
 if(level===11&&step===3)return;
 if(code==='KeyR'&&!(level===12&&step===7)){useShield();return}
 if(level===11&&step===7)return;
 if(interact&&(code==='Key'+btn||btn==='Space'&&code==='Space')){const fn=interact;interact=null;fn();return}
 if(code==='KeyC'&&roll<=-.41){roll=.35;inv=.63;if(!speed){dx=pos.x>0?-1:1;dz=0}}
 if(code==='Space')leap();
 if(level===11&&step===1&&code==='KeyQ')skyShot(true);
 if(level===12&&[1,3,4,5,6].includes(step)&&code==='KeyQ')gunSix(true)
}
function poseSix(){
 const D=sceneData,{arms}=hero.userData;
 if(level===11){
  D.hair.rotation.x=-.1-.23*Math.min(1,speed/5)-.074*sin(time*6);
  D.hair.rotation.z=.083*sin(time*3);
  if(step===3||D.cinema==='clash'){
   for(let i=0;i<2;i++){arms[i].rotation.x=1.53+.29*sin(time*3+i);arms[i].rotation.z=i?.87:-.87}
  }else if(D.casting>0)arms[D.cold?0:1].rotation.x=1.44
 }else if(D.gun&&D.gun.visible){
  arms[1].rotation.x=1.26;arms[0].rotation.x=.98;D.gun.position.z=-.56+Math.max(0,shot)*.57
 }else if(step===8){
  arms[1].rotation.x=1.64+.19*sin(time*6);arms[0].rotation.x=1.31
 }
}
function cameraSix(dt,snap){
 const D=sceneData,t=D.elapsed,c=D.cinema;
 const deep=innerWidth<innerHeight?1.41:1;
 let eye,look;
 if(c==='clash'){eye=v(5-t*1.37,2.13+t*.36,-10+8.6*deep);look=v(0,1.93,-11)}
 else if(c==='theft'){eye=v(4.45-t*.5,2.5,-11+6.21*deep);look=v(.54,1.31,-11)}
 else if(c==='deck'){eye=v(-5.61,2+t,-20);look=v(1,1.75,-26)}
 else if(c==='inspect'){eye=v(3.82-.71*t,2.16,-7.15);look=v(0,.89,-9.64)}
 else if(c==='inherit'){eye=v(4.15-t*.44,2.27+t*.53,-13+t*1.11*deep);look=v(0,2.67+t*.54,-20)}
 else if(c){eye=v(5.1-t*1.69,4.29+t*.57,4.72*deep);look=v(0,2.9,-10)}
 else if(level===11&&step===7){
  eye=v(pos.x*.84,pos.y+1.93,7.4);look=v(pos.x*.85,pos.y,-14)
 }else if(level===11){
  eye=v(5.72*sin(time*.12),3.8,8.5);look=v(0,2.41,-9)
 }else if(step===8){
  eye=v(1.71,2.14,-12.36);look=v(0,2.25,-18.45)
 }else if(step===2){
  eye=v(pos.x*.81,6.21+pos.y*.75,pos.z+6.1*deep);
  look=v(pos.x*.73,1.12+pos.y*.85,pos.z-4)
 }else{
  const h=step===7?3.36:4.48;
  eye=v(pos.x*1.08+1.17,h+pos.y*.95,pos.z+6.43*deep);
  look=v(pos.x*.46,2.28+pos.y*.8,pos.z-5.42)
 }
 cam.position.lerp(eye,snap?1:1-Math.exp(-dt*7));
 if(shake>0)cam.position.y+=sin(time*79)*shake*.22;
 cam.lookAt(look);cam.updateMatrixWorld()
}
function hudSix(){
 const D=sceneData;
 if(D.cinema)return;
 const guard6='R   '+(shield>0?'Shield up':guard>0?Math.ceil(guard)+'s':'Shield');
 if(level===11){
  txt('power','Q   Ice     ·     J   Fire     ·     '+guard6);
  if(finish){txt('tip','');return}
  if(step===1)txt('tip','WASD   Move    ·    C   Dodge    ·    H   Hint');
  if(step===3){
   $('balance6').hidden=false;
   txt('wind6',D.temp<.33?'Too cold':D.temp>.67?'Too hot':'Pressure stable');
   $('mercury6').style.left=D.temp*100+'%';$('escape6').style.width=D.secured*100/16.5+'%';
   txt('power','Q   Cool     ·     J   Heat');txt('tip','Hold the white line in green    ·    H   Calm wind')
  }
  if(step===7){
   txt('power',guard6);txt('tip','W S   Climb / Dive    ·    A D   Steer    ·    H   Slow flight')
  }
 }else{
  txt('power',step<7?'Q   Heavy round'+(power>0?'   '+Math.ceil(power)+'s':'')+'     ·     '+guard6:'Suit offline');
  if(finish){txt('tip','');return}
  if([1,3,4,5,6].includes(step))txt('tip','WASD   Move    ·    J   Fire    ·    C   Dodge    ·    H   Hint');
  if(step===2||step===5||step===6)txt('tip','WASD   Move    ·    Space   Launch    ·    H   Hint');
  if(step>=4&&step<=6){
   $('enemy').hidden=false;
   txt('foeName','Malgrath   ·   Plate '+(step-3)+' / 3   ·   '+(D.exposed?'Exposed':'Sealed'));
   $('foeHP').style.width=D.hp*100/D.maxHP+'%';
   if(D.exposed){$('aim').hidden=!project($('aim'),D.titan.plates[step-4].shell.getWorldPosition(v()),0);txt('aim',' ')}
  }
  if(step===8){
   $('clutch6').hidden=false;const inside=alignedSix();
   $('wheel6').style.setProperty('--offset',arcsSix[D.count]+'deg');$('wheel6').style.setProperty('--sweep',(102-D.count*12)+'deg');
   $('needle6').style.transform='rotate('+D.angle+'deg)';
   txt('contact6','Contact '+(D.count+1)+' / 3');txt('ready6',inside?'Lock now':'Wait');
   $('lock6').classList.toggle('on',inside);txt('tip','Space   Lock    ·    H   Slow needle')
  }
 }
 if(D.pack.length){
  const a=firstThreat();
  if(a){$('aim').hidden=!project($('aim'),a.o.position,level===11?0:1.26);txt('aim',' ')}
 }
}

// Release 7 • The observatory and the first sanctuary
const pearl7=0xe6dbc2,night7=0x18233b,sky7=0x55dddd,lilac7=0xbfa3ff;
function initSeven(){
 const d=sceneData;board7=null;
 Object.assign(d,{phys:'walk',assist:0,cinema:false,clock:0,pools:[],drift:[],rings:[],rain:[],guards:[],cursor:0,scanned:0,blade:0,hand:0,cool:0,stasis:0,boost:false,trip:null,record:0});
 zone=(level===13?60:70)+step;pos.set(0,0,1);
 if(level===13){detective7(hero);veyra7(d)}else{blades7(hero);ruins7(d)}
}
function film7(scene,script7,duration){
 const d=sceneData;d.cinema=scene;d.lines=script7;d.frame=-1;d.clock=0;d.duration=duration;
 stop();speed=0;roll=-1;inv=duration+.4;
 for(const f of fx)if(f.kind==='wave')f.hit=false;
 movie7(0)
}
function resolveSeven(k){
 const d=sceneData;
 if(k==='proof'){
  d.echo.visible=true;
  film7('paper',[[0,'Elara  /  The cut is fresh. She’d already lived through this morning.'],[3.95,'Elara  /  I sent the book back. And I left a list of places where we got lucky.'],[8.1,'Cassian  /  There’s a receiver on the east tower. Try the old maintenance gantry.']],12.26)
 }else if(k==='route'){
  film7('array',[[0,'Elara  /  Same transmitter. Someone opened each door from here.'],[3.8,'Cassian  /  The west observatory? That place has been empty for years.']],7.88)
 }else if(k==='stars'){
  film7('answer',[[0,'Vaelith  /  You used to bring this puzzle to bed.'],[3,'Elara  /  I never told anyone that.'],[5.68,'Vaelith  /  In a moment you’ll draw your pistol. You’ll fire on the fourth beat.']],10.24)
 }else if(k==='stones'){
  d.stones.forEach((o,i)=>{o.position.y=2.14;o.material=material(gold,true);wave(o.position,amber)});
  film7('stone',[[0,'Zevran  /  Kaia, these stones are singing.'],[2.68,'Kaia  /  That’s the tune you hum when you’re trying to pick a lock.']],6.56)
 }
}
function detective7(o){
 const {body,head,arms}=o.userData;
 mesh(head,'rock',0x181723,0,.085,.115,.236,.246,.183);
 for(const s of [-1,1]){
  mesh(head,'gem',ink,.184*s,-.043,.063,.081,.283,.164);
  box(body,brass,.242*s,.432,.212,.046,.292,.057).rotation.z=-s*.45;
  mesh(body,'gem',night7,.192*s,-.311,.238,.214,.538,.095).rotation.z=s*.21
 }
 box(body,0x212435,0,.39,.216,.372,.36,.118);
 box(body,brass,0,.465,.288,.21,.057,.054);
 const palm=arms[0].children.find(c=>c.isGroup);
 halo(palm,0,-.22,0,.157,amber);glow(palm,0,-.23,0,amber,.63);
 return o
}
function blades7(o){
 const {body,head,arms}=o.userData;
 const scarf=group(body,-.21,.6,.25);
 mesh(body,'tube',0xa43228,0,.649,0,.284,.114,.25);
 mesh(scarf,'gem',0xae2923,0,-.29,.125,.116,.53,.053).rotation.x=-.34;
 mesh(scarf,'gem',0x843133,-.146,-.22,.065,.109,.41,.044).rotation.z=-.35;
 mesh(head,'rock',0x2c211f,0,.189,.084,.218,.15,.224);
 for(let i=0;i<2;i++){
  const hand=arms[i].children.find(c=>c.isGroup);
  for(const a of [...hand.children].slice(3))hand.remove(a);
  const blade=group(hand,0,-.35,0);
  blade.rotation.x=.42;blade.rotation.y=i?-.24:.24;
  mesh(blade,'tube',brass,0,0,0,.061,.52,.061).rotation.x=PI/2;
  box(blade,brass,0,0,-.241,.34,.084,.08);
  mesh(blade,'gem',violet,0,0,-.87,.091,.093,.74,true);
  mesh(blade,'gem',white,0,.017,-.91,.044,.058,.706,true);
  glow(blade,0,0,-.757,violet,.86)
 }
 o.userData.scarf=scarf;return o
}
function father7(x,z){
 const o=links6(x,z,15),{body,head}=o.userData;o.scale.setScalar(1.35);
 head.clear();
 mesh(head,'sphere',0xaf8063,0,.03,0,.207,.25,.211);
 mesh(head,'rock',0xa9a9b0,0,.137,.097,.235,.205,.222);
 mesh(head,'rock',0x97949a,0,-.135,-.106,.176,.115,.117);
 mesh(head,'gem',0x989497,0,-.081,.19,.179,.316,.153);
 for(const k of [-1,1]){
  box(head,gold,k*.084,.047,-.195,.061,.014,.018,true);
  mesh(body,'gem',0x151426,k*.21,-.134,.288,.31,.827,.119).rotation.z=k*.21;
  for(let i=0;i<4;i++)box(body,brass,k*(.215-.03*i),.475-i*.075,-.224,.24,.029,.068).rotation.z=k*.5
 }
 const circ=group(head,0,0,.352);
 for(let i=0;i<18;i++){
  if(i===2||i===13)continue;
  const j=group(circ);j.rotation.z=i*PI/9;
  box(j,i%2?brass:plasma,0,.472,0,.126,.033,.037,true)
 }
 sceneData.rings.push(circ);return o
}
function dial7(x,y,z,r,c){
 const o=group(area,x,y,z);
 halo(o,0,0,0,r,brass,false);halo(o,0,0,0,r*.914,c,false,true);
 halo(o,0,0,.011,r*.54,brass,false,true);
 for(let i=0;i<16;i++){
  const a=group(o);a.rotation.z=i*PI/8;
  box(a,c,0,r*.79,0,r*.014,r*(i%4?.069:.18),.079,true);
  if(i%4===0)mesh(a,'gem',c,0,r*.55,0,.06*r,.09*r,.047*r,true)
 }
 sceneData.rings.push(o);return o
}
function trace7(x,z,kind,msg){
 const d=sceneData;
 const ring=litPool(x,z,level===13?gold:lilac7,1.48);
 d.pools.push({x,z,kind,msg,ring,done:false})
}
function table7(x,z,book){
 A(0x2b2830,x,1.024,z,3.76,.185,1.51);A(brass,x,1.076,z+.759,3.79,.039,.066);
 for(let s of [-1,1])A(iron,x+s*1.41,.483,z,.33,1,1.14);
 if(book){
  for(const s of [-1,1]){
   A(0x6f3630,x+s*.34,1.146,z,.695,.039,1.04);
   A(pearl7,x+s*.326,1.21,z,.633,.114,.98).rotation.z=s*.06;
   for(let i=0;i<6;i++)A(ink,x+s*.321,1.29,z-.32+.112*i,.31+rng()*.17,.01,.017)
  }
  A(red,x+.037,1.288,z+.24,.053,.009,.68);
  glow(area,x,1.43,z,amber,2.61)
 }
 obstacle(x,z,3.7,1.28,1.1)
}
function telescope7(x,z){
 const o=group(area,x,3.26,z);
 B('tube',iron,x,1.61,z,.51,3.22,.51);
 B('tube',brass,x,.249,z,1.49,.51,1.49);
 o.rotation.x=.41;o.rotation.y=-.51;
 mesh(o,'tube',0xa57336,0,0,-1.17,.638,7.42,.638).rotation.x=PI/2;
 for(let i=0;i<5;i++)mesh(o,'tube',i%2?ink:brass,0,0,2.26-i*1.73,.778,.331,.778).rotation.x=PI/2;
 mesh(o,'tube',ink,0,0,2.71,.316,.7,.316).rotation.x=PI/2;
 mesh(o,'tube',cyan,0,0,3.1,.244,.08,.244,true).rotation.x=PI/2;
 halo(o,0,0,-4.9,1.07,gold,false);
 for(let i=0;i<4;i++)box(o,brass,.65*sin(i*PI/2),.65*cos(i*PI/2),-1.1,.08,.08,6.82);
 obstacle(x,z,2.4,2.4,4)
}
function veyra7(d){
 const span=step===3,depth=span?48:27,w=span?9.1:22;
 floor(0,5-depth/2,w,depth,0,night7,false);
 for(const s of [-1,1]){
  rail((w/2-.12)*s,5-depth/2,depth,0,0x5dbafa);
  A(brass,s*(w/2-1.4),.026,5-depth/2,.081,.041,depth);
  for(let i=0;i<depth/5;i++){
   const x=s*(w*.5-.76),z=2-i*5;
   A(steel,x,3,z,.27,6,.36);A(haloColor7(i),x,2.24,z+.21,.073,3.73,.06,true);
   if(!span){
    A(iron,s*(w/2-1.54),6.58,z,.246,3.61,.296).rotation.z=.46*s;
    A(iron,s*(w/2-.8),.35,z,.93,.72,1.61)
   }
  }
 }
 for(let i=0;i<depth/2;i++){
  const z=4-2*i;
  for(const s of [-1,1]){
   A(0x34405a,s*w*.245,.006,z,w*.45,.01,.029);
   A(s>0?0x914568:0x32657f,s*(w*.5-2.25),.012,z,.18+rng()*.6,.012,.63+rng(),true,.35)
  }
 }
 // Rain behind the play area keeps interactions readable in software rendering.
 for(let i=0;i<(soft?70:126);i++){
  const x=(i%2?-1:1)*(w*.53+rng()*12),z=4-rng()*(depth+4);
  const a=A(0x7ec9ff,x,rng()*16,z,.014,.47+rng()*.51,.01,true,.44);
  a.rotation.z=-.15;d.rain.push(a)
 }
 if(step<3){
  for(let i=-2;i<=2;i++){
   const x=i*4.85;
   A(iron,x,4.46,-19,.22,9,.38);A(amber,x,3,-18.76,.061,4,.031,true);
   halo(area,x,5,-19,2.46,brass,false);A(iron,x,2,-18.95,4.9,.114,.282)
  }
  for(let s of [-1,1])for(let i=0;i<3;i++){
   const x=8.83*s,z=-3-4.82*i;
   A(iron,x,.77,z,1.99,1.55,2.83);
   for(let j=0;j<4;j++){A(ink,x,.27+j*.36,z+1.4,1.78,.31,.05);A(brass,x,.27+j*.36,z+1.46,.39,.063,.08)}
   A(s>0?rose:cyan,x,1.62,z,.91,.073,2.08,true)
  }
  table7(0,-10,true);table7(5.55,-6,false);table7(-5.55,-6,false);
  B('tube',brass,5.55,1.65,-6,.109,1,.109);B('cone',amber,5.55,2.2,-6,.47,.48,.47,true);glow(area,5.55,2.12,-6,amber,2.22);
  B('tube',edge,-5.55,1.89,-6,.36,1.51,.36);B('tube',cyan,-5.55,2.55,-6,.364,.11,.364,true);
  dial7(0,3.26,-16.35,2.78,gold);
  d.echo=detective7(links6(0,-11.12,1));spectral(d.echo,amber,.44);d.echo.visible=step===1;
  if(step===1){
   trace7(-5.55,-4.5,'Read the transit seal','Post tube  /  Sent tomorrow morning. Delivered yesterday night.');
   trace7(0,-8.36,'Lift the palm print','Elara  /  That cut at the base of the thumb. I got it this morning.');
   trace7(5.55,-4.5,'Check the lamp','Elara  /  Six seconds without a light. Only this lamp went out.');
   memory(7.78,-11);line('Elara  /  Three traces survived the rain. Let’s see what she touched.',4)
  }else{
   litPool(0,-8.37,gold,1.61);
   line(step===0?'Elara  /  There. The last page is still turning.':'Elara  /  Which two traces put me on the other end of that tube?',3.4)
  }
 }else if(span){
  d.sweeps=[];
  for(let i=0;i<4;i++){
   const z=-6-i*8.5,o=group(area,0,0,z);
   for(let k of [-1,1])box(o,ink,4.26*k,1.1,0,.32,2.19,.57);
   const beam=box(o,rose,0,.64,0,8.64,.157,.142,true);
   const veil=box(o,rose,0,.4,0,8.6,.81,.06,true,.16);
   d.sweeps.push({z,o,beam,veil,phase:i*2.61})
  }
  d.phase=0;litPool(0,-38,gold);terminal(0,-39.5,amber);dial7(0,4.25,-42,3.7,cyan);
  line('Cassian  /  Freeze the sweep with Q. I’ll watch the next one.',3.28)
 }else{
  for(let i=0;i<3;i++){
   halo(area,0,.006,-10.44,9.3-i*.32,brass,true,true);
   halo(area,0,1.4,-18.8-i*3,10.12+i*.4,iron,false)
  }
  dial7(0,5.12,-20.51,5.01,amber);telescope7(-5.71,-14);
  if(step===4||step===5){
   terminal(0,-10,gold);litPool(0,-8.62,amber);
   if(step===4){
    d.emitters=[-1,0,1].map((i)=>relic(i*3.46,2.75,-12.4-Math.abs(i),[rose,gold,cyan][i+1]));
    line('Elara  /  Three transmissions. Put them in order and we get a source.')
   }else{
    d.father=father7(1.44,-12.12);d.father.visible=false;
    line('Elara  /  Six minutes exactly. All right. Let’s invite him in.')
   }
  }else{
   table7(0,-9.31,false);d.father=father7(0,-10.92);litPool(0,-7.65,gold);
   if(step===6){
    d.dial=dial7(0,1.95,-9.26,.823,cyan);line('Elara  /  The old meridian problem. I spent seven years on it.')
   }else if(step===7){
    d.pistol=group(area,.43,1.18,-8.97);d.pistol.visible=false;
    box(d.pistol,ink,0,0,0,.62,.15,.17);box(d.pistol,brass,-.23,.012,.146,.159,.13,.33);
    d.beat=0;d.predicted=0;d.handgun=hero.userData.arms[1].children.find(c=>c.isGroup).children.slice(3);
    line('Vaelith  /  Four beats. You can count them if you like.')
   }else{
    d.orbit=group(area,0,2.23,-9.38);d.age=0;
    mesh(d.orbit,'sphere',gold,0,0,0,.25,.25,.25,true);glow(d.orbit,0,0,0,amber,3);
    for(let i=0;i<5;i++){
     const r=halo(d.orbit,0,0,0,1.23+i*.27,i%2?cyan:gold,true,true);r.rotation.z=i*.55;r.rotation.x=.8+i*.35
    }
    for(let i=0;i<78;i++){
     const a=i*.316,r=.24+i*.03;
     mesh(d.orbit,'gem',i%3?ice:gold,cos(a)*r,sin(a*.5)*.387,sin(a)*r,.046,.055,.054,true)
    }
    line('Vaelith  /  You came for the first day. Take it.')
   }
  }
 }
}
function haloColor7(i){return i%2?0xf883bf:cyan}
function traceStep7(d){
 const left=d.pools.filter(a=>!a.done).sort((a,b)=>dist(a,pos)-dist(b,pos)),a=level===14?d.pools[d.scanned]:left[0];
 if(!a)return;
 if(level===14)for(const pool of d.pools)pool.ring.visible=pool===a;
 touchPoint(a.x,a.z,2.36,'E',a.kind,()=>{
  a.done=true;a.ring.visible=false;d.scanned++;wave(point(a.x,a.z),gold);
  if(level===13){
   d.echo.position.set(a.x,0,a.z-2.86);line(a.msg,4.3);
   if(left.length===1)film7('lastTrace',[[0,a.msg],[3.59,'Elara  /  I’ll lay them out on the desk.']],6.21)
  }else{
   d.memoryIndex=d.pools.indexOf(a);
   film7('past',a.msg,8.47)
  }
 },d.scanned+' / 3   ·   '+(level===13?'Traces examined':'Memories restored'))
}
function elara7(dt,d){
 if(d.echo&&d.echo.visible){
  d.echo.userData.arms[1].rotation.x=1.26+.22*sin(time*3.1);d.echo.userData.body.rotation.x=-.24;
  d.echo.position.y=.055*sin(time*3)
 }
 if(step===0)touchPoint(0,-8.37,2.55,'Q','Reconstruct the delivery',()=>{
  d.echo.visible=true;wave(pos,amber);
  film7('arrival',[[0,'Elara  /  Stop. Turn her around.'],[2.68,'Cassian  /  Elara? That’s you.'],[5.14,'Elara  /  It looks like me. I want proof.']],8.3)
 },'Find the notebook');
 else if(step===1)traceStep7(d);
 else if(step===2)touchPoint(0,-8.37,2.55,'E','Compare the evidence',()=>openSeven('proof'),'Evidence desk');
 else if(step===3){
  if(d.stasis<=0)d.phase+=dt;
  for(const g of d.sweeps){
   g.o.position.z=g.z+1.7*sin(d.phase*1.71+g.phase);
   const cold=d.stasis>0;
   g.beam.material=material(cold?cyan:rose,true);
   g.veil.visible=!cold;
   if(!cold&&Math.abs(pos.z-g.o.position.z)<.35&&pos.y<.83)hurt(16);
   if(mode!=='play')return
  }
  touchPoint(0,-38,2.91,'E','Read the receiver',()=>briefing(4),d.stasis>0?'Sweep suspended   ·   '+d.stasis.toFixed(1)+' s':'Q   ·   Stop the beams')
 }else if(step===4){
  d.emitters.forEach((o,i)=>{o.rotation.y=time;o.position.y=2.58+.26*sin(time*2+i)});
  touchPoint(0,-8.62,2.66,'E','Sort the signals',()=>openSeven('route'),'Signal receiver')
 }else if(step===5)touchPoint(0,-8.62,2.61,'E','Open the channel',()=>{
  d.father.visible=true;sparks(d.father.position,gold,19);
  film7('caller',[[0,'Vaelith  /  Yes, Detective. I’ll come alone.'],[3.04,'Elara  /  I hadn’t sent the invitation.'],[5.95,'Vaelith  /  You were about to.']],9.08)
 },'West observatory');
 else if(step===6)touchPoint(0,-7.65,2.51,'E','Operate the orrery',()=>openSeven('stars'),'The meridian problem');
 else if(step===7){
  mark(0,-7.65,0,'Face Vaelith');
  if(dist(pos,point(0,-7.65))<2.49){
   speed=0;pos.y=0;grounded=true;vy=0;d.beat+=dt;const beat=Math.min(4,1+Math.floor(d.beat/1.24));
   detail='Prediction   ·   '+beat+' / 4';
   if(beat===4&&!d.predicted){
    d.predicted=1;laser(around7(d.father,1.71),pos.clone().add(v(.31,1.3,0)),gold,.5,.035);
    line('Vaelith  /  Now.',1.48)
   }
   if(beat===4)prompt('E','Put the pistol on the table',()=>{
    d.pistol.visible=true;d.handgun.forEach(o=>o.visible=false);
    film7('mercy',[[0,'Elara  /  You expected me to pull the trigger.'],[3.88,'Vaelith  /  In 8,731 variations, you did.'],[7.47,'Elara  /  Then perhaps you should start taking notes.']],11.56)
   });else task='Hold your nerve   ·   '+beat+' / 4'
  }
 }else{
  d.orbit.rotation.y+=dt*(1+d.age*2);d.orbit.rotation.z=.28*sin(time);
  mark(0,-7.65,0,'Engine record');
  if(dist(pos,point(0,-7.65))<2.65){
   if(keys.has('KeyQ'))d.age=Math.min(1,d.age+.245*dt);
   d.orbit.scale.setScalar(1.5-d.age*1.42);
   task='Hold Q   ·   Rewind   '+Math.floor(d.age*100)+'%';
   if(d.age>=1){
    wave(pos,gold);film7('birth',[[0,'Engine  /  Beginning of local time.'],[2.84,'Engine  /  Elapsed time. Twenty-three years.'],[6.15,'Elara  /  Run that again.']],8.68)
   }
  }
 }
}
function around7(o,h){return o.position.clone().add(v(0,h,0))}
function isle7(x,z,y,w,len){
 floor(x,z,w,len,y,pearl7,false);
 B('rock',stone,x,y-2.21,z,w*.58,2.08,len*.6);
 B('gem',slate,x,y-3.49,z,w*.48,4.61,len*.53);
 for(const s of [-1,1]){
  A(brass,x+s*(w/2-.33),y+.015,z,.53,.043,len);
  A(gold,x+s*(w/2-.65),y+.033,z,.061,.052,len,true);
  A(brass,x,y+.01,z+s*(len/2-.25),w,.045,.34);
  for(let j=1;j<len/2;j+=1.65){
   const a=A(0xb79160,x+s*(w/2-.7),y+.045,z-len/2+j*2,.114,.06,1.41);
   a.rotation.y=s*.57
  }
 }
}
function arch7(x,z,y,r){
 const a=group(area,x,y,z);
 halo(a,0,0,0,r,brass,false);halo(a,0,0,0,r*.79,sky7,false,true);
 for(let i=0;i<=16;i++){
  if(i===4||i===12)continue;
  const p=group(a);p.rotation.z=(i-8)*PI/16;
  box(p,i%4?pearl7:stone,0,r,0,r*.18,r*.228,.85);
  box(p,brass,0,r-.13*r,.45,r*.098,.094,.18);
  if(i%4===0)mesh(p,'gem',sky7,0,.84*r,.56,.18,.381,.19,true)
 }
 return a
}
function column7(x,z,h){
 B('cone',stone,x,h/2,z,.666,h,.666);
 for(let y of [.27,h*.78,h]){
  B('tube',brass,x,y,z,.759,.238,.759);B('tube',gold,x,y+.159,z,.761,.041,.761,true)
 }
 for(let j=0;j<5;j++)A(pearl7,x+.52*sin(2*PI*j/5),h*.48,z+.52*cos(2*PI*j/5),.122,h*.88,.128);
 B('gem',white,x,h+.79,z,.22,.61,.22,true)
}
function pad7(x,z,y){
 const o=litPool(x,z,violet,1.51);o.position.y+=y;
 for(const k of [-1,1])box(o,white,k*.25,.09,-.15,.1,.089,.75,true).rotation.y=k*.81;
 return o
}
function ruins7(d){
 for(let i=0;i<24;i++){
  const s=i%2?-1:1,x=s*(14+rng()*14),y=rng()*20-6,z=4-i*2.37;
  const o=group(area,x,y,z);
  mesh(o,'rock',stone,0,0,0,1+rng()*1.4,1.72,1.31);
  mesh(o,'gem',brass,0,-1.53,0,.54,1.89,.62);
  if(i%3===0)mesh(o,'tube',pearl7,0,2.47,0,.63,4.23,.63);
  d.drift.push({o,y})
 }
 if(step===1||step===3){
  const walls=step===3;
  d.road=walls?[[0,0,0],[0,-17,1.6],[0,-34,3.21]]:[[0,0,0],[-4.61,-13,1.35],[4.2,-26,3.16],[0,-39,1.48]];
  d.beads=[];d.pads=[];d.hooks=[];d.perfect=0;
  d.road.forEach(([x,z,y],i)=>{
   isle7(x,z,y,8.8,8.35);
   if(i<d.road.length-1){
    d.pads.push(pad7(x,z-2.28,y));
    if(walls){
     const s=i?1:-1;
     for(let j=0;j<7;j++){
      A(j%2?stone:pearl7,4.41*s,y+1.15,z-3.55-j*1.72,.88,6.76,1.67);
      A(brass,3.92*s,y+1.24+.45*sin(j*.57),z-3.55-j*1.72,.11,.5,1.68);
      A(lilac7,3.81*s,y+1.24+.45*sin(j*.57),z-3.55-j*1.72,.11,.115,1.68,true)
     }
     const hook=relic(.17,y+5.49,z-15.56,amber);
     d.hooks.push(hook)
    }else{
     const [nx,nz,ny]=d.road[i+1],side=i===1?1:-1;
     const crystal=relic((x+nx)*.5+side*2.1,(y+ny)*.5+4.85,(z+nz)*.5-.49,lilac7);
     d.beads.push({side,crystal})
    }
   }else arch7(x,z-3.51,y,4.58)
  });
  line(walls?'Kaia  /  Run along the wall. Catch the gold hook with Q.':'Zevran  /  My blades can cut a shortcut across these islands.',3.73);return
 }
 if(step===8){
  floor(0,-14,10,35,0,0x241e3e,false);
  for(const s of [-1,1]){
   A(violet,s*3.94,.045,-14,.072,.093,35,true);
   for(let j=0;j<10;j++){
    const t=group(area,s*6.3,0,1-j*3.74);
    t.rotation.y=-s*1.02;
    for(let k=0;k<4;k++){
     const pane=group(t,0,k*3.36+1.91,0);
     box(pane,0x282457,0,0,0,3.16,3.11,.095);
     for(let u of [-1,1]){
      box(pane,violet,u*1.57,0,.086,.027,3.14,.035,true);
      box(pane,iris,0,1.56*u,.092,3.15,.024,.055,true)
     }
     // Simplified busts above the full-height recorded witnesses.
     if(k===0&&j%2===0){
      const o=suit(pane,2);o.position.set(0,-1.13,.28);o.rotation.y=PI;spectral(o,lilac7,.72);d.voices??=[];d.voices.push(o)
     }else{
      mesh(pane,'sphere',0x644f9c,0,.48,.18,.47,.57,.35,true);
      mesh(pane,'cone',0x473876,0,-.54,.19,1.03,1.11,.39,true).rotation.z=PI;
      box(pane,0xdcc9ff,0,.46,.53,.58,.052,.023,true)
     }
     d.screens??=[];pane.userData.rise=(9-j)*.19+Math.max(0,k-1)*.48;d.screens.push(pane);pane.visible=k===0
    }
   }
  }
  d.one=blades7(links6(0,-10,2));spectral(d.one,violet,.67);
  dial7(0,3.31,-30,4.8,iris);litPool(0,-7.41,lilac7);litPool(0,-25,gold);
  line('Zevran  /  Wait. That’s my voice.',3.09);return
 }
 const fight=step===2||step===5;
 isle7(0,-8.5,0,21,26.4);arch7(0,-19.46,0,8.34);
 for(const s of [-1,1])for(let i=0;i<3;i++)column7(s*9.86,-2-i*7.45,i===1?4.1:7.65);
 const dial=dial7(0,3.35,-20.51,3.91,lilac7);
 if(step===0){
  d.gate=group(area,0,0,-14.6);
  for(let s of [-1,1]){
   const half=group(d.gate,0,0,0);
   box(half,0xab9b7c,s*2.55,3.3,0,5,6.6,.84);
   for(let j=0;j<5;j++){
    box(half,pearl7,s*(.61+j),3.26,.472,.86,6.46,.11);
    box(half,brass,s*(.49+j),2.91,.57,.14,5.83,.131)
   }
  }
  d.key=dial7(0,2.67,-13.82,2.18,gold);
  litPool(0,-12.12,iris);memory(-5.8,-6.1);
  d.father=father7(0,-17);d.father.rotation.y=0;
  line('Zevran  /  First time I’ve stood here and I know where to put my hand.',4.81)
 }else if(fight){
  for(let i=0;i<3;i++)R(0,.065,-8.3,7.8+i*.24,i?brass:sky7,true,true);
  if(step===2){
   guard7(-3.56,-9.82,false);guard7(3.89,-13.37,false);
   line('Kaia  /  Use Q to cut through the shield. Then keep swinging.',3.51)
  }else{
   guard7(0,-11.06,true);
   line('Zevran  /  I remember that thing. My father told it to keep me out.',4.21)
  }
 }else if(step===4){
  d.stones=[0,0,1,0,0].map((k,i)=>B('gem',k?amber:violet,(i-2)*2.16,k?3.32:1.19,-12.4,.74,1.27,.76,true));
  terminal(0,-8.9,gold);litPool(0,-7.39,violet);
  line('Zevran  /  It’s a balance. Five weights, one lock.')
 }else if(step===6){
  const past=[
   [[0,'Zevran  /  I stood here once. Before the first collapse.'],[3.61,'Vaelith  /  I can keep everyone alive, if you let me decide what comes next.']],
   [[0,'Zevran  /  Even if we choose badly, it has to be our choice.'],[3.67,'Zevran  /  I drove both blades into the Engine. I remember the heat.']],
   [[0,'Vaelith  /  I held you until you stopped breathing.'],[3.52,'Vaelith  /  Every time I made the world again, I put you back in it.']]
  ];
  d.ghost=blades7(links6(-1.44,-16.61,2,-PI/2));spectral(d.ghost,lilac7,.68);
  d.father=father7(1.89,-16.61);d.father.rotation.y=PI/2;spectral(d.father,amber,.64);
  d.machine=relic(0,1.46,-16.71,gold);
  for(let i=0;i<3;i++)trace7([-5.2,5.2,0][i],[-5,-7,-12.13][i],'Restore the memory',past[i]);
  line('Zevran  /  I can see him. I can see us both.')
 }else{
  d.father=father7(.24,-12);d.gift=group(area,0,0,-14.74);
  for(let i=0;i<9;i++){
   const a=2*PI*i/9,q=group(d.gift,sin(a)*5,3.8+sin(i*2)*1.3,cos(a)*2.13);
   mesh(q,'rock',stone,0,-.8,0,1.48,1.14,1.29);
   mesh(q,'tube',0x648b58,0,.03,0,1.28,.148,1.23);
   for(let j=-1;j<=1;j++)mesh(q,'tube',pearl7,j*.43,.78,0,.12,1.56,.12);
   box(q,white,0,1.59,0,1.55,.22,.73);box(q,ice,.46,-2.64,1.11,.312,5.43,.076,true,.61)
  }
  d.gift.visible=false;litPool(0,-9.53,gold);
  line('Vaelith  /  I have something to show you, my son.',3.3)
 }
}
function launch7(d){
 if(d.trip)return;
 const i=d.cursor,[x,z,y]=d.road[i+1];
 d.trip={i,start:pos.clone(),dest:v(x,y,z+1.24),p:0,side:0,hook:false,got:false};
 grounded=false;vy=roll=speed=0;wave(pos,iris);stop()
}
function traverse7(d,dt){
 const i=d.cursor,[x,z,y]=d.road[i],t=d.trip,wall=step===3;
 if(!t){
  if(i===d.road.length-1){cue(wall?'Kaia  /  Signal’s back. I’ve got you.':'Zevran  /  The road still knows me.',()=>briefing(step+1));return}
  touchPoint(x,z-2.28,2.47,wall?'Space':'Q',wall?'Run along the wall':'Cut a rift',()=>launch7(d),wall?'Wall '+(i+1)+' / 2':i+' / 3 rifts   ·   '+d.perfect+(d.perfect===1?' shard':' shards'),y);
  return
 }
 t.p+=dt/(wall?(d.boost?4.2:2.81):1.73);
 const p=Math.min(1,t.p);inv=.57;
 if(wall){
  const s=i===0?-1:1,reach=clamp(p/.22,0,1),pull=t.hook?clamp((p-t.when)/(1-t.when),0,1):0;
  pos.lerpVectors(t.start,t.dest,p);pos.x+=(s*3.44-pos.x)*reach*(1-pull);
  pos.y+=sin(p*PI)*1.75+sin(pull*PI)*2.2;
  hero.rotation.z=s*1.06*reach*(1-pull);hero.rotation.y=-s*.18;run+=dt*11;
  if(!t.hook){
   detail='Wall run   ·   '+Math.round(100*p)+'%';
   if(p>=.27){
    task='Q   •   Catch the gold hook';
    d.hooks[i].rotation.y+=dt*4;
    if(p>=.94){
     pos.copy(t.start);hero.rotation.z=0;vy=0;grounded=true;d.trip=null;
     line('Kaia  /  Try again. Press Q while you’re on the wall.',3.27);return
    }
   }else task='Get ready to grapple'
  }else laser(around7(hero,1.24),d.hooks[i].position,gold,.052,.052)
 }else{
  const held=k=>keys.has(k)?1:0;
  t.side=clamp(t.side+dt*(held('KeyD')+held('ArrowRight')-held('KeyA')-held('ArrowLeft')+stickX)*4.7,-2.3,2.3);
  const b=d.beads[i],h=sin(p*PI);
  pos.lerpVectors(t.start,t.dest,p);pos.y+=h*3.83;pos.x+=t.side*h;
  task=t.got?'Shard caught':b.side>0?'D   ·   Lean right for the shard':'A   ·   Lean left for the shard';
  hero.rotation.y=PI*2*p;hero.rotation.z=t.side*h*.22;
  if(!t.got&&p>.36&&p<.66&&t.side*b.side>1.02){
   t.got=true;b.crystal.visible=false;d.perfect++;sparks(around7(hero,1.3),gold,13);wave(pos,gold)
  }
 }
 if(rng()>.43)sparks(around7(hero,.28),violet,1);
 if(p>=1){
  pos.copy(t.dest);d.pads[i].visible=false;d.cursor++;d.trip=null;vy=air=0;grounded=true;
  lastSafe.copy(pos);hero.rotation.set(0,0,0);wave(pos,lilac7)
 }
}
function guard7(x,z,big){
 const d=sceneData,o=group(area,x,0,z);
 const body=group(o,0,1.64,0);
 mesh(body,'rock',0x334560,0,0,0,.86,.94,.61);
 for(const s of [-1,1]){
  mesh(body,'gem',brass,.65*s,.16,0,.44,.91,.53).rotation.z=-s*.31;
  mesh(body,'rock',pearl7,.94*s,.45,0,.46,.54,.58);
  mesh(body,'gem',0x364866,.59*s,-.91,0,.34,.83,.31).rotation.z=-s*.23;
  mesh(body,'gem',gold,s*.44,1.07,0,.13,.67,.147,true).rotation.z=-s*.37
 }
 mesh(body,'rock',iron,0,.89,0,.44,.56,.449);
 box(body,red,0,.921,.442,.54,.095,.04,true);
 const jewel=mesh(body,'gem',red,0,.029,.59,.284,.351,.167,true);
 const cover=group(body);halo(cover,0,0,0,1.6,cyan,false);halo(cover,0,0,0,1.63,lilac7,false).rotation.y=.89;
 mesh(cover,'sphere',cyan,0,0,0,1.63,1.63,1.63,true,.148);
 const hp=big?29:8;
 if(big)o.scale.setScalar(1.56);
 d.guards.push({o,body,jewel,cover,big,hp,max:hp,timeout:2.51+d.guards.length*1.2,phase:'watch',exposed:0,warn:null,lifted:false})
}
function closest7(){
 return sceneData.guards.filter(g=>g.hp>0).sort((a,b)=>dist(a.o.position,pos)-dist(b.o.position,pos))[0]
}
function dive7(d){
 const g=closest7();if(!g||d.cool>0&&!d.lift)return;
 const a=g.o.position,start=around7(hero,1.09),at=d.lift;
 d.cool=at?.78:1.77;d.lift=0;vy=air=0;grounded=true;inv=.49;
 pos.set(a.x,0,Math.min(3.61,a.z+(g.big?2.34:1.67)));lastSafe.copy(pos);
 laser(start,around7(hero,1.15),lilac7,.24,.27);wave(a,violet);sparks(around7(hero,1.09),violet,9);
 g.cover.visible=false;g.exposed=at?6.31:4.5;hero.rotation.y=0;
 if(at){g.hp=Math.max(1,g.hp-5);line('Zevran  /  Found a way down.',1.86)}
}
function duel7(d,dt){
 const boss=step===5;
 if(d.lift>0){
  d.lift=Math.max(0,d.lift-dt);
  pos.y=3.85*sin(PI*(1-d.lift/3.74));hero.rotation.z=sin(PI*(1-d.lift/3.74))*2.56;
  if(!d.lift){hero.rotation.z=0;pos.y=0;grounded=true;hurt(13)}
  else{task='Q   •   Dive through the guard';detail='Gravity reversed';return}
 }
 let danger=false;
 for(const g of d.guards){
  if(g.hp<=0)continue;
  const a=g.o.position;g.body.position.y=1.68+.12*sin(3*time+g.max);g.cover.rotation.y+=dt*1.6;
  g.exposed-=dt;g.timeout-=dt;g.cover.visible=g.exposed<=0;
  g.jewel.material=material(g.exposed>0?gold:red,true);
  g.o.rotation.y=Math.atan2(pos.x-a.x,pos.z-a.z);
  const r=dist(a,pos);
  if(g.big&&g.hp<=15&&!g.lifted){
   g.lifted=true;g.exposed=0;g.cover.visible=true;d.lift=3.74;grounded=false;speed=roll=0;d.cool=0;
   if(g.warn){area.remove(g.warn);g.warn=null}
   g.phase='watch';g.timeout=1.82;
   wave(pos,lilac7);line('Kaia  /  Cut through it! Use your rift!',2.75);return
  }
  if(g.phase==='watch'){
   if(r>(g.big?2.95:2.21))a.lerp(pos.clone().setY(0),Math.min(1,dt*(g.big?1.05:1.33)/r));
   if(g.timeout<=0){
    g.warn=groupBlast(pos.x,pos.z);g.timeout=g.big?1.72:2.12;g.phase='strike'
   }
  }else{
   danger=dist(g.warn.position,pos)<2.8||danger;
   g.warn.children[2].scale.setScalar(Math.max(.021,g.timeout*1.41));
   if(g.timeout<=0){
    const p=g.warn.position;laser(around7(g.o,g.big?2.6:1.65),p,rose,.26,.26);sparks(p,amber,10);
    if(dist(p,pos)<2.78&&pos.y<.87)hurt(g.big?21:14);
    area.remove(g.warn);g.warn=null;g.phase='watch';g.timeout=g.big?2.22:3.11;
    if(mode!=='play')return
   }
  }
 }
 const g=closest7();
 if(!g){
  cue(boss?'Zevran  /  I know what’s behind that door.':'Kaia  /  There’s another way up.',()=>briefing(step+1));return
 }
 const a=g.o.position,r=dist(a,pos),near=r<(boss?4.34:3.55);
 detail=boss?(g.lifted?'Gravity core   ·   Unstable':'Guardian of the threshold'):d.guards.filter(t=>t.hp>0).length+' wardens';
 task=g.cover.visible?'Q   •   Break the shield':!near?'Close the distance with Q':'Hold J   •   Twin blades';
 if(danger&&shield<=0)task='R   •   Block     /     C   •   Dodge';
 if((keys.has('KeyJ')||keys.has('KeyF')||keys.has('Mouse'))&&d.blade<=0&&near){
  d.blade=.315;d.hand=1-d.hand;hero.rotation.y=Math.atan2(pos.x-a.x,pos.z-a.z);
  const target=g.jewel.getWorldPosition(v());
  laser(around7(hero,1.41).add(v(d.hand?.69:-.69,.45,0)),target,violet,.14,.137);
  sparks(target,g.cover.visible?cyan:gold,6);
  if(!g.cover.visible){
   g.hp=Math.max(0,g.hp-(d.hand?2:1));shake=.11;
   if(g.hp===0){
    if(g.warn)area.remove(g.warn);
    wave(a,gold);sparks(target,white,17);area.remove(g.o);life=Math.min(100,life+18)
   }
  }
 }
}
function zevran7(dt,d){
 if(step===0)touchPoint(0,-12.12,2.62,'E','Wake the gate',()=>film7('gate',[[0,'Zevran  /  I used to have to stand on my toes.'],[3.24,'Vaelith  /  Come through, Zevran.']],6.34),'Architect threshold');
 else if(step===1||step===3)traverse7(d,dt);
 else if(step===2||step===5)duel7(d,dt);
 else if(step===4){
  d.stones.forEach((o,i)=>{o.rotation.y=time*1.1+i;o.position.y+=(.07*sin(time*2+i))*dt});
  touchPoint(0,-7.39,2.45,'E','Balance the stones',()=>openSeven('stones'),'Sanctuary lock')
 }else if(step===6)traceStep7(d);
 else if(step===7){
  if(d.gift.visible)d.gift.rotation.y+=dt*.18;
  touchPoint(0,-9.53,2.68,d.gift.visible?'Q':'E',d.gift.visible?'Close the vision':'Listen to Vaelith',()=>{
   if(!d.gift.visible){
    d.gift.visible=true;wave(pos,gold);
    film7('offer',[[0,'Vaelith  /  Aetheris. Every island, every street.'],[3.28,'Vaelith  /  Everyone you lost will be waiting for you.'],[7.12,'Zevran  /  And tomorrow? Who decides what they do tomorrow?']],11.36)
   }else film7('refuse',[[0,'Zevran  /  I want them back. I won’t let you choose their lives for them.'],[5.04,'Vaelith  /  That is what you said the first 11,999 times.']],10.05)
  },d.gift.visible?'Aetheris   ·   A perfect copy':'Sanctuary')
 }else{
  if(d.record===0)touchPoint(0,-7.41,2.66,'E','Play the recording',()=>film7('first',[[0,'Recording 11,999  /  I want them back.'],[2.72,'Recording 11,999  /  I won’t let you choose their lives for them.']],6.72),'Archive entrance');
  else touchPoint(0,-25,2.86,'E','Release all recordings',()=>film7('voices',[[0,'Recording 7,830  /  I want them back.'],[1.9,'Recording 4,101  /  I want them back.'],[3.82,'Recording 01  /  I want them back.'],[6.03,'Zevran  /  How many times have you listened to this?']],9.78),'Follow the voices')
 }
}
function movie7(dt){
 const d=sceneData,t=d.clock+=dt,mid=d.cinema;
 const mix=(a,b)=>clamp((t-a)/(b-a),0,1);
 while(d.frame+1<d.lines.length&&t>=d.lines[d.frame+1][0]){
  const [start,words]=d.lines[++d.frame],end=d.lines[d.frame+1]?.[0]||d.duration;
  line(words,end-start+.06)
 }
 if(mid==='arrival'||mid==='paper'){
  d.echo.rotation.y=PI*mix(.1,2.33);d.echo.userData.arms[1].rotation.x=1.28+.1*sin(3*t);d.echo.userData.body.rotation.x=-.17
 }else if(mid==='array'){
  d.emitters.forEach((o,i)=>{
   o.position.x=(i-1)*3.46*(1-mix(.74,3.54));o.position.y=2.74+mix(1,4.6)*2;
   if(t<4)laser(o.position,v(0,4.7,-17),cyan,.08,.044)
  })
 }else if(mid==='caller'){
  d.father.position.z=-13.47+mix(0,3.6)*1.62
 }else if(mid==='answer'){
  d.dial.rotation.z=PI*mix(.1,1.62);d.father.userData.arms[0].rotation.x=mix(0,1)*1.41
 }else if(mid==='mercy'){
  d.father.userData.head.rotation.x=.22*sin(mix(0,6.43)*PI);d.pistol.position.y=1.201+.35*(1-mix(0,.52))
 }else if(mid==='birth'){
  d.orbit.scale.setScalar(.08+mix(.6,2.54)*1.46);d.orbit.rotation.y+=dt*.41
 }else if(mid==='gate'){
  d.key.scale.setScalar(Math.max(.001,1-mix(0,1.5)));
  d.gate.children.forEach((o,i)=>o.position.x=(i?1:-1)*mix(1.06,3.63)*5.26);
  d.father.position.z=-17-t*.77;animateSuit(d.father,t*6,.49,false,false)
 }else if(mid==='past'){
  const g=d.ghost,fl=d.father;
  fl.userData.arms[0].rotation.x=.66+.33*sin(t);
  g.position.set(-1.44,0,-16.61);g.rotation.z=0;
  if(d.memoryIndex===1){
   const r=mix(2.22,3.55);g.position.x+=r*.67;
   g.userData.arms.forEach((a,i)=>a.rotation.x=2.51-r*1.28);
   if(t>=3.53&&t-dt<3.53){sparks(d.machine.position,gold,21);wave(d.machine.position,violet)}
   g.rotation.z=.97*mix(3.6,5.46)
  }else if(d.memoryIndex===2){
   g.rotation.z=1.42*(1-mix(3.61,6.12));g.position.y=mix(4.14,6.24)*.52;
   d.machine.rotation.y+=dt*2.11
  }
 }else if(mid==='offer'||mid==='refuse'){
  d.gift.rotation.y+=dt*.15;d.gift.scale.setScalar(mid==='offer'?.001+mix(0,1.61):Math.max(.001,1-mix(.49,3.14)))
 }else if(mid==='voices'){
  for(const o of d.screens){
   const u=o.userData.rise;
   if(o.position.y<3)continue;
   o.visible=t>=u;o.scale.y=Math.max(.02,mix(u,u+.54))
  }
  d.voices.forEach((o,i)=>o.userData.head.rotation.x=sin(t*2+i)*.13)
 }
 if(t<d.duration)return;
 d.cinema=false;d.clock=0;inv=.64;
 if(mid==='offer')return;
 if(mid==='first'){d.record=1;d.one.visible=false;return}
 if(mid==='past'&&d.scanned<3)return;
 if(mid==='birth'||mid==='voices'){finishChapter();return}
 briefing(step+1)
}
function stepSeven(dt){
 const d=sceneData;
 for(const k of ['cool','stasis','blade'])d[k]-=dt;
 d.rings.forEach((o,i)=>o.rotation.z+=dt*(i%2?-.25:.21));
 for(const a of d.rain){a.position.y-=dt*12.41;if(a.position.y<-.71)a.position.y=14.5}
 d.drift.forEach(({o,y},i)=>{o.position.y=y+sin(time*.42+i)*1.04;o.rotation.y+=dt*.12});
 if(d.cinema)movie7(dt);else if(level===13)elara7(dt,d);else zevran7(dt,d)
}
function keySeven(code){
 const d=sceneData;
 if(d.trip){
  const t=d.trip;
  if(step===3&&code==='KeyQ'&&t.p>=.27&&!t.hook){
   t.hook=true;t.when=t.p;wave(pos,gold);sparks(d.hooks[d.cursor].position,gold,12)
  }
  return
 }
 if(interact&&(code==='Key'+btn||btn==='Space'&&code==='Space')){
  const f=interact;interact=null;f();return
 }
 if(code==='Space'&&!d.lift)leap();
 if(code==='KeyR')useShield();
 if(level===13){
  if(step===3&&code==='KeyQ'&&d.cool<=0){d.cool=5.58;d.stasis=3.89;wave(pos,cyan)}
  if(step===7&&(code==='KeyJ'||code==='Mouse')&&d.beat){
   d.beat=0;d.predicted=0;line('Elara  /  That shot’s already in his record. I can do something else.',3.39)
  }
 }else if(step===2||step===5){
  if(code==='KeyQ')dive7(d);
  if(code==='KeyC'&&roll<-.28&&!d.lift){roll=.35;inv=.68;if(!speed){dx=pos.x<0?1:-1;dz=0}}
 }
}
function poseSeven(){
 const d=sceneData,{arms,body,scarf}=hero.userData;
 if(level===13){
  if(step===7&&d.beat){arms[1].rotation.x=d.cinema?.16:1.4;hero.rotation.y=0}
  if(step===8&&keys.has('KeyQ')||d.cinema==='arrival'||d.stasis>0)arms[0].rotation.x=1.43
 }else{
  scarf.rotation.z=.23+.17*sin(time*4);scarf.rotation.x=-.32-.08*sin(time*6)-speed*.064;
  arms.forEach((o,i)=>o.rotation.z=i?.39:-.39);
  if(d.blade>0){
   const f=sin(PI*d.blade/.315);arms[d.hand].rotation.x=1.83*f;
   arms[d.hand].rotation.z=(d.hand?1:-1)*(.41+f*.69);body.rotation.y=(d.hand?1:-1)*f*1.01
  }
  if(d.trip&&step===3){animateSuit(hero,run,1,false,false);arms[0].rotation.x=d.trip.hook?2.23:1.03}
  if(d.cinema==='gate')arms[1].rotation.x=1.38
 }
}
function lensSeven(dt,snap){
 const d=sceneData,t=d.clock,m=d.cinema,portrait=innerWidth<innerHeight;
 let eye,look;
 const view=(x,y,z,a,b,c)=>{look=v(a,b,c);eye=v(x,y,z);if(portrait)eye.lerp(look,-.65)};
 switch(m){
  case 'arrival':case 'paper':view(-3.25+t*.68,2.31,-6.77,0,1.51,-10.76);break;
  case 'lastTrace':view(d.echo.position.x+3.1,2.69,d.echo.position.z+4.2,d.echo.position.x,1.36,d.echo.position.z);break;
  case 'array':view(-3+t*.73,3.44+t*.32,-4.6,0,3.2,-13);break;
  case 'caller':view(-3.64+t*.41,2.58,-6.42,1.29,1.95,-12);break;
  case 'answer':view(3.16-t*.47,2.33,-6.37,0,1.87,-10);break;
  case 'mercy':
   if(t<3.88)view(1.71,1.64,-7.66,.36,1.29,-9.21);
   else if(t<7.47)view(-1.12,2.15,-8.62,0,2.21,-10.92);
   else view(pos.x-1.5,1.73,pos.z-2.17,pos.x,1.57,pos.z);
   break;
  case 'birth':view(4.78-t*.88,2.71,-4.64,0,2.37,-9.38);break;
  case 'gate':view(3.23-t*.83,2.43+t*.28,-4.8,0,2.67,-14);break;
  case 'stone':view(3.92-t,2.16,-4.1,0,2.52,-12.37);break;
  case 'past':view(3.82-t*.86,2.24,-11.9,0,1.25,-16.56);break;
  case 'offer':case 'refuse':view(-3.17+t*.57,2.81,-3.07,0,3.24,-13.3);break;
  case 'first':view(-2.27+t*.53,1.86,-6.19,0,1.52,-10);break;
  case 'voices':view(1.44*sin(t*.38),3.36+t*.66,-11.2+t*1.71,0,3.78+t*.36,-24.5);break;
  default:
   if(level===14&&(step===2||step===5)){
    const target=closest7()?.o.position||pos;
    view(pos.x*.82,6.1+pos.y*.72,Math.max(target.z,pos.z)+6.64,pos.x*.6+target.x*.4,1.22+pos.y*.5,pos.z-2.14)
   }else if(level===14&&(step===1||step===3)){
    const lean=d.trip&&step===3?(d.cursor?-1:1):0;
    view(pos.x*.71+lean*1.62,5.53+pos.y*.88,pos.z+6.53,pos.x*.69,1.33+pos.y*.69,pos.z-4.1)
   }else if(level===14&&step===8)view(pos.x*.81,3.46,pos.z+5.64,pos.x*.8,2.55,pos.z-5.22);
   else if(level===13&&step===7&&d.beat)view(pos.x+1.28,2.16,pos.z+2.33,0,1.76,-10.21);
   else return false
 }
 camYaw=camPitch=0;
 cam.position.lerp(eye,snap||m==='mercy'?1:1-Math.exp(-dt*6.67));
 if(shake>0)cam.position.y+=sin(time*72)*shake*.25;
 cam.lookAt(look);cam.updateMatrixWorld();return true
}
function hudSeven(){
 const d=sceneData;
 const cd=d.cool>0?'   '+Math.ceil(d.cool)+'s':'',protect=guard>0?'R   '+Math.ceil(guard)+'s':'R   Guard';
 if(d.cinema||finish)return;
 if(level===13){
  txt('power',step===3?'Q   Suspend'+cd+'    ·    '+protect:'Q   Reconstruction');
  if(step===0)txt('tip','WASD   Move   ·   H   Hint   ·   M   Music');
  if(step===3)txt('tip','Shift   Run   ·   Space   Jump   ·   H   Hint');
  if(step===7)txt('tip','Stay near the table   ·   H   Hint')
 }else{
  txt('power','Q   Spatial rift'+cd);
  if(step===3)txt('tip',d.boost?'Extended grapple window':'Space   Wall run   ·   Q   Hook   ·   H   Assist');
  if(step===1)txt('tip','Q   Rift   ·   A D   Steer   ·   H   Hint');
  if(step===2||step===5){
   const g=closest7();
   if(g){
    $('enemy').hidden=false;
    txt('foeName',(step===5?'Sentinel':'Warden')+(g.cover.visible?'   ·   Shielded':'   ·   Exposed'));
    $('foeHP').style.width=100*g.hp/g.max+'%';
    $('aim').hidden=!project($('aim'),g.jewel.getWorldPosition(v()),0,.26);txt('aim',' ')
   }
   txt('power','Q   Rift'+cd+'    ·    '+protect);
   txt('tip','J   Strike   ·   C   Dodge   ·   H   Hint')
  }
 }
}

// Eidolon and the garrison. Checkpoints rebuild from a complete starting pose.
function initEight(){
 const d=sceneData;
 Object.assign(d,{phys:'walk',assist:0,cinema:false,clock:0,boost:false,beat:0,cool:0,index:0,swipe:0,
  hoops:[],cast:[],lamps:[],hazards:[],stage:0,shards:[],maxZ:3,limit:7,end:-11});
 zone=(level===15?80:90)+step;pos.set(0,0,1);
 if(level===15){shimmer();sanctuary8(d)}else{d.lance=spearFighter(hero);garrison8(d)}
}
function track8(name,lines,length,onEnd){
 const d=sceneData;
 d.cinema=name;d.script8=lines;d.frame=-1;d.clock=0;d.duration=length;d.onEnd=onEnd;
 stop();speed=0;roll=-1;inv=length+.21;shot=0;hero.rotation.z=0;pos.y=0;vy=0;grounded=true;
 if(level===15){d.veil=0;veilStep(0)}
 movie8(d,0)
}
function resolveEight(){
 const d=sceneData;
 if(step===1){
  sound8('vanish');wave(d.gate.position,teal);
  track8('vault',[[0,'Riven  /  Used to take me all night to get through one of these.'],[3.4,'Seraphyne  /  You can keep everything behind the first door.']],6.9,()=>briefing(2))
 }else{
  sound8('vanish');d.stone.visible=true;
  track8('theft',[[0,'Riven  /  I used to hate washing these plates.'],[3.2,'Riven  /  I’d give anything to wash them again.'],[6.37,'Seraphyne  /  Thank you. Only you could open that last lock.'],[10.3,'Riven  /  Memory. I’ve just handed you Memory.'],[13.54,'Seraphyne  /  There’s one thing I can take away that might help.']],17.4,()=>briefing(8))
 }
}
function memoryDoor8(x,z,c,lit=true){
 const o=group(area,x,0,z);
 for(const j of [-1,1]){
  box(o,brass,j*1.86,2.86,0,.37,5.72,.59);
  box(o,c,j*1.69,2.79,.315,.055,5.5,.05,true);
  for(const y of [.26,5.36])box(o,stone,j*1.86,y,0,.63,.35,.79);
  box(o,brass,j*.97,6.05,0,2.38,.31,.43).rotation.z=-j*.55;
  mesh(o,'gem',c,j*1.85,6.17,0,.174,.56,.15,true)
 }
 const rim=halo(o,0,5.55,0,1.24,c,false,true);
 sceneData.hoops.push(rim);
 for(let i=0;i<8;i++)box(rim,brass,sin(i*PI/4),cos(i*PI/4),0,.09,.29,.1).rotation.z=-i*PI/4;
 o.userData.leaf=box(o,c,0,2.7,0,3.41,5.4,.051,true,lit?.32:.07);
 mesh(o,'gem',c,0,5.56,0,.28,.67,.2,true);glow(o,0,5.55,.2,c,2.9);
 return o
}
function deck8(d,len,width,c,memory){
 d.limit=width/2-.37;d.end=2-len;
 const mid=3-len*.5;
 floor(0,mid,width,len+2,0,memory?0x302543:0x16253b,false);
 for(const j of [-1,1]){
  const x=j*(width*.5-.22);
  A(memory?brass:steel,x,.08,mid,.44,.18,len+2);
  A(c,x-j*.24,.09,mid,.052,.064,len+2,true);
  A(memory?brass:edge,j*1.26,.021,mid,.071,.021,len+2);
  for(let i=0;i<len;i+=4){
   const z=1-i;
   A(c,x-j*.85,.055,z,1.22,.05,.1,true);
   if(memory){
    const stand=group(area,x,0,z);
    mesh(stand,'tube',brass,0,.43,0,.22,.87,.22);
    mesh(stand,'gem',c,0,1.1,0,.119,.46,.119,true);glow(stand,0,1.15,0,c,.92)
   }else{
    A(iron,x,.39,z,.33,.74,.82);
    A(amber,x,.78,z,.29,.06,.39,true);
    A(ink,x,.53,z-2,.19,.1,3.9)
   }
  }
 }
 if(memory){
  for(let j=0;j<22;j++){
   const x=(j%2?1:-1)*(width*.5+2+rng()*12),y=rng()*10-2,z=-rng()*(len+13);
   const a=B('gem',j%3?brass:iris,x,y,z,.29,.35+rng()*1.28,.18,j%3===0);
   a.rotation.x=rng();a.rotation.z=rng();d.shards.push([a,y])
  }
  for(const j of [-1,1]){
   const arch=memoryDoor8(j*(width*.5+5),d.end-4.6,j<0?iris:gold,false);arch.position.y=j*1.41;arch.rotation.z=j*.16;arch.scale.setScalar(1.48)
  }
 }else{
  for(let j of [-1,1]){
   const x=j*(width*.5+5);
   for(let n=0;n<3;n++){
    const z=-n*9;
    A(steel,x,1,z,1.04,21,1.82).rotation.z=j*.24;
    A(c,x-j*.54,1,z,.09,21,1.86,true).rotation.z=j*.24;
    for(let k=0;k<3;k++)A(iron,x+j*1.8,6+k*.48,z,4,.26,1.95)
   }
   A(iron,x,-1,-7,7,.5,35);
   for(let n=0;n<15;n++)A(amber,x-j*3.5,-.9,-n*2,.08,.1,1.03,true)
  }
 }
}
function weaver8(x,z){
 const o=links6(x,z,13),{head,body}=o.userData;
 head.clear();
 mesh(head,'sphere',0xc78173,0,.036,-.04,.19,.228,.18);
 mesh(head,'sphere',white,0,.128,.035,.223,.211,.207);
 for(const j of [-1,1]){
  mesh(head,'gem',white,j*.183,-.096,.046,.108,.433,.202).rotation.x=-.33;
  box(head,rose,j*.082,.046,-.215,.089,.024,.029,true);
  mesh(body,'gem',0x73365c,.416*j,.308,.023,.154,.46,.212).rotation.z=-j*.72;
  mesh(body,'gem',rose,.61*j,-.12,-.45,.065,.79,.079,true).rotation.x=1.19
 }
 mesh(body,'cone',0x461935,0,-.367,.117,.5,1.36,.38);
 const crown=halo(head,0,.086,.26,.479,rose,false,true);
 for(let i=-2;i<=2;i++)mesh(crown,'gem',rose,sin(i*.67)*.55,cos(i*.67)*.55,0,.047,.162,.069,true).rotation.z=-i*.67;
 o.scale.setScalar(1.24);return o
}
function dinner8(d){
 const o=group(area,0,0,-8.8);d.table=o;
 box(o,0x814834,0,.94,0,4.62,.161,2.36);
 box(o,0xd6ab78,0,1.026,0,1.33,.021,2.39);
 for(const j of [-1,1])for(const k of [-1,1])box(o,brass,j*2,.47,k*.86,.17,.94,.17);
 for(const [x,z] of [[-1.55,-.19],[1.55,-.19],[0,.75]]){
  mesh(o,'tube',white,x,1.07,z,.339,.071,.339);
  halo(o,x,1.114,z,.303,brass);mesh(o,'tube',brass,x+.33,1.19,z-.38,.103,.299,.103)
 }
 for(let j of [-1,1]){
  mesh(o,'tube',white,j*.67,1.33,-.26,.092,.61,.092);
  mesh(o,'gem',gold,j*.67,1.746,-.26,.061,.175,.065,true);glow(o,j*.67,1.725,-.26,gold,1.7);
  const person=civilian(j<0?0:2);o.add(person);person.position.set(j*1.59,0,-1.32);person.rotation.y=PI-j*.56;
 }
 const chair=group(o,0,0,1.72);
 for(let j of [-1,1])for(let k of [-1,1])box(chair,brass,j*.4,.29,k*.35,.094,.58,.094);
 box(chair,0x783b2f,0,.57,0,.96,.135,.94);box(chair,0x783b2f,0,1,.446,.92,.84,.095);
 obstacle(0,-8.52,4.57,3.55,3);litPool(0,-6.74,gold,1.18);
 for(const j of [-1,1])for(let n=0;n<5;n++){
  const y=3.1+sin(n*1.6)*.6;
  const x=(n+.5)*j;
  box(o,brass,x,4.44,-1,.022,2*(4.44-y),.022);
  mesh(o,'sphere',gold,x,y,-1,.108,.165,.108,true);glow(o,x,y,-1,gold,.96)
 }
}
function sanctuary8(d){
 const c=[iris,teal,gold,white,gold,rose,rose,mint,iris][step];
 deck8(d,[24,14,18,19,16,18,18,16,26][step],step===0?9:16,c,true);
 if(step!==5&&step!==6)d.gate=memoryDoor8(0,d.end-.24,c);
 if(step===0){
  for(const z of [-6,-14]){
   const o=group(area,0,0,z);
   for(let n=0;n<3;n++)box(o,rose,0,.21+n,0,8.1,.05,.04,true);
   box(o,rose,0,1.22,0,8.16,2.43,.05,true,.22);
   for(const j of [-1,1]){
    const x=j*3.92;
    mesh(o,'gem',rose,x,1.33,0,.21,.62,.15,true);glow(o,x,1.3,0,rose,1.59)
   }
   d.hazards.push({o,z})
  }
  line('Riven  /  The watch reads faces. Let’s give it an empty hallway.',4.5)
 }else if(step===1){
  d.pins=[1,3,0,2];d.lock=relic(0,1.89,-11.52,teal);litPool(0,-10.8,teal,1.5)
 }else if(step===2){
  for(let i=0;i<3;i++){
   const x=(i-1)*4,z=i===1?-10:-6,n=i+2;
   B('tube',brass,x,.61,z,.74,1.22,.74);litPool(x,z,gold,1.16);
   const coins=group(area,x,1.37,z);
   for(let j=0;j<n;j++)mesh(coins,'tube',gold,0,j*.208,0,.44,.134,.44,true);
   d.lamps.push({x,z,n,coins,paid:false});obstacle(x,z,1.2,1.2,3)
  }
  for(let k=0;k<34;k++){
   const x=(k%2?1:-1)*(5.78+rng()*1.6),z=-rng()*15;
   B('tube',brass,x,.17,z,.37,.42+rng()*1.63,.37);
   A(gold,x,1,z,.48,.19,.54,true).rotation.y=rng()*PI
  }
  line('Riven  /  A vault I can walk out of. Only costs six coins.',4)
 }else if(step===3){
  for(let i=0;i<8;i++){
   const x=(i%2?1:-1)*3.38,z=-3-3.38*Math.floor(i/2);
   const o=civilian(i%5);o.position.set(x,0,z);o.rotation.y=x>0?2:-2;
   const ring=halo(o,0,2.46,0,.43,gold,false);
   ring.rotation.y=-o.rotation.y;ring.visible=false;
   d.cast.push({o,x,z,ring})
  }
  line('Seraphyne  /  Here they teach your name in schools. You saved them.',4.7)
 }else if(step===4||step===7){
  dinner8(d);
  if(step===4){memory(-5,-5.5);line('Mother  /  Wash your hands, Riv. You can tell us all about it over dinner.',5)}
  else{
   d.pins=[3,0,1,2,1];d.stone=relic(0,1.31,-8.5,mint);d.stone.visible=false;
   d.queen=weaver8(3.4,-9.65);line('Seraphyne  /  Let the food go cold. You have all the time you want.',4.55)
  }
 }else if(step<=6){
  d.end=-7.3;d.limit=5.98;d.hp=d.max=step===5?3:5;d.target=step===5?0:2;d.beat=3.5;
  for(let j=0;j<3;j++){
   const x=(j-1)*4,z=-10.9;
   const o=weaver8(x,z);memoryDoor8(x,-13.25,iris,false);
   const floorMark=A(gold,x,.05,-2,3.78,.022,11,true,.19),ring=halo(o,0,2.65,0,.36,gold,false);
   const warn=A(rose,x,.09,-2,3.8,.04,11,true,.33);
   const edge=A(gold,x,.085,-2,.088,.053,11,true);
   const blade=group(area,x,1,z);
   for(let k of [-1,1])mesh(blade,'gem',rose,k*.84,0,0,.13,1.19,.13,true).rotation.z=k*1.12;
   d.cast.push({x,z,o,floorMark,ring,warn,edge,blade})
  }
  line(step===5?'Riven  /  Only one of you casts a shadow.':'Seraphyne  /  My people are gone too. Do you think I’d let you waste this?',4)
 }else{
  d.friend=links6(0,-23.7,0);
  for(const [j,id] of [2,10,9,1].entries()){
   const z=-3-j*4.8,x=j%2?-1.9:1.9;
   const o=spectral(links6(x,z,id),iris,.34);
   d.cast.push({o,x,z,name:cast[id][0].split(' ')[0]});R(x,.04,z,.81,iris)
  }
  line('Seraphyne  /  Let me take their names first.',3.51)
 }
}
function shadowDuel8(d,dt){
 const lane=clamp(Math.round(pos.x/4)+1,0,2),found=d.veil>0;
 d.beat-=dt;
 if(d.beat<1.6&&!d.slicing){
  d.slicing=true;d.danger=lane;
  d.second=step===6?(lane+1+(d.index%2))%3:-1
 }
 const p=clamp(1-d.beat/.52,0,1);
 for(const [i,a] of d.cast.entries()){
  const show=i===d.target&&found;
  a.o.position.y=.31+.21*sin(time*2+i);a.o.rotation.y=PI+Math.atan2(pos.x-a.x,pos.z-a.z);
  a.ring.visible=a.edge.visible=a.floorMark.visible=show;
  a.warn.visible=d.slicing&&(d.danger===i||d.second===i);
  a.blade.visible=a.warn.visible&&p>0;
  a.blade.position.z=a.z+15*p;a.blade.rotation.z=sin(PI*p)*.32;
  if(a.blade.visible&&Math.abs(a.blade.position.z-pos.z)<.41&&lane===i&&pos.y<1.33)hurt(13);
  a.o.userData.arms[1].rotation.x=a.warn.visible?1.42:.19
 }
 if(d.beat<=0){d.beat=(d.boost?5.55:step===6?2.8:3.6);d.slicing=false}
 if(!found)task=d.cool>0?'Veil recharging…':'Q   ·   Reveal the true shadow';
 else if(d.target!==lane)task=d.target>lane?'Move right   →':'←   Move left';
 else task='J   ·   Fire at the shadow';
 if(d.slicing&&(d.danger===lane||d.second===lane)&&d.beat<1)task='C   ·   Dodge now';
 detail=found?'Shadow visible   ·   '+Math.ceil(d.veil)+' s':'Three reflections';
 if(shot<=0&&(keys.has('KeyJ')||keys.has('Mouse'))){
  const o=d.cast[lane].o;
  hero.rotation.y=Math.atan2(pos.x-o.position.x,pos.z-o.position.z);
  laser(around7(hero,1.36),around7(o,1.44),found?gold:iris,.18,.077);
  sound8('pulse');shot=.39;
  if(!found||lane!==d.target){sparks(around7(o,1.4),iris,3);return}
  wave(o.position,gold);sparks(around7(o,1.4),gold,19);
  d.hp--;d.index++;d.target=(d.target+[2,1,1,2,2][d.index-1])%3;
  if(!d.hp){
   for(const [i,a] of d.cast.entries()){a.o.visible=i===1;a.blade.visible=a.warn.visible=a.floorMark.visible=a.ring.visible=a.edge.visible=false}
   track8('mirror',step===5?[[0,'Seraphyne  /  You could have grown old in there.'],[3.24,'Riven  /  They’d still have been setting the table.']]:[[0,'Seraphyne  /  I can leave the door open.'],[2.9,'Riven  /  No. I know what I’d do.']],6.1,()=>briefing(step+1))
  }
 }
}
function ash8(dt,d){
 if(step===0){
  for(const [i,h] of d.hazards.entries()){
   const z=h.o.position.z=h.z+1.29*sin(time*1.21+i*2);
   if(Math.abs(pos.z-z)<.35&&!cloaked){
    pos.z=z+.46;
    if(inv<=0){hurt(12);pos.z=h.z+2.2;line('Q   /   Veil before crossing the curtain.',2.6)}
   }
  }
  touchPoint(0,-21.5,2.67,'E','Open the sanctuary',()=>cue('Riven  /  Three doors.',()=>briefing(1)),cloaked?'Invisible':'Q   ·   Veil')
 }else if(step===1||step===7){
  if(d.lock)d.lock.rotation.y=time*.82;
  touchPoint(0,step===1?-11.36:-6.68,2.84,'E',step===1?'Pick the lock':'Unpick the last memory',()=>lock8(d.pins),step===1?'Pin lock':'Home')
 }else if(step===2){
  let sum=0;
  for(const a of d.lamps){a.coins.rotation.y=time*.83;if(a.paid)sum+=a.n}
  const near=d.lamps.find(a=>close(pos,a,2.49));
  if(sum===6)touchPoint(0,-15.6,2.5,'E','Walk away',()=>cue('Riven  /  Keep the change.',()=>briefing(3)));
  else if(close(pos,point(0,-15.6),3))task='Leave six coins to open the door';
  if(near)prompt('E',(near.paid?'Take back ':'Return ')+near.n+' coins',()=>{
   sound8('tumbler');near.paid=!near.paid;near.coins.visible=!near.paid;
   wave(point(near.x,near.z),gold);
   if(sum+(near.paid?near.n:-near.n)===6)line('Riven  /  I know that sound.',2.4)
  });
  detail='Coins returned   ·   '+sum+' / 6';d.gate.userData.leaf.visible=sum!==6
 }else if(step===3){
  const witness=d.cast[5];if(cloaked)d.ready=true;
  for(const a of d.cast){
   a.o.rotation.x+=(a===witness||!cloaked?-a.o.rotation.x:-.56-a.o.rotation.x)*dt*6;
   a.ring.visible=a===witness&&!!d.ready
  }
  if(d.ready)touchPoint(witness.x,witness.z,2.6,'E','Ask why he stayed',()=>track8('crowd',[[0,'Father  /  You don’t have to sneak in. I kept your key.'],[3.3,'Riven  /  Dad?']],5.9,()=>briefing(4)),'The man in the crowd');
  else task='Q   ·   Let them think you’ve gone';
  detail='02   /   A good name'
 }else if(step===4){
  touchPoint(0,-6.58,2.63,'E','Sit down with them',()=>{
   pos.set(0,0,-5.99);hero.rotation.y=0;
   track8('dinner',[[0,'Father  /  Saved you the crust. Your mother thinks I don’t notice.'],[3.8,'Seraphyne  /  Say the word, Riven. You can stay.'],[7,'Cassian  /  Riv? I’m at the doors.'],[9.71,'Riven  /  I was working for her, Cass. Before I met you.'],[13.34,'Riven  /  She promised she’d give me my family back.'],[17.32,'Cassian  /  Take your time. I’m right here.']],21,()=>briefing(5))
  },'03   /   Home')
 }else if(step<=6)shadowDuel8(d,dt);
 else{
  for(const a of d.cast)if(a.o.visible&&pos.z<=a.z+.88){
   sparks(around7(a.o,1.34),iris,18);a.o.visible=false;
   line('Riven  /  '+a.name+'…',1.02)
  }
  touchPoint(0,-23,2.81,'E','Answer the stranger',()=>{
   pos.set(-.5,0,-21.24);hero.rotation.y=-.17;
   track8('stranger',[[0,'Cassian  /  Riv. Put it down. It’s me.'],[3,'Riven  /  Don’t come any closer.']],5.7,finishChapter)
  },'Open channel')
 }
}
function copy8(x,z){
 const o=links6(x,z,7,0),lance=spearFighter(o),head=o.userData.head;
 const visor=group(head,0,0,0);
 mesh(visor,'rock',ink,0,.064,0,.287,.365,.312);
 box(visor,cyan,0,.042,-.3,.371,.04,.041,true);
 for(const j of [-1,1])box(visor,brass,j*.172,.148,-.21,.052,.322,.094).rotation.z=-j*.38;
 return {x,z,o,lance,visor}
}
function hunter8(x,z){
 const o=links6(x,z,14),{head,body}=o.userData;
 const lance=spearFighter(o,true,true);o.scale.setScalar(1.31);
 head.clear();
 mesh(head,'rock',black,0,.02,0,.258,.286,.254);
 for(let j of [-1,1]){
  mesh(head,'gem',iron,j*.22,.288,0,.091,.436,.111).rotation.z=-j*.39;
  box(head,red,j*.09,.048,-.237,.18,.031,.036,true).rotation.z=j*.24;
  mesh(body,'gem',black,j*.33,.45,0,.196,.44,.24).rotation.z=-j*.74
 }
 mesh(body,'gem',coral,0,.296,-.266,.065,.205,.048,true);
 return {o,lance}
}
function rift8(x,z,r){
 const a=group(area,x,1.76,z);
 a.scale.set(.61*r,r,.76*r);
 halo(a,0,0,0,1,red,false);halo(a,0,0,0,.9,amber,false,true);
 mesh(a,'sphere',0x130c21,0,0,0,.91,.91,.06,true);
 for(let j=0;j<9;j++)mesh(a,'gem',coral,sin(j*.698)*1.05,cos(j*.698)*1.05,0,.043,.215,.066,true).rotation.z=-j*.698;
 glow(a,0,0,.13,red,1.25);return a
}
function garrison8(d){
 deck8(d,step===2?30:step===0?21:18,step===2?11:step<2?21:16,step===6?coral:cyan,false);
 if(step<2){
  for(const j of [-1,1]){
   for(let n=0;n<9;n++){
    const x=j*(step===1?5:8.95),z=1-n*2.24;
    // Low-detail sentries keep the distant ranks inexpensive to render.
    const guard=group(area,x,0,z);guard.rotation.y=-j*.69;
    mesh(guard,'cone',0x26364e,0,1.28,0,.39,.84,.28).rotation.z=PI;
    mesh(guard,'rock',black,0,1.94,0,.27,.301,.27);
    box(guard,cyan,0,1.96,.25,.35,.046,.051,true);
    box(guard,brass,0,1.56,.237,.12,.29,.07);
    for(let k of [-1,1]){
     box(guard,ink,k*.168,.49,0,.251,.98,.32);
     box(guard,iron,k*.168,.167,.05,.288,.31,.441);
     mesh(guard,'rock',brass,k*.411,1.56,0,.213,.187,.24);
     box(guard,iron,k*.447,1.213,.035,.193,.622,.224).rotation.x=k===1?-.32:0
    }
    box(guard,brass,.473,1.24,.319,.051,2.48,.057);
    mesh(guard,'gem',cyan,.473,2.54,.319,.064,.26,.064,true)
   }
   const soldier=copy8(j*5.76,0);d.cast.push(soldier);
   if(step===1){soldier.o.position.set(2.61*j,0,-12.47);soldier.o.rotation.y=PI}
  }
  if(!step){
   d.limit=2.83;
   for(const [x,z] of [[-1.86,-4],[1.86,-9],[0,-14.6]]){
    const circles=[-1,0,1].map(j=>litPool(x+j*5.76,z,j?gold:cyan,1.05));
    d.lamps.push({x,z,circles})
   }
   line('Soren  /  Company, stand down.',3)
  }else{
   d.front=copy8(0,-9.3);d.front.o.rotation.y=PI;
   memory(-4,-4);line('Zevran  /  Try the one in front. What’s he hiding?',3.7)
  }
 }else if(step===2){
  for(let i=0;i<2;i++){
   const z=-7-11*i,x=i?3.38:-3.38;
   const o=rift8(x,z-5,1.6);d.lamps.push({o,x,z:z-5});
   const h=group(area,0,0,z);box(h,red,0,.44,0,10.23,.16,.16,true);
   box(h,red,0,.31,0,10.25,.61,.25,true,.19);
   for(const k of [-1,1])mesh(h,'gem',amber,k*4.99,.45,0,.29,.63,.26,true);
   d.hazards.push({o:h,z})
  }
  line('Varkon  /  I carried every one of them out. From every cycle I could reach.',4.8)
 }else if(step===3||step===5||step===6){
  d.limit=6;d.end=-6.1;
  d.hp=d.max=step===3?2:step===5?4:6;d.phase='approach';d.beat=2.62;
  d.warn=halo(area,0,1.21,1,1.57,gold,false);d.warn.visible=false;
  d.flash=halo(area,0,.164,1,1.86,red);d.flash.visible=false;
  d.charge=halo(hero,0,1.2,0,1,plasma,false);d.charge.visible=false;
  if(step===3){
   d.turret=group(area,0,1.95,-12.6);
   for(let j=0;j<3;j++)halo(d.turret,0,0,-.44*j,1.28+.28*j,j===0?coral:edge,false);
   mesh(d.turret,'gem',red,0,0,0,.56,.91,.47,true);
   d.bolt=mesh(area,'gem',gold,0,2,-12,.21,.21,.74,true);
   line('Soren  /  Keep the point low. Catch it on the rise.',3.51)
  }else{
   d.hunter=hunter8(0,-10);d.rift=rift8(0,-11.8,2.14);
   line(step===5?'Varkon  /  I’ve killed you before. You always lead with the right.':'Varkon  /  Try that twice. See what happens.',3.55)
  }
  R(0,.06,-3,6.62,brass);R(0,.067,-3,6.32,cyan,true,true)
 }else if(step===4){
  terminal(0,-9.7,cyan);litPool(0,-9.7,cyan,1.61);
  d.hunter=hunter8(0,-12);d.army=group(area);
  for(let n=0;n<6;n++){
   const o=civilian(n);d.army.add(o);o.position.set((n<3?-1:1)*(1.88+n%3*1.5),0,-12+n%3);o.rotation.y=PI;
   spectral(o,cyan,.49)
  }
  d.army.visible=false;d.hunter.o.visible=false
 }else if(step===7){
  d.hunter=hunter8(0,-7.77);d.hunter.o.position.y=-.71;d.hunter.o.userData.body.rotation.x=-.44;
  d.rift=rift8(0,-9.1,2.03);d.rift.visible=false;
  d.ghost=spectral(links6(-3.5,-9.2,12),coral,.48);d.ghost.scale.setScalar(1.71);d.ghost.visible=false;
  d.end=-5.5;line('Varkon  /  Finish it. You know how.',3)
 }else{
  d.shutters=[];
  for(const j of [-1,1]){
   const o=group(area,j*12.04,0,-15.34);d.shutters.push(o);
   box(o,ink,0,3,0,24,26,.6);
   for(let i=0;i<9;i++){
    box(o,steel,0,-3+i*1.52,.32,23.9,1.43,.29);
    box(o,edge,-j*11.32,-3+i*1.52,.55,.56,1.4,.31)
   }
   box(o,amber,-j*11.96,3,.65,.097,22,.1,true)
  }
  d.end=-12.61;
  A(iron,0,.83,-13.21,16,.09,.22);terminal(0,-12.9,cyan);litPool(0,-12,cyan,1.4);
  line('Zevran  /  The shutters are sealed from the inside. What was he keeping out?',4)
 }
}
function resetStrike8(d){
 d.phase='approach';d.beat=step===6?1.33:1.96;
 d.warn.visible=d.flash.visible=d.charge.visible=false;
 d.index++;d.origin=null;
 if(d.hunter){
  const to=point((d.index%3-1)*4.5,-10.5);
  sparks(around7(d.hunter.o,1.2),coral,12);
  d.hunter.o.position.copy(to);d.rift.position.set(to.x,1.74,to.z-.65);wave(to,red)
 }
}
function defend8(d,k){
 if(d.phase!=='incoming'||k!==(d.unblockable?'KeyC':'KeyR'))return;
 sound8(d.unblockable?'vanish':'clash');d.phase='counter';d.beat=d.boost?6.1:3.71;
 d.warn.visible=d.flash.visible=false;d.charge.visible=true;
 if(d.bolt)d.bolt.visible=false;
 inv=.71;d.swipe=.4;
 if(d.unblockable){
  const sign=pos.x>0?-1:1;pos.x+=sign*1.84;roll=.17;dx=sign;dz=0
 }else{wave(pos,plasma);sparks(around7(hero,1.23),gold,11)}
}
function counter8(d,k){
 if(d.phase!=='counter'||(step!==6&&k!==(d.unblockable?'F':'Q')))return;
 sound8(k==='F'?'clash':'pulse');const other=d.turret||d.hunter.o;
 const end=d.turret?other.position.clone():around7(other,1.51);
 hero.rotation.y=Math.atan2(pos.x-end.x,pos.z-end.z);
 if(k==='F'){
  const dir=pos.clone().sub(other.position);dir.y=0;
  if(dir.length()<.01)dir.set(0,0,1);
  const moveTo=other.position.clone().add(dir.normalize().multiplyScalar(2.04));
  const was=around7(hero,1.3);
  pos.set(clamp(moveTo.x,-5.6,5.6),0,clamp(moveTo.z,d.end,2.4));laser(was,around7(hero,1.3),plasma,.28,.116)
 }
 laser(around7(hero,1.28),end,gold,.34,.166);d.swipe=.48;shake=.22;roll=-1;
 if(step===6&&k===d.last){
  sparks(end,red,10);wave(other.position,red);
  line('Varkon absorbs the repeat. Use '+(k==='Q'?'F to lunge.':'Q to return plasma.'),2.8);return
 }
 d.last=k;d.hp--;wave(other.position,plasma);sparks(end,plasma,23);
 life=Math.min(100,life+4);
 if(d.hp>0){resetStrike8(d);return}
 d.charge.visible=false;
 if(step===3){d.turret.visible=false;cue('Battery offline.',()=>briefing(4));return}
 track8('cross',step===5?[[0,'Varkon  /  The first time I won I wore your expression.'],[3.34,'Soren  /  Then you remember what comes next.']]:[[0,'Varkon  /  Go on, then. Prove me right.']],step===5?6.37:3.33,()=>briefing(step+1))
}
function duel8(d,dt){
 const battery=step===3;
 d.beat-=dt;
 if(d.phase==='approach'){
  d.unblockable=!battery&&(step===5?d.index%2===1:[false,false,true,false,true,true][d.index%6]);
  detail=battery?'Battery charging':'Watch the ring';
  if(d.beat<=0){
   d.phase='incoming';d.beat=d.window=d.boost?3.15:step===6?1.24:1.63;
   d.origin=d.hunter?.o.position.clone()||d.turret.position.clone();
   d.dest=pos.clone();d.dest.z-=2.4;
   d.warn.visible=!d.unblockable;d.flash.visible=d.unblockable;
   if(d.unblockable)sound8('vanish');
   if(d.bolt)d.bolt.visible=true
  }
 }
 if(d.hunter){
  const a=d.hunter.o;
  a.rotation.y=Math.atan2(a.position.x-pos.x,a.position.z-pos.z);
  d.hunter.lance.rotation.x=d.phase==='incoming'?-1.37:d.phase==='counter'?-.12:-.71;
  a.userData.body.rotation.x=d.phase==='counter'?-.61:-.08;
  if(d.phase!=='approach')hero.rotation.y=Math.atan2(pos.x-a.position.x,pos.z-a.position.z)
 }else d.turret.rotation.z+=dt*.86;
 if(d.phase==='incoming'){
  const p=clamp(1-d.beat/d.window,0,1);
  // Keep a moving opponent in the frame as Soren circles.
  if(!battery){d.dest.copy(pos);d.dest.z-=2.4}
  d.warn.position.copy(around7(hero,1.19));d.flash.position.copy(around7(hero,.11));
  (d.unblockable?d.flash:d.warn).scale.setScalar(2.5-p*1.64);
  if(battery)d.bolt.position.lerpVectors(d.origin,around7(hero,1.24),p);
  else d.hunter.o.position.lerpVectors(d.origin,d.dest,Math.min(1,p*2.28));
  task=d.unblockable?'C   ·   Evade the red cut':'R   ·   Parry now';
  detail=d.unblockable?'Unblockable':'Plasma strike';
  if(d.beat<=0){
   sound8('clash');wave(pos,red);hurt(battery?10:14);
   if(d.bolt)d.bolt.visible=false;
   resetStrike8(d)
  }
 }else if(d.phase==='counter'){
  const k=step===6?(d.last==='Q'?'F':'Q'):d.unblockable?'F':'Q';
  task=step===6&&!d.last?'Q   ·   Return plasma   /   F   ·   Lunge':k==='Q'?'Q   ·   Return plasma':'F   ·   Spear lunge';
  detail='Opening   ·   '+Math.ceil(d.beat)+' s';
  if(d.beat<=0)resetStrike8(d)
 }
}
function dray8(dt,d){
 if(step===0){
  for(const a of d.cast){
   a.o.position.copy(pos);a.o.position.x+=a.x;a.o.rotation.y=hero.rotation.y;
   animateSuit(a.o,run,Math.min(1,speed/4),false,!grounded)
  }
  const b=d.lamps[d.index];mark(b.x,b.z,0,'Formation   ·   '+(d.index+1)+' / 3');
  if(close(pos,b,1.2)){
   for(const a of b.circles){wave(a.position,cyan);a.visible=false}
   sound8('tumbler');d.index++;
   if(d.index===3)cue('Soren  /  They know the drill.',()=>briefing(1));
   else line(d.index===1?'Zevran  /  They move when you do.':'Soren  /  Watch the left foot. I broke it when I was nine.',2.54)
  }
 }else if(step===1){
  touchPoint(0,-9.27,2.67,'E','Lift the visor',()=>{
   pos.set(-.6,0,-7.54);hero.rotation.y=-.33;
   track8('face',[[0,'Soren  /  By the order of the First Spear, identify yourself.'],[3.71,'Soldier  /  Soren Dray. Third company.'],[7.14,'Soren  /  Even the scar.'],[9.79,'Varkon  /  You earned it on thirty different worlds.']],13.3,()=>briefing(2))
  },'Third company')
 }else if(step===2){
  const a=d.lamps[d.index];
  for(const [i,h] of d.hazards.entries()){
   const z=h.o.position.z=h.z+sin(time*1.61+i);
   if(h.o.visible&&Math.abs(pos.z-z)<.23&&pos.y<.55&&inv<=0){
    hurt(11);line('Space   /   Jump as the beam approaches.',2.11)
   }
  }
  touchPoint(a.x,a.z,3,'Q','Seal the breach',()=>{
   sound8('pulse');const p=a.o.position;
   laser(around7(hero,1.37),p,plasma,.34,.139);d.swipe=.42;
   sparks(p,plasma,22);wave(point(a.x,a.z),cyan);a.o.visible=d.hazards[d.index].o.visible=false;
   if(++d.index===2)cue('Deck secure.',()=>briefing(3));
   else line('Soren  /  Another one, across the deck.',2.8)
  },'Breaches   ·   '+d.index+' / 2')
 }else if(d.phase)duel8(d,dt);
 else if(step===4){
  touchPoint(0,-9.56,2.75,'E','Play the transmission',()=>{
   pos.set(0,0,-7.22);hero.rotation.y=0;d.army.visible=d.hunter.o.visible=true;
   track8('victory',[[0,'Varkon  /  That’s my daughter at the end. She was waving to someone behind me.'],[4.81,'Soren  /  Who won that war?'],[7.22,'Varkon  /  I did. We brought Vaelith down. I gave the order to go home.'],[12.07,'Varkon  /  The Great Collapse reached the transports before they landed.'],[16.18,'Varkon  /  Vaelith pulled one man from the wreckage.'],[19.51,'Soren  /  You.']],22.13,()=>briefing(5))
  },'Command dais')
 }else if(step===7){
  if(!d.stage)prompt('F','Close the distance',()=>{
   track8('rush',[[0,'Soren  /  I remember Malgrath.']],2.56,()=>{
    d.cinema=false;d.stage=1;line('Darius  /  We kept fighting after he fell. Only harder.',4.12)
   })
  });
  else prompt('R','Stay your spear',()=>track8('mercy',[[0,'Soren  /  There are enough of us buried here.'],[3.3,'Varkon  /  Then look at what’s coming.']],7.2,()=>briefing(8)))
 }else{
  touchPoint(0,-12,2.72,'E','Open the shutters',()=>{
   pos.set(-.89,0,-11.42);hero.rotation.y=0;
   track8('collapse',[[0,'Soren  /  Opening the observation deck.'],[4.75,'Zevran  /  Soren?'],[8.07,'Soren  /  Get everyone to Earth.']],11.32,finishChapter)
  },'Observation deck')
 }
}
function movie8(d,dt){
 d.clock+=dt;const t=d.clock;
 while(d.frame+1<d.script8.length&&t>=d.script8[d.frame+1][0]){
  const [,text]=d.script8[++d.frame];line(text,(d.script8[d.frame+1]?.[0]||d.duration)-t+.06)
 }
 const ease=(a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)};
 switch(d.cinema){
  case 'vault':
   d.gate.userData.leaf.scale.x=1-ease(.71,3.4);d.lock.position.y=1.89+ease(.88,3.4)*3.3;break;
  case 'theft':{
   const p=ease(3.21,6.32),q=ease(6.46,9.4);
   d.table.scale.setScalar(Math.max(.001,1-p));d.stone.scale.setScalar(p);
   d.stone.position.set(q*2.81,1.45+p*.92+q*.68,-8.55-q);d.stone.rotation.y=t*1.64;
   d.queen.userData.arms[1].rotation.x=2.42*q;
   if(p>0&&p<1&&rng()>.6)sparks(d.stone.position,mint,2);
   if(t>13.71&&time%.13<dt)laser(around7(d.queen,1.71),around7(hero,1.79),rose,.19,.042);break
  }
  case 'stranger':d.friend.userData.arms[0].rotation.x=ease(.4,1.81)*1.17;break;
  case 'face':
   for(const [j,a] of [d.front,...d.cast].entries()){
    const p=ease(1.35+j*.83,3.38+j*.83);a.visor.position.set(.67*p,.51*sin(p*PI)-.64*p,-.26*p);
    a.visor.rotation.z=p*1.66
   }
   break;
  case 'victory':{
   const p=ease(11.5,15.38);
   for(const [j,a] of d.army.children.entries()){
    a.scale.setScalar(Math.max(.001,1-p));a.position.y=p*(j*.54+1);
    if(p>0&&p<1&&rng()>.89)sparks(around7(a,.87),cyan,1)
   }
   break
  }
  case 'cross':d.hunter.o.userData.body.rotation.x=-.62;d.hunter.o.position.y=-.41;break;
  case 'rush':
   pos.set(-.31,0,1-5.39*ease(.32,1.8));hero.rotation.y=0;
   d.ghost.visible=t>1.4;break;
  case 'mercy':
   d.ghost.visible=t<.98;d.rift.visible=t>2.2;
   d.hunter.o.position.y=-.71*(1-ease(1.32,2.47));
   d.hunter.o.userData.body.rotation.x=-.44*(1-ease(1.32,2.47));
   d.hunter.o.position.z=-7.77-2*ease(4.34,5.74);d.hunter.o.visible=t<5.53;
   d.rift.scale.x=1.31*ease(2.2,3.12)*(1-ease(5.62,6.6));break;
  case 'collapse':
   d.shutters.forEach((o,j)=>o.position.x=(j?1:-1)*(12.04+ease(.77,6.32)*21));break
 }
 if(t>=d.duration)d.onEnd()
}
function stepEight(dt){
 const d=sceneData;
 d.cool-=dt;d.swipe-=dt;
 for(const a of d.hoops)a.rotation.z+=dt*.18;
 for(const [a,y] of d.shards){a.rotation.y+=dt*.36;a.position.y=y+sin(time*.61+y)*.39}
 if(level===15)veilStep(dt);
 if(d.cinema)movie8(d,dt);
 else if(level===15)ash8(dt,d);else dray8(dt,d)
}
function keyEight(code){
 const d=sceneData;
 if(interact&&code==='Key'+btn){const f=interact;interact=null;f();return}
 if(level===15){
  if(code==='KeyQ'&&[0,3,5,6].includes(step)&&d.cool<=0){
   sound8('vanish');d.veil=d.boost?10:step===6?4.9:6;d.cool=d.veil+.8;wave(pos,iris)
  }
  if(code==='KeyC'&&d.hp&&roll<=-.22){
   dx=pos.x>2?-1:pos.x<-2?1:keys.has('KeyA')?-1:1;dz=0;roll=.285;inv=.8
  }
 }else if(d.phase){
  if(code==='KeyR'||code==='KeyC')defend8(d,code);
  if(code==='KeyQ')counter8(d,'Q');
  if(code==='KeyF'||code==='KeyJ'||code==='Mouse')counter8(d,'F')
 }else if(code==='Space'&&step===2)leap()
}
function poseEight(){
 const d=sceneData,{arms,body}=hero.userData;
 if(level===15){
  if(d.cinema==='stranger')arms[1].rotation.x=1.26*clamp(d.clock/1.89,0,1);
  if(d.cinema==='dinner'){body.position.y=.69;hero.userData.legs.forEach(a=>a.rotation.x=1.19)}
  if(d.cinema==='theft'&&d.clock>13.7)body.rotation.x=-.56;
  return
 }
 const thrust=step===7&&(d.stage||d.cinema==='rush'&&d.clock>1.06)&&(!d.cinema||d.cinema!=='mercy'||d.clock<.81);
 d.lance.rotation.x=thrust?-1.5:d.swipe>0?-1.43:d.phase==='counter'?-1.18:-.61;
 d.lance.rotation.z=d.swipe>0?.92*sin(d.swipe*6.5):0;
 arms[1].rotation.x=thrust?1.53:d.swipe>0?1.17:.61;body.rotation.x=thrust?-.25:body.rotation.x;
 if(d.cinema==='face'){
  d.lance.rotation.x=-1.98;d.lance.rotation.z=-.4;
  arms[1].rotation.x=1.55*sin(d.clock*.87)*Number(d.clock<3.61)
 }
}
function lensEight(dt,snap){
 const d=sceneData,t=d.clock,portrait=innerHeight>innerWidth;
 let eye,look;
 switch(d.cinema){
  case 'vault':eye=v(3.5-t*.36,2.52,-5.26);look=v(0,2.59,-11.8);break;
  case 'crowd':eye=v(1.04,1.85,-6.42-t*.37);look=v(3.38,1.44,-9.76);break;
  case 'dinner':eye=v(4.47-.15*t,2.36,-3.38);look=v(0,1.44,-8.78);break;
  case 'theft':eye=t<6?v(-4.66,2.47,-4.5):v(1.21,1.82,-4.11);look=v(t<6?0:2.33,2,-9);break;
  case 'mirror':eye=v(-2.57+.45*t,2.47,-5.72);look=v(0,2,-10.9);break;
  case 'stranger':eye=v(2.65,1.9,-21.32-.19*t);look=v(-.17,1.49,-22.36);break;
  case 'face':eye=t<6.5?v(.85,1.94,-5.42-t*.25):v(-3.71,2.13,-9.28);look=v(-.12,1.71,t<6.5?-9.24:-8.49);break;
  case 'victory':eye=t<15?v(1.7-.16*t,2.13,-3.59):v(-1.78,2.11,-7.37);look=v(0,1.69,-11.7);break;
  case 'cross':eye=around7(d.hunter.o,2.39).add(v(2,0,4));look=around7(d.hunter.o,1.92);break;
  case 'rush':case 'mercy':eye=v(4.56,1.78,-5.61);look=v(0,1.36,-6.83);break;
  case 'collapse':eye=v(-2.24+.14*t,2.65,-6.31-.35*t);look=v(0,2.32+.23*t,-19);break;
  default:
   if(level===16&&step===7&&d.stage){eye=v(3.49,1.65,-6.7);look=v(0,1.31,-6.72)}
   else if(level===15&&d.hp){eye=v(.28*pos.x,6.28,Math.max(5.43,pos.z+6.68)+(portrait?4.5:0));look=v(0,.81,-5.52)}
   else if(level===16&&step===0){eye=v(pos.x*.24,7.42,pos.z+(portrait?15.2:8.94));look=v(0,.51,pos.z-3.29)}
   else if(level===16&&d.phase){eye=v(pos.x*.67,4.59,pos.z+(portrait?10.5:6.47));look=v(pos.x*.54,1.02,pos.z-3.28)}
   else return false
 }
 camYaw=camPitch=0;
 if(portrait&&d.cinema)eye.lerp(look,-.45);
 if(shake>0)eye.x+=sin(time*74)*shake*.47;
 cam.position.lerp(eye,snap?1:1-Math.exp(-dt*6.22));cam.lookAt(look);cam.updateMatrixWorld();return true
}
function hudEight(){
 const d=sceneData;
 if(d.cinema||finish)return;
 const name=level===15?'Seraphyne':step===3?'Rift battery':'Varkon';
 if(d.hp){
  $('enemy').hidden=false;txt('foeName',name+(step===6&&level===16&&d.last?'   ·   Resists '+d.last:''));
  $('foeHP').style.width=100*d.hp/d.max+'%'
 }
 if(level===15){
  txt('power',[0,3,5,6].includes(step)?(cloaked?'Veiled   ·   '+Math.ceil(d.veil)+' s':'Q   Shadow veil   '+(d.cool>0?Math.ceil(d.cool)+'s':'Ready')):'E   Interact');
  if(d.hp)txt('tip','A D   Move   ·   J   Fire   ·   C   Dodge   ·   H   Assist');
  if(step===0)txt('tip','WASD   Move   ·   Shift   Run   ·   H   Hint');
  if(step===2)txt('tip','E   Return or reclaim coins   ·   H   Hint')
 }else{
  txt('power',d.phase?'R   Parry   ·   Q   Return':step===2?'Q   Seal breach':'Plasma spear');
  if(step===0)txt('tip','WASD   Follow blue circles   ·   H   Hint');
  if(d.phase)txt('tip',step===3?'R   Catch   ·   Q   Return   ·   H   Assist':'C   Evade   ·   F   Lunge   ·   H   Assist');
  if(step===2)txt('tip','Space   Jump   ·   H   Hint');
  if(step===7)txt('tip','H   Hint')
 }
}


// Zero Hour • A Universe in a Bottle
function initNine(){
 const d=sceneData;
 Object.assign(d,{phys:'walk',assist:0,cinema:false,boost:false,clock:0,count:0,slow:0,delay:0,heat:0,guarding:false,
  index:0,stage:0,rings:[],dials:[],city:[],marks:[],party:[],lights:[],stream:[],sparks:[],crew:[],arcs:[],
  limit:7.66,maxZ:3,end:-16,wind:0,action:0});
 pos.set(0,0,1);zone=(level===17?100:110)+step;
 if(level===17)zero9(d);else{d.hair=lyraModel(hero);bottle9(d)}
}
function shot9(name,lines,duration,cb){
 const d=sceneData;
 Object.assign(d,{cinema:name,lines,duration,clock:0,frame:-1,cb});
 stop();speed=shield=shot=roll=vy=0;inv=duration+.24;pos.y=0;grounded=true;hero.rotation.z=0;
 film9(d,0)
}
function next9(msg){cue(msg,()=>briefing(step+1))}
function citizen9(x,z,id=1,k=1){
 const o=civilian(id);o.position.set(x,0,z);o.rotation.y=PI;o.scale.setScalar(k);return o
}
function held9(key){return keys.has('Key'+key)}
function charge9(d,dt,near,key,duration){
 const held=held9(key);
 d.action=clamp(d.action+(near&&held?dt/duration:-dt*.65),0,1);
 if(near)task='Hold '+key+'   ·   '+Math.floor(100*d.action)+'%';
 if(near&&held&&time%.093<dt)sparks(around7(hero,1.34),color,1);
 if(d.action<1)return false;
 d.action=0;sound8('clash');wave(pos,color);return true
}
function pulse9(x,z){
 const d=sceneData;
 const o=group(area,x,0,z);
 for(let j=0;j<2;j++)halo(o,0,.14+j*.037,0,1.52-j*.33,red);
 const aim=mesh(o,'tube',red,0,.09,0,1.5,.045,1.5,true,.19);
 const bolt=mesh(o,'gem',coral,0,15,0,.33,2,.34,true);
 d.sparks.push({o,aim,bolt,x,z,left:d.boost?3.1:2.17})
}
function barrage9(d,dt){
 if(d.delay<=0){
  pulse9(pos.x,Math.max(d.end,pos.z-(speed>0&&dz<0?3:0)));
  d.delay=d.boost?3:1.93
 }
 for(const a of d.sparks){
  a.left-=dt;a.bolt.position.y=Math.max(.21,a.left*7);
  a.aim.scale.x=a.aim.scale.z=clamp(2.18-a.left,.08,1.47);
  if(a.left<=0){
   area.remove(a.o);sparks(point(a.x,a.z,.64),coral,12);wave(point(a.x,a.z),amber);
   if(dist(pos,a)<2.07){hurt(12);shake=.23}
  }
 }
 d.sparks=d.sparks.filter(a=>a.left>0)
}
function road9(d,len){
 d.end=3-len;
 const mid=3-len/2;
 // The playable road ends at the quay. Piers continue behind the stop line.
 const quay=d.end-.52;
 A(ink,0,-.56,quay-4,29,.82,8.6);
 for(let i=-3;i<=3;i++){
  const x=i*2.48;
  A(iron,x,.49,quay,.28,.98,.28);A(amber,x,.96,quay,.294,.126,.29,true);
  if(i<3)A(edge,x+1.24,.68,quay,2.39,.09,.12);
 }
 for(const k of [-1,1]){
  A(steel,k*9.1,3.05,quay-4.1,.63,8.1,.77);
  A(iron,k*8.28,7,quay-4,6.3,.46,.71);
  A(amber,k*8.28,7.27,quay-4,5.68,.092,.45,true);
  A(edge,k*6.61,4.88,quay-4,.044,4.18,.043);
  A(iron,k*6.61,2.68,quay-4,.31,.48,.32)
 }
 floor(0,mid,17,len+2,0,0x273243,false);
 for(const k of [-1,1]){
  A(iron,k*7.82,.07,mid,1.38,.22,len+2);
  A(amber,k*7.11,.18,mid,.079,.06,len+2,true);
  A(edge,k*.18,.012,mid,.086,.023,len+2);
  for(let i=0;i<len;i+=4.3){
   A(stone,k*3.3,.021,2-i,.124,.022,2.37);
   if(i%8.6<1){
    const x=k*7.7,z=1-i;
    A(ink,x,2.02,z,.15,4.12,.14);A(iron,x-k*.55,4.1,z,1.38,.17,.23);
    A(cyan,x-k*.84,4,z,.83,.063,.151,true)
   }
  }
  for(let i=0;i<len+6;i+=7){
   const z=1-i,x=k*(11.66+rng()*3.1),h=3+rng()*10;
   const o=group(area,x,0,z);d.city.push({o,h,x,z});
   box(o,0x20273b,0,h*.46-1,0,5.37,h+2.3,6.6);
   box(o,iron,0,h*.96,0,5.64,.45,6.86);
   for(let j=0;j<Math.floor(h/1.52);j++){
    const y=1.1+j*1.52;
    box(o,0x495675,-k*2.695,y,0,.095,.85,6.3);
    box(o,rng()<.49?amber:ice,-k*2.76,y+.34,.12,.08,.089,5.74,true)
   }
   box(o,k===1?coral:cyan,-k*2.82,h*.47,2,.17,h*.63,.18,true);
   for(let j=0;j<3;j++){
    const a=B('rock',j?iron:edge,k*(5.81+rng()*1.42),.08,z+j,.37+rng()*.34,.23+rng()*.5,.79);
    a.rotation.y=rng()*PI
   }
  }
 }
 for(let i=0;i<10;i++){
  const x=(rng()-.5)*36,y=8+rng()*9,z=d.end-4-rng()*18;
  const o=group(area,x,y,z);box(o,ink,0,0,0,4,.41,1.7);box(o,red,0,.04,.88,2.8,.125,.045,true);
  for(const k of [-1,1])mesh(o,'gem',iron,k*1.76,.08,0,1.38,.5,1.61);
  o.rotation.y=rng()*2;o.scale.setScalar(rng()+.34);d.stream.push({o,x,y})
 }
}
function port9(d){
 floor(0,-6,16,21,0,steel,false);
 for(const j of [-1,1]){
  for(let n=0;n<4;n++){
   const x=7*j,z=-4*n;
   A(iron,x,3.44,z,.7,7.6,1.41).rotation.z=-j*.29;
   A(cyan,x-j*.39,3.28,z,.062,7.12,1.44,true).rotation.z=-j*.29;
   A(iron,0,7.11,z,13,.47,.83)
  }
  A(cyan,j*2.31,.02,-5.78,.083,.032,19.63,true);
  A(ink,j*5.51,.57,-5.5,3.6,1.16,18.84);
  A(edge,j*5.38,1.17,-5.5,3.31,.16,18.94);
  A(amber,j*3.81,1.24,-5.5,.11,.094,18.89,true)
 }
 d.limit=3.41;d.end=-12.3;
 A(iron,0,.65,-13,15,.17,.28);A(black,0,6.43,-13,17,1.45,.73);
 for(const x of [-6,-2.7,2.7,6])A(iron,x,2.85,-13,.21,6.24,.4)
}
function gauntlets9(o){
 for(const [i,a] of o.userData.arms.entries()){
  const h=a.children.find(n=>n.isGroup);
  mesh(h,'cone',iron,0,-.22,0,.205,.41,.212);
  for(let j=0;j<3;j++)mesh(h,'tube',cyan,0,-.08-.134*j,0,.199,.034,.197,true);
  halo(h,i?.205:-.205,-.26,0,.119,cyan,false).rotation.y=PI/2
 }
 const {body}=o.userData;
 mesh(body,'tube',0xc04524,0,.644,0,.265,.117,.244);
 for(let j=0;j<3;j++)box(body,0xda5729,-.21,.522-.14*j,.268,.167,.29,.052).rotation.z=-.46
}
function barrier9(x,z,w){
 const o=group(area,x,0,z);
 box(o,iron,0,1.08,0,w,1.84,1.81);
 for(const j of [-1,1])box(o,ink,0,1.09+j*.91,0,w+.09,.154,1.89);
 for(let i=0;i<Math.floor(w/1.4);i++){
  const x=-w*.5+i*1.4+.87;
  box(o,black,x,1.38,.917,1.22,.71,.053);
  box(o,amber,x,.54,.918,1.23,.142,.041,true)
 }
 o.rotation.z=-.086;
 const ring=litPool(x,z+1.43,gold,1.36);
 return {o,x,z,ring,up:0}
}
function missile9(i){
 const x=(i%2?1:-1)*(1.56+rng()*11),y=3+rng()*7,z=-rng()*28;
 const o=group(area,x,y,z);
 mesh(o,'tube',white,0,0,0,.092,1.46,.092).rotation.x=PI/2;
 mesh(o,'gem',ink,0,0,-.77,.128,.132,.381);
 mesh(o,'gem',amber,0,0,1.28,.097,.11,.75,true);
 box(o,0xffd2a1,0,0,4.36,.044,.045,6.4,true,.43);
 o.rotation.x=.23+rng()*.21;o.rotation.y=(x>0?1:-1)*.22;
 return {o,x,y,z}
}
function defenders9(d){
 for(let i=1;i<=11;i++){
  const k=i%2?-1:1,x=k*(2.81+((i>>1)%2)*1.93),z=-3.88-Math.floor((i-1)/2)*2.52;
  const o=links6(x,z,i,k*.26);
  if(i===7)spearFighter(o);if(i===5)lyraModel(o);if(i===2)blades7(o);
  o.userData.arms[1].rotation.x=1.14;
  d.party.push({o,i,x,z})
 }
}
function zero9(d){
 gauntlets9(hero);
 if(step!==9)road9(d,[27,35,23,32,28,31,26,31,51][step]);else port9(d);
 if(step===0){
  for(const [x,z,i] of [[-3.7,-7.5,0],[3.7,-17.9,1]]){
   const b=barrier9(x,z,6.51);
   b.people=[citizen9(x-1,z-1.4,i),citizen9(x+.59,z-1.5,i+2,.89)];d.marks.push(b)
  }
  memory(5.1,-5.57);line('Atlas-9  /  Two carriages. I can hear people under both of them.',4.2)
 }else if(step===1){
  d.convoy=group(area,0,0,-1);
  for(let i=0;i<4;i++){
   const o=civilian(i);d.convoy.add(o);o.position.set((i%2-.5)*1.75,0,(i>>1)*1.28-.68);
   if(i===1)o.scale.setScalar(.76)
  }
  d.dome=mesh(hero,'sphere',cyan,0,.54,0,4.41,3,4.41,true,.084);
  halo(hero,0,.107,0,4.38,cyan,true,true).userData.protect=true;
  d.safe=litPool(0,-29.4,mint,2.82);d.delay=1.5;
  for(const j of [-1,1]){A(iron,j*2.55,1.46,-30.87,.41,3,.48);A(mint,j*2.55,1.46,-30.56,.15,2.6,.094,true)}
  A(iron,0,3.11,-30.88,5.51,.48,.57);A(mint,0,3.11,-30.56,4.7,.13,.11,true)
  line('Cassian  /  Stay inside the ring. We walk together.',4.4)
 }else if(step===2){
  d.delay=4;droneSquad([[-4,-11],[4,-14],[0,-18]]);
  d.crew.push(links6(-5,-7,4,0),links6(5,-7,9,0));
  line('Darius  /  They’re coming around the sides. Pull them in!',3.6)
 }else if(step===3){
  d.tower=group(area,0,0,-2.1);
  mesh(d.tower,'tube',iron,0,.53,0,1.38,1.1,1.38);halo(d.tower,0,1.09,0,1.23,cyan);
  d.guns=group(d.tower,0,1.53,0);d.lane=1;
  mesh(d.guns,'tube',ink,0,-.22,0,.93,.66,.93);
  box(d.guns,iron,0,.176,.11,1.78,.69,1.18);
  box(d.guns,black,0,.22,.74,1.37,.45,.12);
  for(let i=-2;i<=2;i++)box(d.guns,i===0?amber:cyan,i*.23,.23,.82,.13,.13,.038,true);
  for(const k of [-1,1]){
   mesh(d.guns,'tube',ink,k*.53,.46,-.46,.34,1.84,.34).rotation.x=1.27;
   box(d.guns,steel,k*.91,.21,.08,.26,.97,.84);
   box(d.guns,cyan,k*.91,.45,.51,.14,.12,.045,true)
  }
  for(const k of [-1,1]){
   mesh(d.guns,'tube',edge,k*.53,.52,-.72,.265,3,.265).rotation.x=1.27;
   mesh(d.guns,'tube',cyan,k*.53,.84,-1.94,.288,.21,.288,true).rotation.x=1.27
  }
  for(let i=0;i<3;i++){
   const x=(i-1)*5.48;
   const target=halo(area,x,4.25,-16,1.48,cyan,false);
   const hot=halo(area,x,4.25,-16,1.93,amber,false,true);
   d.marks.push({x,target,hot})
  }
  pos.z=-.21;d.index=1;waveAir9(d);
  line('Nyra  /  I’ll mark them in amber. Take the gun.',3.1)
 }else if(step<=6){
  defenders9(d);
  if(step<6)for(let i=0;i<(soft?37:70);i++)d.arcs.push(missile9(i));
  if(step===4){
   terminal(0,-15.82,cyan);litPool(0,-15.45,cyan,1.77);
   d.arcs.forEach(a=>a.o.visible=false);d.king=father7(0,-28.5);d.king.visible=false;
   line('Zevran  /  Twelve on the ground. The sky is ours, Cass.',4.41)
  }else if(step===5){
   d.king=father7(0,-22.83);
   for(const [x,z] of [[-3.97,-5],[3.85,-10],[0,-16.39]]){
    const o=litPool(x,z,cyan,1.84);
    mesh(o,'gem',white,0,1.38,0,.15,.41,.15,true);halo(o,0,1.35,0,.64,cyan,false,true);
    d.marks.push({o,x,z})
   }
   line('Cassian  /  The missiles are hanging in the air. I can still feel the engines.',4.74)
  }else{
   d.king=father7(0,-16.91);
   d.uplink=terminal(0,-7.92,amber);d.log=relic(0,2.53,-7.92,gold);
   d.safe=litPool(0,-7.92,cyan,2.55);
   line('Atlas-9  /  Protect the uplink. I need six seconds to wipe the coordinates.',4.4)
  }
 }else if(step===7){
  for(const [i,x,z] of [[9,-3.9,-6],[2,4.14,-13.82],[4,-3,-22.17]]){
   const o=links6(x,z,i);o.rotation.z=-1.34;o.position.y=.36;
   const ring=litPool(x,z,amber,1.73);d.marks.push({o,x,z,i,ring})
  }
  d.ship=shipModel(area);d.ship.position.set(0,5,-24);d.ship.scale.setScalar(3.86);
  line('Nyra  /  Mark whoever can’t walk. I can get a line down to them.',4.23)
 }else if(step===8){
  for(const z of [-12,-29.5])d.marks.push(barrier9(0,z,15.67));
  d.ship=shipModel(area);d.ship.position.set(0,.16,-47.27);d.ship.scale.setScalar(4.34);
  litPool(0,-43.42,cyan,2.08);line('Nyra  /  The cargo ramp’s down. Move, Cass!',3.31)
 }else{
  d.earth=group(area,0,2.34,-25);
  mesh(d.earth,'sphere',0x246dad,0,0,0,5.04,5.04,5.04);
  mesh(d.earth,'sphere',cyan,0,0,0,5.22,5.22,5.22,true,.14);
  for(let j=0;j<43;j++){
   const a=group(d.earth);a.rotation.y=rng()*6.28;a.rotation.x=(rng()-.5)*2.62;
   mesh(a,'rock',j%3===0?white:0x5e9e83,0,0,4.89,.48+rng()*1.2,.81+rng()*.89,.32)
  }
  halo(d.earth,0,0,0,5.21,ice,false,true);glow(d.earth,0,0,0,cyan,17);
  d.nyra=links6(-2,-11.88,3,0);
  line('Nyra  /  We’re clear. I think we’re clear.',3.64)
 }
}
function waveAir9(d){
 if(!d.interceptor){
  d.interceptor=shipModel(area);
  d.interceptor.scale.setScalar(1.17);d.interceptor.rotation.y=PI;
  halo(d.interceptor,0,1,0,1.52,red,false,true)
 }
 d.index=[1,0,2,2,1,0][d.count];
 d.remaining=4.63;d.hits=0;d.interceptor.visible=true
}
function battery9(d,dt){
 const a=d.marks[d.index],aim=d.marks[d.lane];
 d.remaining-=dt*(d.boost?.47:1);
 const p=clamp(1-d.remaining/4.63,0,1);
 d.interceptor.position.set(a.x,4.48-p*2,-26+p*15);
 d.guns.rotation.y=-.34*(d.lane-1);
 for(const [i,m] of d.marks.entries()){
  m.target.visible=i===d.lane;m.hot.visible=i===d.index;m.hot.rotation.z=time
 }
 const locked=d.index===d.lane;
 if((held9('J')||keys.has('Mouse'))&&shot<=0){
  shot=.26;
  const muzzle=d.guns.localToWorld(v((d.hits%2?1:-1)*.54,.81,-1.82));
  const to=locked?around7(d.interceptor,1.21):aim.target.position;
  laser(muzzle,to,cyan,.15,.126);sparks(to,locked?amber:cyan,5);sound8('pulse');
  if(locked)d.hits++
 }
 task=locked?'Hold J   ·   Fire':'Aim '+(d.index<d.lane?'left   ·   A':'right   ·   D');
 detail='Ships down   ·   '+d.count+' / 6';
 if(d.hits>=4){
  sparks(around7(d.interceptor,1),amber,26);
  if(++d.count===6){
   d.interceptor.visible=false;next9('Nyra  /  You cleared the harbour.')
  }else waveAir9(d)
 }else if(d.remaining<=0){
  laser(around7(d.interceptor,1),around7(hero,1),red,.31,.12);hurt(16);
  waveAir9(d)
 }
}
function lift9(d,b){
 b.clear=true;b.ring.visible=false;wave(pos,cyan);sparks(around7(b.o,.8),amber,14);d.count++;d.heat=.63;
 sound8('vanish');shake=.24;
 if(b.people)line(d.count===1?'Cassian  /  Get to the blue line. Stay together.':'Cassian  /  Right behind you.',2)
}
function wrecks9(d,dt){
 for(const b of d.marks){
  if(!b.clear)continue;
  b.up+=dt;
  b.o.position.y=Math.min(6.6,b.up*6.8);
  b.o.rotation.z=clamp(b.up*.28,0,.35);
  if(b.people)for(const o of b.people){
   const walking=o.position.z>d.end+1.23;
   if(walking)o.position.z-=dt*3.62;
   o.userData.walk(time*9,walking);o.rotation.y=walking?0:PI
  }
 }
}
function harbour9(dt,d){
 const r=held9('R');
 if(step===0||step===8){
  wrecks9(d,dt);
  if(step===8)barrage9(d,dt);
  const left=d.marks.filter(a=>!a.clear).sort((a,b)=>dist(pos,a)-dist(pos,b));
  if(left.length){
   const b=left[0];
   touchPoint(b.x,b.z+1.44,step===0?3.52:4.18,'Q','Lift the wreckage',()=>lift9(d,b),step===0?'Rescued   ·   '+d.count*2+' / 4':'Blockades   ·   '+d.count+' / 2')
  }else if(step===0){
   if(d.marks.every(a=>a.up>1.29))next9('Atlas-9  /  Both carriages clear.')
  }else touchPoint(0,-43.48,3.25,'E','Board the Phoenix',()=>next9('Nyra  /  I’ve got you!'),'Cargo ramp')
 }else if(step===1){
  const p=d.convoy.position,range=dist(p,pos),walking=r&&range<=3.47;
  shield=r?.2:0;d.dome.visible=r;
  if(walking){
   p.z-=dt*3.92;p.x+=clamp(pos.x-p.x,-1,1)*dt*1.37
  }else if(r&&range<6){
   p.x+=clamp(pos.x-p.x,-1,1)*dt*2;p.z+=clamp(pos.z-p.z,-1,1)*dt*1.81
  }
  for(const [i,o] of d.convoy.children.entries())o.userData.walk(time*8+i,walking);
  if(d.delay<=0){
   const hit=p.clone().add(v(.42,1.08,0));laser(hit.clone().add(v(7,12,-7)),hit,coral,.23,.092);
   if(r&&range<=4.4){sparks(hit,cyan,12);sound8('clash')}
   else {if(!r)hurt(8);line('Cassian  /  Back under the shield!',1.83)}
   d.delay=2.41
  }
  if(range>3.5)mark(p.x,p.z,0,'Regroup with the evacuees');
  else mark(0,-29.4,0,'Keep the convoy inside the dome');
  task=range>3.5?'Return to the family':!r?'Hold R   ·   Raise the dome':walking?'Stay beside the family':'Move with them';
  if(p.z<=-28.41&&Math.abs(p.x)<2.9)next9('Mira  /  All four aboard.');
  else if(p.z<-28.41){p.z=-28.5;p.x*=Math.exp(-dt*2)}
 }else if(step===2){
  const f=closest(),n=live().length;
  if(f){
   if(held9('F')&&shot<=0&&dist(pos,f.node.position)<3.75)attack(true);
   if(d.delay<0){
    const a=d.crew[d.stage%2];d.delay=3.8;
    laser(around7(a,1.32),f.node.position,plasma,.21,.086);deal(f,14)
   }
  }
  if(!n){
   if(d.stage===0){
    d.stage=1;droneSquad([[-6,-17],[6,-14],[1,-18],[-3,-15]]);
    line('Atlas-9  /  Second wave. Left flank.',2.13)
   }else next9('Darius  /  To the gun!')
  }
  detail='Wave '+(d.stage+1)+' / 2   ·   '+n+' drones'
 }else if(step===3)battery9(d,dt);
 else if(step===4)touchPoint(0,-15.57,2.84,'E','Give the launch order',()=>{
  pos.set(.76,0,-14.22);hero.rotation.y=0;
  d.arcs.forEach(a=>a.o.visible=true);
  shot9('still',[[0,'Cassian  /  All batteries. Fire.'],[3.17,'Darius  /  We’ve got them. Look at them turn.'],[6.3,'Elara  /  Cass, the missiles.'],[9.68,'Cassian  /  Everyone? Can anyone hear me?']],13.6,()=>briefing(5))
 },'Planetary defence');
 else if(step===5){
  const a=d.marks.filter(m=>m.o.visible).sort((a,b)=>dist(a,pos)-dist(b,pos))[0];
  if(a){
   const near=close(pos,a,2.4);
   mark(a.x,a.z,0,'Kinetic charge   ·   '+d.count+' / 3');
   shield=r?.16:0;
   if(charge9(d,dt,near,'R',1)){
    a.o.visible=false;d.count++;sparks(around7(a.o,1.09),cyan,19);shake=.17;
    if(d.count===3)line('Cassian  /  I’ve got everything they had.',3.16)
   }
  }else touchPoint(0,-22.47,3.63,'Q','Release the full charge',()=>{
   hero.rotation.y=0;pos.set(-.46,0,-19.55);
   shot9('impact',[[0,'Vaelith  /  The sky was getting crowded.'],[4.57,'Cassian  /  This is for Elarion.'],[9.37,'Vaelith  /  You have mistaken my restraint for the limits of my ability.']],14.36,()=>briefing(6))
  },'Gauntlets at full charge')
 }else if(step===6){
  const p=point(0,-7.92);
  mark(0,-7.92,0,'Erase the coordinates');
  const near=close(pos,p,2.64);shield=near&&r?.18:0;
  const full=charge9(d,dt,near,'R',6);
  if(near)task='Hold R   ·   Protect uplink   '+Math.round(d.action*100)+'%';
  if(d.count<d.party.length&&(d.action*11>=d.count+1||full)){
   const a=d.party[d.count++];laser(around7(d.king,2),around7(a.o,1.34),gold,.28,.14);
   sparks(around7(a.o,1.21),amber,10);a.fall=1;shake=.14
  }
  for(const a of d.party)if(a.fall){
   a.o.rotation.z=Math.min(1.34,a.o.rotation.z+dt*5);a.o.position.y=.36*a.o.rotation.z
  }
  if(full){
   d.party.forEach(a=>{a.o.rotation.z=1.34;a.o.position.y=.45});
   shot9('address',[[0,'Atlas-9  /  Erasure complete.'],[2.91,'Vaelith  /  Six seconds ago, it was all still here.'],[6.3,'Atlas-9  /  He read the earlier copy. He knows where Probability is.'],[10.11,'Nyra  /  Everybody still breathing, give me a light.']],13.59,()=>briefing(7))
  }
 }else if(step===7){
  d.ship.position.y=5+.32*sin(time*1.21);
  for(const m of d.marks)if(m.sent){m.o.position.y+=dt*6.7;if(m.o.position.y>11)m.o.visible=false}
  const a=d.marks.filter(m=>!m.sent).sort((a,b)=>dist(pos,a)-dist(pos,b))[0];
  if(a)touchPoint(a.x,a.z,2.8,'E','Tether '+cast[a.i][0],()=>{
   a.sent=true;a.ring.visible=false;laser(around7(a.o,1),around7(d.ship,1),cyan,1.38,.13);sound8('vanish');
   d.count++;line('Nyra  /  '+(d.count===3?'Last one aboard.':cast[a.i][0]+', I have you.'),2.48)
  },'Rescued   ·   '+d.count+' / 3');
  else if(d.marks.every(m=>!m.o.visible))next9('Nyra  /  Now you, Cass.')
 }else{
  d.earth.rotation.y=time*.085;
  touchPoint(0,-11.62,2.77,'E','Watch the horizon',()=>{
   pos.set(.71,0,-11.53);hero.rotation.y=0;
   shot9('earth',[[0,'Cassian  /  Nyra, turn us round. There are people down there.'],[4.13,'Nyra  /  I know. I watched this happen once before.'],[9.66,'Cassian  /  Earth control, this is the Phoenix.'],[13.63,'Cassian  /  Earth control, please.']],17.52,finishChapter)
  },'Observation port')
 }
}
function airGarden9(d){
 for(let i=0;i<(soft?19:36);i++){
  const k=i%2?1:-1,x=k*(6.4+rng()*13),z=-rng()*41,y=.86+rng()*9;
  const o=group(area,x,y,z);
  mesh(o,'cone',i%3?gold:mint,0,0,0,.135,.38,.135,true);
  for(const s of [-1,1])box(o,brass,0,s*.19,0,.269,.042,.268);
  glow(o,0,0,0,gold,.94);d.lights.push({o,x,y})
 }
 for(const k of [-1,1])for(let j=0;j<3;j++){
  const o=group(area,k*(11+rng()*5),rng()*6+2,-j*13-5);
  const r=1.51+rng()*2.26;
  mesh(o,'sphere',ice,0,0,0,r,r,r,true,.097);halo(o,0,0,0,r,mint,false,true);
  mesh(o,'rock',0x2f504e,0,-r*.33,0,r*.77,r*.35,r*.67);
  for(let n=0;n<8;n++){
   const x=(rng()-.5)*r,z=(rng()-.5)*r,h=.73+rng()*r*.42;
   box(o,lapis,x,h*.5-r*.13,z,.36,h,.41);
   box(o,amber,x,h-r*.18,z,.31,.057,.43,true)
  }
  d.lights.push({o,x:o.position.x,y:o.position.y})
 }
}
function slab9(x,z,w,length){
 const o=group(area,x,0,z);
 box(o,0x354061,0,-.28,0,w,.56,length);
 for(const j of [-1,1]){
  box(o,edge,0,.006,j*(length*.5-.065),w-.54,.011,.13);
  box(o,brass,j*.32,.009,0,.052,.018,length)
 }
 for(const j of [-1,1]){
  box(o,brass,j*(w*.5-.14),-.08,0,.256,.27,length);
  box(o,mint,j*(w*.5-.28),.043,0,.064,.042,length,true);
  box(o,ice,0,-.27,j*length*.5,w,.06,.05,true)
 }
 return o
}
function table9(d,x,z){
 const o=group(area,x,0,z);d.model=o;
 mesh(o,'tube',steel,0,.68,0,1.1,1.3,1.1);halo(o,0,1.34,0,1.09,teal);
 for(const [i,c] of [red,ice,iris,mint,gold].entries()){
  const a=i*PI*.4;
  mesh(o,'gem',c,sin(a)*.94,1.89,cos(a)*.94,.094,.29,.094,true);
  glow(o,sin(a)*.94,1.89,cos(a)*.94,c,.73)
 }
 mesh(o,'sphere',cyan,0,2.07,0,.49,.49,.49,true,.29);halo(o,0,2.07,0,.62,cyan,false)
}
function bottle9(d){
 if(step!==0)airGarden9(d);
 if([0,7,8].includes(step))d.board=buildBoard9(step);
 if(!step){
  port9(d);d.gate=arch(0,2.63,-11.5,2.71,ice);
  regulator(0,2.63,-11.35,2.31,plasma);terminal(0,-8.94,ice);
  d.window=mesh(d.gate,'sphere',cyan,0,0,0,.02,.02,.02,true,.4);
  line('Lyra  /  The fracture is still here. Right where I left it.',4.4)
 }else if(step===1){
  d.limit=3.7;d.end=-36;
  for(const [z,len] of [[-1,10],[-16,8],[-30,8],[-37,6]]){
   floor(0,z,8,len,0,lapis,false);
   for(const k of [-1,1])A(mint,k*3.85,.03,z,.094,.046,len,true)
  }
  // Two missing spans of six metres each, from -6 to -12 and -20 to -26.
  for(const z of [-9,-23]){
   const parts=[];
   for(let i=0;i<3;i++)parts.push(slab9(0,z+2-i*2,7.98,2));
   d.marks.push({z,parts,p:0,done:false});
   R(0,.05,z+4.16,1,ice)
  }
  dreamDoor(-36.57);line('Lyra  /  Look below us. The bridge is still falling.',3.64)
 }else if(step===2){
  d.limit=4.36;d.end=-32;walkway(4,-34);
  for(let j=0;j<4;j++){
   const z=-6-j*6.2,gate=group(area,0,0,z),o=group(gate,0,7,0);
   for(const k of [-1,1])box(gate,iron,k*4.84,3.6,0,.38,7.63,.6);
   box(gate,brass,0,7.24,0,10.22,.29,.61);
   box(o,brass,0,-3.11,0,.13,6.28,.15);
   const bob=mesh(o,'gem',coral,0,-5.84,0,.98,1.7,.52,true);
   halo(o,0,-5.89,0,1.23,amber,false);
   d.marks.push({z,gate,o,bob,opacity:1,contact:false,t:.56+j*1.93,rate:1.78+.26*j})
  }
  d.exitZ=-28.56;
  A(cyan,0,.046,d.exitZ,9.32,.048,.25,true);
  dreamDoor(-33.3);line('Orion  /  Four different speeds. Can you make them agree?',3.44)
 }else if(step===3){
  walkway(4,-16);d.limit=4;d.end=-8;
  for(const [i,x] of [-4,0,4].entries()){
   const hand=regulator(x,2.95,-9.71,1.61,cyan);
   const lit=halo(area,x,2.95,-9.53,1.86,mint,false);
   const cursor=B('gem',gold,x,4.78,-9.47,.18,.29,.13,true);
   const beam=A(gold,x,4.43,-9.51,.07,.66,.043,true);
   d.marks.push({x,hand,lit,cursor,beam,angle:[3.6,.73,3.23][i],rate:[1.16,1.64,2.12][i]})
  }
  line('Lyra  /  When all three clocks strike twelve, we’ll see the way through.',4.7)
 }else if(step===4){
  // The two realities share only the four landing islands.
  d.limit=7.14;d.end=-31.68;d.layer=0;
  floors.push({x:0,z:-14,w:15,d:38,y:0});
  for(let i=0;i<4;i++){
   const x=[0,-3,3,0][i],z=-i*10;
   slab9(x,z,8.12,4.18);litPool(x,z,white,1.27);d.marks.push({x,z});
   if(i<3){
    const mid=[-2.91,0,2.91][i],at=z-5,o=slab9(mid,at,3.17,6.04);
    const echo=A(i%2?cyan:iris,mid,.02,at,3.12,.032,5.94,true,.145);
    const rim=halo(o,0,.18,0,.74,i%2?cyan:iris);
    d.arcs.push({x:mid,z:at,o,echo,rim,layer:1-i%2})
   }
  }
  dreamDoor(-31.2);line('Lyra  /  White stone is real in both places. Change worlds there.',4.35)
 }else{
  const length=step===9?35:24;
  d.limit=6.6;d.end=3-length;walkway(4,-length);
  for(const k of [-1,1])for(let n=0;n<5;n++){
   bloom(k*(5.2+.64*rng()),1-5.8*n,.61+.37*rng());
   const o=citizen9(k*(7.62+rng()*1.33),-1-n*4.12,n%5);
   o.rotation.y=-k*1.32;
   B('tube',0x313b5f,o.position.x,-.27,o.position.z,1.58,.54,1.58)
  }
  if(step===5){
   d.cass=links6(-2.73,-10.62,0,0);gauntlets9(d.cass);d.sister=citizen9(-2.73,-14.36,3);
   litPool(-2.73,-10.9,cyan,1.72);memory(4.21,-6);
   line('Cassian  /  The signal’s ten metres away.',3.09)
  }else if(step===6){
   d.mira=links6(-1,-9.25,8,0);d.girl=citizen9(-.92,-12.13,5,.62);
   d.screen=A(ice,0,1.78,-10.85,11,3.63,.1,true,.33);d.knock=halo(area,.32,1.16,-10.76,.45,white,false,true);
   d.knock.visible=false;litPool(.83,-9.43,mint,1.43);
   line('Mira  /  There’s glass between us. Lyra, she knows a signal.',4.44)
  }else if(step===7){
   d.nyra=links6(1.63,-10.68,3,-.78);terminal(2.44,-11.49,plasma);litPool(2.44,-11.49,cyan,1.35);
   for(let j=0;j<5;j++){
    const o=citizen9(j*1.49-3,-15.66+sin(j),j);
    o.visible=false;d.crew.push(o)
   }
   line('Nyra  /  I used to know every voice on this frequency.',4.36)
  }else if(step===8){
   d.elder=links6(-1.39,-12.69,5);lyraModel(d.elder,true);
   table9(d,0,-11.13);litPool(0,-10.7,teal,1.74);dreamDoor(-17.63);
   line('The older Lyra  /  I knew you’d keep that screw.',3.61)
  }else{
   for(const [i,x] of [-3,3,0].entries()){
    const z=-6-i*8,ring=litPool(x,z,mint,2.01),people=[];
    for(let n=0;n<3;n++){
     const o=citizen9(x+1.13*(n-1),z-.62+(n%2)*.37,n+i,n===2?.78:1);
     people.push(o);d.crew.push(o)
    }
    d.marks.push({x,z,ring,people})
   }
   d.elder=links6(2.5,-28.62,5);lyraModel(d.elder,true);
   regulator(0,3.65,-31.91,2.91,gold);
   line('Lyra  /  They’re slipping out of time. I can anchor a few seconds.',3.86)
  }
 }
}
function island9(d,x,z){
 return d.marks.find(a=>Math.abs(a.z-z)<=2.05&&Math.abs(a.x-x)<3.99)
}
function legalNine(d,x,z){
 if(level===17&&step===0&&d.marks.some(b=>b.up<.38&&Math.abs(x-b.x)<3.55&&Math.abs(z-b.z)<1.17))return false;
 if(level===17&&step===1&&held9("R")&&dist({x,z},d.convoy.position)>2.62&&dist({x,z},d.convoy.position)>dist(pos,d.convoy.position))return false;
 if(level===17&&step===8&&d.marks.some(b=>b.up<.39&&z<b.z+1.25))return false;
 if(level===18&&step===4)return !!island9(d,x,z)||d.arcs.some(a=>a.layer===d.layer&&Math.abs(a.x-x)<1.55&&Math.abs(a.z-z)<3.08);
 return true
}
function solveNine(){
 const d=sceneData;sound8('vanish');
 if(!step)shot9('seam',[[0,'Lyra  /  Six years of trying to close this thing.'],[3.39,'Cassian  /  That’s a street. I can see people on it.'],[6.49,'Lyra  /  Hold on to me.']],8.68,()=>briefing(1));
 else if(step===7)shot9('home',[[0,'Tower  /  Phoenix, you are six minutes late for your slot.'],[4.34,'Nyra  /  Say that again.'],[6.77,'Tower  /  Nyra? We’ve been keeping a light on for you.'],[10.55,'Nyra  /  I can see it. I can see all of you.']],14.75,()=>briefing(8));
 else shot9('truth',[[0,'Lyra  /  On Kryos, you told me to let him collect all five. Why?'],[4.73,'The older Lyra  /  The Engine made this place. These people are still inside it.'],[9.21,'The older Lyra  /  Destroy it now and everyone here dies. Only all five Axioms can carry them home.'],[15.02,'Lyra  /  What happens if Vaelith switches it on?'],[18.65,'The older Lyra  /  You’ll go home. But he’ll have chosen every word you’ll ever say.'],[23.6,'Lyra  /  Then how long do we…']],26.24,()=>briefing(9))
}
const slowTime9={normal:4.53,assisted:8},lyraDepth9=.16;
function clearView9(a,clearance){
 // The chase camera follows behind Lyra. Fade only gates she has safely cleared.
 const opacity=Math.round(8*clamp(1-clearance/1.2,0,1))/8;
 if(a.opacity===opacity)return;
 a.opacity=opacity;a.gate.visible=opacity>0;
 if(a.gate.visible)a.gate.traverse(part=>{
  if(part.isMesh)part.material=material(part.material.color.getHex(),!!part.material.isMeshBasicMaterial,opacity)
 })
}
function crystalHits9(a,player){
 // Slice the octahedron at the closest point within Lyra's depth.
 const {position,scale}=a.bob;
 const depth=Math.max(0,Math.abs(player.z-a.z)-lyraDepth9);
 if(depth>=scale.z)return false;
 const fraction=1-depth/scale.z,rx=scale.x*fraction,ry=scale.y*fraction;
 const s=sin(a.o.rotation.z),c=cos(a.o.rotation.z);
 const halfW=.22,halfH=1.02;
 const dx=player.x-(a.o.position.x-position.y*s);
 const dy=player.y+halfH-(a.o.position.y+position.y*c);
 // Test the upright body and the rotated diamond on both sets of edge normals.
 if(Math.abs(dx)>halfW+Math.max(rx*c,ry*Math.abs(s))||
    Math.abs(dy)>halfH+Math.max(rx*Math.abs(s),ry*c))return false;
 for(const sign of [-1,1]){
  const nx=ry*c-sign*rx*s,ny=ry*s+sign*rx*c;
  if(Math.abs(dx*nx+dy*ny)>rx*ry+halfW*Math.abs(nx)+halfH*Math.abs(ny))return false
 }
 return true
}
function thorne9(dt,d){
 const localdt=dt*(d.slow>0?.18:1);
 if(step===0||step===7||step===8){
  const x=step===7?2.44:0,z=!step?-8.91:step===7?-11.49:-11.13;
  touchPoint(x,z,2.64,'E',!step?'Route the pulse':step===7?'Tune the receiver':'Inspect the model',()=>board9(d.board),!step?'First experiment':step===7?'Emergency frequency':'Continuum Engine');
  if(!step)d.dials[0].rotation.z=time*1.22;
  else if(d.model)d.model.rotation.y+=dt*.18
 }else if(step===1){
  const next=d.marks.find(a=>!a.done);
  for(const a of d.marks){
   if(!a.done){
    const near=Math.abs(pos.z-(a.z+3.38))<3.81;
    if(a===next&&near&&held9('Q'))a.p=Math.min(1,a.p+dt*.61);
    for(const [j,o] of a.parts.entries()){
     const p=clamp(a.p*2.06-j*.53,0,1);
     o.position.y=-(1-p)*(3.64+j+.28*sin(time+j));o.rotation.z=(j%2?1:-1)*(1-p)*.62;
     o.position.x=(j%2?-1:1)*(1-p)*1.16
    }
    if(a===next){
     mark(0,a.z+3.73,0,'Spans restored   ·   '+d.count+' / 2');
     if(near)task='Hold Q   ·   Rewind   '+Math.floor(100*a.p)+'%';
     if(a.p>=1){
      a.done=true;d.count++;floors.push({x:0,z:a.z,w:8,d:6,y:0});wave(point(0,a.z),cyan);sound8('vanish')
     }
    }
   }
  }
  if(!next)touchPoint(0,-35.43,2.75,'E','Enter the clockworks',()=>next9('Lyra  /  Step where I step.'),'Bridge restored')
 }else if(step===2){
  let passed=0;
  for(const a of d.marks){
   a.t+=localdt*a.rate;
   a.o.rotation.z=sin(a.t)*.91;
   const touching=crystalHits9(a,pos);
   if(touching&&!a.contact&&inv<=0){
    hurt(13);shake=.18;line('Wait for the crystal to swing clear, then cross.',1.92)
   }
   a.contact=touching;
   const clearance=a.z-a.bob.scale.z-lyraDepth9-pos.z;
   if(clearance>0)passed++;
   clearView9(a,clearance)
  }
  mark(0,-31.34,0,'Pendulums   ·   '+passed+' / '+d.marks.length);
  if(pos.z<=d.exitZ)prompt('E','Enter the synchroniser',()=>next9('Orion  /  Three clocks ahead.'))
 }else if(step===3){
  for(let i=0;i<3;i++){
   const a=d.marks[i];
   if(i>=d.count)a.angle=(a.angle+a.rate*localdt)%(2*PI);
   a.hand.rotation.z=-a.angle;
   a.ready=Math.min(a.angle,PI*2-a.angle)<(d.boost?.98:.54);
   a.lit.visible=i<d.count||i===d.count&&a.ready;
   a.cursor.visible=a.beam.visible=i===d.count;
   if(a.cursor.visible)a.cursor.material=material(a.ready?mint:gold,true)
  }
  const active=d.marks[d.count];
  if(active){
   task=active.ready?'Q   ·   Lock now':'Watch the '+['left','centre','right'][d.count]+' clock';
   detail='In sync   ·   '+d.count+' / 3'
  }
 }else if(step===4){
  const pad=island9(d,pos.x,pos.z);
  for(const a of d.arcs){a.o.visible=d.layer===a.layer;a.echo.visible=!a.o.visible}
  const index=d.marks.indexOf(pad);
  detail=d.layer?'Elarion   ·   Violet':'Earth   ·   Blue';
  if(index===3)touchPoint(0,-30.1,3.72,'E','Cross into the settlement',()=>next9('Mira  /  I recognise this street.'),detail);
  else{
   const path=d.arcs[index<0?clamp(Math.floor(-pos.z/10),0,2):index];
   if(pad&&path.layer!==d.layer)prompt('Q','Switch to '+(d.layer?'Earth':'Elarion'),()=>{
    d.layer=1-d.layer;sound8('vanish');wave(pos,d.layer?iris:cyan)
   });
   else{
    mark(path.x,path.z-(pad?0:5),0,detail);
    if(pad&&Math.abs(pos.x-path.x)>1.48)task=pos.x>path.x?'Move left to the solid span':'Move right to the solid span'
   }
  }
 }else if(step===5){
  touchPoint(-2.73,-10.62,2.73,'E','Connect Cassian’s receiver',()=>{
   pos.set(.88,0,-8.91);
   shot9('sister',[[0,'His sister  /  You always leave that thing on too loud.'],[3.7,'Cassian  /  I’m sorry. I should have gone back.'],[7.3,'His sister  /  I was on the last boat, Cass. We got everybody off.'],[11.62,'Cassian  /  I missed you.'],[14.28,'His sister  /  That’s the bit I was waiting for.']],17.93,()=>briefing(6))
  },'A familiar signal')
 }else if(step===6){
  d.knock.visible=d.heat>0;d.knock.scale.setScalar(1.25-d.heat);
  const near=close(pos,point(.83,-9.43),2.94);
  mark(.83,-9.43,0,'Three means I’m here   ·   Two means I know');
  if(d.count<3){
   if(near)prompt('Q','Knock   ·   '+d.count+' / 3',()=>{
    d.count++;d.heat=.69;d.delay=.92;sound8('tumbler')
   })
  }else if(d.count<5){
   task='Listen for the reply';
   if(d.delay<0){d.count++;d.heat=.73;d.delay=.89;sound8('tumbler');d.knock.position.x=-.79}
  }else if(near)prompt('E','Lower the glass',()=>{
   pos.set(1.57,0,-9.51);
   shot9('embrace',[[0,'Her daughter  /  Mum?'],[2.68,'Mira  /  I’ve got you.'],[6.03,'Her daughter  /  You can stop counting now.']],9.51,()=>briefing(7))
  })
 }else{
  d.dials[0].rotation.z=-time*.46;
  const a=d.marks[d.count];
  if(a){
   mark(a.x,a.z,0,'Anchored   ·   '+d.count+' / 3');
   const near=close(pos,a,2.81);
   a.people.forEach((o,i)=>o.position.y=.31+.32*sin(time*4+i));
   if(charge9(d,dt,near,'Q',1.51)){
    a.ring.visible=false;d.count++;a.people.forEach(o=>o.position.y=0);
    line(['Lyra  /  Stay with me.','Cassian  /  It’s happening all down the street.','The older Lyra  /  Look up.'][d.count-1],3)
   }
  }else touchPoint(0,-29.81,2.88,'E','Read the clock',()=>{
   pos.set(-1.63,0,-27.41);
   shot9('fade',[[0,'Lyra  /  No. I just fixed that.'],[4.27,'The older Lyra  /  This place was never built to last.'],[9.06,'35:59:59']],13.38,finishChapter)
  },'Time remaining')
 }
}
function film9(d,dt){
 d.clock+=dt;
 const t=d.clock,prev=t-dt,once=n=>t>=n&&prev<n;
 const ease=(a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)};
 const f=d.frame+1;
 if(f<d.lines.length&&t>=d.lines[f][0]){
  d.frame=f;line(d.lines[f][1],(d.lines[f+1]?.[0]||d.duration)-t+.06)
 }
 switch(d.cinema){
  case 'still':{
   const u=ease(.21,5.35);
   for(const a of d.arcs)a.o.position.set(a.x,a.y-4.6+u*5.13,a.z+10-u*14);
   d.king.visible=t>=5.42;d.king.position.z=-27.4+ease(5.41,13.4)*9.21;
   animateSuit(d.king,t*6,t>=5.42?1:0,false,false);
   if(t<5.38&&time%.19<dt){
    const a=d.party[Math.floor(rng()*d.party.length)];
    laser(around7(a.o,1.41),point((rng()-.5)*20,-32,9+rng()*6),abilities[a.i][2],.13,.058)
   }
   if(once(5.43)){sound8('vanish');wave(d.king.position,plasma)}
   break
  }
  case 'impact':{
   const p=ease(1.56,4.92),u=ease(4.73,6.03),hit=ease(6.13,8.19);
   d.king.userData.arms[0].rotation.x=1.38*ease(.21,2)+.17*u;
   for(const a of d.arcs){a.o.position.y=a.y+p*36;a.o.rotation.x=.3+1.28*p}
   pos.z=-19.55-u*1.97;
   if(once(6.07)){sound8('clash');shake=.7;wave(pos,gold);sparks(around7(hero,1.68),plasma,27)}
   if(t>6.07&&t<8&&time%.19<dt)wave(pos,cyan);
   for(const a of d.city){a.o.position.y=-a.h*hit;a.o.rotation.z=Math.sign(a.x)*hit*.42}
   break
  }
  case 'address':{
   d.log.position.lerpVectors(v(0,2.53,-7.92),v(-1,2.49,-16.74),ease(3.5,5.93));
   d.log.rotation.y=t*2;d.king.userData.arms[1].rotation.x=1.43*ease(2.38,5.4);
   if(once(5.97)){d.log.visible=false;wave(d.king.position,gold);sound8('vanish')}
   break
  }
  case 'earth':{
   const p=ease(3.37,9.02);d.earth.scale.setScalar(1-p*.997);d.earth.rotation.y+=dt*.23;
   if(t>4&&t<9&&time%.068<dt)sparks(d.earth.position,ice,2);
   if(once(9.02)){d.earth.visible=false;wave(d.earth.position,cyan);sound8('vanish')}break
  }
  case 'seam':{
   d.window.scale.set(2.69*ease(.38,4.53),2.69*ease(.01,2.31),.21);
   d.gate.rotation.z=t*.53;d.dials[0].rotation.z=-3*t;
   if(time%.16<dt)sparks(d.gate.position,cyan,2);break
  }
  case 'sister':{
   const p=ease(.6,4.24);d.sister.position.z=-14.36+p*3;
   d.cass.userData.arms.forEach(a=>a.rotation.x=p*1.46);
   d.sister.userData.walk(time*8,p<1);d.cass.userData.body.rotation.x=-p*.23;break
  }
  case 'embrace':{
   d.screen.position.y=1.78-4*ease(.08,2.29);
   d.girl.position.z=-12.13+ease(1.34,3.53)*2.34;d.girl.userData.walk(time*10,t<3.5);
   d.mira.position.y=-.59*ease(1,2.86);d.mira.userData.body.rotation.x=-.29;
   d.mira.userData.arms.forEach(a=>a.rotation.x=ease(1.42,3.23)*1.34);break
  }
  case 'home':d.crew.forEach((o,i)=>{o.visible=t>i+1.06;o.position.z=-15.66+sin(i)+ease(1+i,6+i)*2.42});break;
  case 'truth':d.model.rotation.y+=dt*.53;d.elder.userData.arms[0].rotation.x=.42+.38*sin(t);break;
  case 'fade':{
   d.dials[0].rotation.z=t<8.67?-2*t:-.104;
   d.crew.forEach((o,i)=>{
    if(once(.58+i*.83)){o.visible=false;sparks(around7(o,1),gold,18);sound8('vanish')}
   });
   break
  }
 }
 if(t>=d.duration){if(d.cb)d.cb();else briefing(step+1)}
}
function stepNine(dt){
 const d=sceneData;
 for(const key of ['slow','delay','heat'])d[key]-=dt;
 for(const o of d.rings)o.rotation.z+=dt*.31;
 for(const a of d.lights){a.o.position.y=a.y+sin(time*.56+a.x)*.53;a.o.rotation.y+=dt*.13}
 for(const a of d.stream)a.o.position.x=a.x+sin(time*.29+a.y)*3;
 if(d.cinema)film9(d,dt);
 else if(level===17)harbour9(dt,d);else thorne9(dt,d)
}
function keyNine(code){
 const d=sceneData;
 if(interact&&code==='Key'+btn){const f=interact;interact=null;f();return}
 if(level===17){
  if(step===3){
   if(['KeyA','ArrowLeft','KeyF'].includes(code))d.lane=Math.max(0,d.lane-1);
   if(['KeyD','ArrowRight','KeyX'].includes(code))d.lane=Math.min(2,d.lane+1);
   return
  }
  if((step===2||step===8)&&code==='KeyR'&&guard<=0){
   shield=d.boost?6:3.93;guard=6.18;wave(pos,cyan);sound8('vanish')
  }
  if(step===2&&code==='KeyQ'&&power<=0){
   power=3.77;d.heat=.46;sound8('vanish');wave(pos,cyan);
   for(const [i,f] of live().entries()){
    f.node.position.set(pos.x+(i%3-1)*1.54,1.42,pos.z-2.61);f.stun=2.77;deal(f,47)
   }
  }
  if(step===2&&code==='KeyF')attack(true);
  if([2,8].includes(step)&&code==='KeyC'&&roll<-.16){roll=.33;inv=.69}
 }else{
  if([2,3].includes(step)&&code==='KeyR'&&power<=0){
   d.slow=d.boost?slowTime9.assisted:slowTime9.normal;power=d.slow+.86;wave(pos,ice);sound8('vanish')
  }
  if(step===3&&code==='KeyQ'){
   const a=d.marks[d.count];
   if(a.ready){
    a.angle=0;a.hand.rotation.z=0;sound8('tumbler');wave(point(a.x,-9.63),mint);
    if(++d.count===3)next9('Orion  /  Twelve. All three.')
   }else{line('Wait for the green ring. R slows the hands.',2.47)}
  }
 }
}
function poseNine(){
 const d=sceneData,{body,arms}=hero.userData;
 if(level===17&&step===3){
  arms.forEach(a=>a.rotation.x=1.11);hero.rotation.y=d.guns.rotation.y
 }
 if(d.cinema==='impact'){
  arms[1].rotation.x=1.86*clamp((d.clock-3.76)/1.62,0,1);body.rotation.x=-.11
 }else if((held9('R')||d.heat>0&&level===17||d.action>0)&&!d.cinema){
  arms[0].rotation.x=1.36;arms[1].rotation.x=1.54
 }
 if(d.hair)d.hair.rotation.x=-.23+sin(time*4.13)*.14+speed*.07
}
function lensNine(dt,snap){
 const d=sceneData,t=d.clock,portrait=innerHeight>innerWidth;
 let eye,look;
 switch(d.cinema){
  case 'still':
   eye=t<6?v(5.42-t,3.62,-4.84):v(-3.23+.3*t,2.46,-12.4);
   look=t<6?v(0,5.23,-20):v(0,2.46,d.king.position.z);break;
  case 'impact':
   eye=t<4.41?v(-6.37,3.12,-14.3):v(5.08+.49*Math.max(t-7,0),2.02,-20.46);
   look=t<4.41?v(0,5.11,-21.9):v(0,1.72,-21.82);break;
  case 'address':eye=v(3.35-.32*t,3.57,-4.01);look=v(0,1.88,-13.72);break;
  case 'earth':eye=v(-1.56+t*.09,2.27,-6.28-.23*t);look=v(.05,2.03,-20);break;
  case 'seam':eye=v(2.21-t*.22,2.74,-3.91-.31*t);look=v(0,2.34,-11.24);break;
  case 'sister':eye=v(1.28,1.97,-13.89+.27*t);look=v(-2.73,1.42,-11.26);break;
  case 'embrace':eye=v(-4.42,1.39,-8.19-.36*t);look=v(-1,.98,-9.76);break;
  case 'home':eye=v(-2.73+.13*t,1.86,-8.32);look=v(.85,1.28,-12.41);break;
  case 'truth':eye=v(4.48,2.46,-8.91-.19*t);look=v(-.58,1.73,-11.42);break;
  case 'fade':
   eye=t<8?v(5.16,3.05+t*.27,1.24-t*.71):v(1.4,3.47,-20.4-.41*(t-8));
   look=t<8?v(0,1.31,-7-t*2.66):v(0,3.64,-31.91);break;
  default:
   if(level===17&&step===3){eye=v(0,3.02,4.62);look=v(0,3.35,-14)}
   else if(level===17&&step===1){eye=v(pos.x*.78,6.48,pos.z+8.68);look=v(pos.x*.82,.82,pos.z-1.7)}
   else if(level===17&&step===6){eye=v(pos.x*.5,6.61,Math.max(2.61,pos.z+7.54));look=v(0,.78,-8.62)}
   else if(level===18&&step===3){eye=v(0,2.61,4.38);look=v(0,2.66,-9.74)}
   else if(level===18&&step===4){eye=v(pos.x*.53,10.23,pos.z+5.1);look=v(0,0,pos.z-4.68)}
   else return false
 }
 camYaw=camPitch=0;
 if(portrait)eye.lerp(look,d.cinema?-.6:-.81);
 if(shake>0)eye.y+=sin(time*70)*shake*.63;
 cam.position.lerp(eye,snap?1:1-Math.exp(-dt*6.5));cam.lookAt(look);cam.updateMatrixWorld();return true
}
function hudNine(){
 const d=sceneData;
 if(d.cinema)return;
 if(finish){txt('power','');txt('tip','');return}
 const ready=power>0?'   '+Math.ceil(power)+'s':'';
 if(level===17){
  txt('power',step===2?'Q   Pull'+ready+'   ·   R   Shield'+(guard>0?'  '+Math.ceil(guard)+'s':''):step===3?'Harbour cannon':step===1?'R   Escort dome':step===8?'Q   Lift   ·   R   Shield'+(guard>0?'  '+Math.ceil(guard)+'s':''):'Kinetic gauntlets');
  if(step===0)txt('tip','WASD   Move   ·   Q   Lift   ·   H   Hint');
  if(step===1)txt('tip','Hold R   Shield   ·   H   Hint');
  if(step===2)txt('tip','J   Fire   ·   F   Strike   ·   C   Roll   ·   H   Assist');
  if(step===3)txt('tip','A D   Aim   ·   J   Fire   ·   H   Assist');
  if(step===5||step===6)txt('tip','Hold R   Absorb   ·   H   Hint');
  if(step===8)txt('tip','Shift   Sprint   ·   C   Dodge   ·   H   Assist')
 }else{
  txt('power',step===2||step===3?d.slow>0?'Slow field   ·   '+Math.ceil(d.slow)+' s':'R   Slow time'+ready:step===4?'Q   Shift reality':'Temporal physics');
  if(step===1||step===9)txt('tip','Hold Q   Rewind   ·   H   Hint');
  if(step===2||step===3)txt('tip',step===2?'W   Move   ·   R   Slow   ·   H   Assist':'R   Slow   ·   Q   Lock   ·   H   Assist');
  if(step===4)txt('tip','WASD   Move   ·   Q   Shift   ·   H   Hint')
 }
}



// The Forgotten Equation • The Last Flight of the Phoenix
const copper10=0xb3753e, jade10=0x22595d, dark10=0x172836, tile10=0x37575d;
function initTen(){
 const d=sceneData;
 Object.assign(d,{phys:'walk',assist:0,cinema:false,boost:false,clock:0,count:0,delay:0,action:0,disrupt:0,
  rings:[],marks:[],dust:[],bands:[],limit:5.9,maxZ:3,end:-16,flight:level===20&&step>0,
  flipHall:level===19&&(step===2||step===7)});
 pos.set(0,0,1);zone=(level===19?120:140)+step;
 if(level===19)orinth10(d);else if(step===0)brief10(d);else flight10(d);
}
function film10(name,lines,duration,done){
 const d=sceneData;
 Object.assign(d,{cinema:name,lines,duration,clock:0,frame:-1,done});
 stop();speed=shield=shot=roll=vy=0;inv=duration+.3;hero.rotation.z=0;
 reel10(d,0)
}
function trail10(d,end,width=12.8){
 d.end=end;d.limit=width*.5-.48;
 const len=5-end,mid=(3+end)*.5;
 floor(0,mid,width,len,0,tile10,false);
 for(const s of [-1,1]){
  A(dark10,s*(width*.5-.2),.08,mid,.46,.22,len);
  A(teal,s*(width*.5-.45),.075,mid,.068,.057,len,true);
  A(copper10,s*.46,.034,mid,.07,.036,len);
  for(let z=2;z>end;z-=4.2){
   const x=s*(width*.5-.23);
   A(brass,x,.28,z,.48,.54,.54);A(gold,x,.58,z,.34,.09,.41,true);
   A(copper10,s*width*.25,.028,z,width*.5-.96,.041,.081)
  }
 }
}
function ruins10(d){
 for(let i=0;i<(soft?27:48);i++){
  const k=d.flipHall?-1:i%2?1:-1,x=k*(9+rng()*18),h=-6+rng()*23,z=6-rng()*68;
  const r=.22+rng()**3*3.7;
  const o=group(area,x,h,z);
  mesh(o,'rock',i%3?dark10:jade10,0,0,0,r,r*1.53,r).rotation.x=r;
  if(r>1.4){
   box(o,brass,0,0,0,r*1.94,r*.16,r*1.8);
   box(o,gold,0,r*.07,0,r*1.97,.04,r*1.81,true);
   box(o,jade10,0,-r,0,r*.65,r*3,r*.6)
  }
  d.dust.push({o,h,phase:i*1.3})
 }
 for(const k of [-1,1])for(let j=0;j<4;j++){
  if(d.flipHall&&k>0)continue;
  const h=6*rng(),x=k*(10+j%2*3),z=-8-j*11;
  B('tube',jade10,x,h-8,z,1.17,16,1.17);
  for(let m=0;m<3;m++)B('tube',m===1?gold:brass,x,h-.83-m*.28,z,1.44,.19,1.44,m===1);
  B('gem',copper10,x,h+2.45,z,1.28,2.53,1.28)
 }
}
function west10(){
 const {body,head}=hero.userData;
 box(body,0x6a4534,0,.24,.29,.55,.73,.22);
 box(body,brass,0,.38,.425,.51,.076,.07);
 mesh(body,'tube',jade10,0,.595,0,.342,.18,.31);
 for(const s of [-1,1]){
  mesh(body,'tube',copper10,s*.26,.27,.36,.079,.68,.084);
  for(let j=0;j<4;j++)mesh(body,'tube',cyan,s*.26,.11+j*.11,.36,.082,.029,.088,true);
  halo(head,s*.106,.148,-.176,.087,gold,false);
  mesh(head,'sphere',jade10,s*.106,.148,-.176,.084,.082,.038)
 }
 mesh(head,'tube',0x59321c,0,.142,0,.24,.06,.231);
 halo(body,0,.14,.411,.12,gold,false,true)
}
function wheel10(d,x,y,z,r){
 const center=group(area,x,y,z);
 for(let i=0;i<3;i++){
  const b=group(center);
  halo(b,0,0,0,r*(1-i*.22),[copper10,gold,teal][i],false,i===1);
  for(let n=0;n<12;n++){
   const slot=group(b);slot.rotation.z=n*PI/6;
   box(slot,brass,0,r*(1-i*.22),0,r*.09,r*.14,r*.1);
   box(slot,i===1?gold:teal,0,r*(1-i*.22),r*.06,r*.05,r*.08,.054,true);
   if(i===2)box(slot,copper10,0,r*.36,0,.062,r*.42,.063)
  }
  d.rings.push({o:b,rate:[.052,-.11,.14][i]})
 }
 mesh(center,'gem',gold,0,0,0,r*.15,r*.22,r*.15,true);glow(center,0,0,0,gold,r*.86);
 return center
}
function lamp10(x,z){
 const o=group(area,x,.05,z);
 mesh(o,'tube',brass,0,.59,0,.45,1.13,.45);
 mesh(o,'tube',dark10,0,1.06,0,.62,.13,.62);
 mesh(o,'tube',gold,0,1.43,0,.215,.56,.215,true);
 mesh(o,'cone',copper10,0,1.85,0,.39,.34,.39);glow(o,0,1.42,0,gold,3.37);
 for(const s of [-1,1])box(o,ink,s*.24,1.45,0,.047,.56,.044);
 return o
}
function relay10(x,z,n){
 const p=group(area,x,0,z);
 box(p,dark10,0,1.1,0,1.23,2.2,.86);box(p,copper10,0,.21,0,1.51,.4,1.22);
 for(let j=0;j<n;j++)box(p,gold,0,1.27+(j-(n-1)/2)*.35,.45,.76,.13,.072,true);
 const gem=mesh(p,'gem',gold,0,2.91,0,.36,.66,.36,true);
 halo(p,0,2.91,0,.75,copper10,false);
 return {x,z,n,p,gem,ring:R(x,.08,z+.76,1.48,gold)}
}
function light10(m){
 m.gem.material=m.ring.material=material(teal,true);
 wave(m.p.position,teal);sound8('tumbler')
}
function gallery10(d){
 const long=step===7;
 d.turns=long?[7,15,23,31]:[7,16];d.end=-d.turns.at(-1)-7;d.upper=false;
 pos.set(0,0,1);d.height=6.65;
 const bounds=[-4,...d.turns,-d.end+2];
 for(let i=0;i<bounds.length-1;i++){
  const top=i%2,h=top?d.height:0,s=top?-1:1;
  const z=-(bounds[i]+bounds[i+1])*.5,len=bounds[i+1]-bounds[i]+3.6;
  A(tile10,0,h-s*.24,z,4.5,.48,len);
  A(copper10,2.21,h-s*.35,z,.18,.19,len);
  A(teal,2.32,h-s*.36,z,.06,.058,len,true);
  for(let j=-len/2+1;j<len/2-.2;j+=1.72)A(dark10,0,h-s*.65,z+j,4,.36,.66);
  if(i<d.turns.length){
   const at=-d.turns[i];
   for(const y of [0,d.height]){
    const k=y? -1:1;
    A(copper10,0,y+k*.04,at,4.55,.08,3.44);
    for(let j=-1;j<=1;j++)A(gold,0,y+k*.11,at+1.52*j,4.61,.11,.105,true)
   }
   for(let j=0;j<3;j++){
    const arrow=group(area,-.66,d.height*.5+(j-1)*.81,at);
    for(const k of [-1,1])box(arrow,gold,0,0,k*.23,.11,.109,.62,true).rotation.x=k*s*.64;
    d.bands.push({o:arrow,index:i})
   }
  }
 }
 d.laser=[];
 if(long)for(const [z,y] of [[-11,5.34],[-27,5.34]]){
  const o=group(area,0,y,z);
  for(let k=-1;k<=1;k++)box(o,red,0,k*.56,0,4.91,.091,.139,true);
  d.laser.push({o,z})
 }
 lamp10(0,d.end-.2);R(0,.09,d.end+1,1.13,teal);
 line(long?'Orion  /  They put the alarms on the ceiling. R should interrupt them.':'Orion  /  That dust is falling up. I can make the suit do that.',3.6)
}
function orinth10(d){
 west10();ruins10(d);
 if(d.flipHall){gallery10(d);return}
 if(!step){
  trail10(d,-20);
  wheel10(d,1.5,8,-31,7.24);
  const roof=group(area,1,0,-16.8);
  for(const k of [-1,1]){
   box(roof,0xc89156,k*1.42,1.46,0,4.13,.14,4.54).rotation.z=-k*.78;
   box(roof,brass,k*2.53,1.49,2.25,.07,3,.072);
   box(roof,0x513725,k*1.7,.2,-.4,.95,.37,3.4)
  }
  box(roof,stone,0,1.48,-2,3,2.89,.18);box(roof,copper10,0,2.98,0,.17,.13,5.93);
  for(const k of [-1,1])for(let i=0;i<3;i++)A(i===1?brass:ink,k*4.73,.42,-9-i*1.63,1.23,.88,1.24);
  d.lamp=lamp10(0,-12.2);
  memory(-4.22,-5.46);line('Orion  /  He pitched the door east again. Even down here.',4.2)
 }else if(step===1){
  trail10(d,-16,15);
  d.marks=[relay10(-4.71,-8,1),relay10(0,-12,2),relay10(4.71,-8,3)];d.order=[2,1,3];
  wheel10(d,0,4,-22,4.64);
  line('Grandpa  /  Two. One. Three. Still remember the way home?',5)
 }else if(step===3||step===6){
  trail10(d,-13.6);
  d.panel=panelState10(step===3?'seal':'wheel');
  d.lens=wheel10(d,0,4.36,-16.6,4.69);
  lamp10(0,-11.71);
  if(step===6)for(let j=0;j<12;j++){
   const x=5.52*sin(j*PI/6),z=-7.2+5.52*cos(j*PI/6);
   B('tube',brass,x,.23,z,.62,.44,.62);
   R(x,.47,z,.52,teal)
  }
  line(step===3?'Orion  /  His notebook fits right into the dial.':'Orion  /  Twelve seats. Like the ones at Nerath.',4.4)
 }else if(step===4){
  trail10(d,-35,11);
  for(let i=0;i<4;i++){
   const z=-6-6.95*i,o=group(area,0,0,z);
   for(const k of [-1,1]){
    A(brass,k*5.54,1.56,z,.33,3.29,.45);
    box(o,copper10,k*1.47,1.2,0,.12,2.5,.1);
    for(let j=0;j<5;j++)box(o,red,k*5.96,.38+j*.45,0,8.96,.055,.081,true)
   }
   d.marks.push({o,z})
  }
  arch(0,2.41,-36.82,3.35,teal);
  line('Zevran  /  Survey beams. Match the gap, or send a pulse with R.',4)
 }else if(step===5){
  trail10(d,-24.2);
  d.records=['Cycle 8,414   /   Collapse after 611 years.','Cycle 8,415   /   Collapse after 43 years.','Cycle 8,416   /   Collapse after 17 days.'];
  for(const [i,x] of [-3.7,3.7,0].entries()){
   const z=-5-i*7.7,m=relay10(x,z,i+1);
   m.gem.visible=false;m.orb=group(area,x,3.72,z);
   mesh(m.orb,'sphere',jade10,0,0,0,1.13,1.13,1.13);
   for(let j=0;j<=i;j++)halo(m.orb,0,0,0,1.29+.16*j,i===2?coral:gold,false).rotation.y=(j+1)*.8;
   d.marks.push(m)
  }
  line('Architect record  /  The Great Collapse is real. These are the intervals.',4.6)
 }else if(step===8){
  trail10(d,-26);wheel10(d,0,4.1,-30,4.63);
  for(const [x,z] of [[-3.4,-6],[3.4,-14],[0,-22]]){
   const p=group(area,x,0,z);
   mesh(p,'tube',brass,0,.15,0,1.66,.29,1.66);
   const gem=mesh(p,'gem',gold,0,1.03,0,.27,.89,.27,true);
   d.marks.push({x,z,p,gem,ring:R(x,.33,z,1.57,gold)})
  }
  line('Orion  /  Three harmonics. I’ll carry the note between them.',3.7)
 }else{
  trail10(d,-16.1);wheel10(d,0,5.7,-23,6.7);
  B('tube',brass,0,.51,-13.43,1.26,1.05,1.26);
  R(0,1.07,-13.43,1.22,teal);
  d.axiom=B('gem',gold,0,2.15,-13.43,.56,.84,.56,true);
  d.light=group(area,0,2,-13.43);glow(d.light,0,0,0,gold,4.52);
  d.hunt=suit(area,14);d.hunt.scale.setScalar(1.47);d.hunt.position.set(-3.7,0,-12);d.hunt.visible=false;
  d.tear=R(-3.7,2,-12,2.3,violet,false);d.tear.visible=false;
  d.spear=A(violet,0,0,0,.067,.079,3.37,true);d.spear.visible=false;
  line('Lyra  /  That’s Probability. If we can get it to the other four…',4.5)
 }
}
function solveTen(){
 const d=sceneData;
 if(mode!=='play'||!d.panel||!ready10(d.panel)||d.cinema)return;
 sound8('vanish');stop();
 if(level===20)film10('order',[[0,'Nyra  /  Swift, cut a path. Kite, stay in my wake.'],[3.5,'Heron  /  We’ll be the last ones through. Go.']],6.3);
 else if(step===3)film10('seal',[[0,'Orion  /  He knew I’d find this place.'],[3.4,'Grandpa  /  If you’re listening, I was wrong about the cracks.']],7.3);
 else film10('twelve',[[0,'Architect record  /  The first design divided the burden.'],[4.12,'Orion  /  Twelve people, each free to disagree. Vaelith cut every link but his.'],[9.23,'Lyra  /  Restore those links and we can bring the worlds back. With a future.']],14.4)
}


function axes10(){
 const down=(a,b)=>keys.has('Key'+a)||keys.has('Arrow'+b)?1:0;
 return [clamp(down('D','Right')-down('A','Left')+stickX,-1,1),clamp(down('W','Up')-down('S','Down')-stickZ,-1,1)]
}
function flip10(d){
 if(d.flip)return;
 const index=d.turns.findIndex(z=>Math.abs(z+pos.z)<=1.77);
 if(index<0){line('Wait until you reach a gold band.',2);return}
 d.flip={t:0,from:d.upper,index};sound8('vanish')
}
function stride10(d,dt){
 if(d.flip){
  const f=d.flip;f.t=Math.min(1,f.t+dt/.64);
  const fraction=(1-cos(PI*f.t))/2,u=f.from?1-fraction:fraction;
  pos.y=d.height*u;hero.rotation.z=PI*u;speed=0;
  if(f.t>=1){d.upper=!d.upper;d.flip=null;d.count=d.upper===(f.index%2===0)?f.index+1:f.index}
  return
 }
 const [x,y]=axes10(),axis=Math.abs(y)>=Math.abs(x)?y:x;
 d.backtracking=axis<0||(axis===0&&d.backtracking);
 const front=d.count<d.turns.length?d.turns[d.count]+1.44:-d.end;
 const back=d.count?d.turns[d.count-1]-1.44:-2;
 pos.z=-clamp(-pos.z+axis*dt*(keys.has('ShiftLeft')?7:4.63),back,front);
 speed=Math.abs(axis)*4.63;run+=dt*speed*1.8;
 if(axis)hero.rotation.y=axis<0?PI:0
}
function passage10(d,dt){
 for(const b of d.bands){
  b.o.visible=b.index===d.count;
  b.o.position.x=-.66+.13*sin(time*4)
 }
 for(const a of d.laser){
  a.o.visible=d.disrupt<=0;
  if(a.o.visible&&d.upper&&Math.abs(pos.z-a.z)<.4&&inv<=0){hurt(12);line('R   /   Interrupt the barrier.',2)}
 }
 detail='Crossings   ·   '+d.count+' / '+d.turns.length;
 if(d.flip)return;
 if(pos.z<=d.end+2.2)prompt('E','Enter the next chamber',()=>next9('Orion  /  Solid ground. For now.'));
 else if(d.turns.some((z,i)=>Math.abs(z+pos.z)<1.77&&(i===d.count||d.backtracking)))prompt('Q',d.upper?'Return to the floor':'Fall to the ceiling',()=>flip10(d));
 else task='Move right   ·   W or D'
}
function scan10(d){
 if(d.count>=3)return;
 d.scan=2.88;wave(pos,gold);sound8('whistle');
 line('Dinner call   /   Two, one, three. Count the bars on the pillars.',3.73)
}
function field10(d,dt){
 if(d.flipHall){passage10(d,dt);return}
 if(!step){
  d.lamp.rotation.y=time*.57;
  touchPoint(0,-12.2,2.66,'E','Wind the lantern',()=>{
   film10('camp',[[0,'Grandpa  /  I cut a groove into the spring. It plays this part over and over.'],[4.66,'Grandpa  /  Two whistles. One. Three. You remember.'],[9,'Orion  /  I can still hear Mum shouting that dinner’s cold.']],13.14)
  },'Expedition 07')
 }else if(step===1){
  d.scan=Math.max(0,(d.scan||0)-dt);
  const next=d.order[d.count],m=d.marks[next-1];
  if(!m)return;
  detail='Notes   ·   '+d.count+' / 3';
  const flashing=d.scan>0?d.order[Math.floor((2.88-d.scan)/.96)]:d.boost?next:0;
  for(const a of d.marks){
   a.gem.rotation.y+=dt;
   a.gem.scale.setScalar(a.n===flashing?.85:.4);
   if(close(pos,a,2.66))prompt('E','Sound pillar '+a.n,()=>{
    if(a.n!==next){sound8('pulse');line('The echo died away. Try '+next+' gold bar'+(next===1?'':'s')+'.',2.48);return}
    light10(a);d.count++;
    if(d.count===3)next9('Grandpa  /  There you are, lad.');
    else line('Orion  /  '+(d.count===1?'That’s two. Next comes one.':'One. Now three.'),2.2)
   })
  }
  if(d.boost)mark(m.x,m.z,1.3,detail);
  if(!interact)task=d.scan>0?'Two   ·   One   ·   Three':'Q   ·   Listen to the pillars'
 }else if(step===3||step===6){
  touchPoint(0,-11.71,2.83,'E',step===3?'Read the sundial':'Inspect the twelve seats',()=>show10(d.panel),'Architect instrument')
 }else if(step===4){
  for(const [j,m] of d.marks.entries()){
   m.o.position.x=sin(time*1.47+j*2)*3.31;m.o.visible=d.disrupt<=0&&pos.z>m.z-.61;
   if(m.o.visible&&Math.abs(m.z-pos.z)<.39&&Math.abs(m.o.position.x-pos.x)>1.34&&inv<=0){
    hurt(16);line('Send a pulse with R as you cross.',2)
   }
  }
  mark(0,-34,0,d.disrupt>0?'Beams interrupted':'Survey in progress');
  if(pos.z<-32.21)prompt('E','Access the archive',()=>next9('Grandpa  /  Look at how close together the dates are.'))
 }else if(step===5){
  const a=d.marks[d.count];
  if(!a)return;
  for(const m of d.marks)m.orb.rotation.y+=dt*.47;
  touchPoint(a.x,a.z,2.66,'E','Read cycle '+['8,414','8,415','8,416'][d.count],()=>{
   light10(a);line(d.records[d.count],3.9);
   if(++d.count===3)film10('archive',[[0,d.records[2]],[3.27,'Orion  /  Six hundred years. Forty-three. Now just seventeen days.'],[7.88,'Grandpa  /  Every time he rebuilds it, two versions of the same event survive.'],[12.42,'Orion  /  Every repair brings the next collapse closer.']],16.49)
  },'Records   ·   '+d.count+' / 3')
 }else if(step===8){
  const a=d.marks[d.count];if(!a)return;
  mark(a.x,a.z,0,'Wells   ·   '+d.count+' / 3');
  const near=close(pos,a,2.3);
  if(charge9(d,dt,near,'Q',1.46)){
   light10(a);
   if(++d.count===3)next9('Orion  /  That’s the last lock.')
  }else a.gem.position.y=1.04+d.action*1.28
 }else{
  d.axiom.position.y=2.28+.19*sin(time*2);d.axiom.rotation.y+=dt;
  touchPoint(0,-13.43,2.67,'E','Take the Axiom of Probability',()=>{
   film10('hunt',[[0,'Orion  /  Zev, I’ve got it.'],[2.64,'Zevran  /  West, behind you!'],[5.41,'Varkon  /  You called it home. I followed the sound.'],[10.26,'Orion  /  He’s gone. Vaelith has all five.']],14.15,finishChapter)
  },'Axiom   ·   Probability')
 }
}
function keyTen(code){
 const d=sceneData;
 if(interact&&code==='Key'+btn){const cb=interact;interact=null;cb();return}
 if(level!==19)return;
 if(code==='KeyQ'&&step===1)scan10(d);
 if(code==='KeyQ'&&d.flipHall)flip10(d);
 if(code==='KeyR'&&(step===4||step===7)&&power<=0){
  d.disrupt=d.boost?9:4.45;power=d.disrupt+1.14;sound8('pulse');wave(pos,teal)
 }
}
function brief10(d){
 d.panel=panelState10('fleet');d.end=-10;d.limit=6;
 floor(0,-3.1,14,15.8,0,iron,false);
 for(const k of [-1,1]){
  A(ink,k*6.53,.42,-3,.57,1,16);
  A(cyan,k*6.53,.94,-3,.38,.072,16,true);
  for(let i=0;i<3;i++){
   const z=-1.9-i*3;
   A(edge,k*5,.66,z,1.46,1.33,.79);
   A(cyan,k*5,1.45,z,1.26,.113,.81,true).rotation.x=.38;
   const crew=suit(area,[0,1,9][i]);crew.position.set(k*4.46,0,z+1.07)
  }
  A(ink,k*6,4.2,-11,.51,10,.8).rotation.z=k*.35;
  A(white,k*6,4.33,-11,.54,9,.21).rotation.z=k*.35;
  freighter(k*15,5,-32).rotation.y=k*.71
 }
 B('tube',dark10,0,.57,-8,2.05,1.17,2.05);
 for(let j=0;j<3;j++)R(0,1.16+j*.04,-8,2-j*.57,cyan);
 d.map=group(area,0,1.48,-8);
 for(let j=0;j<27;j++){
  const o=mesh(d.map,'cone',[gold,teal,ice][j%3],(j%3-1)*1.12+sin(j*4)*.34,(j%5)*.13,Math.floor(j/3)*.3-1,.09,.28,.09,true);o.rotation.x=-PI/2
 }
 memory(3,-3.65);
 line('Nyra  /  Count every ship, even the ones with no guns.',4.2)
}

// Flight is in the Phoenix's moving frame. One world unit of steering has the
// same meaning at every target depth, regardless of camera perspective.
function dread10(x,y,z,scale=1){
 const hull=group(area,x,y,z);hull.scale.setScalar(scale);
 mesh(hull,'rock',dark10,0,0,0,5,2.76,6);
 for(const k of [-1,1]){
  const blade=group(hull,k*5.08,.53,0);blade.rotation.z=k*.2;
  mesh(blade,'gem',iron,0,0,0,3.3,1.76,8.17);
  box(blade,black,0,-.21,1,4.86,.75,6);
  box(blade,0x492238,k*1.71,.3,2,1.13,2.33,7.38);
  for(let i=0;i<5;i++)box(blade,i===4?red:edge,k*(i*.86-1.72),-.15,4.33,.39,.36,.73,true);
  box(blade,coral,0,.25,3.87,3.87,.079,.38,true);
  mesh(blade,'tube',black,k*1.71,.33,5.91,.78,1.86,.78).rotation.x=PI/2;
  halo(blade,k*1.71,.33,6.85,.64,red,false);
  glow(blade,k*1.71,.33,6.95,red,3.2);
  box(hull,ink,k*1.95,2,-1,.6,3.1,3).rotation.z=-k*.32
 }
 mesh(hull,'tube',black,0,0,4.3,1.96,3,1.96).rotation.x=PI/2;
 for(const r of [1.86,1.45,.75])halo(hull,0,0,5.91,r,coral,false);
 mesh(hull,'sphere',red,0,0,5.82,.61,.61,.37,true);
 glow(hull,0,0,6,red,4.68);return hull
}
function wing10(x,y,z,k=1){
 const ship=shipModel(area);ship.position.set(x,y,z);ship.scale.setScalar(k);
 for(const s of [-1,1]){
  box(ship,0xef7940,s*1.15,1.081,.61,1.32,.045,.31).rotation.y=-s*.46;
  mesh(ship,'gem',cyan,.54*s,1,2.36,.102,.09,1.53,true,.62)
 }
 return ship
}
function star10(x,y,z,r,c){
 const core=group(area,x,y,z);
 mesh(core,'sphere',c,0,0,0,r,r,r,true);
 glow(core,0,0,r,c,5*r);
 for(let j=0;j<5;j++){
  const flare=halo(core,0,0,0,r*(1.03+j*.073),j%2?white:c,false,true);
  flare.rotation.x=.14*j;flare.rotation.y=.12*j
 }
 return core
}
function flight10(d){
 Object.assign(d,{wing:[],fleet:[],streaks:[],radius:2.1,gun:0,fire:4.2,wake:0,energy:1,track:v(0,1,-24),range:0});
 shadow.visible=false;
 for(const s of [-1,1]){
  const wing=wing10(5*s,-.4,-4,.71);d.wing.push(wing);
  for(let j=0;j<3;j++){
   const o=wing10(s*(9+2.24*j),4-j*2.84,-19-j*6,.78);
   d.fleet.push(o)
  }
 }
 for(let j=0;j<(soft?38:72);j++){
  const x=(j%2?-1:1)*(7+rng()*22),y=1+rng()*22-11;
  const o=B('gem',j%4?ice:gold,x,y,-60*rng(),.024,.024,rng()*.91+.24,true,.68);
  d.streaks.push(o)
 }
 d.target=group(area);
 d.circle=halo(d.target,0,0,0,2.12,gold,false);
 for(const s of [-1,1]){
  box(d.target,white,s*2.16,0,0,.64,.067,.067,true);
  box(d.target,white,0,s*2.16,0,.067,.64,.067,true)
 }
 d.reticle=group(area);
 halo(d.reticle,0,0,0,.58,white,false,true);
 for(const s of [-1,1])box(d.reticle,teal,s*.72,0,0,.36,.061,.061,true);
 d.warning=halo(area,0,0,0,2.6,red,false);d.warning.visible=false;
 if([1,5,8].includes(step)){
  d.gates=step===1?[[-3,1],[4,3.4],[0,-2.4],[-5,3],[3,1]]:step===5?[[5,-2],[-4.3,2.7],[3,4.4],[-5,-1.7],[0,1]]:[[0,2.5],[-4,0],[2,1]];
  d.speed=step===5?12:10;d.depth=-42;
  d.tunnel=group(area);
  for(let j=0;j<5;j++){
   const ring=halo(d.tunnel,0,0,-j*.87,2.67+j*.23,step===5?(j%2?gold:coral):(j%2?teal:ice),false,j%2===1);
   d.rings.push({o:ring,rate:.31+j*.13})
  }
  for(let i=0;i<18;i++){
   const segment=group(d.tunnel);segment.rotation.z=i*PI/9;
   box(segment,step===5?coral:cyan,0,3,0,.14,.56,.37,true);
   if(step===5){
    const chunk=mesh(segment,'rock',iron,0,4.36+rng(),0,.81,1.32,1.35);
    chunk.rotation.z=i;
    box(segment,red,0,8,0,.048,11,.048,true)
   }
  }
  if(step===5){
   d.fort=dread10(1,7,-54,2.25);
   for(let i=0;i<10;i++)B('rock',iron,(i%2?1:-1)*(12+rng()*12),rng()*12-6,-8-i*4,1.34,1.76,1.43)
  }else if(step===8)citadel10(d);
  line(step===5?'Heron  /  There’s a hole in each salvo. Put us through it!':step===8?'Cassian  /  The Citadel of Zero. Everyone still with us?':'Nyra  /  Let the stars point the way. Hold Q to follow their light.',4)
 }else if(step===2||step===3){
  const capital=step===3;
  if(!capital)for(const s of [-1,1]){
   const f=freighter(12*s,1,-24);f.rotation.y=-s*.19;f.scale.setScalar(.69)
  }
  const paths=capital?[[-5,2.73],[5,-.78]]:[[-5,2.6],[4,-1.6],[1,4.23],[-3,-1.1],[4.77,2.18]];
  paths.forEach(([x,y],j)=>{
   const z=capital?-31:-17-j*5,o=capital?dread10(x,y,z,.68):hunter();
   o.position.set(x,y,z);
   const cover=capital?mesh(o,'sphere',violet,0,0,0,9,4.66,8,true,.24):null;
   if(cover)halo(cover,0,0,.82,.46,violet,false,true);
   d.marks.push({o,x,y,z,hp:capital?11:5,cover,open:!capital})
  });
  line(capital?'Swift  /  Paint the shield with E. We’ll make one pass.':'Kite  /  Fighters between the transports. Take the one with the gold sights.',4.4)
 }else if(step===4){
  d.courier=wing10(-4,2,-17,.93);d.courier.rotation.y=-.84;d.courier.rotation.z=1.12;
  d.fort=dread10(0,14,-56,2.7);d.fort.visible=false;
  line('Distress channel  /  West stand approach. Watch for the floodlights…',4.4)
 }else{
  const last=step===7;
  d.star=star10(last?17:-17,last?2:5,-33,10.64,last?0xff7443:0x8cdfff);
  d.other=star10(last?-25:29,1,-41,last?10.7:5,last?ice:coral);
  d.fort=dread10(0,3,-43,1.86);
  d.path=[];
  for(let j=0;j<20;j++){
   const t=j*PI/10;
   d.path.push(B('sphere',last?gold:cyan,5.3*sin(t),1+3.1*cos(t),-19,.097,.097,.097,true))
  }
  line(last?'Nyra  /  One more pass. Wait for the two fields to overlap.':'Nyra  /  I need its whole mass in my wake. Keep us inside the current.',4.5)
 }
}
function citadel10(d){
 const home=group(area,0,2,-49);d.home=home;
 for(let i=0;i<12;i++){
  const a=group(home);a.rotation.z=PI*i/6;
  mesh(a,'gem',brass,0,11,0,1.3,7,1.3);
  box(a,gold,0,11,1,.25,8.5,.34,true)
 }
 for(let j=0;j<5;j++)halo(home,0,0,-j*.51,3+j*1.74,[teal,ice,violet,coral,gold][j],false);
 d.king=suit(area,15);d.king.visible=false;d.king.rotation.y=PI;d.king.scale.setScalar(2.74);
 d.king.position.set(0,-2,-13);
 d.crown=group(area,0,1.66,-15);d.crown.visible=false;
 for(let j=0;j<5;j++){
  const p=group(d.crown);p.rotation.z=2*PI*j/5;
  mesh(p,'gem',[teal,ice,violet,coral,gold][j],0,5.3,0,.42,.77,.44,true);
  const h=halo(p,0,0,0,5.3+j*.41,gold,false,true);h.rotation.y=j*.35;
  for(let k=0;k<5;k++)box(p,gold,0,6.22,-1.15*k,.28,.28,.31,true)
 }
}
function target10(d){
 const p=d.track,j=d.count,t=d.clock;
 if(d.gates){
  if(j>=d.gates.length){d.target.visible=d.tunnel.visible=d.reticle.visible=false;return}
  const [x,y]=d.gates[j];p.set(x,y,d.depth);
  d.tunnel.position.copy(p);d.tunnel.rotation.z=t*.33
 }else if(step===2||step===3){
  for(const [i,a] of d.marks.entries()){
   if(!a.o.visible)continue;
   a.o.position.x=a.x+sin(t*.82+i*2)*(step===3?.66:1.5);
   a.o.position.y=a.y+sin(t*1.21+i)*.71;
   a.o.rotation.z=sin(t+i)*.16
  }
  const m=d.marks[j];if(!m)return;
  p.copy(m.o.position);p.z+=step===3?4.22:1
 }else if(step===4){
  d.courier.position.y=1.96+sin(t*.66)*1.36;d.courier.position.x=-3*cos(t*.47);
  p.copy(d.courier.position);p.y+=.64;p.z+=1.02
 }else{
  const a=(step===6?-1:1)*t*(d.boost?.48:.75);
  p.set(5.3*sin(a),1+3.1*cos(a),-19);
  d.star.rotation.z=t*.24;d.other.rotation.z=-t*.18;
  d.fort.position.x=p.x*.4;d.fort.rotation.z=-sin(a)*.14
 }
}
function pilot10(d,dt){
 target10(d);
 const [x,y]=axes10(),guide=held9('Q'),p=d.track;
 const vx=guide&&Math.abs(x)<.1?clamp((p.x-pos.x)*6,-9,9):x*8.5;
 const vy10=guide&&Math.abs(y)<.1?clamp((p.y-1-pos.y)*6,-8,8):y*7.1;
 pos.x=clamp(pos.x+dt*vx,-7.62,7.62);pos.y=clamp(pos.y+dt*vy10,-3.91,4.52);
 const chase=1-Math.exp(-dt*6);
 hero.rotation.z+=(-vx*.044-hero.rotation.z)*chase;
 hero.rotation.x+=(vy10*.021-hero.rotation.x)*chase;
 d.wing.forEach((o,j)=>{
  o.position.x=pos.x*.75+(j?1:-1)*5.35;o.position.z=-3.3+sin(time*1.5+j);
  o.position.y=pos.y*.8-.49+sin(time*1.37+j)*.3;o.rotation.z=hero.rotation.z*.59
 });
 const dx=p.x-pos.x,dy=p.y-pos.y-1;
 d.range=Math.hypot(dx,dy);d.lock=d.range<(d.boost?2.84:2.14);
 d.target.position.copy(p);d.target.rotation.z=time*.54;
 d.circle.material=material(d.lock?teal:gold,true);

 if(!d.lock&&d.target.visible)detail=(Math.abs(dx)>1.34?(dx>0?'Right':'Left'):'')+(Math.abs(dx)>1.34&&Math.abs(dy)>1.34?'  ·  ':'')+(Math.abs(dy)>1.34?(dy>0?'Up':'Down'):'');
 if(held9('R')&&d.energy>.02&&guard<=0){
  d.energy=Math.max(0,d.energy-dt*(d.boost?.13:.22));shield=.12;
  if(d.energy<=.02)guard=1.93
 }else d.energy=Math.min(1,d.energy+dt*.32)
}
function impact10(d,dt){
 d.fire-=dt;
 const warning=d.fire<1.48;
 if(warning&&!d.warning.visible){
  d.warning.position.set(pos.x,pos.y+1,-1.22);sound8('pulse')
 }
 d.warning.visible=warning;
 if(warning){
  d.warning.scale.setScalar(1.58+Math.max(0,d.fire)*1.25);
  task=shield>0?'Shield active':'Incoming   ·   Hold R or move clear'
 }
 if(d.fire<=0){
  const at=d.warning.position;
  laser(d.track,at,red,.27,.24);sound8('clash');
  if(Math.hypot(at.x-pos.x,at.y-pos.y-1)<1.95)hurt(d.boost?5:13);
  d.fire=step===2?3.91:3.34;d.warning.visible=false
 }
}
function barrage10(d,dt){
 const m=d.marks[d.count];if(!m)return;
 const capital=step===3;
 task=d.lock?'Hold J   ·   Fire':'Steer into the sight   ·   Hold Q to track';
 if(!m.open&&d.lock)prompt('E','Send the bombers',()=>{
  m.open=true;m.cover.visible=false;
  for(const o of d.wing)laser(o.position,d.track,gold,.48,.183);
  sparks(d.track,gold,21);sound8('clash');line('Swift  /  Shield down. Hit the core!',1.93)
 });
 if((held9('J')||keys.has('Mouse'))&&d.gun<=0){
  d.gun=.19;
  const hit=d.lock&&m.open;
  const end=d.lock?d.track:point(pos.x,-24,pos.y+1);
  for(const k of [-1,1])laser(v(pos.x+1.36*k,pos.y+1,-.7),end,cyan,.13,.07);
  sound8('pulse');
  if(hit){
   sparks(end,amber,3);
   if(--m.hp===0){
    m.o.visible=false;d.count++;shake=.24;sparks(end,coral,23);sound8('clash');
    if(d.count===d.marks.length){next9(capital?'Swift  /  The lane is open.':'Kite  /  Every passenger accounted for.');return}
   }
  }
 }
 detail=(capital?'Capital ships':'Fighters')+'   ·   '+d.count+' / '+d.marks.length+(detail?'   ·   '+detail:'');
 if(!interact)impact10(d,dt)
}
function gates10(d,dt){
 if(d.count===d.gates.length){
  if(step===8)prompt('E','Open the channel',()=>{
   film10('frozen',[[0,'Nyra  /  Phoenix to all wings. Form up behind me.'],[3.86,'Atlas-9  /  The fifth Axiom is in the Engine.'],[7.39,'Lyra  /  The stars have stopped. All of them.'],[11.1,'Vaelith  /  For the first time since existence began, tomorrow is safe.'],[16.83,'Nyra  /  Heron? Kite? Anyone…']],20.12,finishChapter)
  });
  return
 }
 detail=(step===5?'Salvos':'Passages')+'   ·   '+d.count+' / '+d.gates.length+(detail?'   ·   '+detail:'');
 task=d.lock?'On course':'Steer into the ring   ·   Hold Q to follow';
 d.depth+=dt*d.speed;
 if(d.depth>=.38){
  if(d.lock||step===5){
   if(!d.lock){hurt(d.boost?7:17);sound8('clash');if(mode!=='play')return}
   else{sound8('vanish');sparks(v(pos.x,pos.y+1,-3),teal,6)}
   d.count++
  }else{line('Another opening. Hold Q to line up with it.',2.27);d.boost=true}
  d.depth=-42;
  if(d.count===d.gates.length){
   d.tunnel.visible=d.target.visible=d.reticle.visible=false;
   if(step!==8)next9(step===1?'Heron  /  All wings through.':'Varkon  /  Run as far as you like, pilot.')
  }
 }
}
function battle10(d,dt){
 pilot10(d,dt);
 if(d.gates){gates10(d,dt);return}
 if(step===2||step===3){barrage10(d,dt);return}
 if(step===4){
  if(d.lock)prompt('E','Attach tow cable',()=>{
   laser(v(pos.x,pos.y+1,0),d.track,teal,2.37,.062);
   film10('fortress',[[0,'Courier  /  I see your lights, Phoenix. Thank you.'],[3.51,'Heron  /  Something’s coming through behind you.'],[7.12,'Varkon  /  The last pilot of Elarion.'],[10.28,'Nyra  /  Check the channel. I brought company.']],13.6)
  });
  else task='Track the beacon   ·   Hold Q'
 }else{
  if(d.lock)d.wake=Math.min(1,d.wake+dt/(d.boost?5.25:8.36));
  detail='Gravity wake   ·   '+Math.floor(d.wake*100)+'%';
  task=d.lock?'Stay in the current':'Hold Q to follow the current';
  if(d.wake>=1){
   d.warning.visible=false;
   if(step===6)next9('Nyra  /  Blue star has him. Cut across the red one.');
   else prompt('E','Release the gravity wake',()=>{
    film10('sundering',[[0,'Nyra  /  Both stars have a grip. Everyone cut thrust.'],[4.12,'Varkon  /  Break away!'],[7.48,'Swift  /  One escape pod. It just opened a rift.'],[11.32,'Nyra  /  Let him go. Get the fleet through.']],14.45)
   })
  }else impact10(d,dt)
 }
}


function reel10(d,dt){
 const prev=d.clock;d.clock+=dt;
 const t=d.clock,ease=(a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)};
 while(d.frame+1<d.lines.length&&t>=d.lines[d.frame+1][0]){
  const [when,str]=d.lines[++d.frame];line(str,(d.lines[d.frame+1]?.[0]??d.duration)-when+.12)
 }
 if(d.cinema==='camp'&&prev<4.67&&t>=4.67)sound8('whistle');
 if(d.cinema==='hunt'){
  d.hunt.visible=d.tear.visible=t>2.14&&t<10.11;
  const r=ease(2.14,3.48)*(1-ease(8.57,10.11));
  d.tear.scale.set(1.78*r,2.45*r,1);
  d.hunt.position.x=-4.1+2.47*ease(2.53,4.33)-2.97*ease(7.7,10);
  d.hunt.rotation.y=-1.07;
  d.hunt.userData.arms[1].rotation.x=1.44;
  d.spear.visible=t>=2.61&&t<8.96;
  d.spear.position.set(d.hunt.position.x+1,1.85,-12.8);
  d.spear.rotation.y=-1.1;
  d.axiom.position.set(d.hunt.position.x*ease(4.05,5.42),2.25,-13.43+1.42*ease(4.05,5.42));
  d.light.position.copy(d.axiom.position);
  d.light.visible=d.axiom.visible=t<9.78;
  if(prev<2.6&&t>=2.6){laser(v(-6,2,-12),v(4,2,-11),violet,.29,.14);sound8('clash');shake=.32}
  if(prev<9.87&&t>=9.87){sound8('vanish');sparks(v(-4,2,-12),violet,31)}
 }else if(d.cinema==='archive'){
  for(const [j,a] of d.marks.entries()){
   a.orb.rotation.y+=dt*1.87;
   a.orb.scale.setScalar(1-.91*ease(5+j,6.45+j))
  }
 }else if(d.cinema==='seal'||d.cinema==='twelve'){
  d.lens.rotation.y=ease(.5,5.63)*1.28;
  d.lens.position.y=4.36+7*ease(4,8)
 }else if(d.cinema==='order')d.map.rotation.y+=dt;
 else if(d.flight){
  d.reticle.visible=d.warning.visible=d.target.visible=false;
  if(d.cinema==='fortress'){
   d.fort.visible=t>2.25;d.fort.position.y=23-22*ease(2.25,6.45);d.fort.position.z=-55+18*ease(3,10);
   d.courier.position.x-=dt*1.78
  }else if(d.cinema==='sundering'){
   if(!d.halves){
    d.halves=[-1,1].map(()=>group(area,...d.fort.position.toArray()));d.fort.updateMatrixWorld(true);
    for(const child of [...d.fort.children])d.halves[child.position.x<0?0:1].attach(child);
    d.pod=hunter();d.pod.scale.setScalar(.41)
   }
   const frac=ease(2.83,9.83);
   d.halves.forEach((o,i)=>{
    const k=i?1:-1;o.position.x=d.fort.position.x+k*frac*19;o.position.z=-43+frac*6;
    o.rotation.z=k*frac*1.8;o.scale.setScalar(1-.59*frac)
   });
   if(t>2.79&&t<7.57&&Math.floor(t*5)!==Math.floor(prev*5)){
    sparks(v((rng()-.5)*10,rng()*5,-32),coral,9);
    laser(d.star.position,v((rng()-.5)*10,1.43,-35),gold,.25,.23)
   }
   if(prev<3.78&&t>=3.78){sound8('clash');shake=.69}
   d.pod.visible=t>5.2&&t<10.97;
   d.pod.position.set(-15*ease(5,10),1+8*ease(5,10),-35+29*ease(5,10.64));
   if(prev<10.94&&t>=10.94){sparks(d.pod.position,violet,19);sound8('vanish')}
  }else if(d.cinema==='frozen'){
   const light=ease(4.11,8.63);
   d.king.visible=d.crown.visible=t>3.85;d.crown.scale.setScalar(.02+light);
   d.crown.rotation.z=t*.26;
   d.king.userData.arms[1].rotation.x=1.64*ease(10.66,14.52)-.83*ease(14.52,15.31);
   d.home.rotation.z+=dt*.15*(1-ease(4.31,6.06));
   if(prev<9&&t>=9){
    // Keep metal surfaces shaded as the suit separates into orbital layers.
    d.king.traverse(o=>{
     if(!o.isMesh)return;
     const c=o.material.color.getHex();
     o.material=o.material.isMeshBasicMaterial?material(0xfff4d1,true):
      material(c===ink?0x35253a:c===iron?0x9c5631:o.geometry===shapes.sphere?0xffdf9a:0xecad4d)
    });
    const {body,head}=d.king.userData;
    for(const side of [-1,1]){
     for(let n=0;n<3;n++){
      const blade=mesh(body,'gem',n===1?0xffd484:0xcf8b40,side*(.34+n*.09),.54+n*.031,.09,.074,.31+n*.07,.113);
      blade.rotation.z=-side*(.41+n*.24)
     }
     mesh(head,'gem',gold,side*.18,.18,0,.04,.27,.059,true).rotation.z=-side*.33;
     halo(body,0,.36,.19,.66,gold,false,true).rotation.y=side*.59
    }
    mesh(body,'gem',white,0,.32,-.33,.092,.184,.093,true);
    glow(body,0,.32,-.46,gold,1.41);
    for(let i=0;i<16;i++){
     const a=i*PI/8;
     mesh(head,'gem',0xffe2a5,.407*sin(a),.06+.407*cos(a),.08,.018,.056,.021,true).rotation.z=-a
    }
    wave(d.king.position,gold);sound8('pulse')
   }
   if(prev<15.23&&t>=15.23){
    for(const o of [hero,...d.fleet,...d.wing]){
     o.visible=false;sparks(o.position,ice,11)
    }
    sound8('vanish')
   }
  }
 }
 if(t>=d.duration){if(d.done)d.done();else briefing(step+1)}
}
function stepTen(dt){
 const d=sceneData;
 d.disrupt-=dt;if(d.flight)d.gun-=dt;
 if(d.flight&&!(d.cinema==='frozen'&&d.clock>6)){
  for(const o of d.streaks){
   o.position.z+=dt*23;
   if(o.position.z>7)o.position.z-=67
  }
 }
 for(const r of d.rings)r.o.rotation.z+=dt*r.rate;
 for(const m of d.dust){m.o.position.y=m.h+.61*sin(time*.51+m.phase);m.o.rotation.y+=dt*.079}
 if(d.cinema){reel10(d,dt);return}
 d.clock+=dt;
 if(d.flight)battle10(d,dt);
 else if(level===20){
  d.map.rotation.y=time*.29;
  touchPoint(0,-8,2.89,'E','Open command table',()=>show10(d.panel),'27 ships reporting')
 }else field10(d,dt)
}
function lensTen(dt,snap){
 const d=sceneData,t=d.clock,portrait=innerHeight>innerWidth;
 let eye,look;
 switch(d.cinema){
  case 'camp':eye=v(3.4-.18*t,1.75+.06*t,-9.34);look=v(0,1.46,-12.2);break;
  case 'seal':case 'twelve':eye=v(3.42-t*.47,2.08+.13*t,-6-t*.25);look=v(0,3.32,-16);break;
  case 'archive':eye=v(-8+.61*t,5.21,-.42-.73*t);look=v(0,3.14,-14-.48*t);break;
  case 'hunt':eye=t<2.5?v(3.46,2.23,-11.58):t<10?v(2.44,2.26,-7.66-t*.178):v(1.2,2.1,-15.74);look=t<10?v(-1.75,1.74,-12.82):v(pos.x,1.41,pos.z);break;
  case 'order':eye=v(3.32-.85*t,3.6,-4.37);look=v(0,1.91,-8.1);break;
  case 'fortress':eye=v(pos.x,1.6,8);look=v(0,t<3?2:6,-24);break;
  case 'sundering':eye=v(4-.49*t,4.21,2-.66*t);look=v(0,1,-36);break;
  case 'frozen':eye=t<4?v(1,4.7,11):t<14.67?v(4.68-.39*t,1.42,-1-.22*t):v(1,4.7,14);
   look=v(0,1.33,-13);break;
  default:
   if(d.flipHall){
    const h=portrait?Math.min(24,6.2*innerHeight/innerWidth):10.18;
    eye=v(h,3.79,pos.z-1.52);look=v(0,3.28,pos.z-1.93)
   }else if(d.flight){
    eye=v(pos.x,pos.y+3.46,portrait?14.2:9.4);look=v(pos.x,pos.y+2.24,-9.33)
   }else return false
 }
 camYaw=camPitch=0;
 if(portrait&&d.cinema)eye.lerp(look,-.66);
 if(shake>0)eye.y+=sin(time*67)*shake*.46;
 cam.position.lerp(eye,snap?1:1-Math.exp(-dt*(d.flight&&!d.cinema?12:5.2)));
 cam.lookAt(look);cam.updateMatrixWorld();
 if(d.flight&&d.reticle.visible){
  // Project the pilot's aim at the current target depth, even during camera lag.
  const z=d.track.z,k=6/Math.max(6,cam.position.z-z);
  d.reticle.position.set(pos.x,pos.y+1,z).lerp(cam.position,1-k);
  d.reticle.scale.setScalar(.31)
 }
 return true
}
const buttons10=['E','QE','QE','E','RE','E','E','QRE','Q','E'];
const flightButtons10=['E','Q','QJR','QJRE','QE','QR','QR','QRE','QE'];
function hudTen(){
 const d=sceneData;
 $('hud').classList.toggle('orbit10',d.flight||d.flipHall);
 if(d.cinema||finish){txt('tip','');txt('power','');return}
 if(d.flight){
  const weapons=step===2||step===3,canGuard=flightButtons10[step].includes('R');
  const enemy=weapons&&d.marks[d.count];
  if(enemy&&innerWidth>=830){
   $('enemy').hidden=false;
   txt('foeName',step===2?'Interceptor':enemy.open?'Core exposed':'Shield online');
   $('foeHP').style.width=enemy.hp/(step===2?5:11)*100+'%'
  }
  txt('power',canGuard?'Shield   ·   '+Math.round(d.energy*100)+'%'+(guard>0?'   Charging':''):held9('Q')?'Following the stars':'Stellar navigation');
  txt('tip','WASD   Steer   ·   Q   Guide'+(weapons?'   ·   J   Fire':'')+(canGuard?'   ·   R   Shield':''))
 }else{
  const pulse=level===19&&(step===4||step===7);
  txt('power',level===20?'Stellar navigation':pulse?d.disrupt>0?'Interrupted   ·   '+Math.ceil(d.disrupt)+' s':power>0?'Recharging   ·   '+Math.ceil(power)+' s':'R   Interrupt':'Relic resonance');
  txt('tip',(d.flipHall?'W D   Forward   ·   Q   Flip':'WASD   Move')+(pulse?'   ·   R   Pulse':'')+'   ·   H   Hint')
 }
}



// The Woman Behind the Nightmare • The Last Command
const pearl11=0xddd3b7,silk11=0x986688,steel11=0x1d3345,pine11=0x1c4e59;
const controls11=[['QE','QE','Q','QE','E','Q','QR','E','Q','E'],['EQ','FXQR','E','R','JR','E','QE','QJFC','C','QE']];
function initEleven(){
 const d=sceneData;
 Object.assign(d,{phys:'walk',dream:level===21,cinema:false,clock:0,scan:0,dodge:0,count:0,assist:0,boost:false,action:0,delay:0,beat:0,
  marks:[],rings:[],motes:[],people:[],links:[],limit:6.38,maxZ:3,end:-16,stationary:false,top:false});
 pos.set(0,0,1);zone=(d.dream?160:180)+step;
 if(d.dream)dream11(d);else atlas11(d)
}
function story11(name,lines,duration,done){
 const d=sceneData;Object.assign(d,{cinema:name,lines,duration,clock:0,frame:-1,done});
 stop();speed=shield=shot=roll=vy=0;hero.rotation.z=0;
 inv=duration+.52;film11(d,0)
}
function person11(d,id,x,z,yaw=PI){
 const o=links6(x,z,id,yaw);
 if(id===6){
  mesh(o.userData.head,'rock',0x362044,0,.04,.125,.31,.35,.24);
  mesh(o.userData.body,'cone',0x492c5d,0,-.08,.202,.4,1.3,.145)
 }
 d.people.push(o);return o
}
function thread11(d,a,b,c=rose,r=.044){
 const node=A(c,0,0,0,r,r,1,true);
 d.links.push({node,a,b});return node
}
function align11(d){
 for(const l of d.links)if(l.node.visible){
  const a=l.a(),b=l.b();
  l.node.position.copy(a).lerp(b,.5);l.node.scale.z=a.distanceTo(b);l.node.lookAt(b)
 }
}
function drift11(d){
 for(let j=0;j<(soft?26:57);j++){
  const x=(rng()-.5)*29,h=rng()*11,z=3-rng()*45;
  const o=B('gem',d.dream?(j%2?gold:rose):(j%4?cyan:red),x,h,z,.023+rng()*.032,d.dream?.041:.44,.041,true);
  d.motes.push({o,h,x})
 }
}
function harbour11(d,z=-18,w=14){
 d.end=z;d.limit=w/2-.58;
 const len=5-z,mid=(3+z)*.5;
 floor(0,mid,w,len,0,0x6a536b,false);
 for(const k of [-1,1]){
  const x=k*(w/2-.25);
  A(0x9d755b,x,.056,mid,.5,.13,len);
  A(gold,x,.133,mid,.05,.025,len,true);
  for(let a=1;a>z;a-=5){
   const h=1.33+.09*sin(a);
   B('tube',pearl11,x,h*.5,a,.219,h,.219);
   B('tube',brass,x,h,a,.33,.14,.33);B('sphere',gold,x,h+.26,a,.194,.194,.194,true);
   if(a<-1)bloom(x+k*.12,a+1.74,.67)
  }
  A(brass,x,.91,mid,.12,.11,len);
  for(let j=0;j<5;j++){
   const p=group(area,k*(w*.5+5.4+rng()*10),-3.3+rng()*7,-6.3*j-5);
   p.rotation.y=-k*.7;
   box(p,j%2?0xc79677:0x965567,0,-.33,0,4.2,5,3.8);
   mesh(p,'cone',0x633444,0,3,0,3.82,2.14,3.71);
   for(let k=-1;k<2;k++)for(let y=0;y<2;y++){
    box(p,ink,k*1.23,y*1.89-.89,1.92,.76,1.18,.11);
    box(p,gold,k*1.23,y*1.89-.89,2,.55,.92,.055,true)
   }
   mesh(p,'gem',slate,0,-5.7,0,3.1,4.8,3.1)
  }
 }
 if(step!==0&&step!==1){
  const gate=group(area,0,0,z-1);
  for(const k of [-1,1])box(gate,brass,2.62*k,2.06,0,.38,4.17,.56);
  halo(gate,0,4.03,0,2.63,gold,false);halo(gate,0,4.03,0,2.86,brass,false)
 }
}
function living11(o){
 const {head,body}=o.userData;
 lyraModel(o).visible=false;
 mesh(head,'rock',0x211721,0,.107,.068,.234,.23,.232);
 for(let i=0;i<7;i++)mesh(head,'rock',0x291e26,.09*sin(i*1.8),.194+.067*cos(i*1.8),.24,.106,.115,.122);
 mesh(body,'tube',white,0,.55,0,.337,.087,.28);
 for(const k of [-1,1])box(body,0xf0dfc7,k*.224,.26,.22,.165,.52,.132).rotation.z=-k*.12;
 box(body,steel11,0,.25,.26,.34,.53,.14);
 box(body,mint,0,.27,.342,.215,.05,.04,true);box(body,mint,0,.27,.342,.05,.215,.04,true)
}
function child11(x,z){
 const girl=civilian(1);girl.position.set(x,.01,z);girl.rotation.y=PI;girl.scale.setScalar(.72);
 mesh(girl,'sphere',0xeea16e,0,1.67,-.136,.045,.045,.08);
 mesh(girl,'sphere',0xffdd87,.02,1.691,-.205,.024,.017,.019);
 box(girl,0x8b4232,0,1.60,-.167,.076,.014,.015);
 for(const k of [-1,1]){
  mesh(girl,'sphere',0x211821,k*.079,1.725,-.177,.023,.026,.015);
  mesh(girl,'sphere',white,k*.079+.005,1.732,-.19,.006,.007,.007);
  box(girl,0x4e281d,k*.079,1.77,-.171,.067,.012,.014).rotation.z=k*.19
 }
 mesh(girl,'rock',0x312027,0,1.86,.16,.245,.212,.221);
 for(const k of [-1,1]){
  mesh(girl,'sphere',0x432628,k*.215,1.82,.113,.11,.127,.126);
  mesh(girl,'tube',k===1?mint:rose,k*.13,.18,0,.093,.27,.106)
 }
 return girl
}
function kitchen11(d){
 harbour11(d,-11.75,13);
 for(let j=0;j<12;j++)A(j%2?0x825244:0x8b5b4b,0,.012,2.79-j*1.23,12.6,.018,1.196);
 for(const k of [-1,1]){
  const x=k*5.84;
  A(0x6d4437,x,1,-7.8,1.31,1.98,7);
  A(pearl11,x,2,-7.8,1.45,.115,7.08);
  for(let j=0;j<5;j++){
   A(0xbd8967,x-k*.681,1.12,-5.05-j*1.37,.063,1.45,1.21);
   A(brass,x-k*.731,1.49,-5.05-j*1.37,.074,.054,.36);
   B('tube',j%2?jade10:0xefd5aa,x,2.24,-5-j*1.29,.28,.4,.28)
  }
  A(0xceb4a1,k*4.84,2.76,-12.26,3.37,5.58,.23);
  for(let j=0;j<7;j++)A(j%2?0x993a51:0xab5567,k*(3.23+j*.192),3.36,-11.92,.204,4.69,.24).rotation.z=k*.041;
  A(0x814537,k*2.05,3.31,-12.27,.16,4.61,.25)
 }
 for(const y of [1.24,3.66,5.53])A(0x854f37,0,y,-12.27,6.55,.19,.24);
 A(0x91563e,0,.62,-12.26,6.61,1.22,.26);
 const table=group(area,0,0,-8.88);
 box(table,0x743d2b,0,.931,0,4.06,.193,1.77);
 for(const k of [-1,1])for(const j of [-1,1])box(table,0x5d382a,k*1.77,.412,j*.68,.143,.89,.153);
 box(table,0xd1926a,0,1.041,0,1.14,.04,1.78);
 for(const k of [-1,1]){
  mesh(table,'tube',white,k*1.24,1.063,0,.46,.071,.46);
  box(table,brass,k*1.24,1.163,0,.51,.116,.55).rotation.y=k*.38;
  mesh(table,'tube',jade10,.56*k,1.206,-.36,.154,.33,.154);
  halo(table,.718*k,1.21,-.36,.095,jade10,false)
 }
 d.girl=child11(.85,-7.32);d.girl.rotation.y=2.6;
 d.reach=d.girl.children.find(o=>o.isGroup&&o.position.y>1.3&&o.position.x<0);
 d.radio=group(area,-3.82,0,-6.5);box(d.radio,0x8f4c31,0,.58,0,1.62,1.18,1);
 box(d.radio,ink,0,1.5,0,1.12,.64,.63);
 for(let j=0;j<5;j++)box(d.radio,brass,-.27+j*.103,1.5,.33,.045,.5,.037);
 mesh(d.radio,'sphere',gold,.36,1.55,.342,.111,.111,.078,true);
 box(d.radio,ink,.16,2.09,0,.04,1,.04).rotation.z=-.42;
 d.clockFace=group(area,3.95,1.72,-6.38);
 mesh(d.clockFace,'tube',brass,0,-.85,0,.15,1.7,.15);
 mesh(d.clockFace,'sphere',pearl11,0,0,0,.89,.89,.11);
 halo(d.clockFace,0,0,.113,.892,gold,false);
 d.hand=group(d.clockFace,0,0,.137);box(d.hand,ink,0,.34,0,.07,.69,.055);
 d.echo=halo(d.radio,0,1.4,0,1.1,violet,false);d.echo.visible=false;
 d.reply=R(.85,.058,-7.32,.86,mint);d.reply.visible=false;
 d.end=-7.71;
 if(step===0){memory(4,-2.13);line('Her daughter  /  Do our knock, Mum. I’ll know it’s you.',4.57)}
 else line('Mira  /  Something in this room is answering me. Q will show it.',4.1)
}
function pier11(d){
 d.end=-29.2;d.top=true;
 d.lanes=[-4.4,4.4,0];
 for(let j=0;j<4;j++){
  const z=-j*9.35;
  floor(0,z,14,4.8,0,0x70566e,false);
  for(const k of [-1,1])A(gold,0,.053,z+k*2.31,13.96,.052,.081,true);
  if(j===3)continue;
  for(const x of [-4.4,0,4.4]){
   const mid=z-4.675,good=x===d.lanes[j],o=group(area,x,0,mid);
   if(good)floor(x,mid,3.21,4.62,0,0x70566e,false);
   const slab=box(o,0x89728d,0,-.124,0,3.2,.25,4.57);
   for(let n=-1;n<=1;n++)box(o,brass,0,.028,n*1.43,3.14,.046,.052);
   const strip=box(o,mint,0,.068,0,.136,.081,4.47,true);
   d.marks.push({o,good,slab,strip})
  }
 }
 arch(0,2.31,-30.73,2.77,gold);
 line('Nyra  /  A bridge ought to have a shadow. Try your shield.',4)
}
function dream11(d){
 living11(hero);drift11(d);
 if(step===0||step===1){kitchen11(d);return}
 if(step===3){pier11(d);return}
 harbour11(d,step===2||step===8?-24:-16.3,step===5?17:14.5);
 if(step===2||step===5){
  const fight=step===5;
  if(fight){
   d.top=true;d.weaver=weaver8(0,-15);d.weaver.scale.setScalar(1.55);
   for(let j=0;j<3;j++)d.rings.push(R(0,2.1,-15,2.66+j*.43,rose,false,true))
  }
  for(const [x,z,id] of (fight?[[-5,-7,2],[5,-7,5],[0,-11.6,7]]:[[-3.6,-6.4,3],[3.6,-16.9,0]])){
   const o=person11(d,id,x,z);o.userData.head.rotation.x=.38;
   const shell=B('sphere',iris,x,1.11,z,.95,1.35,.95,true,.32);
   const ring=R(x,.104,z,2.12,gold);
   const beam=fight?thread11(d,()=>around7(d.weaver,2.26),()=>around7(o,1.23)):null;
   d.marks.push({x,z,id,o,shell,ring,beam,awake:false,life:0})
  }
  d.impactRing=R(0,.098,0,1.64,rose);d.impactRing.visible=false;
  d.delay=fight?2.83:4.21;
  line(fight?'Seraphyne  /  Which one will you reach first, Doctor?':'Nyra  /  I can see the runway. Why won’t the wheels touch down?',4.4)
 }else if(step===4){
  d.riven=person11(d,6,0,-9.24);
  d.cass=person11(d,0,-3.16,-11.24,2.1);
  d.panel=evidence11('voices');
  for(let j=0;j<7;j++)A(white,1.1+sin(j*1.7)*1.58,.075,-7-j*.64,.4,.029,.56).rotation.y=j*1.27;
  line('Riven  /  I know that’s my handwriting. Why don’t I know the names?',4.53)
 }else if(step===6){
  d.weaver=weaver8(0,-13.46);d.weaver.scale.setScalar(1.64);d.end=-3;d.limit=4.57;
  d.blade=group(area,0,1.45,-13.46);
  mesh(d.blade,'gem',rose,0,0,0,.26,.081,1.18,true);halo(d.blade,0,0,.1,.44,rose,false);
  glow(d.blade,0,0,0,rose,2.63);
  d.guardRing=R(0,1.06,0,1.53,rose,false);
  for(let j=0;j<6;j++)d.rings.push(R(0,2.18,-13.67,2.24+j*.5,iris,false,true));
  d.delay=3.74;d.open=false;d.counter=0;
  line('Mira  /  I can turn those blades back. Watch the ring around me.',4.14)
 }else if(step===7){
  d.weaver=weaver8(3.2,-11.84);d.panel=evidence11('terms');
  d.glass=group(area,0,0,-11.34);
  box(d.glass,iris,0,2.23,0,4.3,4.54,.18,true,.25);
  for(const k of [-1,1]){
   box(d.glass,brass,k*2.12,2.31,0,.147,4.6,.29);
   const o=child11(k*.91,-10.72);o.scale.setScalar(.92);o.rotation.y=PI-k*.77;
   mesh(o,'cone',0xfab540,0,1.096,0,.39,.88,.31)
  }
  line('Mira  /  You promised them a second chance. Look at what he’s offering.',4.65)
 }else if(step===8){
  d.weaver=weaver8(0,-1.14);d.weaver.rotation.y=0;d.delay=2.46;
  d.tether=thread11(d,()=>around7(d.weaver,1.67),()=>v(0,6.34,-23.18),rose,.091);
  R(0,.097,-20.61,2.32,gold);
  for(const k of [-1,1])for(let j=0;j<6;j++){
   const o=person11(d,j%5,k*4.79,-j*3.8,-k*PI/2);o.scale.setScalar(.92)
  }
  line('Seraphyne  /  Keep me alive long enough to cut the thread.',4.45)
 }else{
  d.weaver=weaver8(0,-10.17);table9(d,1.9,-11.88);
  for(let j=0;j<9;j++){
   const o=shipModel(area);o.position.set((j-4)*4.22,4.2+cos(j),-23-Math.abs(j-4)*2);o.scale.setScalar(.55);d.marks.push(o)
  }
  line('Nyra  /  Phoenix to all wings. If you can hear me, answer.',3.71)
 }
}

function kitchenStep11(d,dt){
 d.hand.rotation.z=-(time%3.5)*1.79;
 if(!step){
  const near=close(pos,d.girl.position,2.86);
  mark(.85,-7.32,1.4,d.count<3?'Knock   ·   '+d.count+' / 3':'Reply   ·   '+(d.count-3)+' / 2');
  d.reply.visible=d.count>=3;
  if(near&&d.count<3)prompt('Q','Knock   ·   '+d.count+' / 3',()=>{
   d.count++;wave(d.girl.position,mint);sound8('tumbler');d.delay=1.27
  });
  if(d.count>=3&&d.count<5){
   task='Listen for her answer';
   if(d.delay<=0){
    d.count++;d.delay=.64;sound8('tumbler');wave(d.girl.position,gold);
    d.girl.rotation.y=PI;line(d.count===4?'Tap.':'Tap. Tap.',.68)
   }
  }
  if(d.count===5&&near)prompt('E','Take her hand',()=>{
   story11('knock',[[0,'Her daughter  /  If I’m here, who’s doing the knocking?'],[3.68,'Mira  /  The girl on the other side of the glass.'],[7.46,'Her daughter  /  Then you’d better let her out.']],10.83)
  });
  return
 }
 const seen=d.boost||d.scan>0;
 d.echo.visible=seen;d.echo.rotation.y=.37*sin(time*3);d.echo.scale.setScalar(1.11+.08*sin(time*5));
 if(!d.found&&!d.boost){task='Q   ·   Send a living pulse';return}
 if(seen)mark(-3.82,-6.5,1,'Second pulse');
 else detail='Q   ·   Pulse again';
 if(close(pos,point(3.95,-6.38),2.33))prompt('E','Check the clock',()=>line('Mira  /  The hands move backwards, but the heartbeat isn’t here.',3.35));
 if(close(pos,point(-3.82,-6.5),2.48))prompt('E','Tune the radio',()=>{
  story11('radio',[[0,'Nyra  /  I’m still trying to land. I’ve been trying for years.'],[4.04,'Mira  /  Listen to my heartbeat. Follow it out.']],7.67)
 })
}
function rescue11(d,dt){
 const a=d.marks.find(m=>!m.awake&&close(pos,m,2.44))||d.marks.find(m=>!m.awake);
 if(!a)return;
 const near=close(pos,a,2.44),hold=held9('Q');
 mark(a.x,a.z,.55,'Awake   ·   '+d.count+' / '+d.marks.length);
 for(const m of d.marks)if(!m.awake)m.shell.rotation.y=time*.82;
 if(hold)shield=.13;
 if(near){
  if(hold)a.life=Math.min(1,a.life+dt/(d.boost?1:1.92));
  a.shell.scale.y=1.35-.95*a.life;
  task='Hold Q   ·   '+Math.round(a.life*100)+'%';
  if(a.life>=1){
   a.awake=true;d.count++;a.ring.material=material(mint,true);a.o.userData.head.rotation.x=0;
   a.shell.visible=false;if(a.beam)a.beam.visible=false;
   sound8('vanish');wave(a.o.position,mint);
   if(d.count===d.marks.length){
    d.impactRing.visible=false;
    if(step===2)story11('pilots',[[0,'Cassian  /  I was at the harbour with my sister.'],[3.46,'Mira  /  What gave it away?'],[5.87,'Cassian  /  I couldn’t remember getting there.']],9.34);
    else next9('Seraphyne  /  Then let them watch.');
    return
   }
   line(step===2?'Nyra  /  There’s no runway. I was still on the bridge.':'Mira  /  You’re awake. Stay with me.',3)
  }
 }
 if(d.delay<1.32&&!d.impactRing.visible){
  d.impactRing.position.set(pos.x,.093,pos.z);d.impactRing.visible=true
 }
 if(d.impactRing.visible)d.impactRing.scale.setScalar(1.36+Math.max(0,d.delay)*.96);
 if(d.delay<=0){
  const p=d.impactRing.position;
  laser(d.weaver?around7(d.weaver,2.1):v(p.x,9,p.z),p,rose,.26,.115);
  if(dist(pos,p)<1.59)hurt(d.boost?5:11);
  d.delay=step===2?3.59:2.36;d.impactRing.visible=false
 }
}
function parry11(d,dt){
 const src=around7(d.weaver,2.12),dst=around7(hero,1.1);
 if(held9('Q'))shield=.12;
 detail='Blades returned   ·   '+d.count+' / 3';
 d.guardRing.position.copy(dst);d.guardRing.rotation.z+=dt;
 if(d.counter>0){
  d.counter-=dt;d.blade.position.lerpVectors(dst,src,1-clamp(d.counter/.54,0,1));
  if(d.counter<=0){
   sparks(src,mint,19);shake=.18;d.delay=3.16-.21*d.count;
   if(d.count===3){
    d.blade.visible=d.guardRing.visible=false;
    story11('broken',[[0,'Seraphyne  /  Go on. You have a clear shot.'],[3.25,'Mira  /  I’m a doctor. I want to show you a test result.']],7.72)
   }
  }
  return
 }
 d.open=d.delay>0&&d.delay<(d.boost?1.56:.94);
 d.blade.position.lerpVectors(src,dst,1-clamp(d.delay/2.64,0,1));
 d.blade.lookAt(dst);d.blade.rotation.z+=time*5;
 d.guardRing.material=material(d.open?mint:rose,true);
 d.guardRing.scale.setScalar(d.open?1.42:1.62+.34*sin(time*3));
 if(d.open)prompt('R','Reflect now',()=>{
  d.counter=.54;d.open=false;d.count++;d.delay=3.5;d.guardRing.material=material(gold,true);
  wave(pos,mint);sound8('clash')
 });
 else task='Watch the ring   ·   Hold Q to shield';
 if(d.delay<=0){
  if(!held9('Q'))hurt(d.boost?6:14);
  d.delay=3.1;line('Wait for green. Tap R to send the blade back.',2.13)
 }
}
function dreamStep11(d,dt){
 if(step<2){kitchenStep11(d,dt);return}
 if(step===2||step===5){rescue11(d,dt);return}
 if(step===3){
  const on=held9('Q')||d.boost;
  for(const a of d.marks){
   a.o.visible=!on||a.good;a.strip.visible=on&&a.good;
   if(!a.good)a.o.position.y=-.016+.024*sin(time*2)
  }
  if(on)shield=.07;
  const i=clamp(Math.floor((2.45-pos.z)/9.35),0,3);
  detail='Crossings   ·   '+i+' / 3';
  task=on?(i<3?['Left bridge','Right bridge','Centre bridge'][i]:'Reach the doorway'):'Hold Q to reveal the path';
  if(pos.z<-25.62)prompt('E','Open the door',()=>next9('Cassian  /  Riven? It’s us.'))
 }else if(step===4||step===7){
  touchPoint(0,step===4?-9.24:-11.34,2.92,'E',step===4?'Play the recording':'Compare the two lives',()=>show11(d.panel),step===4?'The sanctuary':'Trial 04')
 }else if(step===6)parry11(d,dt);
 else if(step===8){
  const a=d.weaver.position,near=dist(pos,a)<3.65,held=held9('Q');
  const moving=near&&held&&a.z>-20.55;
  if(held)shield=.14;
  if(moving){
   const pace=d.boost?4.03:3.57;
   a.z=Math.max(-20.55,a.z-dt*(pos.z<a.z?Math.max(speed,pace):pace))
  }
  animateSuit(d.weaver,time*6.7,moving?1:0,false,false);
  mark(0,-20.61,0,'Thread   ·   '+Math.ceil(Math.max(0,20.55+a.z))+' m');
  if(!near){mark(a.x,a.z,1,detail);task='Stay with Seraphyne'}
  else task=held?'Walk with Seraphyne':'Hold Q and walk with her';
  if(d.delay<=0){
   d.delay=2.12;
   laser(v(0,6,-23.1),around7(d.weaver,1.5),rose,.18,.09);
   if(!held||!near){life=Math.max(0,life-(d.boost?3:8));shake=.16;if(!life){gameOver();return}}
  }
  if(a.z<=-20.54&&near&&held)story11('release',[[0,'Seraphyne  /  I’ve spent centuries learning every face.'],[4.28,'Seraphyne  /  I forgot they could surprise me.'],[8.37,'Mira  /  Keep breathing. I’ve got you.']],11.71)
 }else{
  d.model.rotation.y=time*.41;
  touchPoint(0,-10.17,2.81,'E','Receive the map',()=>{
   story11('fleet',[[0,'Heron  /  Rear guard, reporting.'],[2.46,'Kite  /  Every passenger awake.'],[5.63,'Seraphyne  /  There’s a service entrance. One of you has the key.']],9.85,finishChapter)
  },'Fleet   ·   27 signals')
 }
}
function solveEleven(){
 const d=sceneData;if(!d.panel?.closed||mode!=='play'||d.cinema)return;
 sound8('vanish');
 if(d.dream){
  if(step===4)story11('riven',[[0,'Riven  /  Will you say that again?'],[2.86,'Cassian  /  I told you I’d come.'],[5.77,'Riven  /  I remember being angry with you.'],[8.64,'Cassian  /  That narrows it down.'],[11.15,'Riven  /  I missed you, Cass.']],14.37);
  else story11('choice',[[0,'Seraphyne  /  Run it again. Let her see the boy.'],[4.06,'Mira  /  She sees him every time. She can’t choose to help him.'],[8.36,'Seraphyne  /  Then she isn’t my little girl.']],12.09)
 }else if(step===2)story11('order',[[0,'Atlas-9  /  The guns are down. You can cross.'],[3.18,'Vaelith  /  Return the Twelve to the Creator.'],[6.57,'Atlas-9  /  Cassian, get behind me. Now.']],9.93);
 else story11('delete',[[0,'Atlas-9  /  If I remove the order I will still remember obeying it.'],[4.77,'Riven  /  Good. That means you’ll know what it cost.'],[8.71,'Riven  /  What you remember is one thing. What you do next is yours.']],13.64)
}


function grid11(d,z,w=15){
 d.end=z;d.limit=w*.5-.6;
 const len=5-z,mid=(z+3)*.5;
 floor(0,mid,w,len,0,0x182c44,false);
 for(let j=0;j<=6;j++)A(j===3?teal:pine11,w*(j/6-.5),.032,mid,j===3?.048:.069,.047,len,true);
 for(let p=2;p>z;p-=3.4){
  A(p<-10?pine11:0x245267,0,.032,p,w,.039,.066,true);
  for(const k of [-1,1]){
   A(black,(w/2-.21)*k,.2,p,.56,.44,3.26);
   A(teal,(w/2-.21)*k,.44,p,.102,.045,2.73,true)
  }
 }
 for(let j=0;j<(soft?15:24);j++){
  const k=j%2?-1:1,x=k*(w/2+2.31+rng()*6),h=rng()*16,z=4-j*1.66;
  const tower=group(area,x,h,z);tower.rotation.y=PI*.25;
  box(tower,steel11,0,-13,0,1.96,26,1.96);
  box(tower,black,0,.26,0,1.78,.53,1.78);
  box(tower,j%3?cyan:red,k<0?.95:0,-9,k<0?0:.95,.116,18,.116,true);
  for(let m=0;m<4;m++)box(tower,0x2b607c,0,-m*1.99,0,2.1,.22,2.1);
  mesh(tower,'gem',j%4?ice:red,0,1.6,0,.27,.74,.27,true)
 }
}
function gate11(z,c=cyan){
 const g=group(area,0,2.63,z);
 for(let i=0;i<3;i++){
  const o=group(g,0,0,-i*1.13);o.rotation.z=PI*.25;
  const w=3.71+i*.73;
  for(const k of [-1,1]){
   box(o,steel11,w*k,0,0,.49,w*2,.72);
   box(o,c,w*k,0,.387,.102,w*2,.067,true);
   box(o,iron,0,k*w,0,w*2+.46,.48,.72);
   box(o,c,0,k*w,.387,w*2+.46,.108,.066,true)
  }
 }
 return g
}
function avatar11(){
 const {head,body}=hero.userData;
 head.clear();
 mesh(head,'rock',0xa8c2c7,0,0,0,.223,.267,.231);
 mesh(head,'rock',0x15283b,0,-.053,-.131,.225,.191,.164);
 box(head,mint,0,.044,-.262,.359,.027,.031,true);
 for(const k of [-1,1]){
  mesh(head,'tube',steel11,k*.215,0,0,.11,.082,.11).rotation.z=PI/2;
  halo(head,k*.262,0,0,.084,mint,false).rotation.y=PI/2;
  mesh(body,'gem',0xaccace,k*.236,.397,.089,.125,.3,.21).rotation.z=-k*.33
 }
 halo(body,0,.31,.31,.126,mint,false);
 mesh(body,'sphere',mint,0,.31,.31,.073,.073,.042,true)
}
function board11(x,z,c=teal){
 const o=group(area,x,0,z);
 box(o,black,0,.63,0,2.21,1.24,1.16);
 box(o,pine11,0,1.21,0,2.44,.19,1.31);
 for(let i=-2;i<=2;i++)box(o,c,.411*i,1.34,0,.313,.061,.69,true);
 const globe=group(o,0,2.48,0);
 halo(globe,0,0,0,.91,c,false,true);
 mesh(globe,'gem',c,0,0,0,.42,.72,.42,true);
 return globe
}
function matrix11(d){
 d.stationary=true;d.top=true;d.lane=1;d.row=0;
 d.route=[0,2,1,0,2];d.nodes=[];d.selector=R(0,.24,-6,1.76,gold);
 for(let i=0;i<5;i++){
  const z=-6-i*6.56,row=[];
  for(let n=0;n<3;n++){
   const x=(n-1)*4.63,good=n===d.route[i],o=drone(area);
   o.position.set(x,1.41,z);
   R(x,.092,z,1.44,good?mint:rose);
   const glyph=B('gem',good?mint:rose,x,2.59,z,good?.251:.14,good?.38:.49,.176,true);
   if(!good)glyph.rotation.z=.92;
   else halo(area,x,2.59,z,.56,mint,false);
   row.push(o)
  }
  d.nodes.push(row)
 }
 d.bar=A(red,0,1.32,-6,14.35,.21,.194,true);
 d.host=drone(area);d.host.position.set(0,1.56,1);hero.visible=shadow.visible=false;
 line('Atlas-9  /  Green signals accept a transfer. Blind the scanner with R.',4.57)
}
function select11(d,k){
 if(d.row>=d.route.length||d.travel)return;
 d.lane=clamp(d.lane+k,0,2)
}
function transfer11(d){
 if(d.travel||d.row>=5)return;
 if(d.lane!==d.route[d.row]){line('That sentry is corrupted. Select the green ring.',2.44);sound8('pulse');return}
 if(d.scanActive&&!held9('R')&&!d.boost){
  line('Hold R to blind the scanner, then tap Q.',2.34);hurt(7);return
 }
 const o=d.nodes[d.row][d.lane];
 d.travel={from:pos.clone(),to:point(o.position.x,o.position.z),t:0,o};
 sound8('vanish');laser(around7(d.host,0),o.position,cyan,.45,.139)
}
function netStep11(d,dt){
 const [x]=axes10();
 if(d.travel){
  const a=d.travel;a.t=Math.min(1,a.t+dt*1.6);
  pos.lerpVectors(a.from,a.to,(1-cos(a.t*PI))*.5);
  if(a.t===1){
   d.host.visible=false;d.host=a.o;d.travel=null;d.row++;d.lane=1;wave(pos,teal);
   if(d.row===5)next9('Atlas-9  /  I can hear the guns.')
  }
  return
 }
 if(d.row>=5)return;
 if(Math.abs(x)<.25)d.latch=false;
 else if(!d.latch){select11(d,Math.sign(x));d.latch=true}
 const z=d.nodes[d.row][0].position.z;
 d.scanActive=sin(d.clock*2.01)>-.34&&!held9('R')&&!d.boost;
 d.bar.visible=d.scanActive;d.bar.position.z=z+1.55;
 d.selector.position.set((d.lane-1)*4.63,.217,z);
 d.selector.scale.setScalar(1.79+.067*cos(time*6));
 detail='Sentries   ·   '+d.row+' / 5';
 task=d.scanActive?'Hold R to blind the scanner':d.lane===d.route[d.row]?'Q   ·   Transfer':'A or D   ·   Select green'
}
function atlas11(d){
 avatar11();drift11(d);
 grid11(d,[-19,-36,-16,-18,-19,-15,-14,-17,-17,-20][step],step===4||step===7||step===8?19:15);
 if(step!==1)d.gate=gate11(d.end-2,step===3||step===7||step===8?red:teal);
 if(step===0){
  d.console=board11(0,-13.8);memory(4.79,-5.64);
  person11(d,6,-3.3,-8.7,1.98);
  for(let i=0;i<2;i++)for(const k of [-1,1]){
   const o=drone(area);o.position.set(k*4.27,2.87,-12-i*4);d.marks.push(o)
  }
  line('Riven  /  Break into the guns. I’ll watch the door.',3.81)
 }else if(step===1)matrix11(d);
 else if(step===2||step===5){
  d.console=board11(0,-11.63,step===2?teal:red);
  d.panel=evidence11(step===2?'wires':'purge');
  for(let j=0;j<5;j++){
   const x=(j-2)*2.61,o=drone(area);o.position.set(x,3.27+cos(j),-15.3);d.marks.push(o);
   thread11(d,()=>o.position,()=>v(0,2.45,-11.63),step===5||j%2===0?coral:teal)
  }
  line(step===2?'Riven  /  There are people on those escape routes. Check twice.':'Atlas-9  /  I can delete the orders. I could delete the memory too.',4.68)
 }else if(step===3){
  d.stationary=true;d.heat=0;
  for(let j=0;j<3;j++){
   const o=person11(d,[5,0,6][j],(j-1)*3.5,-9.7);
   thread11(d,()=>around7(hero,1.48),()=>around7(o,1.21),red,.035)
  }
  d.sights=R(0,1.24,-9.53,1.61,red,false);
  for(let i=0;i<5;i++)thread11(d,()=>v((i-2)*2.47,7,-5),()=>v(pos.x+(i-2)*.25,1.54,pos.z),rose,.038);
  line('Atlas-9  /  Those are my hands. I cannot lower them.',3.74)
 }else if(step===4){
  d.top=true;d.wave=0;d.kills=0;d.invaders=[];d.delay=1.57;d.gun=0;
  pos.z=-1;
  for(let i=0;i<3;i++){
   const x=(i-1)*5.33,z=-5.25;
   const globe=board11(x,z,teal);
   const dome=B('sphere',mint,x,1.64,z,2.23,2.68,2.23,true,.2);
   const core={x,z,hp:3,globe,dome,lights:[]};
   for(let j=-1;j<=1;j++)core.lights.push(A(mint,x+j*.49,3.7,z,.41,.14,.09,true));
   d.marks.push(core)
  }
  line('Riven  /  I remember that day too. Don’t let him take it.',3.62)
 }else if(step===6){
  d.riven=person11(d,6,0,-9.27);
  for(let j=0;j<7;j++){
   const a=j*.898;
   thread11(d,()=>v(sin(a)*6,4+cos(a)*2,-14),()=>around7(d.riven,1.15),red)
  }
  line('Riven  /  I haven’t got a key for this one. You’ll have to open it.',4.28)
 }else{
  d.foe=hunter8(0,step===9?-7.21:-12.6).o;
  d.orbit=group(area,0,1.49,d.foe.position.z);
  for(let j=0;j<3;j++)halo(d.orbit,0,0,0,2.13+j*.35,step===9?mint:rose,false,true).rotation.y=j*1.12;
  d.top=step!==9;d.alert=R(0,.097,0,1.84,red);d.alert.visible=false;
  if(step===7){
   d.history=[];d.cool=0;d.delay=3.72;d.hits=0;d.counter=0;
   d.helper=drone(area);d.helper.scale.setScalar(.51);d.wind=0;
   line('Varkon  /  I know the spear. I know your pilot’s turn. What else do you have?',4.42)
  }else if(step===8){
   d.delay=1.33;d.wind=0;
   for(const [x,z] of [[-5,-6],[5,-6],[0,-2]]){
    const ring=R(x,.103,z,1.98,gold);
    const jewel=B('gem',gold,x,.52,z,.29,.52,.29,true);
    d.marks.push({x,z,ring,jewel})
   }
   line('Atlas-9  /  If his spear hits all three anchors, the rift will close on itself.',4.6)
  }else{
   d.console=board11(0,-16.55);
   d.wire=thread11(d,()=>around7(d.foe,1.27),()=>v(0,6,-16.63),red,.112);
   for(let j=0;j<12;j++){
    const a=j*PI/6,o=group(area,4.65*sin(a),3.85+3.53*cos(a),-18.04);
    mesh(o,'sphere',gold,0,0,0,.2,.2,.2,true);glow(o,0,0,0,gold,1.4);o.visible=false;d.marks.push(o)
   }
   line('Riven  /  Cut the link first. Don’t let him pass it on.',4.58)
  }
 }
}
function spawn11(d){
 const live=d.marks.filter(a=>a.hp>0);
 for(let j=0;j<3;j++){
  const a=live[(j+d.wave)%live.length];
  const o=drone(area);o.position.set((j-1)*6.53,1.28,-17-j*.75);
  o.scale.setScalar(.87);o.rotation.y=PI;
  halo(o,0,0,0,1.26,red,false,true);
  d.invaders.push({o,core:a,hp:3,rate:1.58+d.wave*.39+j*.09})
 }
 d.wave++;sound8('pulse')
}
function memoryFight11(d,dt){
 const alive=d.marks.filter(a=>a.hp>0);
 if(!alive.length){gameOver();return}
 if(!d.invaders.length){
  if(d.wave===3){next9('Atlas-9  /  I can still remember her face.');return}
  if(d.delay<=0)spawn11(d)
 }
 for(const a of d.marks){
  a.globe.rotation.y+=dt;
  a.dome.visible=held9('R')&&a.hp>0&&close(pos,a,d.boost?6:3.92);
  a.lights.forEach((o,i)=>o.visible=i<a.hp);
  a.globe.visible=a.hp>0
 }
 d.gun-=dt;
 const list=d.invaders.sort((a,b)=>dist(a.o.position,pos)-dist(b.o.position,pos));
 const f=list[0];
 if(f){
  if((held9('J')||keys.has('Mouse'))&&d.gun<=0){
   d.gun=d.boost?.204:.314;
   hero.rotation.y=Math.atan2(pos.x-f.o.position.x,pos.z-f.o.position.z);
   laser(around7(hero,1.34),f.o.position,mint,.167,.083);shot=.21;sound8('pulse');f.hp-=d.boost?2:1;
   if(f.hp<=0){sparks(f.o.position,amber,17);d.kills++}
  }
  for(const a of list)if(a.hp>0){
   if(!a.core.hp)a.core=alive.find(o=>o.hp>0);
   if(!a.core)continue;
   const p=a.o.position,c=a.core;
   p.lerp(v(c.x,1.54,c.z),Math.min(1,a.rate*dt/Math.max(.01,dist(p,c))));
   a.o.rotation.z=.32*sin(time*3+p.x);
   if(dist(p,c)<(c.dome.visible?2.48:.79)){
    if(!c.dome.visible){c.hp--;shake=.24;sound8('clash')}
    else sound8('vanish');
    sparks(p,c.dome.visible?teal:red,13);a.hp=0
   }
  }
  d.invaders=list.filter(a=>{if(a.hp>0)return true;area.remove(a.o);return false});
  if(!d.invaders.length)d.delay=1.42
 }
 if(!d.marks.some(a=>a.hp)){gameOver();return}
 detail='Wave   '+Math.max(1,d.wave)+' / 3   ·   '+d.marks.filter(a=>a.hp).length+' memories';
 task=d.invaders.length?'Hold J to fire   ·   R to shield':'Memory link stabilising'
}


const arsenal11=['J','Q','F'];
function hit11(d,key){
 if(d.cool>0||d.hits>=7)return;
 if(d.suggested){subTime=0;d.suggested=null}
 if(d.history.includes(key)){
  d.cool=.41;d.counter++;wave(d.foe.position,rose);sound8('pulse');
  const free=arsenal11.find(k=>!d.history.includes(k));
  line('Varkon blocked '+key+'. Use '+free+' next.',1.79);
  return
 }
 const to=around7(d.foe,1.34);
 if(key==='J'){shot=.28;laser(around7(hero,1.39),to,mint,.26,.11);sound8('pulse')}
 if(key==='Q'){laser(d.helper.position,to,ice,.41,.12);wave(d.helper.position,ice);sound8('vanish')}
 if(key==='F'){
  d.trip={from:pos.clone(),dest:d.foe.position.clone().add(v(0,0,1.47)),t:0};inv=.55;d.slash=.46;sound8('clash')
 }
 hero.rotation.y=Math.atan2(pos.x-to.x,pos.z-to.z);
 d.history.push(key);if(d.history.length>2)d.history.shift();
 d.hits++;d.cool=.77;d.foe.userData.body.rotation.x=-.28;shake=.17;sparks(to,gold,17);
 if(d.hits===7){
  d.trip=null;d.alert.visible=false;
  story11('rupture',[[0,'Varkon  /  I won once. I took everyone home.'],[3.89,'Varkon  /  Forty-three years later, I watched the sky fall on them.'],[8.22,'Atlas-9  /  You have told me how it ended. You have not told me why you stopped trying.']],13.71)
 }
}
function hunterStep11(d,dt){
 d.orbit.position.copy(around7(d.foe,1.52));d.orbit.rotation.z+=dt*.77;
 const p=d.foe.position;
 if(step===7){
  d.cool-=dt;
  d.helper.position.set(pos.x+1.28,pos.y+1.94+sin(time*3)*.16,pos.z-.21);
  p.x=sin(time*.82)*3.68;p.z=-12.9+1.24*sin(time*1.86);
  d.foe.rotation.y=Math.atan2(p.x-pos.x,p.z-pos.z);
  d.foe.userData.body.rotation.x*=Math.exp(-dt*6);
  if(d.trip){
   const f=d.trip;f.t+=dt/.51;
   pos.lerpVectors(f.from,f.dest,sin(PI*clamp(f.t,0,1)));pos.y=.63*sin(PI*clamp(f.t,0,1));
   if(f.t>=1){pos.copy(f.from);d.trip=null}
  }
  const free=arsenal11.filter(k=>!d.history.includes(k));
  detail=d.history.length?'Blocked   ·   '+d.history.join('   '):'No moves learned';
  task=d.cool>0?'Recharging':'Attack   ·   '+free.join(' or ');
  if(d.delay<=1.39&&!d.alert.visible){
   d.alert.visible=true;d.alert.position.set(pos.x,.105,pos.z);
   d.pattern=(d.pattern??-1)+1;d.pattern%=3;
   if(d.pattern===1)d.alert.position.x=clamp(pos.x,-5.77,5.77);
   sound8('pulse')
  }
  if(d.alert.visible){
   const strike=d.pattern;
   d.alert.scale.set(strike===1?4.7:2.07,strike===2?5.8:2.07,1);
   task=['Spear lock','Gravity sweep','Rift strike'][strike]+'   ·   C to evade'+(d.boost&&d.cool<=0?'   ·   '+free[0]+' to attack':'');
   if(d.delay<=0){
    const a=d.alert.position;
    laser(around7(d.foe,1.68),a,coral,.28,.161);sparks(a,red,9);
    if(Math.hypot((pos.x-a.x)/d.alert.scale.x,(pos.z-a.z)/d.alert.scale.y)<1)hurt(d.boost?6:14);
    d.alert.visible=false;d.delay=d.boost?4.34:3.12
   }
  }
 }else if(step===8){
  const a=d.marks[d.count];if(!a)return;
  const near=close(pos,a,1.95);
  detail='Anchors   ·   '+d.count+' / 3';
  if(!d.alert.visible){
   a.ring.material=a.jewel.material=material(gold,true);
   mark(a.x,a.z,0,detail);
   d.wind=near?d.wind+dt:0;
   task=near?'Hold position   ·   '+Math.min(100,Math.round(d.wind*100))+'%':'Stand in the gold circle';
   if(d.wind>=1){
    d.alert.visible=true;d.alert.position.set(a.x,.168,a.z);d.alert.scale.setScalar(2.01);
    d.delay=d.boost?2.49:1.77;a.ring.material=a.jewel.material=material(red,true);sound8('pulse')
   }
  }else{
   task=near?'Locked   ·   Press C now':'Clear   ·   Stay outside the ring';
   if(d.delay<=0){
    laser(around7(d.foe,1.78),a.jewel.position,coral,.34,.13);
    sparks(a.jewel.position,teal,17);d.alert.visible=false;d.wind=0;shake=.22;
    if(near&&inv<=0){hurt(15);line('Move away or press C when the circle turns red.',2.29);return}
    a.ring.material=a.jewel.material=material(mint,true);d.count++;
    thread11(d,()=>a.jewel.position,()=>around7(d.foe,1.35),mint,.066);
    if(d.count===3)story11('loop',[[0,'Varkon  /  You think a cage will hold me?'],[3.14,'Atlas-9  /  You have opened the same door nine hundred times.'],[7.17,'Riven  /  Cut the link. Now.']],9.84)
   }
  }
 }else{
  d.console.rotation.y+=dt*.54;
  if(!d.count){
   mark(0,-7.21,0,'Inheritance   ·   Active');
   if(charge9(d,dt,close(pos,p,2.65),'Q',2.18)){
    d.count=1;d.wire.visible=false;d.foe.userData.head.rotation.x=.62;
    line('Atlas-9  /  Transfer interrupted. Nothing reached Vaelith.',3.72)
   }
  }else touchPoint(0,-16.55,2.66,'E','Run the prediction',()=>{
   story11('result',[[0,'Riven  /  Go on. How bad is it?'],[3.55,'Atlas-9  /  Probability of success.'],[6.14,'0.000000%'],[9.23,'Uncalculated variables   /   12']],13.44,finishChapter)
  },'Inheritance   ·   Severed')
 }
}
function gridStep11(d,dt){
 if(!step){
  d.console.rotation.y+=dt;
  d.marks.forEach((o,i)=>o.position.y=2.8+.52*sin(time+i));
  touchPoint(0,-13.8,2.65,'Q','Enter the network',()=>{
   story11('network',[[0,'Atlas-9  /  You may see me stop breathing.'],[3.19,'Riven  /  You breathe?'],[5.37,'Atlas-9  /  Only when I am nervous.']],8.23)
  },'Uplink   ·   Open')
 }else if(step===1)netStep11(d,dt);
 else if(step===2||step===5){
  d.console.rotation.y+=dt;
  touchPoint(0,-11.63,2.71,'E',step===2?'Trace the feeds':'Examine the log',()=>show11(d.panel),step===2?'Defence grid':'Command log')
 }else if(step===3){
  const hold=held9('R');
  const k=Math.floor(d.clock/2.15)%3;
  d.sights.position.x=d.people[k].position.x;
  d.heat=Math.max(0,d.heat+(hold?-24:7)*dt);
  d.action=Math.min(1,d.action+(hold?dt/(d.boost?3.35:5.58):0));
  d.links.forEach((l,i)=>{if(i<3)l.node.visible=i===k});
  hero.rotation.y=Math.atan2(-d.sights.position.x,10.7);
  detail='Override   ·   '+Math.round(d.heat)+'%';
  task='Hold R to resist   ·   '+Math.floor(d.action*100)+'%';
  if(d.heat>=100){gameOver();return}
  if(d.action>=1){
   story11('revolt',[[0,'Atlas-9  /  Move! I can only hold the shot for a second.'],[3.38,'Cassian  /  Riven, back off!'],[6.33,'Riven  /  He left the channel open. Get me inside.']],10.11)
  }
 }else if(step===4)memoryFight11(d,dt);
 else if(step===6){
  const p=d.riven.position;
  mark(p.x,p.z,0,'Local channel');
  if(d.count){
   if(close(pos,p,2.67))prompt('E','Take Riven’s hand',()=>{
    story11('hand',[[0,'Vaelith  /  Return the Twelve to the Creator.'],[3.23,'Atlas-9  /  No.'],[6.28,'Riven  /  There you are.']],9.24)
   })
  }else if(charge9(d,dt,close(pos,p,2.67),'Q',1.88)){
   d.links.forEach(l=>l.node.visible=false);d.count=1;line('Riven  /  Give me your hand.',3)
  }
 }else hunterStep11(d,dt)
}
function keyEleven(code){
 const d=sceneData;
 if(interact&&code==='Key'+btn){const cb=interact;interact=null;cb();return}
 if(d.dream){
  if(step===1&&code==='KeyQ'){
   d.scan=5.34;d.found=true;sound8('pulse');wave(pos,mint);line('Mira  /  Two heartbeats. One inside the radio.',3.37)
  }
  if(step===6&&code==='KeyR'&&d.counter<=0)line('Tap R when the ring around Mira turns green.',1.49);
  return
 }
 if(step===1){
  // Register even taps shorter than a frame, without repeating a held direction.
  if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(code)){
   select11(d,code==='KeyA'||code==='ArrowLeft'?-1:1);d.latch=true
  }
  if(code==='KeyX'||code==='KeyF')select11(d,code==='KeyX'?1:-1);
  if(code==='KeyQ')transfer11(d)
 }
 if(step===7&&['KeyQ','KeyF','KeyJ','Mouse'].includes(code))hit11(d,code==='Mouse'?'J':code.slice(-1));
 if((step===7||step===8)&&code==='KeyC'&&d.dodge<=0){
  d.dodge=.95;inv=.97;wave(pos,teal);
  const target=step===8&&d.alert.visible?d.alert.position:pos;
  const offset=target.x<=0?3.67:-3.67;
  pos.x=clamp(target.x+offset,-d.limit,d.limit);sparks(pos,teal,9);
 }
}


function film11(d,dt){
 const before=d.clock;d.clock+=dt;
 const t=d.clock,ease=(a,b)=>{const r=clamp((t-a)/(b-a),0,1);return r*r*(3-2*r)};
 const crossed=n=>before<n&&t>=n;
 while(d.frame+1<d.lines.length&&t>=d.lines[d.frame+1][0]){
  const [when,str]=d.lines[++d.frame];line(str,(d.lines[d.frame+1]?.[0]??d.duration)-when+.12)
 }
 switch(d.cinema){
  case 'knock':
   pos.set(-.24,0,-7.05);hero.rotation.y=-1.39;
   d.girl.rotation.y=1.94+.53*ease(5.9,7.4)-.39*ease(8.5,10);
   d.reach.rotation.x=1.38-.39*ease(5.5,7.4);
   d.reply.scale.setScalar(1+ease(6,10)*6);
   if(crossed(4))wave(d.girl.position,gold);break;
  case 'radio':
   pos.set(-2.59,0,-6.16);hero.rotation.y=1.37;
   d.radio.rotation.y=sin(t*9)*.041;d.echo.visible=true;
   d.echo.scale.setScalar(1+ease(2.72,7.5)*6);d.echo.rotation.y=t*.19;break;
  case 'pilots':
   d.marks[1].o.rotation.y=PI-.68*ease(1,3);
   d.marks[0].o.position.lerp(v(-2,0,-13),1-Math.exp(-dt*.8));break;
  case 'riven':
   d.cass.position.lerp(v(-1.15,0,-9.18),1-Math.exp(-dt*.64));
   d.cass.rotation.y=-1.57;d.riven.rotation.y=1.57*ease(.3,3);
   d.cass.userData.arms[0].rotation.x=1.45*ease(2,5);
   d.riven.userData.arms[1].rotation.x=1.48*ease(8.2,11.38);
   if(crossed(11.15))wave(d.riven.position,mint);break;
  case 'broken':
   d.rings.forEach((o,i)=>o.scale.setScalar(.01+(1-ease(.25,3+i*.6))*(2.24+i*.5)));
   d.weaver.userData.head.rotation.x=.45*ease(.5,4.3);break;
  case 'choice':
   d.glass.scale.x=1-.99*ease(7.6,11.4);
   d.weaver.rotation.y=1.49*ease(0,3.7)+PI*(1-ease(0,3.7));break;
  case 'release':
   if(crossed(5.17)){d.tether.visible=false;wave(d.weaver.position,mint);sparks(around7(d.weaver,1.52),violet,26);sound8('vanish')}
   d.weaver.position.y=-.54*ease(5.3,7.77);d.weaver.userData.body.rotation.x=-.48*ease(5.37,7.67);
   d.people.forEach((o,i)=>o.position.y=7*ease(5.38+i*.15,9.69+i*.15));break;
  case 'fleet':
   d.model.position.y=ease(2.6,6)*.72;d.model.rotation.y=t*.61;
   d.marks.forEach((o,i)=>{o.position.z=-24-46*ease(i*.36,9.37);o.rotation.z=.1*cos(t+i)});break;
  case 'network':
   d.console.rotation.y+=dt*2;
   if(crossed(5.32)){wave(pos,mint);hero.visible=shadow.visible=false;laser(around7(hero,1),d.console.position,teal,1.07,.17);sound8('vanish')}break;
  case 'order':case 'delete':
   d.marks.forEach((o,i)=>{o.position.y=3.27+cos(i)-6*ease(.5*i,3.12+i*.5)});
   d.links.forEach((l,i)=>l.node.visible=t<.65*i+1.3);
   if(crossed(3.18)){d.console.traverse(o=>{if(o.isMesh)o.material=material(d.cinema==='order'?red:mint,true)});sound8('pulse')}
   break;
  case 'revolt':
   if(crossed(2.12)){laser(around7(hero,1.54),v(1.6,2.56,-14),red,.53,.17);shake=.51;sparks(v(1.6,2.56,-14),red,24);sound8('clash')}
   d.sights.visible=t<2.15;
   d.people.forEach((o,i)=>o.position.x=(i-1)*3.5+(i?-2.1:2.1)*ease(.18,2.06));
   if(t>2.36)d.links.forEach(l=>l.node.visible=false);break;
  case 'hand':
   d.riven.userData.arms[1].rotation.x=1.56*ease(.2,3.43);
   if(crossed(3.23)){wave(pos,mint);sparks(around7(hero,1.23),mint,19);sound8('vanish')}break;
  case 'rupture':
   d.orbit.rotation.z=t*.56;d.foe.rotation.y=PI;d.foe.userData.head.rotation.x=.37*ease(3,7.75);break;
  case 'loop':
   d.orbit.rotation.y=t*2.8;d.orbit.rotation.z=t*1.21;
   d.foe.rotation.y=t*1.02;d.foe.position.y=1.17*ease(.2,3);break;
  case 'result':
   d.console.rotation.y=t*.52;
   d.marks.forEach((o,i)=>{o.visible=t>7.09+i*.167;o.position.y+=dt*.066*cos(i+t)});
   if(crossed(9.23))sound8('vanish');break
 }
 if(t>=d.duration){if(d.done)d.done();else briefing(step+1)}
}
function stepEleven(dt){
 const d=sceneData;
 d.delay-=dt;d.scan-=dt;d.dodge-=dt;
 for(const a of d.motes){
  a.o.position.y=d.dream?a.h+sin(time*.74+a.x)*.51:(a.h+time*2.77)%12;
  a.o.position.x=a.x+.48*cos(time*.36+a.h);a.o.rotation.z=time+a.h
 }
 for(const [i,r] of d.rings.entries())r.rotation.y=.55*sin(time*.75+i*1.45);
 if(d.cinema)film11(d,dt);
 else{
  d.clock+=dt;
  if(d.dream)dreamStep11(d,dt);else gridStep11(d,dt)
 }
 if(mode==='play')align11(d)
}
function poseEleven(){
 const d=sceneData,{arms,body}=hero.userData;
 if(d.cinema==='knock'){
  body.rotation.x=-.18;hero.userData.head.rotation.x=-.27;
  arms[1].rotation.x=.74-.12*Math.min(d.clock/5,1);
 }
 if(d.dream&&(held9('Q')||step===6&&d.counter>0||d.cinema==='release')){
  arms[0].rotation.x=1.52;arms[1].rotation.x=1.38
 }
 if(!d.dream){
  if(step===3){
   const lift=d.cinema?clamp(1-d.clock*.29,0,1):1;
   arms[1].rotation.x=lift*(1.81-d.action*.44+sin(time*19)*.056);arms[0].rotation.x=lift*1.18
  }else if(step===6&&d.cinema)arms[0].rotation.x=1.42;
  else if(held9('Q')||held9('R'))arms[0].rotation.x=1.47;
  if(d.dodge>.38)body.rotation.z=sin((.95-d.dodge)*PI/.57)*.62;else body.rotation.z=0
 }
}
function lensEleven(dt,snap){
 const d=sceneData,t=d.clock,portrait=innerWidth<innerHeight;
 let eye,look;
 switch(d.cinema){
  case 'knock':{
   const push=clamp((t-5.5)/3.85,0,1);
   eye=v(.21+.056*t-.67*push,1.53-.18*push,-4.36-.77*push);
   look=v(.21+.61*push,1.35-.15*push,-7.14);break
  }
  case 'radio':eye=v(-3.29-.12*t,1.76,-3.76-.12*t);look=v(-3.42-.06*t,1.52,-6.5);break;
  case 'pilots':eye=v(5-t*.66,2.43,-10.71);look=v(2,1.42,-16.7);break;
  case 'riven':eye=v(1.31-t*.18,1.62,-5.56-.06*t);look=v(-.52,1.46,-9.27);break;
  case 'broken':eye=v(-3+.49*t,2.33,-8.54);look=v(0,2.19,-13.44);break;
  case 'choice':eye=v(-1.64+t*.45,2.14,-6.84);look=v(t<6?0:2.14,1.61,-11.35);break;
  case 'release':eye=v(4.17,2.36,-19.41+t*.21);look=v(0,1.29,-20.2);break;
  case 'fleet':eye=v(-3.77+t*.44,2.3,-6.11);look=v(.62,2,-10.4);break;
  case 'network':eye=v(5-t*.47,2.31,-7.78);look=v(0,1.71,-12.27);break;
  case 'order':case 'delete':eye=v(3.22-t*.38,2.63,-6.51);look=v(0,2.16,-11.55);break;
  case 'revolt':eye=t<3.1?v(4,2.34,3.34):v(-2.3+.17*t,2.21,-5.34);look=t<3.1?v(0,1.5,-5):v(1.4,1.45,-9.66);break;
  case 'hand':eye=v(3.13,1.78,-6.1-t*.33);look=v(0,1.44,(pos.z-9.27)*.5);break;
  case 'rupture':case 'loop':eye=v(-3.63+t*.49,2.63,-6.52);look=around7(d.foe,1.76);break;
  case 'result':eye=v(2.04-t*.23,3.4,-10.84+t*.42);look=v(0,3.52,-18);break;
  default:
   if(d.top){
    const network=!d.dream&&step===1;
    if(network){eye=v(0,10.7,pos.z+5.38);look=v(0,.6,pos.z-6.21)}
    else if(d.dream&&step===3){eye=v(pos.x*.49,10.84,pos.z+6.22);look=v(pos.x*.52,0,pos.z-4.33)}
    else {eye=v(pos.x*.46,13.72,8.9+pos.z*.21);look=v(pos.x*.23,.7,-5.18+pos.z*.21)}
   }else if(d.dream&&step===6){eye=v(pos.x*.56,3.54,pos.z+5.97);look=v(pos.x*.37,1.44,-5.26)}
   else if(!d.dream&&step===3){eye=v(2.13,2.47,4.83);look=v(0,1.24,-7.77)}
   else return false
 }
 camYaw=camPitch=0;
 if(portrait)eye.lerp(look,d.cinema?-.64:-.83);
 if(shake>0)eye.y+=sin(time*71)*shake*.52;
 cam.position.lerp(eye,snap?1:1-Math.exp(-dt*6.34));cam.lookAt(look);cam.updateMatrixWorld();return true
}
function hudEleven(){
 const d=sceneData;
 if(d.cinema||finish){txt('power','');txt('tip','');return}
 const duel=d.dream?step===6:step===7;
 if(duel&&innerWidth>=800){
  $('enemy').hidden=false;txt('foeName',d.dream?'Mirror blades':'Varkon');
  $('foeHP').style.width=Math.max(0,100*(1-(d.dream?d.count/3:d.hits/7)))+'%'
 }
 const tips=d.dream?['Q   Knock','Q   Pulse','Hold Q   Shield','Hold Q   Reveal','E   Recall','Hold Q   Shield','R   Reflect   ·   Q   Shield','E   Inspect','Hold Q   Shield','E   Map']:
 ['Q   Uplink','A D   Select   ·   Q   Transfer   ·   R   Blind','E   Inspect','R   Resist','J   Fire   ·   R   Shield','E   Log','Hold Q   Connect','J   Pulse   ·   Q   Drone   ·   F   Lunge   ·   C   Evade','C   Evade','Hold Q   Cut   ·   E   Read'];
 txt('power',d.dream?shield>0?'Living shield   ·   Active':'Living shield':step===7?'Armour hits   ·   '+d.hits+' / 7':'Machine communion');
 txt('tip',tips[step]+'   ·   H   Hint')
}
function touchEleven(b,key){
 const d=sceneData,allowed=controls11[level-21][step];
 b.hidden=key!=='KeyH'&&!allowed.includes(key==='Space'?' ':key.slice(3));
 const label=d.dream?{KeyQ:step===0?'Knock':step===1?'Pulse':step===3?'Reveal':'Shield',KeyR:'Reflect'}:
 {KeyQ:step===1?'Transfer':step===6?'Connect':step===7?'Drone':step===9?'Cut':'Uplink',KeyR:step===1?'Blind':step===3?'Resist':'Shield',KeyF:step===1?'Left':'Lunge',KeyX:'Right',KeyJ:step===7?'Pulse':'Fire',KeyC:'Evade'};
 b.textContent=label[key]||b.dataset.label
}


// The heart of the Citadel and the seven phases of the last battle.
const prep12=['bridge','thaw','balance','source','seed','crew','kit','trial','seals','throne'];
const players12=[6,11,9,4,5,1,8,7,3,10,0,2];
const beats12=[
 [7,'F','Break the weapon'],[4,'J','Shatter the armour'],[9,'Q','Sever the network'],[1,'E','Expose the Axioms'],[10,'R','Wake the seed'],[2,'F','Draw the last Axiom'],[0,'J','Strike']
];
const verbs12=[
 ['Q','Steal the security key'],['R','Tune the inscription'],['Q','Copy the memories'],['J','Build the network'],['Q','Separate the timelines'],['E','Divide authority'],['Q','Preserve each identity'],['R','Hold the defences'],['E','Guide the ships'],['R','Stabilise the cores'],['Q','Redirect the surge'],['E','Start restoration']
];
const plate12=0x233249,gilt12=0xd49149;
function actor12(o,n){
 const {head,body}=o.userData;
 if(n===8)living11(o);
 if(n===5)lyraModel(o);
 if(n===9&&o===hero)avatar11();
 if(n===10){
  if(o===hero&&level===23&&step<5)kaiaModel();
  head.clear();
  mesh(head,'sphere',0xa86849,0,0,0,.2,.245,.207);
  mesh(head,'rock',0x251b1f,0,.121,.026,.24,.185,.247);
  mesh(head,'rock',0x32212a,0,.011,.121,.239,.22,.162);
  for(const k of [-1,1]){
   box(head,ink,k*.078,.021,-.198,.062,.018,.021);
   mesh(head,'gem',gold,.202*k,-.079,0,.022,.071,.022,true);
   mesh(head,'rock',0x2a191b,k*.2,.04,.02,.065,.158,.159);
   box(body,0x942f29,k*.24,.354,.154,.14,.49,.131).rotation.z=-k*.17
  }
  for(let j=-2;j<3;j++)mesh(head,'rock',j===-2?0x8d442f:0x251b1f,.078*j,.19,-.098,.094,.093,.172).rotation.z=.75;
  if(level===24||step>=5){
   box(body,ink,0,.26,.28,.5,.51,.17);
   for(let k=-1;k<2;k++)box(body,amber,k*.118,.29,.372,.067,.31,.033,true)
  }
 }
 if(n===2)for(const k of [-1,1]){
  const blade=group(body,k*.19,.28,.27);blade.rotation.z=k*.68;
  box(blade,iron,0,0,0,.085,1.47,.075);box(blade,violet,0,.29,.051,.04,.79,.023,true)
 }
 if(n===4)for(const k of [-1,1]){
  box(body,iron,k*.354,.49,.18,.27,.68,.48);box(body,red,k*.354,.66,.429,.18,.09,.04,true)
 }
 return o
}
function ally12(n,x,z,ry=PI){return actor12(links6(x,z,n,ry),n)}
function sovereign12(x,z,size=1.5){
 const o=links6(x,z,15);o.scale.setScalar(size);
 const {head,body}=o.userData;
 head.clear();mesh(head,'sphere',0xae7350,0,0,0,.21,.27,.225);
 mesh(head,'rock',white,0,.19,.055,.238,.167,.262);
 mesh(head,'cone',0xccbfaa,0,-.14,-.098,.17,.22,.153);
 for(const k of [-1,1]){
  mesh(head,'rock',white,.18*k,.017,.102,.103,.313,.21);
  box(head,gold,k*.084,.032,-.203,.071,.018,.015,true);
  mesh(body,'gem',gilt12,k*.325,.507,-.07,.277,.233,.268);
  box(body,brass,k*.173,.37,-.221,.134,.527,.095).rotation.z=-k*.51
 }
 o.userData.gems=[];
 for(let j=-2;j<=2;j++)o.userData.gems.push(mesh(body,'gem',gold,.096*j,.29+.038*j*j,-.278,.057,.096,.073,true));
 mesh(body,'cone',0x312644,0,-.33,.16,.55,1.27,.27);
 return o
}
function wheel12(x,y,z,r){
 const w=group(area,x,y,z);
 for(const [i,c] of [brass,gold,0xc69863,gilt12].entries())halo(w,0,0,-.121*i,r*(1+i*.074),c,false,i===1||i===3);
 for(let j=0;j<24;j++){
  const b=group(w);b.rotation.z=j*PI/12;
  box(b,j%2?gilt12:gold,0,r*1.1,.08,r*.019,r*(j%2?.125:.28),.146,true)
 }
 return w
}
function dais12(d){
 const w=d.limit*2+1.36,l=4-d.end;
 floor(0,d.end+l/2,w,l,0,plate12,false);
 for(let z=2;z>d.end;z-=3.4){
  A(iron,0,.006,z,w,.025,.068);
  for(const k of [-1,1]){
   A(brass,k*(w/2-.61),.045,z,1.21,.147,1.7);
   A(gold,k*(w/2-.61),.14,z,.88,.028,.058,true)
  }
 }
 for(const k of [-1,1]){
  A(gilt12,k*(w/2-.97),.047,d.end+l/2,.084,.066,l);
  A(ink,k*(w/2-.33),.111,d.end+l/2,.62,.22,l);
  A(d.prep?cyan:gold,k*(w/2-.63),.217,d.end+l/2,.055,.039,l,true);
  for(let j=0;j<6;j++){
   const h=4+rng()*10,x=k*(w/2+3+rng()*6),z=2-j*5;
   const tower=group(area,x,h/2-6,z);
   box(tower,d.type==='rain'?0x574858:ink,0,0,0,3,h+7,3);
   if(d.type==='earth'||d.type==='rain'){
    for(let t=0;t<9;t++)box(tower,t%3?0xa0c3d6:amber,-k*1.52,2.8+h*.5-t*.8,0,.06,.23,2.22,true);
    if(d.type==='earth')d.falling.push(tower)
   }else{
    box(tower,gilt12,-k*1.48,0,0,.24,h+7,.42);
    mesh(tower,'gem',brass,0,h/2+3,0,1.62,3,1.62);
    box(tower,d.prep?teal:amber,0,0,1.52,.1,h+4,.04,true)
   }
  }
 }
 if(d.type!=='rain'){
  d.wheel=wheel12(0,4.3,d.end-4,6.3);
  R(0,.042,-7,5.1,gilt12,true,true);R(0,.039,-7,4.8,brass,true,true)
 }
}
function node12(d,x,z,c=gold,kind='gem'){
 const ring=R(x,.108,z,1.52,c),o=group(area,x,0,z);
 const a={x,z,c,ring,o,kind};d.nodes.push(a);
 if(kind==='gem')mesh(o,'gem',c,0,1.24,0,.38,.87,.38,true);
 if(kind==='ice'){
  for(let i=-1;i<=1;i++)mesh(o,'gem',ice,i*.51,1,.11*i,.48,1.73-.34*Math.abs(i),.5,false,.86).rotation.z=-i*.29
 }
 if(kind==='gun'){
  mesh(o,'tube',iron,0,.53,0,1.13,1,1.13);box(o,slate,0,1.4,0,1.4,.88,1.7);
  for(const k of [-1,1]){
   box(o,ink,k*.44,1.6,1,.36,.42,1.88);box(o,red,k*.44,1.61,1.96,.234,.28,.094,true)
  }
 }
 if(kind==='time'){
  halo(o,0,1.51,0,1.02,gold,false);
  a.hand=group(o,0,1.51,.048);box(a.hand,white,0,.46,0,.066,.85,.066,true);
  for(let i=0;i<12;i++)box(o,amber,sin(i*PI/6)*.87,1.51+cos(i*PI/6)*.87,0,.084,.084,.11,true)
 }
 if(kind==='wall'){
  box(o,slate,0,1.54,0,5.61,3.11,.79);
  for(let i=-2;i<=2;i++)box(o,i===0?gold:brass,i*1.077,1.53,.41,.099,2.61,.08,true)
 }
 return a
}
function init12(){
 const d=sceneData,prep=level===23,type=prep?prep12[step]:lastAct[step][1];
 Object.assign(d,{prep,type,phys:'walk',clock:0,delay:3.7,action:0,shot:0,clockwise:0,boost:false,cool:0,count:0,round:0,pick:-1,
  limit:8,maxZ:3,end:-18,assist:0,stationary:type==='parry',nodes:[],falling:[],links:[],winds:[],stage:0,history:[],evade:0,
  cells:(save.gear12?.cells||[0,2]).slice(),aggressive:!!save.gear12?.assault});
 pos.set(0,0,1);zone=210+step;
 d.flight=['flight','star','sea'].includes(type);
 d.duel=['parry','reflect','kryos','duel'].includes(type);
 d.top=['forge','gravity','earth','lock','trial','eidolon','minute','balance','thaw','reflect','kryos','restore','choice','crew','seals','duel'].includes(type);
 if(d.flight){flight12(d);return}
 actor12(hero,id);
 if(type==='camp'){camp12(d);return}
 if(type==='creation'){birth12(d);return}
 if(['rift','ruin','isles'].includes(type)){islands12(d);return}
 if(type==='bridge'){
  floor(0,0,11,8,0,plate12,false);floor(0,-15,11,8,0,plate12,false);
  d.limit=5;d.wheel=wheel12(0,4.4,-19,5.67);
  node12(d,0,-3,cyan,'pad');node12(d,0,-14,teal,'pad');
  memory(4,-1.33);
  for(let j=0;j<4;j++)mesh(d.wheel,'gem',teal,(j-1.5)*1.55,-1.33,0,.41,1.21,.41,true);
  line('Kaia  /  I can feel four lines under the water. Hold Q by the edge.');return
 }
 dais12(d);
 d.alert=R(0,.121,0,2.34,red);d.alert.visible=false;
 if(prep){prepare12(d);return}
 if(lastAct[step][4])line(lastAct[step][4],4.53);
 const triple=[[-4,-4],[4,-8],[0,-13]];
 if(['forge','gravity','earth','minute','lock','eidolon','restore'].includes(type)){
  const kind=({forge:'gun',gravity:'wall',earth:'wall',minute:'time',lock:'ice'})[type]||'pad';
  for(const [i,[x,z]] of triple.entries()){
   const a=node12(d,x,z,i?brass:gold,kind);
   if(type==='eidolon'){
    a.victim=civilian(i);a.victim.position.set(x,0,z);
    a.shell=B('sphere',violet,x,1,z,.91,1.44,.96,true,.34)
   }
   if(type==='restore'){
    const ix=(step-22)*3+i;
    a.actor=ally12(players12[ix],x, z-1.2);
    a.actor.visible=i!==0;
    a.pulse=hologram12(a,players12[ix]);
    for(let j=0;j<4;j++)box(a.o,gilt12,sin(j*PI/2),.47,cos(j*PI/2),.16,.94,.16)
   }
  }
  if(type==='minute')d.timer=60;
  if(type==='minute'||type==='earth'||type==='eidolon')ally12(type==='minute'?7:type==='earth'?4:6,-6,-14);
  if(type==='lock'||type==='gravity')d.boss=sovereign12(0,-16.51,1.96);
  if(type==='restore'){
   d.boss=sovereign12(0,-16.6,1.16);
   for(let i=0;i<12;i++)mesh(d.wheel,'sphere',i<(step-22)*3?teal:brass,sin(i*PI/6)*5.18,cos(i*PI/6)*5.18,0,.38,.38,.38,true);
  }
 }else if(d.duel){
  d.boss=type==='duel'?sovereign12(0,-12.2,2.33):ally12(type==='parry'?7:15,0,-12.6);
  d.boss.scale.setScalar(type==='duel'?2.33:1.54);
  d.delay=3.1;d.ring=R(0,1.28,1,1.73,red,false);
  if(type!=='duel'){
   d.bolt=B('gem',amber,0,1,0,.28,.27,.81,true);
   if(type!=='parry')for(const [x,z] of triple)node12(d,x,z,brass,'pad');
   else for(const k of [-1,1])ally12(7,k*4.4,-13);
   if(type==='reflect')ally12(4,-6.3,-11.4)
  }
 }else if(type==='choice'){
  for(const k of [-1,1]){node12(d,k*5,-5,k<0?cyan:rose);wheel12(k*5,1.75,-5.54,1.61)}
  d.boss=sovereign12(0,-10,1.02);
  A(ink,0,1,-10.5,2,2.12,.82);node12(d,0,-14,brass,'pad');
  memory(6.32,-12.88)
 }else if(type==='chair'){d.boss=sovereign12(0,-11.6,1.07);node12(d,0,-11.6,gold,'pad')}
 else if(type==='rain'){
  A(iron,0,.58,-12.76,16,.11,.11);
  for(let i=-7;i<8;i+=2)A(iron,i,.31,-12.76,.061,.61,.08);
  d.receiver=board11(0,-11.23,amber);d.ferry=aerial(-21,11,-36,1.86);
  for(let i=0;i<(soft?53:172);i++)d.winds.push(A(0xbde8ff,20*rng()-10,rng()*13,20*rng()-16,.016,.29,.013,true,.7))
 }else{
  board11(0,-10.5,amber);ally12(type==='logic'?9:type==='truth'?6:1,-2.72,-10.52)
 }
}
function prepare12(d){
 const kind=d.type;
 if(kind==='thaw'||kind==='balance'){
  for(const [i,[x,z]] of [[-4,-4],[4,-5],[4,-13],[-4,-14]].entries())node12(d,x,z,kind==='thaw'?amber:i%2?amber:cyan,kind==='thaw'?'ice':'gem')
 }else if(kind==='source'||kind==='seed'){
  node12(d,0,-11,gold,'pad');
  d.seed=B('gem',gold,0,1.97,-11,.62,1.37,.62,true);glow(area,0,2,-11,gold,3.7);
  for(let i=0;i<12;i++){
   const a=i*PI/6;
   d.winds.push(B('gem',i%2?cyan:amber,6.62*sin(a),1.4,-8+6.42*cos(a),.27,1.35,.27,true))
  }
 }else if(kind==='crew'){
  d.talked=new Set;
  for(const [j,n] of [0,6,1,2,9,4,5,3,7,8,11].entries()){
   const s=j%2?1:-1,x=s*4.92,z=-.64-Math.floor(j/2)*2.89;
   const a=node12(d,x,z,cyan,'pad');a.n=n;a.actor=ally12(n,x,z,s*1.36);a.ring.scale.setScalar(.95)
  }
  node12(d,0,-16,gold,'pad');line('Kaia  /  Eleven people to say goodbye to. Or I can walk straight through.')
 }else if(kind==='kit'){board11(0,-10.5,gold);ally12(4,-2.75,-10.6)}
 else if(kind==='trial'){node12(d,-4,-6,cyan,'ice');node12(d,4,-12,cyan,'ice')}
 else if(kind==='seals'){node12(d,-5,-6,cyan);node12(d,5,-6,amber);node12(d,0,-15,gold,'pad')}
 else if(kind==='throne'){
  d.boss=sovereign12(0,-13.52,1.63);
  A(ink,0,1.48,-14.38,2.04,3.03,1.26);
  for(let i=0;i<17;i++){
   const r=.43+rng()*.62;
   d.winds.push(B('sphere',i%2?amber:ice,(rng()-.5)*30,rng()*12,-19-rng()*11,r,r,r,true,.6))
  }
 }
}
function flight12(d){
 d.stationary=true;hero.visible=shadow.visible=false;
 d.ship=courier();d.ship.scale.setScalar(.77);d.ship.position.set(0,1,1);
 d.lanes=d.type==='flight'?[[-4,1],[4,3],[-2,4],[3,1]]:d.type==='star'?[[4,3],[0,1],[-5,2],[0,4],[4,1]]:[[-4,1],[0,4],[5,2],[0,1]];
 d.lanes.forEach(([x,y],i)=>{
  const z=-17-i*23,g=group(area,x,y+1,z);
  for(let n=0;n<2;n++)halo(g,0,0,n*.21,2.4+n*.19,n?gilt12:gold,false,n===1);
  for(let j=0;j<8;j++)box(g,brass,sin(j*PI/4)*2.64,cos(j*PI/4)*2.64,0,.24,.34,.5);
  if(d.type!=='star'){
   mesh(g,'gem',d.type==='flight'?red:teal,0,0,0,.65,1.35,.58,true);
   if(d.type==='flight')for(const k of [-1,1])box(g,iron,k*1.17,0,0,1.51,.43,.83)
  }
  d.nodes.push({x,y,z,g})
 });
 for(let j=0;j<45;j++){
  const s=j%2?-1:1;
  if(d.type==='sea'){
   const h=2.12+4.9*rng();
   B('rock',j%2?0x1c697e:0x17668d,s*12,-.4,-j*3,4.5,h,6,false,.93);
   B('rock',ice,s*11,h-.31,-j*3,2.3,1.1,3.56,true,.51)
  }else{
   const o=B('rock',d.type==='star'?amber:0x483842,s*(10+rng()*10),-8+18*rng(),-j*3.3,2+rng()*2,1+rng()*4,2+rng()*3,d.type==='star');
   o.rotation.z=j;d.falling.push(o)
  }
 }
 if(d.type==='flight')for(let j=0;j<7;j++)aerial((j%2?-1:1)*(8+rng()*4),-1+rng()*9,-12-j*13,.75);
 if(d.type==='star')for(let j=0;j<6;j++)R(0,3,-9-22*j,11+j%2*3,coral,false,true);
 d.indicator=R(0,0,0,1.65,cyan,false);
 line(lastAct[step][4],4.4)
}
function fly12(d,dt){
 const a=d.nodes[d.count];if(!a)return;
 const [x,y]=axes10(),p=d.ship.position;
 const auto=d.boost||held9('Q');
 p.x=clamp(p.x+x*dt*8,-8,8);p.y=clamp(p.y+y*dt*6,0,5.9);
 if(auto){
  const f=1-Math.exp(-dt*3.26);p.x+=(a.x-p.x)*f;p.y+=(a.y-p.y)*f
 }
 const radius=(d.cells.includes(2)?2.33:1.55);
 const on=Math.hypot(a.x-p.x,a.y-p.y)<radius;
 const dz=p.z-a.z;
 if(dz>5)p.z=Math.max(a.z+5,p.z-dt*(d.boost?6.6:8.6));
 pos.copy(p);d.ship.rotation.z+=(-x*.56-d.ship.rotation.z)*dt*5;
 d.ship.rotation.x+=(y*.22-d.ship.rotation.x)*dt*4;
 d.indicator.position.set(p.x,p.y+1,a.z+.22);d.indicator.material=material(on?teal:cyan,true);
 for(const n of d.nodes)if(n.g.visible)n.g.rotation.z+=dt*(d.type==='star'?.84:.17);
 detail=(d.type==='flight'?'Shields':d.type==='star'?'Rings':'Tides')+'   ·   '+d.count+' / '+d.nodes.length;
 const key=d.type==='flight'?'J':d.type==='sea'?'E':'';
 const guide=Math.abs(a.x-p.x)>radius*.65?a.x>p.x?'Right':'Left':a.y>p.y?'Up':'Down';
 task=on?(key?'Hold '+key+'   ·   '+Math.round(d.action*100)+'%':'Hold course'):'Steer '+guide+'   ·   Q to guide';
 if(dz<=13&&on&&(!key||held9(key)||(key==='J'&&keys.has('Mouse')))){
  d.action=Math.min(1,d.action+dt*(d.type==='star'?2:1.63));
  if(key&&d.shot<=0){laser(around7(d.ship,1),a.g.position,key==='J'?amber:teal,.14,.072);d.shot=.14}
 }
 if(d.action>=1&&dz<=5.2){
  sound8('vanish');a.g.visible=false;sparks(a.g.position,gold,21);wave(a.g.position,teal);d.count++;d.action=0;d.delay=4.41;
  if(d.count===d.nodes.length)next9(d.type==='flight'?'Nyra  /  Orbital shield down. Darius, you’re clear.':d.type==='sea'?'Orion  /  I felt the current. The ocean just moved.':'Kaia  /  Connected. We made it through the star.');
  return
 }
 if(dz<6&&d.delay<=0){d.delay=4.41;hurt(d.boost?2:7);if(mode==='play')line('Hold Q to align. '+(key?'Hold '+key+' to link.':''),2.7)}
}
function islands12(d){
 const ruin=d.type==='ruin';d.path=[0,-4,4,-3,2];d.end=-39;d.limit=8;
 for(const [j,x] of d.path.entries()){
  const z=1-j*9;
  floor(x,z,7.12,6.1,0,ruin?stone:0x657765,false);
  B('rock',ruin?0x53413b:slate,x,-1.78,z,4.44,1.78,3.94);
  B('gem',slate,x,-3.18,z,3.42,4.24,2.81);
  const a=node12(d,x,z-1.47,j?brass:gold,'pad');
  for(const k of [-1,1]){
   const h=1.32+rng()*3.05;
   box(a.o,ruin?stone:brass,k*2.74,h/2,-.5,.54,h,.64);
   box(a.o,gold,k*2.74,h+.1,-.5,.76,.19,.74,true)
  }
  if(!ruin)B('rock',0x55745a,x-2,.39,z+1,1.09,.84,.93);
  if(j)R(x,1.67,z-1,1.65,violet,false,true)
 }
 d.boss=ruin?ally12(11,2,-37.4):sovereign12(2,-37.4);
 line(lastAct[step][4]);d.action=0
}
function leap12(d,dt){
 const a=d.nodes[d.count],last=d.count===4;
 if(d.arc){
  const b=d.arc,t=Math.min(1,b.t+=dt/.91);
  pos.lerpVectors(b.from,b.to,t);pos.y=sin(t*PI)*3.45;hero.rotation.z=t*PI*2;
  if(t>=1){d.arc=null;d.stationary=false;hero.rotation.z=0;d.count++;wave(pos,violet);grounded=true;vy=0;d.delay=4}
  return
 }
 const tune=d.type!=='ruin'||d.boost||held9('R');
 a.ring.material=material(tune?gold:violet,true);
 mark(a.x,a.z,0,'Islands   ·   '+(d.count+1)+' / 5');
 if(!tune){task='Hold R   ·   Find Orion’s seal';return}
 if(close(pos,a,2.1)){
  if(!last)prompt('Q','Fold space',()=>{
   d.arc={from:pos.clone(),to:point(d.path[d.count+1],1-(d.count+1)*9),t:0};
   d.stationary=true;sound8('vanish');wave(pos,violet)
  });
  else prompt('F',d.type==='ruin'?'Seal the temple':'Reach Vaelith',()=>{
   d.slash=.42;
   if(d.type==='isles')movie12(d,'catch',[
    'Zevran  /  The ledge is gone!','Zevran  /  Why save me when you know I’ll fight you again?',
    'Vaelith  /  Because there has never been a universe in which I could watch my son fall.'
   ]);
   else next9(d.type==='ruin'?'Orion  /  Third link secured.':'Zevran  /  Your door, Father. My destination.')
  })
 }
 if(d.type==='ruin'&&d.delay<0){d.delay=6;shake=.19;sparks(around7(hero,.3),amber,12);hurt(d.boost?2:6)}
}
function crew12(d){
 const a=d.nodes.find(n=>n.n!==undefined&&close(pos,n,2.07));
 const detail12='Crew   ·   '+d.talked.size+' / 11';
 if(a){
  detail=detail12;
  prompt('E','Talk to '+cast[a.n][0],()=>{a.ring.material=material(teal,true);d.talked.add(a.n);open12(d,'talk',a.n)})
 }else touchPoint(0,-16,2.3,'E','Enter workshop',()=>next9('Darius  /  I saved two cells for your kit.'),detail12)
}
function done12(d,a){
 d.count++;d.action=0;d.stage=0;d.delay=3.55;
 a.ring.material=material(teal,true);a.o.visible=false;a.finished=true;sound8('clash');
 const p=point(a.x,a.z,1.1);wave(p,teal);sparks(p,amber,18)
}
function work12(d,dt){
 const t=d.type,a=d.nodes[d.count];
 if(t==='crew'){crew12(d);return}
 if(t==='bridge'){
  if(!d.count){
   mark(0,-3,.1,'Conduits   ·   0 / 12');
   if(charge9(d,dt,close(pos,a,2.46),'Q',1.31)){
    floor(0,-7.5,5.2,7.2,0,0x64acce,false);
    for(let j=0;j<6;j++)A(ice,0,.028,-4.5-j*1.22,5.13,.035,.057,true);
    done12(d,a);line('Kaia  /  The ice will hold. Cross to the far ring.')
   }
  }else{
   mark(0,-14,0,'Cross the ice');if(close(pos,a,2))next9('Atlas-9  /  Four conduits online.')
  }
  return
 }
 if(t==='source'||t==='seed'){
  d.seed.rotation.y+=dt*1.24;d.seed.position.y=1.82+sin(time*2)*.17;
  if(t==='source')touchPoint(0,-11,2.32,'E','Listen to the seed',()=>movie12(d,'root',[
   'Atlas-9  /  The signal comes from under the crust of your home world.',
   'Kaia  /  That’s the sound I used to hear. Every winter, just before the thaw.',
   'Atlas-9  /  An Architect seed. All this time it has been keeping you alive.',
   'Kaia  /  The planet, too. If I keep drawing from it, what does that leave them?'
  ]),'Twelve connected');
  else{
   const key=d.stage?'R':'Q';mark(0,-11,.4,d.stage?'Return the fire':'Return the cold');
   if(charge9(d,dt,close(pos,a,2.37),key,1.85)){
    if(!d.stage){d.stage=1;line('Kaia  /  That was the last of the ice. Now the fire.');d.seed.material=material(coral,true)}
    else movie12(d,'gift',[
     'Darius  /  Once the seed takes it back, there’s no way to get it out again.',
     'Kaia  /  I know. When I was a kid, I wanted to be a gardener.',
     'Kaia  /  I think I’d like to find out if I’m any good at it.'
    ])
   }
  }
  return
 }
 if(t==='throne'){
  touchPoint(0,-12.37,2.8,'E','Face the Architect',()=>movie12(d,'fold',[
   'Vaelith  /  I have fought you as enemies. I have raised you as children.',
   'Vaelith  /  I have watched you become legends, tyrants, cowards and kings.',
   'Vaelith  /  And in every lifetime, you have begged me to save you.',
   'Vaelith  /  This is the last time.'
  ],true),'The final door');return
 }
 if(a&&!a.finished){
  const seal=t==='seals',cold=t==='balance'&&a.c===cyan;
  a.ring.material=material(seal?gold:a.c,true);
  mark(a.x,a.z,.2,seal?'Seals   ·   '+Math.min(2,d.count)+' / 2':'Conduits   ·   '+((t==='thaw'?4:8)+d.count)+' / 12');
  if(seal){
   if(close(pos,a,2.28))prompt('E',d.count===2?'Open the door':'Release seal',()=>{done12(d,a);if(d.count===3)next9('Kaia  /  Stay close.')})
  }else if(charge9(d,dt,close(pos,a,2.43),cold?'Q':'R',1.24)){
   done12(d,a);if(d.count===4)next9(t==='thaw'?'Kaia  /  Eight. The others need both elements.':'Atlas-9  /  All twelve are live. I found the source.')
  }
 }
}
function danger12(d,dt){
 if(d.type==='trial'||d.type==='eidolon')return;
 if(!d.alert.visible&&d.delay<1.29){d.alert.visible=true;d.alert.position.set(pos.x,.17,pos.z);sound8('pulse')}
 if(!d.alert.visible)return;
 d.alert.scale.setScalar(1.9+.44*Math.max(0,d.delay));
 if(d.delay<=0){
  const a=d.alert.position;laser(v(0,7,-14),a,red,.28,.14);sparks(a,red,12);
  d.alert.visible=false;d.delay=d.aggressive?3.13:4.27;
  if(close(pos,a,2.2))hurt(d.boost?4:d.cells.includes(0)?10:16)
 }
}
function battle12(d,dt){
 const t=d.type,a=d.nodes[d.count];if(a){
 const near=close(pos,a,2.62);
 a.ring.material=material(gold,true);
 mark(a.x,a.z,1.14,'Targets   ·   '+d.count+' / '+d.nodes.length);
 if(t==='minute'){
  d.timer-=dt;detail='Time   ·   '+Math.ceil(Math.max(0,d.timer))+' s   /   '+d.count+' linked';
  for(const n of d.nodes)n.hand.rotation.z=d.timer*PI/30;
  if(d.timer<=0){
   d.timer=60;pos.set(0,0,1);d.action=0;
   if(!d.pinned){
    d.count=0;for(const n of d.nodes){n.finished=false;n.o.visible=true;n.ring.material=material(brass,true)}
   }
   line('Lyra  /  Back at the gate. R pins our progress through the next reset.');return
  }
  if(charge9(d,dt,near,'Q',1.34))done12(d,a)
 }else if(t==='eidolon'){
  a.shell.rotation.y=time;
  if(held9('Q'))shield=.14;
  if(charge9(d,dt,near,'Q',1.86)){done12(d,a);a.shell.visible=false;line('Riven  /  I’ve got you. Take my hand.')}
 }else if(t==='lock'||t==='trial'){
  if(d.stage){
   d.window-=dt;a.o.rotation.y+=dt;
   if(d.window<=0){d.stage=0;a.ring.material=material(amber,true);line('Time reversed the shot. Pin the memory again with R.')}
   else if(near)prompt('J','Shatter   ·   '+Math.ceil(d.window)+' s',()=>{laser(around7(hero,1.21),point(a.x,a.z,1),gold,.23,.09);done12(d,a)})
  }else if(near)prompt('R','Pin the projection',()=>{d.stage=1;d.window=d.boost?9:4.32;wave(pos,cyan)})
 }else if(t==='forge'){
  if(d.stage){if(near)prompt('J','Fire forged shell',()=>{laser(around7(hero,1.2),point(a.x,a.z,1),red,.19,.146);done12(d,a)})}
  else if(charge9(d,dt,near,'Q',d.cells.includes(1)?.71:1.58))d.stage=1
 }else{
  if(!d.stage){
   if(charge9(d,dt,near,'Q',d.cells.includes(1)?.66:1.27))d.stage=1;
   a.o.position.y=d.action*2
  }
  if(d.stage===1){
   task='Release Q   ·   Throw';a.o.position.y=2.1;
   if(!held9('Q')){d.stage=2;d.arcT=0}
  }
  if(d.stage===2){
   d.arcT+=dt*1.88;const f=Math.min(d.arcT,1);
   a.o.position.lerpVectors(point(a.x,a.z,2.1),v(0,1,-16),f);a.o.rotation.x=f*PI;
   if(f===1)done12(d,a)
  }
 }
 }
 if(d.count===d.nodes.length){
  const messages={forge:'Darius  /  Artillery is quiet. Soren, the ground is yours.',gravity:'Cassian  /  Matter is down. Take the rift.',earth:'Darius  /  Your street is clear. Go!',trial:'Kaia  /  It fits. Thanks for the hand warmer.',minute:'Lyra  /  Sixty-one seconds. We’re through.',lock:'Kaia  /  You can’t rewind a moment I’ve locked.',eidolon:'Mira  /  We’ll remember you.'};
  next9(messages[t]);return
 }
 if(['forge','gravity','earth','lock'].includes(t))danger12(d,dt)
}
function fight12(d,dt){
 const t=d.type,b=d.boss;
 if(t==='duel'){
  b.position.x=3.3*sin(.87*time);b.position.y=.21+.21*sin(time*2.4);
  d.ring.visible=false;d.cool-=dt;
  const free=arsenal11.filter(k=>!d.history.includes(k));
  detail=d.history.length?'Predicted   ·   '+d.history.join('  '):'No predictions';
  task=d.cool>0?'Recovering':'Attack   ·   '+free.join(' or ');
  danger12(d,dt);
  if(d.alert.visible)task='C   ·   Evade    /    '+free[0]+'   Attack';
  return
 }
 const a=d.nodes[d.count];
 if(a){
  a.ring.material=material(gold,true);mark(a.x,a.z,.3,'Anchors   ·   '+d.count+' / 3');
  if(!close(pos,a,2.66)){
   d.delay=2.7;d.bolt.visible=d.ring.visible=false;d.stage=0;task='Stand inside the gold circle';return
  }
 }
 d.bolt.visible=d.ring.visible=true;
 const open=d.delay<(d.boost?1.75:1.06)&&d.delay>0;
 const source=around7(b,2.66),dest=around7(hero,1.19);
 d.ring.position.copy(dest);d.ring.material=material(d.stage?gold:open?teal:red,true);
 d.ring.scale.setScalar(open?1.37:1.6+.14*sin(time*6));
 detail=(t==='kryos'?'Reversed':'Reflected')+'   ·   '+d.count+' / '+(a?3:d.aggressive?3:4);
 if(!d.stage){
  d.bolt.position.lerpVectors(source,dest,1-clamp(d.delay/3,0,1));
  if(open)prompt('R',t==='kryos'?'Stop time':'Catch now',()=>{d.stage=1;wave(pos,teal);sound8('clash')});
  else task='Wait for green';
  if(d.delay<=0){d.delay=3;hurt(d.boost?4:d.cells.includes(0)?9:15);line('Tap R when the ring turns green. H extends the window.')}
 }else{
  d.bolt.position.copy(dest);
  prompt('Q',t==='kryos'?'Reverse':'Return the shot',()=>{
   laser(dest,source,teal,.42,.17);sparks(source,gold,20);
   if(a)done12(d,a);else{d.count++;d.delay=2.9;d.stage=0}
   if(d.count===(a?3:d.aggressive?3:4)){
    d.ring.visible=d.bolt.visible=false;
    next9(t==='kryos'?'Lyra  /  This second belongs to us.':a?'Darius  /  One link. Five more.':'Soren  /  The inner chamber is open.')
   }
  })
 }
}
function strike12(d,k){
 if(d.cool>0||d.count>=6)return;
 if(d.history.includes(k)){
  d.cool=.37;line('He saw it coming. Use '+arsenal11.find(q=>!d.history.includes(q))+'.',1.21);wave(pos,rose);return
 }
 d.history.push(k);if(d.history.length>2)d.history.shift();d.cool=.68;d.count++;
 const p=around7(d.boss,3.13);
 if(k==='F')d.slash=.43;
 if(k==='Q')wave(p,cyan);
 shot=.31;laser(around7(hero,1.39),p,k==='Q'?cyan:amber,.26,.166);sparks(p,gold,17);shake=.16;sound8('clash');
 if(d.count===6){
  d.alert.visible=false;
  movie12(d,'fracture',['Vaelith  /  Interesting.','Cassian  /  That’s blood.','Vaelith  /  I had forgotten what that felt like.','Elara  /  Six pieces. Two of us on each. Nobody move alone.'])
 }
}
function solve12(){
 const d=sceneData;
 if(d.type==='truth')movie12(d,'six',[
  'Vaelith  /  I have calculated every possible future.',
  'Elara  /  You’ve calculated every future you were willing to allow.',
  'Vaelith  /  And what do you possess that I do not?',
  'Cassian  /  People we trust to prove us wrong.',
  'Zevran  /  Let’s give him something new.'
 ]);
 else if(d.type==='chairs')movie12(d,'join',[
  'Orion  /  There. One vote per mind. No chair has the final word.',
  'Atlas-9  /  I’ve removed the override. Lyra, bring the clocks together.',
  'Lyra  /  Twelve signatures received. There’s still an empty chair.'
 ]);
 else next9(d.type==='kit'?'Darius  /  Pin the projection, then fire.':'Elara  /  Change the symbols all you want. We still have a link.')
}
function swap12(d,n,at){
 if(id===n)return;
 const old=hero;id=n;color=abilities[n][2];
 hero=suit(world,n);actor12(hero,n);hero.position.copy(at||pos);pos=hero.position;hero.add(bubble);world.remove(old);
 txt('player',cast[n][0]);$('hud').style.setProperty('--hero',color);lights[0].color.set(color);
 wave(pos,color);d.flash=1.3
}
function birth12(d){
 d.stationary=true;pos.set(0,.53,1);shadow.visible=false;
 d.boss=sovereign12(0,-10,2.33);d.wheel=wheel12(0,3,-12,5.5);
 d.ring=R(0,2,1,1.9,brass,false);d.delay=2.61;
 for(let j=0;j<19;j++){
  const o=B('rock',gilt12,11*sin(j*1.24),3+7*cos(j*3.79),-14+j*.7,.26,.57,.37);
  o.rotation.z=j;d.falling.push(o)
 }
}
function creation12(d,dt){
 const [n,k,label]=beats12[d.count];
 pos.y=.56+.15*sin(time*1.82);d.ring.position.y=pos.y+1.06;
 const ok=d.delay>0&&d.delay<(d.boost?2.5:1.49);
 detail='Creation   ·   '+d.count+' / 7';d.ring.material=material(ok?teal:brass,true);
 if(ok)prompt(k,label,()=>{
  const to=around7(d.boss,3.16);
  laser(around7(hero,1.31),to,color,.48,.158);sparks(to,gold,23);
  if(d.count<5)d.boss.userData.gems[d.count].visible=false;
  d.count++;d.delay=2.95;
  if(d.count<7)swap12(d,beats12[d.count][0]);
  else{
   d.ring.visible=false;d.boss.scale.setScalar(1);
   movie12(d,'fall',['Cassian  /  It’s over.','Mira  /  The Hollow. It’s coming apart faster.','Vaelith  /  Nine million years, and you’ve bought them a minute.'])
  }
 });
 else task='Wait for green   ·   '+k+'   '+label;
 if(d.delay<=0)d.delay=2.61
}
function answer12(d){
 const a=d.nodes.find(n=>close(pos,n,2.6));
 const i=d.nodes.indexOf(a);
 const next=d.nodes.find(n=>!n.read);
 mark(next.x,next.z,.41,d.count<2?'Outcomes   ·   '+d.count+' / 2':'Behind the throne');
 if(i===0||i===1)prompt('E',i?'Inspect Final Collapse':'Inspect Perfect Continuum',()=>{
  if(!a.read){a.read=true;d.count++;a.ring.material=material(teal,true)}
  open12(d,'fate',i)
 });
 else if(i===2&&d.count===2)prompt('E','Trace the thirteenth seat',()=>{
  a.ring.material=material(gold,true);wave(point(0,-14),teal);
  movie12(d,'seat',[
   'Elara  /  A groove in the floor. Someone dragged a chair out of this circle.',
   'Orion  /  Twelve chambers on Nerath. Thirteen people in the mural.',
   'Elara  /  Both answers assume a single operator. What if he doesn’t have to do it alone?'
  ])
 });
 else if(d.count===2)task='Walk behind the throne'
}
// Each operator projects a different device above their station. Keep the
// moving parts under a.o so the entire projection fades out with the station.
function hologram12(a,n){
 const c=abilities[n][2],root=group(a.o,0,1.92,0);
 root.rotation.x=-.64;
 const ring=halo(root,0,0,0,1,c,false,true),g=group(root);
 const bar=(x,y,w,h,col=c)=>box(g,col,x,y,0,w,h,.077,true);
 const dot=(x,y,r,col=c)=>mesh(g,'sphere',col,x,y,0,r,r,r,true);
 let move=()=>{};
 switch(n){
  case 6:{ // Riven's key slides out of its lock.
   halo(g,0,.34,0,.28,c,false);bar(0,-.27,.095,.72);bar(.13,-.58,.26,.09);bar(.11,-.38,.22,.09);
   move=p=>g.rotation.z=-.74+1.55*p;break
  }
  case 11:{
   const bars=Array.from({length:9},(_,i)=>bar((i-4)*.164,0,.09,.44));
   move=p=>bars.forEach((b,j)=>b.scale.y=.2+(.9+p*.34)*Math.abs(sin(time*7-j*.84*(1-p))));break
  }
  case 9:{
   const bits=Array.from({length:12},(_,j)=>bar((j%4-1.5)*.32,0,.22,.21,j%3?c:gold));
   move=p=>bits.forEach((o,j)=>o.position.y=(Math.floor(j/4)-1)*.37+sin(j+time*4)*(1-p)*.42);break
  }
  case 4:{
   dot(0,0,.16,gold);
   for(let i=0;i<6;i++){
    const u=i*PI/3;dot(.7*sin(u),.7*cos(u),.11);bar(.35*sin(u),.35*cos(u),.062,.61).rotation.z=-u
   }
   move=p=>g.rotation.z=p*PI/3;break
  }
  case 5:{
   halo(g,0,0,0,.76,c,false);
   const h=group(g),m=group(g);
   box(h,gold,0,.23,0,.09,.46,.09,true);box(m,c,0,.31,.02,.06,.62,.09,true);
   move=p=>{h.rotation.z=p*PI*2;m.rotation.z=PI*(1+7*p)};break
  }
  case 1:{
   const votes=[0,1,2].map(i=>mesh(g,'gem',i?c:white,0,0,0,.19,.32,.14,true));
   move=p=>votes.forEach((o,i)=>{const u=i*2*PI/3+p*PI;const r=.23+.36*p;o.position.set(sin(u)*r,cos(u)*r,0)});break
  }
  case 8:{
   bar(0,0,1.08,.24);bar(0,0,.24,1.08);
   const shield=mesh(g,'sphere',c,0,0,0,1,1,1,true,.16);
   move=p=>shield.scale.setScalar(.7+.97*p);break
  }
  case 7:{
   for(const k of [-1,1]){
    const shaft=group(g);shaft.rotation.z=k*.65;
    box(shaft,c,0,-.11,0,.067,1.27,.078,true);mesh(shaft,'gem',gold,0,.55,0,.13,.32,.11,true)
   }
   move=p=>g.children.forEach((o,j)=>o.rotation.z=(2*j-1)*(.19+.64*p));break
  }
  case 3:{
   for(let i=0;i<4;i++)dot(-.67+.44*i,-.5+.33*i,.08);
   const ship=group(g);
   for(const k of [-1,1])box(ship,c,k*.146,0,0,.126,.54,.18,true).rotation.z=k*.61;
   ship.rotation.z=-.93;
   move=p=>ship.position.set(-.67+1.34*p,-.5+p,.07);break
  }
  case 10:{
   const cores=[cyan,0xff7431].map(col=>mesh(g,'gem',col,0,0,0,.29,.46,.3,true));
   move=p=>cores.forEach((o,i)=>{const u=i*PI+p*2*PI,r=.54-.36*p;o.position.set(r*cos(u),r*sin(u),0);o.rotation.y=time*3});break
  }
  case 0:{
   dot(0,0,.24,white);
   const orbits=[0,1,2].map(i=>halo(g,0,0,0,.67+i*.076,c,false));
   move=p=>orbits.forEach((o,i)=>o.rotation.set(1.25,.13*i,i*PI/3+time*(.56+p),'ZXY'));break
  }
  case 2:{
   const doors=[0,1].map(i=>halo(g,0,0,0,.81,i?gold:c,false));
   move=p=>doors.forEach((o,j)=>{o.scale.x=.26+.51*p;o.position.x=(2*j-1)*.4*(1-p);o.rotation.z=(2*j-1)*p*PI});break
  }
 }
 return (on,p)=>{
  root.visible=on;
  if(!on)return;
  root.scale.setScalar(1+.45*p);root.position.y=1.92+.7*p+.077*sin(time*3);
  ring.rotation.y=.48*sin(time*1.5);move(p)
 }
}
function restore12(d,dt){
 const a=d.nodes[d.count],index=(step-22)*3+d.count;
 const [k,text]=verbs12[index],near=close(pos,a,2.53);
 for(const node of d.nodes)node.pulse(node===a,d.action);
 mark(a.x,a.z,.38,'Links   ·   '+index+' / 13');a.ring.material=material(gold,true);
 task=text;
 if(near){
  if(held9(k))shield=.13;
  if(charge9(d,dt,true,k,1.35)){
   done12(d,a);
   const b=d.wheel.children[28+index];
   b.material=material(color,true);
   thread11(d,()=>point(a.x,a.z,1),()=>b.getWorldPosition(new V()),color);
   if(d.count===3){
    if(step===25)movie12(d,'free',[
     'Zevran  /  The protocol is running. Father, let go.',
     'Vaelith  /  For nine million years I have known the next word.',
     'Vaelith  /  I relinquish control of probability.',
     'Atlas-9  /  Thirteen minds connected. The cycle has ended.'
    ]);
    else next9(['Atlas-9  /  Their memories are safe.','Elara  /  No single vote can lock the others out.','Nyra  /  Every ship has a way home.'][step-22])
   }else{
    a.actor.visible=true;const n=d.nodes[d.count];n.actor.visible=false;
    swap12(d,players12[index+1]);line(cast[id][0]+'  /  '+restoration[id],2.6)
   }
  }else task+='   ·   '+text
 }else d.action=0
}
function camp12(d){
 floor(0,-6,20,21,0,0x4a5a41,false);d.end=-15;
 const c=group(area,0,0,-7.7);
 for(let j=0;j<11;j++){
  const th=j*PI*2/11;
  mesh(c,'rock',slate,sin(th)*1.14,.12,cos(th)*1.14,.38,.24,.37);
  d.winds.push(mesh(c,'gem',j%2?gold:coral,sin(th)*.38,.55,cos(th)*.38,.29,.79,.32,true,.88))
 }
 glow(c,0,1,0,coral,3.8);put(area,new T.PointLight(coral,18,9),0,1.9,-7.7);
 for(let j=1;j<=11;j++){
  const th=j*PI/6;
  const a=ally12(j,4.34*sin(th),-7.7+4.34*cos(th),th);
  a.userData.head.rotation.x=-.28;
  if(j===1){
   d.elara=a;d.book=group(a,0,1.27,-.53);d.book.rotation.x=-.43;
   for(let k of [-1,1]){
    box(d.book,0x643615,k*.2,0,0,.41,.072,.53);
    box(d.book,white,k*.19,.04,0,.36,.039,.47,true);
   }
   d.book.visible=false
  }
 }
 for(let j=0;j<19;j++){
  const x=(j%2?1:-1)*(7.26+3*rng()),z=-14+15*rng();
  B('rock',j%2?sage:0x265944,x,-.19,z,.8,1.13,.92);
  for(let i=0;i<3;i++)B('sphere',j%3?white:amber,x+.43*cos(i*2),.79,z+.46*sin(i*2),.084,.084,.084,true)
 }
 d.wheel=wheel12(0,7.2,-38,5.2);d.wheel.visible=false;
 line(lastAct[step][4])
}
function movie12(d,name,words,last=false){
 d.cinema=name;d.film=0;d.frame=-1;d.lines=words;d.last=last;
 stop();speed=shot=0;shield=0;inv=95;marker=null;
 if(d.alert)d.alert.visible=false;
 if(name==='camp'){pos.set(-.45,0,-3.49);hero.rotation.y=-1.07;d.elara.rotation.y=1.76}
 if(name==='catch'){pos.set(2,0,-36.45);hero.rotation.y=0}
 if(name==='fold'){pos.set(-1.2,0,-10.28);hero.rotation.y=-.31}
 if(name==='ask'){pos.set(-1.17,0,-10.29);hero.rotation.y=-.68;d.boss.rotation.y=2.29}
 if(name==='root'||name==='gift'){pos.set(-1.34,0,-10.41);hero.rotation.y=-1.06}
 film12(d,0)
}
function film12(d,dt){
 const t=d.film+=dt,c=d.cinema,beat=c==='camp'?3.36:3.88;
 const j=Math.floor(t/beat);
 if(j!==d.frame&&j<d.lines.length){d.frame=j;line(d.lines[j],beat+.03)}
 if(c==='fold'){
  d.boss.userData.arms[0].rotation.x=Math.min(t*.13,1.8);
  d.wheel.rotation.z+=dt*t*.065;d.wheel.scale.setScalar(1+.5*sin(t*.24));
  d.winds.forEach((o,i)=>{o.position.x*=Math.exp(-dt*t*.026);o.rotation.y+=dt})
 }
 if(c==='catch'){
  pos.y=-1.82*sin(PI*clamp(t/7,0,1));pos.z=-36.48+1.06*sin(PI*clamp(t/7,0,1));
  d.boss.userData.arms[1].rotation.x=1.23;hero.userData.arms[0].rotation.x=2.29
 }
 if(c==='gift'||c==='root'){
  d.seed.rotation.y+=dt*2.2;
  if(c==='gift'){
   d.winds.forEach((o,i)=>{o.scale.y=1+Math.max(0,t-3)*.36;o.material=material(t>4+i*.28?gold:cyan,true)});
   d.seed.scale.multiplyScalar(Math.exp(dt*.06));
  }
 }
 if(c==='fracture'){
  d.boss.userData.arms[1].rotation.x=1.71;
  if(t>10.87){d.wheel.rotation.z+=dt*t*.28;shake=.12}
 }
 if(c==='ask'&&t>16){
  d.boss.position.x=.41*sin((t-16)*.51);d.boss.position.z=Math.min(-9.54,-11.61+(t-16)*.51)
 }
 if(c==='camp'){
  d.book.visible=t>beat*3.2;
  if(d.book.visible)d.book.rotation.x=-.46-.04*sin(t);
  d.elara.userData.arms[0].rotation.x=d.elara.userData.arms[1].rotation.x=d.book.visible?1.08:.18
 }
 if(c==='free'){
  d.boss.userData.arms.forEach(o=>o.rotation.x=Math.min(1.42,t*.31));
  d.wheel.rotation.z+=dt*t*.2;d.wheel.scale.setScalar(1+.95*Math.pow(t/14,4));
  $('white12').style.opacity=clamp((t-beat*3.66)/1.31,0,1)
 }
 if(t>=beat*d.lines.length+(c==='camp'?5.3:c==='free'?.61:0)){
  d.cinema=false;
  if(d.last)finishChapter();else briefing(step+1)
 }
}
function update12(d,dt){
 if(d.wheel)d.wheel.rotation.z+=dt*(d.cinema?.038:.066);
 if(d.type==='rain'){
  for(const a of d.winds){
   a.position.y-=dt*9.6;
   if(a.position.y<0)a.position.y=13
  }
  d.ferry.position.x=(time*2.4)%54-27
 }
 if(d.type==='camp')for(const [i,f] of d.winds.entries()){
  f.scale.y=.64+.28*sin(i*3.3+time*6);f.position.y=.33+f.scale.y*.43
 }
 for(const [i,o] of d.falling.entries())o.rotation.z=d.type==='earth'?.18*sin(time*.63+i):time*.25+i;
 if(d.cinema){film12(d,dt);return}
 d.clock+=dt;d.delay-=dt;d.shot-=dt;d.evade-=dt;
 const t=d.type;
 if(d.flight)fly12(d,dt);
 else if(['rift','ruin','isles'].includes(t))leap12(d,dt);
 else if(t==='kit'||puzzles12[t])touchPoint(0,-10.5,2.51,'E',t==='kit'?'Open workshop':'Read the record',()=>open12(d,t),'Console');
 else if(['trial','gravity','earth','lock','forge','minute','eidolon'].includes(t))battle12(d,dt);
 else if(d.prep)work12(d,dt);
 else if(d.duel)fight12(d,dt);
 else if(t==='creation')creation12(d,dt);
 else if(t==='choice')answer12(d);
 else if(t==='chair')touchPoint(0,-11.6,2.53,'E','Offer your hand',()=>movie12(d,'ask',[
  'Zevran  /  Help us.','Vaelith  /  After everything I have done?',
  'Zevran  /  You spent nine million years trying to save the universe. Give somebody else a chance to help.',
  'Vaelith  /  What happens if we fail?', 'Zevran  /  I don’t know.', 'Zevran  /  That’s what tomorrow is.'
 ]),'Thirteen seats');
 else if(t==='restore'){restore12(d,dt);align11(d)}
 else if(t==='rain')touchPoint(0,-11.23,2.31,'E','Answer the receiver',()=>movie12(d,'home',[
  'His sister  /  Cassian? Are you there?',
  'Cassian  /  Give me a second.',
  'His sister  /  You’re laughing. Why are you laughing?',
  'Cassian  /  It’s raining. I forgot what it sounded like.'
 ]),'Incoming call');
 else if(t==='camp')touchPoint(d.elara.position.x,d.elara.position.z,2.77,'E','Sit beside Elara',()=>movie12(d,'camp',[
  'Zevran  /  Riven. Put my compass back.',
  'Atlas-9  /  Why did the android sit beside the fire?',
  'Atlas-9  /  He wanted to make a warm boot.',
  'Cassian  /  So, what happens next?','', 'Elara  /  I have absolutely no idea.'
 ],true),'Elara')
}
function key12(code){
 const d=sceneData;
 if(code==='Mouse')code='KeyJ';
 if(interact&&code==='Key'+btn){const cb=interact;interact=null;cb();return}
 if(d.type==='duel'&&['KeyJ','KeyQ','KeyF'].includes(code))strike12(d,code[3]);
 if(d.type==='minute'&&code==='KeyR'){d.pinned=true;wave(pos,gold);line('Soren  /  I’ll hold the clocks here.')}
 if(code==='KeyC'&&d.evade<=0&&['forge','earth','gravity','duel','lock'].includes(d.type)){
  d.evade=.82;inv=.94;pos.x+=pos.x>0?-3.37:3.37;wave(pos,cyan)
 }
}
function pose12(){
 const d=sceneData;
 if(d.flight)return;
 if(held9('Q')||held9('R')||d.cinema==='gift'||d.cinema==='catch'){
  hero.userData.arms.forEach((o,i)=>o.rotation.x=d.cinema==='catch'?2.4:1.33+.12*i)
 }
 if(d.evade>0)hero.userData.body.rotation.z=sin(d.evade*PI/.82)*.57;
 else hero.userData.body.rotation.z=0
}
function lens12(dt,snap){
 const d=sceneData,t=d.film||0,p=pos;
 let eye,look;
 switch(d.cinema){
  case 'root':case 'gift':eye=v(2.5-t*.28,2.3,-6.73);look=v(-.56,1.71,-10.63);break;
  case 'fold':case 'ask':eye=v(3.26-t*.21,2.14,-6.37-.083*t);look=v(-.33,d.cinema==='fold'?2.42:1.53,-11.84);break;
  case 'catch':eye=v(4.61,1.87,-34.21+.12*t);look=v(2,.64,-36.39);break;
  case 'camp':
   if(t<10){eye=v(6.2-t*.45,3.46,-.76);look=v(.31,1.5,-7)}
   else if(t<13.6){eye=v(.71,1.69,-6.34);look=v(.61,1.42,-3.84)}
   else if(t<16.8){eye=v(1.16,2.75,-4.51);look=d.book.getWorldPosition(new V())}
   else{const q=Math.max(0,t-19);eye=v(.71+1.67*q,2.03+q*2.37,-6.55+q*4.26);look=v(.52,1.27,-3.73-q*.39)}break;
  case 'fracture':case 'free':case 'fall':eye=v(3-t*.34,2.6,-6.37);look=around7(d.boss,d.cinema==='fracture'?3.61:1.62);break;
  case 'home':eye=v(-2.51+t*.39,2.13,-14.63);look=around7(hero,1.6);break;
  case 'join':case 'six':case 'seat':eye=v(6*sin(.31*t),3.42,-3.9);look=v(0,1.31,-10.33);break;
  default:
   if(d.flight){eye=v(p.x*.45,4.7+p.y*.65,p.z+8.49);look=v(p.x*.46,2.1+p.y*.58,p.z-9.82)}
   else if(d.top){eye=v(p.x*.45,14.8,p.z*.36+8.89);look=v(p.x*.24,.8,-4.94+p.z*.36)}
   else if(d.type==='creation'||d.type==='parry'){eye=v(1.59,3.48,7.35);look=v(0,1.89,-5.5)}
   else if(d.path){eye=v(p.x*.58,7.6,p.z+6.58);look=v(p.x*.66,.82,p.z-6.74)}
   else{eye=v(p.x*.83,4.6,p.z+6.4);look=v(p.x*.81,1.25,p.z-5.4)}
 }
 camYaw=camPitch=0;
 if(innerWidth<innerHeight)eye.lerp(look,d.cinema?-.61:-.93);
 if(shake>0)eye.y+=.04*sin(time*53);
 cam.position.lerp(eye,snap?1:1-Math.exp(-dt*6.9));cam.lookAt(look);cam.updateMatrixWorld()
}
const keys12={bridge:'Q',thaw:'R',balance:'QR',seed:'QR',trial:'RJ',flight:'JQ',sea:'EQ',star:'Q',forge:'QJC',gravity:'QC',earth:'QC',parry:'RQ',reflect:'RQ',kryos:'RQ',rift:'QF',ruin:'RQF',isles:'QF',duel:'JQFC',minute:'QR',lock:'RJC',eidolon:'Q',creation:'QJFER',restore:'QERJ'};
function touch12(b,code){
 const k=code.slice(3),allowed=keys12[sceneData.type]||'E';
 b.hidden=k!=='H'&&!(k==='E'&&frag)&&!allowed.includes(k);
 b.textContent=k==='H'?'Hint':k
}
function hud12(){
 const d=sceneData,t=d.type;
 if(d.cinema||finish){txt('power','');txt('tip','');return}
 const phase=step<3?1:step<7?2:step<13?3:step<19?4:step===19?5:step<22?6:7;
 txt('region',d.prep?'24   /   Heart of the Citadel   /   '+num(step+1):'25   /   '+(step>=26?'Epilogue':'Phase '+phase)+'   /   '+num(step+1));
 txt('power',id===10&&(level===24||step>=5)?'Field kit':abilities[id][0]);
 const tip={bridge:'Q Freeze',thaw:'R Thaw',balance:'Q Ice  ·  R Fire',seed:'Q Cold  ·  R Fire',crew:'E Talk  ·  E Door',trial:'R Pin  ·  J Fire',flight:'WASD Steer  ·  J Fire  ·  Q Guide',star:'WASD Steer  ·  Q Guide',sea:'WASD Steer  ·  E Wake  ·  Q Guide',forge:'Q Forge  ·  J Fire  ·  C Evade',gravity:'Q Lift  ·  Release  ·  C Evade',earth:'Q Lift  ·  Release  ·  C Evade',rift:'Q Rift  ·  F Strike',ruin:'R Tune  ·  Q Rift  ·  F Seal',isles:'Q Rift  ·  F Reach',parry:'R Catch  ·  Q Return',kryos:'R Stop  ·  Q Reverse',reflect:'R Catch  ·  Q Fire',duel:'J Strike  ·  Q Gravity  ·  F Uppercut  ·  C Evade',minute:'Q Wind  ·  R Pin',lock:'R Pin  ·  J Fire  ·  C Dodge',eidolon:'Q Shield',creation:'Act on green',restore:'Hold the indicated key'};
 txt('tip',(tip[t]||'E   Interact')+'   ·   H Hint');
 if(t==='duel'||t==='parry'){
  $('enemy').hidden=innerWidth<830;txt('foeName',t==='duel'?'Vaelith':'Guardians');
  $('foeHP').style.width=Math.max(0,100*(1-d.count/(t==='duel'?6:d.aggressive?3:4)))+'%'
 }
}

function situation(dt){
 task='';btn='';detail='';marker=null;interact=null;
 if(finish)return;
 if(level>=23)update12(sceneData,dt);else if(level>=21)stepEleven(dt);else if(level>=19)stepTen(dt);else if(level>=17)stepNine(dt);else if(level>=15)stepEight(dt);else if(level>=13)stepSeven(dt);else if(level>=11)stepSix(dt);else if(level>=9)stepFive(dt);else if(level>=7)fourthStep(dt);else if(level===5)thiefStep(dt);else if(level===6)atlasStep(dt);else if(level>=3)travelStep(dt);else if(level===0)earth(dt);else if(level===1)skyTemple(dt);else detective(dt);
 if(!sceneData.cinema&&frag&&(level>=3?pos.clone().add(v(0,1,0)).distanceTo(frag.position)<2.55:close(pos,frag.position,1.65))&&!interact)prompt('E','Recover memory',()=>{
  save.fragments.push(level);persist();area.remove(frag);frag=null;line(memories[level],5)
 })
}
const keys=new Set;
let stickX=0,stickZ=0,pointer=false;
function useShield(){
 if(guard>0)return;
 shield=level===0?6:3.8;guard=level===0&&step===3?2:8.4;
 if(level===2)freeze=3;wave(pos,color)
}
function leap(){
 if(grounded||air<.12){vy=7.72;grounded=false;air=.15}
}
function keyDown(code){
 if(mode!=='play'||finish||jump||sceneData.cinema)return;
 keys.add(code);
 if(code==='KeyH'){
  if(level===19&&(step===4||step===7)&&!sceneData.boost&&sceneData.disrupt>0){sceneData.disrupt+=4.55;power+=4.55}
  if(level===18&&step===2&&!sceneData.boost&&sceneData.slow>0){
   const bonus=slowTime9.assisted-slowTime9.normal;
   sceneData.slow+=bonus;power+=bonus
  }
  if(level>=15)sceneData.boost=true;
  if(level===14&&step===3)sceneData.boost=true;
  if(level===11&&(step===3||step===7)||level===12&&step===8)sceneData.support=true;
  if(sceneData.rail){
   sceneData.focus=!sceneData.focus;line(sceneData.focus?'Slow motion on. H returns to full speed.':'Full speed restored.',1.8);return
  }
  if(level===22&&step===7){
   const next=arsenal11.find(k=>!sceneData.history.includes(k));
   line('Use '+next+' next. Dodge with C.',2.2);sceneData.suggested=next;return
  }
  let help=objectives[level][step][1];
  if(level===9&&sceneData.duel){sceneData.duel.assist=true;help='Parry assist on. Press R on gold or C on red. Q returns a captured strike.'}
  if(level===1&&step===2)help='Press E at the sun '+((4-sceneData.rot[0])%4)+' more times. Then move to the moon and turn it until both arrows point up.';
  line(help,5.1);return
 }
 if(level>=23){key12(code);return}else if(level>=21){keyEleven(code);return}else if(level>=19){keyTen(code);return}else if(level>=17){keyNine(code);return}else if(level>=15){keyEight(code);return}else if(level>=13){keySeven(code);return}else if(level>=11){keySix(code);return}else if(level>=9){keyFive(code);return}
 if(level>=7){fourthKey(code);return}
 if(level>=5){nextKey(code);return}
 if(level>=3){travelKey(code);return}
 if(step===0&&level===0){if(code==='Space'&&interact)interact();return}
 if(code==='KeyE'&&btn==='E'&&interact){const f=interact;interact=null;f();return}
 if(code==='KeyQ')gravity();
 if(code==='KeyR')useShield();
 if(code==='KeyX'&&live().length)special();
 if(code==='KeyC'&&roll<=-.41){roll=.35;inv=.63;if(!speed){dx=pos.x>1?-1:1;dz=0}}
 if(code==='Space')leap();
 if(code==='KeyF')attack(true);
 if(code==='KeyJ'||code==='Mouse')attack();
}
addEventListener('keydown',e=>{if(mode==='play'&&['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(!e.repeat)keyDown(e.code)});
addEventListener('keyup',e=>keys.delete(e.code));
canvas.onpointerdown=e=>{if(mode==='play'){pointer=true;canvas.setPointerCapture(e.pointerId);if(e.pointerType==='mouse')keyDown('Mouse')}};
canvas.onpointermove=e=>{if(pointer&&mode==='play'){camYaw=clamp(camYaw-e.movementX*.0048,-1.46,1.46);camPitch=clamp(camPitch+e.movementY*.004,-.18,.55);orbit=1.25}};
canvas.onpointercancel=canvas.onpointerup=()=>{pointer=false;keys.delete('Mouse')};
const pad=$('stick');
function moveStick(e){
 const rect=pad.getBoundingClientRect();
 stickX=clamp((e.clientX-rect.left-50)/38,-1,1);stickZ=clamp((e.clientY-rect.top-50)/38,-1,1);
 pad.firstElementChild.style.transform='translate('+stickX*27+'px,'+stickZ*27+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);moveStick(e)};
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))moveStick(e)};
function neutral(){stickX=stickZ=0;pad.firstElementChild.style.transform='none'}
pad.onpointerup=pad.onpointercancel=neutral;
for(const [label,code] of [['Jump','Space'],['Dodge','KeyC'],['Strike','KeyF'],['Fire','KeyJ'],['Q Power','KeyQ'],['R Guard','KeyR'],['E Use','KeyE'],['X','KeyX'],['Hint','KeyH'],['Sneak','KeyZ']]){
 const b=document.createElement('button');b.textContent=label;b.dataset.label=label;b.dataset.code=code;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keyDown(code)};b.onpointerup=b.onpointercancel=()=>keys.delete(code);$('touchKeys').append(b)
}
function legal(x,z){
 if((level===17||level===18)&&!legalNine(sceneData,x,z))return false;
 if(level>=15&&(Math.abs(x)>sceneData.limit||z<sceneData.end||z>sceneData.maxZ))return false;
 if(zone===60&&z<-8.87||zone===62&&z<-8.87||zone===63&&z<-38.9||[64,65].includes(zone)&&z<-9.3||zone===70&&z<-12.7||zone===74&&z<-8.4||zone===77&&z<-10.36||zone===78&&z<(sceneData.record?-26:-8))return false;
 if(zone===40&&z<-8.56||zone===41&&z<-7.31||zone===44&&z<-8.74||[45,46].includes(zone)&&z<-23.41)return false;
 if(zone===42){const gap=sceneData.gaps[sceneData.cross];if(gap&&z<gap.z-10.5)return false}
 if((zone===53||zone===54)&&sceneData.high){
  const r=sceneData.highRock;
  if(Math.abs(x-r.o.position.x)>r.w*.5||Math.abs(z-r.z)>r.d*.5)return false
 }
 if(zone===48&&z<-9||[49,51].includes(zone)&&z<-6.63||zone===55&&z<-15.77)return false;
 if(zone===30&&z<-10.4||zone===32&&z<-18.81||zone===33&&z<(step===4?-6.41:-27.14)||zone===34&&z<(step===6?-8.36:-11.98))return false;
 if(zone===31&&(Math.hypot(x,z+3)>7.25||Math.hypot(x-sceneData.duel.o.position.x,z-sceneData.duel.o.position.z)<1.56))return false;
 if(zone===35&&z<[-4.46,-23.84,-25.4,-30.5][step])return false;
 if(zone===38&&z<-17.66)return false;
 if(zone===20&&z<-12.5)return false;
 if(zone===21){
  const D=sceneData;
  if(step===1&&z<-4.81||step===2&&(!D.spanTime||D.restoring>.47)&&z<(D.span?-22.8:-4.81))return false;
  if(step===2&&D.span===1&&z>-17.2||step===3&&z>-35.2)return false;
  if(step===3&&z<-43.13)return false
 }
 if(zone===22&&z<({4:-8.31,5:-19.4,6:-30.54})[step])return false;
 if(zone===23&&(step===0&&z<-7.81||step===1&&z<-14.45||step===2&&z<-13.64||step===3&&z<-30.26))return false;
 if(zone===24&&z<-6.92||zone===25&&z<-18.01)return false;
 if(obstructed(x,z,pos.y))return false;
 if(zone===12){
  if(z<-22.35)return false;
  if(x>5.3&&z<-4.96&&z>-16.52&&!(keys.has('KeyZ')||sceneData.inVent))return false;
  if(sceneData.inVent&&x<5.32&&z<-5.1&&z>-16.4)return false
 }
 if(zone===16&&step===2&&z<-42.5)return false;
 if(zone===18&&z<-22.24)return false;
 if(level===3&&step===2&&z<-5.58)return false;
 if(level===3&&step===3&&sceneData.rise<.74&&z<-5.58)return false;
 if(zone===0&&step===1&&z<-8.47)return false;
 if(level===1){
  if(step===2&&z<-39.84)return false;
  if(step<6&&z<-84.53)return false;
  if(step<2&&z<-8.94&&sceneData.isle===0)return false
 }
 const y=surface(x,z);
 if(y<=-5){
  return (zone===3||zone===5||zone===8)&&(!grounded||roll>0)
 }
 return y<pos.y+.25
}
function move(dt){
 if(level>=19){
  if(sceneData.flight||sceneData.cinema||sceneData.stationary)return;
  if(sceneData.flipHall){stride10(sceneData,dt);return}
 }
 if((level===17||level===18)&&step===3)return;
 if(level===16&&step===7)return;
 if(level>=13&&(sceneData.trip||sceneData.lift>0||sceneData.cinema||level===13&&step===7&&sceneData.beat))return;
 if(level===11&&(step===3||step===7)||level===12&&(step===8||sceneData.jump6))return;
 if(level===8&&step===5||level===10&&step===7)return;
 const D=sceneData;
 if(jump){
  jump.t+=dt*1.34;
  const t=clamp(jump.t,0,1);
  pos.lerpVectors(jump.a,jump.b,t);pos.y+=2.82*sin(PI*t);
  hero.rotation.y=Math.atan2(jump.a.x-jump.b.x,jump.a.z-jump.b.z)+2*PI*t;
  if(rng()>.39)sparks(pos.clone().add(v(0,1,0)),color,1);
  if(t>=1){jump=null;lastSafe.copy(pos);if(D.isle===3)wave(pos,violet)}
  return
 }
 if((level===0&&step===0)||D.cinema)return;
 const held=k=>keys.has(k)?1:0;
 const x=held('KeyD')+held('ArrowRight')-held('KeyA')-held('ArrowLeft')+stickX,z=held('KeyS')+held('ArrowDown')-held('KeyW')-held('ArrowUp')+stickZ;
 const walking=Math.min(1,Math.hypot(x,z));
 if(walking>.07&&roll<=0){let angle=Math.atan2(x,z)+camYaw;dx=sin(angle);dz=cos(angle)}
 cloaked=level===2&&!!held('KeyZ');
 speed=roll>0?13.1:walking*(cloaked?2.47:(held('ShiftLeft')||held('ShiftRight'))?8:5.1);
 if(zone===8&&step===3&&held('Space'))speed=Math.min(speed,5.1);
 if(zone===8&&step===3&&grounded&&held('Space')&&dz<-.4&&speed>0&&D.rise>.74&&surface(pos.x,pos.z-.45)<-5)leap();
 if(speed>0){
  const nx=pos.x+dx*speed*dt,nz=pos.z+dz*speed*dt;
  if(legal(nx,pos.z))pos.x=nx;if(legal(pos.x,nz))pos.z=nz;
  if(shot<=0)hero.rotation.y=Math.atan2(-dx,-dz)
 }
 let y=surface(pos.x,pos.z);
 vy-=dt*19.2;pos.y+=vy*dt;
 if(pos.y<=y&&vy<0){grounded=true;air=0;pos.y=y;vy=0;
  if(surface(pos.x+.65,pos.z)===y&&surface(pos.x-.65,pos.z)===y&&surface(pos.x,pos.z-.67)===y&&surface(pos.x,pos.z+.67)===y)lastSafe.copy(pos)
 }else{air+=dt;grounded=false}
 if(speed>.3)run+=dt*speed*1.8;
 hero.rotation.z=roll>0?sin(roll*PI/.35)*1.07:0;
 hero.scale.y=cloaked?.71:1;
 if(level===1&&step===3&&held('Space')&&grounded&&pos.z<-55&&pos.z>-65)leap();
 if((level<3||level>=5&&level<19)&&(held('Mouse')||held('KeyJ')))attack()
}
function camera(dt,snap=false){
 if(level>=23){lens12(dt,snap);return}
 if(level>=21&&lensEleven(dt,snap))return;
 if((level===19||level===20)&&lensTen(dt,snap))return;
 if((level===17||level===18)&&lensNine(dt,snap))return;
 if(level>=15&&level<17&&lensEight(dt,snap))return;
 if(level>=13&&level<15&&lensSeven(dt,snap))return;
 if(level>=11&&(sceneData.cinema||level===11&&(step===3||step===7)||level===12&&(step===2||step>=4))){
  camYaw=camPitch=0;return cameraSix(dt,snap)
 }
 if(level>=9&&(sceneData.cinema||sceneData.duel))return cameraFive(dt,snap);
 if(level>=7&&(sceneData.cinema||level===8&&step===5))return fourthCamera(dt,snap);
 if(level>=5&&(sceneData.rail||sceneData.cinema))return actCamera(dt,snap);
 if(level>=3&&sceneData.phys!=='walk')return travelCamera(dt,snap);
 const D=sceneData;
 orbit-=dt;if(!pointer&&orbit<0){camYaw*=Math.exp(-dt*4);camPitch*=Math.exp(-dt*4)}
 const f=level===1&&step<4?null:closest(),target=f?.node.position;
 const high=zone>=20||zone===12||zone===17||zone===8||zone===3&&step<4||zone===5||zone===4;
 const a=camYaw+(target&&!pointer&&orbit<0?clamp((pos.x-target.x)*.059,-.88,.88):0);
 let reach=innerWidth<innerHeight?9:high?6.8:f?7.05:5.11;
 if(finish||D.impact>0)reach*=.75;
 let height=high?5.14:f?4.29:3.18;
 if(zone===0&&step===3)height=4.72;
 let look=v(pos.x-sin(a)*3,Math.max(0,pos.y)*.81+1.23,pos.z-cos(a)*3.25);
 let desired=v(pos.x+sin(a)*reach,Math.max(0,pos.y)*.75+height+camPitch*6,pos.z+cos(a)*reach);
 if(level===0&&step===0){desired.set(3,.82,10);look.set(0,-.42,3.48)}
 if(zone===4||zone===6){desired.x=clamp(desired.x,-8.31,8.31);desired.y=Math.min(5.61,desired.y)}
 if(zone===1&&D.cinema){desired.set(1.61,2.28,-9.88);look.set(0,6.88,-38)}
 if(level===1&&step===2&&pos.z<-33&&!pointer){
  desired.set(3,9.48,-29.8);look.set(3,0,-41.2)
 }
 if((step===4||step===5)&&level===1&&pos.z<-75.5){desired.y+=2.83;desired.z+=1.55;look.y+=1}
 if(D.impact>0){desired.x+=.65*sin(PI*D.impact/.62);desired.y-=.4}
 cam.position.lerp(desired,snap?1:1-Math.exp(-dt*8.1));if(shake>0)cam.position.y+=sin(time*79)*shake*.28;
 cam.lookAt(look);cam.updateMatrixWorld();
}
function project(el,p,h,top=.2){
 const q=p.clone().add(v(0,h,0)).project(cam);
 const behind=q.z>=1;
 el.style.left=clamp(behind?.5:.5+.5*q.x,.064,.936)*100+'%';
 el.style.top=clamp(behind?.74:.5-.5*q.y,top,.76)*100+'%';
 return !behind
}
function hud(){
 $('balance6').hidden=$('clutch6').hidden=true;
 $('hud').classList.toggle('titan6',level===12&&step>=4&&step<=6);
 const D=sceneData,f=closest();
 $('hud').classList.toggle('cinematic',level>=7&&!!D.cinema);
 txt('job',objectives[level][step][0]);txt('region',num(level+1)+'   /   '+chapters[level][1]+'   /   '+num(step+1));
 txt('action',finish?'':task?(btn?'[ '+btn+' ]   ':'')+task:'');
 txt('badge',brief>0?'Checkpoint saved':detail||'');
 $('hp').style.width=life+'%';$('hp').style.background=life<31?'#ff8066':'#a6f7db';
 txt('power','Q  '+abilities[id][0]+(power>0?'  '+Math.ceil(power)+'s':'')+'     ·     R  '+(guard>0?Math.ceil(guard)+'s':'Ready'));
 let bossActive=D.boss&&D.boss.hp>0&&(step>=4);
 $('enemy').hidden=!bossActive;
 if(bossActive){
  const b=D.boss;txt('foeName',(level===0?'Siege walker':'Temple guardian')+(b.open?'   ·   Exposed':'   ·   Shielded'));
  $('foeHP').style.width=Math.max(0,b.hp/b.max*100)+'%'
 }
 const m=$('waypoint');m.hidden=!marker||finish>0||!!interact&&btn!=='Space';
 if(!m.hidden){
  project(m,marker,1.34);
  txt('waypoint',(marker.z>pos.z+1?'↓  ':'')+Math.ceil(dist(pos,marker))+' m')
 }
 const aim=$('aim');aim.hidden=!f||finish>0||level===1&&step<4;
 if(!aim.hidden){
  const draw=project(aim,f.node.position,f.copy?(f.boss?2.27:1.36):f.boss?3.26:0,.19);
  aim.hidden=!draw;txt('aim',dist(pos,f.node.position)<3.8?'F strike':' ')
 }
 txt('tip',step===0&&level===0?'Space   Pull up    ·    H   Hint':zone===0&&step===3?'R   Shield    ·    Stay with the evacuees':f&&!(level===1&&step<4)?'J   Fire    ·    C   Dodge    ·    F   Strike    ·    X   '+Math.floor(ultimate)+'%':zone===4?'Q   Scan    ·    E   Inspect    ·    Tab   Casebook':zone===5&&step===3?'Z   Sneak    ·   F   Takedown    ·   Q   Freeze':level===1?'Q   Rift    ·    E   Use    ·    Space   Jump    ·    H   Hint':'WASD   Move    ·    Shift   Run    ·    E   Use    ·    H   Hint');
 if(level>=23)hud12();else if(level>=21)hudEleven();else if(level>=19)hudTen();else if(level>=17)hudNine();else if(level>=15)hudEight();else if(level>=13)hudSeven();else if(level>=11)hudSix();else if(level>=9)hudFive();else if(level>=7)fourthHUD();else if(level>=5)nextHUD();else if(level>=3)travelHUD();
 if(subTime<=0)txt('chat','');
}
function tick(dt){
 if(sceneData.focus&&sceneData.go&&!finish)dt*=.61;
 time+=dt;local+=dt;brief-=dt;subTime-=dt;power-=dt;guard-=dt;shield-=dt;roll-=dt;inv-=dt;flash-=dt;shot-=dt;shake-=dt;freeze-=dt;
 if(inv<.51)$('wound').style.opacity=0;
 if(finish>0){
  finish-=dt;if(finish<=0){script();return}
 }else{
  if(level>=5&&sceneData.rail)chaseMove(dt);else if(level>=3){sceneData.assist-=dt;if(sceneData.phys==='walk')move(dt);else drift(dt)}else move(dt);
  situation(dt);if(mode!=='play')return;
  if(level<3||level>=5&&level<23&&(!sceneData.cinema&&!sceneData.rail))machines(dt);if(mode!=='play')return
 }
 if(level<3||sceneData.phys==="walk")animateSuit(hero,run,Math.min(1,speed/4),shot>0,jump||!grounded);
 if(sceneData.slash>0){
  sceneData.slash-=dt;const t=(.46-sceneData.slash)/.46;
  hero.userData.body.rotation.y=sin(PI*t)*1.43;
  hero.userData.arms[1].rotation.x=sin(PI*t)*2.06;
 }
 if(level===0&&step===0){hero.userData.arms.forEach((o,i)=>{o.rotation.x=2.87;o.rotation.z=i?.24:-.24})}
 if(level>=23)pose12();else if(level>=21)poseEleven();
 else if(level>=19){if(level===19&&sceneData.action>0)hero.userData.arms[1].rotation.x=1.41}
 else if(level>=17)poseNine();else if(level>=15)poseEight();else if(level>=13)poseSeven();else if(level>=11)poseSix();else if(level>=9)poseFive();else if(level>=7)poseFourth();
 if(level<3)direction(dt);
 worldFX(dt);
 if(sceneData.phys==='ship'||sceneData.flight===true)bubble.scale.setScalar(2.45);
 camera(dt);hud()
}
let last=0;
function loop(){
 if(!soft)requestAnimationFrame(loop);
 const now=performance.now(),dt=clamp((now-last)*.001,0,.18);
 last=now;if(mode!=='play'||!hero||document.hidden)return;
 const n=Math.max(1,Math.ceil(dt/.028));
 for(let i=0;i<n&&mode==='play';i++)tick(dt/n);
 renderer.render(world,cam)
}
function stop(){keys.clear();neutral();pointer=false}
function resume(){last=performance.now();skyView(level)}
function start(){
 stop();resize();checkpoint=step;$('white12').style.opacity=0;
 if(parts){parts.geometry.dispose();parts.material.dispose();parts=null}
 world.clear();area=group(world);id=level===24?lastAct[step][0]:ids[level];color=abilities[id][2];seed=1294+level*412;
 actors=[];foes=[];blocks=[];floors=[];fx=[];bolts=[];aoes=[];lights=[];frag=null;
 time=local=power=guard=shield=shot=inv=flash=shake=finish=freeze=run=dx=vy=camYaw=camPitch=orbit=air=speed=climb=0;
 life=100;ultimate=35;dz=-1;roll=-1;brief=0;scan=false;grounded=true;caseLog=[];jump=null;cloaked=false;
 sceneData={escort:0,hit:1,isle:0,round:0,disappear:0,pathTimer:0,seals:[],impact:0};
 const D=sceneData;subTime=0;setup();
 hero=level===6&&(step===2||step===3)?linkBot(world):(level===4&&step<5||level===20&&step>0)?courier():suit(world,id);pos=hero.position;shadow=mesh(world,'tube',black,0,.045,0,.49,.019,.38,true,.62);
 bubble=mesh(hero,'sphere',color,0,1,0,1,1,1,true,.135);
 halo(bubble,0,0,0,1,color,true,true);halo(bubble,0,0,0,1,color,false,true);bubble.visible=false;
 $('action').classList.toggle('returnNow',false);$('grain').classList.toggle('blackout',false);
 $('hud').classList.toggle('orbit10',false);
 $('hud').classList.toggle('encounter11',level>=21);
 $('hud').classList.toggle('arena11',level===21&&step===5||level===22&&[4,7,8].includes(step)||level===24&&step<26);
 if(level>=23)init12();else if(level>=21)initEleven();else if(level>=19)initTen();else if(level>=17)initNine();else if(level>=15)initEight();else if(level>=13)initSeven();else if(level>=11)sixStart();else if(level>=9)beginFifth();else if(level>=7)startFourth();else if(level>=5)nextAct();else if(level>=3)expedition();
 else if(level===0){
  if(step<=3){
   zone=0;hangar();pos.set(0,step===0?-2.06:0,[5.13,3,-10.99,-12.18][step]);
   if(step>=2)D.beam.visible=false;
   if(step===0)line('Pilot  /  Cassian, can you hear me? Hang on!',4.81)
  }else{
   zone=1;plaza();pos.set(0,0,step===4?2.9:-3.8);
   if(step>4)D.planet.visible=D.rim.visible=false;
   if(step===5)earthFoes();if(step===6){boss();ultimate=100}
  }
 }else if(level===1){
  zone=3;temple();pos.set(0,0,2);
  if(step===1){D.isle=1;pos.set(-5,0,-15)}
  if(step>=2){D.isle=3;pos.set(3,0,-34.6)}
  if(step>=3){D.rot=[0,0];layBridge()}
  if(step>=4)pos.set(3,2.34,-68.3);
  if(step<6)boss();else D.door.visible=false;
  if(step>=5){D.seals.forEach(o=>o.visible=false);if(step===5){D.boss.open=true;D.openFor=3;ultimate=100}}
  if(step===0)line('Orion  /  Those violet stones can hold a rift. Step onto one.',4.5)
 }else{
  if(step<3){zone=4;lab();pos.set(0,0,1.3);findings.clear();
   if(step>=1){caseLog=[0,1,2];scan=true;pos.set(.5,0,-9)}
   if(step===0)line('Elara  /  The cameras are blind. Let’s see what the glass remembers.')
  }else if(step<5){
   zone=5;roofs();pos.set(0,0,1);if(step===4){pos.set(1,0,-41.2);droneSquad([[-4,-52],[4,-52]])}else{droneSquad([[-4,-19],[4,-34]]);line('The courier is carrying the page. Freeze sentries with Q or sneak past with Z.',5)}
  }else{zone=6;lab(true);pos.set(0,0,1);line('Elara  /  I remember buying this notebook. It was blank.')}
 }
 if(level<3)motif();
 $('aim').classList.toggle('lock',false);
 for(const b of $('touchKeys').children){
  const key=b.dataset.code,flight=level>=3&&D.phys!=='walk';
  const labels={Space:'Rise',KeyZ:'Dive',KeyR:'R Shield',KeyC:'Roll'};
  b.textContent=(flight&&labels[key])||b.dataset.label;
  if(level>=23)touch12(b,key);else if(level>=21)touchEleven(b,key);
  else if(level>=19){
   const allowed=(level===19?buttons10:flightButtons10)[step];
   b.hidden=key!=='KeyH'&&!allowed.includes(key==='Space'?' ':key.slice(3));
   b.textContent=({KeyQ:level===20?'Guide':step===1?'Echo':step===8?'Resonate':'Flip',KeyR:level===20?'Shield':'Pulse',KeyE:level===20&&step===3?'Bombers':'E Use',KeyJ:'Fire'})[key]||b.dataset.label
  }else if(level>=17){
   const allowed=level===17?['QE','R','QJRCF','FJX','E','QR','R','E','QREC','E'][step]:['E','QE','RE','QR','QE','E','QE','E','E','QE'][step];
   b.hidden=key!=='KeyH'&&!allowed.includes(key==='Space'?' ':key.slice(3));
   b.textContent=(level===17?{KeyQ:step===2?'Pull':step===5?'Strike':'Lift',KeyR:step===5?'Absorb':'Shield',KeyF:step===3?'Left':'Strike',KeyX:'Right'}:{KeyQ:step===3?'Lock':step===4?'Shift':step===6?'Knock':'Rewind',KeyR:'Slow'})[key]||b.dataset.label
  }else if(level>=15){
   const allowed=level===15?['QE','E','E','QE','E','QJC','QJC','E','E'][step]:['','E','Q ','QR','E','QRFC','QRFC','FR','E'][step];
   b.hidden=key!=='KeyH'&&!allowed.includes(key==='Space'?' ':key.slice(3));
   b.textContent=(level===15?{KeyQ:'Veil',KeyJ:'Fire',KeyC:'Dodge'}:{KeyQ:step===2?'Seal':'Return',KeyF:'Lunge',KeyR:step===7?'Stay':'Parry',KeyC:'Evade'})[key]||b.dataset.label
  }else if(level>=13){
   const allowed=level===13?['Q','E','E','QRE ','E','E','E','E','Q'][step]:['E','Q','QJRC','Q ','E','QJRC','E','EQ','E'][step];
   b.hidden=key!=='KeyH'&&!allowed.includes(key==='Space'?' ':key.slice(3));
   b.textContent=(level===13?{KeyQ:step===3?'Freeze':'Scan'}:{KeyQ:step===3?'Hook':step===7?'Close':'Rift',KeyJ:'Strike',Space:'Run'})[key]||b.dataset.label
  }else if(level>=11){
   const allowed=level===11?['Q','QJRC','QJE','QJ','E','QRE','E','R'][step]:['E','QJRCE','E ','QJRCE','QJRC','QJRC ','QJRC ','EC ',' '][step];
   b.hidden=key!=='KeyH'&&!allowed.includes(key==='Space'?' ':key.slice(3));
   b.textContent=(level===11?{KeyQ:'Ice',KeyJ:'Fire'}:{KeyQ:'Heavy',Space:step===8?'Lock':'Jump'})[key]||b.dataset.label
  }else if(level>=9){
   b.hidden=!['KeyE','KeyH','KeyQ','KeyR','Space'].includes(key)&&!(D.duel&&['KeyF','KeyC'].includes(key));
   if(D.duel)b.hidden=['Space','KeyE'].includes(key)||b.hidden;
   if(!D.duel&&level===9&&key==='KeyR')b.hidden=true;
   const legend=D.duel?{KeyF:'Strike',KeyR:'Parry',KeyC:'Evade',KeyQ:'Return'}:level===10?{KeyR:'Shield',KeyQ:step===7?'Tap':'Mend'}:{KeyQ:'Lance'};
   b.textContent=legend[key]||b.dataset.label
  }else if(level>=7){
   const battery=level===8&&step===5;
   b.hidden=battery?!['KeyF','KeyX','KeyQ','KeyJ','KeyH'].includes(key):['KeyZ','KeyX','KeyF'].includes(key)||level===7&&['KeyJ','KeyC'].includes(key);
   if(battery)b.textContent=({KeyF:'◀ Left',KeyX:'Right ▶',KeyQ:'Barrage'})[key]||b.dataset.label;
   if(level===7&&key==='KeyR')b.textContent='R Slow';
  }else if(level>=5){
   b.hidden=D.rail?!['Space','KeyZ','KeyQ','KeyH'].includes(key):key==='KeyZ'&&(level===6||step!==0)||key==='KeyF'&&D.host;
   if(D.rail&&key==='KeyZ')b.textContent='Slide';
   if(!D.rail&&key==='KeyZ')b.textContent='Crouch';
  }else b.hidden=level>=3&&(['KeyX','KeyF'].includes(key)||key==='KeyJ'&&(level===3||step!==2&&step!==3)||!flight&&['KeyZ','KeyC','KeyR'].includes(key))
 }
 lastSafe=pos.clone();$('wound').style.opacity=0;$('hud').style.setProperty('--hero',color);
 txt('player',cast[id][0]);$('enemy').innerHTML='<span id="foeName"></span><div class="bar"><i id="foeHP"></i></div>';
 if(subTime<=0||!Number.isFinite(subTime))txt('chat','');
 camera(.01,true);situation(0);hud();renderer.render(world,cam);resume()
}
window.addEventListener('blur',()=>{stop();if(mode==='play')pauseGame()});
if(soft)setInterval(loop,32);else requestAnimationFrame(loop);
return {fifthSolved,advanceFourth,start,stop,resume,commit,resolveSeven,resolveEight,solveNine,solveTen,solveEleven,solve12,unlock,solved:trace,clues:()=>caseLog}
})();

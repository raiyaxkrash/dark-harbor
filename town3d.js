'use strict';
// A single persistent orthographic scene. All repeated geometry is instanced by shape and material.
let relief,flat=false,orbit=17,tilt=43,planFocus=false;
function buildRelief(){
 const T=window.THREE;
 if(!T)return null;
 const renderer=new T.WebGLRenderer({alpha:false,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
 renderer.domElement.className='relief';
 renderer.domElement.setAttribute('aria-label','Трёхмерная карта Северинска');
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-80,80,50,-50,.1,700);
 scene.background=new T.Color(0x15191a);
 scene.fog=new T.FogExp2(0x323336,.0012);
 scene.add(new T.HemisphereLight(0xcdd5dc,0x695f69,1.23));
 const sun=new T.DirectionalLight(0xffe7c8,2.42);
 sun.position.set(0,104,97);sun.target.position.set(77,0,39);scene.add(sun,sun.target);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-105,right:105,top:98,bottom:-98,near:1,far:300});
 sun.shadow.bias=-.00015;sun.shadow.normalBias=.09;
 const moon=new T.DirectionalLight(0xcfdcec,.6);moon.position.set(40,40,-160);scene.add(moon);
 const mat=new T.MeshStandardMaterial({roughness:.89,metalness:.08,flatShading:true}),lit=new T.MeshBasicMaterial({fog:false});
 const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,12),cone=new T.CylinderGeometry(.03,.5,1,8),orb=new T.IcosahedronGeometry(.5,1),sphere=new T.SphereGeometry(.5,16,10),taper=new T.CylinderGeometry(.32,.5,1,16),tile=new T.PlaneGeometry(1,1);
 const outline=new T.Shape();outline.moveTo(-.5,0);outline.lineTo(.5,0);outline.lineTo(0,1);outline.closePath();
 const roof=new T.ExtrudeGeometry(outline,{depth:1,bevelEnabled:false});roof.translate(0,0,-.5);
 const groups=new Map(),obj=new T.Object3D(),color=new T.Color();
 let seed=381996;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const pick=l=>l[Math.floor(rand()*l.length)];
 const batch=(geom,material,x,y,z,w,h,d,col,ry=0,rx=0,rz=0,q=null)=>{
  const key=geom.id+'-'+material.id;if(!groups.has(key))groups.set(key,{geom,material,instances:[]});
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz,'YXZ');if(q)obj.quaternion.copy(q);obj.updateMatrix();
  groups.get(key).instances.push([obj.matrix.clone(),col])
 };
 const box=(x,y,z,w,h,d,col,angle=0)=>batch(cube,mat,x,y,z,w,h,d,col,angle);
 const light=(x,y,z,w,h,d,col=0xffc270,angle=0)=>batch(cube,lit,x,y,z,w,h,d,col,angle);
 function rod(x,y,z,a,b,c,r,col,material=mat){
  const vec=new T.Vector3(a-x,b-y,c-z),len=vec.length();
  batch(cube,material,(x+a)/2,(y+b)/2,(z+c)/2,r,len,r,col,0,0,0,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),vec.normalize()))
 }
 const tex=document.createElement('canvas');tex.width=tex.height=64;const ctx=tex.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'rgba(255,244,198,.94)');g.addColorStop(.24,'rgba(255,191,94,.46)');g.addColorStop(.52,'rgba(246,145,54,.16)');g.addColorStop(1,'rgba(245,141,42,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 const alpha=new T.CanvasTexture(tex),glow=new T.MeshBasicMaterial({map:alpha,transparent:true,opacity:.73,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
 const halo=(x,y,z,w,d=w)=>batch(tile,glow,x,y,z,w,d,1,0xffcb82,0,-Math.PI/2);
 const trees=[0x24312c,0x344039,0x3e4031,0x413b30,0x625139];
 const tree=(x,z,h=1.5+rand()*1.8)=>{box(x,h*.32,z,.15,h*.62,.15,0x312c29);batch(orb,mat,x,h*.75,z,h*.78,h*.95,h*.8,pick(trees),rand()*6);if(rand()>.36)batch(orb,mat,x+h*.23,h*.6,z+.22,h*.57,h*.65,h*.57,pick(trees))};
 const dark=0x262727, iron=0x363638;
 function lamp(x,z){box(x,1.08,z,.07,2.16,.07,iron);light(x,2.2,z,.24,.28,.24,0xffdf98);halo(x,2.22,z,2.1);halo(x,.17,z,3.8)}
 // Water, broken reflections, stone embankments and two navigable canals.
 box(75,-.98,44,460,.8,360,0x142932);
 for(let i=0;i<3200;i++){
  const x=rand()*230-40,z=rand()*154-32;
  if(z<73&&(z<44||z>51)&&(x<99||x>105))continue;
  light(x,-.56,z,rand()*1.45+.12,.012,rand()*.082+.022,pick([0x475159,0x36434a,0x657077,0x35434b,0x2b393e]),rand()*.22-.1)
 }
 function bank(x1,x2,z1,z2){
  let x=(x1+x2)/2,z=(z1+z2)/2;
  box(x,-.5,z,x2-x1,1.08,z2-z1,0x4d4b48);
  box(x,.04,z,x2-x1-.48,.08,z2-z1-.5,0x363638);
  for(let a=x1+1;a<x2;a+=2.8)box(a,-.2,z2,.33,1,.28,iron)
 }
 bank(-80,99,-110,44);bank(105,230,-110,44);bank(-80,99,51,75);bank(105,230,51,70);
 for(let x of [-12,13,39,65,88,119,145,169]){
  box(x,.18,47.5,3.6,.38,8.5,0x676056);
  box(x,.385,47.5,2.8,.05,8.55,0x343338);
  for(let dx of [-1.6,1.6]){box(x+dx,.65,47.5,.1,.18,8.1,iron);for(let z=44;z<52;z+=1)box(x+dx,.49,z,.12,.42,.12,iron)}
  lamp(x-1.6,44);lamp(x+1.6,51)
 }
 for(let z of [1,22,39,63]){box(102,.12,z,7.2,.3,3.7,0x4b4844);for(let o of [-1.7,1.7]){box(102,.5,z+o,7,.25,.16,iron);lamp(102,z+o)}}
 const walls=[0x544d46,0x605a51,0x716757,0x67635c,0x594a41,0x4a4741,0x525354,0x746354,0x726757];
 const roofs=[0x292d31,0x333738,0x363637,0x24282d,0x42413f,0x4a3934,0x473d35];
 const windowPal=[0xd59b60,0xeeba75,0xffdf9a,0xffca7c,0xeeb876,0xfcdb9f];
 function house(x,z,w,d,h,kind){
  const wall=pick(walls),top=pick(roofs);
  box(x,h/2+.1,z,w,h,d,wall);box(x,h+.1,z,w+.18,.26,d+.18,0x898171);
  box(x,.31,z,w+.16,.36,d+.15,iron);
  if(kind===1||rand()<.25){
   box(x,h+.34,z,w+.11,.29,d+.13,top);
   box(x+.4,h+.69,z-.28,w*.38,.55,d*.47,0x464546)
  }else{
   batch(roof,mat,x,h+.19,z,d+.35,Math.min(d,w)*.32,w+.34,top,Math.PI/2);
   box(x-w*.28,h+.18+d*.32,z,.49,1.1,.49,0x433d37)
  }
  const floors=Math.max(1,Math.floor(h/1.26));
  for(let i=0;i<floors;i++){
   const y=.8+i*((h-.15)/floors);
   const count=Math.floor(w/1.13);
   for(let j=0;j<count;j++){
    const win=x-w/2+w*(j+.5)/count;
    for(const sign of [-1,1]){
     let on=rand()<.29;
     light(win,y,z+sign*(d/2+.016),.37,kind===1?.37:.55,.051,on?pick(windowPal):0x292929);
     if(on&&rand()<.15)halo(win,y,z+sign*(d/2+.04),1.32)
    }
   }
   for(let j=0;j<Math.floor(d/1.35);j++)for(let sign of [-1,1]){
    light(x+sign*(w/2+.016),y,z-d/2+.65+j*1.35,.052,.5,.34,rand()<.23?pick(windowPal):0x29292a)
   }
  }
  box(x,.65,z+d/2+.08,.73,1.2,.14,0x2a2928);
  if(rand()<.4)box(x,1.45,z+d/2+.23,1.5,.16,.62,pick([0x733e34,0x252e30,0x7d643e]))
 }
 function car(x,z,rot=0){
  box(x,.42,z,1.54,.44,.74,pick([0x8b7b62,0x583933,0x303236,0x68594d]),rot);box(x,.74,z,.78,.28,.67,0x2d3335,rot);
  for(let sign of [-1,1]){light(x+sign*.78*Math.cos(rot),.38,z-sign*.78*Math.sin(rot),.08,.12,.49,sign===1?0xffdb94:0x9c3826,rot)}
 }
 for(let row=-4;row<7;row++)for(let col=-3;col<16;col++){
  const x=col*13+6.5,z=row<4?row*11+5.5:row*11+12.5;
  if(col===7||z>72||z>66&&col>=8)continue;
  const station=(col===1||col===2)&&row===1,opera=(col===5||col===6)&&(row===2||row===3);
  const factory=row>=4&&col>=0&&col<=2;
  const park=(col===2&&row===3)||(col===10&&row===2)||rand()<.08;
  box(x,.105,z,11.38,.12,9.25,park?0x34392e:0x55514b);
  if(!station&&!opera){
   if(park){for(let k=0;k<19;k++)tree(x+rand()*9.8-4.9,z+rand()*8-4);box(x,.19,z,10.8,.09,.63,0x7b715f)}
   else if(factory){house(x,z,9,6.6,2.7,1);for(let dx of [-3.6,3.6]){
    const h=7+rand()*5;
    batch(taper,mat,x+dx,h/2,z-3,.98,h,.98,0x59423a);batch(cyl,mat,x+dx,h-.48,z-3,.75,.49,.75,0xc0ad8e);light(x+dx,h+.12,z-3,.23,.17,.23,0xea5631)
   }}
   else{
    const dense=row<1?1.4:1;
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
     let X=x+(i-.5)*5.35,Z=z+(j-.5)*4.16;
     if(rand()<.12){tree(X,Z);tree(X+1,Z-1);continue}
     house(X,Z,3.65+rand()*1.38,2.9+rand()*.95,(2.25+rand()*3.85)*dense,0)
    }
   }
  }
  lamp(x-5.3,z+4.35);if(rand()<.68)lamp(x+5.27,z-4.32);
  if(rand()<.65)tree(x+5.05,z+.6);
  if(rand()<.45)car(x+rand()*6-3,z+5.2);
  if(rand()<.32)car(x+6.2,z+rand()*5-2,Math.PI/2);
  for(let i=0;i<6;i++)box(x-5+i*2,.104,z+5.49,.78,.024,.072,0x94846c)
 }

 // Old opera, twin clock towers, glazed railway shed.
 box(78,2.77,30,17,5.3,9,0x897b66);box(78,5.5,30,17.8,.52,9.55,0x4d4a43);
 for(let i=0;i<4;i++)box(78,.23+.115*i,36,17.6-i,.24+i*.14,5.5-i*.84,0x887963);
 for(let x=71;x<=85;x+=1.4){batch(cyl,mat,x,3,35,.54,4.7,.54,0xc0ad8e);light(x,2.2,34.55,.67,2.85,.1,0xf1ad65);halo(x,.91,35.6,2.6)}
 batch(roof,mat,78,5.9,34.5,16.9,2.8,2.3,0x847968);
 batch(cyl,mat,78,6.32,29,9,2.9,9,0x867967);batch(sphere,mat,78,7.36,29,9.6,7,9.6,0x364b48);
 batch(cyl,mat,78,10.96,29,1.67,1.25,1.67,0x857055);batch(cone,mat,78,12.58,29,2.2,2.35,2.2,0x4a4640);
 for(let x of [70,86]){box(x,3.8,30,2.2,7.6,2.2,0x726556);batch(cone,mat,x,8.85,30,3.2,3.4,3.2,0x3c4748);light(x,6.6,31.12,1,1,.1)}
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2;tree(78+Math.cos(a)*10,32+Math.sin(a)*9.4,2.2)}
 for(let i=0;i<3;i++){let z=13+i*3;box(26,1.7,z,21,3.2,2.88,0x524c44);batch(cyl,mat,26,3.3,z,3.25,21,3.25,0x47494b,0,0,Math.PI/2);
 for(let x=16;x<37;x+=2)batch(cyl,mat,x,3.3,z,3.36,.18,3.36,0x716756,0,0,Math.PI/2)}
 box(26,2,20,20.8,4,2,0x817460);
 for(let x=16.5;x<36;x+=1.2)light(x,2.2,21.03,.68,2.45,.09,0xefaf66);
 for(let x of [16,26,36]){
 box(x,3.1,20,3.6,6.1,3.5,0x756953);batch(cone,mat,x,7.1,20,5,2.7,5,0x36393b);
 batch(cyl,lit,x,5,21.78,1.64,.09,1.64,0xffdb94,0,Math.PI/2);box(x,5.23,21.88,.085,.56,.11,dark);box(x+.19,5,21.88,.45,.085,.1,dark)
 }
 // Industrial waterfront, harbour piers, gantries and moored trawlers.
 function crane(x,z,sign){
  const c=0x5b4835;
  for(let dx of [-1,1])for(let dz of [-1,1])rod(x+dx*1.6,.1,z+dz*1.4,x+dx*.42,5.9,z+dz*.42,.29,c);
  box(x,5.9,z,3.6,.57,2.64,iron);box(x,7,z,1.7,1.92,1.76,c);light(x,7.42,z+.92,1.1,.54,.11);
  rod(x,7,z,x-1.6*sign,12,z,.22,c);
  for(let k of [-.35,.35])rod(x,7+k,z,x+sign*7,11+k,z,.2,c);
  for(let j=0;j<7;j++)rod(x+sign*j,7.4+j*.57,z,x+sign*(j+1),7.2+j*.57,z,.11,iron);
  rod(x-1.6*sign,12,z,x+sign*7,11,z,.067,iron);
  rod(x+sign*7,11,z,x+sign*7,4.6,z,.055,iron);box(x+sign*7,4.6,z,.42,.4,.48,iron);
  light(x-1.6*sign,12,z,.25,.3,.25,0xfe592f)
 }
 for(let x of [8,23,39,55,80,95,111,125,155]){
  const start=x<100?74:69;
  bank(x-1.5,x+1.5,start,start+6+rand()*7);lamp(x,start+5);
  for(let j=0;j<2;j++){let X=x+rand()*5-3,Z=start-1-j*1.65;box(X,.87,Z,3.42,1.5,1.5,pick([0x6a4836,0x665b43,0x454947,0x443938]))}
  if(x<=55||x===111)crane(x,start-1,x%2?1:-1)
 }
 function boat(x,z,s){
  batch(cone,mat,x+4.18*s,.33*s,z,2.68*s,1.95*s,2.68*s,0x765d46,0,0,-Math.PI/2);
  box(x,.02,z,7*s,1.35*s,2.47*s,0x403634);box(x,.63*s,z,7.2*s,.29*s,2.7*s,0xa18b69);
  box(x-1*s,1.4*s,z,2.6*s,1.48*s,2.1*s,0x95836b);box(x-1*s,2.19*s,z,2.85*s,.23*s,2.34*s,0x43403d);
  for(let j of [-1.76,-1,-.24])light(x+j*s,1.72*s,z+1.065*s,.52*s,.46*s,.056,0xf2be79);
  box(x+.88*s,2.62*s,z,.12,4.6*s,.12,iron);rod(x+.88*s,4.9*s,z,x+3.3*s,.88*s,z,.05,iron);light(x+.88*s,5*s,z,.16,.18,.16);
  halo(x-1,1.76*s,z+1.14*s,3*s);for(let n=0;n<23;n++)light(x-1.2+rand(),-.51,z+2+rand()*4,rand()*1.34,.04,.055,0x916d44)
 }
 for(const v of [[15,80,.97],[31,86,1.4],[47,79,.87],[63,88,1.13],[88,78,.97],[103,85,1.4],[118,75,.93],[137,92,1.46],[64,100,1.8]])boat(...v);
 for(let j=0;j<32;j++){const x=149-j*.51,z=69+j*.48;batch(orb,mat,x,-.3,z,3.6,1.72,3.4,0x514f49)}
 const lx=133,lz=84;
 batch(cyl,mat,lx,.38,lz,6.8,1.45,6.8,0x615c52);
 batch(taper,mat,lx,6.4,lz,3.15,10.6,3.15,0xc7b99f);
 for(let j=0;j<3;j++)batch(cyl,mat,lx,3.2+3.24*j,lz,3.1-j*.35,1.26,3.1-j*.35,0x813e31);
 batch(cyl,mat,lx,11.8,lz,3.13,.53,3.13,0x2a2926);batch(cyl,lit,lx,12.79,lz,1.94,1.65,1.94,0xffdc87);
 batch(cone,mat,lx,14.4,lz,3,1.8,3,0x57392f);halo(lx,13,lz,7);
 for(let k=0;k<36;k++)light(lx+rand()*1.4-.7,-.49,lz+2.7+rand()*10,rand()*2.2,.04,.075,pick([0xfac06f,0x846443,0xbc8a51]));
 // Quayside warehouses, track beds, ferry lights and reflections.
 for(let x of [98,107,117,127,137,147,157]){
   if(x===98)continue;
   box(x,1.04,67,7.8,2.08,3.54,0x735542);
   batch(roof,mat,x,2.08,67,3.9,1.12,8.05,0x343b3c,Math.PI/2);
   for(let j=-1;j<2;j++){box(x+j*2.35,.86,68.79,1.72,1.77,.12,0x373534);light(x+j*2.35,1.75,68.9,1.07,.27,.12,0xe6a45e)}
 }
 for(let z of [11.4,13.8,16.2]){for(let a of [-.38,.38])box(3,.23,z+a,37,.09,.08,0x938776);for(let x=-15;x<18;x+=.64)box(x,.2,z, .15,.07,1.34,0x241e1a)}
 for(let x of [6,14,26,34,40,52,63,74,89,109,115,126,133,145]){
   const z=x<100?75:70;
   for(let j=0;j<43;j++)light(x+rand()*1.7,-.53,z+rand()*rand()*10,.15+rand()*.84,.03,.046,pick([0x6b5843,0x956947,0x967043,0xc4955b]));
   lamp(x,z-.26)
 }
 for(let i=0;i<32;i++){
   const x=rand()*148,z=(i%2===0?43.4:51.6);tree(x,z,1.4+rand()*1.7)
 }
 for(const {geom,material,instances} of groups.values()){
  const mesh=new T.InstancedMesh(geom,material,instances.length);
  instances.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.set(c))});
  mesh.castShadow=material===mat;mesh.receiveShadow=material===mat;mesh.frustumCulled=false;scene.add(mesh)
 }
 const axis=new T.Vector3(),eye=new T.Vector3(),project=new T.Vector3();
 let prevW,prevH,lastFrame='';
 function draw(v,b){
  const w=v.clientWidth,h=v.clientHeight;if(!w||!h)return;
  if(renderer.domElement.parentNode!==v)v.prepend(renderer.domElement);
  if(w!==prevW||h!==prevH){renderer.setSize(w,h,false);prevW=w;prevH=h}
  const angle=orbit*Math.PI/180,elev=tilt*Math.PI/180;
  const scale=Math.min(Math.max(715,w)/159,Math.max(500,h)/91)*zoom;
  camera.left=-w/(2*scale);camera.right=-camera.left;camera.top=h/(2*scale);camera.bottom=-camera.top;
  scroll[0]=Math.max(-80*scale,Math.min(80*scale,scroll[0]));scroll[1]=Math.max(-50*scale,Math.min(50*scale,scroll[1]));
  const panX=-scroll[0]/scale,panZ=-scroll[1]/scale/Math.sin(elev);
  axis.set(75+Math.cos(angle)*panX+Math.sin(angle)*panZ,0,46-Math.sin(angle)*panX+Math.cos(angle)*panZ);
  eye.set(Math.sin(angle)*Math.cos(elev),Math.sin(elev),Math.cos(angle)*Math.cos(elev));
  camera.position.copy(axis).addScaledVector(eye,195);camera.lookAt(axis);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  const frameKey=[w,h,orbit,tilt,zoom,...scroll].join(',');
  if(lastFrame!==frameKey){renderer.render(scene,camera);lastFrame=frameKey}
  b.querySelectorAll('.smallpin').forEach(el=>{
   const loc=city[Number(el.dataset.id)];project.set(loc.x*1.5,4,loc.y).project(camera);
   el.style.left=(project.x+1)*w/2+'px';el.style.top=(1-project.y)*h/2+'px'
  });
  const taken=[];
  b.querySelectorAll('.marker').forEach((el,i)=>{
   let p=c.places[i];project.set(p[1]*1.5,3.5,p[2]).project(camera);
   let X=(project.x+1)*w/2,Y=(1-project.y)*h/2;
   const W=el.offsetWidth;
   let y=Y,dx=0;
   for(const [a,dy] of [[0,0],[0,62],[0,-62],[80,0],[-80,0],[44,56],[-44,56],[0,114]]){
    const cy=Y+dy,cx=X+a;
    if(cy>h-26||cy<30||taken.some(([xx,yy,sw])=>Math.abs(cx-xx)<(sw+W)*.5+2&&Math.abs(cy-yy)<65))continue;
    if(cy<84&&cx<338&&h>490)continue;
    dx=a;y=cy;break
   }
   taken.push([X+dx,y,W]);el.style.left=(X+dx)+'px';el.style.top=y+'px'
  });
  const compass=v.querySelector('.north svg');if(compass)compass.style.transform='rotate('+(-orbit)+'deg)'
 }
 return {draw,renderer}
}
function displayRelief(v,b){
 if(flat)return false;
 try{
  if(relief===undefined)relief=buildRelief();
  if(!relief){flat=true;v.querySelector('.view-controls')?.remove();return false;}
  v.classList.add('mode-3d');b.style.cssText='';relief.draw(v,b);return true
 }catch(err){console.warn('Резервная карта',err);relief=null;flat=true;v.classList.remove('mode-3d');v.querySelector('.relief')?.remove();v.querySelector('.view-controls')?.remove();return false}
}
function switchView(){flat=!flat;orbit=17;tilt=43;zoom=1;scroll=[0,0];showMap()}
function viewControls(){return '<div class="view-controls">'+btn('plane',flat?'3D':'2D','round','title="Сменить вид карты" aria-label="Сменить вид карты"')+(!flat?btn('left','↶','round rotate','title="Повернуть влево" aria-label="Повернуть влево"')+btn('north','<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 1L4 22l8-5 8 5z" fill="#c76a4b"/><path d="M12 1v16l8 5z" fill="#eee2c6"/></svg>','round north','title="На север" aria-label="На север"')+btn('right','↷','round rotate','title="Повернуть вправо" aria-label="Повернуть вправо"')+btn('pitch','<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 14l10-6 10 6-10 6zM8 6l4-4 4 4M8 21l4 2 4-2"/></svg>','round','title="Наклон камеры" aria-label="Наклон камеры"'):'')+'</div>'}


function townPoints(){
 if(!planFocus)return '';
 return city.filter(o=>Math.floor(o.id/8)!==current).map(o=>btn('city:'+o.id,'<span>'+o.name+'</span>','smallpin '+(cityDone(o)?'visited':''),'data-id="'+o.id+'" style="left:'+o.x+'%;top:'+o.y+'%" aria-label="'+o.name+'"')).join('')
}


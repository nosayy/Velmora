import {profiles,load,save} from './core/settings.js';
import {approachVelocity} from './core/movement.js';
import {findLedge,traversalPose,ladderNearby} from './core/traversal.js';
import {FixedClock} from './core/clock.js';
import {OrbitCamera} from './core/camera.js';
import {Input} from './core/input.js';
const status=document.querySelector('#status');
async function boot(){
 let THREE,R;
 try {THREE=await import('three');} catch(e){console.warn('Local Three.js unavailable; development CDN fallback',e);THREE=await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js');}
 try {({default:R}=await import('../vendor/rapier/rapier.mjs'));} catch(e){console.warn('Local Rapier unavailable; development CDN fallback',e);({default:R}=await import('https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.19.0/rapier.mjs'));}

 await R.init();
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));document.querySelector('#game').append(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x9eb8b0);scene.fog=new THREE.Fog(0x9eb8b0,25,90);
 const camera=new THREE.PerspectiveCamera(65,1,.1,120);
 scene.add(new THREE.HemisphereLight(0xffffff,0x536047,2));const sun=new THREE.DirectionalLight(0xffefd0,2);sun.position.set(8,15,5);scene.add(sun);
 const world=new R.World({x:0,y:-9.81,z:0});world.timestep=1/60;
 const ground=new THREE.Mesh(new THREE.BoxGeometry(80,1,80),new THREE.MeshStandardMaterial({color:0x536b42}));ground.position.y=-.5;scene.add(ground);world.createCollider(R.ColliderDesc.cuboid(40,.5,40).setTranslation(0,-.5,0));
 const body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(0,2,0).lockRotations());world.createCollider(R.ColliderDesc.capsule(.55,.35),body);
 const player=new THREE.Mesh(new THREE.CapsuleGeometry(.35,1.1),new THREE.MeshStandardMaterial({color:0xb89c70}));scene.add(player);
 for(let i=0;i<12;i++){const x=Math.sin(i*2.4)*12,z=Math.cos(i*2.4)*12;const m=new THREE.Mesh(new THREE.BoxGeometry(2,2,2),new THREE.MeshStandardMaterial({color:0x777b69}));m.position.set(x,1,z);scene.add(m);world.createCollider(R.ColliderDesc.cuboid(1,1,1).setTranslation(x,1,z));}
 function platform(x,y,z,w,h,d){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:0x8c8069}));mesh.position.set(x,y,z);scene.add(mesh);world.createCollider(R.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z));}
 for(let i=0;i<5;i++)platform(-7,.12*(i+1),-3-i*1.1,2,.24*(i+1),1.1);
 platform(6,.5,-5,3,1,3);platform(6,1,-9,3,2,3);
 const ladder={x:-5,z:7,bottom:.9,top:4.9};platform(-5,2,8.2,3,4,1.5);for(let i=0;i<10;i++){const rung=new THREE.Mesh(new THREE.BoxGeometry(1,.08,.12),new THREE.MeshStandardMaterial({color:0x9b7750}));rung.position.set(-5,.3+i*.4,7.3);scene.add(rung);}const orbit=new OrbitCamera(THREE,renderer.domElement);const input=new Input(),clock=new FixedClock();let prev=new THREE.Vector3(0,2,0),curr=prev.clone(),frames=0,last=performance.now(),mantle=null,climbing=false;
 function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}resize();window.addEventListener('resize',resize);
 const prefs=load(),profile=document.querySelector('#profile'),sensitivity=document.querySelector('#sensitivity');profile.value=prefs.profile;sensitivity.value=prefs.sensitivity;function apply(){renderer.setPixelRatio(Math.min(devicePixelRatio,profiles[profile.value]));orbit.sensitivity=Number(sensitivity.value);resize();}apply();for(const el of [profile,sensitivity])el.addEventListener('change',()=>{apply();document.querySelector('#save-status').textContent=save({profile:profile.value,sensitivity:Number(sensitivity.value)})?'Uložené':'Uloženie nedostupné';});
 document.addEventListener('visibilitychange',()=>{clock.reset();input.clear();});
 let lost=false;renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;status.textContent='Grafický kontext stratený';});renderer.domElement.addEventListener('webglcontextrestored',()=>{lost=false;clock.reset();});
 renderer.setAnimationLoop(now=>{if(lost||document.hidden)return;const a=clock.tick(now,()=>{prev.copy(curr);if(mantle){mantle.elapsed+=1/60;const p=traversalPose(mantle.start,mantle.end,mantle.elapsed/.45);const blocked=world.intersectionWithShape(p,{x:0,y:0,z:0,w:1},new R.Capsule(.55,.35),undefined,undefined,undefined,body);if(blocked){mantle=null;body.setGravityScale(1,true);world.step();curr.copy(body.translation());return;}body.setTranslation(p,true);body.setLinvel({x:0,y:0,z:0},true);world.step();curr.copy(body.translation());if(mantle.elapsed>=.45){mantle=null;body.setGravityScale(1,true);}return;}const raw=input.movement(),v=orbit.direction(raw.x,raw.z),y=body.linvel().y,speed=input.has('ShiftLeft')?6:4;const p0=body.translation();const groundHit=world.castRay(new R.Ray(p0,{x:0,y:-1,z:0}),.98,true,undefined,undefined,undefined,body);const jump=input.jump();if(climbing){if(jump||!ladderNearby(p0,ladder)){climbing=false;body.setGravityScale(1,true);body.setLinvel({x:0,y:0,z:-2},true);}else{const vy=-raw.z*2;body.setLinvel({x:0,y:vy,z:0},true);if((p0.y>=ladder.top&&vy>0)||(p0.y<=ladder.bottom&&vy<0)){climbing=false;body.setGravityScale(1,true);body.setLinvel({x:0,y:0,z:0},true);}world.step();curr.copy(body.translation());return;}}else if(jump&&ladderNearby(p0,ladder)){climbing=true;body.setGravityScale(0,true);body.setTranslation({x:ladder.x,y:p0.y,z:ladder.z},true);body.setLinvel({x:0,y:0,z:0},true);return;}const ledge=jump&&groundHit?findLedge(world,R,body,p0,v):null;if(ledge){mantle={start:{x:p0.x,y:p0.y,z:p0.z},end:ledge,elapsed:0};body.setGravityScale(0,true);body.setLinvel({x:0,y:0,z:0},true);return;}const planar=approachVelocity(body.linvel(),{x:v.x*speed,z:v.z*speed},groundHit?18:5,1/60);body.setLinvel({x:planar.x,y:jump&&groundHit&&Math.abs(y)<.5?5.2:y,z:planar.z},true);world.step();const p=body.translation();if(p.y< -10){body.setTranslation({x:0,y:2,z:0},true);body.setLinvel({x:0,y:0,z:0},true);}curr.copy(body.translation());});player.position.lerpVectors(prev,curr,a);orbit.update(camera,player.position,world,R,body);renderer.render(scene,camera);frames++;if(now-last>=1000){status.textContent='VELMORA | Foundation\nFPS: '+Math.round(frames*1000/(now-last))+' | '+renderer.info.render.calls+' draw calls';frames=0;last=now;}});
}
boot().catch(e=>{status.textContent='Inicializácia zlyhala: '+e.message+'\nSkontroluj pripojenie a dostupnosť knižníc v nasadení.';console.error(e);});

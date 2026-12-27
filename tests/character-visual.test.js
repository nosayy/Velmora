import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {animationState,CharacterMotion,characterJoints,createCharacterVisual} from '../src/core/character-visual.js';
const s={x:0,y:.9,z:0,mode:0,grounded:true,vy:0,water:null,traversal:null,crawlAxis:0};
test('animation state follows actual accepted stance, air, traversal and water',()=>{
 for(const [sample,speed,expected] of [[s,0,'idle'],[s,1,'walk'],[s,2.4,'jog'],[s,4.5,'run'],[{...s,mode:1},.8,'crouchWalk'],[{...s,mode:1,grounded:false},0,'crouchIdle'],[{...s,mode:2},0,'prone'],[{...s,mode:2},.6,'crawl'],[{...s,grounded:false,vy:3},3,'jump'],[{...s,grounded:false,vy:-2},3,'fall'],[{...s,traversal:'ladder'},0,'ladder'],[{...s,traversal:'hang'},0,'hang'],[{...s,traversal:'path'},0,'path'],[{...s,water:'dive'},0,'dive'],[{...s,water:'swim'},0,'swim']])assert.equal(animationState(sample,speed),expected);
});
test('blocked motion does not walk; displacement advances phase, reset does not teleport animation',()=>{
 const m=new CharacterMotion(s);m.step(s,1/60);assert.equal(m.state,'idle');
 m.step({...s,z:-.05},1/60);assert.equal(m.state,'jog');assert.ok(m.phase>0);
 m.step({...s,z:-.05},1/60);assert.equal(m.state,'idle');assert.equal(m.phase,0);
 m.reset({...s,x:300});assert.equal(m.speed,0);assert.equal(m.phase,0);
});
test('crawl visual axis matches accepted native axis even when direction changes',()=>{
 for(let i=0;i<8;i++){const a=i*Math.PI/8,p={...s,mode:2,crawlAxis:a};const m=new CharacterMotion(p);m.step({...p,x:.01*Math.cos(a),z:.01*Math.sin(a)},1/60);
 assert.equal(m.state,'crawl');assert.ok(Math.abs(Math.cos(m.yaw+a+Math.PI/2))>.999);
 m.step({...p,x:-.01*Math.cos(a),z:-.01*Math.sin(a)},1/60);assert.ok(Math.abs(Math.cos(m.yaw+a+Math.PI/2))>.999);}
});
test('all procedural poses deform a real weighted skin with finite vertices and bounded low stances',()=>{
 const visual=createCharacterVisual(T),mesh=visual.mesh,vertex=new T.Vector3(),bounds=new T.Box3();
 assert.ok(mesh.isSkinnedMesh);assert.equal(mesh.skeleton.bones.length,15);
 const weights=mesh.geometry.attributes.skinWeight,indices=mesh.geometry.attributes.skinIndex;
 for(let i=0;i<weights.count;i++){assert.ok(Math.abs(weights.getX(i)+weights.getY(i)+weights.getZ(i)+weights.getW(i)-1)<1e-6);assert.ok(indices.getX(i)<15&&indices.getY(i)<15);}
 const states=['idle','walk','jog','run','crouchIdle','crouchWalk','prone','crawl','jump','fall','ladder','hang','path','swim','dive'];
 for(const state of states){visual.reset();for(let i=0;i<12;i++){
  visual.update({x:1,y:2,z:3},{state,speed:1,yaw:.7,phase:i*Math.PI/6},1/60);
  visual.root.updateMatrixWorld(true);mesh.skeleton.update();bounds.makeEmpty();
  for(let j=0;j<mesh.geometry.attributes.position.count;j++){mesh.getVertexPosition(j,vertex);assert.ok([vertex.x,vertex.y,vertex.z].every(Number.isFinite));bounds.expandByPoint(vertex);}
  if(state==='prone'||state==='crawl'){assert.ok(bounds.max.y<=.31&&bounds.min.y>=-.31,state+' '+JSON.stringify(bounds));assert.ok(bounds.max.z<=.90&&bounds.min.z>=-.90,state+' '+JSON.stringify(bounds));}
  if(state.startsWith('crouch'))assert.ok(bounds.max.y<=.61&&bounds.min.y>=-.61,state+' '+JSON.stringify(bounds));
  assert.ok(visual.root.position.equals(new T.Vector3(1,2,3)));
 }}
 assert.equal(visual.root.children.length,1);assert.notDeepEqual(characterJoints('walk',0),characterJoints('walk',Math.PI/2));visual.dispose();
});
test('vault facing stays on the entry face through the entire native path',()=>{
 const site={id:'vault',kind:'vault',x:0,z:0,halfDepth:.4,height:.6};
 for(const side of [-1,1]){
  const m=new CharacterMotion({...s,z:side});
  for(let i=0;i<80;i++)m.step({...s,z:side*(1-i/40),traversal:'path',traversalSite:site},1/60);
  assert.equal(m.snapshot().face,side);
  assert.ok(Math.abs(Math.cos(m.yaw)-side)<.01);
 }
});
test('crawl contact points lower toward the floor; swimming head reaches the surface',()=>{
 const crawl=characterJoints('crawl',0),swim=characterJoints('swim',0),dive=characterJoints('dive',0);
 assert.ok(crawl.handL[1]<-.20&&crawl.footR[1]<-.20);
 assert.ok(swim.head[1]>.65&&dive.head[1]<.2);
});

test('moving surface swim tilts forward and raises feet relative to treading',()=>{
 const idle=characterJoints('swim',0,0),moving=characterJoints('swim',0,1.5);
 assert.ok(moving.head[2]<idle.head[2]);assert.ok(moving.footL[1]>idle.footL[1]);
 assert.ok(moving.pelvis[2]>idle.pelvis[2]);
});
test('jump and fall have distinct silhouettes',()=>{
 const jump=characterJoints('jump',0),fall=characterJoints('fall',0);
 assert.notEqual(jump.kneeL[1],jump.kneeR[1]);assert.ok(fall.handR[0]>jump.handR[0]);
});

test('external character switches visibility without changing physics transform',()=>{
 const visual=createCharacterVisual(T),scene=new T.Group();let resets=0,disposed=false;
 visual.attachAsset({scene,controller:{update:state=>state==='idle',reset:()=>resets++,dispose:()=>{disposed=true;}}});
 const p={x:2,y:3,z:4},m={state:'idle',speed:0,yaw:.5,phase:0};
 visual.update(p,m,1/60);assert.equal(scene.visible,true);assert.equal(visual.mesh.visible,false);
 visual.update(p,{...m,state:'swim'},1/60);assert.equal(scene.visible,false);assert.equal(visual.mesh.visible,true);assert.ok(resets>0);
 assert.deepEqual(visual.root.position.toArray(),[2,3,4]);
 visual.update(p,m,1/60);assert.equal(scene.visible,true);
 visual.dispose();assert.equal(disposed,true);assert.equal(scene.parent,null);
});

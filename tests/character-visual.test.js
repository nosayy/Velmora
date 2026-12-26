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
test('all procedural states update finite instancing transforms; stance envelope and reset',()=>{
 const visual=createCharacterVisual(T),mesh=visual.root.children[0],matrix=new T.Matrix4(),bounds=new T.Box3(),part=new T.Box3();
 mesh.geometry.computeBoundingBox();const states=['idle','walk','jog','run','crouchIdle','crouchWalk','prone','crawl','jump','fall','ladder','hang','path','swim','dive'];
 for(const state of states){visual.reset();for(let i=0;i<24;i++){visual.update({x:1,y:2,z:3},{state,speed:1,yaw:.7,phase:i*Math.PI/12},1/60);bounds.makeEmpty();for(let j=0;j<mesh.count;j++){mesh.getMatrixAt(j,matrix);assert.ok(matrix.elements.every(Number.isFinite));bounds.union(part.copy(mesh.geometry.boundingBox).applyMatrix4(matrix));}
 if(state==='prone'||state==='crawl'){assert.ok(bounds.max.y<=.30&&bounds.min.y>=-.30,JSON.stringify(bounds));assert.ok(bounds.max.z<=.86&&bounds.min.z>=-.86);}
 if(state.startsWith('crouch'))assert.ok(bounds.max.y<=.60&&bounds.min.y>=-.60);
 assert.ok(visual.root.position.equals(new T.Vector3(1,2,3)));}}
 assert.equal(visual.root.children.length,1);assert.notDeepEqual(characterJoints('walk',0),characterJoints('walk',Math.PI/2));visual.dispose();
});

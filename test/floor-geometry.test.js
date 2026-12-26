import test from 'node:test';
import assert from 'node:assert/strict';
import R from '@dimforge/rapier3d-compat';
import {KinematicMotion} from '../src/core/kinematic-motion.js';
import {createGroundController} from '../src/core/ground-controller.js';
await R.init();
// Compare alternative collision geometry without modifying production terrain.
for(const extent of [10,30])for(const thickness of [.2,1,2,4])for(const angle of [0,45,90])test(`floor geometry ${extent} ${thickness} ${angle}`,()=>{const world=new R.World({x:0,y:-9.81,z:0});try{world.createCollider(R.ColliderDesc.cuboid(extent,thickness/2,extent).setTranslation(0,-thickness/2,0));const body=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0,1.5,0));const collider=world.createCollider(R.ColliderDesc.capsule(.55,.35),body);const motion=new KinematicMotion(createGroundController(world),body,collider,{stepProbe:()=>false});for(let i=0;i<120;i++){motion.step({x:0,z:0},false);world.step();}let min=body.translation().y,max=min;const a=angle*Math.PI/180;for(let i=0;i<120;i++){motion.step({x:1.6*Math.cos(a),z:1.6*Math.sin(a)},false);world.step();min=Math.min(min,body.translation().y);max=Math.max(max,body.translation().y);}const detail=JSON.stringify({extent,thickness,angle,min,max});console.log('floor geometry',detail);assert.ok(min>=.89&&max<=.95,detail);}finally{world.free();}});

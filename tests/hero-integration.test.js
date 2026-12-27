import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {loadCharacterAsset} from '../src/core/character-asset.js';
import {createCharacterVisual} from '../src/core/character-visual.js';

test('production heroine imports, stays the same skin in every game state and has bounded low poses',async()=>{
 // Node can validate the actual skin and animation without a DOM image decoder.
 globalThis.self=globalThis;
 globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
 const manifest=JSON.parse(await readFile(new URL('../src/assets/characters/manifest.json',import.meta.url)));
 const raw=gunzipSync(await readFile(new URL('../assets/characters/hero.glb.gz',import.meta.url)));
 const gltf=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
 const asset=await loadCharacterAsset(T,{loadAsync:async()=>gltf},'hero.glb',manifest.clips,manifest.alignment);
 const visual=createCharacterVisual(T);visual.attachAsset(asset);
 let mesh;gltf.scene.traverse(n=>{if(n.isSkinnedMesh)mesh=n;});
 assert.equal(mesh.skeleton.bones.length,24);
 const root={x:0,y:0,z:0},v=new T.Vector3(),hand=new T.Vector3(),hip=new T.Vector3();
 for(const state of Object.keys(manifest.clips)){
  const input=state==='swimIdle'?'swim':state;
  visual.reset();
  for(let i=0;i<36;i++){
   visual.update(root,{state:input,speed:state==='swimIdle'?0:1.6,yaw:0,phase:i*Math.PI/18},1/30);
   visual.root.updateMatrixWorld(true);mesh.skeleton.update();
   assert.equal(asset.scene.visible,true,state);assert.equal(visual.mesh.visible,false,state);
   assert.deepEqual(visual.root.position.toArray(),[0,0,0]);
   for(const bone of mesh.skeleton.bones)assert.ok(bone.matrixWorld.elements.every(Number.isFinite),state);
   if(['idle','walk','jog','run','crouchIdle','crouchWalk'].includes(state)){
    mesh.skeleton.getBoneByName('Hips').getWorldPosition(hip);
    for(const [side,sign] of [['Left',-1],['Right',1]]){
     mesh.skeleton.getBoneByName(side+'Hand').getWorldPosition(hand);
     assert.ok((hand.x-hip.x)*sign>.07,state+' '+side+' hand crossed torso');
    }
   }
   if(['crawl','prone','crouchIdle','crouchWalk'].includes(state)){
    for(let j=0;j<mesh.geometry.attributes.position.count;j+=227){
     mesh.getVertexPosition(j,v);mesh.localToWorld(v);
     const half=state.startsWith('crouch')?.6:.3;
     assert.ok(v.y>=-half-.08&&v.y<=half+.08,state+' vertical envelope '+v.y);
    }
   }
  }
 }
 visual.dispose();
});

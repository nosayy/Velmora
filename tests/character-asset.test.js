import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createClipController} from '../src/core/character-clips.js';
import {tryCharacterAsset} from '../src/core/character-asset.js';
function fixture(){
 const scene=new T.Group(),bone=new T.Bone();bone.name='Hip';
 const mesh=new T.SkinnedMesh(new T.BufferGeometry(),new T.MeshBasicMaterial());
 mesh.add(bone);mesh.bind(new T.Skeleton([bone]));scene.add(mesh);
 const clips=['Idle','Walk'].map(name=>new T.AnimationClip(name,1,[new T.QuaternionKeyframeTrack('Hip.quaternion',[0,1],[0,0,0,1,0,0,0,1])]));
 return {scene,clips};
}
test('skeletal controller plays mapped states and rejects unknown states',()=>{
 const {scene,clips}=fixture();
 const c=createClipController(T,scene,clips,{idle:'Idle',walk:'Walk'});
 assert.equal(c.update('idle',.016),true);
 assert.equal(c.update('walk',.016),true);
 assert.equal(c.update('swim',.016),false);
 c.reset();assert.equal(c.update('idle',.016),true);c.dispose();
});
test('rejects missing clips and unskinned assets',()=>{
 const {scene,clips}=fixture();
 assert.throws(()=>createClipController(T,scene,clips,{idle:'Missing'}),/Missing/);
 assert.throws(()=>createClipController(T,new T.Group(),clips,{idle:'Idle'}),/skinned/);
});
test('GLB loader returns fallback result on load failure',async()=>{
 const result=await tryCharacterAsset(T,{loadAsync:async()=>{throw new Error('offline');}},'hero.glb',{idle:'Idle'});
 assert.equal(result.asset,null);assert.equal(result.error,'offline');
});
test('GLB loader accepts a mapped skeletal asset',async()=>{
 const {scene,clips}=fixture();
 const result=await tryCharacterAsset(T,{loadAsync:async()=>({scene,animations:clips})},'hero.glb',{idle:'Idle'});
 assert.equal(result.error,null);assert.equal(result.asset.scene.children[0],scene);result.asset.controller.dispose();
});

test('rejects horizontal animated translation before playback',()=>{
 const {scene}=fixture();
 const clip=new T.AnimationClip('Idle',1,[new T.VectorKeyframeTrack('Hip.position',[0,1],[0,0,0,1,0,0])]);
 assert.throws(()=>createClipController(T,scene,[clip],{idle:'Idle'}),/in-place conversion/);
});

test('alignment wrapper preserves skeletal scene and applies explicit transform',async()=>{
 const {scene,clips}=fixture(),loader={loadAsync:async()=>({scene,animations:clips})};
 const result=await tryCharacterAsset(T,loader,'hero.glb',{idle:'Idle'},{scale:.5,yaw:Math.PI,offsetY:-.9});
 assert.equal(result.error,null);assert.equal(result.asset.scene.scale.x,.5);assert.equal(result.asset.scene.rotation.y,Math.PI);assert.equal(result.asset.scene.position.y,-.9);result.asset.controller.dispose();
 const invalid=await tryCharacterAsset(T,loader,'hero.glb',{idle:'Idle'},{scale:0});assert.equal(invalid.asset,null);
});

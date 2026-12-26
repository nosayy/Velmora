import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {exportCharacter,CLIP_STATES} from '../scripts/export-character.mjs';
test('original skinned GLB export round-trips with 15 named playable clips',async()=>{
 const data=await exportCharacter();
 assert.ok(data.byteLength>1000&&data.byteLength<1_000_000);
 assert.equal(new DataView(data).getUint32(0,true),0x46546c67);
 if(!globalThis.ProgressEvent)globalThis.ProgressEvent=class extends Event{constructor(type,props){super(type);Object.assign(this,props);}};
 const gltf=await new GLTFLoader().parseAsync(data,'');
 assert.deepEqual(gltf.animations.map(a=>a.name).sort(),[...CLIP_STATES].sort());
 let mesh;gltf.scene.traverse(obj=>{if(obj.isSkinnedMesh)mesh=obj;});assert.ok(mesh);assert.equal(mesh.skeleton.bones.length,15);
 const mixer=new T.AnimationMixer(gltf.scene),bone=mesh.skeleton.bones.find(b=>b.name==='elbowL'),initial=bone.quaternion.clone();
 mixer.clipAction(gltf.animations.find(a=>a.name==='run')).play();mixer.update(.1);
 assert.ok(bone.quaternion.angleTo(initial)>.01);
 mixer.stopAllAction();
});

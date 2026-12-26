// Reproducible, original procedural asset pipeline. Node-only exporter.
import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {mkdir,writeFile} from 'node:fs/promises';
import {dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createCharacterRig} from '../src/core/character-rig.js';
import {characterJoints} from '../src/core/character-visual.js';

export const CLIP_STATES=Object.freeze(['idle','walk','jog','run','jump','fall','crouchIdle','crouchWalk','prone','crawl','hang','ladder','path','swim','dive']);
const TIME={idle:1.6,walk:.85,jog:.6,run:.45,jump:.45,fall:.45,crouchIdle:1.6,crouchWalk:.9,prone:1.6,crawl:1.2,hang:1.6,ladder:1.1,path:.7,swim:1.2,dive:1.2};
// Browser FileReader is used by GLTFExporter; use the standard Blob API in Node.
function installFileReader(){
 if(globalThis.FileReader)return;
 globalThis.FileReader=class{
  readAsArrayBuffer(blob){blob.arrayBuffer().then(result=>{this.result=result;this.onloadend?.();},error=>{this.error=error;this.onerror?.(error);});}
  readAsDataURL(blob){blob.arrayBuffer().then(bytes=>{this.result='data:'+blob.type+';base64,'+Buffer.from(bytes).toString('base64');this.onloadend?.();},error=>{this.error=error;this.onerror?.(error);});}
 };
}
export function generateClips(rig){
 const bones=rig.mesh.skeleton.bones;
 return CLIP_STATES.map(state=>{
  const duration=TIME[state],steps=12,times=[],positions=bones.map(()=>[]),rotations=bones.map(()=>[]);
  for(let i=0;i<=steps;i++){
   times.push(duration*i/steps);rig.apply(characterJoints(state,2*Math.PI*i/steps));
   bones.forEach((b,j)=>{positions[j].push(...b.position.toArray());const q=b.quaternion.toArray(),previous=rotations[j].slice(-4);if(previous.length&&q.reduce((sum,v,k)=>sum+v*previous[k],0)<0)q.forEach((v,k)=>q[k]=-v);rotations[j].push(...q);});
  }
  return new T.AnimationClip(state,duration,bones.flatMap((b,i)=>[new T.VectorKeyframeTrack(b.name+'.position',times,positions[i]),new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,rotations[i])]));
 });
}
export async function exportCharacter(){
 installFileReader();const rest=characterJoints('idle',0),rig=createCharacterRig(T,rest);
 try{
  const clips=generateClips(rig);rig.apply(rest);rig.root.updateMatrixWorld(true);
  return await new GLTFExporter().parseAsync(rig.root,{binary:true,animations:clips,onlyVisible:false});
 }finally{rig.dispose();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const path=process.argv[2]??'dist/assets/characters/greybox.glb';const data=await exportCharacter();
 await mkdir(dirname(path),{recursive:true});await writeFile(path,Buffer.from(data));console.log('Exported original greybox GLB:',path,data.byteLength,'bytes');
}

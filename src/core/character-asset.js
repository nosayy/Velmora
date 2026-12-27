import {createClipController} from './character-clips.js';
export async function loadCharacterAsset(T, loader, url, mapping){
 let gltf;
 try{
  gltf=await loader.loadAsync(url);
  const scene=gltf.scene;
  const controller=createClipController(T,scene,gltf.animations,mapping);
  return {scene,controller};
 }catch(error){
  if(gltf?.scene)gltf.scene.traverse(n=>{n.geometry?.dispose();for(const m of (Array.isArray(n.material)?n.material:[n.material]))m?.dispose();});
  throw error;
 }
}
export async function tryCharacterAsset(T,loader,url,mapping){
 try{return {asset:await loadCharacterAsset(T,loader,url,mapping),error:null};}
 catch(error){return {asset:null,error:String(error?.message??error)};}
}

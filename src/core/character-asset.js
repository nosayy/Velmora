import {createClipController} from './character-clips.js';
export async function loadCharacterAsset(T, loader, url, mapping, alignment={}){
 let gltf;
 try{
  gltf=await loader.loadAsync(url);
  const scene=gltf.scene;
  const {scale=1,yaw=0,offsetY=0}=alignment;
  if(![scale,yaw,offsetY].every(Number.isFinite)||scale<=0)throw new Error('Invalid character alignment');
  const wrapper=new T.Group();wrapper.scale.setScalar(scale);wrapper.rotation.y=yaw;wrapper.position.y=offsetY;wrapper.add(scene);
  const controller=createClipController(T,scene,gltf.animations,mapping);
  return {scene:wrapper,controller};
 }catch(error){
  if(gltf?.scene)gltf.scene.traverse(n=>{n.geometry?.dispose();for(const m of (Array.isArray(n.material)?n.material:[n.material]))m?.dispose();});
  throw error;
 }
}
export async function tryCharacterAsset(T,loader,url,mapping,alignment={}){
 try{return {asset:await loadCharacterAsset(T,loader,url,mapping,alignment),error:null};}
 catch(error){return {asset:null,error:String(error?.message??error)};}
}

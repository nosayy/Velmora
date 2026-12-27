// Render-only animation controller. Physics owns the world transform.
export function createClipController(T, scene, clips, mapping) {
 if (!scene || !Array.isArray(clips) || !mapping) throw new Error('Invalid character asset');
 let skinned=false;
 const roots=new Set([scene.name,scene.uuid]);
 scene.traverse(node=>{if(node.isSkinnedMesh && node.skeleton?.bones.length){skinned=true;for(const bone of node.skeleton.bones){if(!node.skeleton.bones.includes(bone.parent)){roots.add(bone.name);roots.add(bone.uuid);}}}});
 if(!skinned) throw new Error('Character requires a skinned mesh');
 const mixer=new T.AnimationMixer(scene), actions=new Map();
 for(const [state,name] of Object.entries(mapping)){
  const clip=clips.find(c=>c.name===name);
  if(!clip || !Number.isFinite(clip.duration) || clip.duration<=0) throw new Error('Missing or invalid clip: '+name);
  if(clip.tracks.some(t=>!Array.from(t.values).every(Number.isFinite))) throw new Error('Invalid animation values: '+name);
  // Reject horizontal translation on skeletal roots: in-place contract.
  // Vertical motion and rotations remain available for skeletal poses.
  for(const track of clip.tracks){
   if(!track.name.endsWith('.position'))continue;
   const target=T.PropertyBinding.parseTrackName(track.name);
   const name=target.objectName==='bones'?target.objectIndex:target.nodeName;
   if(!roots.has(name) && name!==undefined && name!=='')continue;
   const stride=track.getValueSize();
   if(stride!==3)throw new Error('Unsupported position track: '+track.name);
   for(let i=3;i<track.values.length;i+=3){
    if(Math.abs(track.values[i]-track.values[0])>.001 || Math.abs(track.values[i+2]-track.values[2])>.001)
     throw new Error('Horizontal translation requires in-place conversion: '+track.name);
   }
  }
  const action=mixer.clipAction(clip);
  if(['jump','path'].includes(state)){action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;}
  actions.set(state,action);
 }
 if(!actions.has('idle')) throw new Error('Idle clip required');
 let current=null;
 return {
  update(state,dt,speed=1,{snap=false,phase=null}={}){
   const next=actions.get(state);
   if(!next)return false;
   if(next!==current){
    next.reset().setEffectiveWeight(1).play();
    if(current){if(snap)current.stop();else current.crossFadeTo(next,.18,false);}
    current=next;
   }
   next.setEffectiveTimeScale(phase!==null?0:Number.isFinite(speed)?Math.max(0,Math.min(3,speed)):1);
   if(phase!==null&&Number.isFinite(phase))next.time=((phase%(2*Math.PI)+2*Math.PI)%(2*Math.PI))/(2*Math.PI)*next.getClip().duration;
   mixer.update(Number.isFinite(dt)?Math.max(0,Math.min(.1,dt)):0);
   return true;
  },
  reset(){mixer.stopAllAction();current=null;},
  dispose(){mixer.stopAllAction();mixer.uncacheRoot(scene);}
 };
}


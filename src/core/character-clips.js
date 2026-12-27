// Render-only animation controller. Physics owns the world transform.
export function createClipController(T, scene, clips, mapping, {nativeGait=null}={}) {
 if (!scene || !Array.isArray(clips) || !mapping) throw new Error('Invalid character asset');
 let skinned=false;
 const roots=new Set([scene.name,scene.uuid]),rootBones=new Set();
 scene.traverse(node=>{if(node.isSkinnedMesh && node.skeleton?.bones.length){
  skinned=true;
  for(const bone of node.skeleton.bones)if(!node.skeleton.bones.includes(bone.parent)){
   rootBones.add(bone);
   for(let p=bone;p;p=p.parent){roots.add(p.name);roots.add(p.uuid);if(p===scene)break;}
  }
 }});
 if(!skinned) throw new Error('Character requires a skinned mesh');
 scene.updateWorldMatrix(true,true);
 const mixer=new T.AnimationMixer(scene), actions=new Map();
 for(const [state,name] of Object.entries(mapping)){
  const clip=clips.find(c=>c.name===name);
  if(!clip || !Number.isFinite(clip.duration) || clip.duration<=0) throw new Error('Missing or invalid clip: '+name);
  if(clip.tracks.some(t=>!Array.from(t.values).every(Number.isFinite))) throw new Error('Invalid animation values: '+name);
  for(const track of clip.tracks){
   if(!track.name.endsWith('.position'))continue;
   const target=T.PropertyBinding.parseTrackName(track.name);
   const name=target.objectName==='bones'?target.objectIndex:target.nodeName;
   if(!roots.has(name) && name!==undefined && name!=='')continue;
   if(track.getValueSize()!==3)throw new Error('Unsupported position track: '+track.name);
   // Exact native walk/run have centimetre-scale cyclical hip sway, not locomotion.
   // Only the configured skeletal pelvis may use this measured exception; neither
   // the scene nor armature may translate horizontally.
   const node=[...rootBones].find(b=>b.name===name||b.uuid===name);
   const allow=!!(nativeGait && ['walk','run'].includes(state) && node?.name===nativeGait.pelvis);
   if(allow){
    const origin=node.getWorldPosition(new T.Vector3()),sample=new T.Vector3(),first=new T.Vector3();
    const parent=node.parent;
    for(let i=0;i<track.values.length;i+=3){
     sample.fromArray(track.values,i);if(parent)parent.localToWorld(sample);
     if(i===0)first.copy(sample);
     if(Math.hypot(sample.x-origin.x,sample.z-origin.z)>.10 ||
       (i===track.values.length-3&&Math.hypot(sample.x-first.x,sample.z-first.z)>.025))
      throw new Error('Native pelvis motion exceeds visual sway contract: '+track.name);
    }
   }else for(let i=3;i<track.values.length;i+=3){
    if(Math.abs(track.values[i]-track.values[0])>.001 || Math.abs(track.values[i+2]-track.values[2])>.001)
     throw new Error('Horizontal translation requires in-place conversion: '+track.name);
   }
  }
  const action=mixer.clipAction(clip);
  if(['jump','path'].includes(state)){action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;}
  actions.set(state,action);
 }
 if(!actions.has('idle')) throw new Error('Idle clip required');
 const active=new Map();
 const normalizePhase=p=>((p%(2*Math.PI)+2*Math.PI)%(2*Math.PI))/(2*Math.PI);
 return {
  update(state,dt,speed=1,{snap=false,phase=null,weights=null,phaseOffsets={}}={}){
   if(!actions.has(state))return false;
   const delta=Number.isFinite(dt)?Math.max(0,Math.min(.1,dt)):0;
   const desired=weights??{[state]:1};
   let sum=0;
   for(const [key,value] of Object.entries(desired)){
    if(!actions.has(key)||!Number.isFinite(value)||value<0)throw new Error('Invalid animation blend');
    sum+=value;
   }
   if(sum<=0)throw new Error('Empty animation blend');
   const alpha=snap||!active.size?1:1-Math.exp(-delta/.075);
   const keys=new Set([...active.keys(),...Object.keys(desired)]);
   for(const key of keys){
    const action=actions.get(key);
    const previous=active.get(key)??0,target=(desired[key]??0)/sum;
    const weight=previous+(target-previous)*alpha;
    if(weight<.001&&target===0){action.stop();active.delete(key);continue;}
    if(!active.has(key))action.reset().play();
    active.set(key,weight);
    if(target>0){
     const phaseDriven=Number.isFinite(phase)&&(!weights||key==='walk'||key==='run');
     action.setEffectiveTimeScale(phaseDriven?0:Number.isFinite(speed)?Math.max(0,Math.min(3,speed)):1);
     if(phaseDriven)action.time=normalizePhase(phase+(phaseOffsets[key]??0))*action.getClip().duration;
    }
   }
   const total=[...active.values()].reduce((a,b)=>a+b,0);
   for(const [key,weight] of active)actions.get(key).setEffectiveWeight(weight/total);
   mixer.update(delta);
   return true;
  },
  reset(){mixer.stopAllAction();active.clear();},
  dispose(){mixer.stopAllAction();active.clear();mixer.uncacheRoot(scene);}
 };
}

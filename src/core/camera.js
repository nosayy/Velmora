// Greybox camera: orbit with immediate collision contraction and eased recovery.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export class OrbitCamera {
 constructor(){this.reset();}
 reset(){this.yaw=0;this.pitch=.45;this.distance=5.55;}
 drag(dx,dy){this.yaw=(this.yaw-dx*.008)%(2*Math.PI);this.pitch=clamp(this.pitch+dy*.006,-.18,1.05);}
 solve(focus,dt,probe){
  const length=5.55,c=Math.cos(this.pitch),dir={x:Math.sin(this.yaw)*c,y:Math.sin(this.pitch),z:Math.cos(this.yaw)*c};
  const delta={x:dir.x*length,y:dir.y*length,z:dir.z*length};
  const fraction=probe(focus,delta);
  const limit=Number.isFinite(fraction)?clamp(fraction*length-.035,0,length):length;
  const alpha=1-Math.exp(-7*clamp(dt,0,.1));
  this.distance=Math.min(limit,this.distance+(limit-this.distance)*alpha);
  return {x:focus.x+dir.x*this.distance,y:focus.y+dir.y*this.distance,z:focus.z+dir.z*this.distance,
   aim:{x:focus.x-dir.x,y:focus.y-dir.y,z:focus.z-dir.z},distance:this.distance,hidePlayer:this.distance<.65};
 }
}
// Native Jolt sphere sweep against actual static and dynamic bodies. No player
// filter is required for the current CharacterVirtual (no inner rigid body).
// Reuse query inputs and collector; rebuild the cast (it caches bounds).
export class JoltCameraProbe {
 constructor(J,physics,filters,radius=.20){
  this.J=J;this.query=physics.GetNarrowPhaseQuery();this.filters=filters.slice(0,4);
  this.shape=new J.SphereShape(radius);this.shape.AddRef();
  this.scale=new J.Vec3(1,1,1);this.origin=new J.RVec3(0,0,0);this.direction=new J.Vec3(0,0,0);
  const matrix=new J.RMat44();this.matrix=matrix.sIdentity();J.destroy(matrix);
  this.settings=new J.ShapeCastSettings();this.collector=new J.CastShapeClosestHitCollisionCollector();
 }
 fraction(origin,delta){
  this.origin.Set(origin.x,origin.y,origin.z);this.direction.Set(delta.x,delta.y,delta.z);
  this.matrix.SetTranslation(this.origin);const cast=new this.J.RShapeCast(this.shape,this.scale,this.matrix,this.direction);
  try{this.collector.Reset();this.query.CastShape(cast,this.settings,this.origin,this.collector,...this.filters);
  return this.collector.HadHit()?this.collector.mHit.mFraction:Infinity;}finally{this.J.destroy(cast);}
 }
 dispose(){const J=this.J;for(const x of [this.collector,this.settings,this.matrix,this.origin,this.direction,this.scale])J.destroy(x);this.shape.Release();}
}
// A render-only sample pair. Discrete shape/heading changes and reset snap;
// interpolating across a body expansion could render through a ceiling.
export class RenderTrack {
 constructor(sample){this.reset(sample);}
 reset(sample){this.previous=this.current={...sample};}
 record(sample){this.previous=this.current;this.current={...sample};if(this.previous.pose!==this.current.pose)this.previous=this.current;}
 sample(alpha){const a=clamp(alpha,0,1),p=this.previous,c=this.current;return {x:p.x+(c.x-p.x)*a,y:p.y+(c.y-p.y)*a,z:p.z+(c.z-p.z)*a,pose:c.pose};}
}
// Independent single-pointer ownership for movement and camera.
export class PointerOwner {
 constructor(){this.id=null;}
 begin(id){if(this.id!==null)return false;this.id=id;return true;}
 owns(id){return this.id===id;}
 end(id){if(!this.owns(id))return false;this.clear();return true;}
 clear(){this.id=null;}
}

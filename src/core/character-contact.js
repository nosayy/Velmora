// Presentation-only contact queries. No change to CharacterVirtual, velocity or collision.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export class JoltFootProbe {
 constructor(J,physics,filters){
  this.J=J;this.query=physics.GetNarrowPhaseQuery();this.filters=filters.slice(0,4);
  this.origin=new J.RVec3(0,0,0);this.direction=new J.Vec3(0,-.52,0);
  this.ray=new J.RRayCast(this.origin,this.direction);this.settings=new J.RayCastSettings();this.collector=new J.CastRayClosestHitCollisionCollector();
 }
 height(x,y,z){
  this.origin.Set(x,y,z);this.ray.mOrigin=this.origin;this.collector.Reset();
  this.query.CastRay(this.ray,this.settings,this.collector,...this.filters);
  if(!this.collector.HadHit())return null;
  const f=this.collector.mHit.mFraction;
  // A ray starting inside a body is not a valid contact surface.
  return f>1e-4&&f<=1?y-.52*f:null;
 }
 dispose(){const J=this.J;for(const x of [this.collector,this.settings,this.ray,this.origin,this.direction])J.destroy(x);}
}
const groundStates=new Set(['idle','walk','jog','run','crouchIdle','crouchWalk']);
const worldPoint=(p,yaw,v)=>[p.x+v[0]*Math.cos(yaw)+v[2]*Math.sin(yaw),p.y+v[1],p.z-v[0]*Math.sin(yaw)+v[2]*Math.cos(yaw)];
const localPoint=(p,yaw,v)=>{const x=v[0]-p.x,z=v[2]-p.z;return [x*Math.cos(yaw)-z*Math.sin(yaw),v[1]-p.y,x*Math.sin(yaw)+z*Math.cos(yaw)];};
// Two-link analytical bend: clamp unreachable targets to existing lengths;
// bend toward the authored knee/elbow pole rather than flipping arbitrarily.
export function solveLimb(start,mid,end,target){
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),len=a=>Math.hypot(...a),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
 const upper=len(sub(mid,start)),lower=len(sub(end,mid));if(upper<1e-5||lower<1e-5)return null;
 const direction=sub(target,start),distance=len(direction);if(distance<1e-5)return null;
 const axis=direction.map(v=>v/distance),reach=clamp(distance,Math.abs(upper-lower)+.0001,upper+lower-.0001);
 let pole=sub(mid,start);const along=dot(pole,axis);pole=pole.map((v,i)=>v-along*axis[i]);
 if(len(pole)<1e-5){pole=Math.abs(axis[2])<.9?[0,0,-1]:[0,1,0];const a=dot(pole,axis);pole=pole.map((v,i)=>v-a*axis[i]);}
 const k=len(pole);pole=pole.map(v=>v/k);
 const x=(upper*upper-lower*lower+reach*reach)/(2*reach),h=Math.sqrt(Math.max(0,upper*upper-x*x));
 return {mid:start.map((v,i)=>v+axis[i]*x+pole[i]*h),end:start.map((v,i)=>v+axis[i]*reach)};
}
export class CharacterContacts {
 constructor(probe){this.probe=probe;this.reset();}
 reset(){this.offsets={L:0,R:0};this.count=0;}
 apply(q,p,m,dt,site){
  this.count=0;
  if(groundStates.has(m.state)&&m.grounded!==false){
   const h=m.state.startsWith('crouch')?.6:.9;
   for(const s of ['L','R']){
    const foot=q['foot'+s],w=worldPoint(p,m.yaw,foot),surface=this.probe(w[0],p.y-h+.26,w[2]);
    // Do not pull a swinging foot down. Correct its floor only when planted,
    // or when it would visibly penetrate it.
    const delta=surface===null?0:surface+.065-w[1],planted=foot[1]<-h+.12;
    const target=surface===null||!Number.isFinite(delta)?0:clamp(planted?delta:Math.max(0,delta),-.12,.16);
    const alpha=1-Math.exp(-24*clamp(dt,0,.1));
    this.offsets[s]+=(target-this.offsets[s])*alpha;
    if(surface!==null&&Number.isFinite(delta)&&Math.abs(delta)<.2)this.count++;
    const solved=solveLimb(q['hip'+s],q['knee'+s],foot,[foot[0],foot[1]+this.offsets[s],foot[2]]);
    if(solved){q['knee'+s]=solved.mid;q['foot'+s]=solved.end;}
   }
  }else{
   this.offsets.L=this.offsets.R=0;
   if(site&&(m.state==='ladder'||m.state==='hang')){
    for(const [s,k] of [['L',-1],['R',1]]){
     const hand=q['hand'+s],w=worldPoint(p,m.yaw,hand);
     const y=m.state==='ladder'?clamp(.22+Math.round((w[1]-.22)/.28)*.28,.22,2.74):site.height;
     const target=localPoint(p,m.yaw,[site.x+k*.19,y,site.z+site.halfDepth+.07]);
     if(Math.hypot(...target.map((v,i)=>v-hand[i]))>.48)continue;
     const solved=solveLimb(q['shoulder'+s],q['elbow'+s],hand,target);
     if(solved){q['elbow'+s]=solved.mid;q['hand'+s]=solved.end;this.count++;}
    }
   }
  }
  return q;
 }
}

import {isPlantPhase} from './character-gait.js?v=119';
// Presentation-only contact queries. No change to CharacterVirtual, velocity or collision.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export class JoltFootProbe {
 constructor(J,physics,filters,range=.52){
  this.J=J;this.range=range;this.query=physics.GetNarrowPhaseQuery();this.filters=filters.slice(0,4);
  this.origin=new J.RVec3(0,0,0);this.direction=new J.Vec3(0,-range,0);
  this.ray=new J.RRayCast(this.origin,this.direction);this.settings=new J.RayCastSettings();this.collector=new J.CastRayClosestHitCollisionCollector();
 }
 height(x,y,z){
  this.origin.Set(x,y,z);this.ray.mOrigin=this.origin;this.collector.Reset();
  this.query.CastRay(this.ray,this.settings,this.collector,...this.filters);
  if(!this.collector.HadHit())return null;
  const f=this.collector.mHit.mFraction;
  // A ray starting inside a body is not a valid contact surface.
  return f>1e-4&&f<=1?y-this.range*f:null;
 }
 dispose(){const J=this.J;for(const x of [this.collector,this.settings,this.ray,this.origin,this.direction])J.destroy(x);}
}
const groundStates=new Set(['idle','walk','jog','run','crouchIdle','crouchWalk']);
const worldPoint=(p,yaw,v)=>[p.x+v[0]*Math.cos(yaw)+v[2]*Math.sin(yaw),p.y+v[1],p.z-v[0]*Math.sin(yaw)+v[2]*Math.cos(yaw)];
const localPoint=(p,yaw,v)=>{const x=v[0]-p.x,z=v[2]-p.z;return [x*Math.cos(yaw)-z*Math.sin(yaw),v[1]-p.y,x*Math.sin(yaw)+z*Math.cos(yaw)];};
// Two-link analytical bend: clamp unreachable targets to existing lengths;
// bend toward the authored knee/elbow pole rather than flipping arbitrarily.
export function solveLimb(start,mid,end,target,lengths){
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),len=a=>Math.hypot(...a),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
 const upper=lengths?.[0]??len(sub(mid,start)),lower=lengths?.[1]??len(sub(end,mid));if(!Number.isFinite(upper)||!Number.isFinite(lower)||upper<1e-5||lower<1e-5)return null;
 const direction=sub(target,start),distance=len(direction);if(!Number.isFinite(distance)||distance<1e-5)return null;
 const axis=direction.map(v=>v/distance),reach=clamp(distance,Math.abs(upper-lower)+.0001,upper+lower-.0001);
 let pole=sub(mid,start);const along=dot(pole,axis);pole=pole.map((v,i)=>v-along*axis[i]);
 if(len(pole)<1e-5){pole=Math.abs(axis[2])<.9?[0,0,-1]:[0,1,0];const a=dot(pole,axis);pole=pole.map((v,i)=>v-a*axis[i]);}
 const k=len(pole);pole=pole.map(v=>v/k);
 const x=(upper*upper-lower*lower+reach*reach)/(2*reach),h=Math.sqrt(Math.max(0,upper*upper-x*x));
 return {mid:start.map((v,i)=>v+axis[i]*x+pole[i]*h),end:start.map((v,i)=>v+axis[i]*reach)};
}
// Consistent prototype proportions for grounded poses (including crouch).
export const LEG_LENGTHS=Object.freeze([.435,.435]);
export const ARM_LENGTHS=Object.freeze([.28,.26]);
export function stabilizeGroundPose(q){
 for(const s of ['L','R']){
  for(const [a,b,c,lengths] of [['hip','knee','foot',LEG_LENGTHS],['shoulder','elbow','hand',ARM_LENGTHS]]){
   const solved=solveLimb(q[a+s],q[b+s],q[c+s],q[c+s],lengths);
   if(solved){q[b+s]=solved.mid;q[c+s]=solved.end;}
  }
 }
 return q;
}
export class CharacterContacts {
 constructor(probe){this.probe=probe;this.reset();}
 reset(){this.offsets={L:0,R:0};this.anchors={L:null,R:null};this.count=0;this.locked=0;this.stance=null;this.ladderFeet={L:null,R:null};}
 apply(q,p,m,dt,site){
  this.count=0;this.locked=0;
  if(m.state!=='ladder'||!site)this.ladderFeet.L=this.ladderFeet.R=null;
  if(groundStates.has(m.state)&&m.grounded!==false){
   const h=m.state.startsWith('crouch')?.6:.9;
   const crouch=m.state.startsWith('crouch');
   if(this.stance!==crouch){this.anchors.L=this.anchors.R=null;this.offsets.L=this.offsets.R=0;}
   this.stance=crouch;
   for(const s of ['L','R']){
    const foot=q['foot'+s],w=worldPoint(p,m.yaw,foot),speed=m.gaitSpeed??m.speed??0;
    const moving=(m.speed??speed)>=.18;
    const planted=m.phase===undefined?foot[1]<-h+.12:isPlantPhase(m.state,m.phase,speed,s);
    const floor=this.probe(w[0],p.y-h+.26,w[2]),valid=Number.isFinite(floor);
    let anchor=this.anchors[s],targetX=w[0],targetZ=w[2],surface=floor;
    // Lock only within a small reachable neighbourhood; release on swing,
    // support loss, sharp turn, speed stop, teleport or stance change.
    if(!planted||!moving||!valid||anchor&&(Math.hypot(w[0]-anchor.x,w[2]-anchor.z)>.16||Math.abs(Math.atan2(Math.sin(m.yaw-anchor.yaw),Math.cos(m.yaw-anchor.yaw)))>.28||Math.abs(floor-anchor.y)>.12))anchor=null;
    if(planted&&moving&&valid){
     if(!anchor)anchor={x:w[0],y:floor,z:w[2],yaw:m.yaw};
     const support=this.probe(anchor.x,p.y-h+.26,anchor.z);
     if(Number.isFinite(support)&&Math.abs(support-anchor.y)<.12){targetX=anchor.x;targetZ=anchor.z;surface=support;this.locked++;}
     else anchor=null;
    }
    this.anchors[s]=anchor;
    const delta=Number.isFinite(surface)?surface+.065-w[1]:0;
    const correction=clamp(planted?delta:Math.max(0,delta),-.12,.16);
    const alpha=1-Math.exp(-24*clamp(dt,0,.1));
    this.offsets[s]+=(correction-this.offsets[s])*alpha;
    if(valid&&Math.abs(delta)<.2)this.count++;
    const target=localPoint(p,m.yaw,[targetX,w[1]+this.offsets[s],targetZ]);
    const solved=solveLimb(q['hip'+s],q['knee'+s],foot,target);
    if(solved){q['knee'+s]=solved.mid;q['foot'+s]=solved.end;}
   }
  }else{
   this.offsets.L=this.offsets.R=0;this.anchors.L=this.anchors.R=null;this.stance=null;
   // Ladder feet follow the authored rung grid, only during the planted half-cycle.
   if(site&&m.state==='ladder'){
    for(const [s,k] of [['L',-1],['R',1]]){
     if(Math.sin(m.phase??0)*k>0){this.ladderFeet[s]=null;continue;}
     const foot=q['foot'+s],w=worldPoint(p,m.yaw,foot);
     const key=site.id??`${site.x}:${site.z}:${site.height}`;
     const anchor=this.ladderFeet[s];
     const rung=anchor?.key===key?anchor.rung:.22+Math.round((w[1]-.22)/.28)*.28;
     if(rung<.22-1e-6||rung>=site.height){this.ladderFeet[s]=null;continue;}
     const target=localPoint(p,m.yaw,[site.x+k*.12,rung+.035,site.z+(m.face??1)*(site.halfDepth+.13)]);
     if(Math.hypot(...target.map((v,i)=>v-foot[i]))>.25||Math.hypot(...target.map((v,i)=>v-q['hip'+s][i]))>.8699){this.ladderFeet[s]=null;continue;}
     const solved=solveLimb(q['hip'+s],q['knee'+s],foot,target,LEG_LENGTHS);
     if(solved){q['knee'+s]=solved.mid;q['foot'+s]=solved.end;this.ladderFeet[s]={key,rung};}
    }
   }
   if(site&&(m.state==='ladder'||m.state==='hang'||m.state==='path'&&site.kind!=='ladder')){
    for(const [s,k] of [['L',-1],['R',1]]){
     const hand=q['hand'+s],w=worldPoint(p,m.yaw,hand);
     const y=m.state==='ladder'?clamp(.22+Math.round((w[1]-.22)/.28)*.28,.22,site.height-.12):site.height+.035;
     const face=m.face??1,edge=site.z+face*site.halfDepth;
     // Hands release after crossing the original ledge face, never pull root.
     if(m.state==='path'&&(p.z-edge)*face<-.24)continue;
     const x=m.state==='path'?clamp(p.x+k*.19,site.x-site.halfWidth+.12,site.x+site.halfWidth-.12):site.x+k*.19;
     const target=localPoint(p,m.yaw,[x,y,edge+face*(m.state==='ladder'?.07:.025)]);
     if(Math.hypot(...target.map((v,i)=>v-hand[i]))>.48)continue;
     const solved=solveLimb(q['shoulder'+s],q['elbow'+s],hand,target,ARM_LENGTHS);
     if(solved){q['elbow'+s]=solved.mid;q['hand'+s]=solved.end;this.count++;}
    }
   }
  }
  return q;
 }
}

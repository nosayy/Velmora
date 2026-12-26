import {MOVE} from './movement-config.js';
import {stepEligibility} from './step-eligibility.js';
export function findLedge(world,R,body,position,direction){
 const len=Math.hypot(direction.x,direction.z);if(len<.2)return null;
 const dir={x:direction.x/len,y:0,z:direction.z/len};
 const cast=(origin,d,max)=>world.castRay(origin instanceof R.Ray?origin:new R.Ray(origin,d),max,true,undefined,undefined,undefined,body);
 const low=cast({x:position.x,y:position.y-.82,z:position.z},dir,.85);
 if(!low)return null;
 const high=cast({x:position.x,y:position.y+1.05,z:position.z},dir,1.15);if(high)return null;
 const reach=low.timeOfImpact+.45;
 const x=position.x+dir.x*reach,z=position.z+dir.z*reach;
 const top=cast({x,y:position.y+1.05,z},{x:0,y:-1,z:0},1.7);
 if(!top)return null;
 const y=position.y+1.05-top.timeOfImpact+.94;
 if(y-position.y<.2||y-position.y>1.8)return null;
 const shape=new R.Capsule(.55,.35);
 if(world.intersectionWithShape({x,y,z},{x:0,y:0,z:0,w:1},shape,undefined,undefined,undefined,body))return null;
 return {x,y,z};
}

export function traversalPose(start,end,progress){const t=Math.max(0,Math.min(1,progress));const smooth=x=>x*x*(3-2*x);const lift=smooth(Math.min(1,t*2));const across=smooth(Math.max(0,t*2-1));return {x:start.x+(end.x-start.x)*across,y:start.y+(end.y-start.y)*lift,z:start.z+(end.z-start.z)*across};}

export function ladderNearby(p,l){return Math.abs(p.x-l.x)<.65&&Math.abs(p.z-l.z)<.85&&p.y>=l.bottom-.2&&p.y<=l.top+.2;}

export function findStep(world,R,body,p,direction){
 const len=Math.hypot(direction.x,direction.z);if(len<.15)return null;
 const d={x:direction.x/len,y:0,z:direction.z/len};
 const ray=(o,v,max)=>world.castRay(new R.Ray(o,v),max,true,undefined,undefined,undefined,body);
 const support=ray({x:p.x,y:p.y,z:p.z},{x:0,y:-1,z:0},1.05);
 if(!support)return null;
 const foot=p.y-support.timeOfImpact;
 const obstacle=ray({x:p.x,y:foot+.04,z:p.z},d,.55);
 if(!obstacle)return null;
 if(ray({x:p.x,y:foot+.36,z:p.z},d,.55))return null;
 const reach=obstacle.timeOfImpact+.14,x=p.x+d.x*reach,z=p.z+d.z*reach;
 const top=world.castRayAndGetNormal(new R.Ray({x,y:foot+.4,z},{x:0,y:-1,z:0}),.4,true,undefined,undefined,undefined,body);
 if(!top)return null;
 const rise=.4-top.timeOfImpact;
 const far=ray({x:x+d.x*.20,y:foot+.4,z:z+d.z*.20},{x:0,y:-1,z:0},.4);
 if(!far||Math.abs(far.timeOfImpact-top.timeOfImpact)>.015)return null;
 if(rise<.06||!stepEligibility({grounded:true,rise,tread:.20,clearance:true,normalY:top.normal.y,dynamic:top.collider.parent()?.isDynamic()===true}))return null;
 const target={x:p.x,y:p.y+rise+.025,z:p.z};
 if(world.intersectionWithShape(target,{x:0,y:0,z:0,w:1},new R.Capsule(.55,.35),undefined,undefined,undefined,body))return null;
 return target;
}

export function shouldAutoMantle(position,target,grounded,verticalSpeed,intent){if(!target||intent<.65)return false;const rise=target.y-position.y;return grounded?rise>.25&&rise<=.75:verticalSpeed<=1&&rise>.12&&rise<=1.25;}

export function shimmyTarget(world,R,body,position,forward,axis,dt){const len=Math.hypot(forward.x,forward.z);if(len<.1||Math.abs(axis)<.2)return null;const dx=forward.x/len,dz=forward.z/len;const p={x:position.x-dz*axis*dt,y:position.y,z:position.z+dx*axis*dt};const target=findLedge(world,R,body,p,{x:dx,z:dz});if(!target)return null;const blocked=world.intersectionWithShape(p,{x:0,y:0,z:0,w:1},new R.Capsule(.55,.35),undefined,undefined,undefined,body);return blocked?null:{position:p,target};}

export function ledgeTransfer(world,R,body,p,forward,axis){const len=Math.hypot(forward.x,forward.z);if(len<.1||Math.abs(axis)<.65)return null;const dx=-forward.z/len*Math.sign(axis),dz=forward.x/len*Math.sign(axis);for(let distance=.8;distance<=MOVE.transferMax+1e-6;distance+=.2){const q={x:p.x+dx*distance,y:p.y,z:p.z+dz*distance};const target=findLedge(world,R,body,q,forward);if(!target)continue;const shape=new R.Capsule(.55,.35);let clear=true;for(let i=1;i<=12;i++){const u=i/12;const sample={x:p.x+(q.x-p.x)*u,y:p.y+.15*Math.sin(Math.PI*u),z:p.z+(q.z-p.z)*u};if(world.intersectionWithShape(sample,{x:0,y:0,z:0,w:1},shape,undefined,undefined,undefined,body)){clear=false;break;}}if(clear)return {position:q,target};}return null;}

// Conservative corner probe: require a reachable adjacent face and capsule clearance.
export function cornerTarget(world,R,body,p,forward,axis){const len=Math.hypot(forward.x,forward.z);if(len<.1||Math.abs(axis)<.65)return null;const fx=forward.x/len,fz=forward.z/len,sign=Math.sign(axis),sx=-fz*sign,sz=fx*sign;const shape=new R.Capsule(.55,.35);for(const turn of [-1,1]){const next={x:sx*turn,z:sz*turn};for(const distance of [.35,.5,.65]){const q={x:p.x+sx*distance-fx*.15,y:p.y,z:p.z+sz*distance-fz*.15};const target=findLedge(world,R,body,q,next);if(!target)continue;let clear=true;for(let i=1;i<=8;i++){const u=i/8;const sample={x:p.x+(q.x-p.x)*u,y:p.y,z:p.z+(q.z-p.z)*u};if(world.intersectionWithShape(sample,{x:0,y:0,z:0,w:1},shape,undefined,undefined,undefined,body)){clear=false;break;}}if(clear)return {position:q,target,forward:next};}}return null;}

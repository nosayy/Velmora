// Authored passage hints select a stance; native SetShape remains the collision authority.
// Axis is longitudinal, floor/clearance are world metres. Latching prevents flicker on stops/reversals.
export class AutoStance {
 constructor(passages){this.passages=passages.filter(p=>p.clearance>=.72&&p.clearance<1.92&&['x','z'].includes(p.axis)&&p.halfLength>0&&p.halfWidth>=.42);this.reset();}
 reset(){this.active=null;this.retry=0;this.lastTarget=-1;}
 coords(p,x,z){return p.axis==='x'?[x-p.x,z-p.z]:[z-p.z,x-p.x];}
 select({x,z,foot,dx,dz,grounded,manual,heading}){
  if(this.active){
   const p=this.active,[along,side]=this.coords(p,x,z),crawl=p.clearance<1.32;
   if(Math.abs(along)>p.halfLength+(crawl?.96:.48)||Math.abs(side)>(p.roofHalfWidth??p.halfWidth)+.48||Math.abs(foot-p.floor)>.35)this.active=null;
  }
  if(!this.active&&grounded){
   const speed=Math.hypot(dx,dz);
   if(speed>.12)for(const p of this.passages){
    if(Math.abs(foot-p.floor)>.16)continue;
    const [along,side]=this.coords(p,x,z),forward=p.axis==='x'?dx:dz,lateral=p.axis==='x'?dz:dx;
    const gap=Math.abs(along)-p.halfLength,margin=p.clearance<1.32?.31:.39;
    if(gap>1.3||Math.abs(along)<.001&&Math.abs(side)>p.halfWidth-margin||Math.abs(forward)/speed<.85||Math.abs(side)>p.halfWidth-margin)continue;
    if(gap>0&&(along*forward>=0||Math.abs(side+lateral/Math.abs(forward)*gap)>p.halfWidth-margin))continue;
    this.active=p;break;
   }
  }
  const p=this.active,required=p?(p.clearance<1.32?2:1):0,mode=Math.max(manual,required);
  return {locked:!!p,mode,heading:p&&mode===2?(p.axis==='x'?0:4):heading};
 }
 // Returns only a successfully applied pose; caller supplies actual native changeStance.
 step(input,current,canApply){
  const next=this.select(input),target=next.mode===2?2+next.heading:next.mode;
  let pose=current;
  if(target!==this.lastTarget){this.retry=0;this.lastTarget=target;}
  if(input.grounded&&target!==current){
   if(this.retry>0)this.retry--;
   else if(canApply(target))pose=target;
   else this.retry=5;
  }
  return {...next,pose};
 }
}


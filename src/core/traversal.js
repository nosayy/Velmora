export function traversalPose(start,end,progress){const t=Math.max(0,Math.min(1,progress));const smooth=x=>x*x*(3-2*x);const lift=smooth(Math.min(1,t*2));const across=smooth(Math.max(0,t*2-1));return {x:start.x+(end.x-start.x)*across,y:start.y+(end.y-start.y)*lift,z:start.z+(end.z-start.z)*across};}
export function ladderNearby(p,l){return Math.abs(p.x-l.x)<.65&&Math.abs(p.z-l.z)<.85&&p.y>=l.bottom-.2&&p.y<=l.top+.2;}
export function shouldAutoMantle(position,target,grounded,verticalSpeed,intent){if(!target||intent<.65)return false;const rise=target.y-position.y;return grounded?rise>.25&&rise<=.75:verticalSpeed<=1&&rise>.12&&rise<=1.25;}

// Authored traversal anchors; velocity-only motion. Jolt, not metadata, owns collision.
const ZERO=Object.freeze({x:0,y:0,z:0});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const point=(x,y,z)=>({x,y,z});
const toward=(p,t,s,dt)=>{const d=dist(p,t),k=d>1e-6?Math.min(s,d/dt)/d:0;return point((t.x-p.x)*k,(t.y-p.y)*k,(t.z-p.z)*k);};
export class Traversal {
 constructor(sites){this.sites=sites.filter(s=>{const h=s.height-s.floor;return typeof s.id==='string'&&[s.x,s.z,s.halfWidth,s.halfDepth,s.height,s.floor].every(Number.isFinite)&&s.halfWidth>=.5&&s.halfDepth>=.25&&(s.kind==='vault'?h>=.26&&h<=.75:s.kind==='ledge'?h>=.76&&h<=1.25:s.kind==='ladder'?h>=1.5&&s.halfDepth>=.9:false);});this.reset();}
 reset(){this.active=null;this.near=null;this.pending=null;this.cooldown=0;}
 get context(){return this.active?.kind==='hang'?'hang':this.active?.kind==='ladder'?'ladder':this.active?'moving':this.near?.site.kind==='ledge'?'ledgeNear':this.near?.site.kind==='ladder'?'ladderNear':null;}
 request(command){this.pending={command,id:this.active?.site?.id??this.near?.site?.id};}
 stop(){this.active=null;this.near=null;this.pending=null;this.cooldown=.65;}
 candidate(i){
  if(i.mode!==0||i.locked)return null;
  let best=null,score=Infinity;
  for(const s of this.sites){
   const absX=Math.abs(i.x-s.x),side=i.z>=s.z?1:-1,delta=Math.abs(i.z-s.z)-s.halfDepth,foot=i.y-.9;
   if(absX>s.halfWidth-.39||s.kind!=='vault'&&side!==1)continue;
   const nearFloor=i.grounded&&Math.abs(foot-s.floor)<.16&&delta>=.28&&delta<=.9;
   const nearTop=s.kind==='ladder'&&i.grounded&&Math.abs(foot-s.height)<.16&&delta>=-.75&&delta<=-.15;
   const hang=s.kind==='ledge'&&!i.grounded&&i.vy<=.2&&foot>=s.height-.72&&foot<=s.height+.12&&delta>=.26&&delta<=.7&&i.dz<-.15;
   if(!nearFloor&&!nearTop&&!hang)continue;
   const d=Math.abs(delta-.48)+absX;
   if(d<score){score=d;best={site:s,side,entry:hang?'hang':nearTop?'top':'bottom'};}
  }
  return best;
 }
 path(site,points,finish='stop',speed=1.8){this.active={kind:'path',site,points,finish,speed,stall:0,age:0,last:Infinity};this.near=null;}
 mantle(s,side,p,vault=false){
  const y=s.height+.99,targetZ=vault?s.z-side*(s.halfDepth+.5):s.z+side*(s.halfDepth-.65);
  this.path(s,[point(p.x,y,p.z),point(p.x,y,targetZ)],'stop',vault?2.2:1.55);
 }
 ladderAnchor(s){return point(s.x,s.floor+.9,s.z+s.halfDepth+.48);}
 attach(s,entry,p){
  const q=this.ladderAnchor(s);
  if(entry==='top'){const y=s.height+.99;this.path(s,[point(p.x,y,p.z),point(q.x,y,q.z)],'ladder');}
  else this.path(s,[point(q.x,p.y,q.z)],'ladder');
 }
 tick(i,dt){
  this.cooldown=Math.max(0,this.cooldown-dt);
  const p=point(i.x,i.y,i.z),cmd=this.pending;this.pending=null;
  if(this.active){
   const a=this.active,s=a.site;
   if(cmd?.id===s.id&&cmd.command==='release'&&(a.kind==='hang'||a.kind==='ladder')){this.stop();return null;}
   if(a.kind==='hang'){
    if(cmd?.id===s.id&&cmd.command==='traverse')this.mantle(s,1,p);
    else return toward(p,a.anchor,1.3,dt);
   }else if(a.kind==='ladder'){
    const q=this.ladderAnchor(s),ceiling=s.height+.99;
    if(i.climb>.15&&p.y>=ceiling-.04){this.path(s,[point(q.x,ceiling,q.z),point(q.x,ceiling,s.z+s.halfDepth-.65)],'stop');}
    else if(i.climb<-.15&&p.y<=q.y+.035){this.stop();return null;}
    else {q.y=Math.max(q.y,Math.min(ceiling,p.y+i.climb*1.35*dt));return toward(p,q,1.5,dt);}
   }
  }else{
   this.near=this.cooldown>0||i.jump?null:this.candidate(i);
   const c=this.near;
   if(c){
    const s=c.site;
    if(c.entry==='hang'){const anchor=point(s.x,s.height+.9-.55,s.z+s.halfDepth+.48);this.path(s,[anchor],'hang',1.8);}
    else if(s.kind==='vault'&&i.dz*c.side<-.2&&Math.abs(i.dz)/Math.max(.001,Math.hypot(i.dx,i.dz))>=.85)this.mantle(s,c.side,p,true);
    else if(cmd?.id===s.id&&cmd.command==='traverse'&&s.kind==='ledge')this.mantle(s,c.side,p);
    else if(cmd?.id===s.id&&cmd.command==='traverse'&&s.kind==='ladder')this.attach(s,c.entry,p);
   }
  }
  const a=this.active;
  if(!a)return null;
  if(a.kind!=='path')return ZERO;
  let t=a.points[0],distance=dist(p,t);
  if(distance<.025){
   a.points.shift();a.stall=0;a.age=0;a.last=Infinity;
   if(!a.points.length){
    if(a.finish==='hang'){this.active={kind:'hang',site:a.site,anchor:t};return ZERO;}
    if(a.finish==='ladder'){this.active={kind:'ladder',site:a.site};return ZERO;}
    this.stop();return null;
   }
   t=a.points[0];distance=dist(p,t);
  }
  a.age+=dt;a.stall=distance<a.last-.002?0:a.stall+dt;a.last=distance;
  if(a.stall>.4||a.age>5){this.stop();return null;}
  return toward(p,t,a.speed,dt);
 }
}
// Same native adapter is used by the browser and the WASM integration tests.
export function moveTraversal(J,c,dt,v,zeroGravity,filters){
 const velocity=new J.Vec3(v.x,v.y,v.z);
 try{c.SetLinearVelocity(velocity);c.Update(dt,zeroGravity,...filters);}finally{J.destroy(velocity);}
}

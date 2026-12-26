export function findLedge(world,R,body,position,direction){
 const len=Math.hypot(direction.x,direction.z);if(len<.2)return null;
 const dir={x:direction.x/len,y:0,z:direction.z/len};
 const cast=(origin,d,max)=>world.castRay(origin instanceof R.Ray?origin:new R.Ray(origin,d),max,true,undefined,undefined,undefined,body);
 const low=cast({x:position.x,y:position.y-.35,z:position.z},dir,.85);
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

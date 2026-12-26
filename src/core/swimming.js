import {MOVE} from './movement-config.js';
export function inWater(p,w){return Math.abs(p.x-w.x)<w.w/2&&Math.abs(p.z-w.z)<w.d/2&&p.y<w.surface+.95;}
export function oxygenStep(value,submerged,dt){return Math.max(0,Math.min(MOVE.oxygen,value+(submerged?-1:4)*dt));}
export function nextSwimDepth(depth,dive,rise,edge,dt){return rise||edge&&!dive?.45:dive?Math.max(-2.9,depth-MOVE.dive*dt):depth;}


// Authored greybox pool in metres. The ramp is a real solid collider.
export const LAB_POOL=Object.freeze({x:0,z:15,w:8,d:10,surface:-.15,bottom:-3,rampStart:17,rampEnd:20,rampHeight:2.4});
export function poolGeometry(w=LAB_POOL){
 const left=w.x-w.w/2,right=w.x+w.w/2,near=w.z-w.d/2,far=w.z+w.d/2;
 const land=(x1,x2,z1,z2)=>({x:(x1+x2)/2,y:-.1,z:(z1+z2)/2,hx:(x2-x1)/2,hy:.1,hz:(z2-z1)/2});
 const pieces=[land(-30,30,-30,near),land(-30,left,near,far),land(right,30,near,far),land(-30,30,far,30),
 {x:w.x,y:w.bottom-.15,z:w.z,hx:w.w/2,hy:.15,hz:w.d/2},
 {x:left-.15,y:w.bottom/2,z:w.z,hx:.15,hy:-w.bottom/2,hz:w.d/2},
 {x:right+.15,y:w.bottom/2,z:w.z,hx:.15,hy:-w.bottom/2,hz:w.d/2},
 {x:w.x,y:w.bottom/2,z:near-.15,hx:w.w/2,hy:-w.bottom/2,hz:.15},
 {x:w.x,y:w.bottom/2,z:far+.15,hx:w.w/2,hy:-w.bottom/2,hz:.15}];
 const length=w.rampEnd-w.rampStart,angle=-Math.atan2(w.rampHeight,length),hy=.12;
 pieces.push({x:w.x,y:-w.rampHeight/2-hy*Math.cos(angle),z:(w.rampStart+w.rampEnd)/2-hy*Math.sin(angle),hx:w.w/2,hy,hz:Math.hypot(length,w.rampHeight)/2,angle});
 return pieces;
}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export class SwimController {
 constructor(w=LAB_POOL){this.w=w;this.reset();}
 reset(){this.active=false;this.diving=false;this.oxygen=MOVE.oxygen;this.vx=0;this.vz=0;this.command=null;}
 get context(){return this.active?(this.diving?'dive':'swim'):null;}
 request(command){if(this.active&&(command==='dive'||command==='surface'))this.command=command;}
 tick(p,dt){
  const w=this.w,foot=p.y-p.halfHeight,inside=Math.abs(p.x-w.x)<w.w/2&&Math.abs(p.z-w.z)<w.d/2;
  if(!this.active){
   if(!inside||foot>w.surface-.70||p.y>w.surface+.30||foot<w.bottom-.15)return null;
   this.active=true;this.diving=false;this.vx=0;this.vz=0;
  }
  if((!inside&&foot>=w.surface-.45)||(p.z>=w.rampEnd-.9&&foot>=w.surface-.40)){
   this.reset();return null;
  }
  const submerged=p.y+p.halfHeight-.15<w.surface;
  this.oxygen=oxygenStep(this.oxygen,submerged,dt);
  const shore=p.z>=w.rampEnd-1.6&&p.dz>.12;
  if(this.command==='surface'||shore||this.oxygen<=0)this.diving=false;
  else if(this.command==='dive'&&this.oxygen>1)this.diving=true;
  this.command=null;
  const target=this.diving?w.bottom+p.halfHeight+.08:Math.max(w.surface-p.halfHeight+.25,shore?clamp((p.z-w.rampStart)/(w.rampEnd-w.rampStart),0,1)*w.rampHeight-w.rampHeight+p.halfHeight+.10:-Infinity);
  const speed=this.diving?MOVE.swim*.8:MOVE.swim,approach=(a,b)=>a+clamp(b-a,-4*dt,4*dt);
  this.vx=approach(this.vx,p.dx*speed);this.vz=approach(this.vz,p.dz*speed);
  return {x:this.vx,y:clamp((target-p.y)*5,-MOVE.dive,MOVE.rise*1.5),z:this.vz};
 }
}

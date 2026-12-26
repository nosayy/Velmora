export function blocksAutoStep(obstacles,x,z,foot,vx,vz,dt){
 return obstacles.some(o=>o.h-foot>.251&&Math.hypot(Math.max(0,Math.abs(x+vx*dt-o.x)-o.hx),Math.max(0,Math.abs(z+vz*dt-o.z)-o.hz))<.45);
}

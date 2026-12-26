import {MOVE,jumpSpeed} from './movement-config.js';
import {groundMovement} from './ground-controller.js';
// Position-based kinematic movement; gravity is integrated explicitly.
export class KinematicMotion {
 constructor(controller,body,collider,{stepProbe=null}={}){this.stepProbe=stepProbe;this.controller=controller;this.body=body;this.collider=collider;this.vertical=0;this.grounded=false;}
 reset(){this.vertical=0;this.grounded=false;}
 step(planar,jump,dt=1/MOVE.hz){const surfaceY=this.grounded&&!jump&&Number.isFinite(planar.surfaceY)?planar.surfaceY:0;if(jump&&this.grounded){this.vertical=jumpSpeed;this.grounded=false;}else this.vertical-=MOVE.gravity*dt;const desired={x:planar.x*dt,y:(this.vertical+surfaceY)*dt,z:planar.z*dt};const p=this.body.translation();
 if(this.stepProbe){const allowed=this.grounded&&!jump&&Math.hypot(planar.x,planar.z)>.15&&this.stepProbe(p,planar);if(allowed)this.controller.enableAutostep(.30,.20,false);else this.controller.disableAutostep();}
 const m=groundMovement(this.controller,this.collider,desired,c=>c.parent()?.handle!==this.body.handle);this.body.setNextKinematicTranslation({x:p.x+m.x,y:p.y+m.y,z:p.z+m.z});this.grounded=m.grounded;if(this.grounded&&this.vertical<0||this.vertical>0&&m.y<desired.y-.001)this.vertical=0;return m;}
}

import {traversalStandard as S} from './traversal-lab.js';
export function createGroundController(world){
 const c=world.createCharacterController(.02);
 // Calibrated against actual 25 cm / 26 cm obstacles with the current capsule.
 c.enableAutostep(S.step-.045,S.tread-.08,false);
 c.setMaxSlopeClimbAngle(S.slope*Math.PI/180);
 c.setMinSlopeSlideAngle(S.slope*Math.PI/180);
 c.enableSnapToGround(S.step+.02);
 return c;
}
export function groundMovement(controller,collider,desired,filter){
 controller.computeColliderMovement(collider,desired,undefined,undefined,filter);
 const m=controller.computedMovement();
 return {x:m.x,y:m.y,z:m.z,grounded:controller.computedGrounded()};
}

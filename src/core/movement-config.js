// SI units. Calibration targets, not verified AAA game internals.
export const MOVE=Object.freeze({walk:1.6,jog:3.2,run:4.5,sprint:5.335,crouch:.8,acceleration:10,deceleration:12,airAcceleration:5,gravity:9.81,jumpHeight:1.2,shimmy:1.1,ladderUp:.6,ladderDown:.8,mantleSeconds:.9,transferMax:2,transferSeconds:.4,swim:1.4,dive:.8,rise:1,oxygen:45,hz:60});
export const jumpSpeed=Math.sqrt(2*MOVE.gravity*MOVE.jumpHeight);
export function movementSpeed(intent){const t=Math.max(0,Math.min(1,intent));return t<=.4?MOVE.walk*t/.4:t<=.88?MOVE.walk+(MOVE.run-MOVE.walk)*(t-.4)/.48:MOVE.run+(MOVE.sprint-MOVE.run)*(t-.88)/.12;}

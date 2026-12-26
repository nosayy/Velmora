// Horizontal speed targets in m/s; provisional game calibration, not measured AAA values.
export const STAIR_GAIT=Object.freeze({level:Object.freeze([0,1.6,3.2,4.5,5.335]),up:Object.freeze([0,.7,1.1,1.5,1.8]),down:Object.freeze([0,.8,1.3,1.7,2])});
export function stairSpeed(levelSpeed,direction){const x=STAIR_GAIT.level,y=STAIR_GAIT[direction]||x;const s=Math.max(0,Math.min(x[4],levelSpeed));for(let i=1;i<x.length;i++)if(s<=x[i])return y[i-1]+(y[i]-y[i-1])*(s-x[i-1])/(x[i]-x[i-1]);return y[4];}
export function approachStairSpeed(current,target,dt){const rate=target<current?12:10;return current+Math.sign(target-current)*Math.min(Math.abs(target-current),rate*Math.max(0,dt));}

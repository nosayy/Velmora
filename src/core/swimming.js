import {MOVE} from './movement-config.js';
export function inWater(p,w){return Math.abs(p.x-w.x)<w.w/2&&Math.abs(p.z-w.z)<w.d/2&&p.y<w.surface+.95;}
export function oxygenStep(value,submerged,dt){return Math.max(0,Math.min(MOVE.oxygen,value+(submerged?-1:4)*dt));}
export function nextSwimDepth(depth,dive,rise,edge,dt){return rise||edge&&!dive?.45:dive?Math.max(-2.9,depth-MOVE.dive*dt):depth;}

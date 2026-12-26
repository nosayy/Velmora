const KEY='velmora.greybox.checkpoint.v1';
export const checkpoints=[{id:'start',x:0,y:2,z:0},{id:'ruins',x:-7,y:2,z:-2},{id:'shore',x:10,y:2,z:0}];
export function loadCheckpoint(storage){try{const id=storage.getItem(KEY);return checkpoints.find(c=>c.id===id)||checkpoints[0];}catch{return checkpoints[0];}}
export function saveCheckpoint(storage,id){if(!checkpoints.some(c=>c.id===id))return false;try{storage.setItem(KEY,id);return true;}catch{return false;}}
export function nearbyCheckpoint(p){return checkpoints.find(c=>Math.hypot(p.x-c.x,p.z-c.z)<1.25&&Math.abs(p.y-c.y)<2);}

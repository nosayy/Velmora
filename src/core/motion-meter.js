export class MotionMeter{
 constructor(){this.reset();}
 reset(){this.previous=null;this.mode='';this.elapsed=0;this.distance=0;this.vertical=0;this.peak=0;this.samples=0;}
 sample(p,mode,dt){if(mode!==this.mode){this.reset();this.mode=mode;}if(this.previous){const d=Math.hypot(p.x-this.previous.x,p.z-this.previous.z),v=Math.abs(p.y-this.previous.y);if(Math.hypot(d,v)>1){this.reset();this.mode=mode;}else{this.distance+=d;this.vertical+=v;this.elapsed+=dt;this.peak=Math.max(this.peak,d/dt);this.samples++;}}this.previous={x:p.x,y:p.y,z:p.z};}
 summary(){return {mode:this.mode,seconds:this.elapsed,horizontal:this.elapsed?this.distance/this.elapsed:0,vertical:this.elapsed?this.vertical/this.elapsed:0,peak:this.peak,samples:this.samples};}
}

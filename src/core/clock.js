export class FixedClock {
 constructor({step=1/60,maxSteps=5}={}) {
  if(!Number.isFinite(step)||step<=0||!Number.isInteger(maxSteps)||maxSteps<1) throw new RangeError('Invalid clock configuration');
  this.step=step;this.maxSteps=maxSteps;this.accumulator=0;this.last=null;
 }
 reset(){this.last=null;this.accumulator=0;}
 tick(now,update){
  if(!Number.isFinite(now)) throw new TypeError('Invalid timestamp');
  if(this.last===null){this.last=now;return 0;}
  this.accumulator+=Math.min(Math.max(0,(now-this.last)/1000),this.step*this.maxSteps);
  this.last=now;
  let n=0;
  while(this.accumulator+1e-10>=this.step&&n<this.maxSteps){update(this.step);this.accumulator=Math.max(0,this.accumulator-this.step);n++;}
  return Math.min(1,this.accumulator/this.step);
 }
}

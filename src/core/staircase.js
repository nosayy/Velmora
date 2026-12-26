import {stairSpeed} from './stair-gait.js';
export class Staircase {
 constructor({x=0,z=0,y=0,width=2,count=8,rise=.18,tread=.28}={}){Object.assign(this,{x,z,y,width,count,rise,tread});this.length=count*tread;this.height=count*rise;}
 direction(p,v,grounded){if(!grounded||Math.abs(p.x-this.x)>this.width/2||p.z<this.z-.6||p.z>this.z+this.length+.6)return 'level';const expected=this.y+Math.max(0,Math.min(1,(p.z-this.z)/this.length))*this.height;if(Math.abs(p.y-.9-expected)>.4)return 'level';return v.z>.05?'up':v.z<-.05?'down':'level';}
 speed(p,v,grounded,levelSpeed){return stairSpeed(levelSpeed,this.direction(p,v,grounded));}
 desiredMotion(p,v,grounded,levelSpeed){const direction=this.direction(p,v,grounded);const speed=stairSpeed(levelSpeed,direction);const length=Math.hypot(v.x||0,v.z||0);if(length<1e-6)return {x:0,z:0,surfaceY:0};const x=(v.x||0)/length*speed,z=(v.z||0)/length*speed;const onRamp=p.z>=this.z&&p.z<=this.z+this.length;return {x,z,surfaceY:direction!=='level'&&onRamp?z*this.height/this.length:0};}
}

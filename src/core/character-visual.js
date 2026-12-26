import {createCharacterRig} from './character-rig.js?v=117';
import {CharacterContacts} from './character-contact.js?v=117';
// Render-only articulated greybox. Jolt owns position, stance and all movement.
// Local forward = -Z. Distances are in metres, no root motion.
const TAU=2*Math.PI;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const angleDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export function animationState(s,speed){
 if(s.water)return s.water;
 if(s.traversal==='hang'||s.traversal==='ladder'||s.traversal==='path')return s.traversal;
 if(s.mode===2)return speed>.06?'crawl':'prone';
 if(s.mode===1)return speed>.06?'crouchWalk':'crouchIdle';
 if(!s.grounded)return s.vy>.2?'jump':'fall';
 return speed>3.5?'run':speed>1.8?'jog':speed>.06?'walk':'idle';
}
export class CharacterMotion {
 constructor(s){this.reset(s);}
 reset(s){this.previous={...s};this.yaw=0;this.speed=0;this.phase=0;this.state=animationState(s,0);}
 step(s,dt){
  const p=this.previous,dx=s.x-p.x,dz=s.z-p.z,dy=s.y-p.y;
  // Stance change shifts the capsule centre but does not count as travel.
  const distance=Math.hypot(dx,dz),speed=dt>0?distance/dt:0;
  this.speed=speed<.025?0:speed;
  const state=animationState(s,this.speed);
  if(s.mode===2){
   const axis=-s.crawlAxis-Math.PI/2;
   const opposite=axis+Math.PI;
   const desired=this.speed>.06?Math.atan2(-dx,-dz):this.yaw;
   this.yaw=Math.abs(angleDelta(desired,axis))<=Math.abs(angleDelta(desired,opposite))?axis:opposite;
  }else{
   const target=s.traversal==='ladder'||s.traversal==='hang'?0:this.speed>.06?Math.atan2(-dx,-dz):this.yaw;
   this.yaw+=clamp(angleDelta(this.yaw,target),-12*dt,12*dt);
  }
  const stride=state==='run'?1.65:state==='jog'?1.3:state==='walk'?.85:state==='crawl'?.68:state==='crouchWalk'?.65:1;
  const travelled=state==='ladder'?Math.abs(dy):distance;
  if(state==='swim'||state==='dive')this.phase=(this.phase+dt*TAU*(.7+Math.min(this.speed,3)*.25))%TAU;
  else if(state==='ladder'||state==='crawl'||state==='crouchWalk'||state==='walk'||state==='jog'||state==='run')this.phase=(this.phase+travelled/stride*TAU)%TAU;
  else if(state==='idle'||state==='crouchIdle'||state==='prone')this.phase=0;
  this.state=state;this.previous={...s};
 }
 snapshot(){return {state:this.state,speed:this.speed,yaw:this.yaw,phase:this.phase,grounded:this.previous.grounded};}
}
// Joint coordinates: pelvis, chest, head, shoulders/elbows/hands, hips/knees/feet.
// Original procedural poses, not production mocap. Feet remain within the
// accepted stance's height envelope; crawl stays aligned to the native axis.
export function characterJoints(state,phase,speed=0){
 const a=Math.sin(phase),b=Math.cos(phase),moving=['walk','jog','run','crouchWalk'].includes(state),crouch=state.startsWith('crouch'),prone=state==='crawl'||state==='prone',swim=state==='swim'||state==='dive',climb=['ladder','hang','path'].includes(state),air=state==='jump'||state==='fall';
 const q={};
 if(prone){
  q.pelvis=[0,-.04,.24];q.chest=[0,.035,-.26];q.head=[0,.075,-.59];
  for(const [side,k] of [['L',-1],['R',1]]){
   const w=state==='crawl'?a*k:0;
   q['shoulder'+side]=[k*.17,.025,-.28];q['elbow'+side]=[k*.22,-.13,-.39+w*.09];q['hand'+side]=[k*.18,-.16,-.60+w*.13];
   q['hip'+side]=[k*.105,-.05,.25];q['knee'+side]=[k*.15,-.15,.42-w*.13];q['foot'+side]=[k*.11,-.15,.69-w*.045];
  }
 }else{
  const h=crouch?.60:.90,py=crouch?-.12:.02,bob=moving?Math.abs(b)*.035:0,lean=crouch?-.20:state==='run'?-.12:0;
  q.pelvis=[0,py+bob,.04];q.chest=[0,crouch?.23:.39+bob,lean];q.head=[0,crouch?.39:.70,lean-.035];
  if(swim){q.pelvis=[0,-.20,.12];q.chest=[0,.15,-.08];q.head=[0,.42,-.19];if(state==='dive'){q.pelvis=[0,-.1,.24];q.chest=[0,.04,-.20];q.head=[0,-.02,-.48];}}
  if(climb){q.chest=[0,.40,-.12];q.head=[0,.69,-.12];}
  for(const [side,k] of [['L',-1],['R',1]]){
   const w=a*k,amp=moving?state==='run'?.38:state==='jog'?.27:crouch?.19:.22:0,lift=moving?Math.max(0,w)*.13:0;
   q['shoulder'+side]=[k*.205,q.chest[1],q.chest[2]];
   q['elbow'+side]=[k*.24,q.chest[1]-.25, q.chest[2]-w*amp*.74];
   q['hand'+side]=[k*.22,q.chest[1]-.47+(moving?Math.abs(w)*.08:0),q.chest[2]-w*amp];
   q['hip'+side]=[k*.105,q.pelvis[1],q.pelvis[2]];
   q['knee'+side]=[k*.11,crouch?-.32:-.38+lift,crouch?-.24:-.04+w*amp*.55];
   q['foot'+side]=[k*.12,-h+.09+lift,w*amp+.015];
   if(air){q['elbow'+side]=[k*.25,.23,-.16];q['hand'+side]=[k*.22,.28,-.35];q['knee'+side]=[k*.12,-.28,-.25];q['foot'+side]=[k*.12,-.64,.08];}
   if(climb){const reach=state==='ladder'?w*.14:0;q['elbow'+side]=[k*.27,.49+reach,-.24];q['hand'+side]=[k*.19,.73+reach,-.38];q['knee'+side]=[k*.13,-.29-reach,-.25];q['foot'+side]=[k*.12,-.64-reach,-.23];}
   if(swim){const reach=w*.24;q['elbow'+side]=[k*.30,.15+reach,-.23];q['hand'+side]=[k*.24,.12+reach,-.46];q['knee'+side]=[k*.13,-.49,.18-w*.12];q['foot'+side]=[k*.12,-.76,.29+w*.12];if(state==='dive'){q['elbow'+side]=[k*.26,.03+reach*.4,-.33];q['hand'+side]=[k*.18,-.07+reach*.4,-.55];q['knee'+side]=[k*.13,-.25,.42-w*.08];q['foot'+side]=[k*.12,-.20,.68+w*.09];}}
  }
 }
 return q;
}
// One skinned mesh and hierarchical bones; current poses are still procedural.
export function createCharacterVisual(T,probe=()=>null){
 const rig=createCharacterRig(T,characterJoints('idle',0)),root=rig.root,contacts=new CharacterContacts(probe);
 let blended=null,lastState=null;
 function update(p,m,dt,site=null){
  root.position.set(p.x,p.y,p.z);root.rotation.y=m.yaw;
  const q=contacts.apply(characterJoints(m.state,m.phase,m.speed),p,m,dt,site);
  const prone=m.state==='crawl'||m.state==='prone',wasProne=lastState==='crawl'||lastState==='prone',crouch=m.state.startsWith('crouch'),wasCrouch=lastState?.startsWith('crouch')??false;
  if(!blended||prone!==wasProne||crouch!==wasCrouch)blended=q;
  else {const t=1-Math.exp(-22*clamp(dt,0,.1));for(const key in q)for(let i=0;i<3;i++)blended[key][i]+=(q[key][i]-blended[key][i])*t;}
  lastState=m.state;rig.apply(blended);
 }
 return {root,mesh:rig.mesh,update,contactCount:()=>contacts.count,reset(){blended=null;lastState=null;contacts.reset();},dispose:rig.dispose};
}

import {createCharacterRig} from './character-rig.js?v=119';
import {CharacterContacts,stabilizeGroundPose} from './character-contact.js?v=119';
import {gaitProfile,gaitFoot,GROUND_GAITS} from './character-gait.js?v=119';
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
 reset(s){this.previous={...s};this.yaw=0;this.speed=0;this.gaitSpeed=0;this.phase=0;this.face=1;this.state=animationState(s,0);this.lastFrame=this.snapshot();}
 step(s,dt){
  this.lastFrame=this.snapshot();const p=this.previous,dx=s.x-p.x,dz=s.z-p.z,dy=s.y-p.y;
  // Stance change shifts the capsule centre but does not count as travel.
  const distance=Math.hypot(dx,dz),speed=dt>0?distance/dt:0;
  this.speed=speed<.025?0:speed;
  const state=animationState(s,this.speed);
  if(s.traversalSite&&s.traversalSite.id!==p.traversalSite?.id)this.face=s.traversalSite.kind==='vault'&&s.z<s.traversalSite.z?-1:1;
  this.gaitSpeed+=(this.speed-this.gaitSpeed)*(1-Math.exp(-14*dt));
  if(s.mode===2){
   const axis=-s.crawlAxis-Math.PI/2;
   const opposite=axis+Math.PI;
   const desired=this.speed>.06?Math.atan2(-dx,-dz):this.yaw;
   this.yaw=Math.abs(angleDelta(desired,axis))<=Math.abs(angleDelta(desired,opposite))?axis:opposite;
  }else{
   const target=s.traversalSite?(this.face===1?0:Math.PI):s.traversal==='ladder'||s.traversal==='hang'?0:this.speed>.06?Math.atan2(-dx,-dz):this.yaw;
   this.yaw+=clamp(angleDelta(this.yaw,target)*(1-Math.exp(-14*dt)),-10*dt,10*dt);
  }
  const stride=GROUND_GAITS.has(state)?gaitProfile(this.gaitSpeed,s.mode===1).stride:state==='crawl'?.68:1;
  const travelled=state==='ladder'?Math.abs(dy):distance;
  if(state==='swim'||state==='dive')this.phase=(this.phase+dt*TAU*(.7+Math.min(this.speed,3)*.25))%TAU;
  else if(state==='ladder'||state==='crawl'||state==='crouchWalk'||state==='walk'||state==='jog'||state==='run')this.phase=(this.phase+travelled/stride*TAU)%TAU;
  else if(state==='idle'||state==='crouchIdle'||state==='prone')this.phase=0;
  this.state=state;this.previous={...s};
 }
 render(alpha){const curr=this.snapshot(),prev=this.lastFrame??curr,t=clamp(alpha,0,1);if(curr.state!==prev.state||this.previous.mode===2)return curr;return {...curr,yaw:prev.yaw+angleDelta(prev.yaw,curr.yaw)*t,phase:prev.phase+angleDelta(prev.phase,curr.phase)*t,gaitSpeed:prev.gaitSpeed+(curr.gaitSpeed-prev.gaitSpeed)*t};}
 snapshot(){return {state:this.state,speed:this.speed,gaitSpeed:this.gaitSpeed,yaw:this.yaw,phase:this.phase,face:this.face,grounded:this.previous.grounded};}
}
// Joint coordinates: pelvis, chest, head, shoulders/elbows/hands, hips/knees/feet.
// Original procedural poses, not production mocap. Feet remain within the
// accepted stance's height envelope; crawl stays aligned to the native axis.
export function characterJoints(state,phase,speed=undefined){
 const a=Math.sin(phase),b=Math.cos(phase),moving=['walk','jog','run','crouchWalk'].includes(state),crouch=state.startsWith('crouch'),prone=state==='crawl'||state==='prone',swim=state==='swim'||state==='dive',climb=['ladder','hang','path'].includes(state),air=state==='jump'||state==='fall';
 const q={};
 const v=speed??({walk:1.2,jog:2.6,run:4.5,crouchWalk:.8}[state]??0),profile=gaitProfile(v,crouch);
 if(prone){
  q.pelvis=[0,-.09,.24];q.chest=[0,-.035,-.26];q.head=[0,.015,-.59];
  for(const [side,k] of [['L',-1],['R',1]]){
   const w=state==='crawl'?a*k:0;
   q['shoulder'+side]=[k*.17,-.045,-.28];q['elbow'+side]=[k*.22,-.19,-.39+w*.09];q['hand'+side]=[k*.18,-.22+Math.max(0,w)*.04,-.60+w*.13];
   q['hip'+side]=[k*.105,-.10,.25];q['knee'+side]=[k*.15,-.20,.42-w*.13];q['foot'+side]=[k*.11,-.22+Math.max(0,-w)*.035,.69-w*.045];
  }
 }else{
  const h=crouch?.60:.90,py=crouch?-.12:moving?-.015-.055*profile.run:.02,bob=moving?Math.abs(b)*.015*profile.weight:0,lean=crouch?-.20:moving?-.12*profile.run:0;
  const sway=moving?a*.018*profile.weight:0,twist=moving?a*.045*profile.weight:0;
  q.pelvis=[sway,py+bob,.04];q.chest=[-sway*.45,crouch?.23:py+.37+bob,lean];q.head=[-sway*.2,crouch?.39:py+.68+bob,lean-.035];
  if(swim){q.pelvis=[0,-.13,.12];q.chest=[0,.39,-.08];q.head=[0,.72,-.12];if(state==='dive'){q.pelvis=[0,-.10,.28];q.chest=[0,.02,-.22];q.head=[0,-.015,-.52];}}
  const swimTravel=state==='swim'?clamp(v/1.5,0,1):0;
  if(swimTravel>0){q.pelvis=[0,-.13,.12+.38*swimTravel];q.chest=[0,.39-.23*swimTravel,-.08-.18*swimTravel];q.head=[0,.72-.40*swimTravel,-.12-.43*swimTravel];}
  if(climb){q.chest=[0,.40,-.12];q.head=[0,.69,-.12];}
  for(const [side,k] of [['L',-1],['R',1]]){
   const w=a*k,step=gaitFoot(phase,side,profile),amp=moving?(.09+.22*profile.run)*profile.weight:0,lift=moving?step.lift:0;
   q['shoulder'+side]=[q.chest[0]+k*.205,q.chest[1],q.chest[2]+k*twist];
   q['elbow'+side]=[k*.225,q.chest[1]-.26, q.chest[2]-(moving?step.z*.38:0)];
   q['hand'+side]=[k*.21,q.chest[1]-.51+(moving?profile.run*.12*Math.abs(w):0),q.chest[2]-(moving?step.z*.75:0)-.025];
   q['hip'+side]=[q.pelvis[0]+k*.105,q.pelvis[1],q.pelvis[2]-k*twist*.45];
   q['knee'+side]=[k*.11,crouch?-.32:-.38+lift,crouch?-.24:-.16+(moving?step.z*.4:0)];
   q['foot'+side]=[k*.12,-h+.065+lift,moving?step.z:.015];
   if(air){const rising=state==='jump',lead=k===-1?1:-1;q['elbow'+side]=[k*(rising?.25:.34),rising?.27:.22,rising?-.12:.03];q['hand'+side]=[k*(rising?.23:.48),rising?.39:.12,rising?-.34:.04];q['knee'+side]=[k*.12,rising?-.27+lead*.09:-.40,rising?-.25-lead*.10:-.14];q['foot'+side]=[k*.12,rising?-.64+lead*.08:-.80,rising?.10-lead*.10:.06];}
   if(climb){const reach=state==='ladder'?w*.14:0;q['elbow'+side]=[k*.24,.43+reach*.7,-.26];q['hand'+side]=[k*.19,.73+reach,-.38];q['knee'+side]=[k*.13,-.29-reach,-.25];q['foot'+side]=[k*.12,-.64-reach,-.23];}
   if(swim){const reach=w*.24;q['elbow'+side]=[k*(.28+.07*Math.max(0,w)),.29+reach*.5,-.23];q['hand'+side]=[k*(.25+.12*Math.max(0,w)),.22+reach*.6,-.38-w*.09];q['knee'+side]=[k*.13,-.49,.18-w*.12];q['foot'+side]=[k*.12,-.76,.29+w*.12];if(swimTravel>0){const t=swimTravel;q['elbow'+side]=[k*(.28+.09*w),q.chest[1]-.10,-.23-w*.18*t];q['hand'+side]=[k*(.25+.15*w),q.chest[1]-.14,-.38-w*.30*t];q['hip'+side]=[k*.105,q.pelvis[1],q.pelvis[2]];q['knee'+side]=[k*.13,-.49+.27*t,.18+.48*t-w*.08];q['foot'+side]=[k*.12,-.76+.53*t,.29+.69*t+w*.12];}if(state==='dive'){q['elbow'+side]=[k*(.25+.08*w),-.04+reach*.3,-.37+w*.13];q['hand'+side]=[k*(.18+.10*w),-.08+reach*.35,-.61+w*.24];q['knee'+side]=[k*.13,-.20+w*.10,.66];q['foot'+side]=[k*.12,-.16+w*.19,1.02-w*.06];}}
  }
 }
 if(GROUND_GAITS.has(state))stabilizeGroundPose(q);
 return q;
}
// One skinned mesh and hierarchical bones; current poses are still procedural.
export function createCharacterVisual(T,probe=()=>null){
 const rig=createCharacterRig(T,characterJoints('idle',0)),root=rig.root,contacts=new CharacterContacts(probe);
 let blended=null,lastState=null,blendFrom=null,blendTime=0,external=null;
 function attachAsset(asset){if(external)throw new Error('External character already attached');if(!asset?.scene||!asset?.controller)throw new Error('Invalid external character');external=asset;root.add(asset.scene);asset.scene.visible=false;}
 const family=state=>['walk','jog','run'].includes(state)?'locomotion':state==='jump'||state==='fall'?'air':state;
 function update(p,m,dt,site=null){
  root.position.set(p.x,p.y,p.z);root.rotation.y=m.yaw;
  if(external){
   const active=external.update?external.update(m,dt):external.controller.update(m.state,dt);
   external.scene.visible=active;rig.mesh.visible=!active;
   if(active)return;
   if(external.reset)external.reset();else external.controller.reset();
  }
  const q=characterJoints(m.state,m.phase,m.gaitSpeed??m.speed);
  if(m.state==='path'&&site&&site.kind!=='ladder'){
   const lift=clamp((p.y-site.height+.25)/1.1,0,1);
   q.pelvis=[0,-.10,.08];q.chest=[0,.28,-.20*lift];q.head=[0,.57,-.23*lift];
   for(const [side,k] of [['L',-1],['R',1]]){q['shoulder'+side]=[k*.20,q.chest[1],q.chest[2]];q['elbow'+side]=[k*.23,.22+.15*(1-lift),-.31];q['hand'+side]=[k*.19,.12+.53*(1-lift),-.43];q['hip'+side]=[k*.105,-.10,.08];q['knee'+side]=[k*.12,-.32+.14*lift,-.21];q['foot'+side]=[k*.12,-.78+.29*lift,.05];}
  }
  const prone=m.state==='crawl'||m.state==='prone',wasProne=lastState==='crawl'||lastState==='prone',crouch=m.state.startsWith('crouch'),wasCrouch=lastState?.startsWith('crouch')??false;
  if(!blended||prone!==wasProne||crouch!==wasCrouch){blended=q;blendFrom=null;}
  else {
   if(family(lastState)!==family(m.state)){blendFrom=blended;blendTime=0;}
   if(blendFrom){blendTime+=clamp(dt,0,.1);const t=clamp(blendTime/(['swim','dive'].includes(m.state)||['swim','dive'].includes(lastState)?.28:.14),0,1),w=t*t*(3-2*t);
    blended=Object.fromEntries(Object.entries(q).map(([k,v])=>[k,v.map((x,i)=>blendFrom[k][i]+(x-blendFrom[k][i])*w)]));
    if(t===1)blendFrom=null;
   }else blended=q;
  }
  lastState=m.state;
  const rendered=Object.fromEntries(Object.entries(blended).map(([k,v])=>[k,v.slice()]));
  if(GROUND_GAITS.has(m.state))stabilizeGroundPose(rendered);
  contacts.apply(rendered,p,m,dt,site);rig.apply(rendered);

 }
 return {root,mesh:rig.mesh,update,attachAsset,contactCount:()=>contacts.count,lockedFeet:()=>contacts.locked,reset(){blended=null;lastState=null;blendFrom=null;blendTime=0;contacts.reset();if(external?.reset)external.reset();else external?.controller.reset();},dispose(){if(external){external.controller.dispose();root.remove(external.scene);external=null;}rig.dispose();}};
}


import test from 'node:test';
import assert from 'node:assert/strict';
import {gaitProfile,gaitFoot} from '../src/core/character-gait.js';
import {characterJoints,CharacterMotion} from '../src/core/character-visual.js';
import {CharacterContacts,LEG_LENGTHS,ARM_LENGTHS} from '../src/core/character-contact.js';
const TAU=Math.PI*2;
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const start={x:0,y:.9,z:0,mode:0,grounded:true,vy:0,water:null,traversal:null,crawlAxis:0};
test('stance trajectory follows measured travel; swing is smooth and returns to front',()=>{
 for(const speed of [1.2,2.6,4.5,5.335]){
  const p=gaitProfile(speed),t=.1,dt=.01,phase=t*TAU;
  const a=gaitFoot(phase,'L',p),b=gaitFoot(phase+dt*speed/p.stride*TAU,'L',p);
  assert.ok(a.planted&&b.planted);
  assert.ok(Math.abs((b.z-a.z)-speed*dt)<1e-8);
  assert.equal(a.lift,0);
  const mid=gaitFoot((p.duty+(1-p.duty)/2)*TAU,'L',p);
  assert.ok(!mid.planted&&mid.lift>0);
  assert.ok(Math.abs(gaitFoot(TAU-1e-6,'L',p).z-gaitFoot(0,'L',p).z)<1e-5);
 }
});
test('grounded gait keeps consistent arm and leg lengths throughout phase and speed',()=>{
 for(const [state,speed] of [['idle',0],['walk',1.2],['jog',2.6],['run',5.335],['crouchIdle',0],['crouchWalk',.8]]){
  for(let i=0;i<32;i++){
   const q=characterJoints(state,TAU*i/32,speed);
   for(const s of ['L','R'])for(const [a,b,c,lengths] of [['hip','knee','foot',LEG_LENGTHS],['shoulder','elbow','hand',ARM_LENGTHS]]){
    assert.ok(Math.abs(dist(q[a+s],q[b+s])-lengths[0])<1e-6);
    assert.ok(Math.abs(dist(q[b+s],q[c+s])-lengths[1])<1e-6);
   }
  }
 }
});
test('fixed simulation interpolates visual yaw and gait phase between ticks; reset clears blend',()=>{
 const m=new CharacterMotion(start);let p={...start};
 for(let i=0;i<25;i++){p={...p,z:p.z-.05};m.step(p,1/60);}
 const before=m.snapshot();p={...p,x:p.x+.05};m.step(p,1/60);
 const after=m.snapshot(),mid=m.render(.5);
 assert.ok(Math.abs(mid.yaw-(before.yaw+after.yaw)/2)<1e-6);
 assert.ok(mid.phase!==after.phase);
 m.reset(start);assert.equal(m.render(.5).gaitSpeed,0);assert.equal(m.render(.5).phase,0);
});
test('planted foot stays near its world anchor on flat ground and releases on swing or airborne',()=>{
 const contacts=new CharacterContacts(()=>0),speed=1.2,profile=gaitProfile(speed),dt=1/60;
 let anchor=null,maxDrift=0;
 for(let i=0;i<20;i++){
  const t=i*dt,phase=TAU*(.05+t*speed/profile.stride),p={x:0,y:.9,z:-speed*t},m={state:'walk',phase,speed,gaitSpeed:speed,yaw:0,grounded:true};
  const q=characterJoints('walk',phase,speed);contacts.apply(q,p,m,dt);
  const a=contacts.anchors.L;if(a){if(anchor===null)anchor=a.z;const actual=p.z+q.footL[2];maxDrift=Math.max(maxDrift,Math.abs(actual-anchor));}
 }
 assert.ok(anchor!==null);assert.ok(maxDrift<.045,'drift '+maxDrift);
 const p={x:0,y:1.5,z:0};contacts.apply(characterJoints('jump',0),p,{state:'jump',phase:0,speed,yaw:0,grounded:false},dt);
 assert.equal(contacts.anchors.L,null);assert.equal(contacts.anchors.R,null);assert.equal(contacts.locked,0);
});
test('large turns and absence of support reject old world anchor',()=>{
 let ground=true;const c=new CharacterContacts(()=>ground?0:null),p={x:0,y:.9,z:0},m={state:'walk',phase:.3,speed:1.2,yaw:0,grounded:true};
 c.apply(characterJoints('walk',m.phase,m.speed),p,m,.016);const old=c.anchors.L;assert.ok(old);
 const turned={...m,yaw:Math.PI/2};c.apply(characterJoints('walk',m.phase,m.speed),p,turned,.016);
 assert.notEqual(c.anchors.L,old);ground=false;c.apply(characterJoints('walk',m.phase,m.speed),p,turned,.016);
 assert.equal(c.anchors.L,null);assert.equal(c.locked,0);
});

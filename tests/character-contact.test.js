import test from 'node:test';
import assert from 'node:assert/strict';
import {solveLimb,CharacterContacts} from '../src/core/character-contact.js';
import {characterJoints} from '../src/core/character-visual.js';
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
test('analytical limb bend preserves both lengths and clamps unreachable targets',()=>{
 const a=[0,0,0],b=[0,-.4,-.1],c=[0,-.8,0];
 for(const target of [[0,-.65,-.2],[0,-4,0],[.15,-.1,.12]]){
  const r=solveLimb(a,b,c,target);assert.ok(r);
  assert.ok(Math.abs(dist(a,r.mid)-dist(a,b))<1e-6);
  assert.ok(Math.abs(dist(r.mid,r.end)-dist(b,c))<1e-6);
  if(target[1]>-1)assert.ok(dist(r.end,target)<.001);else assert.ok(dist(r.end,a)<.83);
 }
});
test('ground contacts query both feet and do not pull swing foot below its authored lift',()=>{
 const p={x:0,y:.9,z:0},m={state:'walk',yaw:0,grounded:true},contacts=new CharacterContacts(()=>0);
 const q=characterJoints('walk',Math.PI/2),before=q.footR[1],lifted=q.footR[1]>q.footL[1]?'R':'L';
 const lift=q['foot'+lifted][1];contacts.apply(q,p,m,.1);
 assert.equal(contacts.count,2);assert.ok(q['foot'+lifted][1]>=lift-.001);assert.ok(Number.isFinite(before));
 contacts.apply(characterJoints('jump',0),p,{state:'jump',yaw:0,grounded:false},.1);assert.equal(contacts.count,0);
 contacts.reset();assert.equal(contacts.offsets.L,0);
});
test('authored ladder and ledge hand targets are reachable or bounded; no contact in water',()=>{
 const contacts=new CharacterContacts(()=>{throw Error('ray must be disabled');}),site={x:10,z:3,halfDepth:1.35,height:3};
 for(const state of ['ladder','hang']){
  const q=characterJoints(state,0);contacts.apply(q,{x:10,y:state==='hang'?2.35:1.1,z:4.83},{state,yaw:0},.016,site);
  assert.ok(contacts.count>0);
  assert.ok(q.handL.every(Number.isFinite));
  const corrected=['L','R'].filter(s=>Math.abs(dist(q['shoulder'+s],q['elbow'+s])-.28)<1e-6&&Math.abs(dist(q['elbow'+s],q['hand'+s])-.26)<1e-6);
  assert.ok(corrected.length>=contacts.count,`${state}: corrected arms must preserve segment lengths`);
 }
 contacts.apply(characterJoints('swim',0),{x:0,y:0,z:0},{state:'swim',yaw:0},.016);assert.equal(contacts.count,0);
});
test('mantle contacts use entry face and release after crossing the edge',()=>{
 const c=new CharacterContacts(()=>null),site={x:0,z:0,halfWidth:1.2,halfDepth:.4,height:1.15,kind:'ledge'},m={state:'path',face:1,yaw:0};
 let q=characterJoints('path',0);c.apply(q,{x:0,y:.87,z:.9},m,.016,site);assert.ok(c.count>0);
 q=characterJoints('path',0);c.apply(q,{x:0,y:2.14,z:0},m,.016,site);assert.equal(c.count,0);
});

test('limb solver rejects non-finite target distance and segment lengths',()=>{
 const a=[0,0,0],b=[0,-.4,-.1],c=[0,-.8,0];
 for(const v of [NaN,Infinity,-Infinity]){
  assert.equal(solveLimb(a,b,c,[v,0,0]),null);
  assert.equal(solveLimb(a,b,c,c,[v,.4]),null);
  assert.equal(solveLimb(a,b,c,c,[.4,v]),null);
 }
});

test('ladder planted foot preserves leg lengths while swing foot remains authored',()=>{
 const c=new CharacterContacts(()=>null),site={x:10,z:3,halfDepth:1.35,height:3,kind:'ladder'};
 for(const phase of [Math.PI/2,Math.PI*1.5]){
  const q=characterJoints('ladder',phase),before=structuredClone(q),s=phase<Math.PI?'L':'R',swing=s==='L'?'R':'L';
  c.apply(q,{x:10,y:1.1,z:4.83},{state:'ladder',yaw:0,phase},.016,site);
  assert.deepEqual(q['foot'+swing],before['foot'+swing]);
  assert.ok(Math.abs(dist(q['hip'+s],q['knee'+s])-.435)<1e-6);
  assert.ok(Math.abs(dist(q['knee'+s],q['foot'+s])-.435)<1e-6);
 }
});

test('ladder rung anchor persists across small root movement and clears on exit',()=>{
 const c=new CharacterContacts(()=>null),site={id:'ladder',x:10,z:3,halfDepth:1.35,height:3};
 const m={state:'ladder',yaw:0,phase:Math.PI/2};
 const p={x:10,y:1.1,z:4.83};
 const a=characterJoints('ladder',m.phase);c.apply(a,p,m,.016,site);
 assert.ok(c.ladderFeet.L);const rung=c.ladderFeet.L.rung;
 const b=characterJoints('ladder',m.phase);c.apply(b,{...p,y:p.y+.04},m,.016,site);
 assert.equal(c.ladderFeet.L?.rung,rung);
 assert.ok(Math.abs(a.footL[1]+p.y-b.footL[1]-p.y-.04)<1e-6);
 c.apply(characterJoints('swim',0),p,{state:'swim',yaw:0},.016,null);
 assert.equal(c.ladderFeet.L,null);assert.equal(c.ladderFeet.R,null);
});

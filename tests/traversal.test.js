import test from 'node:test';
import assert from 'node:assert/strict';
import {Traversal} from '../src/core/traversal.js';
const s={id:'a',kind:'vault',x:0,z:0,halfWidth:1.2,halfDepth:.4,height:.6,floor:0};
const i={x:0,y:.9,z:1,dx:0,dz:-1,climb:1,mode:0,locked:false,grounded:true,vy:0,jump:false};
test('auto vault only on marked aligned approach with standing pose',()=>{for(const invalid of [{...i,dx:1,dz:0},{...i,mode:1},{...i,locked:true},{...i,x:1},{...i,jump:true},{...i,z:3}])assert.equal(new Traversal([s]).tick(invalid,1/60),null);assert.ok(new Traversal([s]).tick(i,1/60).y>0);});
test('ledge ground climb requires contextual command; stale command is ignored',()=>{const t=new Traversal([{...s,kind:'ledge',height:1.15}]);assert.equal(t.tick(i,1/60),null);assert.equal(t.context,'ledgeNear');t.request('traverse');assert.equal(t.tick({...i,z:3},1/60),null);t.tick(i,1/60);t.request('traverse');assert.ok(t.tick(i,1/60).y>0);});
test('stalled movement aborts instead of teleporting through an obstacle',()=>{const t=new Traversal([s]);for(let k=0;k<32;k++)t.tick(i,1/60);assert.equal(t.active,null);});
test('ledge grab only within descending reach',()=>{const t=new Traversal([{...s,kind:'ledge',height:1.15}]);assert.equal(t.tick({...i,y:1.5,grounded:false,vy:2},1/60),null);assert.ok(t.tick({...i,y:1.5,grounded:false,vy:-1},1/60));assert.equal(t.active.kind,'path');});

test('invalid authored height and unmarked objects do not trigger traversal',()=>{for(const sites of [[],[{...s,height:.25}],[{...s,height:2}],[{...s,kind:'wall'}]])assert.equal(new Traversal(sites).tick(i,1/60),null);});

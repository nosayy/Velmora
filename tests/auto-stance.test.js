import test from 'node:test';
import assert from 'node:assert/strict';
import {AutoStance} from '../src/core/auto-stance.js';
const passage={x:3,z:0,axis:'x',halfLength:1.5,halfWidth:.55,roofHalfWidth:2,clearance:.8,floor:0};
const base={x:.4,z:0,foot:0,dx:1,dz:0,grounded:true,manual:0,heading:4};
test('forward and reverse entrances align crawl with tunnel',()=>{for(const inp of [base,{...base,x:5.6,dx:-1}]){const a=new AutoStance([passage]);assert.deepEqual(a.select(inp),{locked:true,mode:2,heading:0});}});
test('reject walk past, retreat before entrance, airborne and wrong level',()=>{for(const inp of [{...base,dx:0,dz:1},{...base,z:.4},{...base,dx:-1},{...base,grounded:false},{...base,foot:.8},{...base,z:.1,dz:.5}])assert.equal(new AutoStance([passage]).select(inp).locked,false);});
test('latch stays on stop/reverse; exit restores manual stance',()=>{const a=new AutoStance([passage]);a.select(base);assert.equal(a.select({...base,x:3,dx:0}).mode,2);assert.equal(a.select({...base,x:2,dx:-1}).mode,2);const out=a.select({...base,x:0,dx:-1,manual:1});assert.equal(out.locked,false);assert.equal(out.mode,1);});
test('native rejection keeps accepted pose and retries without losing manual intent',()=>{const a=new AutoStance([passage]);assert.equal(a.step(base,0,()=>false).pose,0);for(let i=0;i<6;i++)a.step(base,0,()=>true);assert.equal(a.step(base,0,()=>true).pose,2);assert.equal(a.step({...base,x:6,manual:1},2,()=>false).pose,2);for(let i=0;i<5;i++)a.step({...base,x:6,manual:1},2,()=>false);assert.equal(a.step({...base,x:6,manual:1},2,()=>true).pose,1);});
test('crouch passage and reset, invalid low corridor ignored',()=>{const a=new AutoStance([{...passage,clearance:1.4}]);assert.equal(a.select(base).mode,1);a.reset();assert.equal(a.select({...base,dx:0}).locked,false);assert.equal(new AutoStance([{...passage,clearance:.4}]).select(base).locked,false);});

test('crawl re-entry tolerates native wall-side drift while preserving capsule radius clearance',()=>{assert.equal(new AutoStance([passage]).select({...base,z:.22}).locked,true);assert.equal(new AutoStance([passage]).select({...base,z:.27}).locked,false);});

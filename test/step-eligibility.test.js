import test from 'node:test';import assert from 'node:assert/strict';import {stepEligibility} from '../src/core/step-eligibility.js';
const base={grounded:true,rise:.25,tread:.28,clearance:true,normalY:1};
test('geometric step eligibility enforces height and tread independently',()=>{for(const rise of [.1,.18,.24,.25,.26,.35])for(const tread of [.1,.2,.28,.5])assert.equal(stepEligibility({...base,rise,tread}),rise<=.25&&tread>=.2);});
test('step policy rejects airborne, jumping, dynamic, blocked and steep surfaces',()=>{for(const change of [{grounded:false},{jumping:true},{dynamic:true},{clearance:false},{normalY:.5},{rise:NaN},{tread:Infinity},{rise:0}])assert.equal(stepEligibility({...base,...change}),false);assert.equal(stepEligibility(base),true);});

import test from 'node:test';import assert from 'node:assert/strict';import {classifyStairProfile as classify} from '../src/core/stair-surface.js';
test('recognizes repeated ascending and descending treads',()=>{assert.equal(classify([0,0,.18,.18,.36,.36,.54]),'up');assert.equal(classify([.54,.54,.36,.36,.18,.18,0]),'down');});
test('rejects flat ground, continuous ramps, single obstacles and gaps',()=>{for(const p of [[0,0,0,0,0],[0,.08,.16,.24,.32],[0,0,.18,.18,.18],[0,0,NaN,.18,.36],[0,0,.3,.3,.6]])assert.equal(classify(p),'level');});

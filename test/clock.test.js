import test from 'node:test';
import assert from 'node:assert/strict';
import {FixedClock} from '../src/core/clock.js';
test('fixed steps and bounded catchup',()=>{const c=new FixedClock();let n=0;const u=()=>n++;c.tick(0,u);c.tick(1000/60,u);assert.equal(n,1);c.tick(10000,u);assert.equal(n,6);});
test('reset prevents resume catchup',()=>{const c=new FixedClock();c.tick(0,()=>{});c.reset();assert.equal(c.tick(9000,()=>assert.fail()),0);});
test('invalid configuration rejected',()=>assert.throws(()=>new FixedClock({step:0})));

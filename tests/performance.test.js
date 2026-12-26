import test from 'node:test';
import assert from 'node:assert/strict';
import {FrameMetrics,formatMetrics} from '../src/core/performance.js';
test('rolling metrics compute FPS, p95 and worst one percent from frame times',()=>{const m=new FrameMetrics(100);m.record(0);for(let i=1;i<=99;i++)m.record(i*10,1,{calls:20,triangles:300});m.record(1090,2,{calls:21,triangles:301});const s=m.summary();assert.equal(s.count,100);assert.equal(s.fps,92);assert.equal(s.p95,10);assert.equal(s.low1,10);assert.equal(s.long,1);assert.equal(s.steps,2);assert.equal(s.calls,21);assert.equal(s.triangles,301);});
test('ring buffer discards old long frames',()=>{const m=new FrameMetrics(3);for(const n of [0,100,110,120,130])m.record(n);const s=m.summary();assert.equal(s.count,3);assert.equal(s.fps,100);assert.equal(s.long,0);});
test('lifecycle reset removes idle time and unavailable GPU counters remain unknown',()=>{const m=new FrameMetrics();m.record(1);m.record(17);m.reset();m.record(60000);assert.equal(m.summary().fps,null);m.record(60016);assert.equal(m.summary().fps,63);assert.equal(m.summary().calls,null);assert.match(formatMetrics(m.summary(),1.5,2),/Draw calls –/);});

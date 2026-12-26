import test from 'node:test';
import assert from 'node:assert/strict';
import {movementActions,actionRequest} from '../src/core/smart-controls.js';
import {readFileSync} from 'node:fs';
test('standing exposes jump and crouch, not a crawl button',()=>{
 assert.equal(actionRequest(0,'primary'),'jump');assert.equal(actionRequest(0,'secondary'),'crouch');
});
test('crouch exposes stand only; crawl is automatic',()=>{
 assert.equal(actionRequest(1,'primary'),'stand');assert.equal(actionRequest(1,'secondary'),null);
});
test('prone exposes one action, to crouch; hidden input cannot issue a command',()=>{
 assert.equal(actionRequest(2,'primary'),'crouch');assert.equal(actionRequest(2,'secondary'),null);
});
test('all supported postures have no more than two actions',()=>{
 for(let mode=0;mode<3;mode++)assert.ok(Object.values(movementActions(mode)).filter(Boolean).length<=2);
});
test('HTML contains precisely two gameplay buttons; reset is in the debug menu',()=>{
 const html=readFileSync(new URL('../src/jolt-lab.html',import.meta.url),'utf8');
 const buttons=html.match(/<div id="buttons">([\s\S]*?)<\/div>/)[1];
 assert.equal((buttons.match(/<button\b/g)||[]).length,2);
 for(const id of ['primary','secondary'])assert.match(buttons,new RegExp('id="'+id+'"'));
 assert.match(html,/<details id="lab-menu">[\s\S]*?id="reset"[\s\S]*?<\/details>/);
});

test('automatic passage hides all action slots and suppresses requests',()=>{for(let mode=0;mode<3;mode++){assert.equal(actionRequest(mode,'primary',true),null);assert.equal(actionRequest(mode,'secondary',true),null);}});

test('climbing reuses two existing slots, with release and safe jump alternative',()=>{for(const context of ['moving','hang','ladder','ledgeNear','ladderNear'])assert.ok(Object.values(movementActions(0,false,context)).filter(Boolean).length<=2);assert.equal(actionRequest(0,'primary',false,'ledgeNear'),'traverse');assert.equal(actionRequest(0,'secondary',false,'ledgeNear'),'jump');assert.equal(actionRequest(0,'secondary',false,'hang'),'release');assert.equal(actionRequest(0,'primary',false,'ladder'),'release');assert.equal(actionRequest(0,'primary',true,'ladderNear'),null);});

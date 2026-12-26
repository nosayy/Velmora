const assert=require('node:assert/strict');
const {createRequire}=require('node:module');
(async()=>{
const req=createRequire(process.argv[2]+'/package.json');
const J=await (await import(require('node:url').pathToFileURL(req.resolve('jolt-physics/wasm-compat')).href)).default();
const extent=30,angle=0;
const settings=new J.JoltSettings(),pair=new J.ObjectLayerPairFilterTable(2),broad=new J.BroadPhaseLayerInterfaceTable(2,2);
pair.EnableCollision(0,1);pair.EnableCollision(1,1);
const b0=new J.BroadPhaseLayer(0),b1=new J.BroadPhaseLayer(1);
broad.MapObjectToBroadPhaseLayer(0,b0);broad.MapObjectToBroadPhaseLayer(1,b1);
const ovb=new J.ObjectVsBroadPhaseLayerFilterTable(broad,2,pair,2);
settings.mObjectLayerPairFilter=pair;settings.mBroadPhaseLayerInterface=broad;settings.mObjectVsBroadPhaseLayerFilter=ovb;
const world=new J.JoltInterface(settings),physics=world.GetPhysicsSystem(),bi=physics.GetBodyInterface();
const half=new J.Vec3(extent,.1,extent),floor=new J.BoxShape(half,.01),fp=new J.RVec3(0,-.1,0),q=new J.Quat(0,0,0,1);
const bs=new J.BodyCreationSettings(floor,fp,q,J.EMotionType_Static,0),body=bi.CreateBody(bs),id=body.GetID();bi.AddBody(id,J.EActivation_DontActivate);
const extras=[];
function box(x,y,z,hx,hy,hz,rotation=0){const h=new J.Vec3(hx,hy,hz),p=new J.RVec3(x,y,z),r=new J.Quat(0,0,Math.sin(rotation/2),Math.cos(rotation/2)),s=new J.BodyCreationSettings(new J.BoxShape(h,.001),p,r,J.EMotionType_Static,0),b=bi.CreateBody(s),i=b.GetID();bi.AddBody(i,J.EActivation_DontActivate);extras.push({i,h,p,r,s});}
box(3,.95,0,1.5,.15,2);
box(-3,1.55,0,1.5,.15,1.5);
box(10,.95,0,1.3,.15,2);box(9.25,.5,0,.2,.5,2);box(10.75,.5,0,.2,.5,2);
box(16,.55,0,1.3,.15,2);box(15.25,.5,0,.2,.5,2);box(16.75,.5,0,.2,.5,2);
box(3,.5,.75,1.5,.5,.20);box(3,.5,-.75,1.5,.5,.20);
const cs=new J.CharacterVirtualSettings(),standing=new J.CapsuleShape(.55,.35),short=new J.CapsuleShape(.25,.35);standing.AddRef();short.AddRef();cs.mShape=standing;
const p=new J.RVec3(0,1.5,0),c=new J.CharacterVirtual(cs,p,q,physics);
const bp=new J.DefaultBroadPhaseLayerFilter(ovb,1),ol=new J.DefaultObjectLayerFilter(pair,1),bf=new J.BodyFilter(),sf=new J.ShapeFilter(),u=new J.ExtendedUpdateSettings(),g=new J.Vec3(0,-9.81,0);
const {changeStance,createCrawlPoses,crawlHeading}=await import('../../src/core/jolt-stance.js');
const {AutoStance}=await import('../../src/core/auto-stance.js');
const crawlPoses=createCrawlPoses(J);assert.equal(crawlHeading(1,0),0);assert.equal(crawlHeading(0,1),4);
const poses=[{shape:standing,halfHeight:.9},{shape:short,halfHeight:.6},...crawlPoses],filters=[bp,ol,bf,sf,world.GetTempAllocator()];
const up=new J.Vec3(0,.15,0),noStep=new J.Vec3(0,0,0);
let pose=0;
function stance(next){const ok=changeStance(J,c,poses[pose],poses[next],filters);if(ok)pose=next;return ok;}
function tick(speed=0,sz=0){const old=c.GetLinearVelocity();const vy=c.GetGroundState()===J.EGroundState_OnGround?0:old.GetY();const v=new J.Vec3(speed,vy-9.81/60,sz);u.mWalkStairsStepUp=pose>=2?noStep:up;c.SetLinearVelocity(v);c.ExtendedUpdate(1/60,g,u,bp,ol,bf,sf,world.GetTempAllocator());world.Step(1/60,1);J.destroy(v);}
function run(n,speed=0){for(let i=0;i<n;i++)tick(speed);}
const auto=new AutoStance([{x:3,z:0,axis:'x',halfLength:1.5,halfWidth:.55,roofHalfWidth:2,clearance:.8,floor:0},{x:-3,z:0,axis:'x',halfLength:1.5,halfWidth:1.5,clearance:1.4,floor:0},{x:10,z:0,axis:'z',halfLength:2,halfWidth:.55,roofHalfWidth:1.3,clearance:.8,floor:0},{x:16,z:0,axis:'z',halfLength:2,halfWidth:.55,roofHalfWidth:1.3,clearance:.8,floor:0}]);
let manual=0,seen=new Set();
function drive(direction,n,axis='x'){for(let i=0;i<n;i++){const p=c.GetPosition(),f=p.GetY()-poses[pose].halfHeight;
const state=auto.step({x:p.GetX(),z:p.GetZ(),foot:f,dx:axis==='x'?direction:0,dz:axis==='z'?direction:0,grounded:c.GetGroundState()===J.EGroundState_OnGround,manual,heading:axis==='x'?0:4},pose,stance);seen.add(pose);const speed=direction*(pose>=2?.6:pose===1?.8:1.6);tick(axis==='x'?speed:0,axis==='z'?speed:0);}}
function place(x,z=0){auto.reset();const p=new J.RVec3(x,1.5,z);c.SetPosition(p);stance(0);c.SetPosition(p);J.destroy(p);const v=new J.Vec3(0,0,0);c.SetLinearVelocity(v);J.destroy(v);run(100);seen.clear();}
run(120);drive(1,800);assert.ok(c.GetPosition().GetX()>5.5);assert.equal(pose,0);assert.ok(seen.has(2));console.log('PASS automatic crawl forward and rise');
place(6);drive(-1,720);assert.ok(c.GetPosition().GetX()<1);assert.ok(seen.has(2));console.log('PASS reverse entry and exit');
place(0);drive(1,240);assert.equal(pose,2);const inside=c.GetPosition().GetX();assert.ok(inside>1.5&&inside<4.5);for(let i=0;i<500&&c.GetPosition().GetX()>.4;i++)drive(-1,1);assert.equal(pose,0);assert.ok(c.GetPosition().GetX()<.5);console.log('PASS retreat and restore');
place(0);manual=1;drive(1,900);assert.equal(pose,1);assert.ok(seen.has(2));assert.ok(c.GetPosition().GetX()>5.5);console.log('PASS manual crouch preserved');
place(0);manual=0;drive(-1,550);assert.ok(c.GetPosition().GetX()<-5);assert.ok(seen.has(1));assert.equal(pose,0);console.log('PASS automatic crouch and rise');
place(0,2.6);drive(1,300);assert.equal(pose,0);assert.ok(!seen.has(2));console.log('PASS pass beside tunnel without activation');
place(10,-4);drive(1,850,'z');assert.ok(c.GetPosition().GetZ()>3);assert.equal(pose,0);assert.ok(seen.has(6));console.log('PASS Z-axis tunnel matching lab');
place(16,-4);drive(1,500,'z');assert.ok(c.GetPosition().GetZ()<-1.7,'physically blocked false clearance metadata');console.log('PASS incorrect clearance cannot bypass native collision');
})().catch(e=>{console.error(e);process.exitCode=1;});


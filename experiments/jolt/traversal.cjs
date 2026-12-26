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
const sites=[{id:'v',kind:'vault',x:0,z:0,halfWidth:1.15,halfDepth:.4,height:.6,floor:0},{id:'e',kind:'ledge',x:5,z:0,halfWidth:1.35,halfDepth:1,height:1.15,floor:0},{id:'l',kind:'ladder',x:10,z:0,halfWidth:1.5,halfDepth:1.35,height:3,floor:0},{id:'blocked',kind:'vault',x:15,z:0,halfWidth:1.15,halfDepth:.4,height:.6,floor:0}];
for(const s of sites)box(s.x,s.height/2,s.z,s.halfWidth,s.height/2,s.halfDepth);
box(15,1.95,.85,1.5,.1,1);
const cs=new J.CharacterVirtualSettings();cs.mShape=new J.CapsuleShape(.55,.35);const start=new J.RVec3(0,1.5,2),c=new J.CharacterVirtual(cs,start,q,physics);
const bp=new J.DefaultBroadPhaseLayerFilter(ovb,1),ol=new J.DefaultObjectLayerFilter(pair,1),bf=new J.BodyFilter(),sf=new J.ShapeFilter(),g=new J.Vec3(0,-9.81,0),zero=new J.Vec3(0,0,0),filters=[bp,ol,bf,sf,world.GetTempAllocator()];
const {Traversal,moveTraversal}=await import('../../src/core/traversal.js');
const t=new Traversal(sites);const dt=1/60;
function normal(dx=0,dz=0){const vy=c.GetGroundState()===J.EGroundState_OnGround?0:c.GetLinearVelocity().GetY(),v=new J.Vec3(dx,vy-9.81*dt,dz);c.SetLinearVelocity(v);c.Update(dt,g,...filters);world.Step(dt,1);J.destroy(v);}
function place(x,z,y=1.5){t.reset();const p=new J.RVec3(x,y,z);c.SetPosition(p);J.destroy(p);c.SetLinearVelocity(zero);for(let i=0;i<100;i++)normal();}
function tick(dz=0,climb=-dz){const p=c.GetPosition(),was=!!t.active;const v=t.tick({x:p.GetX(),y:p.GetY(),z:p.GetZ(),dx:0,dz,climb,mode:0,locked:false,grounded:c.GetGroundState()===J.EGroundState_OnGround,vy:c.GetLinearVelocity().GetY(),jump:false},dt);if(v){moveTraversal(J,c,dt,v,zero,filters);world.Step(dt,1);}else{if(was)c.SetLinearVelocity(zero);normal(0,dz*1.6);}}
function drive(n,dz=0,climb=-dz){for(let i=0;i<n;i++)tick(dz,climb);}
function pos(){const p=c.GetPosition();return {x:p.GetX(),y:p.GetY(),z:p.GetZ()};}
place(0,1.2);drive(180,-1);assert.ok(pos().z<-.9,'vault crosses');console.log('PASS automatic vault');
place(0,-1.2);drive(180,1);assert.ok(pos().z>.9,'reverse vault');console.log('PASS reverse vault');
place(5,1.6);tick();assert.equal(t.context,'ledgeNear');t.request('traverse');drive(180);assert.ok(pos().y>1.98&&pos().z<.7);console.log('PASS contextual mantle');
// Start a falling character near the authored edge; no teleport by traversal.
place(5,1.5);const air=new J.RVec3(5,1.6,1.48);c.SetPosition(air);J.destroy(air);const down=new J.Vec3(0,-1,0);c.SetLinearVelocity(down);J.destroy(down);normal();tick(-1);for(let i=0;i<70&&t.context!=='hang';i++)tick(-1);assert.equal(t.context,'hang');t.request('release');drive(120);assert.ok(pos().y<1);console.log('PASS ledge catch and release');
place(5,1.5);const air2=new J.RVec3(5,1.6,1.48);c.SetPosition(air2);J.destroy(air2);normal();tick(-1);for(let i=0;i<70&&t.context!=='hang';i++)tick(-1);assert.equal(t.context,'hang');t.request('traverse');drive(180);assert.ok(pos().y>1.98&&pos().z<.7);console.log('PASS ledge catch and climb');
place(10,2);tick();assert.equal(t.context,'ladderNear');t.request('traverse');drive(360,0,1);assert.ok(pos().y>3.85&&pos().z<1.1);console.log('PASS ladder climb and top exit');
tick();assert.equal(t.context,'ladderNear');t.request('traverse');drive(360,0,-1);assert.ok(pos().y<1.01&&pos().z>1.6);console.log('PASS ladder top attach and descent');
place(10,2);tick();t.request('traverse');drive(80,0,1);assert.equal(t.context,'ladder');assert.ok(pos().y>1.3);t.request('release');drive(150);assert.ok(pos().y<1);console.log('PASS ladder release and gravity restored');
place(15,1.15);drive(200,-1);assert.ok(pos().z>.4,'ceiling blocks vault');console.log('PASS blocked vault cannot bypass collider');
place(1.7,1.2);drive(180,-1);assert.ok(pos().z<-.9&&pos().y<1);assert.equal(t.active,null);console.log('PASS walk past side without mantle');
})().catch(e=>{console.error(e);process.exitCode=1;});


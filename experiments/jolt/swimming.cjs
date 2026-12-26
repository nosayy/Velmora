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

const q=new J.Quat(0,0,0,1);
const {LAB_POOL,poolGeometry,SwimController}=await import('../../src/core/swimming.js');
const {moveTraversal}=await import('../../src/core/traversal.js');
for(const b of poolGeometry()){
 const h=new J.Vec3(b.hx,b.hy,b.hz),p=new J.RVec3(b.x,b.y,b.z),a=b.angle??0,r=new J.Quat(Math.sin(a/2),0,0,Math.cos(a/2)),s=new J.BodyCreationSettings(new J.BoxShape(h,.001),p,r,J.EMotionType_Static,0),body=bi.CreateBody(s);
 bi.AddBody(body.GetID(),J.EActivation_DontActivate);J.destroy(s);J.destroy(h);J.destroy(p);J.destroy(r);
}
const cs=new J.CharacterVirtualSettings();cs.mShape=new J.CapsuleShape(.55,.35);cs.mMaxSlopeAngle=Math.PI/4;
const start=new J.RVec3(0,1.2,8),c=new J.CharacterVirtual(cs,start,q,physics);
const bp=new J.DefaultBroadPhaseLayerFilter(ovb,1),ol=new J.DefaultObjectLayerFilter(pair,1),bf=new J.BodyFilter(),sf=new J.ShapeFilter(),g=new J.Vec3(0,-9.81,0),zero=new J.Vec3(0,0,0),filters=[bp,ol,bf,sf,world.GetTempAllocator()],u=new J.ExtendedUpdateSettings();
const swim=new SwimController(),dt=1/60;
function pos(){const p=c.GetPosition();return {x:p.GetX(),y:p.GetY(),z:p.GetZ()};}
function place(x,y,z){swim.reset();const p=new J.RVec3(x,y,z);c.SetPosition(p);J.destroy(p);c.SetLinearVelocity(zero);}
function tick(dx=0,dz=0){
 const was=swim.active,v=swim.tick({...pos(),halfHeight:.9,dx,dz},dt);
 if(v)moveTraversal(J,c,dt,v,zero,filters);
 else{if(was)c.SetLinearVelocity(zero);const grounded=c.GetGroundState()===J.EGroundState_OnGround,vy=grounded?0:c.GetLinearVelocity().GetY(),vv=new J.Vec3(dx*1.6,vy-9.81*dt,dz*1.6);c.SetLinearVelocity(vv);c.ExtendedUpdate(dt,g,u,...filters);J.destroy(vv);}
 world.Step(dt,1);
}
function drive(n,dx=0,dz=0){for(let i=0;i<n;i++)tick(dx,dz);}
place(0,1.2,8);drive(180,0,1);assert.equal(swim.context,'swim');assert.ok(pos().y<0&&pos().z>10);console.log('PASS automatic entry',pos());
drive(180);assert.ok(Math.abs(pos().y-(-.8))<.08);assert.equal(swim.oxygen,45);console.log('PASS stable surface');
swim.request('dive');drive(230);assert.equal(swim.context,'dive');assert.ok(pos().y<-1.8);assert.ok(swim.oxygen<44);assert.ok(pos().y>=-2.11);console.log('PASS dive, solid floor and oxygen');
swim.request('surface');drive(180);assert.equal(swim.context,'swim');assert.ok(Math.abs(pos().y+.8)<.08);assert.equal(swim.oxygen,45);console.log('PASS rise and oxygen recovery');
drive(450,1,0);assert.ok(pos().x<3.72&&swim.active);console.log('PASS underwater boundary wall');
drive(180,-1,0);drive(650,0,1);assert.equal(swim.active,false);assert.ok(pos().z>20&&pos().y>.85,'ramp exit: '+JSON.stringify(pos()));console.log('PASS ramp exit and land motion',pos());
drive(330,0,-1);assert.equal(swim.active,true);console.log('PASS ramp re-entry');
swim.request('dive');drive(240);swim.oxygen=.1;drive(200);assert.equal(swim.diving,false);assert.ok(pos().y>-.95);console.log('PASS oxygen exhaustion surfaces');
place(0,1.2,8);drive(90);assert.equal(swim.active,false);assert.ok(pos().y>.85);console.log('PASS reset restores land gravity');
})().catch(e=>{console.error(e);process.exitCode=1;});

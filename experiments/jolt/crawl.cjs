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
box(3,.5,.75,1.5,.5,.20);box(3,.5,-.75,1.5,.5,.20);
const cs=new J.CharacterVirtualSettings(),standing=new J.CapsuleShape(.55,.35),short=new J.CapsuleShape(.25,.35);standing.AddRef();short.AddRef();cs.mShape=standing;
const p=new J.RVec3(0,1.5,0),c=new J.CharacterVirtual(cs,p,q,physics);
const bp=new J.DefaultBroadPhaseLayerFilter(ovb,1),ol=new J.DefaultObjectLayerFilter(pair,1),bf=new J.BodyFilter(),sf=new J.ShapeFilter(),u=new J.ExtendedUpdateSettings(),g=new J.Vec3(0,-9.81,0);
const {changeStance,createCrawlPoses,crawlHeading}=await import('../../src/core/jolt-stance.js');
const crawlPoses=createCrawlPoses(J);assert.equal(crawlHeading(1,0),0);assert.equal(crawlHeading(0,1),4);
const poses=[{shape:standing,halfHeight:.9},{shape:short,halfHeight:.6},...crawlPoses],filters=[bp,ol,bf,sf,world.GetTempAllocator()];
let pose=0;
function stance(next){const ok=changeStance(J,c,poses[pose],poses[next],filters);if(ok)pose=next;return ok;}
function tick(speed=0){const old=c.GetLinearVelocity();const vy=c.GetGroundState()===J.EGroundState_OnGround?0:old.GetY();const v=new J.Vec3(speed,vy-9.81/60,0);c.SetLinearVelocity(v);c.ExtendedUpdate(1/60,g,u,bp,ol,bf,sf,world.GetTempAllocator());world.Step(1/60,1);J.destroy(v);}
function run(n,speed=0){for(let i=0;i<n;i++)tick(speed);}
run(120);const base=c.GetPosition().GetY()-.9;
assert.ok(stance(1),'enter crouch');assert.ok(stance(2),'crouch to prone');
assert.ok(stance(6),'rotate in open');assert.ok(stance(2),'rotate back');run(60);
assert.ok(Math.abs(c.GetPosition().GetY()-.3-base)<.04,'preserve feet');
run(360,.6);assert.ok(c.GetPosition().GetX()>2,'enter low tunnel');
assert.equal(stance(0),false,'stand blocked under roof');
assert.equal(stance(1),false,'crouch blocked under roof');
assert.equal(stance(6),false,'90 degree turn blocked by walls');assert.equal(pose,2);
console.log('PASS ceiling and blocked rotation rollback');
run(420,.6);assert.ok(c.GetPosition().GetX()>5.5,'exit tunnel');
assert.ok(stance(1),'crouch after exit');assert.ok(stance(0),'stand after exit');
for(let i=0;i<20;i++){assert.ok(stance(2+i%8));run(2);assert.ok(stance(1));assert.ok(stance(0));run(2);}
assert.ok(Math.abs(c.GetPosition().GetY()-.9-base)<.04,'repeat feet preserved');
console.log('PASS horizontal capsule crawl');
})().catch(e=>{console.error(e);process.exitCode=1;});

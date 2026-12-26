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
box(3,1.55,0,1.5,.15,2);
const cs=new J.CharacterVirtualSettings(),standing=new J.CapsuleShape(.55,.35),short=new J.CapsuleShape(.25,.35);standing.AddRef();short.AddRef();cs.mShape=standing;
const p=new J.RVec3(0,1.5,0),c=new J.CharacterVirtual(cs,p,q,physics);
const bp=new J.DefaultBroadPhaseLayerFilter(ovb,1),ol=new J.DefaultObjectLayerFilter(pair,1),bf=new J.BodyFilter(),sf=new J.ShapeFilter(),u=new J.ExtendedUpdateSettings(),g=new J.Vec3(0,-9.81,0);
const {changeStance}=await import('../../src/core/jolt-stance.js');
const poses=[{shape:standing,halfHeight:.9},{shape:short,halfHeight:.6}],filters=[bp,ol,bf,sf,world.GetTempAllocator()];
let crouched=false;
function stance(next){const ok=changeStance(J,c,poses[+crouched],poses[+next],filters);if(ok)crouched=next;return ok;}
function tick(speed=0){const old=c.GetLinearVelocity();const vy=c.GetGroundState()===J.EGroundState_OnGround?0:old.GetY();const v=new J.Vec3(speed,vy-9.81/60,0);c.SetLinearVelocity(v);c.ExtendedUpdate(1/60,g,u,bp,ol,bf,sf,world.GetTempAllocator());world.Step(1/60,1);J.destroy(v);}
function run(n,speed=0){for(let i=0;i<n;i++)tick(speed);}
run(120);const base=c.GetPosition().GetY()-.9;assert.ok(stance(true),'crouch succeeds');run(60);assert.ok(Math.abs(c.GetPosition().GetY()-.6-base)<.03,'feet preserved');console.log('PASS crouch feet');
assert.ok(stance(false),'stand in open');run(60);assert.ok(Math.abs(c.GetPosition().GetY()-.9-base)<.03);console.log('PASS open stand');
run(240,1.6);assert.ok(c.GetPosition().GetX()<1.5,'standing blocked');assert.ok(stance(true));run(150,.8);assert.ok(c.GetPosition().GetX()>2&&c.GetPosition().GetX()<4.5,'entered tunnel');console.log('PASS low passage');
assert.equal(stance(false),false,'standing under roof blocked');assert.ok(crouched);run(60);assert.ok(Math.abs(c.GetPosition().GetY()-.6-base)<.03);console.log('PASS ceiling clearance');
run(300,.8);assert.ok(c.GetPosition().GetX()>5);assert.ok(stance(false));run(60);assert.ok(Math.abs(c.GetPosition().GetY()-.9-base)<.03);console.log('PASS exit and stand');
for(let i=0;i<20;i++){assert.ok(stance(true));run(3,.8);assert.ok(stance(false));run(3,.8);}assert.ok(Math.abs(c.GetPosition().GetY()-.9-base)<.03);console.log('PASS repeated moving stance transitions');
})().catch(e=>{console.error(e);process.exitCode=1;});

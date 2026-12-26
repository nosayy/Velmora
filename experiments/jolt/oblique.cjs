const assert=require('node:assert/strict');
const {createRequire}=require('node:module');
(async()=>{
const req=createRequire(process.argv[2]+'/package.json');
const J=await (await import(require('node:url').pathToFileURL(req.resolve('jolt-physics/wasm-compat')).href)).default();
const {blocksAutoStep}=await import('../../src/core/jolt-step-gate.js');
let failed=0;
for(const extent of [30])for(const angle of [15,30,45,60])for(const speed of [1.6,3.2,4.5,5.335])for(const height of [.18,.25,.26,.35,.5]){
const settings=new J.JoltSettings(),pair=new J.ObjectLayerPairFilterTable(2),broad=new J.BroadPhaseLayerInterfaceTable(2,2);
pair.EnableCollision(0,1);pair.EnableCollision(1,1);
const b0=new J.BroadPhaseLayer(0),b1=new J.BroadPhaseLayer(1);
broad.MapObjectToBroadPhaseLayer(0,b0);broad.MapObjectToBroadPhaseLayer(1,b1);
const ovb=new J.ObjectVsBroadPhaseLayerFilterTable(broad,2,pair,2);
settings.mObjectLayerPairFilter=pair;settings.mBroadPhaseLayerInterface=broad;settings.mObjectVsBroadPhaseLayerFilter=ovb;
const world=new J.JoltInterface(settings),physics=world.GetPhysicsSystem(),bi=physics.GetBodyInterface();
const half=new J.Vec3(extent,.1,extent),floor=new J.BoxShape(half,.01),fp=new J.RVec3(0,-.1,0),q=new J.Quat(0,0,0,1);
const bs=new J.BodyCreationSettings(floor,fp,q,J.EMotionType_Static,0),body=bi.CreateBody(bs),id=body.GetID();bi.AddBody(id,J.EActivation_DontActivate);
const a0=angle*Math.PI/180,oh=new J.Vec3(.75,height/2,25),op=new J.RVec3(2,height/2,0),oq=new J.Quat(0,0,0,1),os=new J.BoxShape(oh,.001),obs=new J.BodyCreationSettings(os,op,oq,J.EMotionType_Static,0),ob=bi.CreateBody(obs),oid=ob.GetID();bi.AddBody(oid,J.EActivation_DontActivate);
const cs=new J.CharacterVirtualSettings();cs.mShape=new J.CapsuleShape(.55,.35);cs.mMaxSlopeAngle=Math.PI/4;
const p=new J.RVec3(0,1.5,0),c=new J.CharacterVirtual(cs,p,q,physics);
const bp=new J.DefaultBroadPhaseLayerFilter(ovb,1),ol=new J.DefaultObjectLayerFilter(pair,1),bf=new J.BodyFilter(),sf=new J.ShapeFilter(),u=new J.ExtendedUpdateSettings(),g=new J.Vec3(0,-9.81,0);
const assist=.15;const up=new J.Vec3(0,assist,0);u.mWalkStairsStepUp=up;const noStep=new J.Vec3(0,0,0),obstacles=[{x:2,z:0,h:height,hx:.75,hz:25}];
const a=angle*Math.PI/180;
function tick(speed){const old=c.GetLinearVelocity();const vy=c.GetGroundState()===J.EGroundState_OnGround?0:old.GetY();const v=new J.Vec3(speed*Math.cos(a),vy-9.81/60,speed*Math.sin(a));const pos=c.GetPosition();u.mWalkStairsStepUp=c.GetGroundState()===J.EGroundState_OnGround&&blocksAutoStep(obstacles,pos.GetX(),pos.GetZ(),pos.GetY()-.9,v.GetX(),v.GetZ(),1/60)?noStep:up;c.SetLinearVelocity(v);c.ExtendedUpdate(1/60,g,u,bp,ol,bf,sf,world.GetTempAllocator());world.Step(1/60,1);J.destroy(v);}
for(let i=0;i<120;i++)tick(0);
let min=c.GetPosition().GetY(),max=min;
for(let i=0;i<240;i++){tick(speed);const y=c.GetPosition().GetY();min=Math.min(min,y);max=Math.max(max,y);}
const pos=c.GetPosition(),distance=pos.GetX()*Math.cos(a)+pos.GetZ()*Math.sin(a);
const detail={extent,angle,speed,height,min,max,distance,assist,configuredStep:u.mWalkStairsStepUp.GetY()};console.log(JSON.stringify(detail));try{assert.ok(min>=.89&&Number.isFinite(distance),JSON.stringify(detail));assert.ok(height<=.25?max>.9+height-.04&&distance>3:max<.96&&pos.GetX()<1.3,JSON.stringify(detail));}catch(e){failed++;console.error(e.message);}
J.destroy(c);J.destroy(cs);for(const x of [bp,ol,bf,sf,u,g,p,bs,half,fp,q])J.destroy(x);bi.RemoveBody(oid);bi.DestroyBody(oid);for(const x of [obs,oh,op,oq,up,noStep])J.destroy(x);bi.RemoveBody(id);bi.DestroyBody(id);J.destroy(settings);J.destroy(world);J.destroy(b0);J.destroy(b1);
}
assert.equal(failed,0);
})().catch(e=>{console.error(e);process.exitCode=1;});


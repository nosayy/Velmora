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

const {JoltCameraProbe,OrbitCamera}=await import('../../src/core/camera.js');
function box(x,y,z,hx,hy,hz,motion=J.EMotionType_Static,angle=0){
 const h=new J.Vec3(hx,hy,hz),p=new J.RVec3(x,y,z),r=new J.Quat(Math.sin(angle/2),0,0,Math.cos(angle/2)),s=new J.BodyCreationSettings(new J.BoxShape(h,.001),p,r,motion,motion===J.EMotionType_Static?0:1),b=bi.CreateBody(s),id=b.GetID();bi.AddBody(id,motion===J.EMotionType_Static?J.EActivation_DontActivate:J.EActivation_Activate);J.destroy(s);J.destroy(h);J.destroy(p);J.destroy(r);return id;
}
box(0,-.1,0,30,.1,30);
box(0,1.5,3,2,1.5,.1);
box(5,1.0,0,1,.1,2);
box(10,1,2,1,1,.1,J.EMotionType_Static,Math.PI/6);
const moving=box(-5,1.2,2,.4,.4,.4,J.EMotionType_Dynamic);
const filters=[new J.DefaultBroadPhaseLayerFilter(ovb,1),new J.DefaultObjectLayerFilter(pair,1),new J.BodyFilter(),new J.ShapeFilter()];
const probe=new JoltCameraProbe(J,physics,filters);
const cast=(x,y,z,dx,dy,dz)=>probe.fraction({x,y,z},{x:dx,y:dy,z:dz});
const near=(v,min,max)=>assert.ok(v>=min&&v<=max,'unexpected fraction '+v);
near(cast(0,1,0,0,0,5),.52,.56);console.log('PASS wall sphere sweep');
assert.equal(cast(0,1,0,0,0,-5),Infinity);console.log('PASS no hit after reset');
near(cast(5,.35,0,0,2,0),.16,.19);console.log('PASS low ceiling');
near(cast(0,1,0,0,-2,0),.38,.42);console.log('PASS floor');
near(cast(2.12,1,0,0,0,5),.52,.60);console.log('PASS near-plane clearance at wall edge');
near(cast(10,1,0,0,0,5),.31,.37);console.log('PASS rotated blocker');
near(cast(-5,1.2,0,0,0,5),.26,.30);const moved=new J.RVec3(-8,1.2,2);bi.SetPosition(moving,moved,J.EActivation_Activate);J.destroy(moved);assert.equal(cast(-5,1.2,0,0,0,5),Infinity);console.log('PASS dynamic body relocation');
const rig=new OrbitCamera();const f={x:0,y:1,z:0};const r=rig.solve(f,1/60,(o,d)=>probe.fraction(o,d));assert.ok(r.distance<3.1&&r.distance>2.7);rig.yaw=Math.PI;const free=rig.solve(f,1/60,(o,d)=>probe.fraction(o,d));assert.ok(free.distance>r.distance&&free.distance<5.55);console.log('PASS native contraction and recovery');
for(let i=0;i<2000;i++){const hit=cast(0,1,0,0,0,i%2?5:-5);assert.equal(Number.isFinite(hit),i%2===1);}console.log('PASS 2000 alternating native queries');
probe.dispose();
})().catch(e=>{console.error(e);process.exitCode=1;});

const assert=require('node:assert/strict');
const {createRequire}=require('node:module');
(async()=>{
const req=createRequire(process.argv[2]+'/package.json');
const J=await (await import(require('node:url').pathToFileURL(req.resolve('jolt-physics/wasm-compat')).href)).default();
let failed=0;
for(const scenario of ['dynamic','platform'])for(const speed of [1.6,3.2,4.5,5.335]){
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
function box(x,y,z,hx,hy,hz,rotation=0,motion=J.EMotionType_Static){const h=new J.Vec3(hx,hy,hz),p=new J.RVec3(x,y,z),r=new J.Quat(0,0,Math.sin(rotation/2),Math.cos(rotation/2)),s=new J.BodyCreationSettings(new J.BoxShape(h,.001),p,r,motion,motion===J.EMotionType_Static?0:1),b=bi.CreateBody(s),i=b.GetID();bi.AddBody(i,motion===J.EMotionType_Static?J.EActivation_DontActivate:J.EActivation_Activate);extras.push({i,h,p,r,s});return i;}
if(scenario==='wall')box(2,1.5,0,.1,1.5,3);
if(scenario==='ceiling')box(0,2.1,0,3,.1,3);
if(scenario==='stairs')for(let i=0;i<8;i++)box(2+i*.28,(i+1)*.09,0,.14,(i+1)*.09,2);
if(scenario.startsWith('slope')){const a=Number(scenario.slice(5))*Math.PI/180;box(3,Math.sin(a)*2,0,2,.1,2,a);}
if(scenario==='narrow'||scenario==='wide'){const gap=scenario==='narrow'?.32:.5;box(4,1,gap,2,1,.05);box(4,1,-gap,2,1,.05);}
if(scenario==='drop')box(0,.5,0,1,.5,2);
const moving=scenario==='platform'?box(0,.5,0,2,.5,2,0,J.EMotionType_Kinematic):null;
const prop=scenario==='dynamic'?box(2,.3,0,.3,.3,.3,0,J.EMotionType_Dynamic):null;
const cs=new J.CharacterVirtualSettings();cs.mShape=new J.CapsuleShape(.55,.35);cs.mMaxSlopeAngle=Math.PI/4;cs.mMaxStrength=500;
const p=new J.RVec3(0,1.5,0),c=new J.CharacterVirtual(cs,p,q,physics);
const bp=new J.DefaultBroadPhaseLayerFilter(ovb,1),ol=new J.DefaultObjectLayerFilter(pair,1),bf=new J.BodyFilter(),sf=new J.ShapeFilter(),u=new J.ExtendedUpdateSettings(),g=new J.Vec3(0,-9.81,0);
const a=angle*Math.PI/180;
function tick(speed,jump=false){const old=c.GetLinearVelocity();c.UpdateGroundVelocity();const grounded=c.GetGroundState()===J.EGroundState_OnGround,ground=c.GetGroundVelocity();const vy=grounded?ground.GetY()+(jump?Math.sqrt(2*9.81*1.2):0):old.GetY();const v=new J.Vec3(speed*Math.cos(a)+(grounded?ground.GetX():0),vy-9.81/60,speed*Math.sin(a)+(grounded?ground.GetZ():0));c.SetLinearVelocity(v);c.ExtendedUpdate(1/60,g,u,bp,ol,bf,sf,world.GetTempAllocator());world.Step(1/60,1);J.destroy(v);}
for(let i=0;i<120;i++)tick(0);
let min=c.GetPosition().GetY(),max=min;
const base=min;let mid=0;for(let i=0;i<(scenario==='endurance'?3600:240);i++){if(moving){const target=new J.RVec3(i/120,.5,0);bi.MoveKinematic(moving,target,q,1/60);J.destroy(target);}if(i===120)mid=c.GetPosition().GetX();tick(scenario==='endurance'?(Math.floor(i/120)%2?-speed:speed):scenario==='stop'&&i>=120?0:scenario==='reverse'&&i>=120?-speed:scenario==='jump'||scenario==='ceiling'||scenario==='platform'?0:speed,(scenario==='jump'||scenario==='ceiling'||scenario==='runningJump')&&i===0);const y=c.GetPosition().GetY();min=Math.min(min,y);max=Math.max(max,y);}
const pos=c.GetPosition(),distance=pos.GetX()*Math.cos(a)+pos.GetZ()*Math.sin(a);
const propX=prop?bi.GetPosition(prop).GetX():null;const detail={scenario,speed,base,min,max,distance,mid,propX};console.log(JSON.stringify(detail));try{assert.ok(Number.isFinite(distance)&&min>=.88,JSON.stringify(detail));const ok={stop:Math.abs(distance-mid)<.03,reverse:Math.abs(distance)<.05,jump:max-base>1.1&&max-base<1.3&&Math.abs(c.GetPosition().GetY()-base)<.05,wall:distance<1.7,ceiling:max<1.16,stairs:max>2.2&&distance>4,slope15:max>1.5,slope30:max>2,slope50:distance<4,narrow:distance>1&&distance<2,wide:distance>5,runningJump:max-base>1.1&&max-base<1.3&&distance>5&&Math.abs(c.GetPosition().GetY()-base)<.05,endurance:Math.abs(distance)<.05&&max-min<.01,dynamic:propX>2.3&&distance>3,platform:base>1.8&&distance>1.5&&min>1.8,drop:base>1.8&&Math.abs(c.GetPosition().GetY()-.9)<.05};assert.ok(ok[scenario],JSON.stringify(detail));}catch(e){failed++;console.error(e.message);}
J.destroy(c);J.destroy(cs);for(const x of [bp,ol,bf,sf,u,g,p,bs,half,fp,q])J.destroy(x);for(const e of extras){bi.RemoveBody(e.i);bi.DestroyBody(e.i);for(const x of [e.s,e.h,e.p,e.r])J.destroy(x);}bi.RemoveBody(id);bi.DestroyBody(id);J.destroy(settings);J.destroy(world);J.destroy(b0);J.destroy(b1);
}
assert.equal(failed,0);
})().catch(e=>{console.error(e);process.exitCode=1;});

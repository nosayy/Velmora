// Shared native stance transition. Preserve foot position and roll back rejected expansion.
export function changeStance(J,character,from,to,filters){
 if(from===to)return true;
 const p=character.GetPosition(),old=new J.RVec3(p.GetX(),p.GetY(),p.GetZ());
 const target=new J.RVec3(p.GetX(),p.GetY()+to.halfHeight-from.halfHeight,p.GetZ());
 try {
  character.SetPosition(target);
  const ok=character.SetShape(to.shape,.015,...filters);
  if(!ok)character.SetPosition(old);
  return ok;
 } catch(error){character.SetPosition(old);throw error;}
 finally{J.destroy(target);J.destroy(old);}
}

 // Horizontal capsule, centered like the standing capsule. Heading is measured from +X toward +Z.
 // The JS binding requires ShapeSettings, not a concrete CapsuleShape.
export const CRAWL_HEADINGS=8;
export function crawlHeading(x,z){
 const raw=Math.round(Math.atan2(z,x)*CRAWL_HEADINGS/Math.PI);
 return ((raw%CRAWL_HEADINGS)+CRAWL_HEADINGS)%CRAWL_HEADINGS;
}
export function createCrawlPoses(J){
 return Array.from({length:CRAWL_HEADINGS},(_,index)=>{
  const heading=index*Math.PI/CRAWL_HEADINGS;
  const axis=new J.Vec3(0,0,0);
  const rotation=new J.Quat(Math.sin(heading)*Math.SQRT1_2,0,-Math.cos(heading)*Math.SQRT1_2,Math.SQRT1_2);
  const capsule=new J.CapsuleShapeSettings(.55,.30);
  const settings=new J.RotatedTranslatedShapeSettings(axis,rotation,capsule);
  const result=settings.Create();
  if(result.HasError())throw new Error('Unable to create crawl capsule');
  const shape=result.Get();shape.AddRef();
  J.destroy(settings);J.destroy(axis);J.destroy(rotation);
  return {shape,halfHeight:.3,heading};
 });
}

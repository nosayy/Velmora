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

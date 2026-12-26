// Original low-detail skin, with named hierarchical joints and normalized weights.
// Pose-space translations are intentional for this greybox; no physics/root motion.
export const JOINTS=[
 ['pelvis',null,'chest'],['chest','pelvis','head'],['head','chest',null],
 ...['L','R'].flatMap(s=>[
  ['shoulder'+s,'chest','elbow'+s],['elbow'+s,'shoulder'+s,'hand'+s],['hand'+s,'elbow'+s,null],
  ['hip'+s,'pelvis','knee'+s],['knee'+s,'hip'+s,'foot'+s],['foot'+s,'knee'+s,null]])
];
export function createCharacterRig(T,rest){
 const root=new T.Group();root.name='GreyboxCharacter';
 const bones=[],byName=new Map(),restVector=new Map(),rotations=new Map();
 for(const [name,parent,next] of JOINTS){
  const bone=new T.Bone();bone.name=name;
  bone.position.fromArray(rest[name]);
  if(parent)bone.position.sub(new T.Vector3().fromArray(rest[parent]));
  if(parent)byName.get(parent).add(bone);else root.add(bone);
  byName.set(name,bone);bones.push(bone);rotations.set(name,new T.Quaternion());
  if(next)restVector.set(name,new T.Vector3().fromArray(rest[next]).sub(new T.Vector3().fromArray(rest[name])).normalize());
 }
 const index=new Map(JOINTS.map(([name],i)=>[name,i]));
 const position=[],normal=[],color=[],skinIndex=[],skinWeight=[],indices=[];
 const sphere=new T.SphereGeometry(1,12,10),attribute=sphere.attributes.position,up=new T.Vector3(0,1,0);
 const a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3(),center=new T.Vector3(),direction=new T.Vector3(),rotation=new T.Quaternion();
 function append(from,to,scale,hex){
  a.fromArray(rest[from]);center.copy(a);rotation.identity();
  if(to){b.fromArray(rest[to]);direction.subVectors(b,a);center.add(b).multiplyScalar(.5);rotation.setFromUnitVectors(up,direction.clone().normalize());scale=[scale[0],direction.length()/2+scale[1],scale[2]];}
  const base=position.length/3,paint=new T.Color(hex);
  for(let i=0;i<attribute.count;i++){
   const y=attribute.getY(i);v.fromBufferAttribute(attribute,i);v.set(v.x*scale[0],v.y*scale[1],v.z*scale[2]).applyQuaternion(rotation).add(center);
   position.push(v.x,v.y,v.z);v.fromBufferAttribute(sphere.attributes.normal,i);v.set(v.x/scale[0],v.y/scale[1],v.z/scale[2]).applyQuaternion(rotation).normalize();normal.push(v.x,v.y,v.z);color.push(paint.r,paint.g,paint.b);
   // Near the endpoints the corresponding joint dominates. The centre
   // interpolates; no vertices can be left without a normalized influence.
   const w=to?Math.max(0,Math.min(1,(y+1)/2)):0;
   skinIndex.push(index.get(from),index.get(to??from),0,0);skinWeight.push(1-w,w,0,0);
  }
  for(let i=0;i<sphere.index.count;i++)indices.push(base+sphere.index.getX(i));
 }
 append('pelvis','chest',[.19,.07,.115],0x42625a);
 append('pelvis',null,[.18,.12,.12],0x394550);
 append('chest','head',[.09,.025,.085],0x42625a);
 append('head',null,[.115,.145,.115],0xc3a17f);
 for(const s of ['L','R']){
  append('chest','shoulder'+s,[.09,.035,.09],0x42625a);
  append('shoulder'+s,'elbow'+s,[.077,.025,.077],0x42625a);
  append('elbow'+s,'hand'+s,[.057,.022,.057],0xc3a17f);
  append('hand'+s,null,[.065,.065,.075],0xc3a17f);
  append('hip'+s,'knee'+s,[.09,.025,.09],0x394550);
  append('knee'+s,'foot'+s,[.067,.025,.067],0x394550);
  append('foot'+s,null,[.082,.065,.115],0x242c32);
 }
 sphere.dispose();
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(position,3));
 geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(skinIndex,4));
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(skinWeight,4));
 geo.setIndex(indices);
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.85});
 const mesh=new T.SkinnedMesh(geo,material);mesh.name='OriginalGreyboxSkin';mesh.frustumCulled=false;
 root.add(mesh);mesh.add(bones[0]);root.updateMatrixWorld(true);
 const skeleton=new T.Skeleton(bones);mesh.bind(skeleton);
 const inv=new T.Quaternion(),joint=new T.Vector3(),delta=new T.Vector3();
 function apply(pose){
  for(const [name,parent,next] of JOINTS){
   const bone=byName.get(name),worldRot=rotations.get(name);
   if(next){delta.fromArray(pose[next]).sub(joint.fromArray(pose[name]));if(delta.lengthSq()>1e-8)worldRot.setFromUnitVectors(restVector.get(name),delta.normalize());else worldRot.identity();}
   else worldRot.identity();
   bone.position.fromArray(pose[name]);bone.quaternion.copy(worldRot);
   if(parent){inv.copy(rotations.get(parent)).invert();bone.position.sub(joint.fromArray(pose[parent])).applyQuaternion(inv);bone.quaternion.premultiply(inv);}
  }
 }
 return {root,mesh,apply,dispose(){geo.dispose();material.dispose();skeleton.dispose();}};
}

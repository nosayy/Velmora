export function onPlate(p,x,z){return Math.abs(p.x-x)<.65&&Math.abs(p.z-z)<.65&&p.y>=0&&p.y<1.15;}
export class PressurePlate{
 constructor(THREE,scene,x,z){this.x=x;this.z=z;this.active=false;this.mesh=new THREE.Mesh(new THREE.BoxGeometry(1.3,.12,1.3),new THREE.MeshStandardMaterial({color:0x9b865d}));this.mesh.position.set(x,.06,z);scene.add(this.mesh);}
 tick(player,items){this.active=onPlate(player,this.x,this.z)||items.some(i=>onPlate(i.body.translation(),this.x,this.z));this.mesh.position.y=this.active?.025:.06;this.mesh.material.color.setHex(this.active?0x46b78a:0x9b865d);return this.active;}
}

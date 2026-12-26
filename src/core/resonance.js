// Prototype signature mechanic: resonance reveals a hidden route without altering collision.
export const RESONANCE=Object.freeze({range:15,duration:6,cooldown:12});
export class Resonance {
 constructor(THREE,scene){this.active=false;this.remaining=0;this.cooldown=0;this.wasPressed=false;this.nodes=[];for(let i=0;i<5;i++){const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(.22),new THREE.MeshStandardMaterial({color:0x55d8ed,emissive:0x168ca8,emissiveIntensity:2}));mesh.position.set(-20+i*1.6,.6,-15);mesh.visible=false;scene.add(mesh);this.nodes.push(mesh);}}
 tick(input,p,dt){this.remaining=Math.max(0,this.remaining-dt);this.cooldown=Math.max(0,this.cooldown-dt);const pressed=input.has('KeyQ');if(pressed&&!this.wasPressed&&this.cooldown===0){this.remaining=RESONANCE.duration;this.cooldown=RESONANCE.cooldown;}this.wasPressed=pressed;this.active=this.remaining>0;for(const mesh of this.nodes){mesh.visible=this.active&&Math.hypot(mesh.position.x-p.x,mesh.position.z-p.z)<RESONANCE.range;if(mesh.visible)mesh.rotation.y+=dt*2;}}
}

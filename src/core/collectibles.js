export const artifacts=[{id:'seal',name:'Kamenná pečať',x:-7,y:.5,z:-2},{id:'coin',name:'Staroveká minca',x:10,y:.5,z:2},{id:'crystal',name:'Kryštál',x:-2,y:.5,z:-9}];
const KEY='velmora.greybox.artifacts.v1';
export function readArtifacts(storage){try{const a=JSON.parse(storage.getItem(KEY)||'[]');return new Set(Array.isArray(a)?a.filter(id=>artifacts.some(x=>x.id===id)):[]);}catch{return new Set();}}
export function storeArtifacts(storage,ids){try{storage.setItem(KEY,JSON.stringify([...ids]));return true;}catch{return false;}}
export class Collectibles{
 constructor(THREE,scene,storage){this.storage=storage;this.ids=readArtifacts(storage);this.items=artifacts.map(a=>{const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(.23),new THREE.MeshStandardMaterial({color:0xe6bc57,emissive:0x59400c}));mesh.position.set(a.x,a.y,a.z);mesh.visible=!this.ids.has(a.id);scene.add(mesh);return {...a,mesh};});this.last='';}
 tick(p,gateOpen=false){for(const a of this.items){if((a.id!=='crystal'||gateOpen)&&!this.ids.has(a.id)&&Math.hypot(p.x-a.x,p.y-a.y,p.z-a.z)<1.15){this.ids.add(a.id);a.mesh.visible=false;this.last=a.name;storeArtifacts(this.storage,this.ids);}}}
 render(dt){for(const a of this.items)if(a.mesh.visible)a.mesh.rotation.y+=dt;}
}

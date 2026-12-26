import {stairSpeed} from './stair-gait.js';
export class Staircase {
 constructor({x=0,z=0,y=0,width=2,count=8,rise=.18,tread=.28}={}){Object.assign(this,{x,z,y,width,count,rise,tread});this.length=count*tread;this.height=count*rise;}
 direction(p,v,grounded){if(!grounded||Math.abs(p.x-this.x)>this.width/2||p.z<this.z-.6||p.z>this.z+this.length+.6)return 'level';const expected=this.y+Math.max(0,Math.min(1,(p.z-this.z)/this.length))*this.height;if(Math.abs(p.y-.9-expected)>.4)return 'level';return v.z>.05?'up':v.z<-.05?'down':'level';}
 speed(p,v,grounded,levelSpeed){return stairSpeed(levelSpeed,this.direction(p,v,grounded));}
 build(THREE,R,world,scene){const group=new THREE.Group();group.position.set(this.x,this.y,this.z);const material=new THREE.MeshStandardMaterial({color:0x9a896b});for(let i=0;i<this.count;i++){const h=(i+1)*this.rise;const mesh=new THREE.Mesh(new THREE.BoxGeometry(this.width,h,this.tread),material);mesh.position.set(0,h/2,(i+.5)*this.tread);group.add(mesh);}scene.add(group);const w=this.width/2,l=this.length,h=this.height;const vertices=new Float32Array([-w,0,0,w,0,0,-w,0,l,w,0,l,-w,h,l,w,h,l]);const collider=R.ColliderDesc.convexHull(vertices);if(!collider)throw new Error('Invalid staircase hull');this.collider=world.createCollider(collider.setTranslation(this.x,this.y,this.z));return group;}
}

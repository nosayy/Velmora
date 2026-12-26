export class Gate {
 constructor(THREE,R,world,scene){this.world=world;this.open=false;this.progress=0;this.held=false;this.mesh=new THREE.Mesh(new THREE.BoxGeometry(2.4,2.8,.35),new THREE.MeshStandardMaterial({color:0x746550}));this.mesh.position.set(-2,1.4,-7);scene.add(this.mesh);this.body=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(-2,1.4,-7));world.createCollider(R.ColliderDesc.cuboid(1.2,1.4,.175),this.body);this.lever=new THREE.Mesh(new THREE.BoxGeometry(.15,.7,.15),new THREE.MeshStandardMaterial({color:0xb69b58}));this.lever.position.set(-4,1,-6);scene.add(this.lever);}
 tick(input,p){const held=input.has('KeyR');if(held&&!this.held&&Math.hypot(p.x+4,p.z+6)<1.6&&Math.abs(p.y-1)<1.5)this.open=true;this.held=held;if(this.open)this.progress=Math.min(1,this.progress+1/90);this.body.setNextKinematicTranslation({x:-2,y:1.4+3.1*this.progress,z:-7});this.lever.rotation.z=this.open?-.8:0;}
 render(){this.mesh.position.copy(this.body.translation());}
}

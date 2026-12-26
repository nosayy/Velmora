export function stressStep(stress,loaded,dt){return Math.max(0,Math.min(1,stress+(loaded?dt/2.5:-dt/5)));}
export class FragilePlatform{
 constructor(T,R,world,scene){this.world=world;this.stress=0;this.broken=false;this.mesh=new T.Mesh(new T.BoxGeometry(3,.25,2),new T.MeshStandardMaterial({color:0x9b8064}));this.mesh.position.set(-20,.75,-10);scene.add(this.mesh);this.collider=world.createCollider(R.ColliderDesc.cuboid(1.5,.125,1).setTranslation(-20,.75,-10));}
 tick(p,dt){if(this.broken)return;const loaded=Math.abs(p.x+20)<1.5&&Math.abs(p.z+10)<1&&Math.abs(p.y-1.775)<.2;this.stress=stressStep(this.stress,loaded,dt);this.mesh.material.color.setRGB(.61+.35*this.stress,.5-.3*this.stress,.39-.25*this.stress);if(this.stress>=1){this.world.removeCollider(this.collider,true);this.mesh.visible=false;this.broken=true;}}
}

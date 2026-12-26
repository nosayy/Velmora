export const traversalStandard=Object.freeze({height:1.8,radius:.35,step:.25,tread:.28,vault:.75,mantle:1.25,slope:45,hz:60});
export function buildTraversalLab(THREE,R,world,scene){
 function block(x,z,w,h,d,y=h/2,angle=0){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:0x9a896b}));mesh.position.set(x,y,z);mesh.rotation.x=angle;scene.add(mesh);world.createCollider(R.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z).setRotation(mesh.quaternion));}
 function label(x,z,name){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#182a24';ctx.fillRect(0,0,512,128);ctx.fillStyle='white';ctx.font='bold 34px sans-serif';ctx.textAlign='center';ctx.fillText(name,256,76);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));sprite.position.set(x,2.7,z);sprite.scale.set(3.2,.8,1);scene.add(sprite);}
 [0.1,.18,.25,.26,.35,.5,.75,.76,1,1.25].forEach((h,i)=>{const x=-30+(i%5)*4,z=18+Math.floor(i/5)*6;block(x,z,2,h,1.5);label(x,z,'T'+(i<4?i+1:i+5)+' | '+Math.round(h*100)+' cm');});
 for(let i=0;i<8;i++)block(-8,19-i*.28,2,.18*(i+1),.28);
 label(-8,19,'T05–08 | Schody');
 [15,30,45,50].forEach((deg,i)=>{const a=deg*Math.PI/180,x=-30+i*5,z=32;block(x,z,2,.2,4,2*Math.sin(a)+.1,-a);label(x,z,'T'+(17+i)+' | '+deg+'°');});
 // Dedicated measured clearance, ladder and landing fixtures.
 block(-18,10,.5,1.25,1.5);label(-18,10,'T15 | Narrow top');
 block(-23,10,2,.75,2);block(-23,10,2,.25,2,2.1);label(-23,10,'T16 | Low ceiling');
 block(-30,25,2,1.8,2);block(-26.5,25,2,1.8,2);label(-30,25,'T23–30 | Ledges');
 block(-17,25,2,.4,2);block(-13,25,2,.4,2);label(-17,25,'T33–36 | Jump gap 2 m');
 block(-8,28,2,2.5,.4);label(-8,28,'T37 | Wall');
 for(let i=0;i<8;i++)block(-5+i*.65,32,.65,.08+(i%3)*.07,1.5);
 label(-3,32,'T22 | Uneven ground');
 label(-30,34,'T21 | Downhill');
}

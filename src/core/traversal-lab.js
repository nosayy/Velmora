export const traversalStandard=Object.freeze({height:1.8,radius:.35,step:.25,tread:.28,vault:.75,mantle:1.25,slope:45,hz:60});
export function buildTraversalLab(THREE,R,world,scene){
 function block(x,z,w,h,d,y=h/2,angle=0){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:0x9a896b}));mesh.position.set(x,y,z);mesh.rotation.x=angle;scene.add(mesh);world.createCollider(R.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z).setRotation(mesh.quaternion));}
 function label(x,z,name){const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#182a24';ctx.fillRect(0,0,1024,256);ctx.fillStyle='white';ctx.font='bold 58px sans-serif';ctx.textAlign='center';const lines=name.split('|').map(s=>s.trim());ctx.fillText(lines[0],512,88,960);ctx.font='bold 46px sans-serif';ctx.fillText(lines[1]||'',512,182,960);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));sprite.position.set(x,3.3,z);sprite.scale.set(4,1,1);sprite.material.depthTest=false;sprite.renderOrder=10;scene.add(sprite);}
 [0.1,.18,.25,.26,.35,.5,.75,.76,1,1.25].forEach((h,i)=>{const x=-30+(i%5)*4,z=18+Math.floor(i/5)*6;block(x,z,2,h,1.5);label(x,z,'T'+(i<4?i+1:i+5)+' | '+(h<=.25?'VYKROČ ':h<=.75?'PRELEZ ':'SKÚS SKOK ')+Math.round(h*100)+' CM');});
 for(let i=0;i<8;i++)block(-8,19-i*.28,2,.18*(i+1),.28);
 label(-8,19,'T05–08 | VYJDI A ZÍĎ SCHODY');
 [15,30,45,50].forEach((deg,i)=>{const a=deg*Math.PI/180,x=-30+i*5,z=32;block(x,z,2,.2,4,2*Math.sin(a)+.1,-a);label(x,z,'T'+(17+i)+' | VYJDI SVAH '+deg+'°');});
 // Dedicated measured clearance, ladder and landing fixtures.
 block(-18,10,.5,1.25,1.5);label(-18,10,'T15 | UDRŽ SA NA PLOŠINE');
 block(-23,10,2,.75,2);block(-23,10,2,.25,2,2.1);label(-23,10,'T16 | SKÚS PRELIEZŤ POD STROPOM');
 block(-34,10,2,1.8,2);block(-30.5,10,2,1.8,2);label(-34,10,'T23–30 | ZACHYŤ HRANU A PRESKOČ');
 block(-17,5,2,1.2,2);block(-13,5,2,1.2,2);label(-17,5,'T33–36 | PRESKOČ 2 M MEDZERU');
 block(-8,28,2,2.5,.4);label(-8,28,'T37 | NARAZ DO STENY');
 for(let i=0;i<8;i++)block(-5+i*.65,32,.65,.08+(i%3)*.07,1.5);
 label(-3,32,'T22 | PREJDI NEROVNOSTI');
 label(-30,34,'T21 | ZÍĎ DOLU SVAHOM');
 label(-5,7,'T31–32 | VYLEZ NA REBRÍK');
 label(15,0,'T44 | PLÁVAJ A POTÁPAJ SA');
 label(-20,-15,'R01–05 | AKTIVUJ REZONANCIU');
 label(-20,-10,'F01–05 | POSTAV SA NA PLOŠINU');
 label(3,5,'I01 | ZAŤAŽ TLAKOVÚ DOSKU');
 label(-4,-6,'I02 | POUŽI PÁKU');
 label(0,0,'ŠTART | POHYB A KAMERA');
}

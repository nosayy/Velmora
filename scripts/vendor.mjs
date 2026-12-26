import {mkdir,cp} from 'node:fs/promises';
await mkdir('vendor/three',{recursive:true});
await cp('node_modules/three/build','vendor/three',{recursive:true});
await cp('node_modules/three/LICENSE','vendor/three/LICENSE');
await mkdir('vendor/rapier',{recursive:true});
await cp('node_modules/@dimforge/rapier3d-compat','vendor/rapier',{recursive:true});

await mkdir('vendor/jolt',{recursive:true});
await cp('node_modules/jolt-physics/dist','vendor/jolt',{recursive:true});

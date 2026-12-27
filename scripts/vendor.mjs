import {mkdir,cp} from 'node:fs/promises';
await mkdir('vendor/three',{recursive:true});
await cp('node_modules/three/build','vendor/three',{recursive:true});
await cp('node_modules/three/LICENSE','vendor/three/LICENSE');

await mkdir('vendor/jolt',{recursive:true});
await cp('node_modules/jolt-physics/dist','vendor/jolt',{recursive:true});

// Keep loaders and their relative dependencies on the pinned Three.js version.
await cp('node_modules/three/examples/jsm','vendor/three/addons',{recursive:true});

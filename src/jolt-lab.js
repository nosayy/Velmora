// Browser entrypoint. The same runtime is exercised by integration tests.
import {startLab} from './jolt-lab-runtime.js?v=118';
const hud=document.querySelector('#hud');
try {
 const T=await import('../vendor/three/three.module.js');
 const init=(await import('../vendor/jolt/jolt-physics.wasm-compat.js')).default;
 const J=await init();
 startLab({T,J});
} catch(error){
 const message=String(error?.message??error);
 hud.textContent=/WebGL/i.test(message)?'VELMORA | 118 | WebGL 2 nie je dostupné v tomto prehliadači. Skús zariadenie s podporou WebGL 2.':'VELMORA | 118 | Chyba spustenia: '+message;
 console.error(error);
}


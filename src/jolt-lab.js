// Browser entrypoint. The same runtime is exercised by integration tests.
import {startLab} from './jolt-lab-runtime.js?v=hero1';
const hud=document.querySelector('#hud');
try {
 const T=await import('../vendor/three/three.module.js');
 const init=(await import('../vendor/jolt/jolt-physics.wasm-compat.js')).default;
 const J=await init();
 let characterAsset=null;
 try{
  const response=await fetch(new URL('./assets/characters/manifest.json?v=hero1',import.meta.url));
  if(response.ok){
   const manifest=await response.json();
   if(manifest.enabled===true){
    const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
    const {tryCharacterAsset}=await import('./core/character-asset.js?v=hero1');
    const url=new URL(manifest.model,new URL('./assets/characters/',import.meta.url));
    if(url.origin!==location.origin||!url.pathname.startsWith(new URL('./assets/characters/',import.meta.url).pathname))throw new Error('Character must be a local asset');
    const result=await tryCharacterAsset(T,new GLTFLoader(),url.href,manifest.clips,manifest.alignment);
    characterAsset=result.asset;
    if(result.error)console.warn('Character fallback:',result.error);
   }
  }
 }catch(error){console.warn('Character fallback:',error);}
 startLab({T,J,characterAsset});
} catch(error){
 const message=String(error?.message??error);
 hud.textContent=/WebGL/i.test(message)?'VELMORA | 119 | WebGL 2 nie je dostupné v tomto prehliadači. Skús zariadenie s podporou WebGL 2.':'VELMORA | 119 | Chyba spustenia: '+message;
 console.error(error);
}



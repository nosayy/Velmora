import {createClipController} from './character-clips.js?v=hero2';
export async function loadCharacterAsset(T, loader, url, mapping, alignment={}){
 let gltf;
 try{
  gltf=await loader.loadAsync(url);
  const scene=gltf.scene;
  const {scale=1,yaw=0,offsetY=0,stateOffsets={},nativeGait=null}=alignment;
  if(![scale,yaw,offsetY,...Object.values(stateOffsets)].every(Number.isFinite)||scale<=0)throw new Error('Invalid character alignment');
  const wrapper=new T.Group();wrapper.scale.setScalar(scale);wrapper.rotation.y=yaw;wrapper.position.y=offsetY;wrapper.add(scene);
  const controller=createClipController(T,scene,gltf.animations,mapping,{nativeGait});
  let last=null,gaitPhase=0;
  const targets={walk:1.6,jog:3.2,run:4.5,crouchWalk:.8,swim:1.5,dive:1.2};
  return {scene:wrapper,controller,
   update(m,dt){
    const state=m.state==='swim'&&m.speed<.12&&mapping.swimIdle?'swimIdle':m.state;
    const offset=stateOffsets[state]??offsetY;
    const snap=last!==null&&Math.abs(offset-wrapper.position.y)>.25;
    wrapper.position.y=offset;
    wrapper.position.z=state==='crawl'||state==='prone'?.12:0;
    const speed=targets[state]?Math.max(.25,(m.gaitSpeed??m.speed)/targets[state]):1;
    if(nativeGait&&['idle','walk','jog','run'].includes(state)){
     // Clip-native stance timing, synchronized on one continuous phase.
     // Source stance travel estimates: walk ~1.44 m/cycle, run ~3.05 m/cycle.
     const v=Math.max(0,Math.min(5.5,m.gaitSpeed??m.speed));
     const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
     const move=state==='idle'?0:smooth(v/.85);
     const run=smooth((v-1.6)/(4.5-1.6));
     const stride=1.44+(3.05-1.44)*run;
     if(move>0)gaitPhase=(gaitPhase+Math.max(0,Math.min(.1,dt))*v/stride*2*Math.PI)%(2*Math.PI);
     const active=controller.update(state,dt,1,{snap,phase:gaitPhase,
      weights:{idle:1-move,walk:move*(1-run),run:move*run},
      phaseOffsets:{run:.055*2*Math.PI}});
     last=active?state:null;return active;
    }
    const phase=state==='ladder'||state==='crawl'?m.phase:null;
    const active=controller.update(state,dt,speed,{snap,phase});
    last=active?state:null;return active;
   },
   reset(){last=null;gaitPhase=0;controller.reset();}
  };
 }catch(error){
  if(gltf?.scene)gltf.scene.traverse(n=>{n.geometry?.dispose();for(const m of (Array.isArray(n.material)?n.material:[n.material]))m?.dispose();});
  throw error;
 }
}
export async function tryCharacterAsset(T,loader,url,mapping,alignment={}){
 try{return {asset:await loadCharacterAsset(T,loader,url,mapping,alignment),error:null};}
 catch(error){return {asset:null,error:String(error?.message??error)};}
}


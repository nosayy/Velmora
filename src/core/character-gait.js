// Distance-matched procedural gait. Local forward is -Z; feet move backwards
// relative to the root through stance, then return in a smooth swing.
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
export const GROUND_GAITS=new Set(['idle','walk','jog','run','crouchIdle','crouchWalk']);
export function gaitProfile(speed,crouch=false){
 const v=clamp(speed,0,5.5),run=clamp((v-1.6)/3,0,1),weight=clamp(v/.65,0,1);
 return {stride:crouch?lerp(.30,.58,clamp(v/.8,0,1)):clamp(.42+.24*v,.42,1.67),
  duty:crouch?.68:lerp(.64,.44,run),lift:(crouch?.075:lerp(.085,.20,run))*weight,
  weight,run};
}
export function gaitFoot(phase,side,profile){
 const t=((phase/TAU+(side==='R'?.5:0))%1+1)%1;
 const travel=profile.stride*profile.duty;
 if(t<profile.duty)return {z:(-travel/2+profile.stride*t)*profile.weight,lift:0,planted:true};
 const swing=(t-profile.duty)/(1-profile.duty),ease=swing*swing*(3-2*swing);
 return {z:(travel/2-travel*ease)*profile.weight,lift:profile.lift*Math.sin(Math.PI*swing)**2,planted:false};
}
export function isPlantPhase(state,phase,speed,side){
 if(state==='idle'||state==='crouchIdle')return true;
 return gaitFoot(phase,side,gaitProfile(speed,state==='crouchWalk')).planted;
}

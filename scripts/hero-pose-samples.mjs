import {characterJoints} from '../src/core/character-visual.js';
const samples={};
for(const [state,duration,speed] of [['crawl',1.2,.6],['prone',1,0],['ladder',1.2,.6],['hang',1,0],['dive',1.3,1.5]]){
 const frames=Array.from({length:31},(_,i)=>characterJoints(state,i/30*Math.PI*2,speed));
 samples[state]={duration,frames};
}
console.log(JSON.stringify(samples));

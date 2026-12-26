// Smart Controls: stable two-slot gameplay input; no new button for every mechanic.
// Contexts must be selected from accepted physical stance, never the requested stance.
const contexts=Object.freeze([
 Object.freeze({primary:Object.freeze({label:'Skok',command:'jump'}),secondary:Object.freeze({label:'Prikrčiť',command:'crouch'})}),
 Object.freeze({primary:Object.freeze({label:'Vstať',command:'stand'}),secondary:Object.freeze({label:'Plaziť',command:'crawl'})}),
 Object.freeze({primary:Object.freeze({label:'Prikrčiť',command:'crouch'}),secondary:null})
]);
export function movementActions(mode){return contexts[mode]??contexts[0];}
export function actionRequest(mode,slot){return movementActions(mode)[slot]?.command??null;}

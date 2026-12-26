// Contexts reflect accepted physical stance. Automatic passage needs only movement.
const contexts=Object.freeze([
 Object.freeze({primary:Object.freeze({label:'Skok',command:'jump'}),secondary:Object.freeze({label:'Prikrčiť',command:'crouch'})}),
 Object.freeze({primary:Object.freeze({label:'Vstať',command:'stand'}),secondary:null}),
 Object.freeze({primary:Object.freeze({label:'Prikrčiť',command:'crouch'}),secondary:null})
]);
const automatic=Object.freeze({primary:null,secondary:null});
export function movementActions(mode,locked=false){return locked?automatic:contexts[mode]??contexts[0];}
export function actionRequest(mode,slot,locked=false){return movementActions(mode,locked)[slot]?.command??null;}

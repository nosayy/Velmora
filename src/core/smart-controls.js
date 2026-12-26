// Contexts reflect accepted physical stance. Automatic passage needs only movement.
const contexts=Object.freeze([
 Object.freeze({primary:Object.freeze({label:'Skok',command:'jump'}),secondary:Object.freeze({label:'Prikrčiť',command:'crouch'})}),
 Object.freeze({primary:Object.freeze({label:'Vstať',command:'stand'}),secondary:null}),
 Object.freeze({primary:Object.freeze({label:'Prikrčiť',command:'crouch'}),secondary:null})
]);
const automatic=Object.freeze({primary:null,secondary:null});
const traversalActions=Object.freeze({moving:automatic,swim:{primary:{label:"Ponoriť",command:"dive"},secondary:null},dive:{primary:{label:"Vynoriť",command:"surface"},secondary:null},hang:{primary:{label:'Vyliezť',command:'traverse'},secondary:{label:'Pustiť',command:'release'}},ladder:{primary:{label:'Pustiť',command:'release'},secondary:null},ledgeNear:{primary:{label:'Vyliezť',command:'traverse'},secondary:contexts[0].primary},ladderNear:{primary:{label:'Liezť',command:'traverse'},secondary:contexts[0].primary}});
export function movementActions(mode,locked=false,context=null){return locked?automatic:(mode===0||context==="swim"||context==="dive")&&traversalActions[context]?traversalActions[context]:contexts[mode]??contexts[0];}
export function actionRequest(mode,slot,locked=false,context=null){return movementActions(mode,locked,context)[slot]?.command??null;}


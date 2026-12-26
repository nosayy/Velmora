// Geometry policy independent of Rapier's internal autostep calibration.
// Heights are measured from the supporting surface, not capsule center.
export function stepEligibility({grounded,jumping=false,rise,tread,clearance,normalY,dynamic=false},{maxRise=.25,minTread=.20,maxSlope=45,tolerance=.001}={}){
 if(!grounded||jumping||dynamic)return false;
 if(![rise,tread,normalY].every(Number.isFinite)||clearance!==true)return false;
 return rise>tolerance&&rise<=maxRise+tolerance&&tread>=minTread&&normalY>=Math.cos(maxSlope*Math.PI/180);
}

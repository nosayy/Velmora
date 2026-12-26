export const profiles=Object.freeze({low:.75,medium:1,high:1.5,extreme:2});
export function normalize(value){return {profile:Object.hasOwn(profiles,value?.profile)?value.profile:'medium',sensitivity:typeof value?.sensitivity==='number'&&Number.isFinite(value.sensitivity)?Math.max(.5,Math.min(2,value.sensitivity)):1};}
export function load(){try{return normalize(JSON.parse(localStorage.getItem('velmora.settings.v1')))}catch{return normalize(null)}}
export function save(value){try{localStorage.setItem('velmora.settings.v1',JSON.stringify(normalize(value)));return true}catch{return false}}

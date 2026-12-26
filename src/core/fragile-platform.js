export function stressStep(stress,loaded,dt){return Math.max(0,Math.min(1,stress+(loaded?dt/2.5:-dt/5)));}

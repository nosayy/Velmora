// Rolling foreground frame-time window. Bounded memory; sorts only on HUD refresh.
export class FrameMetrics {
 constructor(capacity=1200){this.capacity=capacity;this.samples=new Float64Array(capacity);this.reset();}
 reset(){this.last=null;this.count=0;this.next=0;this.total=0;this.steps=0;this.long=0;this.calls=null;this.triangles=null;}
 record(now,steps=0,render){
  if(Number.isFinite(now)&&this.last!==null&&now>this.last){
   const dt=now-this.last;if(this.count===this.capacity){const old=this.samples[this.next];this.total-=old;if(old>50)this.long--;}else this.count++;
   this.samples[this.next]=dt;this.next=(this.next+1)%this.capacity;this.total+=dt;if(dt>50)this.long++;
  }
  if(Number.isFinite(now))this.last=now;
  this.steps=steps;this.calls=Number.isFinite(render?.calls)?render.calls:null;this.triangles=Number.isFinite(render?.triangles)?render.triangles:null;
 }
 summary(){
  if(!this.count)return {fps:null,p95:null,low1:null,long:0,count:0,seconds:0,steps:this.steps,calls:this.calls,triangles:this.triangles};
  const sorted=Array.from(this.samples.subarray(0,this.count)).sort((a,b)=>a-b),worst=Math.max(1,Math.ceil(this.count*.01)),slow=sorted.slice(-worst).reduce((a,b)=>a+b,0)/worst;
  return {fps:Math.round(1000*this.count/this.total),p95:sorted[Math.ceil(this.count*.95)-1],low1:Math.round(1000/slow),long:this.long,count:this.count,seconds:this.total/1000,steps:this.steps,calls:this.calls,triangles:this.triangles};
 }
}
export function formatMetrics(m,dpr,distance){
 const n=v=>Number.isFinite(v)?v.toLocaleString('sk-SK'):'–';
 return 'Okno '+m.seconds.toFixed(1)+' s / '+m.count+' snímok\nFPS '+n(m.fps)+' | 1 % low '+n(m.low1)+'\nP95 '+(m.p95===null?'–':m.p95.toFixed(1))+' ms | >50 ms: '+m.long+'\nDraw calls '+n(m.calls)+' | trojuholníky '+n(m.triangles)+'\nFyzika: '+m.steps+' krokov/snímku | DPR '+dpr.toFixed(2)+'\nKamera '+distance.toFixed(2)+' m';
}

let batch='A',samples=[],current=null,serial=0,requestId=0
function analyse(x,sr,demo=false){
 let peak=0,at=0,power=0
 const bars=new Float32Array(350)
 for(let i=0;i<x.length;i++){
  let a=Math.abs(x[i]);if(a>peak){peak=a;at=i}
  power+=a*a;let j=Math.floor(i*bars.length/x.length);bars[j]=Math.max(a,bars[j])
 }
 let seconds=x.length/sr,N=Math.round(sr*.2),error=seconds<.35?'short':peak<.025?'quiet':peak>=.995?'clip':at+N>x.length?'late':''
 let hz=null,spectrum=[]
 if(!error){
  const w=Float64Array.from(x.subarray(at,at+N),(v,i)=>v*(.5-.5*Math.cos(2*Math.PI*i/(N-1))))
  for(let f=60;f<=300;f++){
   let a=0,b=0,omega=f*2*Math.PI/sr
   for(let i=0;i<N;i++){a+=w[i]*Math.cos(omega*i);b+=w[i]*Math.sin(omega*i)}
   spectrum.push(Math.hypot(a,b))
  }
  const max=Math.max(...spectrum)
  if(max<1e-5)error='quiet'
  else hz=60+spectrum.indexOf(max)
 }
 return {bars,spectrum,error,hz,seconds,rms:Math.sqrt(power/x.length),demo}
}
function example(){
 let seed=19
 return analyse(Float32Array.from({length:16000},(_,i)=>{
  const t=(i-2400)/16000
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return t<0?0:Math.exp(-24*t)*(.74*Math.sin(2*Math.PI*t*132)+.18*(seed/4294967296-.5))
 }),16000,true)
}
function render(){
 $main.innerHTML=head()+`<div class="layout"><article>
 <div class="row"><h2>WAV · 0.35 – 15 s</h2><div class="actions">${btn('load',L('file'),'primary')+btn('demo',L('demo'))}<input type="file" id="audio" accept="audio/*" hidden></div></div>
 <canvas id="plot" width="1000" height="394" style="width:100%;margin:18px 0;border-radius:14px"></canvas>
 <div class="row"><div><small>${L('peak')} · 60 – 300 Hz</small><div class="big" id="quality"></div></div><div id="signal"></div></div>
 </article><aside><label>${L('batch')}<input id="batch" maxlength="16" required value="${E(batch)}" pattern="[a-zA-Z0-9_]{1,16}"></label>
 <label>g<input type="number" id="weight" min="1" max="100000" placeholder="—"></label><label>${L('measured')} · °Bx<input id="brix" type="number" min="0" max="100" step=".1" placeholder="—"></label>
 ${btn('save',L('save'),'primary wide')}</aside></div>
 <article style="margin-top:18px"><div class="row"><h2>${L('batch')} · <span id="mean"></span></h2>${btn('export',L('export')+' CSV')}</div><div class="scroll" id="samples"></div></article>`
 $('#load').onclick=()=>$('#audio').click()
 $('#demo').onclick=()=>{requestId++;current=example();count();plot()}
 $('#audio').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  const id=++requestId;e.target.value='';current=null;plot()
  try{
   if(f.size>12e6)throw Error()
   const a=await new OfflineAudioContext(1,1,16000).decodeAudioData(await f.arrayBuffer())
   if(id!==requestId)return
   if(a.duration>15||a.duration<=0)throw Error()
   current=analyse(a.getChannelData(0),a.sampleRate);count();plot()
  }catch{if(id===requestId)toast(L('error'))}
 }
 $('#batch').oninput=e=>{batch=e.target.value;table()}
 $('#save').onclick=()=>{
  for(const k of ['batch','weight','brix'])if(!$('#'+k).reportValidity())return
  samples.push({id:++serial,batch,hz:current.hz,weight:$('#weight').value,brix:$('#brix').value,demo:current.demo})
  current=null;$('#weight').value='';$('#brix').value='';count();plot();table()
 }
 $('#export').onclick=()=>download('samples.csv','id,batch,band_peak_hz,grams,measured_brix,synthetic\n'+samples.map(r=>Object.values(r).join(',')).join('\n'),'text/csv')
 plot();table()
}
function plot(){
 const c=$('#plot').getContext('2d'),r=current
 c.fillStyle='#10352f';c.fillRect(0,0,1000,394);c.fillStyle='#22544c'
 for(let x=20;x<1000;x+=40)c.fillRect(x,0,1,394)
 for(let y=20;y<390;y+=40)c.fillRect(0,y,1000,1)
 c.fillStyle='#b8facb';c.fillRect(32,106,936,2)
 if(r){
  r.bars.forEach((v,i)=>c.fillRect(32+i*936/350,106-90*v,2,180*v))
  const max=Math.max(1e-8,...r.spectrum)
  r.spectrum.forEach((v,i)=>{c.fillStyle=i+60===r.hz?'#ffc35d':'#72d8bb';c.fillRect(32+i*932/240,345,3,-140*v/max)})
 }
 c.fillStyle='#e4ffea';c.font='22px sans-serif';c.fillText('60 Hz',32,376);c.fillText('300 Hz',885,376)
 if(!r)c.fillText(L('file')+'  /  '+L('demo'),45,235)
 $('#quality').textContent=!r?'—':r.error?L(r.error):r.hz+' Hz'
 $('#signal').innerHTML=r?`${r.demo?L('demo')+' · ':''}${r.seconds.toFixed(2)} s<br>RMS ${r.rms.toFixed(4)}`:''
 $('#save').disabled=!r||!!r.error
}
function table(){
 const matching=samples.filter(r=>r.batch===batch&&!r.demo)
 $('#mean').textContent=batch+'　n = '+matching.length+(matching.length?'　μ = '+(matching.reduce((s,r)=>s+r.hz,0)/matching.length).toFixed(1)+' Hz':'')
 $('#samples').innerHTML=`<table><tr><th>ID</th><th>${L('batch')}</th><th>Hz</th><th>g</th><th>°Bx</th><th></th></tr>${samples.map((r,i)=>`<tr><td>${r.id} ${r.demo?L('demo'):''}</td><td>${E(r.batch)}</td><td>${r.hz}</td><td>${r.weight||'—'}</td><td><input aria-label="°Bx" type="number" min="0" max="100" step=".1" id="b${i}" value="${r.brix}" style="width:90px"></td><td>${btn('d'+i,L('del'))}</td></tr>`).join('')}</table>`
 samples.forEach((r,i)=>{
  $('#d'+i).onclick=()=>{samples.splice(i,1);table()}
  $('#b'+i).onchange=e=>{if(e.target.reportValidity())r.brix=e.target.value;else e.target.value=r.brix}
 })
 $('#export').disabled=!samples.length
}
window.addEventListener('beforeunload',e=>{if(samples.length){e.preventDefault();e.returnValue=true}})

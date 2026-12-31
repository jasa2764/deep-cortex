'use strict';
const $=s=>document.getElementById(s);
function tabs(id,labels,fn){
 const el=$(id)
 for(const name of labels){
  const b=document.createElement('button');b.type='button';b.textContent=name
  b.onclick=()=>{for(const o of el.children){o.classList.toggle('active',o===b);o.setAttribute('aria-pressed',o===b)}fn(name)}
  el.append(b)
 }
 el.firstChild.click()
}
function sim(){
 const a=100-$('upper').value,b=100-$('deep').value,share=100*b/(a+b)
 $('uval').value=100-a+'%';$('dval').value=100-b+'%'
 $('counts').innerHTML=[[100,100,'Starting sample'],[a,b,'Remaining sample']].map(([u,d,label])=>label+' · '+u+' superficial / '+d+' deep<div class="bar"><i style="width:'+u/2+'%"></i><b style="width:'+d/2+'%"></b></div>').join('')
 $('interpret').textContent='Deep neurons (rust) '+(b===100?'stay at 100':'fall from 100 to '+b)+'. Their share '+(share===50?'stays at 50%.':(share>50?'rises':'falls')+' from 50% to '+share.toFixed(1)+'%.')
}
$('upper').oninput=$('deep').oninput=sim;sim()
const types={'L5 IT':[146,46,'Intratelencephalic','Projects within the forebrain, including to other cortical areas.'],'L5 ET':[146,238,'Extratelencephalic','Sends signals beyond the forebrain, for example towards the brainstem.'],'L5/6 NP':[172,104,'Near-projecting','Arbours concentrate close to the cell body. This group spans layers 5 and 6.'],'L6 IT':[204,46,'Intratelencephalic','Shares broad projection targets with L5 IT. Comparing the two keeps the projection class similar while varying depth.'],'L6 CT':[204,171,'Corticothalamic','Sends cortical feedback to the thalamus. This raises a question about how disease affects signals travelling between the two.'],'L6b':[249,0,'Layer 6b','Lies next to the white matter. Its projection targets are less well characterised, so no single target is assigned.']}
tabs('classes',Object.keys(types),key=>{
 const [y,t,n,d]=types[key];$('cell').textContent=key+' · '+n;$('desc').textContent=d
 $('circuit').innerHTML=['L1–4','L5','L6','L6b'].map((l,i)=>'<rect x="0" y="'+[10,117,176,231][i]+'" width="200" height="'+[105,57,53,37][i]+'" fill="'+['#e9efea','#c1ded9','#a3ccc8','#86b4b4'][i]+'"/><text x="12" y="'+[63,151,210,255][i]+'">'+l+'</text>').join('')+'<text x="10" y="288" fill="#526969">White matter</text>'+['Other cortex','Local cells','Thalamus','Brainstem'].map((l,i)=>{let m=[46,104,171,238][i];return '<text x="295" y="'+(m+5)+'" fill="'+(m===t?'#a04623':'#617975')+'">'+l+'</text>'}).join('')+'<path d="M105 '+y+'v-42m-17 16 17-16 17 16m-17 26-19 12m19-12 19 12" fill="none" stroke="#00645f" stroke-width="3"/><circle cx="105" cy="'+y+'" r="9" fill="#00645f"/>'+(t?'<path d="M115 '+y+' C200 '+y+' 205 '+t+' 275 '+t+'l-10 -6m10 6-10 6" fill="none" stroke="#a04623" stroke-width="3"/>':'')
})
let all=false,selected='GRM4'
const names=Object.keys(atlas.genes)
function show(){
 const g=selected,entry=atlas.genes[g]
 const a=atlas.cells.map((v,i)=>[v,entry[1][i]]).filter(r=>r[1]!=null).sort((a,b)=>b[1]-a[1])
 $('gtitle').textContent=g+' · RNA abundance (nCPM)'
 $('bars').replaceChildren()
 for(const [n,v] of a.slice(0,all?a.length:8)){
 const row=document.createElement('div');row.className='row'
 const s=document.createElement('span'),i=document.createElement('i'),b=document.createElement('b')
 s.textContent=n;i.style.width=(v/(a[0][1]||1)*100)+'%';b.textContent=v;row.append(s,i,b);$('bars').append(row)}
 $('info').textContent=entry[0]+' · '+(all?'All ':'Highest eight of ')+a.length+' neuronal groups. Bars are scaled to this gene.'
 $('hpa').href='https://www.proteinatlas.org/'+entry[0]+'-'+encodeURIComponent(g)
 $('more').textContent=all?'Show top eight':'Show all groups'
}
function lookup(g){
 const key=g.trim().toUpperCase()
 if(!Object.hasOwn(atlas.genes,key)){$('info').textContent='No exact match. The chart still shows '+selected+'. Try another gene symbol.';return}
 $('gene').value=selected=key;show()
}
$('gene').oninput=e=>{$('suggest').replaceChildren(...names.filter(x=>x.startsWith(e.target.value.toUpperCase())).slice(0,12).map(x=>new Option(x,x)))}
document.querySelector('form').onsubmit=e=>{e.preventDefault();lookup($('gene').value)}
$('more').onclick=()=>{all=!all;show()}
for(const [family,gs] of Object.entries({'Glutamate':['GRM1','GRM4','GRIA4'],'Acetylcholine':['CHRM1','CHRM2','CHRNA7'],'Other signalling genes':['NPTX2','GABRA1','DRD2']})){
 const h=document.createElement('b');h.textContent=family;const div=document.createElement('div');div.className='wrap'
 for(const g of gs){let b=document.createElement('button');b.textContent=g;b.onclick=()=>lookup(g);div.append(b)}
 $('genes').append(h,div)
}
show()
function renderer(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!gl)return
 const program=gl.createProgram()
 function shader(type,s){
  let sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\n'+s);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(program,sh)
 }
 shader(gl.VERTEX_SHADER,`in vec3 point,direction;in float part;
 uniform mat3 rotation; uniform vec2 scale;
 uniform vec3 color[6]; uniform bool pick; out vec3 lit;
 void main(){
  vec3 p=rotation*point,n=normalize(rotation*direction);
  gl_Position=vec4(p.xz*scale,p.y*.005,1.);
  int id=int(part+.5);
  vec3 albedo=color[id];
  float edge=pow(max(0.,1.-abs(n.y)),3.);
  float diffuse=max(0.,dot(n,normalize(vec3(-.48,-.82,.75))));
  float spec=pow(max(0.,dot(n,normalize(vec3(-.3,-1.,.42)))),20.);
  lit=pick?vec3(float(id)/255.,0.,0.):albedo*(.34+.68*diffuse)+vec3(.22,.31,.34)*edge+.09*spec;
 }`)
 shader(gl.FRAGMENT_SHADER,`precision highp float; in vec3 lit;out vec4 frag;void main(){frag=vec4(lit,1.);}`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 function bytes(k){let a=atob(mesh[k]),b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);return b}
 for(let k of ['point','direction']){
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,bytes(k),gl.STATIC_DRAW)
  let slot=gl.getAttribLocation(program,k);gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,k==='part'?1:3,gl.FLOAT,false,0,0)
 }
 const faces=bytes('faces')
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,faces,gl.STATIC_DRAW)
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.DITHER)
 const loc=n=>gl.getUniformLocation(program,n)
 return function(m,sx,sy,paints,hit){
  let w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2)
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.uniformMatrix3fv(loc('rotation'),false,m)
  gl.uniform2f(loc('scale'),sx,sy)
  gl.uniform1i(loc('pick'),hit?1:0)
  gl.uniform3fv(loc('color[0]'),paints.flatMap(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255)))
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.drawElements(gl.TRIANGLES,0,gl.UNSIGNED_INT,0)
  gl.clear(gl.DEPTH_BUFFER_BIT)
  gl.drawElements(gl.TRIANGLES,faces.length/4-0,gl.UNSIGNED_INT,0*4)
  if(hit){
   let p=new Uint8Array(4)
   gl.readPixels(Math.floor(hit[0]*d),canvas.height-1-Math.floor(hit[1]*d),1,1,gl.RGBA,gl.UNSIGNED_BYTE,p)
   return null
  }
 }
}
const cortex={MTG:['Middle temporal gyrus','Outer temporal cortex. This is where the SEA-AD study examined cell vulnerability.',-57,-26,-11,90,0],DFC:['Dorsolateral frontal cortex','High on the outer frontal surface.',-42,32,35,110,15],V1C:['Primary visual cortex','At the back of the brain, largely on the inner surface.',-10,-88,3,-60,0],MEC:['Medial entorhinal cortex','On the inner side of the temporal lobe.',-22,-14,-30,-95,-35],HIP:['Hippocampus','A structure beneath the temporal surface. The marker is projected through the tissue.',-26,-23,-14,-95,-25]}
const canvas=document.querySelector('canvas')
let render;try{render=renderer(canvas)}catch(e){console.warn('Static anatomy view')}
let angle=90,tilt=0,area='MTG',hold,loop
function draw(){
 if(!render)return
 const w=canvas.clientWidth,h=canvas.clientHeight,a=angle*Math.PI/180,t=tilt*Math.PI/180,c=Math.cos(a),s=Math.sin(a),u=Math.cos(t),v=Math.sin(t)
 const m=[c,u*s,v*s,-s,u*c,v*c,0,-v,u],scale=Math.min(w/104,h/91)
 render(m,scale/w,scale/h,['#c3d5d4'])
 const [,,x,y,z]=cortex[area]
 $('dot').style.left=w/2+scale*(c*(x+38)-s*(y+19))/2+'px'
 $('dot').style.top=h/2-scale*(v*s*(x+38)+v*c*(y+19)+u*(z-10))/2+'px'
}
function stop(){cancelAnimationFrame(loop);loop=null;$('spin').textContent='Rotate'}
function reset(){stop();angle=cortex[area][5];tilt=cortex[area][6];draw()}
tabs('areas',Object.keys(cortex),r=>{area=r;$('area').textContent=cortex[r].slice(0,2).join(' · ');reset()})
if(render){
 $('reset').onclick=reset
 $('spin').onclick=()=>{if(loop)return stop();$('spin').textContent='Pause';function tick(){angle+=.45;draw();loop=requestAnimationFrame(tick)}tick()}
 canvas.onpointerdown=e=>{stop();hold=[e.clientX,e.clientY,angle,tilt];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(hold){angle=hold[2]+(e.clientX-hold[0])*.55;tilt=hold[3]+(e.clientY-hold[1])*.55;draw()}}
 canvas.onpointerup=canvas.onpointercancel=()=>hold=null
 new ResizeObserver(draw).observe(canvas)
}else{
 canvas.hidden=$('reset').hidden=$('spin').hidden=$('dot').hidden=true;document.querySelector('#model img').hidden=false;$('drag').textContent='Static lateral view · WebGL unavailable'
}

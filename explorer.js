(()=>{
 const {groups,families,values}=receptors, allGenes=Object.keys(values).sort()
 const reg=$('region'),family=$('family'),first=$('first'),second=$('second'),pick=$('pick')
 const cap=s=>s[0].toUpperCase()+s.slice(1)
 const fill=(el,list,lab=x=>x)=>el.replaceChildren(...list.map(x=>new Option(lab(x),x)))
 const name=i=>groups[i][1]+' · '+groups[i][2]
 const number=n=>n.toLocaleString('en-US',{maximumFractionDigits:1})
 const panel=()=>families[family.value]||allGenes
 let ids=[],expanded=false
 fill(reg,[...new Set(groups.map(r=>r[0]))].sort(),cap)
 fill(family,['All families',...Object.keys(families)])
 fill(pick,allGenes)
 function regionChange(){
  ids=groups.map((g,i)=>g[0]===reg.value?i:-1).filter(i=>i>=0)
  fill(first,ids,name);fill(second,ids,name);second.selectedIndex=1
  draw()
 }
 function resetAtlas(){reg.value='cerebral cortex';family.value='Glutamate';pick.value='GRM4';expanded=false;regionChange()}
 function ranks(){
  const list=[...panel()].sort((a,b)=>values[b][first.value]-values[a][first.value]||a.localeCompare(b))
  const peak=Math.max(.1,...list.flatMap(g=>[values[g][first.value],values[g][second.value]]))
  $('ranktitle').textContent=family.value+' · '+list.length+' genes'
  const box=$('ranks');box.replaceChildren()
  const head=document.createElement('div');head.className='pair';head.innerHTML='<strong>Gene</strong><span>nCPM</span><span class="one">A</span><span class="two">B</span>';box.append(head)
  for(const g of list.slice(0,expanded?list.length:10)){
   const a=values[g][first.value],b=values[g][second.value]
   const btn=document.createElement('button');btn.className='pair';btn.setAttribute('aria-pressed',pick.value===g)
   btn.innerHTML='<strong>'+g+'</strong><span><i style="width:'+100*a/peak+'%"></i><i style="width:'+100*b/peak+'%"></i></span><span class="one">'+number(a)+'</span><span class="two">'+number(b)+'</span>'
   btn.onclick=()=>{pick.value=g;map();box.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',el===btn))}
   box.append(btn)
  }
  $('expand').hidden=list.length<=10;$('expand').textContent=expanded?'Show top ten':'Show all '+list.length+' genes'
 }
 function map(){
  const g=pick.value,vector=values[g],mx=Math.max(...ids.map(i=>vector[i]))
  $('maptitle').textContent=g+' · '+ids.length+' clusters in '+reg.value
  $('maxval').textContent=number(mx)+' nCPM'
  $('squares').replaceChildren()
  for(const i of ids){
   const t=mx?Math.log1p(vector[i])/Math.log1p(mx):0,b=document.createElement('button')
   b.textContent=groups[i][1].slice(2);b.className='tile'+(i==first.value?' chosen':i==second.value?' other':'')
   b.style.background='rgb('+[224-224*t,235-151*t,230-151*t].map(Math.round).join(',')+')';b.style.color=t>.53?'white':'#102b32'
   b.title=name(i)+' · '+number(vector[i])+' nCPM';b.setAttribute('aria-label',b.title)
   b.onclick=()=>{if(i==second.value)second.value=first.value;first.value=i;draw()}
   $('squares').append(b)
  }
  $('detail').textContent=g+' in '+name(first.value)+' (A): '+number(vector[first.value])+' nCPM. In '+name(second.value)+' (B): '+number(vector[second.value])+' nCPM.'
 }
 function draw(){ranks();map()}
 function distinct(a,b){if(a.value===b.value)b.selectedIndex=(a.selectedIndex+1)%ids.length;draw()}
 first.onchange=()=>distinct(first,second);second.onchange=()=>distinct(second,first)
 reg.onchange=regionChange
 family.onchange=()=>{expanded=false;pick.value=panel()[0];draw()}
 pick.onchange=()=>{family.value=Object.keys(families).find(k=>families[k].includes(pick.value));expanded=false;draw()}
 $('goGene').onclick=()=>lookup(pick.value)
 $('swap').onclick=()=>{const a=first.value;first.value=second.value;second.value=a;draw()}
 $('restore').onclick=resetAtlas
 $('expand').onclick=()=>{expanded=!expanded;ranks()}
 $('save').onclick=()=>{
  const csv=[['region','cluster','cell_type','gene','nCPM'],...ids.flatMap(i=>allGenes.map(g=>[...groups[i].slice(0,3),g,values[g][i]]))]
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([csv.map(r=>r.map(s=>JSON.stringify(s)).join(',')).join('\n')],{type:'text/csv'}))
  a.download='HPA-'+reg.value.replaceAll(' ','-')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 resetAtlas()
})()

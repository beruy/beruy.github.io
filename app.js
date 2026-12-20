const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const prefs={get(k){try{return localStorage.getItem(k)}catch{}},set(k,v){try{localStorage.setItem(k,v)}catch{}}}
let records=[], loadState="loading", view=prefs.get('view')==='list'?'list':'grid'
const palette=[['#e3eeff','#163c82'],['#e0f3ec','#13584f'],['#ede8ff','#4c3592'],['#ffefdd','#864117'],['#e1f2fa','#1f4e75'],['#f9e4e8','#753547'],['#e2eeff','#2247a2'],['#e3f3ef','#185765'],['#eee8ff','#5e438c']]
const langColors={Kotlin:'#9a51de',Python:'#3678b0',Shell:'#579630'}
function art(r,full=false){
 if(r.name==='OpenChess'){
  const board='<img src="art/openchess-board.webp" width="1536" height="1536" alt="Women in Physics in ivory against bronze physicists on the emerald chessboard">'
  const screenshot='art/openchess-themes.webp'
  if(!full)return '<div class="board-crop" aria-hidden="true"><img src="'+screenshot+'" alt="" width="1301" height="2048"></div>'
  const shot=(url,alt)=>link(url,'<img src="'+url+'" width="1301" height="2048" alt="'+alt+'">Open full screenshot ↗')
  return '<figure class="board"><div class="gallery" role="group" aria-label="OpenChess images">'+
   '<button aria-pressed="true" data-panel="lineup" aria-controls="lineup">Who is who</button>'+
   '<button aria-pressed="false" data-panel="themes" aria-controls="themes">Themes</button>'+
   '<button aria-pressed="false" data-panel="duel" aria-controls="duel">Board preview</button></div>'+
   '<div id="lineup" class="app-shot">'+shot('art/openchess-who-is-who.webp','OpenChess Who is who menu with Lise Meitner selected as king on the emerald board')+'</div>'+
   '<div id="themes" class="app-shot" hidden>'+shot(screenshot,'OpenChess Themes and settings, including Women vs Men collector')+'</div>'+
   '<div id="duel" hidden>'+board+'Physicists’ Duel</div></figure>'
 }
 const [tint,ink]=palette[r.art]
 return '<div class="art" aria-hidden="true" style="--tint:'+tint+';--ink:'+ink+'"><img src="art/'+r.art+'.webp" alt=""></div>'
}
const dateFmt=new Intl.DateTimeFormat('en-US',{year:'numeric',month:'short',day:'numeric'})
const link=(url,label,cl='')=>'<a class="'+cl+'" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+label+'</a>'
const paper=r=>r.doi?link('https://doi.org/'+r.doi,'DOI '+esc(r.doi),'doi'):''
function meta(r){
 const lang=r.language?'<span><i style="background:'+(langColors[r.language]||'#5680ab')+'"></i>'+esc(r.language)+'</span>':'<span>'+esc(r.topic)+'</span>'
 return '<div class="meta">'+lang+'<time title="Last push" datetime="'+esc(r.date)+'">'+dateFmt.format(new Date(r.date))+'</time></div>'
}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i').replace(/[_-]/g,' ')
function render(){
 const ready=loadState==='ready'
 $('#fetchState').hidden=ready
 $('#retry').hidden=loadState!=='error'
 $('#fetchMessage').textContent=loadState==='error'?'Unable to verify public repositories on GitHub.':'Loading public repositories…'
 let q=norm($('#query').value.trim()),order=$('#order').value
 let entries=records.filter(r=>norm([r.name,r.desc,r.language,r.doi,r.topic].join(' ')).includes(q))
 entries.sort((a,b)=>order==='new'?b.date.localeCompare(a.date):order==='old'?a.date.localeCompare(b.date):a.name.localeCompare(b.name,'en',{sensitivity:'base'})*(order==='za'?-1:1))
 $('#status').textContent=!ready?'':entries.length+(entries.length===1?' repository shown.':' repositories shown.')
 $('#empty').hidden=!ready||!!entries.length
 $('#cards').innerHTML=entries.map(r=>'<article>'+art(r)+'<div class="body"><div class="row"><h3><button data-repo="'+esc(r.name)+'">'+esc(r.name)+'</button></h3><a target="_blank" rel="noopener noreferrer" href="'+esc(r.url)+'" title="View on GitHub" aria-label="Open '+esc(r.name)+' on GitHub">'+icon('github')+'</a></div><p>'+esc(r.desc)+'</p>'+paper(r)+meta(r)+'</div></article>').join('')
}
function switchView(v){
 view=v;$('#cards').className=view;all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));prefs.set('view',view)
}
all('[data-view]').forEach(b=>b.onclick=()=>switchView(b.dataset.view))
$('#query').oninput=render; $('#order').onchange=render
$('#reset').onclick=()=>{$('#query').value='';render();$('#query').focus()}
const dialog=$('#detail')
document.addEventListener('keydown',e=>{if(e.key==='/'&&!dialog.open&&!e.ctrlKey&&!e.metaKey&&e.target!==$('#query')){e.preventDefault();$('#query').focus()}})
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
$('#content').onclick=e=>{
 const selected=e.target.closest('[data-panel]')
 if(!selected)return
 for(const button of all('#content [data-panel]')){
  button.setAttribute('aria-pressed',button===selected)
  $('#'+button.dataset.panel).hidden=button!==selected
 }
}
function show(html){$('#content').innerHTML=html;dialog.showModal()}
$('#about').onclick=()=>show('<div class="info"><div class="eyebrow">About</div><h2 id="dt">Berna Uyanık</h2><p>I hold a PhD in physics and study magnetic impurities and the Kondo effect in zinc oxide (ZnO) nanoribbons.</p><p>I build tools to extract materials data from scientific papers. I also design Android apps for taking handwritten notes and studying chess.</p>'+link('https://github.com/beruy',icon('github')+'My GitHub profile','primary')+'</div>')
$('#cards').onclick=e=>{
 const b=e.target.closest('[data-repo]');if(!b)return
 const r=records.find(r=>r.name===b.dataset.repo)
 show(art(r,true)+'<div class="info"><div class="eyebrow">'+esc(r.topic)+'</div><h2 id="dt">'+esc(r.name)+'</h2><p>'+esc(r.desc)+'</p>'+(r.detail?'<p>'+esc(r.detail)+'</p>':'')+paper(r)+meta(r)+link(r.url,icon('github')+'View on GitHub','primary')+'</div>')
}
function theme(dark){
 document.documentElement.classList.toggle('dark',dark)
 $('#theme').innerHTML=icon(dark?'sun':'moon')
 $('#theme').setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode')
 draw()
}
$('#theme').onclick=()=>{let dark=!document.documentElement.classList.contains('dark');theme(dark);prefs.set('theme',dark?'dark':'light')}
function draw(){
 const c=$('#field'),ctx=c.getContext('2d'),ratio=Math.min(3,devicePixelRatio||1)
 const w=c.clientWidth,h=c.clientHeight
 if(!w||!h)return
 c.width=w*ratio;c.height=h*ratio
 ctx.setTransform(c.width/760,0,0,c.height/342,0,0)
 const blue=getComputedStyle(c).getPropertyValue('--mesh').trim()
 ctx.strokeStyle=blue;ctx.fillStyle=blue
 function point(u,v){
   const a=u+v*.142
   let y=179+v*73
   y-=Math.exp(-((u-.50)**2*20+v*v*1.64))*135
   y+=Math.sin(u*12+v*1.9-1.2)*(36+12*Math.cos(v*2))
   y+=50*Math.exp(-((u-.71)**2*95+(v-.22)**2*3))
   return [a*760,36+y*.916]
 }
 function line(list,opacity,lw){ctx.lineWidth=lw;ctx.globalAlpha=opacity;ctx.beginPath();list.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke()}
 for(let i=0;i<=48;i++){
  let v=i/24-1
  line(Array.from({length:216},(_,j)=>point(j/153-.19,v)),.33+.54*Math.sin(i/48*Math.PI),i%6===0?1.3:.88)
 }
 for(let i=-14;i<104;i++)line(Array.from({length:80},(_,j)=>point(i/90,j/39.5-1)),.36,.73)
 for(const [u,v,base] of [[.26,.25,51],[.5,0,287],[.68,.625,83],[.78,-.5,290]]){
   let [x,y]=point(u,v)
   ctx.setLineDash([3,5]);line([[x,y],[x,base]],.57,1);ctx.setLineDash([])
   ctx.globalAlpha=1;ctx.beginPath();ctx.arc(x,y,4.1,0,Math.PI*2);ctx.fill()
   ctx.beginPath();ctx.arc(x,y,7.3,0,Math.PI*2);ctx.globalAlpha=.5;ctx.stroke()
   line([[x-4,base],[x+4,base]],.7,1.2);line([[x,base-4],[x,base+4]],.7,1.2)
 }
}
new ResizeObserver(draw).observe($('#field'))
theme(prefs.get('theme')==='dark');switchView(view)
function isListed(r){
 return r?.owner?.login==='beruy' && r.private===false && r.visibility==='public'
  && typeof r.name==='string' && /^[a-zA-Z0-9_.-]+$/.test(r.name)
  && r.fork===false && projectDetails.some(p=>p.name===r.name)
}
async function refresh(){
 const ac=new AbortController(),timeout=setTimeout(()=>ac.abort(),10000)
 records=[]
 loadState='loading'
 render()
 try{
  const fresh=[]
  for(let page=1;page<=20;page++){
   const res=await fetch('https://api.github.com/users/beruy/repos?type=owner&per_page=100&page='+page,{credentials:'omit',cache:'no-store',signal:ac.signal})
   if(!res.ok)throw new Error('GitHub unavailable')
   const list=await res.json()
   if(!Array.isArray(list))throw new Error('Invalid repository response')
   for(const r of list){
    if(!isListed(r))continue
    const details=projectDetails.find(s=>s.name===r.name)
    const date=r.pushed_at||r.created_at
    if(!Number.isFinite(Date.parse(date)))continue
    fresh.push({...details,language:r.language,date,url:'https://github.com/beruy/'+r.name})
   }
   if(list.length<100)break
  }
  records=fresh
  loadState='ready'
 }catch{
  loadState='error'
 }finally{
  clearTimeout(timeout)
  render()
 }
}
$('#retry').onclick=refresh
window.addEventListener('pageshow',event=>{
 if(event.persisted){
  if(dialog.open)dialog.close()
  refresh()
 }
})
refresh()

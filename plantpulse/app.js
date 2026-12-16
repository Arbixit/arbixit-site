const el=id=>document.getElementById(id), film=el('film'), frame=el('experience')
const views=['flight','showroom','3d','90','reveal','assembly']
const params=new URLSearchParams(location.search)
let lang=params.get('lang')?.toUpperCase(), source,request=0,chosen
if(!['SE','UK'].includes(lang)){try{lang=localStorage.getItem('plantpulse.lang')}catch{};if(lang!=='UK')lang='SE'}
const tr=(s,e)=>lang==='UK'?e:s
const url=view=>'?lang='+lang+(view?'#'+view:'')
function refresh(){
 const i=views.indexOf(location.hash.slice(1)),inside=i>=0,n=++request
 document.documentElement.lang=tr('sv','en-GB')
 document.title='PlantPulse · '+(inside?'Experience':'The Reveal')+' | Plantlight'
 el('home').hidden=el('brand').hidden=inside;el('back').hidden=!inside
 el('back').href=url();el('back').textContent=tr('← Till filmen','← Back to film')
 for(const code of ['SE','UK'])el(code).setAttribute('aria-pressed',String(code===lang))
 el('intro').textContent=tr('Olika växter behöver olika mycket ljus. Se hur PlantPulse styr ljusstyrka och dygnsrytm för flera växtgrupper på samma skena.','Different plants need different amounts of light. See how PlantPulse controls brightness and day length for groups of plants on a single lighting track.')
 el('heading').textContent=tr('Utforska PlantPulse','Explore PlantPulse')
 el('links').innerHTML=tr(['Flygtur','Showroom','Produkt i 3D','90 dagar','The Reveal · 3D','The Assembly'],['Fly-through','Showroom','Product in 3D','90 days','The Reveal · 3D','The Assembly']).map((v,k)=>'<a href="'+url(views[k])+'"><span>0'+(k+1)+'</span>'+v+'</a>').join('')
 const file='PlantPulse_The_Reveal_'+lang+'.mp4'
 el('credit').href=file;el('credit').textContent=tr('Svenska · Louise ↗','British English · Grant ↗')
 if(chosen!==lang){
  const pos=film.currentTime,resume=!film.paused&&!inside
  film.onloadedmetadata=()=>{if(pos>0&&pos<59.95)film.currentTime=pos}
  film.src=file;chosen=lang
  if(pos>0)film.preload='metadata'
  if(resume)film.play().catch(()=>{})
 }
 playState()
 const msg=el('status');msg.hidden=true;frame.hidden=true;frame.removeAttribute('srcdoc')
 if(!inside)return
 film.pause();msg.textContent=tr('Laddar 3D-vyn…','Loading 3D view…');msg.hidden=false
 source??=fetch('experience.html').then(r=>{if(!r.ok)throw Error();return r.text()})
 Promise.all([source,lang==='UK'?import('./english.js'):null]).then(([html,en])=>{
  if(n!==request)return
  let code=en?en.translate(html):html
  code=code.replace('selectPart(-1);goto(3);','selectPart(-1);goto('+[3,0,1,2,4,5][i]+');').replace('function goto(j){','function goto(j){ parent.postMessage({view:[1,2,3,0,4,5][j]},parent.location.origin);')
  // Show a way back if the embedded renderer cannot initialise.
  frame.onload=()=>{
   if(n!==request||frame.hidden)return
   const doc=frame.contentDocument
   if(!doc?.querySelector('#nav')||doc.querySelector('#nav .active'))return
   frame.hidden=true;msg.hidden=false
   msg.textContent=tr('3D-vyn kunde inte starta. Prova en webbläsare med WebGL eller gå tillbaka till filmen.','The 3D view could not start. Try a browser with WebGL or return to the film.')
  }
  msg.hidden=true;frame.hidden=false;frame.srcdoc=code
 }).catch(()=>{source=null;if(n===request)msg.textContent=tr('Vyn kunde inte laddas. Försök igen.','Could not load this view. Please try again.')})
}
function playState(){el('play').textContent=film.paused?tr('▶ Se filmen','▶ Watch film'):tr('Ⅱ Pausa','Ⅱ Pause')}
film.onpause=film.onplay=playState
el('play').onclick=()=>film.paused?film.play().catch(()=>location.href=el('credit').href):film.pause()
for(const code of ['SE','UK'])el(code).onclick=()=>{if(lang===code)return;lang=code;try{localStorage.setItem('plantpulse.lang',lang)}catch{};history.replaceState(null,'',url(location.hash.slice(1)));refresh()}
addEventListener('message',e=>{if(e.source===frame.contentWindow&&e.origin===location.origin&&views[e.data?.view]&&!frame.hidden)history.replaceState(null,'',url(views[e.data.view]))})
addEventListener('hashchange',refresh)
el('links').onclick=e=>{const a=e.target.closest('a');if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();history.pushState(null,'',a.href);scrollTo(0,0);refresh()}}
el('back').onclick=e=>{e.preventDefault();history.replaceState(null,'',url());refresh()}
refresh()

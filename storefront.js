(()=>{
for(const parent of [document,document.documentElement,document.head,document.body]){
 for(const node of Array.from(parent?.childNodes||[])){
  if(node.nodeType===8 && /^\s*(?:This site was created (?:in|with) Webflow\b|Made in Webflow\b|Last Published\s*:)/i.test(node.nodeValue))node.remove()
 }
}
const credit="\n    |\\__,|   (`\\\n  _.|o o  |_   ) )\n-(((---(((--------\nby @nullwrk on instagram\n"
if(document.firstChild?.nodeValue!==credit)document.insertBefore(document.createComment(credit),document.firstChild)
addEventListener('pageshow',e=>{if(!e.persisted||!document.querySelector('.my-page'))return;try{cart=JSON.parse(localStorage.getItem('mystera-bag')||'[]')}catch{}show(null);render();currenciesOnReturn()})
const one=s=>document.querySelector('.my-'+s),all=s=>Array.from(document.querySelectorAll('.my-'+s))
if(!one('page'))return
const header=one('header'),panel=one('panel'),bag=one('bag'),params=new URLSearchParams(location.search)
// Designer routes static paths separately from query parameters.
const preview=!!window.Webflow?.env?.('preview') || window.self!==window.top
if(preview){
 for(const key of ['look','category']){
  const saved=sessionStorage.getItem('my-'+key)
  if(saved!==null&&!params.has(key))params.set(key,saved)
 }
 document.querySelectorAll('a[href*="?"]').forEach(link=>{
  const [path,query]=link.getAttribute('href').split('?')
  if(path!='/product'&&path!='/shop')return
  link.setAttribute('href',path)
  link.addEventListener('click',()=>{new URLSearchParams(query).forEach((v,k)=>sessionStorage.setItem('my-'+k,v))})
 })
}
const smooth=matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
let cart=[],size='',color='',active=null
try{cart=JSON.parse(localStorage.getItem('mystera-bag')||'[]')}catch{}
let currency='USD',rate=1
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency}).format(n*rate/100)+' '+currency
const usd=node=>Math.round(Number(node.textContent.replace(/[^0-9.]/g,''))*100)
let currenciesOnReturn=()=>{}
function currencies(){
 const prices=[...all('cost'),...all('price')]
 prices.forEach(node=>node.dataset.cents=usd(node))
 const row=all('row').at(-1)
 if(!row)return
 const picker=document.createElement('select')
 picker.className='my-currency'
 picker.setAttribute('aria-label','Display currency')
 const choices={USD:'United States',EUR:'Euro',GBP:'United Kingdom',CAD:'Canada',AUD:'Australia',JPY:'Japan',CHF:'Switzerland',NZD:'New Zealand',MXN:'Mexico',KRW:'South Korea',CNY:'China',INR:'India',HKD:'Hong Kong',SGD:'Singapore',AED:'United Arab Emirates',SEK:'Sweden',DKK:'Denmark',NOK:'Norway',BRL:'Brazil',ZAR:'South Africa'}
 for(const [code,name] of Object.entries(choices))picker.add(new Option(name+' ('+code+' '+new Intl.NumberFormat('en',{style:'currency',currency:code,currencyDisplay:'narrowSymbol'}).formatToParts(1).find(p=>p.type==='currency').value+')',code))
 for(const node of row.childNodes)if(node.nodeType===3)node.textContent=node.textContent.replace(/United States\s*\(USD \$\)/i,'')
 row.append(picker)
 let attempt=0
 async function change(code){
  const id=++attempt
  let next=1
  if(code!=='USD'){
   try{
    const key='my-rate-'+code
    let quote=JSON.parse(sessionStorage.getItem(key)||'null')
    if(!quote||Date.now()-quote.time>21600000){
     const response=await fetch('https://api.frankfurter.dev/v2/rates?base=USD&quotes='+code,{referrerPolicy:'no-referrer',signal:AbortSignal.timeout(7500)})
     if(!response.ok)throw Error()
     const data=(await response.json()).find(q=>q.quote===code&&q.base==='USD')
     if(!(data?.rate>0))throw Error()
     quote={time:Date.now(),rate:data.rate}
     sessionStorage.setItem(key,JSON.stringify(quote))
    }
    next=quote.rate
   }catch{
    if(id!==attempt)return
    picker.value=currency
    message('Exchange rates unavailable. Prices remain in '+currency+'.')
    return
   }
  }
  if(id!==attempt)return
  currency=code;rate=next;picker.value=code
  prices.forEach(node=>node.textContent=money(Number(node.dataset.cents)))
  render()
  try{sessionStorage.setItem('my-session-code',code);if(localStorage.getItem('mystera-choice')==='accept')localStorage.setItem('my-currency',code)}catch{}
 }
 picker.onchange=()=>change(picker.value)
 currenciesOnReturn=()=>change(sessionStorage.getItem('my-session-code')||currency)
 try{const code=sessionStorage.getItem('my-session-code')||localStorage.getItem('my-currency');if(Object.hasOwn(choices,code))change(code)}catch{}
}

const tones=['Cream','Ivory','Cream','Butter','Butter','Black','Black','Black']
function fitTotals(){
 const note=one('checkout-note'),total=one('total')
 if(!note||!total)return
 total.style.fontSize=''
 note.style.fontSize=''
 let size=parseFloat(getComputedStyle(total).fontSize)
 while(note.scrollWidth>note.clientWidth+1&&size>8){
  size-=.5
  total.style.fontSize=size+'px'
  note.style.fontSize=Math.max(8,size-.8)+'px'
 }
}
addEventListener('resize',fitTotals)
function render(){
 const items=one('items')
 items.textContent=cart.length?'':'Your cart is empty'
 cart.forEach((item,i)=>{
  const row=document.createElement('article'),photo=new Image(),copy=document.createElement('div'),remove=document.createElement('button')
  photo.src=item.src
  copy.style.whiteSpace='pre-line'
  copy.textContent=[item.name,money(item.price),item.color+' / '+item.size,''].join('\n')
  remove.textContent='Remove'
  remove.onclick=e=>{
   e.stopPropagation()
   const at=cart.indexOf(item)
   if(at<0)return
   const focused=document.activeElement===remove
   cart.splice(at,1)
   remove.disabled=true
   const height=row.getBoundingClientRect().height
   row.inert=true
   row.style.overflow='hidden'
   syncBag()
   if(focused)(items.querySelector('article:not([inert]) button')||one('cart')).focus({preventScroll:true})
   function finish(){
    if(!row.isConnected)return
    row.remove()
    if(!cart.length&&!items.children.length){
     items.textContent='Your cart is empty'
     if(!reduced.matches)items.animate([{opacity:0},{opacity:1}],{duration:240,easing:'ease-out'})
    }
   }
   if(reduced.matches)return finish()
   const gap=getComputedStyle(row).marginBottom
   row.animate([{opacity:1,filter:'blur(0)'},{opacity:0,filter:'blur(3px)'}],{duration:195,easing:'ease-out',fill:'forwards'})
   const collapse=row.animate([{height:height+'px',marginBottom:gap},{height:'0px',marginBottom:'0px'}],{duration:480,delay:55,easing:'cubic-bezier(.32,0,.18,1)',fill:'both'})
   collapse.onfinish=finish
  }
  copy.append(remove);row.append(photo,copy);items.append(row)
 })
 syncBag()
}
function syncBag(){
 one('cart').textContent='Cart ('+cart.length+')'
 one('total').textContent='Total '+money(cart.reduce((n,item)=>n+item.price,0))
 fitTotals()
 try{localStorage.setItem('mystera-bag',JSON.stringify(cart))}catch{}
}
render()
function tint(){
 const media=all('enter')
 header.classList.toggle('light',active!==panel&&media.some(el=>{let r=el.getBoundingClientRect();return r.top<=25&&r.bottom>25}))
}
function show(el){
 if(el===bag)fitTotals()
 active=active===el?null:el
 for(const node of [panel,bag])node.classList.toggle('open',node===active)
 document.body.classList.toggle('lock',active===panel||active===bag&&innerWidth<=767)
 document.body.classList.toggle('shopping',active===bag)


 header.classList.toggle('active',active===panel)
 one('cart').setAttribute('aria-expanded',String(active===bag))
 one('cart').title=active===bag?'Close cart':'Open cart'
 one('menu').setAttribute('aria-expanded',String(active===panel))
 one('cart').textContent='Cart ('+cart.length+')'
 tint()
}
addEventListener('scroll',tint,{passive:true});tint()
addEventListener('keydown',e=>{if(e.key==='Escape'&&active)show(null)})
function message(msg){
 const dlg=document.createElement('dialog'),close=document.createElement('button')
 dlg.className='my-info-dialog'
 dlg.textContent=msg
 close.textContent='Close';close.style.cssText='display:block;margin-top:24px;cursor:pointer'
 close.onclick=()=>softenExit(dlg,()=>dlg.close());dlg.onclose=()=>dlg.remove()
 dlg.append(close);document.body.append(dlg);dlg.showModal()
}
const categories=[null,[0,1,4],[3,5],[7],[],[2,6],[6]]
const routes={'#shipping':'shipping-returns.html','#contact':'contact.html','#information':'about.html'}
document.querySelectorAll('a[href^="#"]').forEach(a=>{if(routes[a.hash])a.href=routes[a.hash]})
document.querySelectorAll('.my-row a[href="#preferences"]').forEach(a=>a.remove())

const palette={Butter:'#f2e6b6',Black:'#292929',Cream:'#cbbfb1',Ivory:'#ebe5dc'}
function makePiece(link,i){
 const box=document.createElement('div'),dots=document.createElement('div')
 box.dataset.look=i;box.className='my-piece';dots.className='my-dots'
 link.replaceWith(box);box.append(link,dots)
 const base=tones[i]||link.dataset.color
 if(!base)return box
 const choices=[base,base==='Black'?'Cream':'Black']
 dots.setAttribute('role','group')
 dots.setAttribute('aria-label',link.querySelector('.my-name').textContent+' colour')
 box.dataset.color=base
 for(const t of choices){
  const dot=document.createElement('span')
  dot.setAttribute('role','img');dot.setAttribute('aria-label',t)
  dot.style.backgroundColor=palette[t];dots.append(dot)
 }
 return box
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const disclosures=new WeakMap()
function reveal(node,trigger){
 const open=trigger.getAttribute('aria-expanded')!=='true'
 const prev=disclosures.get(node)
 const start=node.getBoundingClientRect().height
 const opacity=node.hidden?0:getComputedStyle(node).opacity
 prev?.cancel()
 trigger.setAttribute('aria-expanded',String(open))
 node.hidden=false
 const finish=()=>{
  node.hidden=!open
  node.style.removeProperty('overflow')
  disclosures.delete(node)
  if(open&&node.id==='size-chart'&&node.getBoundingClientRect().bottom>innerHeight-(innerWidth<=767?130:0))node.scrollIntoView({block:'nearest',behavior:smooth})
 }
 if(reduced.matches)return finish()
 const full=node.getBoundingClientRect().height
 node.style.overflow='hidden'
 const anim=node.animate([{height:start+'px',opacity,filter:open?'blur(3px)':'blur(0)'},{height:(open?full:0)+'px',opacity:open?1:0,filter:open?'blur(0)':'blur(3px)'}],{duration:open?380:265,easing:'cubic-bezier(.25,.65,.25,1)'})
 disclosures.set(node,anim)
 anim.onfinish=()=>{if(disclosures.get(node)===anim)finish()}
}
function softenExit(node,done){
 if(reduced.matches)return done()
 if(node.dataset.exiting)return
 node.dataset.exiting='true'
 node.animate([{opacity:1,filter:'blur(0)'},{opacity:0,filter:'blur(3px)'}],{duration:210,easing:'ease-in',fill:'forwards'}).finished.then(done)
}
const pending=new WeakMap()
function cascade(nodes,delay=26){
 if(reduced.matches)return
 let n=0
 for(const el of nodes){
  if(el.hidden)continue
  const r=el.getBoundingClientRect()
  if(r.bottom<0||r.top>innerHeight||r.left>innerWidth||!r.width)continue
  pending.get(el)?.cancel()
  const anim=el.animate([{opacity:0,filter:'blur(2px)',translate:'0 0'},{opacity:1,filter:'blur(0)',translate:'0 0'}],{duration:405,delay:Math.min(n++,4)*18,easing:'cubic-bezier(.22,.65,.25,1)',fill:'backwards'})
  pending.set(el,anim)
 }
}
const grid=one('grid')
if(grid){
 const cards=all('card').map(makePiece),tool=one('tools')||grid.parentNode.insertBefore(Object.assign(document.createElement('div'),{className:'my-tools',innerHTML:'<a href="#filter">Filter</a>'}),grid),toggle=tool.firstElementChild
 const labels=['All','Tops','Bottoms','Sweatshirts','Accessories','Bodysuits','Swim']
 const options=document.createElement('div')
 options.className='my-filter';options.hidden=true
 const hues=['',...new Set(tones.slice().sort())]
 const order=['Original','Colour A–Z','Colour Z–A']
 function group(title,values,key){
  const field=document.createElement('fieldset')
  const legend=document.createElement('legend')
  legend.textContent=title;field.append(legend)
  const list=document.createElement('div')
  list.className='my-choices'
  values.forEach((label,i)=>{
   const b=document.createElement('button')
   b.type='button';b.dataset[key]=i;b.textContent=label||'All colours'
   if(key==='hue'&&i)b.style.setProperty('--chip',palette[label])
   list.append(b)
  })
  field.append(list);return field
 }
 const actions=document.createElement('section')
 actions.className='my-filter-end'
 actions.innerHTML='<output aria-live="polite"></output><button class="reset" type="button">Reset</button>'
 const inner=document.createElement("div");inner.className="my-filter-body";options.append(inner)
 inner.append(group('Category',labels,'cat'),group('Colour',hues,'hue'),group('Sort by',order,'sort'),actions)
 options.id='shop-filters';toggle.setAttribute('aria-controls',options.id)
 const anchor=document.createElement('div')
 anchor.className='my-filter-anchor'
 toggle.replaceWith(anchor);anchor.append(toggle,options)
 const top=document.createElement('section')
 top.className='my-filter-top'
 top.prepend(actions.lastElementChild)
 inner.prepend(top)
 options.setAttribute('role','region');options.setAttribute('aria-label','Product filters')
 options.hidden=false;options.inert=true
 function expand(open,focus=false){
  toggle.setAttribute('aria-expanded',String(open))
  options.inert=!open
  if(focus)toggle.focus({preventScroll:true})
 }
 document.addEventListener('pointerdown',e=>{if(!options.inert&&!anchor.contains(e.target))expand(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!options.inert)expand(false,true)})
 anchor.addEventListener('focusout',e=>{if(e.relatedTarget&&!anchor.contains(e.relatedTarget))expand(false)})

 const empty=document.createElement('div')
 empty.className='my-empty';empty.textContent='No matching pieces. Try another colour or category.';tool.append(empty)
 let cat=Number(params.get('category'))||0,hue=0,sort=0
 function apply(){
  let count=0
  const tone=i=>cards[i].dataset.color||tones[i]||''
  cards.map((_,i)=>i).sort((a,b)=>sort?(sort===1?1:-1)*tone(a).localeCompare(tone(b)):a-b).forEach((i,position)=>{
   const item=cards[i],ok=(!categories[cat]||categories[cat].includes(i))&&(!hue||tone(i)===hues[hue])
   item.hidden=!ok;if(ok)count++
   if(grid.children[position]!==item)grid.insertBefore(item,grid.children[position]||null)
  })
  const state={cat,hue,sort}
  for(const key of Object.keys(state)){
   options.querySelectorAll('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset[key]===state[key])))
  }
  actions.firstChild.textContent=count+(count===1?' piece':' pieces')
  empty.hidden=!!count
  if(one('angles'))cascade(grid.children)
  toggle.textContent='Filter'+(cat||hue||sort?' ('+count+')':'')
 }
 options.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.cat!=null)cat=+b.dataset.cat
  else if(b.dataset.hue!=null)hue=+b.dataset.hue
  else if(b.dataset.sort!=null)sort=+b.dataset.sort
  else if(b.matches('.reset')){cat=hue=sort=0;sessionStorage.removeItem('my-category')}
  apply()
 }
 toggle.setAttribute('aria-expanded','false')
 toggle.onkeydown=e=>{if(e.key===' '){e.preventDefault();toggle.click()}}
 toggle.onclick=e=>{e.stopPropagation();e.preventDefault();expand(options.inert,true)}
 apply()
}
const railCards=all('small')
const index=Number(params.get('look'))||0,card=railCards[index]
if(card&&one('detail')){
 one('front').fetchPriority='high';one('front').loading='eager'
 if(index){
  const photo=card.querySelector('img')
  document.querySelectorAll('.my-detail img').forEach(img=>{img.removeAttribute('srcset');img.src=photo.src;img.alt=photo.alt})
  one('title').textContent='Mystera '+card.querySelector('.my-name').textContent
  one('price').textContent=card.querySelector('.my-cost').textContent
  const desc=['','Draped high neck • Mini length','Deep V neckline • Long sleeves','Foldover waist • Straight leg','Crew neck • Fitted cut','Low waist • Flared leg','Strapless • Keyhole front','High collar • Zip front']
  all('note')[1].textContent=desc[index]
  all('note').slice(2).forEach(n=>n.remove())
  
  one('note').textContent='Colour • '+['','Ivory','Cream','Butter','Butter','Black','Black','Black'][index]
 }
 color=one('note').textContent.split('•').pop().trim()
 one('note').textContent='Colour: '+color
 const colours=[color,color==='Black'?'Cream':'Black']
 ;[one('cream'),one('black')].forEach((swatch,i)=>{
  swatch.onclick=e=>{e.preventDefault();e.stopPropagation()};swatch.removeAttribute('href');swatch.setAttribute('role','img');swatch.setAttribute('aria-label',colours[i]);swatch.textContent=colours[i];swatch.style.backgroundColor=palette[colours[i]]
 })
 for(const img of document.querySelectorAll('.my-detail img')){
  const frame=document.createElement('div');frame.className='my-tone'
  if(img.classList.contains('my-zoom'))frame.classList.add('magnified')
  img.replaceWith(frame);frame.append(img)
 }
 card.remove()
}

railCards.forEach((link,i)=>{if(link.isConnected)makePiece(link,i)})
// Native image siblings are additional angles. Single-image samples get a detail view.
for(const tile of [...all('card'),...all('small')]){
 const imgs=[...tile.querySelectorAll('img')]
 if(!imgs.length)continue
 const track=document.createElement('div'),meta=tile.querySelector('.my-meta')
 track.className='my-angles';tile.prepend(track)
 const edge=document.createElement('span');edge.className='my-edge';edge.setAttribute('aria-hidden','true');const box=document.createElement('div');box.className='my-photo-box';track.replaceWith(box);box.append(track);tile.parentElement.append(edge)
 if(imgs.length===1){
  const detail=imgs[0].cloneNode()
  detail.removeAttribute('id');detail.alt='';detail.classList.add('my-closeup')
  imgs.push(detail)
 }
 imgs.forEach((img,i)=>{
  const slide=document.createElement('div')
  img.draggable=false;img.decoding='async';if(i)img.loading='lazy'
  slide.append(img);track.append(slide)
 })
 meta.style.setProperty('--portion',100/imgs.length+'%')
 track.onscroll=()=>meta.style.setProperty('--shift',100*track.scrollLeft/(track.clientWidth||1)+'%')
 const step=dir=>track.scrollBy({left:dir*track.clientWidth,behavior:smooth})
 tile.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}}
 let start,offset,moved=false
 track.onpointerdown=e=>{
  moved=false
  if(e.pointerType!=='mouse'||e.button!==0)return
  start=e.clientX;offset=track.scrollLeft
  track.setPointerCapture(e.pointerId)
 }
 track.onpointermove=e=>{
  if(start==null)return
  if(Math.abs(start-e.clientX)>5)moved=true
  if(moved){track.style.scrollSnapType='none';track.scrollLeft=offset+start-e.clientX}
 }
 track.onlostpointercapture=e=>{
  if(start==null)return
  const delta=offset-track.scrollLeft;start=null
  track.style.scrollSnapType=''
  if(moved)track.scrollTo({left:offset-(Math.abs(delta)>25?Math.sign(delta)*track.clientWidth:0),behavior:smooth})
 }
 tile.addEventListener('click',e=>{if(moved&&e.detail){e.preventDefault();e.stopImmediatePropagation();moved=false}},true)
}
if(one('detail')){
 const gallery=one('gallery'),frame=document.createElement('div')
 frame.className='my-stage';gallery.replaceWith(frame);frame.append(gallery)
 for(const dir of [-1,1]){
  const arrow=document.createElement('button')
  arrow.className='my-arrow';arrow.textContent=dir<0?'‹':'›'
  arrow.setAttribute('aria-label',dir<0?'Previous product image':'Next product image')
  arrow.onclick=()=>{
   const w=gallery.clientWidth,n=gallery.children.length
   gallery.scrollTo({left:((Math.round(gallery.scrollLeft/w)+dir+n)%n)*w,behavior:smooth})
  }
  frame.append(arrow)
 }
 for(const dest of [one('info'),bag]){
  const pair=document.createElement('div')
  pair.className='my-pair'
  pair.append(one('options').cloneNode(true),one('add').cloneNode(true))
  dest.append(pair)
 }
}
for(const phone of document.querySelectorAll('.my-sms input[type=tel]')){
 phone.autocomplete='tel'
 const validate=()=>{const n=phone.value.replace(/\D/g,'').length;phone.setCustomValidity(!phone.value||(/^[+]?[0-9 ().-]+$/.test(phone.value.trim())&&n>=7&&n<=15)?'':'Enter a phone number with 7 to 15 digits.')}
 phone.addEventListener('input',validate)
 phone.addEventListener('change',validate)
}

function mountChart(){
 const trigger=one('chart-toggle')
 if(!trigger)return
 const rows=index===3||index===5?['Waist','Hip','Front rise','Inseam','Leg opening']:
 [2,6].includes(index)?['Pit to pit','Waist','Hip','Body length',...(index===2?['Arm length']:[])]:
 ['Shoulder width','Pit to pit','Back length',...([1,4,7].includes(index)?['Arm length']:[])]
 const sizes=Array.from(one('options').children,a=>a.textContent.trim())
 const chart=document.createElement('section')
 chart.id='size-chart';chart.hidden=true
 chart.innerHTML='<div class="my-units"><button type="button" aria-pressed="true">Inches</button><button type="button" aria-pressed="false">CM</button></div><table aria-label="Garment measurements in inches"><thead><tr><th scope="col">Size</th></tr></thead><tbody></tbody></table><p>Compare these measurements with a similar piece laid flat.</p>'
 one('info').append(trigger,chart)
 trigger.setAttribute('role','button');trigger.setAttribute('aria-controls',chart.id)
 trigger.setAttribute('aria-expanded','false')
 trigger.onclick=e=>{
  e.preventDefault();e.stopPropagation()
  reveal(chart,trigger)
 }
 trigger.onkeydown=e=>{if(e.key===' '){e.preventDefault();trigger.click()}}
 const table=chart.querySelector('table'),buttons=chart.querySelectorAll('button')
 function heading(tr,name,scope){
  const th=document.createElement('th');th.scope=scope;th.textContent=name;tr.append(th)
 }
 sizes.forEach(s=>heading(table.rows[0],s==='XS'?'XSmall':s,'col'))
 for(const label of rows){
  const tr=table.tBodies[0].insertRow()
  heading(tr,label,'row')
  sizes.forEach(s=>{const cell=tr.insertCell();cell.tabIndex=0;cell.textContent='N/A'})
 }
 let cm=false,values={}
 function draw(){
  rows.forEach((key,i)=>sizes.forEach((s,j)=>{
   const value=values[s]?.[key]
   table.rows[i+1].cells[j+1].textContent=Number.isFinite(value)?(value/(cm?1:2.54)).toFixed(1):'N/A'
  }))
  table.setAttribute('aria-label','Garment measurements in '+(cm?'centimetres':'inches'))
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(i)===cm)))
 }
 // Adapter input is centimetres by size and measurement label.
 chart.addEventListener('mystera:measurements',e=>{values=e.detail||{};draw()})
 buttons.forEach((b,i)=>b.onclick=()=>{cm=Boolean(i);draw()})
 function mark(cell){
  for(const tr of table.rows)for(const c of tr.cells){
   c.classList.toggle('axis',!!cell&&(c.parentNode===cell.parentNode||c.cellIndex===cell.cellIndex))
   c.classList.toggle('point',c===cell)
  }
 }
 for(const event of ['pointerover','focusin','click'])table.addEventListener(event,e=>mark(e.target.closest('td')))
 table.onpointerleave=e=>{if(e.pointerType==='mouse')mark(null)}
 table.onfocusout=()=>mark(null)
}
mountChart()
const detail=one('detail')
if(detail){
 const front=one('front')
 front.loading='eager';front.fetchPriority='high';front.decoding='async'
 let shown=false
 function showProduct(){
  if(shown)return
  shown=true
  detail.classList.add('ready')
  if(reduced.matches)return
  const ease='cubic-bezier(.2,.62,.24,1)'
  for(const el of [one('stage'),one('thumbs'),one('info')]){
   if(!el)continue
   el.animate([{opacity:0},{opacity:1}],{duration:395,easing:ease})
  }
  one('title').animate([{filter:'blur(3px)'},{filter:'blur(0)'}],{duration:400,easing:ease})
 }
 // Let the chosen photo decode first, but never hold controls behind slow media.
 const timer=setTimeout(showProduct,270)
 const ready=()=>{clearTimeout(timer);showProduct()}
 if(front.decode)front.decode().then(ready,ready)
 else if(front.complete)ready()
 else front.addEventListener('load',ready,{once:true})
}
cascade(document.querySelectorAll('.my-piece,.my-story>*,.my-archive img'))
function jump(key){
 const node=one(key==='detail'?'crop':key)
 if(node)node.scrollIntoView({behavior:smooth,inline:'start'})
}
if(location.hash==='#collections')addEventListener('load',()=>jump('collections'))
function notice(){
 if(one('notice'))return
 const bar=document.createElement('section')
 bar.className='my-notice'
 bar.setAttribute('aria-label','Cookie preferences')
 bar.innerHTML=`<div class="my-notice-title">Cookie preferences</div><p>We store your cart and privacy choices on this device. May we also remember your currency for future visits? <a href="privacy.html">Privacy policy</a></p><div class="my-extra" hidden><label><input type="checkbox"> Remember my currency</label></div><div class="my-actions"><button data-choice="customize">Manage preferences</button><button data-choice="accept">Accept</button><button data-choice="reject">Decline</button></div>`
 const box=bar.querySelector('input')
 try{box.checked=localStorage.getItem('mystera-choice')==='accept'}catch{}
 bar.onclick=e=>{
  let choice=e.target.dataset.choice
  if(!choice)return
  if(choice==='customize'){
   bar.querySelector('.my-extra').hidden=false
   e.target.textContent='Save preferences';e.target.dataset.choice='save';return
  }
  if(choice==='save')choice=box.checked?'accept':'reject'
  try{
   localStorage.setItem('mystera-choice',choice)
   if(choice==='reject')localStorage.removeItem('my-currency')
   else localStorage.setItem('my-currency',currency)
  }catch{}
  softenExit(bar,()=>bar.remove())
 }
 one('page').append(bar)
}
try{if(!localStorage.getItem('mystera-choice'))notice()}catch{notice()}
currencies()
if(one('thumbs')){
 const thumbs=Array.from(one('thumbs').querySelectorAll('a'))
 const photos=Array.from(one('gallery').children)
 function focusPhoto(){
  const horizontal=matchMedia('(max-width:767px)').matches
  const distances=photos.map(photo=>{
   const r=photo.getBoundingClientRect()
   return Math.abs(horizontal?r.left+r.width/2-innerWidth/2:r.top+r.height/2-innerHeight/2)
  })
  const index=distances.indexOf(Math.min(...distances))
  thumbs.forEach((a,i)=>a.classList.toggle('focused',i===index))
 }
 one('gallery').addEventListener('scroll',focusPhoto,{passive:true})
 for(const event of ['scroll','resize','load'])addEventListener(event,focusPhoto,{passive:true})
 focusPhoto()
}
const collections=all('archive')
const toggles=all('collection-toggle')
collections.forEach((archive,index)=>{
 const toggle=toggles[index]
 if(toggle){
  archive.id='collection-'+index
  archive.setAttribute('aria-label',toggle.textContent.trim())
  archive.setAttribute('role','region')
  toggle.setAttribute('aria-controls',archive.id)
  toggle.setAttribute('role','button')
  toggle.setAttribute('aria-expanded','false')
  archive.inert=true
  archive.hidden=index!==0
  toggle.onclick=e=>{
   e.preventDefault();e.stopPropagation()
   const open=toggle.getAttribute('aria-expanded')!=='true'
   const selected=open?index:0
   collections.forEach((node,i)=>{
    const visible=open&&i===index
    toggles[i]?.setAttribute('aria-expanded',String(visible))
    node.hidden=i!==selected
    node.inert=!visible
    node.classList.toggle('is-shown',visible)
   })
   if(open){archive.scrollLeft=0;cascade(photos,25)}
  }
  toggle.onkeydown=e=>{if(e.key===' '){e.preventDefault();toggle.click()}}
  archive.addEventListener('keydown',e=>{
   if(e.key==='Escape'){toggle.click();toggle.focus({preventScroll:true})}
   if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault()
    const step=photos[2]?photos[2].offsetLeft-photos[0].offsetLeft:archive.clientWidth
    archive.scrollBy({left:e.key==='ArrowLeft'?-step:step,behavior:smooth})
   }
  })
 }else archive.classList.add('is-shown')
 let drag=null
 archive.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||e.button!==0)return
  drag={x:e.clientX,left:archive.scrollLeft}
 })
 archive.addEventListener('pointermove',e=>{
  if(!drag||!e.buttons)return
  const dx=e.clientX-drag.x
  if(!drag.moved&&Math.abs(dx)<5)return
  if(!drag.moved){archive.setPointerCapture(e.pointerId);archive.classList.add('dragging');drag.moved=true}
  archive.scrollLeft=drag.left-dx
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture'])archive.addEventListener(event,()=>{
  drag=null;archive.classList.remove('dragging')
 })

 const photos=Array.from(archive.querySelectorAll('img'))
 archive.addEventListener('wheel',e=>{
  if(Math.abs(e.deltaY)<=Math.abs(e.deltaX)||e.ctrlKey)return
  if(e.deltaY<0?archive.scrollLeft>0:archive.scrollLeft+archive.clientWidth<archive.scrollWidth-1){e.preventDefault();archive.scrollLeft+=e.deltaY}
 },{passive:false})
 function openPhoto(start){
  const dialog=document.createElement('dialog')
  dialog.className='my-viewer'
  dialog.setAttribute('aria-label','Collection gallery')
  dialog.innerHTML='<div class="my-strip"></div><button aria-label="Close gallery">Close</button><button aria-label="Previous photo">‹</button><button aria-label="Next photo">›</button><output></output>'
  const strip=dialog.firstChild
  photos.forEach(photo=>{
   const slide=new Image()
   slide.alt=photo.alt;slide.src=photo.src;slide.draggable=false;strip.append(slide)
  })
  const [close,prev,next]=dialog.querySelectorAll('button')
  let current=start
  function update(){
   current=Math.round(strip.scrollLeft/strip.clientWidth)
   dialog.lastChild.textContent=(current+1)+' / '+photos.length
   prev.disabled=current===0;next.disabled=current===photos.length-1
  }
  function go(i,behavior=smooth){strip.scrollTo({left:i*strip.clientWidth,behavior})}
  close.onclick=()=>softenExit(dialog,()=>dialog.close())
  prev.onclick=()=>go(current-1);next.onclick=()=>go(current+1)
  dialog.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(current+(e.key==='ArrowLeft'?-1:1))}}
  strip.onscroll=update
  let origin
  strip.onpointerdown=e=>{if(e.pointerType==='mouse')origin=e.clientX}
  strip.onpointerup=e=>{if(origin!=null&&Math.abs(e.clientX-origin)>35)go(current+Math.sign(origin-e.clientX));origin=null}
  const resize=()=>go(current,'instant')
  addEventListener('resize',resize)
  dialog.onclose=()=>{removeEventListener('resize',resize);dialog.remove();document.body.classList.remove('lock');photos[start].focus({preventScroll:true})}
  document.body.append(dialog);document.body.classList.add('lock')
  dialog.showModal();resize();update()
 }
 photos.forEach((photo,i)=>{
  photo.draggable=false;photo.tabIndex=0;photo.setAttribute('role','button')
  photo.onclick=()=>openPhoto(i)
  photo.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();openPhoto(i)}}
 })
})
document.addEventListener('click',e=>{
 const a=e.target.closest('a'),url=a?.getAttribute('href')||''
 if(!a){if(active===panel)show(null);return}
 
 if(!url.startsWith('#'))return
 e.preventDefault()
 const key=url.slice(1)
 if(key==='menu')return show(panel)
 if(key==='cart')return show(bag)
 if(active===panel)show(null)
 if(['enter','film','front','detail','collections'].includes(key))return jump(key)
 if(key==='preferences')return notice()
 if(key==='size'){
 size=a.textContent;all('size').forEach(n=>n.classList.toggle('selected',n.textContent===size))
 all('add').forEach(n=>n.textContent='Add to cart');return
 }
 if(key==='add'){
 if(!size){a.textContent='Select a size';return}
 const price=Number(one('price').dataset.cents)
 if(!Number.isFinite(price))return message('Price unavailable')
 cart.push({name:one('title').textContent,price,size,color,look:index,src:one('front').src})
 render();if(active!==bag)show(bag);else cascade([one('items').lastElementChild]);return
 }
 message(({shipping:'Shipping rates and delivery times will be available before launch.',contact:'Customer service details will be available before launch.',information:'MYSTERA — Collection 01. Preview only.',checkout:cart.length?'Preview only. Checkout is not connected. No order has been placed.':'Your cart is empty.'})[key]||'Coming soon')
})
})()
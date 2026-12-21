(()=>{
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
const one=s=>document.querySelector('.my-'+s),all=s=>Array.from(document.querySelectorAll('.my-'+s))
if(!one('page'))return
const header=one('header'),panel=one('panel'),bag=one('bag'),params=new URLSearchParams(location.search)
// Designer routes static paths separately from query parameters.
const preview=!!window.Webflow?.env?.('preview') || window.self!==window.top
if(preview){
 for(const key of ['look','category','colour']){
  const saved=sessionStorage.getItem('my-'+key)
  if(saved!==null&&!params.has(key))params.set(key,saved)
 }
 document.querySelectorAll('a[href*="?"]').forEach(link=>{
  const [path,query]=link.getAttribute('href').split('?')
  if(path!='/product'&&path!='/shop')return
  link.setAttribute('href',path)
  link.addEventListener('click',()=>{sessionStorage.setItem('my-colour',link.closest('.my-piece')?.dataset.color||'');new URLSearchParams(query).forEach((v,k)=>sessionStorage.setItem('my-'+k,v))})
 })
}
const smooth=matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
let cart=[],size='',color='',active=null
try{cart=JSON.parse(localStorage.getItem('mystera-bag')||'[]')}catch{}
let currency='USD',rate=1
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency}).format(n*rate/100)+' '+currency
const usd=node=>Math.round(Number(node.textContent.replace(/[^0-9.]/g,''))*100)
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
 try{const code=sessionStorage.getItem('my-session-code')||localStorage.getItem('my-currency');if(Object.hasOwn(choices,code))change(code)}catch{}
}

// Temporary colour masks for the supplied catalogue photography only.
// Replace with variant photography by adding data-variant-src on the swatch.
const silhouettes=[
'M565 610L625 580C623 808 934 794 920 577L975 606Q949 728 1007 835Q1008 900 985 1014L983 1069L975 1120L986 1180L1001 1210L1011 1252L1022 1287L1050 1405Q775 1483 474 1424L499 1313L518 1252L545 1200L548 1128L560 1048L542 912L542 845Q582 753 565 610Z',
'M706 278L932 270L930 340Q1046 395 1054 495L1129 829L1099 910L1019 862L1035 790L984 782L912 826L945 854L1002 869L996 975L912 1064L645 1045L597 1058L603 931L541 969L530 932L576 818L601 440L631 373L711 330Z',
'M582 931L598 412L707 345Q716 661 808 707Q908 638 928 343L1032 407L1050 930L973 935L969 870L852 1040L772 1040L668 870L663 935Z',
'M594 883L872 729L1004 771L1000 955L967 1143L968 1390L1004 1912L940 1949L816 1940L825 1695L797 1362L811 1080L727 1238L741 1650L746 1934L588 1919L563 1621L530 1293Z',
'M574 489L617 368L713 320Q813 363 897 318L1011 380L1037 493L959 523L945 795L663 786L650 518Z',
'M624 844Q823 877 984 844L1011 1080L972 1428L1018 1909L872 1931L846 1647L816 1181L782 1648L743 1920L604 1913L646 1422L609 1100Z',
'M674 518Q756 492 812 529Q868 495 952 515L937 711L952 828L848 1041L773 1041L662 826Z M813 546Q723 628 814 889Q902 644 813 546Z',
'M550 1110L586 495L615 379L761 317L761 279L912 278L914 333L1035 390L1065 495L1100 1111L1017 1112L988 762L997 938L653 929L664 750L638 1111Z'
]
const tones=['Cream','Ivory','Cream','Butter','Butter','Black','Black','Black']
function wrapPhoto(img,i){
 const wrap=document.createElement('div')
 wrap.className='my-tone'
 img.replaceWith(wrap);wrap.append(img)
 const overlay=img.cloneNode()
 overlay.removeAttribute('id');overlay.alt='';overlay.className='my-layer'
 const path=silhouettes[i]
 if(!path)return wrap
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1638 2048" preserveAspectRatio="none"><path fill-rule="evenodd" d="'+path+'"/></svg>'
 overlay.style.maskImage='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")'
 overlay.style.filter=i>=5?'invert(1) grayscale(1) sepia(.23) brightness(.88)':'grayscale(1) contrast(1.45) brightness(.56) contrast(3.1)'
 if(i<5)overlay.style.filter='grayscale(1) brightness(.47) contrast(2.3)'
 wrap.append(overlay)
 return wrap
}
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
  remove.onclick=e=>{e.stopPropagation();cart.splice(i,1);render()}
  copy.append(remove);row.append(photo,copy);items.append(row)
  if(item.simulated&&silhouettes[item.look])wrapPhoto(photo,item.look).classList.add('alternate')
 })
 one('cart').textContent='Cart ('+cart.length+')'
 one('total').textContent='Total '+money(cart.reduce((n,item)=>n+item.price,0))
 fitTotals()
 try{localStorage.setItem('mystera-bag',JSON.stringify(cart))}catch{}
}
render()
function tint(){
 const media=all('enter')
 header.classList.toggle('light',!active&&media.some(el=>{let r=el.getBoundingClientRect();return r.top<=25&&r.bottom>25}))
}
function show(el){
 if(el===bag)fitTotals()
 active=active===el?null:el
 for(const node of [panel,bag])node.classList.toggle('open',node===active)
 document.body.classList.toggle('lock',active===panel||active===bag&&innerWidth<=767)
 document.body.classList.toggle('shopping',active===bag)
 if(active===panel)cascade(panel.querySelectorAll('a'),24)
 if(active===bag)cascade(bag.querySelectorAll('article'))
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
 close.onclick=()=>dlg.close();dlg.onclose=()=>dlg.remove()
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
 const url=new URL(link.href)
 function select(t){
  box.dataset.color=t
  dots.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.title===t)))
  link.querySelectorAll('.my-tone').forEach(frame=>frame.classList.toggle('alternate',t!==base))
  if(!preview){url.searchParams.set('colour',t);link.href=url.href}
 }
 choices.forEach(t=>{
  const b=document.createElement('button')
  b.type='button';b.title=t;b.setAttribute('aria-label',t)
  b.style.setProperty('--tone',palette[t]);b.onclick=()=>select(t)
  dots.append(b)
 })
 box.choose=t=>select(choices.includes(t)?t:base)
 box.hasTone=t=>choices.includes(t)
 select(base)
 return box
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function cascade(nodes,delay=32){
 if(reduced.matches)return
 let n=0
 for(const el of nodes){
  if(el.hidden)continue
  const r=el.getBoundingClientRect()
  if(r.bottom<0||r.top>innerHeight||r.left>innerWidth||!r.width)continue
  el.animate([{opacity:0,filter:'blur(1.6px)',translate:'0 3px'},{opacity:1,filter:'blur(0)',translate:'0 0'}],{duration:285,delay:Math.min(n++,6)*delay,easing:'cubic-bezier(.22,.65,.25,1)',fill:'backwards'})
 }
}
const grid=one('grid')
if(grid){
 const cards=all('card').map(makePiece),tool=one('tools')||grid.parentNode.insertBefore(Object.assign(document.createElement('div'),{className:'my-tools',innerHTML:'<a href="#filter">Filter</a>'}),grid),toggle=tool.firstElementChild
 const labels=['All','Tops','Bottoms','Sweatshirts','Accessories','Bodysuits','Swim']
 const options=document.createElement('div')
 options.className='my-filter';options.hidden=true
 options.innerHTML='<div>'+labels.map((s,i)=>'<button data-cat="'+i+'">'+s+'</button>').join('')+'</div><label>Colour <select><option value="">All colours</option>'+[...new Set(tones)].sort().map(t=>'<option>'+t+'</option>').join('')+'</select></label><label>Sort <select><option>Original</option><option>Colour A–Z</option><option>Colour Z–A</option></select></label><button class="reset">Reset</button>'
 tool.append(options)
 const [shade,sort]=options.querySelectorAll('select'),empty=document.createElement('div')
 empty.className='my-empty';empty.textContent='No matching pieces. Try another colour or category.';tool.append(empty)
 let cat=Number(params.get('category'))||0
 function apply(reset=false){
  if(reset||shade.value)cards.forEach(c=>c.choose?.(shade.value))
  let count=0
  const tone=i=>cards[i].dataset.color||tones[i]||''
  cards.map((_,i)=>i).sort((a,b)=>sort.selectedIndex?(sort.selectedIndex===1?1:-1)*tone(a).localeCompare(tone(b)):a-b).forEach(i=>{
   const item=cards[i],ok=(!categories[cat]||categories[cat].includes(i))&&(!shade.value||(cards[i].hasTone?.(shade.value)??shade.value===tone(i)))
   item.hidden=!ok;if(ok)count++
   grid.append(item)
  })
  options.querySelectorAll('[data-cat]').forEach(btn=>btn.setAttribute('aria-pressed',String(+btn.dataset.cat===cat)))
  empty.hidden=!!count
  if(one('angles'))cascade(grid.children)
  toggle.textContent='Filter'+(cat||shade.value||sort.selectedIndex?' ('+count+')':'')
 }
 options.onclick=e=>{
  if(e.target.dataset.cat!=null)cat=Number(e.target.dataset.cat)
  else if(e.target.matches('.reset')){cat=0;shade.selectedIndex=sort.selectedIndex=0;sessionStorage.removeItem('my-category')}
  else return
  apply(e.target.matches('.reset'))
 }
 options.onchange=e=>apply(e.target===shade)
 toggle.setAttribute('aria-expanded','false')
 toggle.onclick=e=>{e.stopPropagation();e.preventDefault();options.hidden=!options.hidden;toggle.setAttribute('aria-expanded',String(!options.hidden))}
 apply()
}
const index=Number(params.get('look'))||0,card=all('small')[index]
if(card&&one('detail')){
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
 const controls=[one('cream'),one('black')]
 const original=tones[index],alt=original==='Black'?'Cream':'Black'
 const views=Array.from(document.querySelectorAll('.my-detail img')).map(img=>{
   const originalSrc=img.src
   const frame=wrapPhoto(img,index)
   if(img.classList.contains('my-zoom'))frame.classList.add('magnified')
   return {img,originalSrc,frame}
 })
 controls.forEach((link,i)=>{
  const shade=i?alt:original
  link.textContent=shade;link.title=shade;link.setAttribute('role','button')
  link.setAttribute('aria-label',shade)
  if(index)link.style.backgroundColor=({Butter:'#f2e6b6',Black:'#292929',Cream:'#cbbfb1',Ivory:'#ebe5dc'})[shade]
  link.onclick=e=>{
   if(e){e.preventDefault();e.stopPropagation()}
   color=shade
   controls.forEach(n=>{n.classList.toggle('selected',n===link);n.setAttribute('aria-pressed',String(n===link))})
   one('note').textContent='Colour: '+color
   if(!index)all('note')[1].textContent='Tonal '+color+' tank top'
   const src=link.dataset.variantSrc
   const simulated=!!i&&!src
   one('front').dataset.simulated=String(simulated)
   views.forEach(({img,originalSrc,frame})=>{
    if(img.src!==(src||originalSrc)){img.removeAttribute('srcset');img.src=src||originalSrc}
    frame.classList.toggle('alternate',simulated)
   })
  }
  link.onkeydown=e=>{if(e.key===' '){e.preventDefault();link.click()}}
 })
 controls[params.get('colour')===alt?1:0].onclick()
 card.remove()
}

// Native image siblings are additional angles. Single-image samples get a detail view.
for(const tile of [...all('card'),...all('small')]){
 const imgs=[...tile.querySelectorAll('img')]
 if(!imgs.length)continue
 const track=document.createElement('div'),meta=tile.querySelector('.my-meta')
 track.className='my-angles';tile.prepend(track)
 if(imgs.length===1){
  const detail=imgs[0].cloneNode()
  detail.removeAttribute('id');detail.alt='';detail.classList.add('my-closeup')
  imgs.push(detail)
 }
 imgs.forEach((img,i)=>{
  const slide=document.createElement('div')
  img.draggable=false;img.decoding='async';if(i)img.loading='lazy'
  slide.append(img);track.append(slide)
  if(tile.closest('.my-piece')){const frame=wrapPhoto(img,Number(tile.parentNode.dataset.look));if(img.classList.contains('my-closeup'))frame.classList.add('my-closeup')}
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
  chart.hidden=!chart.hidden;trigger.setAttribute('aria-expanded',String(!chart.hidden))
  if(!chart.hidden&&chart.getBoundingClientRect().bottom>innerHeight-(innerWidth<=767?130:0))chart.scrollIntoView({block:'nearest',behavior:smooth})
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
cascade(document.querySelectorAll('.my-piece,.my-info>.my-title,.my-info>.my-price,.my-info>.my-note,.my-story>*,.my-archive img,.my-thumbs a'))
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
  if(reduced.matches)bar.remove();else bar.animate([{opacity:1},{opacity:0,translate:'0 3px'}],{duration:145,fill:'forwards'}).finished.then(()=>bar.remove())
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
const archive=one('archive')
if(archive){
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
  close.onclick=()=>dialog.close()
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
  photo.tabIndex=0;photo.setAttribute('role','button')
  photo.onclick=()=>openPhoto(i)
  photo.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();openPhoto(i)}}
 })
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a'),url=a?.getAttribute('href')||''
 if(!a){if(active===panel)show(null);return}
 
 if(!url.startsWith('#')){
 if(active)show(null)
 if(!preview&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&a.origin===location.origin&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 e.preventDefault()
 one('page').animate([{opacity:1},{opacity:0}],{duration:95,easing:'cubic-bezier(.45,0,.18,1)',fill:'forwards'}).finished.then(()=>location.assign(a.href))
 }
 return
}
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
 cart.push({name:one('title').textContent,price,size,color,look:index,simulated:one('front').dataset.simulated==='true',src:one('front').src})
 render();if(active!==bag)show(bag);else cascade([one('items').lastElementChild]);return
 }
 message(({shipping:'Shipping rates and delivery times will be available before launch.',contact:'Customer service details will be available before launch.',information:'MYSTERA — Collection 01. Preview only.',checkout:cart.length?'Preview only. Checkout is not connected. No order has been placed.':'Your cart is empty.'})[key]||'Coming soon')
})
})()
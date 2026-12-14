(()=>{
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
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
  link.addEventListener('click',()=>new URLSearchParams(query).forEach((v,k)=>sessionStorage.setItem('my-'+k,v)))
 })
}
const smooth=matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
let cart=[],size='',color='',active=null
try{cart=JSON.parse(localStorage.getItem('mystera-bag')||'[]')}catch{}
const money=n=>'$'+(n/100).toFixed(2)+' USD'
function render(){
 const items=one('items')
 items.textContent=cart.length?'':'Your cart is empty'
 cart.forEach((item,i)=>{
  const row=document.createElement('article'),photo=new Image(),copy=document.createElement('div'),remove=document.createElement('button')
  photo.src=item.src
  copy.style.whiteSpace='pre-line'
  copy.textContent=[item.name,money(item.price),item.color+' / '+item.size,''].join('\n')
  remove.textContent='Remove'
  remove.onclick=()=>{cart.splice(i,1);render()}
  copy.append(remove);row.append(photo,copy);items.append(row)
 })
 one('cart').textContent='Cart ('+cart.length+')'
 one('total').textContent='Total '+money(cart.reduce((n,item)=>n+item.price,0))
 try{localStorage.setItem('mystera-bag',JSON.stringify(cart))}catch{}
}
render()
function tint(){
 const media=Array.from(document.querySelectorAll('.my-enter,.my-film,.my-collections'))
 header.classList.toggle('light',!active&&media.some(el=>{let r=el.getBoundingClientRect();return r.top<=25&&r.bottom>25}))
}
function show(el){
 active=active===el?null:el
 for(const node of [panel,bag])node.classList.toggle('open',node===active)
 document.body.classList.toggle('lock',!!active)
 header.classList.toggle('active',active===panel)
 tint()
}
addEventListener('scroll',tint,{passive:true});tint()
addEventListener('keydown',e=>{if(e.key==='Escape')show(null)})
function message(msg){
 const dlg=document.createElement('dialog'),close=document.createElement('button')
 dlg.className='my-info-dialog'
 dlg.textContent=msg
 close.textContent='Close';close.style.cssText='display:block;margin-top:24px;cursor:pointer'
 close.onclick=()=>dlg.close();dlg.onclose=()=>dlg.remove()
 dlg.append(close);document.body.append(dlg);dlg.showModal()
}
const categories=[null,[0,4],[3,5],[7],[],[2,6],[6]]
const chosen=categories[params.get('category')]
if(one('grid')&&chosen){
 all('card').forEach((el,i)=>{if(!chosen.includes(i))el.remove()})
 if(!chosen.length){one('grid').style.cssText='display:grid;place-items:center';one('grid').innerHTML='<a class="my-link" href="shop.html">Accessories coming soon — Shop all</a>'}
}
const index=Number(params.get('look'))||0,card=all('small')[index]
if(card){
 if(index){
  const photo=card.querySelector('img')
  document.querySelectorAll('.my-detail img').forEach(img=>{img.removeAttribute('srcset');img.src=photo.src;img.alt=photo.alt})
  one('title').textContent='Mystera '+card.querySelector('.my-name').textContent
  one('price').textContent=card.querySelector('.my-cost').textContent
  const desc=['','Draped high neck • Mini length','Deep V neckline • Long sleeves','Foldover waist • Straight leg','Crew neck • Fitted cut','Low waist • Flared leg','Strapless • Keyhole front','High collar • Zip front']
  all('note')[1].textContent=desc[index]
  all('note').slice(2).forEach(n=>n.remove())
  one('swatches').style.display='none'
  one('note').textContent='Colour • '+['','Ivory','Cream','Butter','Butter','Black','Black','Black'][index]
 }
 color=one('note').textContent.split('•').pop().trim()
 one('cream').classList.add('selected')
 card.remove()
}
function jump(key){
 const node=one(key==='detail'?'crop':key)
 if(node)node.scrollIntoView({behavior:smooth,inline:'start'})
}
if(location.hash==='#collections')addEventListener('load',()=>jump('collections'))
function notice(){
 if(one('notice'))return
 const bar=document.createElement('section')
 bar.className='my-notice'
 bar.innerHTML='<strong>Notice</strong><p>We use browser storage to remember your cart and privacy preferences. Optional analytics are off in this preview.</p><button>Learn and customize</button><button>Reject</button><button>Accept</button>'
 bar.onclick=e=>{
 if(e.target.tagName!=='BUTTON')return
 if(e.target===bar.querySelector('button'))return message('Cart storage keeps your selections on this device. No marketing or analytics tools are connected. Revisit Cookie preferences in the footer to change your choice.')
 try{localStorage.setItem('mystera-choice',e.target.textContent)}catch{}
 bar.remove()
 }
 one('page').append(bar)
}
try{if(one('index')&&!localStorage.getItem('mystera-choice')){
 const observe=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){observe.disconnect();if(!localStorage.getItem('mystera-choice'))notice()}},{threshold:.15})
 observe.observe(one('index'))
}}catch{}
one('signup').innerHTML='<form><input aria-label="Email address" type="email" required placeholder="email@example.com"><button>Submit</button></form>'
one('signup').onsubmit=e=>{e.preventDefault();message('Newsletter signup is not connected yet. Your email was not saved.')}
document.addEventListener('click',e=>{
 const a=e.target.closest('a'),url=a?.getAttribute('href')||''
 if(active===bag&&!bag.contains(e.target)&&a!==one('cart')){show(null);e.preventDefault();return}
 if(!a){if(active===panel)show(null);return}
 if(url.includes('#collections')&&one('collections')){e.preventDefault();show(null);jump('collections');return}
 if(!url.startsWith('#')){
 if(active)show(null)
 if(!preview&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&a.origin===location.origin&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 e.preventDefault()
 one('page').animate([{opacity:1},{opacity:0}],{duration:300,easing:'cubic-bezier(.45,0,.18,1)',fill:'forwards'}).finished.then(()=>location.assign(a.href))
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
 size=a.textContent;all('size').forEach(n=>n.classList.toggle('selected',n===a))
 one('add').textContent='Add to cart';return
 }
 if(['cream','black'].includes(key)){
 color=a.textContent;one('note').textContent='Colour • '+color
 for(const n of [one('cream'),one('black')])n.classList.toggle('selected',n===a)
 return
 }
 if(key==='add'){
 if(!size){a.textContent='Select a size';return}
 const price=Math.round(parseFloat(one('price').textContent.replace(/[^0-9.]/g,''))*100)
 if(!Number.isFinite(price))return message('Price unavailable')
 cart.push({name:one('title').textContent,price,size,color,src:one('front').src})
 render();show(bag);return
 }
 message(({shipping:'Shipping rates and delivery times will be available before launch.',contact:'Customer service details will be available before launch.',information:'MYSTERA — Collection 01. Preview only.',checkout:cart.length?'Preview only. Checkout is not connected. No order has been placed.':'Your cart is empty.'})[key]||'Coming soon')
})
})()
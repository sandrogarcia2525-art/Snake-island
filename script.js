const menuButton=document.querySelector('.menu-toggle');
const nav=document.querySelector('.main-nav');
function closeMenu(){nav?.classList.remove('open');menuButton?.setAttribute('aria-expanded','false');menuButton?.setAttribute('aria-label','Abrir menú')}
menuButton?.addEventListener('click',()=>{const open=nav?.classList.toggle('open')??false;menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú')});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});

const filters=[...document.querySelectorAll('.filter')];
filters.forEach(button=>button.addEventListener('click',()=>{
  const category=button.dataset.filter;
  filters.forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active))});
  document.querySelectorAll('.product-card').forEach(card=>{card.hidden=category!=='all'&&card.dataset.category!==category});
}));

const checkoutCatalog={
 'SUDADERAS 1 PIEZA':{price:850,units:1,category:'wear'},
 'SUDADERAS 10 PIEZAS':{price:4500,units:10,category:'wear'},
 'CAPS 3 PIEZAS':{price:750,units:3,category:'caps'},
 'CAPS 5 PIEZAS':{price:1250,units:5,category:'caps'},
 'PLAYERAS 1 PIEZA':{price:950,units:1,category:'wear'},
 'PLAYERAS 3 PIEZAS':{price:2800,units:3,category:'wear'},
 'SUÉTERES 1 PIEZA':{price:950,units:1,category:'wear'},
 'SUÉTERES 3 PIEZAS':{price:2800,units:3,category:'wear'},
 'DONUTS 5 PIEZAS':{price:2500,units:5,category:'merch-green'},
 'DONUTS 10 PIEZAS':{price:4500,units:10,category:'merch-green'},
 'PEPE 1 PIEZA':{price:1000,units:1,category:'merch-green'},
 'PEPE MEDIA PIEZA':{price:500,units:0.5,category:'merch-green'},
 'CUADRO 1 PIEZA':{price:200,units:1,category:'merch-green'},
 'ESTAMPILLA GREEN 1 PIEZA':{price:25,units:1,category:'merch-green'}
};
const orderPhone='524181516612';
const money=value=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:0}).format(value);
const cart=[];
const count=document.querySelector('#bag-count');
const dialog=document.querySelector('#cart-dialog');
const list=document.querySelector('#cart-items');
const empty=document.querySelector('#cart-empty');
const total=document.querySelector('#cart-total');
const toast=document.querySelector('#toast');
let toastTimer;
function renderCart(){
  if(count)count.textContent=String(cart.reduce((sum,item)=>sum+item.units*item.quantity,0));
  if(list){
    list.replaceChildren();
    cart.forEach((entry,index)=>{
      const item=document.createElement('li');
      const title=document.createElement('span');
      const controls=document.createElement('div');
      controls.className='cart-quantity';
      title.textContent=entry.name+(entry.sizes?.length?' / TALLAS '+entry.sizes.join(', '):'')+' — '+money(entry.price*entry.quantity);
      const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.setAttribute('aria-label','Disminuir cantidad');
      const qty=document.createElement('b');qty.textContent=String(entry.quantity);
      const plus=document.createElement('button');plus.type='button';plus.textContent='+';plus.setAttribute('aria-label','Aumentar cantidad');
      minus.addEventListener('click',()=>{entry.quantity--;if(entry.quantity<=0)cart.splice(index,1);renderCart()});
      plus.addEventListener('click',()=>{if(entry.quantity<20){entry.quantity++;renderCart()}});
      controls.append(minus,qty,plus);item.append(title,controls);list.append(item);
    });
  }
  if(empty)empty.hidden=cart.length>0;
  if(total)total.textContent=money(cart.reduce((sum,item)=>sum+item.price*item.quantity,0));
}
function showToast(message){if(!toast)return;toast.textContent=message;toast.classList.add('show');window.clearTimeout(toastTimer);toastTimer=window.setTimeout(()=>toast.classList.remove('show'),1800)}
function addCatalogItem(name){
  const info=checkoutCatalog[name];
  if(!info)return;
  let sizes=[];
  if(info.category==='wear'){
    const raw=window.prompt('Indica '+info.units+' talla(s), separadas por coma. Opciones: chica, mediana, grande.','mediana');
    if(raw===null)return;
    sizes=raw.split(',').map(value=>value.trim().toLowerCase()).filter(Boolean);
    if(sizes.length!==info.units||sizes.some(value=>!['chica','mediana','grande'].includes(value))){alert('Debes indicar exactamente '+info.units+' talla(s): chica, mediana o grande.');return}
  }
  const same=cart.find(item=>item.name===name&&JSON.stringify(item.sizes||[])===JSON.stringify(sizes));
  if(same){if(same.quantity>=20){alert('Máximo 20 paquetes por línea.');return}same.quantity++}
  else cart.push({name,price:info.price,units:info.units,category:info.category,sizes,quantity:1});
  renderCart();dialog?.showModal();showToast('ARTÍCULO AÑADIDO A TU BOLSA');
}
document.querySelectorAll('.add-button[data-product]').forEach(button=>button.addEventListener('click',()=>addCatalogItem(button.dataset.product)));
document.querySelectorAll('.inquiry-button').forEach(button=>button.addEventListener('click',()=>{
  const product=button.dataset.inquiry||'producto Merch Green';
  const message='Hola, usted está alcanzando el mundo azul. Quiero consultar precio, existencias y fotografías disponibles de '+product+' de Snake Island × Blue Worlds.';
  window.open('https://wa.me/'+orderPhone+'?text='+encodeURIComponent(message),'_blank','noopener');
}));
document.querySelector('#bag-open')?.addEventListener('click',()=>dialog?.showModal());
document.querySelector('#cart-close')?.addEventListener('click',()=>dialog?.close());
dialog?.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
document.querySelector('#cart-clear')?.addEventListener('click',()=>{cart.length=0;renderCart()});
const year=document.querySelector('#year');if(year)year.textContent=new Date().getFullYear();
renderCart();

function orderLines(){return cart.map(item=>'- '+item.name+' × '+item.quantity+(item.sizes?.length?' / tallas por paquete: '+item.sizes.join(', '):'')+' — '+money(item.price*item.quantity))}
function orderTotal(){return cart.reduce((sum,item)=>sum+item.price*item.quantity,0)}
function openWhatsApp(kind){
  if(!cart.length){alert('Agrega primero un artículo a tu bolsa.');return}
  const label=kind==='cash'?'Quiero consultar si es posible pagar en efectivo.':'Solicito los datos oficiales para transferencia o depósito.';
  const message='Hola, usted está alcanzando el mundo azul. Quiero realizar esta consulta de pedido de Snake Island × Blue Worlds:\n'+orderLines().join('\n')+'\nTotal de productos: '+money(orderTotal())+'\n'+label+' Confirmen existencias, tallas y costo de envío antes de realizar cualquier pago.';
  window.open('https://wa.me/'+orderPhone+'?text='+encodeURIComponent(message),'_blank','noopener');
}
document.querySelector('#pay-cash')?.addEventListener('click',()=>openWhatsApp('cash'));
document.querySelector('#pay-transfer')?.addEventListener('click',()=>openWhatsApp('transfer'));

document.querySelector('#pay-card')?.addEventListener('click',async()=>{
  if(!cart.length){alert('Agrega primero un artículo a tu bolsa.');return}
  const cardPay=document.querySelector('#pay-card');
  cardPay.disabled=true;cardPay.textContent='CONECTANDO CON MERCADO PAGO…';
  try{
    const items=cart.map(item=>({name:item.name,sizes:item.sizes||[],quantity:item.quantity}));
    const response=await fetch('/api/create-preference',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items})});
    const data=await response.json();
    if(!response.ok||!data.init_point)throw new Error(data.error||'No se pudo iniciar el pago');
    window.location.assign(data.init_point);
  }catch(error){alert(error.message+' Verifica la configuración segura de Mercado Pago y la validación de catálogo/entrega.');cardPay.disabled=false;cardPay.textContent='PAGAR CON TARJETA ↗'}
});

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

let checkoutCatalog={};
function indexCheckoutCatalog(){checkoutCatalog=Object.fromEntries((window.SNAKE_CATALOG_PRODUCTS||[]).map(product=>[product.name,{id:product.id,price:Number(product.price),units:Number(product.units)||1,category:product.category,stock:Number(product.stock)||0}]));}

function renderImportedCatalog(){
  const grid=document.querySelector('#product-grid');
  if(!grid)return;
  const products=window.SNAKE_CATALOG_PRODUCTS||[];
  const labels={accessories:'MERCH GREEN FOR LIFE',collectibles:'COLECCIONABLES',wear:'BLUE WORLD / ROPA'};
  const fragment=document.createDocumentFragment();
  products.forEach((product,index)=>{
    const card=document.createElement('article');card.className='product-card imported-product';card.dataset.category=product.category;
    const art=document.createElement('div');art.className='product-art imported-art '+(product.category==='wear'?'imported-wear':product.category==='collectibles'?'imported-collectible':'imported-accessory');
    const tag=document.createElement('span');tag.className='product-tag';tag.textContent='BLUE WORLDS / '+String(index+1).padStart(2,'0');
    const object=document.createElement('div');object.className='catalog-3d-object';
    const orb=document.createElement('span');orb.className='catalog-3d-orb';orb.setAttribute('aria-hidden','true');
    const face=document.createElement('strong');face.textContent=product.name;
    object.append(orb,face);
    const photoIndex=window.SNAKE_CATALOG_PHOTOS?.index?.[product.id];
    if(Number.isInteger(photoIndex)){
      const photo=document.createElement('div');photo.className='catalog-photo';
      photo.setAttribute('role','img');photo.setAttribute('aria-label','Fotografía de '+product.name);
      photo.style.backgroundImage='url("'+window.SNAKE_CATALOG_PHOTOS.sprite+'")';
      photo.style.backgroundPosition=((photoIndex%5)*25)+'% '+(Math.floor(photoIndex/5)*(100/3))+'%';
      art.append(tag,photo);
    }else{art.append(tag,object);}
    const number=document.createElement('span');number.className='art-index';number.textContent=labels[product.category]||'BLUE WORLDS';art.append(number);
    const info=document.createElement('div');info.className='product-info';
    const nameWrap=document.createElement('div');const small=document.createElement('small');small.textContent=labels[product.category]||'BLUE WORLDS';
    const heading=document.createElement('h3');heading.textContent=product.name;nameWrap.append(small,heading);
    const price=document.createElement('strong');price.textContent=money(product.price)+' MXN';info.append(nameWrap,price);
    const description=document.createElement('p');description.className='product-price-detail';description.textContent=product.description||'Artículo de la colección Snake Island × Blue Worlds.';
    const available=Math.max(0,Number(product.stock)||0);const stock=document.createElement('p');stock.className='stock-line';stock.textContent='EXISTENCIAS DISPONIBLES: '+available.toLocaleString('es-MX');
    const add=document.createElement('button');add.className='add-button';add.dataset.product=product.name;add.type='button';add.textContent=available>0?'AÑADIR A LA BOLSA':'AGOTADO';add.disabled=available<=0;
    const plus=document.createElement('span');plus.textContent='+';add.append(plus);
    card.append(art,info,description,stock,add);fragment.append(card);
  });
  grid.replaceChildren(fragment);
}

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
      plus.addEventListener('click',()=>{const stock=checkoutCatalog[entry.name]?.stock??0;const units=entry.units||1;if(entry.quantity<20&&(entry.quantity+1)*units<=stock){entry.quantity++;renderCart()}else showToast('EXISTENCIAS INSUFICIENTES')});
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
  const nextQuantity=(same?.quantity||0)+1;
  if(nextQuantity>20){alert('Máximo 20 paquetes por línea.');return}
  if(info.stock<=0||nextQuantity*info.units>info.stock){alert('No hay existencias suficientes de '+name+'.');return}
  if(same){same.quantity=nextQuantity}else cart.push({name,price:info.price,units:info.units,category:info.category,sizes,quantity:1});
  renderCart();dialog?.showModal();showToast('ARTÍCULO AÑADIDO A TU BOLSA');
}
document.querySelector('#product-grid')?.addEventListener('click',event=>{const button=event.target.closest('.add-button[data-product]');if(button&&!button.disabled)addCatalogItem(button.dataset.product)});
document.querySelectorAll('.inquiry-button').forEach(button=>button.addEventListener('click',()=>{
  const product=button.dataset.inquiry||'producto Merch Green';
  const message='Hola, usted está alcanzando el mundo azul. Quiero consultar precio, existencias y fotografías disponibles de '+product+' de Snake Island × Blue Worlds.';
  popup.location.href='https://wa.me/'+orderPhone+'?text='+encodeURIComponent(message);
}));
document.querySelector('#bag-open')?.addEventListener('click',()=>dialog?.showModal());
document.querySelector('#cart-close')?.addEventListener('click',()=>dialog?.close());
dialog?.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
document.querySelector('#cart-clear')?.addEventListener('click',()=>{cart.length=0;renderCart()});
const year=document.querySelector('#year');if(year)year.textContent=new Date().getFullYear();
indexCheckoutCatalog();
renderImportedCatalog();
renderCart();

// El catálogo compartido de Vercel Blob es la fuente prioritaria de precios y existencias.
async function refreshSharedCatalog(){
  try{
    const response=await fetch('/api/catalog',{cache:'no-store',headers:{Accept:'application/json'}});
    if(!response.ok)return;
    const data=await response.json();
    if(!Array.isArray(data.products)||!data.products.length)return;
    const valid=data.products.filter(product=>product&&product.name&&Number.isFinite(Number(product.price))&&Number(product.price)>0);
    if(!valid.length)return;
    window.SNAKE_CATALOG_PRODUCTS=valid.map(product=>({...product,price:Number(product.price),stock:Math.max(0,Number(product.stock)||0),units:Math.max(1,Number(product.units)||1)}));
    indexCheckoutCatalog();
    cart.forEach(item=>{const current=checkoutCatalog[item.name];if(current)item.price=current.price});
    renderImportedCatalog();
    renderCart();
  }catch(error){console.warn('Se conserva el catálogo local: no fue posible actualizar el inventario compartido.',error)}
}
refreshSharedCatalog();

function orderLines(){return cart.map(item=>'- '+item.name+' × '+item.quantity+(item.sizes?.length?' / tallas por paquete: '+item.sizes.join(', '):'')+' — '+money(item.price*item.quantity))}
function orderTotal(){return cart.reduce((sum,item)=>sum+item.price*item.quantity,0)}
const shippingForm=document.querySelector('#shipping-details');
const deliveryMethod=document.querySelector('#delivery-method');
const homeFields=document.querySelector('#delivery-address');
const ocurreFields=document.querySelector('#delivery-ocurre');
function syncDeliveryFields(){
  const ocurre=deliveryMethod?.value==='ocurre';
  if(homeFields){homeFields.hidden=ocurre;homeFields.querySelectorAll('input').forEach(field=>field.required=!ocurre&&field.name!=='interior'&&field.name!=='references')}
  if(ocurreFields){ocurreFields.hidden=!ocurre;ocurreFields.querySelectorAll('input').forEach(field=>field.required=ocurre)}
}
deliveryMethod?.addEventListener('change',syncDeliveryFields);
syncDeliveryFields();
function shippingSummary(){
  const values=Object.fromEntries(new FormData(shippingForm).entries());
  const common=['Nombre: '+values.fullName,'Teléfono: '+values.phone,'Correo: '+values.email];
  if(values.deliveryMethod==='ocurre')return common.concat(['Entrega: Ocurre / recoger en sucursal','Paquetería: '+values.carrier,'Sucursal: '+values.branch,'Dirección sucursal: '+values.branchAddress,'Ciudad: '+values.branchCity,'Estado: '+values.branchState,'C.P.: '+values.branchPostalCode]).join('\n');
  return common.concat(['Entrega: domicilio','Calle: '+values.street,'Número exterior: '+values.exterior,'Número interior: '+(values.interior||'No indicado'),'Colonia: '+values.neighborhood,'Municipio: '+values.municipality,'Estado: '+values.state,'Código postal: '+values.postalCode,'Referencias: '+(values.references||'No indicadas')]).join('\n');
}
async function openWhatsApp(kind){
  if(!cart.length){alert('Agrega primero un artículo a tu bolsa.');return}
  if(!shippingForm?.reportValidity())return;
  const lines=orderLines();
  const subtotal=orderTotal();
  const shipping=shippingSummary();
  const popup=window.open('about:blank','_blank');
  if(!popup){alert('Permite las ventanas emergentes para continuar con WhatsApp.');return}
  const submitButtons=[document.querySelector('#pay-cash'),document.querySelector('#pay-transfer')].filter(Boolean);
  submitButtons.forEach(button=>button.disabled=true);
  let orderId='';
  try{
    const reservation=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:cart.map(item=>({name:item.name,quantity:item.quantity,sizes:item.sizes||[]})),kind})});
    const result=await reservation.json();
    if(!reservation.ok||!result.success)throw new Error(result.error||'No se pudo reservar el inventario.');
    orderId=result.orderId||'';
    if(Array.isArray(result.products)){window.SNAKE_CATALOG_PRODUCTS=result.products;indexCheckoutCatalog();renderImportedCatalog();}
    cart.length=0;renderCart();
  }catch(error){popup.close();alert(error.message);submitButtons.forEach(button=>button.disabled=false);return}
  submitButtons.forEach(button=>button.disabled=false);
  const label=kind==='cash'?'Forma de pago solicitada: efectivo (por confirmar).':'Forma de pago solicitada: transferencia / depósito (solicitar datos oficiales).';
  const message='Hola, usted está alcanzando el mundo azul. Quiero registrar un pedido '+orderId+' de Snake Island × Blue Worlds.\\n\\nPRODUCTOS:\\n'+lines.join('\\n')+'\\n\\nSUBTOTAL: '+money(subtotal)+'\\n\\nDATOS DEL CLIENTE Y ENVÍO:\\n'+shipping+'\\n\\n'+label+'\\nEl inventario quedó reservado al registrar esta solicitud. Favor de confirmar el costo y plazo de envío nacional y el total final antes de pagar. Este mensaje es una solicitud de pedido, no una confirmación de pago.';
  popup.location.href='https://wa.me/'+orderPhone+'?text='+encodeURIComponent(message);
}
document.querySelector('#pay-cash'),document.querySelector('#pay-transfer')].filter(Boolean);
  submitButtons.forEach(button=>button.disabled=true);
  try{
    const reservation=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:cart.map(item=>({name:item.name,quantity:item.quantity,sizes:item.sizes||[]})),kind})});
    const result=await reservation.json();
    if(!reservation.ok||!result.success)throw new Error(result.error||'No se pudo reservar el inventario.');
    const updated=await fetch('/api/catalog',{cache:'no-store'}).then(response=>response.json());
    if(Array.isArray(updated.products)){window.SNAKE_CATALOG_PRODUCTS=updated.products;indexCheckoutCatalog();renderImportedCatalog();}
    cart.length=0;renderCart();
  }catch(error){popup.close();alert(error.message);submitButtons.forEach(button=>button.disabled=false);return}
  submitButtons.forEach(button=>button.disabled=false);
  const label=kind==='cash'?'Forma de pago solicitada: efectivo (por confirmar).':'Forma de pago solicitada: transferencia / depósito (solicitar datos oficiales).';
  const message='Hola, usted está alcanzando el mundo azul. Quiero registrar un pedido de Snake Island × Blue Worlds.\n\nPRODUCTOS:\n'+orderLines().join('\n')+'\n\nSUBTOTAL: '+money(orderTotal())+'\n\nDATOS DEL CLIENTE Y ENVÍO:\n'+shippingSummary()+'\n\n'+label+'\nFavor de confirmar existencias, costo y plazo de envío nacional, y total final antes de pagar. Este mensaje es una solicitud de pedido, no una confirmación de pago.';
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


// Panel flotante accesible: navegación, bolsa y contacto.
const floatToggle=document.querySelector('#production-float-toggle');
const floatPanel=document.querySelector('#production-float-panel');
function setFloatPanel(open){if(!floatToggle||!floatPanel)return;floatToggle.setAttribute('aria-expanded',String(open));floatPanel.hidden=!open;}
floatToggle?.addEventListener('click',()=>setFloatPanel(floatToggle.getAttribute('aria-expanded')!=='true'));
document.querySelector('#float-bag')?.addEventListener('click',()=>{setFloatPanel(false);dialog?.showModal()});
document.querySelector('#float-shop')?.addEventListener('click',()=>setFloatPanel(false));
document.querySelector('#float-whatsapp')?.addEventListener('click',()=>{const message='Hola, usted está alcanzando el mundo azul. Quiero información de Snake Island × Blue Worlds.';window.open('https://wa.me/'+orderPhone+'?text='+encodeURIComponent(message),'_blank','noopener');});
document.addEventListener('keydown',event=>{if(event.key==='Escape')setFloatPanel(false)});
document.addEventListener('click',event=>{if(!event.target.closest('.production-float'))setFloatPanel(false)});

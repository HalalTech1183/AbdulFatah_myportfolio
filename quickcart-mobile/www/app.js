(() => {
  "use strict";
  const KEY = "quickcart.mobile.v2";
  const SESSION_KEY = "quickcart.session.v1";
  const $ = (s, root=document) => root.querySelector(s);
  const money = n => "SAR " + Number(n || 0).toLocaleString("en-SA",{minimumFractionDigits:2,maximumFractionDigits:2});
  const today = () => new Date().toISOString().slice(0,10);
  const seed = () => ({
    products:[
      {id:5001,name:"Galaxy S24",category:"Electronics",price:2899,stock:10,reorder:3,expiry:"",unit:"unit"},
      {id:5002,name:"Cotton T-Shirt",category:"Clothing",price:45,stock:4,reorder:6,expiry:"",unit:"unit"},
      {id:5003,name:"Wireless Headphones",category:"Electronics",price:199,stock:18,reorder:5,expiry:"",unit:"unit"},
      {id:5004,name:"Fresh Milk",category:"Dairy",price:8.5,stock:30,reorder:8,expiry:"2027-01-12",unit:"unit"},
      {id:5005,name:"Whole Wheat Bread",category:"Grocery",price:6,stock:3,reorder:8,expiry:"2027-01-05",unit:"unit"},
      {id:5006,name:"Running Shoes",category:"Clothing",price:220,stock:12,reorder:4,expiry:"",unit:"pair"}
    ],orders:[],nextProduct:5007,nextOrder:1,cart:[],store:"My Store"
  });
  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { state = seed(); }
  let page = "home", toastTimer;
  const save = () => { try { localStorage.setItem(KEY,JSON.stringify(state)); } catch {} };
  const notify = msg => { const el=$("#toast"); el.textContent=msg; el.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2300); };
  const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const status = p => p.stock<=0?["Out of stock","red"]:p.stock<=p.reorder?["Low stock","amber"]:["In stock","green"];
  const title = {home:"Overview",inventory:"Inventory",pos:"Point of sale",orders:"Orders",reports:"Reports",expiry:"Expiry audit",more:"Settings & tools"};
  const heading = (eyebrow,h1,sub,action="") => `<div class="page-heading"><div><p class="eyebrow">${eyebrow}</p><h1>${h1}</h1><p class="sub">${sub}</p></div>${action}</div>`;
  const metric = (label,value,foot,icon,kind="") => `<article class="metric"><div class="metric-top"><span>${label}</span><span class="metric-icon">${icon}</span></div><strong>${value}</strong><small class="${kind}">${foot}</small></article>`;
  const productRows = products => products.length ? products.map(p=>{const [s,c]=status(p);return `<tr><td><div class="product-name"><span class="product-thumb">${esc(p.name.charAt(0).toUpperCase())}</span><span><b>${esc(p.name)}</b><small class="muted" style="display:block;margin-top:3px">#${p.id} · ${esc(p.category)}</small></span></div></td><td>${money(p.price)}</td><td class="stock-cell">${p.stock} ${esc(p.unit||"units")}</td><td><span class="badge ${c}">${s}</span></td><td><div class="table-actions"><button class="button small" data-edit="${p.id}">Edit</button><button class="button small" data-restock="${p.id}">Restock</button></div></td></tr>`}).join("") : `<tr><td colspan="5"><div class="empty"><b>No products found</b>Add a product to start managing your catalogue.</div></td></tr>`;
  function renderHome(){
    const low=state.products.filter(p=>p.stock<=p.reorder).length, sales=state.orders.filter(o=>o.date===today()).reduce((a,o)=>a+o.total,0);
    const recent=[...state.orders].reverse().slice(0,5);
    return heading("STORE OVERVIEW","Good day. Here's your store.","A clear view of inventory and sales activity.",'<button class="button primary" data-go="pos">＋ New sale</button>')+
    `<div class="metrics">${metric("Total products",state.products.length,"In your local catalogue","▦")}${metric("Low stock",low,low?"Items need attention":"Stock levels look good","!",low?"warn":"good")}${metric("Today's sales",money(sales),state.orders.filter(o=>o.date===today()).length+" completed orders","↗")}${metric("Orders recorded",state.orders.length,"Saved on this device","▤")}</div>
    <div class="dashboard-grid"><section class="panel"><div class="panel-head"><div><h2>Stock overview</h2><p>Products that need attention</p></div><button class="button small" data-go="inventory">View inventory</button></div><div class="table-wrap"><table class="list-table"><thead><tr><th>PRODUCT</th><th>PRICE</th><th>STOCK</th><th>STATUS</th><th></th></tr></thead><tbody>${productRows(state.products.filter(p=>p.stock<=p.reorder).slice(0,5))}</tbody></table></div></section>
    <section class="panel"><div class="panel-head"><div><h2>Quick actions</h2><p>Common store tasks</p></div></div><div class="panel-body"><div class="quick-grid"><button class="quick-card" data-go="inventory"><span>＋</span><b>Add product</b><small>Create catalogue item</small></button><button class="quick-card" data-go="pos"><span>▣</span><b>New sale</b><small>Open checkout</small></button><button class="quick-card" data-go="expiry"><span>◷</span><b>Expiry audit</b><small>Review dated stock</small></button><button class="quick-card" data-go="reports"><span>▥</span><b>Sales report</b><small>View recorded sales</small></button></div></div></section>
    <section class="panel"><div class="panel-head"><div><h2>Recent orders</h2><p>Your latest completed sales</p></div><button class="button small" data-go="orders">All orders</button></div><div class="table-wrap"><table class="list-table"><thead><tr><th>ORDER</th><th>DATE</th><th>ITEMS</th><th>TOTAL</th></tr></thead><tbody>${recent.length?recent.map(o=>`<tr><td><b>#${o.id}</b></td><td>${o.date}</td><td>${o.lines.reduce((a,l)=>a+l.qty,0)}</td><td><b>${money(o.total)}</b></td></tr>`).join(""):'<tr><td colspan="4"><div class="empty">No completed sales yet.</div></td></tr>'}</tbody></table></div></section>
    <section class="panel"><div class="panel-head"><div><h2>Workspace status</h2><p>Local-first operation</p></div><span class="badge green">Available offline</span></div><div class="panel-body"><p class="muted" style="font-size:10px;line-height:1.7;margin:0">Your changes are stored on this device. Multi-device account sync will become available when the shared QuickCart server is connected.</p></div></section></div>`;
  }
  function renderInventory(){
    return heading("CATALOGUE","Inventory","Manage products, prices and stock levels.",'<button class="button primary" data-add-product>＋ Add product</button>')+
    `<div class="toolbar"><input id="inventory-search" class="search" placeholder="Search by product name or ID"><select id="category-filter" class="select"><option value="">All categories</option>${["Electronics","Clothing","Grocery","Dairy"].map(c=>`<option>${c}</option>`).join("")}</select><select id="stock-filter" class="select"><option value="">All stock levels</option><option value="low">Low stock</option><option value="out">Out of stock</option></select></div>
    <section class="panel"><div class="panel-head"><div><h2>Product catalogue</h2><p>${state.products.length} products registered on this device</p></div></div><div class="table-wrap"><table class="list-table"><thead><tr><th>PRODUCT</th><th>UNIT PRICE</th><th>QUANTITY</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody id="inventory-rows">${productRows(state.products)}</tbody></table></div></section>`;
  }
  function renderPOS(){
    const cart=state.cart.map(line=>{const p=state.products.find(x=>x.id===line.id);return p?{...p,qty:line.qty}:null}).filter(Boolean);
    const subtotal=cart.reduce((a,p)=>a+p.price*p.qty,0), vat=subtotal*.15, total=subtotal+vat;
    return heading("SALES","Point of sale","Select products, review the basket and complete a sale.")+
    `<div class="pos-layout"><section class="panel"><div class="panel-head"><div><h2>Product catalogue</h2><p>Tap a product to add it to the basket</p></div></div><div class="panel-body"><input id="pos-search" class="search" style="max-width:none;margin-bottom:13px" placeholder="Search products"><div id="pos-products" class="catalog-grid">${state.products.filter(p=>p.stock>0).map(p=>`<button class="catalog-item" data-cart-add="${p.id}"><span class="product-thumb">${esc(p.name[0])}</span><b>${esc(p.name)}</b><small>${p.stock} available</small><strong>${money(p.price)}</strong></button>`).join("")||'<div class="empty">No available stock.</div>'}</div></div></section>
    <section class="panel"><div class="panel-head"><div><h2>Current sale</h2><p>${cart.reduce((a,p)=>a+p.qty,0)} items in basket</p></div><button class="button small" data-cart-clear>Clear</button></div><div class="panel-body">${cart.length?cart.map(p=>`<div class="cart-line"><div><b>${esc(p.name)}</b><small>${money(p.price)} each</small></div><div class="qty-controls"><button data-cart-dec="${p.id}">−</button><b>${p.qty}</b><button data-cart-inc="${p.id}">＋</button></div><b>${money(p.price*p.qty)}</b></div>`).join(""):'<div class="empty">Your basket is empty.<br>Choose products to begin.</div>'}
    <div class="totals"><div class="total-row"><span>Subtotal</span><b>${money(subtotal)}</b></div><div class="total-row"><span>VAT (15%)</span><b>${money(vat)}</b></div><div class="total-row grand"><span>Total due</span><b>${money(total)}</b></div></div><button class="button primary full" data-checkout ${cart.length?"":"disabled"}>Complete sale · ${money(total)}</button><p class="muted" style="font-size:8px;line-height:1.5">Demo checkout records a local sale and reduces this device's stock. It does not process a real payment.</p></div></section></div>`;
  }
  function renderOrders(){
    const orders=[...state.orders].reverse();
    return heading("TRANSACTIONS","Orders & receipts","Review completed sales and print or save receipts.")+
    `<section class="panel"><div class="panel-head"><div><h2>Order history</h2><p>${orders.length} completed orders</p></div></div><div class="table-wrap"><table class="list-table"><thead><tr><th>ORDER</th><th>DATE</th><th>ITEMS</th><th>SUBTOTAL</th><th>TOTAL</th><th>RECEIPT</th></tr></thead><tbody>${orders.length?orders.map(o=>`<tr><td><b>#${o.id}</b></td><td>${o.date}</td><td>${o.lines.reduce((a,l)=>a+l.qty,0)}</td><td>${money(o.subtotal)}</td><td><b>${money(o.total)}</b></td><td><button class="button small" data-receipt="${o.id}">View receipt</button></td></tr>`).join(""):'<tr><td colspan="6"><div class="empty"><b>No orders yet</b>Completed sales will appear here.</div></td></tr>'}</tbody></table></div></section>`;
  }
  function renderReports(){
    const sales=state.orders.reduce((a,o)=>a+o.total,0), vat=state.orders.reduce((a,o)=>a+o.vat,0), count=state.orders.length;
    const cats={};state.orders.forEach(o=>o.lines.forEach(l=>cats[l.category]=(cats[l.category]||0)+l.price*l.qty));
    const max=Math.max(1,...Object.values(cats));
    return heading("PERFORMANCE","Sales reports","A summary calculated from completed sales on this device.")+
    `<div class="report-summary" style="margin-bottom:15px"><div class="report-stat"><small>Gross sales</small><b>${money(sales)}</b></div><div class="report-stat"><small>Orders</small><b>${count}</b></div><div class="report-stat"><small>VAT collected</small><b>${money(vat)}</b></div></div><section class="panel"><div class="panel-head"><div><h2>Sales by category</h2><p>Based on recorded order lines</p></div></div><div class="panel-body"><div class="report-bars">${Object.keys(cats).length?Object.entries(cats).map(([name,value])=>`<div class="bar-row"><b>${esc(name)}</b><div class="bar-track"><div class="bar-fill" style="width:${value/max*100}%"></div></div><span>${money(value)}</span></div>`).join(""):'<div class="empty">No sales data yet. Complete a sale to populate this report.</div>'}</div></div></section>`;
  }
  function renderExpiry(){
    const dated=state.products.filter(p=>p.expiry).sort((a,b)=>a.expiry.localeCompare(b.expiry));
    const expired=dated.filter(p=>p.expiry<today()), soon=dated.filter(p=>p.expiry>=today()&&p.expiry<=new Date(Date.now()+30*86400000).toISOString().slice(0,10));
    return heading("STOCK CONTROL","Expiry audit","Review dated products and identify stock approaching expiry.")+
    `<div class="metrics">${metric("Dated products",dated.length,"Products with an expiry date","◷")}${metric("Expired",expired.length,"Require immediate review","!",expired.length?"warn":"good")}${metric("Expiring within 30 days",soon.length,"Plan stock rotation","⌛",soon.length?"warn":"good")}${metric("Undated products",state.products.length-dated.length,"No expiry date recorded","▦")}</div><section class="panel"><div class="panel-head"><div><h2>Expiry schedule</h2><p>Review and remove expired stock from sale availability</p></div></div><div class="table-wrap"><table class="list-table"><thead><tr><th>PRODUCT</th><th>EXPIRY DATE</th><th>QUANTITY</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>${dated.length?dated.map(p=>{const expired=p.expiry<today(),soon=p.expiry<=new Date(Date.now()+30*86400000).toISOString().slice(0,10);return `<tr><td><b>${esc(p.name)}</b></td><td>${p.expiry}</td><td>${p.stock}</td><td><span class="badge ${expired?"red":soon?"amber":"green"}">${expired?"Expired":soon?"Expiring soon":"Within date"}</span></td><td>${expired?'<button class="button small danger" data-remove-expired="'+p.id+'">Remove from stock</button>':'<button class="button small" data-edit="'+p.id+'">Edit</button>'}</td></tr>`}).join(""):'<tr><td colspan="5"><div class="empty">No products have an expiry date recorded.</div></td></tr>'}</tbody></table></div></section>`;
  }
  function renderMore(){
    return heading("WORKSPACE","Settings & tools","Manage this device's local QuickCart workspace.")+
    `<div class="settings-list"><section class="panel"><div class="panel-head"><div><h2>Store information</h2><p>Local workspace details</p></div></div><div class="panel-body"><div class="field"><label>Store name</label><input id="store-name" value="${esc(state.store)}"></div><button class="button primary" style="margin-top:12px" data-save-store>Save store name</button></div></section>
    <section class="panel"><div class="panel-head"><div><h2>Data & connectivity</h2><p>Current storage and synchronization state</p></div><span class="badge amber">Local only</span></div><div class="panel-body"><div class="settings-row"><div><b>Offline access</b><small>Catalogue, stock, basket and orders are saved in this browser on this phone.</small></div><span class="badge green">Enabled</span></div><div class="settings-row"><div><b>Multi-device synchronization</b><small>Shared server connection is not configured yet. Local changes do not reach other devices.</small></div><span class="badge amber">Not connected</span></div><div class="settings-row"><div><b>Receipt format</b><small>Receipts can be viewed, printed or saved as PDF through Android's print dialog.</small></div><span class="badge blue">Available</span></div></div></section>
    <section class="panel"><div class="panel-head"><div><h2>Account</h2><p>Signed in on this device</p></div></div><div class="panel-body"><button class="button danger" data-logout>Sign out</button></div></section>
    <section class="panel"><div class="panel-head"><div><h2>Development data</h2><p>Sample catalogue is included for testing the workflows.</p></div></div><div class="panel-body"><button class="button danger" data-reset>Restore sample data</button><p class="muted" style="font-size:9px;line-height:1.6">This replaces local products and orders with the original sample dataset. Use only if you want to reset this test installation.</p></div></section></div>`;
  }
  function render(){
    $("#page").innerHTML=({home:renderHome,inventory:renderInventory,pos:renderPOS,orders:renderOrders,reports:renderReports,expiry:renderExpiry,more:renderMore}[page]||renderHome)();
    $("#page-crumb").textContent=title[page];
    document.querySelectorAll("[data-go]").forEach(b=>b.classList.toggle("active",b.dataset.go===page));
    window.scrollTo(0,0);
  }
  function go(next){if(!title[next])return;page=next;render();}
  const modal=$("#modal");
  function openModal(titleText,body){
    $("#modal-content").innerHTML=`<div class="modal-head"><h2>${titleText}</h2><button class="modal-close" data-close aria-label="Close">×</button></div>${body}`;
    modal.showModal();
  }
  function productForm(p){
    const editing=!!p;
    openModal(editing?"Edit product":"Add product",`<form id="product-form" class="modal-form"><div class="form-grid">
      <div class="field full-width"><label>Product name</label><input name="name" required maxlength="70" value="${esc(p?.name||"")}" placeholder="e.g. Bottled water"></div>
      <div class="field"><label>Category</label><select name="category"><option ${p?.category==="Electronics"?"selected":""}>Electronics</option><option ${p?.category==="Clothing"?"selected":""}>Clothing</option><option ${p?.category==="Grocery"?"selected":""}>Grocery</option><option ${p?.category==="Dairy"?"selected":""}>Dairy</option><option ${p?.category==="Other"?"selected":""}>Other</option></select></div>
      <div class="field"><label>Unit price (SAR)</label><input name="price" type="number" min="0" step=".01" required value="${p?.price??""}"></div>
      <div class="field"><label>Stock quantity</label><input name="stock" type="number" min="0" step="1" required value="${p?.stock??0}"></div>
      <div class="field"><label>Low-stock threshold</label><input name="reorder" type="number" min="0" step="1" value="${p?.reorder??5}"></div>
      <div class="field full-width"><label>Expiry date (optional)</label><input name="expiry" type="date" value="${p?.expiry||""}"></div>
    </div><div class="modal-actions"><button type="button" class="button" data-close>Cancel</button><button class="button primary" type="submit">Save product</button></div></form>`);
    $("#product-form").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget),data={name:f.get("name").trim(),category:f.get("category"),price:Number(f.get("price")),stock:Number(f.get("stock")),reorder:Number(f.get("reorder")),expiry:f.get("expiry")};if(!data.name||data.price<0||data.stock<0)return;if(editing)Object.assign(p,data);else state.products.push({id:state.nextProduct++,...data,unit:"units"});save();modal.close();render();notify(editing?"Product updated":"Product added to catalogue");});
  }
  function restockForm(id){
    const p=state.products.find(x=>x.id===id);if(!p)return;
    openModal("Restock product",`<form id="restock-form" class="modal-form"><p class="muted" style="font-size:10px;margin:0 0 14px">${esc(p.name)} · Current stock: <b>${p.stock}</b></p><div class="field"><label>Quantity to add</label><input name="qty" type="number" min="1" step="1" required placeholder="Enter quantity"></div><div class="modal-actions"><button type="button" class="button" data-close>Cancel</button><button class="button primary">Confirm restock</button></div></form>`);
    $("#restock-form").addEventListener("submit",e=>{e.preventDefault();const qty=Number(new FormData(e.currentTarget).get("qty"));if(qty<1)return;p.stock+=qty;save();modal.close();render();notify("Stock updated successfully");});
  }
  function receiptText(o){return `QUICKCART\n${state.store}\n--------------------------------\nOrder: #${o.id}\nDate: ${o.date}\n--------------------------------\n${o.lines.map(l=>l.name+" x"+l.qty+"  "+money(l.price*l.qty)).join("\n")}\n--------------------------------\nSubtotal: ${money(o.subtotal)}\nVAT (15%): ${money(o.vat)}\nTOTAL: ${money(o.total)}\n\nThank you for shopping with us.\n`;}
  function showReceipt(id){
    const o=state.orders.find(x=>x.id===id);if(!o)return;
    openModal("Receipt · Order #"+id,`<div class="modal-form"><pre class="receipt">${esc(receiptText(o))}</pre><div class="modal-actions"><button class="button" data-close>Close</button><button class="button primary" data-print="${id}">Print / Save PDF</button></div></div>`);
  }
  function checkout(){
    const lines=state.cart.map(l=>{const p=state.products.find(x=>x.id===l.id);return p?{p,qty:l.qty}:null}).filter(Boolean);
    if(!lines.length)return notify("Your basket is empty");
    const shortage=lines.find(x=>x.qty>x.p.stock);if(shortage)return notify("Not enough stock for "+shortage.p.name);
    const subtotal=lines.reduce((a,x)=>a+x.p.price*x.qty,0),vat=subtotal*.15;
    lines.forEach(x=>x.p.stock-=x.qty);
    const order={id:state.nextOrder++,date:today(),lines:lines.map(x=>({id:x.p.id,name:x.p.name,category:x.p.category,price:x.p.price,qty:x.qty})),subtotal,vat,total:subtotal+vat};
    state.orders.push(order);state.cart=[];save();page="orders";render();showReceipt(order.id);notify("Sale recorded. Stock has been updated.");
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b)return;
    if(b.dataset.go){go(b.dataset.go);return}
    if(b.hasAttribute("data-add-product")){productForm();return}
    if(b.dataset.edit){productForm(state.products.find(p=>p.id===Number(b.dataset.edit)));return}
    if(b.dataset.restock){restockForm(Number(b.dataset.restock));return}
    if(b.dataset.cartAdd){const id=Number(b.dataset.cartAdd),p=state.products.find(x=>x.id===id),line=state.cart.find(x=>x.id===id);if(p&&p.stock>(line?.qty||0)){if(line)line.qty++;else state.cart.push({id,qty:1});save();render();}else notify("No more stock available");return}
    if(b.dataset.cartInc||b.dataset.cartDec){const id=Number(b.dataset.cartInc||b.dataset.cartDec),line=state.cart.find(x=>x.id===id),p=state.products.find(x=>x.id===id);if(line){if(b.dataset.cartInc&&line.qty<p.stock)line.qty++;if(b.dataset.cartDec)line.qty--;if(line.qty<=0)state.cart=state.cart.filter(x=>x.id!==id);save();render();}return}
    if(b.hasAttribute("data-cart-clear")){state.cart=[];save();render();return}
    if(b.hasAttribute("data-checkout")){checkout();return}
    if(b.dataset.receipt){showReceipt(Number(b.dataset.receipt));return}
    if(b.dataset.print){const o=state.orders.find(x=>x.id===Number(b.dataset.print));if(o){const w=window.open("","_blank");if(w){w.document.write("<html><head><title>QuickCart Receipt</title><style>body{font:14px monospace;white-space:pre-wrap;padding:24px}</style></head><body>"+esc(receiptText(o))+"</body></html>");w.document.close();w.print();}else notify("Allow pop-ups to print the receipt.");}return}
    if(b.dataset.removeExpired){const p=state.products.find(x=>x.id===Number(b.dataset.removeExpired));if(p&&confirm("Remove "+p.stock+" expired units of "+p.name+" from available stock?")){p.stock=0;save();render();notify("Expired stock removed from availability");}return}
    if(b.hasAttribute("data-save-store")){const v=$("#store-name").value.trim();if(v){state.store=v;save();render();notify("Store name saved");}return}
    if(b.hasAttribute("data-logout")){localStorage.removeItem(SESSION_KEY);$("#app-shell");document.querySelector(".app-shell").hidden=true;$("#login-screen").hidden=false;$("#staff-id").value="";$("#login-error").textContent="";return}
    if(b.hasAttribute("data-reset")){if(confirm("Restore the sample catalogue and clear local orders?")){state=seed();save();render();notify("Sample data restored");}return}
    if(b.hasAttribute("data-close")){modal.close();return}
  });
  document.addEventListener("input",e=>{
    if(e.target.id==="inventory-search"||e.target.id==="category-filter"||e.target.id==="stock-filter"){
      const term=($("#inventory-search")?.value||"").toLowerCase(),cat=$("#category-filter")?.value||"",filter=$("#stock-filter")?.value||"";
      const items=state.products.filter(p=>(p.name.toLowerCase().includes(term)||String(p.id).includes(term))&&(!cat||p.category===cat)&&(!filter||(filter==="low"&&p.stock<=p.reorder)||(filter==="out"&&p.stock===0)));
      $("#inventory-rows").innerHTML=productRows(items);
    }
    if(e.target.id==="pos-search"){const term=e.target.value.toLowerCase();$("#pos-products").innerHTML=state.products.filter(p=>p.stock>0&&p.name.toLowerCase().includes(term)).map(p=>`<button class="catalog-item" data-cart-add="${p.id}"><span class="product-thumb">${esc(p.name[0])}</span><b>${esc(p.name)}</b><small>${p.stock} available</small><strong>${money(p.price)}</strong></button>`).join("")||'<div class="empty">No matching products.</div>';}
  });
  $("#modal").addEventListener("click",e=>{if(e.target===modal)modal.close();});
  document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("keydown",e=>{if(e.key==="Enter")go(b.dataset.go)}));
  save();render();
  const loginScreen=$("#login-screen"), appShell=document.querySelector(".app-shell"), loginForm=$("#login-form");
  let savedSession=null;try{savedSession=JSON.parse(localStorage.getItem(SESSION_KEY)||"null")}catch{}
  if(savedSession&&/^\\d{4,8}$/.test(String(savedSession.staffId||""))){loginScreen.hidden=true;appShell.hidden=false}
  loginForm.addEventListener("submit",e=>{e.preventDefault();const staffId=$("#staff-id").value.trim();if(!/^\\d{4,8}$/.test(staffId)){ $("#login-error").textContent="Enter a valid staff ID (4–8 digits).";return; }localStorage.setItem(SESSION_KEY,JSON.stringify({staffId,signedInAt:new Date().toISOString()}));$("#login-error").textContent="";loginScreen.hidden=true;appShell.hidden=false;notify("Welcome to QuickCart");});
})();
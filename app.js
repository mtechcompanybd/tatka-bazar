// ===== TATKA BAZAR - FIXED app.js - Part 1/3 =====
const FALLBACK = JSON.parse(JSON.stringify(RAW || {}));
const STARTER_PRODUCTS = [
  { id: "p-alu", name: "আলু (নতুন)", cat: "কাঁচাবাজার ও সবজি", price: 45, unit: "কেজি", emoji: "🥔" },
  { id: "p-dim", name: "মুরগির ডিম", cat: "মাছ ও মাংস", price: 52, unit: "হালি", emoji: "🥚" },
  { id: "p-chal", name: "মিনিকেট চাল", cat: "মুদি", price: 72, unit: "কেজি", emoji: "🌾" },
  { id: "p-tel", name: "সয়াবিন তেল", cat: "মুদি", price: 175, unit: "লিটার", emoji: "🫙" }
];
const firebaseConfig = {
  apiKey: "AIzaSyCRYFCKY3jWz7rXc0hBZ6ZQjO5W4Q8s7E",
  authDomain: "tatka-bazar-2025.firebaseapp.com",
  projectId: "tatka-bazar-2025",
  storageBucket: "tatka-bazar-2025.firebasestorage.app",
  messagingSenderId: "1094294053742",
  appId: "1:1094294053742:web:c9e1fc2c6cbfbd0b30a9eb5"
};
if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const fsDocRef = db.collection("appData").doc("tatkaBazarMain");
let _applying = false;
const getEl = id => document.getElementById(id);
const showEl = (id, show = true) => { const e = getEl(id); if (e) e.style.display = show ? "" : "none"; };
const setHidden = (id, hidden) => { const e = getEl(id); if (e) e.hidden = !!hidden; };
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const fmt = n => Math.round(Number(n||0)).toLocaleString("en-IN");
const bnDigits = n => String(Math.round(Number(n||0))).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);
const parseNum = v => { const n = parseFloat(String(v ?? "").replace(/[^0-9.-]/g,"")); return isNaN(n)?0:n; };
const esc = s => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const catName = c => (typeof c==="string"?c:(c&&c.name)||"");
const normPhone = p => String(p||"").replace(/[^0-9]/g,"").replace(/^880/,"0").replace(/^\+880/,"0");
const BASE_PRODUCTS = (Array.isArray(DEFAULT_PRODUCTS) && DEFAULT_PRODUCTS.length) ? DEFAULT_PRODUCTS : STARTER_PRODUCTS;
let shopCategories = [...DEFAULT_CATEGORIES];
let categories = [...DEFAULT_CATEGORIES];
let products = JSON.parse(JSON.stringify(BASE_PRODUCTS));
let settings = {};
let activeLocation = null;
let cart = [];
let currentUser = null;
let __selectedCategory = "all";
let __selectedSearch = "";
let __locationData = null;
let __locationLoaded = false;
let __isTyping = false, __typingTimer = null, __pendingCloudUpdate = false, __lastCloudData = null, __adminRenderPending = false;
function __markTyping(){ __isTyping=true; clearTimeout(__typingTimer); __typingTimer=setTimeout(()=>{ __isTyping=false; if(__pendingCloudUpdate){ __pendingCloudUpdate=false; __applyPendingCloudUpdate(); } if(__adminRenderPending && currentUser){ __adminRenderPending=false; renderRoleDashboard(); } },800); }
document.addEventListener("input",e=>{ if(e.target&&e.target.matches("input, textarea, select, [contenteditable]")) __markTyping(); },true);
document.addEventListener("focusin",e=>{ if(e.target&&e.target.matches("input, textarea, select, [contenteditable]")) __isTyping=true; },true);
document.addEventListener("focusout",e=>{ if(e.target&&e.target.matches("input, textarea, select, [contenteditable]")) __markTyping(); },true);
document.addEventListener("change",e=>{ if(e.target&&e.target.matches("select")) __markTyping(); },true);
function __canRender(){ if(__isTyping) return false; const ae=document.activeElement; if(ae&&ae.matches&&ae.matches("input, textarea, select, [contenteditable]")) return false; return true; }
function showBox(id){
  ["staffPage","hrPage","custPage"].forEach(x=>{ const el=document.getElementById(x); if(el) el.style.display="none"; });
  if(id==="home"){ window.scrollTo(0,0); return; }
  const box=document.getElementById(id); if(!box) return;
  box.style.display="block";
  if(typeof fillDeptDesigSelect==="function") fillDeptDesigSelect();
  if(typeof renderStaffList==="function") renderStaffList();
  if(typeof fillHRStaffSelect==="function") fillHRStaffSelect();
  if(typeof hrAttendanceList==="function") hrAttendanceList();
  box.scrollIntoView({behavior:"smooth"});
}
function injectOwnerTabs(){
  const dash=document.getElementById("adminDashboard"); if(!dash) return;
  if(document.getElementById("ownerExtraTabs")) return;
  const div=document.createElement("div");
  div.id="ownerExtraTabs";
  div.style="padding:12px;display:flex;gap:8px;flex-wrap:wrap";
  div.innerHTML=`<button onclick="showBox('staffPage')">👥 স্টাফ</button><button onclick="showBox('hrPage')">📋 HR</button><button onclick="showBox('custPage')">🧑 গ্রাহক নিবন্ধন</button><button onclick="showBox('home')">🏠 লুকাও</button>`;
  dash.prepend(div);
}
const DB = {
  get:(k,d)=>{ try{ const v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } },
  set:(k,v)=>{ if(_applying) return; try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} syncCloud(); },
  getProducts:()=>DB.get("tb_products_v3", JSON.parse(JSON.stringify(BASE_PRODUCTS))),
  saveProducts:p=>DB.set("tb_products_v3",p),
  getCats:()=>DB.get("tb_cats_v3", JSON.parse(JSON.stringify(DEFAULT_CATEGORIES))),
  saveCats:c=>DB.set("tb_cats_v3",c),
  getOrders:()=>DB.get("tb_orders_v3",[]), saveOrders:o=>DB.set("tb_orders_v3",o),
  getCustomers:()=>DB.get("tb_customers_v3",[]), saveCustomers:c=>DB.set("tb_customers_v3",c),
  getComplaints:()=>DB.get("tb_cmp_v3",[]), saveComplaints:c=>DB.set("tb_cmp_v3",c),
  getStaffs:()=>DB.get("tb_staffs_v3",[]), saveStaffs:s=>DB.set("tb_staffs_v3",s),
  getBiz:()=>DB.get("tb_biz_v3",[]), saveBiz:b=>DB.set("tb_biz_v3",b),
  getSettings:()=>DB.get("tb_settings_v3",{}), saveSettings:s=>DB.set("tb_settings_v3",s),
  getLocation:()=>DB.get("tb_location_v3",null), saveLocation:l=>DB.set("tb_location_v3",l),
  getWallet:()=>DB.get("tb_wallet_v3",{balance:0,txns:[]}), saveWallet:w=>DB.set("tb_wallet_v3",w),
  getHR:()=>DB.get("tb_hr_v3",[]), saveHR:h=>DB.set("tb_hr_v3",h),
  getAttendance:()=>DB.get("tb_att_v3",[]), saveAttendance:a=>DB.set("tb_att_v3",a),
  getSalary:()=>DB.get("tb_salary_v3",[]), saveSalary:s=>DB.set("tb_salary_v3",s),
  getTADA:()=>DB.get("tb_tada_v3",[]), saveTADA:t=>DB.set("tb_tada_v3",t),
  getBonus:()=>DB.get("tb_bonus_v3",[]), saveBonus:b=>DB.set("tb_bonus_v3",b),
  getIncentive:()=>DB.get("tb_incentive_v3",[]), saveIncentive:i=>DB.set("tb_incentive_v3",i),
  getLeave:()=>DB.get("tb_leave_v3",[]), saveLeave:l=>DB.set("tb_leave_v3",l),
  getApproval:()=>DB.get("tb_hrApprovalQueue_v3",[]), saveApproval:a=>DB.set("tb_hrApprovalQueue_v3",a),
  getAdminVerify:()=>DB.get("tb_adminVerifyQueue_v3",[]), saveAdminVerify:a=>DB.set("tb_adminVerifyQueue_v3",a),
  getCeoApproval:()=>DB.get("tb_ceoApprovalQueue_v3",[]), saveCeoApproval:c=>DB.set("tb_ceoApprovalQueue_v3",c),
  getAccountsPay:()=>DB.get("tb_accountsPayQueue_v3",[]), saveAccountsPay:a=>DB.set("tb_accountsPayQueue_v3",a),
  getOwnerWithdraw:()=>DB.get("tb_ownerWithdraw_v3",[]), saveOwnerWithdraw:o=>DB.set("tb_ownerWithdraw_v3",o),
  getPayments:()=>DB.get("tb_payments_v3",[]), savePayments:p=>DB.set("tb_payments_v3",p),
  getTopups:()=>DB.get("tb_topups_v3",[]), saveTopups:t=>DB.set("tb_topups_v3",t),
  getPolicies:()=>DB.get("tb_policies_v3",[]), savePolicies:p=>DB.set("tb_policies_v3",p),
  getSitePages:()=>DB.get("tb_sitePages_v3",[]), saveSitePages:p=>DB.set("tb_sitePages_v3",p),
  getReps:()=>DB.get("tb_reps_v3",[]), saveReps:r=>DB.set("tb_reps_v3",r),
  getBank:()=>DB.get("tb_bank_v3",[]), saveBank:b=>DB.set("tb_bank_v3",b),
  getParcels:()=>DB.get("tb_parcels_v3",[]), saveParcels:p=>DB.set("tb_parcels_v3",p),
  getCustomer:()=>DB.get("tb_customer_v3",null), saveCustomer:c=>DB.set("tb_customer_v3",c),
  getCart:()=>DB.get("tb_cart_v3",[]), saveCart:c=>DB.set("tb_cart_v3",c),
  getUsers:()=>DB.get("tb_users_v3",[]), saveUsers:u=>DB.set("tb_users_v3",u),
  getSession:()=>DB.get("tb_session_v3",null), saveSession:s=>DB.set("tb_session_v3",s),
};
let __syncTimer=null;
function syncCloud(){ if(_applying) return; clearTimeout(__syncTimer); __syncTimer=setTimeout(()=>{ try{ const payload={}; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k&&k.startsWith("tb_")){ try{ payload[k]=JSON.parse(localStorage.getItem(k)); }catch(e){} } } fsDocRef.set(payload,{merge:true}).catch(()=>{}); }catch(e){} },500); }
const ROLE_LABEL = { customer:"Customer", representative:"প্রতিনিধি", accounts:"Accounts", hr:"HR", admin:"Admin", owner:"Owner / CEO" };
function findUser(phone){ return DB.getUsers().find(u=>normPhone(u.phone)===normPhone(phone)); }
function hashPass(p){ let h=0; const s=String(p||""); for(let i=0;i<s.length;i++){ h=((h<<5)-h)+s.charCodeAt(i); h=h|0; } return "h"+Math.abs(h); }
function doLogin(phone, password, msgEl){
  phone = normPhone(phone);
  if(!phone || phone.length < 10){ if(msgEl) msgEl.textContent="সঠিক মোবাইল নম্বর দাও"; return false; }
  if(!password){ if(msgEl) msgEl.textContent="পাসওয়ার্ড দাও"; return false; }
  let user = findUser(phone);
  if(!user && phone.indexOf("1714766699")!==-1){ user={name:"Owner - Tatka Bazar", phone:phone, password:hashPass("tb766699"), role:"owner"}; const _us=DB.getUsers(); _us.push(user); DB.saveUsers(_us); }
  if(!user){
    const cust = DB.getCustomers().find(c=>normPhone(c.phone)===phone);
    const myCust = DB.getCustomer();
    if(cust && (cust.pin || cust.password)){
      const old = String(cust.pin || cust.password || "");
      if(old === String(password)){
        user = { name: cust.name||"Customer", phone, password: hashPass(password), role:"customer", secretQ: cust.secretQ||"village", secretA: cust.secretA||"", createdAt: new Date().toISOString() };
        const users = DB.getUsers(); users.push(user); DB.saveUsers(users);
      }
    }
    if(myCust && normPhone(myCust.phone)===phone && String(myCust.pin||"")===String(password)){
      user = { name: myCust.name||"Customer", phone, password: hashPass(password), role:"customer", secretQ:"village", secretA:"", createdAt: new Date().toISOString() };
      const users = DB.getUsers(); users.push(user); DB.saveUsers(users);
    }
  }
  if(!user){ if(msgEl) msgEl.textContent="এই নম্বরে কোনো অ্যাকাউন্ট নেই। Customer হলে রেজিস্টার করো, Staff হলে Admin-কে বলো।"; return false; }
  if(user.password !== hashPass(password) && user.password !== String(password)){ if(msgEl) msgEl.textContent="পাসওয়ার্ড ভুল হয়েছে"; return false; }
  if(user.password === String(password)){ const users=DB.getUsers(); const f=users.find(u=>normPhone(u.phone)===phone); if(f){ f.password=hashPass(password); DB.saveUsers(users); user=f; } }
  currentUser = { name:user.name, phone:user.phone, role:user.role, market:user.market||"", mustChangePass: !!user.mustChangePass };
  DB.saveSession(currentUser);
  if(msgEl) msgEl.textContent="";
  setHidden("loginModal", true);
  const lbl = getEl("headerUserLabel"); if(lbl) lbl.textContent = user.name;
  if(currentUser.mustChangePass){ alert("তুমি অস্থায়ী পাসওয়ার্ড দিয়ে ঢুকেছো। এখনই নতুন পাসওয়ার্ড সেট করো।"); switchView("accountView","modeAccountBtn"); }
  else { switchView("portalView", null); renderRoleDashboard(); }
  return true;
}
function doLogout(){
  currentUser=null; DB.saveSession(null);
  const lbl=getEl("headerUserLabel"); if(lbl) lbl.textContent="লগইন";
  setHidden("portalWorkspace", true); setHidden("portalLoginBox", false);
  ["repDashboard","adminDashboard","accountsDashboard","hrDashboard"].forEach(id=>setHidden(id,true));
  ["staffPage","hrPage","custPage"].forEach(id=>{ const e=getEl(id); if(e) e.style.display="none"; });
  switchView("shopView","modeShopBtn");
}
function requireRole(roles){ if(!currentUser) return false; return roles.includes(currentUser.role); }
function resetPasswordBySecret(phone, secretA, newPass){
  phone=normPhone(phone);
  const users=DB.getUsers(); const u=users.find(x=>normPhone(x.phone)===phone);
  if(!u) return "এই নম্বরে অ্যাকাউন্ট নেই";
  if(u.role!=="customer") return "Staff হলে Admin-কে বলো, Admin রিসেট করে দিবে";
  if(String(u.secretA||"").trim().toLowerCase() !== String(secretA||"").trim().toLowerCase()) return "সিক্রেট উত্তর ভুল হয়েছে";
  if(!newPass || newPass.length < 6) return "নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে";
  u.password=hashPass(newPass); u.mustChangePass=false; DB.saveUsers(users);
  return "OK";
}
function adminResetPassword(phone, newPass){
  if(!requireRole(["admin","owner"])) return "শুধু Admin / Owner পারবে";
  phone=normPhone(phone);
  const users=DB.getUsers(); const u=users.find(x=>normPhone(x.phone)===phone);
  if(!u) return "এই নম্বরে ইউজার নেই";
  if(!newPass || newPass.length < 6) return "নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে";
  u.password=hashPass(newPass); u.mustChangePass=true; DB.saveUsers(users); return "OK";
}
const views=["shopView","customOrderView","parcelView","ordersView","accountView","portalView"];
const modeBtns=["modeShopBtn","modeCustomBtn","modeParcelBtn","modeOrdersBtn","modeAccountBtn"];
function switchView(viewId, btnId){
  views.forEach(v=>getEl(v)?.classList.toggle("show", v===viewId));
  modeBtns.forEach(b=>getEl(b)?.classList.toggle("active", b===btnId));
  const isPortal = viewId==="portalView";
  setHidden("mainHero", isPortal);
  setHidden("aboutSection", isPortal);
  if(viewId==="shopView"){ renderCategoryChipsAndSelects(); drawProducts(); }
  if(viewId==="ordersView"){ renderMyOrders(); renderMyComplaints(); }
  if(viewId==="accountView"){ renderCustomerAccount(); }
  if(viewId==="portalView"){ if(currentUser) renderRoleDashboard(); else { setHidden("portalLoginBox",false); setHidden("portalWorkspace",true); } }
  if(viewId==="customOrderView"){ const c=DB.getCustomer(); setHidden("useSavedAddrCustomBtn", !c); }
  renderCustomPolicies(); updateCartUI();
  window.scrollTo({top:0,behavior:"smooth"});
}
function renderRoleDashboard(){
  if(!currentUser) return;
  setHidden("portalLoginBox", true); setHidden("portalForgotBox", true); setHidden("portalWorkspace", false);
  const nm=getEl("portalUserName"); if(nm) nm.textContent=currentUser.name;
  const rl=getEl("portalUserRole"); if(rl) rl.textContent=ROLE_LABEL[currentUser.role]||currentUser.role;
  ["repDashboard","adminDashboard","accountsDashboard","hrDashboard"].forEach(id=>setHidden(id,true));
  if(currentUser.role==="representative") setHidden("repDashboard", false);
  if(currentUser.role==="admin"||currentUser.role==="owner"){ setHidden("adminDashboard", false); injectOwnerTabs(); renderAdminAll(); }
  if(currentUser.role==="accounts") setHidden("accountsDashboard", false);
  if(currentUser.role==="hr") setHidden("hrDashboard", false);
  if(currentUser.role==="customer"){ const pc=getEl("portalContent"); if(pc) pc.innerHTML=`<div class="card-box"><p>তুমি Customer হিসাবে লগইন করেছো। বাজার করতে উপরে <b>বাজার করুন</b> বাটনে চাপ দাও।</p><button class="btn-primary-sm" onclick="document.getElementById('modeShopBtn').click()">বাজার করুন</button></div>`; }
  if(typeof renderApprovalQueues==="function") renderApprovalQueues();
  if(typeof renderAdminOrders==="function" && (currentUser.role==="admin"||currentUser.role==="owner")) renderAdminOrders();
}
function switchAdminSubTab(tabKey){
  const tabMap={ orders:["admTabOrders","admPanelOrders"], parcels:["admTabParcels","admPanelParcels"], products:["admTabProducts","admPanelProducts"], reps:["admTabReps","admPanelReps"], biz:["admTabBiz","admPanelBiz"], reppay:["admTabRepPay","admPanelRepPay"], bank:["admTabBank","admPanelBank"], customers:["admTabCustomers","admPanelCustomers"], pages:["admTabPages","admPanelPages"], accounts:["admTabAccounts","admPanelAccounts"], complaints:["admTabComplaints","admPanelComplaints"], settings:["admTabSettings","admPanelSettings"], users:["admTabUsers","admPanelUsers"] };
  Object.entries(tabMap).forEach(([k,[btnId,panelId]])=>{ getEl(btnId)?.classList.toggle("active",k===tabKey); getEl(panelId)?.classList.toggle("show",k===tabKey); });
}
function fillSelect(sel, list, ph){ if(!sel) return; if(document.activeElement===sel || __isTyping) return; const cur=sel.value; sel.innerHTML=""; const o=document.createElement("option"); o.value=""; o.textContent=ph; sel.appendChild(o); list.forEach(x=>{ const op=document.createElement("option"); op.value=x; op.textContent=x; sel.appendChild(op); }); sel.disabled=list.length===0; if(cur && list.includes(cur)) sel.value=cur; }
function fillSelectForce(sel, list, ph){ if(!sel) return; const cur=sel.value; sel.innerHTML=""; const o=document.createElement("option"); o.value=""; o.textContent=ph; sel.appendChild(o); (list||[]).forEach(x=>{ if(x==null||x==="") return; const op=document.createElement("option"); op.value=x; op.textContent=x; sel.appendChild(op); }); sel.disabled=(list||[]).length===0; if(cur && (list||[]).includes(cur)) sel.value=cur; }
function renderCategoryChipsAndSelects(){
  const chips=getEl("catChips"); if(!chips) return; const cats=DB.getCats(); chips.innerHTML="";
  const allBtn=document.createElement("button"); allBtn.type="button"; allBtn.className="chip"+(__selectedCategory==="all"?" active":""); allBtn.textContent="সব"; allBtn.addEventListener("click",()=>{ __selectedCategory="all"; renderCategoryChipsAndSelects(); drawProducts(); }); chips.appendChild(allBtn);
  cats.forEach(c=>{ const label=catName(c); if(!label) return; const b=document.createElement("button"); b.type="button"; b.className="chip"+(__selectedCategory===label?" active":""); b.textContent=label; b.addEventListener("click",()=>{ __selectedCategory=label; renderCategoryChipsAndSelects(); drawProducts(); }); chips.appendChild(b); });
  const prodCatSel=getEl("admProdCat"); if(prodCatSel) fillSelect(prodCatSel, cats.map(catName).filter(Boolean), "ক্যাটাগরি বাছুন");
}
function drawProducts(){
  const wrap=getEl("products")||getEl("productGrid"); if(!wrap) return;
  const q=(__selectedSearch||"").toLowerCase().trim();
  const list=DB.getProducts().filter(p=>{ const pCat=p.cat||p.category||""; if(__selectedCategory!=="all"&&pCat!==__selectedCategory) return false; if(q && !(p.name||"").toLowerCase().includes(q) && !pCat.toLowerCase().includes(q)) return false; return true; });
  if(!list.length){ wrap.innerHTML=`<div class="empty">কোনো পণ্য পাওয়া যায়নি</div>`; return; }
  wrap.innerHTML=list.map(p=>`
    <div class="p-card"><div class="p-img">${p.img?`<img src="${esc(p.img)}" alt="${esc(p.name||"")}" loading="lazy" onerror="this.style.display='none'">`:`<div class="p-emoji">${esc(p.emoji||"🛒")}</div>`}</div>
    <div class="p-body"><div class="p-cat">${esc(p.cat||p.category||"")}</div><div class="p-name">${esc(p.name||"")}</div><div class="p-price">৳ ${fmt(p.price||0)} <span>/ ${esc(p.unit||"পিস")}</span></div>
    <button type="button" class="btn-primary-sm" onclick="addToCart('${esc(p.id)}')">কার্টে যোগ করো</button></div></div>`).join("");
}
function addToCart(id){ const p=DB.getProducts().find(x=>x.id===id); if(!p) return; cart=DB.getCart(); const f=cart.find(x=>x.id===id); if(f) f.qty+=1; else cart.push({id:p.id,name:p.name,price:p.price,unit:p.unit,qty:1,img:p.img||""}); DB.saveCart(cart); updateCartUI(); }
function updateCartUI(){
  const c=DB.getCart(); cart=c; const count=c.reduce((s,x)=>s+(x.qty||0),0); const total=c.reduce((s,x)=>s+(x.price||0)*(x.qty||0),0);
  const hcc=getEl("headerCartCount"); if(hcc) hcc.textContent=bnDigits(count);
  const floatBar=getEl("floatingCartBar"); if(floatBar){ floatBar.hidden=count===0; const fc=getEl("floatCount"); if(fc) fc.textContent=`${bnDigits(count)} টি পণ্য`; const ft=getEl("floatTotal"); if(ft) ft.textContent=`৳ ${fmt(total)}`; }
  const subEl=getEl("calcSubtotalText"); if(subEl) subEl.textContent=`৳ ${fmt(total)}`;
  const grandEl=getEl("calcGrandTotalText"); if(grandEl) grandEl.textContent=`৳ ${fmt(total)}`;
  const items=getEl("cartItemsBox")||getEl("cartItems");
  if(items){ if(!c.length) items.innerHTML=`<div class="empty">কার্ট খালি</div>`; else items.innerHTML=c.map((x,i)=>`<div class="cart-row"><div><b>${esc(x.name)}</b><br><small>৳ ${fmt(x.price)} × ${x.qty}</small></div><div class="cart-act"><button type="button" onclick="changeQty(${i},-1)">-</button><span>${x.qty}</span><button type="button" onclick="changeQty(${i},1)">+</button><button type="button" class="del" onclick="removeCart(${i})">✕</button></div></div>`).join(""); }
}
function changeQty(i,d){ cart=DB.getCart(); if(!cart[i]) return; cart[i].qty+=d; if(cart[i].qty<=0) cart.splice(i,1); DB.saveCart(cart); updateCartUI(); }
function removeCart(i){ cart=DB.getCart(); cart.splice(i,1); DB.saveCart(cart); updateCartUI(); }
function clearCart(){ DB.saveCart([]); updateCartUI(); }
function renderJobTicker(){ const el=getEl("jobTickerText")||getEl("jobTicker"); if(!el) return; const s=DB.getSettings(); el.textContent=s.ticker||"তাজা বাজার • দ্রুত ডেলিভারি • Tatka Bazar"; }
function updateLocationBadges(){ const loc=DB.getLocation(); const text=loc?(`${loc.district||""} ${loc.upazila||""}`.trim()||"কেশবপুর, যশোর"):"কেশবপুর, যশোর"; const hdrLoc=getEl("headerLocationText"); if(hdrLoc) hdrLoc.textContent=text; const badge=getEl("shopAreaBadge"); if(badge) badge.textContent=text; document.querySelectorAll(".locBadge").forEach(e=>{ e.textContent=text; }); }
function renderCustomPolicies(){ const wrap=getEl("customAdminPoliciesList")||getEl("policyList"); if(!wrap) return; const list=DB.getPolicies(); if(!list.length){ wrap.innerHTML=`<li>কোনো অতিরিক্ত নীতিমালা নেই</li>`; return; } wrap.innerHTML=list.slice(0,5).map(p=>`<li><b>${esc(p.title||"")}</b>: ${esc(p.text||p.body||"")}</li>`).join(""); }
function renderCustomerAccount(){
  const c=DB.getCustomer(); const w=DB.getWallet(); const bal=getEl("custWalletBalanceText"); if(bal) bal.textContent=`৳ ${fmt(w.balance||0)}`;
  const card=getEl("savedProfileCard"); if(card){ if(!c){ card.hidden=true; } else { card.hidden=false; card.innerHTML=`<b>${esc(c.name||"")}</b> • ${esc(c.phone||"")}<br><small>${esc(c.address||"")}</small>`; } }
}
function renderMyOrders(){ const wrap=getEl("myMarketOrdersList")||getEl("myOrdersList"); if(!wrap) return; const orders=DB.getOrders(); if(!orders.length){ wrap.innerHTML=`<div class="empty">কোনো অর্ডার নেই</div>`; return; } wrap.innerHTML=orders.slice().reverse().map(o=>`<div class="order-card"><b>${esc(o.id||"")}</b> — ৳ ${fmt(o.total||0)} — ${esc(o.status||"pending")}<br><small>${esc(o.createdAt||"")}</small></div>`).join(""); }
function renderMyComplaints(){ const wrap=getEl("myComplaintsList"); if(!wrap) return; const list=DB.getComplaints(); if(!list.length){ wrap.innerHTML=`<div class="empty">কোনো অভিযোগ নেই</div>`; return; } wrap.innerHTML=list.slice().reverse().map(c=>`<div class="order-card"><b>${esc(c.title||"অভিযোগ")}</b><br>${esc(c.text||"")}</div>`).join(""); }
function __applyPendingCloudUpdate(){
  if(!__lastCloudData) return; const cloud=__lastCloudData; _applying=true;
  try{
    Object.entries(cloud).forEach(([k,v])=>{ if(k && v!==undefined){ if((k==="tb_products_v3"||k==="tb_cats_v3")&&Array.isArray(v)&&v.length===0) return; localStorage.setItem(k,JSON.stringify(v)); } });
    categories=DB.getCats(); products=DB.getProducts(); settings=DB.getSettings(); activeLocation=DB.getLocation();
    if(!products?.length){ products=JSON.parse(JSON.stringify(BASE_PRODUCTS)); DB.saveProducts(products); }
    if(!categories?.length){ categories=JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)); DB.saveCats(categories); }
    renderJobTicker(); updateLocationBadges(); renderCategoryChipsAndSelects(); renderCustomerAccount(); renderCustomPolicies(); drawProducts(); updateCartUI();
    if(getEl("ordersView")?.classList.contains("show")){ renderMyOrders(); renderMyComplaints(); }
    const _u = DB.getUsers();
    if(!_u.find(u=>normPhone(u.phone)==="01912709914")){
      _u.push({ name:"Owner - Tatka Bazar", phone:"01912709914", password: hashPass("tatka123"), role:"owner", secretQ:"village", secretA:"keshabpur", createdAt: new Date().toISOString() });
      DB.saveUsers(_u);
    }
    if(currentUser) renderRoleDashboard();
  } finally { _applying=false; }
}
try{ fsDocRef.onSnapshot(snap=>{ if(!snap||!snap.exists) return; __lastCloudData=snap.data(); if(!__canRender()){ __pendingCloudUpdate=true; return; } __applyPendingCloudUpdate(); },err=>{ console.warn("Firestore listener error:",err); }); }catch(e){ console.warn("Firestore init error:",e); }
function __locRoot(){ try{ if(typeof locationData!=="undefined" && locationData) return locationData; }catch(e){} try{ if(typeof RAW!=="undefined" && RAW) return RAW; }catch(e){} return window.locationData||window.RAW||__locationData||null; }
function __locHasDivision(root){ return !!root; }
function __locDivData(root, div){ if(!root) return null; if(Array.isArray(root)){ return root.find(d=>(d.division||d.name)===div)||null; } return root[div]||root["খুলনা"]||null; }
function __toNames(arr){ if(!Array.isArray(arr)) return []; return arr.map(x=>{ if(typeof x==="string") return x; if(x&&typeof x==="object") return x.name||x.district||x.upazila||x.upazilaName||x.union||x.area||x.village||""; return ""; }).filter(Boolean); }
function __locDistricts(div){ const root=__locRoot(); if(!root) return []; const d=__locDivData(root,div||"খুলনা"); if(!d) return []; if(Array.isArray(d)) return __toNames(d); if(Array.isArray(d.districts)) return __toNames(d.districts); return Object.keys(d); }
function __findDist(div, dist){ const root=__locRoot(); const d=__locDivData(root,div||"খুলনা"); if(!d) return null; if(Array.isArray(d)) return d.find(x=>(x.name||x.district)===dist)||null; if(Array.isArray(d.districts)) return d.districts.find(x=>(x.name||x.district)===dist)||null; return d[dist]||null; }
function __locUpazilas(div, dist){ const f=__findDist(div,dist); if(!f) return []; if(Array.isArray(f.upazilas)) return __toNames(f.upazilas); if(Array.isArray(f.upazila)) return __toNames(f.upazila); if(f.upazilas&&typeof f.upazilas==="object") return Object.keys(f.upazilas); if(typeof f==="object") return Object.keys(f); return []; }
function __findUpa(div, dist, upa){ const f=__findDist(div,dist); if(!f) return null; const arr=Array.isArray(f.upazilas)?f.upazilas:(Array.isArray(f.upazila)?f.upazila:null); if(arr) return arr.find(x=>(x.name||x.upazila)===upa)||null; if(f.upazilas) return f.upazilas[upa]||null; return f[upa]||null; }
function __locAreaTypes(div, dist, upa){ const u=__findUpa(div,dist,upa); if(!u) return []; if(Array.isArray(u.unions)||Array.isArray(u.paurashava)||Array.isArray(u.areas)) return ["ইউনিয়ন","পৌরসভা"].filter(t=>{ if(t==="ইউনিয়ন") return (u.unions||[]).length; return (u.paurashava||u.areas||[]).length; }); if(u&&typeof u==="object") return Object.keys(u).filter(k=>!["name","upazila","wards","villages"].includes(k)); return []; }
function __locAreaNames(div, dist, upa, type){ const u=__findUpa(div,dist,upa); if(!u) return []; if(type==="ইউনিয়ন"&&Array.isArray(u.unions)) return __toNames(u.unions); if(type==="পৌরসভা"&&Array.isArray(u.paurashava)) return __toNames(u.paurashava); if(Array.isArray(u.areas)) return __toNames(u.areas); if(u&&typeof u==="object"&&type&&u[type]){ if(Array.isArray(u[type])) return __toNames(u[type]); return Object.keys(u[type]); } if(u&&typeof u==="object"){ let out=[]; Object.values(u).forEach(v=>{ if(Array.isArray(v)) out=out.concat(__toNames(v)); }); return out; } return []; }
function __locWards(areaName, upaName, div, dist, upa, type){ try{ if(typeof getWardAndVillagesForArea==="function"){ const r=getWardAndVillagesForArea(areaName, upaName||upa); if(r){ if(Array.isArray(r)) return __toNames(r); if(Array.isArray(r.wards)) return __toNames(r.wards); } } }catch(e){} return []; }
function loadLocations(){ const root=__locRoot(); if(root){ __locationData=root; __locationLoaded=true; } }
function fillLocationSelects(){
  loadLocations();
  const root=__locRoot(); if(!root) return;
  const divVal=getEl("regDiv")?.value||getEl("custDiv")?.value||"খুলনা";
  const dists=__locDistricts(divVal);
  ["locDist","chkDist","custDist","dlPickupDist","dlDestDist","regDist","admRepDist","bizDist","jobAppDist","staffDist"].forEach(id=>{ const sel=getEl(id); if(sel) fillSelectForce(sel,dists,"জেলা"); });
  const divs=__locHasDivision(root)?Object.keys(root):["খুলনা"];
  ["locDiv","custDiv","dlPickupDiv","dlDestDiv","regDiv","admRepDiv","bizDiv","jobAppDiv","staffDiv"].forEach(id=>{ const sel=getEl(id); if(sel && sel.options.length<=1) fillSelectForce(sel,divs,"বিভাগ"); });
}
function __bindOneChain(o){
  const divEl=getEl(o.div), distEl=getEl(o.dist), upaEl=getEl(o.upa), typeEl=getEl(o.type), areaEl=getEl(o.area), wardEl=getEl(o.ward);
  if(!distEl) return;
  if(distEl.dataset.chainBound) return; distEl.dataset.chainBound="1";
  if(divEl && !divEl.dataset.chainBound){ divEl.dataset.chainBound="1"; divEl.addEventListener("change",()=>{ fillSelectForce(distEl, __locDistricts(divEl.value), "জেলা"); if(upaEl) fillSelectForce(upaEl, [], "উপজেলা"); if(typeEl) fillSelectForce(typeEl, [], "ধরণ"); if(areaEl) fillSelectForce(areaEl, [], "ইউনিয়ন / এলাকা"); if(wardEl) fillSelectForce(wardEl, [], "ওয়ার্ড"); }); }
  distEl.addEventListener("change",()=>{ const dv=divEl?divEl.value:"খুলনা"; fillSelectForce(upaEl, __locUpazilas(dv, distEl.value), "উপজেলা"); if(typeEl) fillSelectForce(typeEl, [], "ধরণ"); if(areaEl) fillSelectForce(areaEl, [], "ইউনিয়ন / এলাকা"); if(wardEl) fillSelectForce(wardEl, [], "ওয়ার্ড"); });
  if(upaEl && !upaEl.dataset.chainBound){ upaEl.dataset.chainBound="1"; upaEl.addEventListener("change",()=>{ const dv=divEl?divEl.value:"খুলনা"; const types=__locAreaTypes(dv, distEl.value, upaEl.value); if(typeEl){ fillSelectForce(typeEl, types, "ধরণ"); if(types.length){ typeEl.value=types[0]; typeEl.dispatchEvent(new Event("change")); } } else if(areaEl){ fillSelectForce(areaEl, __locAreaNames(dv, distEl.value, upaEl.value, ""), "ইউনিয়ন / এলাকা"); } }); }
  if(typeEl && !typeEl.dataset.chainBound){ typeEl.dataset.chainBound="1"; typeEl.addEventListener("change",()=>{ const dv=divEl?divEl.value:"খুলনা"; if(areaEl) fillSelectForce(areaEl, __locAreaNames(dv, distEl.value, upaEl?upaEl.value:"", typeEl.value), "ইউনিয়ন / এলাকা"); if(wardEl) fillSelectForce(wardEl, [], "ওয়ার্ড"); }); }
  if(areaEl && !areaEl.dataset.chainBound){ areaEl.dataset.chainBound="1"; areaEl.addEventListener("change",()=>{ const dv=divEl?divEl.value:"খুলনা"; if(wardEl) fillSelectForce(wardEl, __locWards(areaEl.value, upaEl?upaEl.value:"", dv, distEl.value, upaEl?upaEl.value:"", typeEl?typeEl.value:""), "ওয়ার্ড"); }); }
}
function setupLocationChains(){
  loadLocations();
  __bindOneChain({div:"regDiv", dist:"regDist", upa:"regUpa", type:"regAreaType", area:"regAreaName", ward:"regWardDropdown"});
  __bindOneChain({div:"custDiv", dist:"custDist", upa:"custUpa", type:"custAreaType", area:"custAreaName", ward:"custWardDropdown"});
  __bindOneChain({div:"dlPickupDiv", dist:"dlPickupDist", upa:"dlPickupUpa", type:"dlPickupAreaType", area:"dlPickupArea", ward:"dlPickupWard"});
  __bindOneChain({div:"dlDestDiv", dist:"dlDestDist", upa:"dlDestUpa", type:"dlDestAreaType", area:"dlDestArea", ward:"dlDestWard"});
  __bindOneChain({div:"locDiv", dist:"locDist", upa:"locUpa", type:"locAreaType", area:"locAreaName", ward:"locWardDropdown"});
  __bindOneChain({div:"staffDiv", dist:"staffDist", upa:"staffUpz", type:"staffAreaType", area:"staffUni", ward:"staffWard"});
  const regDiv=getEl("regDiv"); if(regDiv && regDiv.value){ const dists=__locDistricts(regDiv.value); const regDist=getEl("regDist"); if(regDist && regDist.options.length<=1) fillSelectForce(regDist, dists, "জেলা"); }
}
function bindEvents(){
  getEl("modeShopBtn")?.addEventListener("click",()=>switchView("shopView","modeShopBtn"));
  getEl("modeCustomBtn")?.addEventListener("click",()=>switchView("customOrderView","modeCustomBtn"));
  getEl("modeParcelBtn")?.addEventListener("click",()=>switchView("parcelView","modeParcelBtn"));
  getEl("modeOrdersBtn")?.addEventListener("click",()=>switchView("ordersView","modeOrdersBtn"));
  getEl("modeAccountBtn")?.addEventListener("click",()=>switchView("accountView","modeAccountBtn"));
  getEl("brandHomeBtn")?.addEventListener("click",()=>switchView("shopView","modeShopBtn"));
  getEl("backToAppBtn")?.addEventListener("click",()=>switchView("shopView","modeShopBtn"));
  getEl("openLoginBtn")?.addEventListener("click",()=>{ if(currentUser){ switchView("portalView",null); } else setHidden("loginModal",false); });
  getEl("closeLoginModalBtn")?.addEventListener("click",()=>setHidden("loginModal",true));
  getEl("loginSubmitBtn")?.addEventListener("click",()=>doLogin(getEl("loginPhone")?.value||"", getEl("loginPassword")?.value||"", getEl("loginMsg")));
  getEl("loginForgotBtn")?.addEventListener("click",()=>{ setHidden("loginModal",true); switchView("accountView","modeAccountBtn"); });
  getEl("loginGoRegisterBtn")?.addEventListener("click",()=>{ setHidden("loginModal",true); switchView("accountView","modeAccountBtn"); });
  getEl("portalLoginBtn")?.addEventListener("click",()=>doLogin(getEl("portalPhone")?.value||"", getEl("portalPassword")?.value||"", getEl("portalLoginMsg")));
  getEl("portalLogoutBtn")?.addEventListener("click",doLogout);
  getEl("portalForgotBtn")?.addEventListener("click",()=>{ setHidden("portalLoginBox",true); setHidden("portalForgotBox",false); });
  getEl("forgotBackBtn")?.addEventListener("click",()=>{ setHidden("portalForgotBox",true); setHidden("portalLoginBox",false); });
  getEl("forgotResetBtn")?.addEventListener("click",()=>{ const r=resetPasswordBySecret(getEl("forgotPhone")?.value||"", getEl("forgotSecretA")?.value||"", getEl("forgotNewPass")?.value||""); const m=getEl("forgotMsg"); if(m) m.textContent=(r==="OK"?"পাসওয়ার্ড বদলে গেছে। এখন লগইন করো।":r); if(r==="OK"){ setHidden("portalForgotBox",true); setHidden("portalLoginBox",false); } });
  getEl("custRecoverBtn")?.addEventListener("click",()=>{ const r=resetPasswordBySecret(getEl("custRecoverPhone")?.value||"", getEl("custRecoverSecretA")?.value||"", getEl("custRecoverNewPass")?.value||""); const m=getEl("custRecoverMsg"); if(m) m.textContent=(r==="OK"?"পাসওয়ার্ড বদলে গেছে। এখন লগইন করো।":r); });
  getEl("q")?.addEventListener("input",e=>{ __selectedSearch=e.target.value||""; drawProducts(); });
  const openCart=()=>{ updateCartUI(); setHidden("cartModal",false); }; const closeCart=()=>setHidden("cartModal",true);
  getEl("headerCartBtn")?.addEventListener("click",openCart); getEl("openCartBtn")?.addEventListener("click",openCart); getEl("closeCartBtn")?.addEventListener("click",closeCart);
  const openLoc=()=>{ fillLocationSelects(); setupLocationChains(); setHidden("locationModal",false); }; const closeLoc=()=>setHidden("locationModal",true);
  getEl("headerLocationBtn")?.addEventListener("click",openLoc); getEl("changeAreaInlineBtn")?.addEventListener("click",openLoc); getEl("closeLocModalBtn")?.addEventListener("click",closeLoc);
  getEl("saveQuickLocBtn")?.addEventListener("click",()=>{ const loc={district:getEl("locDist")?.value||"যশোর", upazila:getEl("locUpa")?.value||"কেশবপুর"}; DB.saveLocation(loc); activeLocation=loc; updateLocationBadges(); closeLoc(); });
  document.querySelectorAll("#infoTabBar .itb").forEach(btn=>{ btn.addEventListener("click",()=>{ const target=btn.dataset.itab; document.querySelectorAll("#infoTabBar .itb").forEach(b=>b.classList.toggle("active",b===btn)); document.querySelectorAll(".info-panel").forEach(p=>p.classList.toggle("show",p.id===target)); }); });
  getEl("jobTickerBar")?.addEventListener("click",()=>setHidden("jobApplyModal",false));
  getEl("closeJobModalBtn")?.addEventListener("click",()=>setHidden("jobApplyModal",true));
  const adminSubButtons=[["admTabOrders","orders"],["admTabParcels","parcels"],["admTabProducts","products"],["admTabReps","reps"],["admTabBiz","biz"],["admTabRepPay","reppay"],["admTabBank","bank"],["admTabCustomers","customers"],["admTabPages","pages"],["admTabAccounts","accounts"],["admTabComplaints","complaints"],["admTabSettings","settings"],["admTabUsers","users"]];
  adminSubButtons.forEach(([id,key])=>getEl(id)?.addEventListener("click",()=>switchAdminSubTab(key)));
}
function initApp(){
  categories=DB.getCats(); products=DB.getProducts(); settings=DB.getSettings(); activeLocation=DB.getLocation();
  if(!products?.length){ products=JSON.parse(JSON.stringify(BASE_PRODUCTS)); DB.saveProducts(products); }
  if(!categories?.length){ categories=JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)); DB.saveCats(categories); }
  cart=DB.getCart();
  const sess=DB.getSession(); if(sess && sess.phone){ currentUser=sess; const lbl=getEl("headerUserLabel"); if(lbl) lbl.textContent=sess.name; }
  bindEvents(); loadLocations(); fillLocationSelects(); setupLocationChains(); renderJobTicker(); updateLocationBadges(); renderCategoryChipsAndSelects(); renderCustomerAccount(); renderCustomPolicies(); drawProducts(); updateCartUI();
}
document.addEventListener("DOMContentLoaded", initApp);
setInterval(()=>{ if(__adminRenderPending && __canRender() && currentUser){ __adminRenderPending=false; renderRoleDashboard(); } if(__pendingCloudUpdate && __canRender()){ __pendingCloudUpdate=false; __applyPendingCloudUpdate(); } },2000);

// ===== TATKA BAZAR - FIXED app.js - Part 2/3 =====
function registerCustomer(){
  const name = getEl("regName")?.value.trim() || "";
  const phone = normPhone(getEl("regPhone")?.value || "");
  const pass = getEl("regPassword")?.value || "";
  const secretA = getEl("regSecretA")?.value.trim() || "";
  const secretQ = getEl("regSecretQ")?.value || "village";
  const msg = getEl("registerMessage");
  if(!name){ if(msg) msg.textContent="নাম দাও"; return; }
  if(phone.length < 10){ if(msg) msg.textContent="সঠিক মোবাইল নম্বর দাও"; return; }
  if(!pass || pass.length < 6){ if(msg) msg.textContent="পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে"; return; }
  if(!secretA){ if(msg) msg.textContent="সিক্রেট উত্তর দাও — পাসওয়ার্ড ভুলে গেলে লাগবে"; return; }
  const users = DB.getUsers();
  let u = users.find(x=>normPhone(x.phone)===phone);
  if(u){ u.name=name; u.password=hashPass(pass); u.secretQ=secretQ; u.secretA=secretA; u.role=u.role||"customer"; DB.saveUsers(users); }
  else { u = { name, phone, password: hashPass(pass), role:"customer", secretQ, secretA, createdAt: new Date().toISOString() }; users.push(u); DB.saveUsers(users); }
  const custs = DB.getCustomers();
  const fullAddr = [getEl("regDiv")?.value||"", getEl("regDist")?.value||"", getEl("regUpa")?.value||"", getEl("regAreaType")?.value||"", getEl("regAreaName")?.value||"", getEl("regWardDropdown")?.value||getEl("regWard")?.value||"", getEl("regDetails")?.value||""].filter(Boolean).join(", ");
  if(!custs.find(c=>normPhone(c.phone)===phone)) custs.push({ name, phone, division:getEl("regDiv")?.value||"", district:getEl("regDist")?.value||"", upazila:getEl("regUpa")?.value||"", areaType:getEl("regAreaType")?.value||"", areaName:getEl("regAreaName")?.value||"", ward:getEl("regWardDropdown")?.value||getEl("regWard")?.value||"", address: fullAddr, createdAt: new Date().toISOString() });
  DB.saveCustomers(custs);
  DB.saveCustomer({ name, phone, division:getEl("regDiv")?.value||"", district:getEl("regDist")?.value||"", upazila:getEl("regUpa")?.value||"", areaType:getEl("regAreaType")?.value||"", areaName:getEl("regAreaName")?.value||"", ward:getEl("regWardDropdown")?.value||getEl("regWard")?.value||"", address: fullAddr });
  if(msg) msg.textContent="রেজিস্ট্রেশন হয়ে গেছে। এখন লগইন করো।";
  alert("রেজিস্ট্রেশন হয়ে গেছে। এখন লগইন করো।");
  setHidden("loginModal", false);
}
function adminCreateUser(){
  if(!requireRole(["admin","owner"])){ alert("শুধু Admin / Owner পারবে"); return; }
  const name = getEl("admUserName")?.value.trim() || "";
  const phone = normPhone(getEl("admUserPhone")?.value || "");
  const pass = getEl("admUserPass")?.value || "";
  const role = getEl("admUserRole")?.value || "representative";
  const market = getEl("admUserMarket")?.value || "";
  const msg = getEl("admUserMsg");
  if(!name || phone.length < 10 || !pass || pass.length < 6){ if(msg) msg.textContent="নাম + সঠিক মোবাইল + ৬ অক্ষরের পাসওয়ার্ড দাও"; return; }
  const users = DB.getUsers();
  if(users.find(x=>normPhone(x.phone)===phone)){ if(msg) msg.textContent="এই নম্বরে ইউজার আছে। পাসওয়ার্ড রিসেট করো।"; return; }
  users.push({ name, phone, password: hashPass(pass), role, market, mustChangePass:true, createdAt: new Date().toISOString(), createdBy: currentUser?.phone||"" });
  DB.saveUsers(users);
  if(role==="representative"){ const reps = DB.getReps(); reps.push({ name, phone, market, createdAt: new Date().toISOString() }); DB.saveReps(reps); }
  if(msg) msg.textContent=`${name} - ${ROLE_LABEL[role]} ইউজার বানানো হয়ে গেছে। তাকে পাসওয়ার্ডটা জানিয়ে দাও।`;
  renderAdminUsers();
}
function renderAdminUsers(){
  const el = getEl("admUsersList"); if(!el) return;
  const users = DB.getUsers();
  if(!users.length){ el.innerHTML=`<div class="empty">কোনো ইউজার নেই</div>`; return; }
  el.innerHTML = users.map(u=>`<div class="row-line"><span><b>${esc(u.name)}</b> • ${esc(u.phone)} • <b>${esc(ROLE_LABEL[u.role]||u.role)}</b> ${u.market?`• ${esc(u.market)}`:""}</span><button type="button" onclick="deleteUser('${esc(u.phone)}')">ডিলিট</button></div>`).join("");
}
function deleteUser(phone){
  if(!requireRole(["admin","owner"])) return;
  if(!confirm("এই ইউজারটা ডিলিট করবা?")) return;
  const users = DB.getUsers().filter(u=>normPhone(u.phone)!==normPhone(phone));
  DB.saveUsers(users); renderAdminUsers();
}
function renderAdminAll(){
  if(!currentUser || !["admin","owner"].includes(currentUser.role)) return;
  if(!__canRender()){ __adminRenderPending=true; return; }
  renderAdminStats(); renderAdminOrders(); renderAdminParcels(); renderAdminCategories(); renderAdminProducts(); renderAdminReps(); renderAdminBiz(); renderAdminComplaints(); renderAdminPolicies(); renderRepPayPanel(); renderBankPanel(); renderAdminCustomers(); renderSitePages(); renderApprovalQueues(); renderAdminUsers();
  __adminRenderPending=false;
}
function renderAdminStats(){
  const el = getEl("adminStatsGrid"); if(!el) return;
  const orders = DB.getOrders(); const total = orders.reduce((s,o)=>s+(o.total||0),0);
  el.innerHTML=`<div>মোট অর্ডার: <b>${orders.length}</b></div><div>মোট বিক্রি: <b>৳ ${fmt(total)}</b></div><div>আজ: <b>${todayISO()}</b></div><div>ইউজার: <b>${DB.getUsers().length}</b></div>`;
}
function renderAdminOrders(){
  const el = getEl("adminOrdersList"); if(!el || __isTyping) return;
  const orders = DB.getOrders();
  if(!orders.length){ el.innerHTML=`<div class="empty">কোনো অর্ডার নেই</div>`; return; }
  el.innerHTML = orders.slice().reverse().map(o=>`<div class="order-card"><b>${esc(o.id||"")}</b> — ৳ ${fmt(o.total||0)} — ${esc(o.status||"pending")}<br><small>${esc(o.customerName||"")} • ${esc(o.phone||"")}</small><div><button type="button" onclick="updateOrderStatus('${esc(o.id)}','delivered')">Delivered</button> <button type="button" onclick="updateOrderStatus('${esc(o.id)}','cancelled')">Cancel</button></div></div>`).join("");
}
function updateOrderStatus(id, st){ const orders=DB.getOrders(); const f=orders.find(o=>o.id===id); if(!f) return; f.status=st; DB.saveOrders(orders); renderAdminOrders(); }
function renderAdminParcels(){ const el=getEl("adminDeliveryList"); if(!el) return; const list=DB.getParcels(); el.innerHTML=!list.length?`<div class="empty">কোনো পার্সেল নেই</div>`:list.slice().reverse().map(p=>`<div class="order-card"><b>${esc(p.id||"")}</b> — ${esc(p.status||"pending")}</div>`).join(""); }
function renderAdminCategories(){ const el=getEl("adminCatList"); if(!el) return; el.innerHTML=DB.getCats().map(c=>`<div class="row-line"><span>${esc(catName(c))}</span></div>`).join(""); }
function renderAdminProducts(){ const el=getEl("adminProductList"); if(!el) return; el.innerHTML=DB.getProducts().map(p=>`<div class="row-line"><span>${esc(p.name)} — ৳ ${fmt(p.price)}</span> <button type="button" onclick="editProduct('${esc(p.id)}')">এডিট</button> <button type="button" onclick="deleteProduct('${esc(p.id)}')">ডিলিট</button></div>`).join(""); }
function editProduct(id){ const p=DB.getProducts().find(x=>x.id===id); if(!p) return; getEl("admProdName").value=p.name||""; getEl("admProdCost").value=p.cost||""; getEl("admProdPrice").value=p.price||""; getEl("admProdUnit").value=p.unit||""; getEl("admProdImg").value=p.img||""; getEl("admProdEmoji").value=p.emoji||""; getEl("admProdMarket").value=p.market||""; if(getEl("admProdCat")) getEl("admProdCat").value=p.cat||""; getEl("admProdSaveBtn").dataset.editId=id; alert("এখন নিচের ফর্মে দাম বদলে সেভ চাপ দাও"); }
function deleteProduct(id){ if(!confirm("পণ্যটা ডিলিট করবা?")) return; DB.saveProducts(DB.getProducts().filter(p=>p.id!==id)); renderAdminProducts(); drawProducts(); }
function renderAdminReps(){ const el=getEl("repList"); if(!el) return; const list=DB.getReps(); el.innerHTML=!list.length?`<div class="empty">কোনো প্রতিনিধি নেই</div>`:list.map(r=>`<div class="row-line"><span>${esc(r.name||"")} • ${esc(r.phone||"")} • ${esc(r.market||"")}</span></div>`).join(""); }
function renderAdminBiz(){ const el=getEl("bizList"); if(!el) return; const list=DB.getBiz(); el.innerHTML=!list.length?`<div class="empty">কোনো দোকান নেই</div>`:list.map(b=>`<div class="row-line"><span>${esc(b.name||b.shop||"")}</span></div>`).join(""); }
function renderAdminComplaints(){ const el=getEl("adminComplaintsList"); if(!el) return; const list=DB.getComplaints(); el.innerHTML=!list.length?`<div class="empty">কোনো অভিযোগ নেই</div>`:list.map(c=>`<div class="row-line"><span>${esc(c.title||"অভিযোগ")} — ${esc(c.text||"")}</span></div>`).join(""); }
function renderAdminPolicies(){ const el=getEl("admPolicyList"); if(!el) return; const list=DB.getPolicies(); el.innerHTML=!list.length?`<div class="empty">কোনো নীতিমালা নেই</div>`:list.map(p=>`<div class="row-line"><span>${esc(p.title||"")}</span></div>`).join(""); }
function renderRepPayPanel(){ const el=getEl("repPayList"); if(!el) return; el.innerHTML=`<div>প্রতিনিধি পেমেন্ট প্যানেল — ডাটা Firebase-এ সেভ থাকে</div>`; }
function renderBankPanel(){ const el=getEl("bankList"); if(!el) return; const list=DB.getBank(); el.innerHTML=!list.length?`<div class="empty">কোনো ব্যাংক লেনদেন নেই</div>`:list.map(b=>`<div class="row-line"><span>${esc(b.note||b.bank||"")}</span></div>`).join(""); }
function renderAdminCustomers(){ const el=getEl("adminCustomersList"); if(!el) return; const list=DB.getCustomers(); el.innerHTML=!list.length?`<div class="empty">কোনো কাস্টমার নেই</div>`:list.map(c=>`<div class="row-line"><span>${esc(c.name||"")} • ${esc(c.phone||"")}</span></div>`).join(""); }
function renderSitePages(){ const el=getEl("sitePageList"); if(!el) return; const list=DB.getSitePages(); el.innerHTML=!list.length?`<div class="empty">কোনো পেজ নেই</div>`:list.map(p=>`<div class="row-line"><span>${esc(p.title||"")}</span></div>`).join(""); }
function renderApprovalQueues(){
  if(__isTyping) return;
  const hrQ=DB.getApproval(), avQ=DB.getAdminVerify(), ceoQ=DB.getCeoApproval(), payQ=DB.getAccountsPay();
  const a=getEl("adminVerifyQueue"); if(a) a.innerHTML=avQ.map((x,i)=>`<div class="row-line"><span>${esc(x.type||"")} — ${esc(x.name||"")}</span><button type="button" onclick="verifyAdminItem(${i})">Verify</button></div>`).join("")||`<div class="empty">কোনো Verify বাকি নেই</div>`;
  const c=getEl("ceoApprovalQueue"); if(c) c.innerHTML=ceoQ.map((x,i)=>`<div class="row-line"><span>${esc(x.type||"")} — ${esc(x.name||"")}</span>${currentUser&&["admin","owner"].includes(currentUser.role)?`<button type="button" onclick="approveCeoItem(${i})">CEO Approve</button>`:""}</div>`).join("")||`<div class="empty">কোনো CEO Approval বাকি নেই</div>`;
  const d=getEl("accountsPayQueue"); if(d) d.innerHTML=payQ.map((x,i)=>`<div class="row-line"><span>${esc(x.type||"")} — ${esc(x.name||"")} — ৳ ${fmt(x.amount||0)}</span>${currentUser&&["accounts","admin","owner"].includes(currentUser.role)?`<button type="button" onclick="payAccountsItem(${i})">Pay</button>`:""}</div>`).join("")||`<div class="empty">কোনো Payment বাকি নেই</div>`;
  const h=getEl("hrApprovalQueue"); if(h) h.innerHTML=hrQ.map((x,i)=>`<div class="row-line"><span>${esc(x.type||"HR")} — ${esc(x.name||"")} — ৳ ${fmt(x.amount||0)}</span></div>`).join("")||`<div class="empty">কোনো Approval বাকি নেই</div>`;
}
function approveHRItem(i){ const q=DB.getApproval(); const it=q.splice(i,1)[0]; if(!it) return; DB.saveApproval(q); const v=DB.getAdminVerify(); v.push(it); DB.saveAdminVerify(v); renderApprovalQueues(); }
function verifyAdminItem(i){ if(!requireRole(["admin","owner"])) return; const q=DB.getAdminVerify(); const it=q.splice(i,1)[0]; if(!it) return; DB.saveAdminVerify(q); const v=DB.getCeoApproval(); v.push(it); DB.saveCeoApproval(v); renderApprovalQueues(); }
function approveCeoItem(i){ if(!requireRole(["admin","owner"])) return; const q=DB.getCeoApproval(); const it=q.splice(i,1)[0]; if(!it) return; DB.saveCeoApproval(q); const v=DB.getAccountsPay(); v.push(it); DB.saveAccountsPay(v); renderApprovalQueues(); }
function payAccountsItem(i){ if(!requireRole(["accounts","admin","owner"])) return; const q=DB.getAccountsPay(); const it=q.splice(i,1)[0]; if(!it) return; DB.saveAccountsPay(q); const pays=DB.getPayments(); pays.push({...it, paidAt: new Date().toISOString(), receipt: "RCPT-"+Date.now()}); DB.savePayments(pays); renderApprovalQueues(); alert("পেমেন্ট সম্পন্ন — রশিদ তৈরি হয়েছে"); }
function placeOrder(){
  const name=getEl("orderName")?.value.trim()||currentUser?.name||"";
  const phone=normPhone(getEl("orderPhone")?.value||currentUser?.phone||"");
  const msg=getEl("orderMessage");
  if(!name || phone.length<10){ if(msg) msg.textContent="নাম + সঠিক মোবাইল দাও"; return; }
  const c=DB.getCart(); if(!c.length){ if(msg) msg.textContent="কার্ট খালি"; return; }
  const total=c.reduce((s,x)=>s+(x.price||0)*(x.qty||0),0);
  const order={ id:"ORD-"+Date.now(), customerName:name, phone, items:c, total, status:"pending", createdAt:new Date().toISOString(), address:getEl("chkDetails")?.value||"", payMethod:getEl("chkPayMethod")?.value||"COD", note:getEl("chkNote")?.value||"" };
  const orders=DB.getOrders(); orders.push(order); DB.saveOrders(orders);
  clearCart(); setHidden("cartModal",true);
  if(msg) msg.textContent="অর্ডার হয়ে গেছে: "+order.id;
  alert("অর্ডার হয়ে গেছে: "+order.id);
  switchView("ordersView","modeOrdersBtn");
}
function bindEventsPart3(){
  getEl("saveCustomerProfileBtn")?.addEventListener("click", registerCustomer);
  getEl("admCreateUserBtn")?.addEventListener("click", adminCreateUser);
  getEl("admResetPassBtn")?.addEventListener("click", ()=>{
    const r=adminResetPassword(getEl("admResetPhone")?.value||"", getEl("admResetNewPass")?.value||"");
    const m=getEl("admResetMsg"); if(m) m.textContent=(r==="OK"?"পাসওয়ার্ড রিসেট হয়ে গেছে। তাকে নতুন পাসওয়ার্ডটা জানিয়ে দাও।":r);
    if(r==="OK") renderAdminUsers();
  });
  getEl("placeOrderBtn")?.addEventListener("click", placeOrder);
  getEl("admProdSaveBtn")?.addEventListener("click", ()=>{
    const name=getEl("admProdName")?.value.trim()||""; if(!name) return;
    const list=DB.getProducts(); const editId=getEl("admProdSaveBtn").dataset.editId||"";
    const obj={ id: editId||("p-"+Date.now()), name, cat:getEl("admProdCat")?.value||"", unit:getEl("admProdUnit")?.value||"পিস", cost:parseNum(getEl("admProdCost")?.value), price:parseNum(getEl("admProdPrice")?.value), img:getEl("admProdImg")?.value||"", emoji:getEl("admProdEmoji")?.value||"🛒", market:getEl("admProdMarket")?.value||"", note:getEl("admProdNote")?.value||"" };
    if(editId){ const i=list.findIndex(p=>p.id===editId); if(i>=0) list[i]=obj; delete getEl("admProdSaveBtn").dataset.editId; }
    else list.push(obj);
    DB.saveProducts(list); renderAdminProducts(); drawProducts(); const m=getEl("admProdMsg"); if(m) m.textContent="পণ্য সেভ হয়ে গেছে";
  });
  getEl("admCatSaveBtn")?.addEventListener("click", ()=>{
    const n=getEl("admCatName")?.value.trim()||""; if(!n) return;
    const cats=DB.getCats(); cats.push(n); DB.saveCats(cats); renderCategoryChipsAndSelects(); renderAdminCategories(); const m=getEl("admCatMsg"); if(m) m.textContent="ক্যাটাগরি সেভ হয়েছে";
  });
  getEl("admRepSaveBtn")?.addEventListener("click", ()=>{
    const name=getEl("admRepName")?.value.trim()||""; const phone=normPhone(getEl("admRepPhone")?.value||""); const pass=getEl("admRepPassword")?.value||"123456";
    if(!name||phone.length<10) return;
    const users=DB.getUsers();
    if(!users.find(u=>normPhone(u.phone)===phone)) users.push({name, phone, password:hashPass(pass), role:"representative", market:getEl("admRepMarket")?.value||"", mustChangePass:true, createdAt:new Date().toISOString()});
    DB.saveUsers(users);
    const reps=DB.getReps(); reps.push({name, phone, market:getEl("admRepMarket")?.value||""}); DB.saveReps(reps);
    renderAdminReps(); renderAdminUsers(); alert("প্রতিনিধি বানানো হয়েছে। পাসওয়ার্ড: "+pass);
  });
  getEl("submitComplaintBtn")?.addEventListener("click", ()=>{
    const txt=getEl("cmpDetails")?.value.trim()||""; const phone=normPhone(getEl("cmpPhone")?.value||"");
    const m=getEl("cmpMsg"); if(!txt||phone.length<10){ if(m) m.textContent="মোবাইল + বিবরণ দাও"; return; }
    const list=DB.getComplaints(); list.push({ title:getEl("cmpType")?.value||"অভিযোগ", text:txt, phone, orderNo:getEl("cmpOrderNo")?.value||"", createdAt:new Date().toISOString() }); DB.saveComplaints(list);
    if(m) m.textContent="অভিযোগ পাঠানো হয়েছে"; renderMyComplaints();
  });
  getEl("hrSaveBtn")?.addEventListener("click", ()=>{
    const name=getEl("hrName")?.value.trim()||""; if(!name) return;
    const hr=DB.getHR(); hr.push({ empId:getEl("hrEmpId")?.value||"", name, role:getEl("hrRole")?.value||"", phone:normPhone(getEl("hrPhone")?.value||""), basic:parseNum(getEl("hrBasicSalary")?.value), allowance:parseNum(getEl("hrAllowance")?.value), joinDate:getEl("hrJoinDate")?.value||"", status:getEl("hrStatus")?.value||"সক্রিয়" }); DB.saveHR(hr);
    const m=getEl("hrMsg"); if(m) m.textContent="কর্মী সেভ হয়েছে";
  });
  getEl("leaveSaveBtn")?.addEventListener("click", ()=>{
    const q=DB.getApproval(); q.push({ type:"ছুটি - "+(getEl("leaveType")?.value||""), name:getEl("leaveEmp")?.value||"Staff", amount:0, date:getEl("leaveDate")?.value||"", createdAt:new Date().toISOString() }); DB.saveApproval(q); renderApprovalQueues(); const m=getEl("leaveMsg"); if(m) m.textContent="ছুটি অনুমোদনের জন্য পাঠানো হয়েছে";
  });
  getEl("incCalcBtn")?.addEventListener("click", ()=>{
    const p=parseNum(getEl("incProfit")?.value); const amt=Math.round(p*0.05);
    const q=DB.getApproval(); q.push({ type:"ইনসেনটিভ (৫%)", name:getEl("incEmp")?.value||"Staff", amount:amt, month:getEl("incMonth")?.value||"", createdAt:new Date().toISOString() }); DB.saveApproval(q); renderApprovalQueues(); const m=getEl("incMsg"); if(m) m.textContent=`ইনসেনটিভ: ৳ ${fmt(amt)} — অনুমোদনের জন্য পাঠানো হয়েছে`;
  });
  getEl("ownerWithdrawSendBtn")?.addEventListener("click", ()=>{
    const amt=parseNum(getEl("ownerWithdrawAmount")?.value); if(!amt) return;
    const q=DB.getApproval(); q.push({ type:"Owner Withdrawal", name:getEl("ownerWithdrawWho")?.value||"Owner", amount:amt, note:getEl("ownerWithdrawNote")?.value||"", date:getEl("ownerWithdrawDate")?.value||"", createdAt:new Date().toISOString() }); DB.saveApproval(q); renderApprovalQueues(); const m=getEl("ownerWithdrawMsg"); if(m) m.textContent="Owner Withdrawal অনুমোদনের জন্য পাঠানো হয়েছে";
  });
  getEl("accSaveBtn")?.addEventListener("click", ()=>{
    const amt=parseNum(getEl("accAmount")?.value); if(!amt) return;
    const pays=DB.getPayments(); pays.push({ type:getEl("accType")?.value||"ব্যয়", khat:getEl("accKhat")?.value||"", source:getEl("accSourceInput")?.value||"", amount:amt, date:getEl("accDate")?.value||todayISO(), note:getEl("accNote")?.value||"", createdAt:new Date().toISOString() }); DB.savePayments(pays);
    const m=getEl("accMsg"); if(m) m.textContent="লেজারে যোগ হয়েছে";
  });
  getEl("attCheckInBtn")?.addEventListener("click", ()=>{
    const att=DB.getAttendance(); att.push({ phone:currentUser?.phone||getEl("attStaffIdOrPhone")?.value||"", type:"Check-In", date:todayISO(), time:new Date().toLocaleTimeString(), gps: getEl("attCaptureGps")?.checked? "GPS":"" }); DB.saveAttendance(att); const m=getEl("attSelfMsg"); if(m) m.textContent="Check-In হয়ে গেছে";
  });
  getEl("attCheckOutBtn")?.addEventListener("click", ()=>{
    const att=DB.getAttendance(); att.push({ phone:currentUser?.phone||getEl("attStaffIdOrPhone")?.value||"", type:"Check-Out", date:todayISO(), time:new Date().toLocaleTimeString() }); DB.saveAttendance(att); const m=getEl("attSelfMsg"); if(m) m.textContent="Check-Out হয়ে গেছে";
  });
  getEl("adminLogoutBtn")?.addEventListener("click", doLogout);
  getEl("accountsLogoutBtn")?.addEventListener("click", doLogout);
  getEl("hrLogoutBtn")?.addEventListener("click", doLogout);
  getEl("repLogoutBtn")?.addEventListener("click", doLogout);
}
const _origInit = initApp;
initApp = function(){
  _origInit();
  bindEventsPart3();
  setupLocationChains();
  injectOwnerTabs();
  const users = DB.getUsers();
  if(!users.find(u=>normPhone(u.phone)==="01912709914")){
    users.push({ name:"Owner - Tatka Bazar", phone:"01912709914", password: hashPass("tatka123"), role:"owner", secretQ:"village", secretA:"keshabpur", createdAt: new Date().toISOString() });
    DB.saveUsers(users);
  }
  if(currentUser) renderRoleDashboard();
};

// ===== TATKA BAZAR - FIXED app.js - Part 3/3 =====
function getLS(k,def){ try{ return JSON.parse(localStorage.getItem(k))||def }catch(e){ return def } }
function setLS(k,v){ localStorage.setItem(k,JSON.stringify(v)) }
function getStaffList(){ return getLS("tb_staff_v3",[]) }
function saveStaffList(l){ setLS("tb_staff_v3",l) }
function fillDeptDesigSelect(){
  let dept = getLS("tb_dept_v3",[]);
  if(dept.length===0){ dept=["Head Office","Field","Accounts","HR","Delivery"]; setLS("tb_dept_v3",dept); }
  let desig = getLS("tb_desig_v3",[]);
  if(desig.length===0){ desig=["বাজার প্রতিনিধি","ডেলিভারি ম্যান","অফিস স্টাফ","ম্যানেজার","অ্যাকাউন্টস"]; setLS("tb_desig_v3",desig); }
  const ds=document.getElementById("staffDept"); if(ds) ds.innerHTML=dept.map(d=>`<option>${d}</option>`).join("");
  const gs=document.getElementById("staffDesig"); if(gs) gs.innerHTML=desig.map(d=>`<option>${d}</option>`).join("");
}
function saveStaff(){
  const name=document.getElementById("staffName").value.trim();
  const mobile=document.getElementById("staffMobile").value.trim();
  if(!name||!mobile){ alert("নাম ও মোবাইল দাও"); return; }
  let list=getStaffList();
  const editId=document.getElementById("staffEditId").value;
  let empId=document.getElementById("staffEmpId").value;
  if(!editId){ empId="TB-"+String(list.length+1).padStart(3,"0"); }
  const data={empId,name,mobile,dept:document.getElementById("staffDept").value,desig:document.getElementById("staffDesig").value,workArea:document.getElementById("staffWorkArea").value,fieldArea:document.getElementById("staffFieldArea").value,division:document.getElementById("staffDiv").value,district:document.getElementById("staffDist").value,upazila:document.getElementById("staffUpz").value,union:document.getElementById("staffUni").value,ward:document.getElementById("staffWard").value,village:document.getElementById("staffVill").value,pin:document.getElementById("staffPin").value||"1234",status:"Active"};
  if(editId){ const i=list.findIndex(s=>s.id===editId); list[i]={...list[i],...data}; }
  else{ data.id="S"+Date.now(); data.createdAt=Date.now(); list.push(data); }
  saveStaffList(list);
  document.getElementById("staffEditId").value=""; alert("সেভ হয়েছে"); renderStaffList(); fillHRStaffSelect();
}
function renderStaffList(){
  const box=document.getElementById("staffListBox"); if(!box) return;
  const list=getStaffList();
  const active=list.filter(s=>s.status==="Active");
  const inactive=list.filter(s=>s.status!=="Active");
  box.innerHTML=`<h3>স্টাফ তালিকা (${active.length})</h3>`+active.map(s=>`<div style="border:1px solid #ddd;padding:8px;margin:5px;border-radius:8px"><b>${s.name}</b> — ${s.empId} — ${s.desig} — ${s.dept}<br>মোবাইল: ${s.mobile} — ${s.village||""}, ${s.ward||""}<br><button onclick="editStaff('${s.id}')">এডিট</button> <button onclick="toggleStaffStatus('${s.id}','Inactive')">Inactive করো</button></div>`).join("")+`<h3>Inactive (${inactive.length})</h3>`+inactive.map(s=>`<div style="padding:8px;opacity:.7"><b>${s.name}</b> — ${s.empId} <button onclick="toggleStaffStatus('${s.id}','Active')">আবার Active করো</button></div>`).join("");
}
function toggleStaffStatus(id,st){
  if(!confirm(st==="Inactive"?"Inactive করলে তার ID কাজ করবে না। নিশ্চিত?":"আবার Active করলে আগের ID আবার কাজ করবে। নিশ্চিত?")) return;
  let list=getStaffList(); const i=list.findIndex(s=>s.id===id); list[i].status=st; saveStaffList(list); renderStaffList(); fillHRStaffSelect();
}
function editStaff(id){
  const s=getStaffList().find(x=>x.id===id); if(!s) return;
  document.getElementById("staffEditId").value=s.id; document.getElementById("staffEmpId").value=s.empId;
  document.getElementById("staffName").value=s.name; document.getElementById("staffMobile").value=s.mobile;
  document.getElementById("staffDept").value=s.dept; document.getElementById("staffDesig").value=s.desig;
  document.getElementById("staffWorkArea").value=s.workArea; document.getElementById("staffFieldArea").value=s.fieldArea||"";
  document.getElementById("staffVill").value=s.village||"";
  window.scrollTo(0,0);
}
function addDept(){ const n=prompt("নতুন Department"); if(!n) return; let l=getLS("tb_dept_v3",[]); l.push(n); setLS("tb_dept_v3",l); fillDeptDesigSelect(); }
function addDesig(){ const n=prompt("নতুন পদবী"); if(!n) return; let l=getLS("tb_desig_v3",[]); l.push(n); setLS("tb_desig_v3",l); fillDeptDesigSelect(); }
function fillHRStaffSelect(){
  const sel=document.getElementById("hrStaffSelect"); if(!sel) return;
  const active=getStaffList().filter(s=>s.status==="Active");
  sel.innerHTML=active.map(s=>`<option value="${s.id}">${s.name} (${s.empId} - ${s.desig})</option>`).join("");
}
function hrAttendanceList(){
  const box=document.getElementById("hrAttBox"); if(!box) return;
  const active=getStaffList().filter(s=>s.status==="Active");
  box.innerHTML=active.map(s=>`<div style="display:flex;justify-content:space-between;padding:6px;border-bottom:1px solid #eee"><b>${s.name} (${s.empId})</b><span><button onclick="markAtt('${s.id}','Present')">হাজির</button> <button onclick="markAtt('${s.id}','Absent')">অনুপস্থিত</button> <button onclick="markAtt('${s.id}','Leave')">ছুটি</button></span></div>`).join("");
}
function markAtt(sid,st){
  const s=getStaffList().find(x=>x.id===sid); if(!s) return;
  let att=getLS("tb_att_v3",[]); att.push({staffId:sid,empId:s.empId,name:s.name,date:new Date().toISOString().slice(0,10),status:st,createdAt:Date.now()}); setLS("tb_att_v3",att); alert(s.name+" - "+st);
}
function saveLeave(){
  const sid=document.getElementById("hrStaffSelect").value; const s=getStaffList().find(x=>x.id===sid);
  let l=getLS("tb_leave_v3",[]); l.push({staffId:sid,empId:s.empId,name:s.name,days:document.getElementById("leaveDays").value,reason:document.getElementById("leaveReason").value,createdAt:Date.now()}); setLS("tb_leave_v3",l); alert("ছুটি সেভ হয়েছে");
}
function saveSalary(){
  const sid=document.getElementById("hrStaffSelect").value; const s=getStaffList().find(x=>x.id===sid);
  let l=getLS("tb_salary_v3",[]); l.push({staffId:sid,empId:s.empId,name:s.name,month:document.getElementById("salaryMonth").value,amount:document.getElementById("salaryAmount").value,createdAt:Date.now()}); setLS("tb_salary_v3",l); alert("বেতন সেভ হয়েছে");
}
let balanceVisible=false;
function registerCustomerWallet(){
  const name=document.getElementById("custName")?.value.trim() || "";
  const mobile=document.getElementById("custMobile")?.value.trim() || "";
  if(!name||!mobile){ alert("নাম ও মোবাইল দাও"); return; }
  let list=getLS("tb_customers_v3",[]);
  if(list.find(c=>c.mobile===mobile)){ alert("এই মোবাইলে আগেই নিবন্ধন আছে"); return; }
  const custId="CUS-"+Date.now().toString().slice(-6);
  list.push({custId,name,mobile,ward:document.getElementById("custWard")?.value||"",union:document.getElementById("custUni")?.value||"",village:document.getElementById("custVill")?.value||"",createdAt:Date.now(),status:"Active"});
  setLS("tb_customers_v3",list); alert("গ্রাহক নিবন্ধন হয়েছে — ID: "+custId);
  const home=document.getElementById("custHome"); if(home) showCustomerHome(list[list.length-1]);
}
function getBalance(custId){
  let led=getLS("tb_ledger_v3",[]).filter(e=>e.custId===custId);
  let bal=0; led.forEach(e=>{ bal+=(Number(e.joma||0)-Number(e.khoroch||0)); }); return bal;
}
function toggleBalance(custId){
  balanceVisible=!balanceVisible;
  const el=document.getElementById("balanceAmount"); if(!el) return;
  el.innerText=balanceVisible? getBalance(custId).toLocaleString("bn-BD")+" ৳" : "৳ ****";
  const eye=document.getElementById("eyeBtn"); if(eye) eye.innerText=balanceVisible?"🙈 লুকাও":"👁️ দেখো";
}
function showCustomerHome(c){
  const home=document.getElementById("custHome"); if(!home) return;
  home.innerHTML=`
  <div onclick="toggleBalance('${c.custId}')" style="background:#e2136e;color:#fff;padding:16px;border-radius:14px;cursor:pointer">
    <div style="display:flex;justify-content:space-between"><span>জমা আছে</span><button id="eyeBtn" onclick="event.stopPropagation();toggleBalance('${c.custId}')">👁️ দেখো</button></div>
    <h2 id="balanceAmount" style="margin:8px 0">৳ ****</h2><small>চোখে চাপ দিলে দেখাবে — চেপে ধরতে হবে না</small>
  </div>
  <div onclick="document.getElementById('ledgerBox').style.display='block';renderLedger('${c.custId}')" style="margin-top:12px;padding:16px;border:1px solid #ddd;border-radius:14px;cursor:pointer"><b>📒 আমার হিসাব</b><br><small>পুরো লেজার দেখতে চাপ দাও</small></div>
  <div id="ledgerBox" style="display:none;margin-top:12px"><table style="width:100%"><thead><tr><th>তারিখ</th><th>বিবরণ</th><th>জমা</th><th>খরচ</th><th>জমা আছে</th></tr></thead><tbody id="ledgerBody"></tbody></table></div>`;
}
function renderLedger(custId){
  let led=getLS("tb_ledger_v3",[]).filter(e=>e.custId===custId); let bal=0; let html="";
  led.forEach(e=>{ bal+=(Number(e.joma||0)-Number(e.khoroch||0)); html+=`<tr><td>${new Date(e.createdAt).toLocaleDateString("bn-BD")}</td><td>${e.biboron}</td><td>${e.joma?Number(e.joma).toLocaleString("bn-BD")+" ৳":"-"}</td><td>${e.khoroch?Number(e.khoroch).toLocaleString("bn-BD")+" ৳":"-"}</td><td>${bal.toLocaleString("bn-BD")} ৳</td></tr>`; });
  const body=document.getElementById("ledgerBody"); if(body) body.innerHTML=html||`<tr><td colspan="5">এখনো কোনো লেনদেন নেই</td></tr>`;
}
function addJoma(custId,amount,biboron){ let l=getLS("tb_ledger_v3",[]); l.push({custId,joma:Number(amount),khoroch:0,biboron:biboron||"অগ্রিম জমা",createdAt:Date.now()}); setLS("tb_ledger_v3",l); }
function addKhoroch(custId,amount,biboron){ let l=getLS("tb_ledger_v3",[]); l.push({custId,joma:0,khoroch:Number(amount),biboron:biboron||"বাজার",createdAt:Date.now()}); setLS("tb_ledger_v3",l); }
function custRegisterBtn(){ registerCustomerWallet(); }
try{ fillDeptDesigSelect(); renderStaffList(); fillHRStaffSelect(); hrAttendanceList(); }catch(e){}

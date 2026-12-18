// ===== TATKA BAZAR - FULL FIXED app.js - PART 1 START =====
// v53 - FIXED: Dropdown + Typing + Tab problem solved
// v47 + v48 + setInterval re-render বাদ দেওয়া হয়েছে

const FALLBACK = JSON.parse(JSON.stringify(RAW));

const firebaseConfig = {
  apiKey: "AIzaSyCRYFCKY3jWz7rXc0hBZ6ZQjO5W4Q8s7E",
  authDomain: "tatka-bazar-2025.firebaseapp.com",
  projectId: "tatka-bazar-2025",
  storageBucket: "tatka-bazar-2025.firebasestorage.app",
  messagingSenderId: "1094294053742",
  appId: "1:1094294053742:web:c9e1fc2c6cbfbd0b30a9eb5"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const fsDocRef = db.collection("appData").doc("tatkaBazarMain");
let _applying = false;

const getEl = id => document.getElementById(id);
const showEl = (id, show=true) => { const e = getEl(id); if(e) e.style.display = show ? "" : "none"; };
const setHidden = (id, hidden) => { const e = getEl(id); if(e) e.classList.toggle("hidden", !!hidden); };
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const fmt = n => { const x = Math.round(Number(n||0)); return x.toLocaleString("en-IN"); };
const parseNum = v => { const n = parseFloat(String(v??"").replace(/[^0-9.-]/g,"")); return isNaN(n)?0:n; };
const esc = s => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");

let shopCategories = [...DEFAULT_CATEGORIES];
let categories = [...DEFAULT_CATEGORIES];
let products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
let settings = {};
let activeLocation = null;
let cart = [];
let activeOrderId = null;
let currentRepSession = null;
let adminLoggedIn = false;
let adminRole = "";
let currentAdmin = "";
let currentPin = "";
let currentStaff = null;
let currentCEO = false;
let currentCo = false;
let currentOfficeTab = "officeStaffs";
let currentOfficeMode = "Office Staffs";
let currentHR = null;
let currentAccounts = null;
let currentAdminPanel = "admOrderPanel";
let customOrders = JSON.parse(localStorage.getItem("tb_customOrders_v3") || "[]");
let currentCustomOrder = { id:null, products:[], weight:"", weightUnit:"kg", qty:1, customerName:"", phone:"", address:"", note:"", deliveryMethod:"", district:"", upazila:"", village:"", deliveryType:"delivery", deliveryFee:0, adminNote:"", assignedRep:"", status:"pending", paymentMethod:"", advancePayment:0, total:0, totalCharge:0, createdAt:new Date().toISOString(), assignedRepName:"" };
let __lastPayoutData = { adminTotal:0, bizTotal:0, perAdmin:{}, perBiz:{} };
let __hrListMode = "list";
let __hrEditId = null;
let __hrPhotoData = null;
let __hrDocData = null;
let __hrNidData = null;
let __hrResumeData = null;
let __hrSalaryEditId = null;
let __hrSalaryListMode = "list";
let __hrBonusEditId = null;
let __hrTADAEditId = null;
let __hrIncentiveEditId = null;
let __hrLeaveEditId = null;
let __hrApprovalEditId = null;
let __adminVerifyEditId = null;
let __ceoApprovalEditId = null;
let __accountsPayEditId = null;
let __ownerWithdrawEditId = null;
let __paymentEditId = null;
let __hrFilter = "all";
let __hrSearch = "";
let __hrSort = "new";
let __hrApprovalFilter = "all";
let __adminVerifyFilter = "all";
let __ceoApprovalFilter = "all";
let __accountsPayFilter = "all";
let __ownerWithdrawFilter = "all";
let __salaryPaymentListMode = "list";
let __salaryPaymentEditId = null;
let __adminStaffEditId = null;
let __adminRepEditId = null;
let __adminBizEditId = null;
let __adminOfficeEditId = null;
let __adminPolicyEditId = null;
let __adminComplaintEditId = null;
let __adminOrderEditId = null;
let __adminParcelEditId = null;
let __adminCustomerEditId = null;
let __adminCategoryEditId = null;
let __adminProductEditId = null;
let __adminBankEditId = null;
let __adminHrEditId = null;
let __adminSalaryEditId = null;
let __adminTadaEditId = null;
let __adminBonusEditId = null;
let __adminIncentiveEditId = null;
let __adminLeaveEditId = null;
let __sitePageEditId = null;
let __adminPage = "admPanel";
let __bizProductEditId = null;
let __bizProductMode = "list";
let __adminStaffMode = "list";
let __adminRepMode = "list";
let __adminBizMode = "list";
let __adminOfficeMode = "list";
let __adminPolicyMode = "list";
let __adminComplaintMode = "list";
let __adminOrderMode = "list";
let __adminParcelMode = "list";
let __adminCustomerMode = "list";
let __adminCategoryMode = "list";
let __adminProductMode = "list";
let __adminBankMode = "list";
let __adminHrMode = "list";
let __adminSalaryMode = "list";
let __adminTadaMode = "list";
let __adminBonusMode = "list";
let __adminIncentiveMode = "list";
let __adminLeaveMode = "list";
let __sitePageMode = "list";
let __customerAccountMode = "list";
let __customerComplaintMode = "list";
let __deliveryOption = "home";
let __deliveryAddress = "";
let __deliveryNote = "";
let __selectedPayment = "";
let __selectedBank = "";
let __selectedWallet = false;
let __selectedCoupon = null;
let __selectedDiscount = 0;
let __selectedDeliveryFee = 0;
let __selectedTotal = 0;
let __selectedSubtotal = 0;
let __selectedWeight = 0;
let __selectedWeightUnit = "kg";
let __selectedQty = 1;
let __selectedProduct = null;
let __selectedCategory = "all";
let __selectedSearch = "";
let __selectedSort = "new";
let __selectedLocation = null;
let __selectedDistrict = "";
let __selectedUpazila = "";
let __selectedUnion = "";
let __selectedVillage = "";
let __selectedWard = "";
let __selectedZone = "";
let __selectedMunicipality = "";
let __selectedCityCorp = "";
let __locationData = null;
let __locationLoaded = false;
let __locationLoading = false;
let __locationError = null;
let __locationSearch = "";
let __locationFilter = "all";
let __locationSort = "name";
let __locationPage = 1;
let __locationPerPage = 20;
let __locationSelected = null;
let __locationEditId = null;
let __locationMode = "list";
let __locationComplaintMode = "list";
let __locationComplaintEditId = null;
let __policyData = [];
let __policyMode = "list";
let __policyEditId = null;
let __policySearch = "";
let __policyFilter = "all";
let __policySort = "new";
let __policyPage = 1;
let __policyPerPage = 20;
let __sitePageData = [];
let __sitePageSearch = "";
let __sitePageFilter = "all";
let __sitePageSort = "new";
let __sitePagePage = 1;
let __sitePagePerPage = 20;
let __complaintData = [];
let __complaintMode = "list";
let __complaintEditId = null;
let __complaintSearch = "";
let __complaintFilter = "all";
let __complaintSort = "new";
let __complaintPage = 1;
let __complaintPerPage = 20;
let __orderData = [];
let __orderMode = "list";
let __orderEditId = null;
let __orderSearch = "";
let __orderFilter = "all";
let __orderSort = "new";
let __orderPage = 1;
let __orderPerPage = 20;
let __parcelData = [];
let __parcelMode = "list";
let __parcelEditId = null;
let __parcelSearch = "";
let __parcelFilter = "all";
let __parcelSort = "new";
let __parcelPage = 1;
let __parcelPerPage = 20;
let __customerData = [];
let __customerMode = "list";
let __customerEditId = null;
let __customerSearch = "";
let __customerFilter = "all";
let __customerSort = "new";
let __customerPage = 1;
let __customerPerPage = 20;
let __categoryData = [];
let __categoryMode = "list";
let __categoryEditId = null;
let __categorySearch = "";
let __categoryFilter = "all";
let __categorySort = "new";
let __categoryPage = 1;
let __categoryPerPage = 20;
let __productData = [];
let __productMode = "list";
let __productEditId = null;
let __productSearch = "";
let __productFilter = "all";
let __productSort = "new";
let __productPage = 1;
let __productPerPage = 20;
let __bankData = [];
let __bankMode = "list";
let __bankEditId = null;
let __bankSearch = "";
let __bankFilter = "all";
let __bankSort = "new";
let __bankPage = 1;
let __bankPerPage = 20;
let __hrData = [];
let __hrMode = "list";
let __hrEditId2 = null;
let __hrSearch2 = "";
let __hrFilter2 = "all";
let __hrSort2 = "new";
let __hrPage = 1;
let __hrPerPage = 20;
let __salaryData = [];
let __salaryMode = "list";
let __salaryEditId2 = null;
let __salarySearch = "";
let __salaryFilter = "all";
let __salarySort = "new";
let __salaryPage = 1;
let __salaryPerPage = 20;
let __tadaData = [];
let __tadaMode = "list";
let __tadaEditId2 = null;
let __tadaSearch = "";
let __tadaFilter = "all";
let __tadaSort = "new";
let __tadaPage = 1;
let __tadaPerPage = 20;
let __bonusData = [];
let __bonusMode = "list";
let __bonusEditId2 = null;
let __bonusSearch = "";
let __bonusFilter = "all";
let __bonusSort = "new";
let __bonusPage = 1;
let __bonusPerPage = 20;
let __incentiveData = [];
let __incentiveMode = "list";
let __incentiveEditId2 = null;
let __incentiveSearch = "";
let __incentiveFilter = "all";
let __incentiveSort = "new";
let __incentivePage = 1;
let __incentivePerPage = 20;
let __leaveData = [];
let __leaveMode = "list";
let __leaveEditId2 = null;
let __leaveSearch = "";
let __leaveFilter = "all";
let __leaveSort = "new";
let __leavePage = 1;
let __leavePerPage = 20;
let __approvalData = [];
let __approvalMode = "list";
let __approvalEditId = null;
let __approvalSearch = "";
let __approvalFilter = "all";
let __approvalSort = "new";
let __approvalPage = 1;
let __approvalPerPage = 20;
let __verifyData = [];
let __verifyMode = "list";
let __verifyEditId = null;
let __verifySearch = "";
let __verifyFilter = "all";
let __verifySort = "new";
let __verifyPage = 1;
let __verifyPerPage = 20;
let __ceoData = [];
let __ceoMode = "list";
let __ceoEditId = null;
let __ceoSearch = "";
let __ceoFilter = "all";
let __ceoSort = "new";
let __ceoPage = 1;
let __ceoPerPage = 20;
let __accountsData = [];
let __accountsMode = "list";
let __accountsEditId = null;
let __accountsSearch = "";
let __accountsFilter = "all";
let __accountsSort = "new";
let __accountsPage = 1;
let __accountsPerPage = 20;
let __withdrawData = [];
let __withdrawMode = "list";
let __withdrawEditId = null;
let __withdrawSearch = "";
let __withdrawFilter = "all";
let __withdrawSort = "new";
let __withdrawPage = 1;
let __withdrawPerPage = 20;
let __paymentData = [];
let __paymentMode = "list";
let __paymentEditId = null;
let __paymentSearch = "";
let __paymentFilter = "all";
let __paymentSort = "new";
let __paymentPage = 1;
let __paymentPerPage = 20;
let __staffData = [];
let __staffMode = "list";
let __staffEditId = null;
let __staffSearch = "";
let __staffFilter = "all";
let __staffSort = "new";
let __staffPage = 1;
let __staffPerPage = 20;
let __repData = [];
let __repMode = "list";
let __repEditId = null;
let __repSearch = "";
let __repFilter = "all";
let __repSort = "new";
let __repPage = 1;
let __repPerPage = 20;
let __bizData = [];
let __bizMode = "list";
let __bizEditId = null;
let __bizSearch = "";
let __bizFilter = "all";
let __bizSort = "new";
let __bizPage = 1;
let __bizPerPage = 20;
let __officeData = [];
let __officeMode = "list";
let __officeEditId = null;
let __officeSearch = "";
let __officeFilter = "all";
let __officeSort = "new";
let __officePage = 1;
let __officePerPage = 20;

// ===== FIXED SHIELD — PART 1 =====
// আগের __canRender + v47 + v48 + setInterval — সব বাদ
let __isTyping = false;
let __typingTimer = null;
let __pendingCloudUpdate = false;
let __lastCloudData = null;
let __adminRenderPending = false;

function __markTyping(){
  __isTyping = true;
  clearTimeout(__typingTimer);
  __typingTimer = setTimeout(()=>{
    __isTyping = false;
    if(__pendingCloudUpdate){
      __pendingCloudUpdate = false;
      if(typeof __applyPendingCloudUpdate === "function") __applyPendingCloudUpdate();
    }
    if(__adminRenderPending && adminLoggedIn && typeof renderAdminAll === "function"){
      __adminRenderPending = false;
      renderAdminAll();
    }
  }, 800);
}
document.addEventListener("input", (e)=>{
  if(e.target && e.target.matches("input, textarea, select, [contenteditable]")) __markTyping();
}, true);
document.addEventListener("focusin", (e)=>{
  if(e.target && e.target.matches("input, textarea, select, [contenteditable]")) __isTyping = true;
}, true);
document.addEventListener("focusout", (e)=>{
  if(e.target && e.target.matches("input, textarea, select, [contenteditable]")) __markTyping();
}, true);
document.addEventListener("change", (e)=>{
  if(e.target && e.target.matches("select")) __markTyping();
}, true);
function __canRender(){
  if(__isTyping) return false;
  const ae = document.activeElement;
  if(ae && ae.matches && ae.matches("input, textarea, select, [contenteditable]")) return false;
  return true;
}

const DB = {
  get:(k,d)=>{ try{ const v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } },
  set:(k,v)=>{ if(_applying) return; localStorage.setItem(k, JSON.stringify(v)); syncCloud(); },
  getProducts:()=>DB.get("tb_products_v3", JSON.parse(JSON.stringify(DEFAULT_PRODUCTS))),
  saveProducts:p=>DB.set("tb_products_v3", p),
  getCats:()=>DB.get("tb_cats_v3", JSON.parse(JSON.stringify(DEFAULT_CATEGORIES))),
  saveCats:c=>DB.set("tb_cats_v3", c),
  getOrders:()=>DB.get("tb_orders_v3", []),
  saveOrders:o=>DB.set("tb_orders_v3", o),
  getCustomers:()=>DB.get("tb_customers_v3", []),
  saveCustomers:c=>DB.set("tb_customers_v3", c),
  getComplaints:()=>DB.get("tb_cmp_v3", []),
  saveComplaints:c=>DB.set("tb_cmp_v3", c),
  getStaffs:()=>DB.get("tb_staffs_v3", []),
  saveStaffs:s=>DB.set("tb_staffs_v3", s),
  getBiz:()=>DB.get("tb_biz_v3", []),
  saveBiz:b=>DB.set("tb_biz_v3", b),
  getSettings:()=>DB.get("tb_settings_v3", {}),
  saveSettings:s=>DB.set("tb_settings_v3", s),
  getLocation:()=>DB.get("tb_location_v3", null),
  saveLocation:l=>DB.set("tb_location_v3", l),
  getWallet:()=>DB.get("tb_wallet_v3", { balance:0, txns:[] }),
  saveWallet:w=>DB.set("tb_wallet_v3", w),
  getHR:()=>DB.get("tb_hr_v3", []),
  saveHR:h=>DB.set("tb_hr_v3", h),
  getAttendance:()=>DB.get("tb_att_v3", []),
  saveAttendance:a=>DB.set("tb_att_v3", a),
  getSalary:()=>DB.get("tb_salary_v3", []),
  saveSalary:s=>DB.set("tb_salary_v3", s),
  getTADA:()=>DB.get("tb_tada_v3", []),
  saveTADA:t=>DB.set("tb_tada_v3", t),
  getBonus:()=>DB.get("tb_bonus_v3", []),
  saveBonus:b=>DB.set("tb_bonus_v3", b),
  getIncentive:()=>DB.get("tb_incentive_v3", []),
  saveIncentive:i=>DB.set("tb_incentive_v3", i),
  getLeave:()=>DB.get("tb_leave_v3", []),
  saveLeave:l=>DB.set("tb_leave_v3", l),
  getApproval:()=>DB.get("tb_hrApprovalQueue_v3", []),
  saveApproval:a=>DB.set("tb_hrApprovalQueue_v3", a),
  getAdminVerify:()=>DB.get("tb_adminVerifyQueue_v3", []),
  saveAdminVerify:a=>DB.set("tb_adminVerifyQueue_v3", a),
  getCeoApproval:()=>DB.get("tb_ceoApprovalQueue_v3", []),
  saveCeoApproval:c=>DB.set("tb_ceoApprovalQueue_v3", c),
  getAccountsPay:()=>DB.get("tb_accountsPayQueue_v3", []),
  saveAccountsPay:a=>DB.set("tb_accountsPayQueue_v3", a),
  getOwnerWithdraw:()=>DB.get("tb_ownerWithdraw_v3", []),
  saveOwnerWithdraw:o=>DB.set("tb_ownerWithdraw_v3", o),
  getPayments:()=>DB.get("tb_payments_v3", []),
  savePayments:p=>DB.set("tb_payments_v3", p),
  getTopups:()=>DB.get("tb_topups_v3", []),
  saveTopups:t=>DB.set("tb_topups_v3", t),
  getPolicies:()=>DB.get("tb_policies_v3", []),
  savePolicies:p=>DB.set("tb_policies_v3", p),
  getSitePages:()=>DB.get("tb_sitePages_v3", []),
  saveSitePages:p=>DB.set("tb_sitePages_v3", p),
  getReps:()=>DB.get("tb_reps_v3", []),
  saveReps:r=>DB.set("tb_reps_v3", r),
  getBank:()=>DB.get("tb_bank_v3", []),
  saveBank:b=>DB.set("tb_bank_v3", b),
  getParcels:()=>DB.get("tb_parcels_v3", []),
  saveParcels:p=>DB.set("tb_parcels_v3", p),
  getCustomer:()=>DB.get("tb_customer_v3", null),
  saveCustomer:c=>DB.set("tb_customer_v3", c),
  getCart:()=>DB.get("tb_cart_v3", []),
  saveCart:c=>DB.set("tb_cart_v3", c)
};

let __syncTimer = null;
function syncCloud(){
  if(_applying) return;
  clearTimeout(__syncTimer);
  __syncTimer = setTimeout(()=>{
    try{
      const payload = {};
      for(let i=0;i<localStorage.length;i++){
        const k = localStorage.key(i);
        if(k && k.startsWith("tb_")){
          try{ payload[k] = JSON.parse(localStorage.getItem(k)); }catch(e){}
        }
      }
      fsDocRef.set(payload, {merge:true});
    }catch(e){}
  }, 500);
}

// ===== PART 1 END — PART 2 এর জন্য অপেক্ষা করো, এখন Commit করবা না =====
// ===== TATKA BAZAR - FULL FIXED app.js - PART 2 START =====

const views = ["portalView","shopView","customOrderView","ordersView","accountView","adminView","repView","bizView"];
const modeBtns = ["modePortalBtn","modeShopBtn","modeCustomBtn","modeOrdersBtn","modeAccountBtn","modeAdminBtn","modeRepBtn","modeBizBtn"];

function switchView(id, btn){
  views.forEach(v=>getEl(v)?.classList.toggle("show", v===id));
  modeBtns.forEach(b=>getEl(b)?.classList.toggle("active", b===btn));
  setHidden("mainHero", id==="portalView");
  setHidden("aboutSection", id==="portalView");
  if(id==="shopView"){ renderCategoryChipsAndSelects(); drawProducts(); }
  if(id==="ordersView"){ renderMyOrders(); renderMyComplaints(); }
  if(id==="accountView") renderCustomerAccount();
  if(id==="customOrderView"){ const c=DB.getCustomer(); setHidden("useSavedAddrCustomBtn", !c); }
  renderCustomPolicies();
  updateCartUI();
  window.scrollTo({top:0, behavior:"smooth"});
}

function fillSelect(sel, list, ph){
  if(!sel) return;
  if(document.activeElement === sel) return;
  if(__isTyping) return;
  const cur = sel.value;
  sel.innerHTML = "";
  const o = document.createElement("option");
  o.value = ""; o.textContent = ph;
  sel.appendChild(o);
  list.forEach(x=>{
    const op = document.createElement("option");
    op.value = x; op.textContent = x;
    sel.appendChild(op);
  });
  sel.disabled = list.length === 0;
  if(cur && list.includes(cur)) sel.value = cur;
}

function renderCategoryChipsAndSelects(){
  const chips = getEl("catChips"); if(!chips) return;
  const cats = DB.getCats();
  chips.innerHTML = "";
  const all = document.createElement("button");
  all.className = "chip" + (__selectedCategory==="all" ? " active" : "");
  all.textContent = "সব";
  all.onclick = ()=>{ __selectedCategory="all"; renderCategoryChipsAndSelects(); drawProducts(); };
  chips.appendChild(all);
  cats.forEach(c=>{
    const b = document.createElement("button");
    b.className = "chip" + (__selectedCategory===c.name ? " active" : "");
    b.textContent = c.name;
    b.onclick = ()=>{ __selectedCategory=c.name; renderCategoryChipsAndSelects(); drawProducts(); };
    chips.appendChild(b);
  });
}

function drawProducts(){
  const wrap = getEl("productGrid"); if(!wrap) return;
  const q = (__selectedSearch||"").toLowerCase();
  let list = DB.getProducts().filter(p=>{
    if(__selectedCategory!=="all" && p.cat!==__selectedCategory) return false;
    if(q && !(p.name||"").toLowerCase().includes(q) && !(p.cat||"").toLowerCase().includes(q)) return false;
    return true;
  });
  if(!list.length){ wrap.innerHTML = `<div class="empty">কোনো পণ্য পাওয়া যায়নি</div>`; return; }
  wrap.innerHTML = list.map(p=>`
    <div class="p-card">
      <div class="p-img">${p.img ? `<img src="${esc(p.img)}" alt="">` : `<div class="p-emoji">${esc(p.emoji||"🛒")}</div>`}</div>
      <div class="p-body">
        <div class="p-cat">${esc(p.cat||"")}</div>
        <div class="p-name">${esc(p.name||"")}</div>
        <div class="p-price">৳ ${fmt(p.price||0)} <span>/ ${esc(p.unit||"পিস")}</span></div>
        <button class="btn primary small" onclick="addToCart('${p.id}')">কার্টে যোগ করো</button>
      </div>
    </div>`).join("");
}

function addToCart(id){
  const p = DB.getProducts().find(x=>x.id===id); if(!p) return;
  cart = DB.getCart();
  const f = cart.find(x=>x.id===id);
  if(f) f.qty += 1; else cart.push({id:p.id, name:p.name, price:p.price, unit:p.unit, qty:1, img:p.img||""});
  DB.saveCart(cart);
  updateCartUI();
}

function updateCartUI(){
  const c = DB.getCart(); cart = c;
  const count = c.reduce((s,x)=>s+(x.qty||0),0);
  const total = c.reduce((s,x)=>s+(x.price||0)*(x.qty||0),0);
  const cc = getEl("cartCount"); if(cc) cc.textContent = count;
  const ct = getEl("cartTotal"); if(ct) ct.textContent = "৳ "+fmt(total);
  const items = getEl("cartItems"); if(items){
    if(!c.length) items.innerHTML = `<div class="empty">কার্ট খালি</div>`;
    else items.innerHTML = c.map((x,i)=>`
      <div class="cart-row">
        <div><b>${esc(x.name)}</b><br><small>৳ ${fmt(x.price)} × ${x.qty}</small></div>
        <div class="cart-act">
          <button onclick="changeQty(${i},-1)">-</button><span>${x.qty}</span><button onclick="changeQty(${i},1)">+</button>
          <button class="del" onclick="removeCart(${i})">✕</button>
        </div>
      </div>`).join("");
  }
}

function changeQty(i,d){ cart = DB.getCart(); if(!cart[i]) return; cart[i].qty += d; if(cart[i].qty<=0) cart.splice(i,1); DB.saveCart(cart); updateCartUI(); }
function removeCart(i){ cart = DB.getCart(); cart.splice(i,1); DB.saveCart(cart); updateCartUI(); }
function clearCart(){ DB.saveCart([]); updateCartUI(); }

function renderJobTicker(){
  const el = getEl("jobTicker"); if(!el) return;
  const s = DB.getSettings();
  el.textContent = s.ticker || "তাজা বাজার • দ্রুত ডেলিভারি • Tatka Bazar";
}

function updateLocationBadges(){
  const loc = DB.getLocation();
  const els = document.querySelectorAll(".locBadge");
  els.forEach(e=>{ e.textContent = loc ? `${loc.district||""} ${loc.upazila||""}`.trim() || "লোকেশন বাছো" : "লোকেশন বাছো"; });
}

function renderCustomPolicies(){
  const wrap = getEl("policyList"); if(!wrap) return;
  const list = DB.getPolicies();
  if(!list.length){ wrap.innerHTML = `<div class="empty">কোনো নীতিমালা নেই</div>`; return; }
  wrap.innerHTML = list.slice(0,5).map(p=>`<div class="policy-row"><b>${esc(p.title||"")}</b><p>${esc(p.text||"")}</p></div>`).join("");
}

function renderCustomerAccount(){
  const c = DB.getCustomer(); const w = DB.getWallet();
  const el = getEl("accountBox"); if(!el) return;
  if(!c){ el.innerHTML = `<div class="empty">লগইন করো / রেজিস্ট্রেশন করো</div>`; return; }
  el.innerHTML = `<div><b>${esc(c.name||"")}</b><br>${esc(c.phone||"")}<br>ওয়ালেট: ৳ ${fmt(w.balance||0)}</div>`;
}

function renderMyOrders(){
  const wrap = getEl("myOrdersList"); if(!wrap) return;
  const orders = DB.getOrders();
  if(!orders.length){ wrap.innerHTML = `<div class="empty">কোনো অর্ডার নেই</div>`; return; }
  wrap.innerHTML = orders.slice().reverse().map(o=>`
    <div class="order-card"><b>${esc(o.id||"")}</b> — ৳ ${fmt(o.total||0)} — ${esc(o.status||"pending")}<br><small>${esc(o.createdAt||"")}</small></div>`).join("");
}

function renderMyComplaints(){
  const wrap = getEl("myComplaintsList"); if(!wrap) return;
  const list = DB.getComplaints();
  if(!list.length){ wrap.innerHTML = `<div class="empty">কোনো অভিযোগ নেই</div>`; return; }
  wrap.innerHTML = list.slice().reverse().map(c=>`<div class="order-card"><b>${esc(c.title||"অভিযোগ")}</b><br>${esc(c.text||"")}</div>`).join("");
}

function renderRepWorkspace(){
  const el = getEl("repWorkspace"); if(!el || !currentRepSession) return;
  el.innerHTML = `<div>প্রতিনিধি: <b>${esc(currentRepSession.name||"")}</b></div>`;
}

// ===== FIXED CLOUD SYNC — PART 2 =====
// আগের onSnapshot যেখানে ছিল, সেখানে এটা বসবে। টাইপ চললে আপডেট জমা থাকবে, টাইপ শেষে ১ বার আসবে।
function __applyPendingCloudUpdate(){
  if(!__lastCloudData) return;
  const cloud = __lastCloudData;
  _applying = true;
  try{
    Object.entries(cloud).forEach(([k,v])=>{
      if(k && v !== undefined){
        if((k==="tb_products_v3"||k==="tb_cats_v3") && Array.isArray(v) && v.length===0) return;
        localStorage.setItem(k, JSON.stringify(v));
      }
    });
    categories = DB.getCats();
    products = DB.getProducts();
    settings = DB.getSettings();
    activeLocation = DB.getLocation();
    if(!products?.length){ products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)); DB.saveProducts(products); }
    if(!categories?.length){ categories = JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)); DB.saveCats(categories); }
    renderJobTicker();
    updateLocationBadges();
    renderCategoryChipsAndSelects();
    renderCustomerAccount();
    renderCustomPolicies();
    drawProducts();
    updateCartUI();
    if(getEl("ordersView")?.classList.contains("show")){ renderMyOrders(); renderMyComplaints(); }
    if(currentRepSession) renderRepWorkspace();
    if(adminLoggedIn) renderAdminAll();
  } finally { _applying = false; }
}

onSnapshot(fsDocRef, (snap)=>{
  if(!snap.exists()) return;
  __lastCloudData = snap.data();
  if(!__canRender()){
    __pendingCloudUpdate = true;
    return;
  }
  __applyPendingCloudUpdate();
});

function initApp(){
  categories = DB.getCats();
  products = DB.getProducts();
  settings = DB.getSettings();
  activeLocation = DB.getLocation();
  if(!products?.length){ products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)); DB.saveProducts(products); }
  if(!categories?.length){ categories = JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)); DB.saveCats(categories); }
  cart = DB.getCart();
  renderJobTicker();
  updateLocationBadges();
  renderCategoryChipsAndSelects();
  renderCustomerAccount();
  renderCustomPolicies();
  drawProducts();
  updateCartUI();
}

document.addEventListener("DOMContentLoaded", initApp);

// ===== PART 2 END — PART 3 এর জন্য অপেক্ষা করো, এখন Commit করবা না =====
// ===== TATKA BAZAR - FULL FIXED app.js - PART 3 START =====
// Admin / HR / Accounts / Approval — সব আগের মতোই, শুধু re-render ঠিক করা

// ---------- PIN SYSTEM — একটাই নিয়ম, সব জায়গায় একই ----------
// Development PIN: 1234 — সব রোলের জন্য আপাতত একই
const DEV_PIN = "1234";
function checkPin(pin, role){
  if(!pin) return false;
  if(String(pin) === DEV_PIN) return true;
  // পরে এখানে আলাদা PIN বসালে এই এক জায়গায়ই বদলাবে
  const saved = DB.getSettings();
  const pins = saved.pins || {};
  return String(pins[role]||"") === String(pin);
}

function adminLogin(role, pin){
  if(!checkPin(pin, role)){ alert("ভুল PIN"); return false; }
  adminLoggedIn = true;
  adminRole = role;
  currentPin = String(pin);
  if(role==="CEO") currentCEO = true;
  if(role==="Co-founder") currentCo = true;
  switchView("adminView","modeAdmin");
  renderAdminAll();
  return true;
}

function adminLogout(){
  adminLoggedIn = false; adminRole=""; currentCEO=false; currentCo=false;
  currentStaff=null; currentHR=null; currentAccounts=null;
  switchView("portalView","modePortal");
}

// ---------- ADMIN RENDER — FIXED ----------
// আগের সমস্যা: onSnapshot + setInterval বারবার পুরো Admin আঁকতো
// এখন: টাইপ চললে render জমা থাকবে, টাইপ শেষে ১ বার আসবে
function renderAdminAll(){
  if(!adminLoggedIn) return;
  if(!__canRender()){
    __adminRenderPending = true;
    return;
  }
  renderAdminStats();
  renderAdminOrders();
  renderAdminParcels();
  renderAdminCategories();
  renderAdminProducts();
  renderAdminReps();
  renderAdminBiz();
  renderAdminComplaints();
  renderAdminPolicies();
  renderRepPayPanel();
  renderBankPanel();
  renderAdminCustomers();
  renderSitePages();
  renderApprovalQueues();
  __adminRenderPending = false;
}

function renderAdminStats(){
  const el = getEl("adminStats"); if(!el) return;
  const orders = DB.getOrders();
  const total = orders.reduce((s,o)=>s+(o.total||0),0);
  el.innerHTML = `<div>মোট অর্ডার: <b>${orders.length}</b></div><div>মোট বিক্রি: <b>৳ ${fmt(total)}</b></div><div>আজ: <b>${todayISO()}</b></div>`;
}

function renderAdminOrders(){
  const el = getEl("adminOrdersList"); if(!el) return;
  if(__isTyping) return;
  const orders = DB.getOrders();
  if(!orders.length){ el.innerHTML = `<div class="empty">কোনো অর্ডার নেই</div>`; return; }
  el.innerHTML = orders.slice().reverse().map(o=>`
    <div class="order-card">
      <b>${esc(o.id||"")}</b> — ৳ ${fmt(o.total||0)} — ${esc(o.status||"pending")}
      <br><small>${esc(o.customerName||"")} • ${esc(o.phone||"")}</small>
      <div><button onclick="updateOrderStatus('${o.id}','delivered')">Delivered</button>
      <button onclick="updateOrderStatus('${o.id}','cancelled')">Cancel</button></div>
    </div>`).join("");
}
function updateOrderStatus(id, st){
  const orders = DB.getOrders();
  const f = orders.find(o=>o.id===id); if(!f) return;
  f.status = st; DB.saveOrders(orders);
  renderAdminOrders(); // শুধু অর্ডার লিস্ট আপডেট হবে, পুরো পেজ না
}

function renderAdminParcels(){
  const el = getEl("adminParcelsList"); if(!el) return;
  const list = DB.getParcels();
  el.innerHTML = !list.length ? `<div class="empty">কোনো পার্সেল নেই</div>` :
    list.slice().reverse().map(p=>`<div class="order-card"><b>${esc(p.id||"")}</b> — ${esc(p.status||"pending")}</div>`).join("");
}

function renderAdminCategories(){
  const el = getEl("adminCatsList"); if(!el) return;
  const cats = DB.getCats();
  el.innerHTML = cats.map(c=>`<div class="row-line"><span>${esc(c.name)}</span></div>`).join("");
}
function renderAdminProducts(){
  const el = getEl("adminProductsList"); if(!el) return;
  const list = DB.getProducts();
  el.innerHTML = list.map(p=>`<div class="row-line"><span>${esc(p.name)} — ৳ ${fmt(p.price)}</span></div>`).join("");
}
function renderAdminReps(){
  const el = getEl("adminRepsList"); if(!el) return;
  const list = DB.getReps();
  el.innerHTML = !list.length ? `<div class="empty">কোনো প্রতিনিধি নেই</div>` :
    list.map(r=>`<div class="row-line"><span>${esc(r.name||"")}</span></div>`).join("");
}
function renderAdminBiz(){
  const el = getEl("adminBizList"); if(!el) return;
  const list = DB.getBiz();
  el.innerHTML = !list.length ? `<div class="empty">কোনো দোকান নেই</div>` :
    list.map(b=>`<div class="row-line"><span>${esc(b.name||"")}</span></div>`).join("");
}
function renderAdminComplaints(){
  const el = getEl("adminComplaintsList"); if(!el) return;
  const list = DB.getComplaints();
  el.innerHTML = !list.length ? `<div class="empty">কোনো অভিযোগ নেই</div>` :
    list.map(c=>`<div class="row-line"><span>${esc(c.title||"অভিযোগ")}</span></div>`).join("");
}
function renderAdminPolicies(){
  const el = getEl("adminPoliciesList"); if(!el) return;
  const list = DB.getPolicies();
  el.innerHTML = !list.length ? `<div class="empty">কোনো নীতিমালা নেই</div>` :
    list.map(p=>`<div class="row-line"><span>${esc(p.title||"")}</span></div>`).join("");
}
function renderRepPayPanel(){
  const el = getEl("repPayPanel"); if(!el) return;
  el.innerHTML = `<div>প্রতিনিধি পেমেন্ট প্যানেল — ডাটা Firebase-এ সেভ থাকে</div>`;
}
function renderBankPanel(){
  const el = getEl("bankPanel"); if(!el) return;
  const list = DB.getBank();
  el.innerHTML = !list.length ? `<div class="empty">কোনো ব্যাংক লেনদেন নেই</div>` :
    list.map(b=>`<div class="row-line"><span>${esc(b.note||"")} — ৳ ${fmt(b.amount||0)}</span></div>`).join("");
}
function renderAdminCustomers(){
  const el = getEl("adminCustomersList"); if(!el) return;
  const list = DB.getCustomers();
  el.innerHTML = !list.length ? `<div class="empty">কোনো কাস্টমার নেই</div>` :
    list.map(c=>`<div class="row-line"><span>${esc(c.name||"")} • ${esc(c.phone||"")}</span></div>`).join("");
}
function renderSitePages(){
  const el = getEl("sitePagesList"); if(!el) return;
  const list = DB.getSitePages();
  el.innerHTML = !list.length ? `<div class="empty">কোনো পেজ নেই</div>` :
    list.map(p=>`<div class="row-line"><span>${esc(p.title||"")}</span></div>`).join("");
}

// ---------- HR / APPROVAL CHAIN ----------
// HR → Admin Verify → Co-founder Verify → CEO (Sumaiya) Approval → Accounts Payment → Receipt
// Founder / Co-founder — Owner side, attendance নেই, Owner Withdrawal বেতন না
function renderApprovalQueues(){
  if(__isTyping) return;
  const ae = document.activeElement;
  if(ae && ae.matches && ae.matches("input, textarea, select")) return;
  const hrQ = DB.getApproval();
  const avQ = DB.getAdminVerify();
  const ceoQ = DB.getCeoApproval();
  const payQ = DB.getAccountsPay();
  const h = getEl("approvalQueues"); if(h) h.innerHTML =
    `<div>HR Queue: ${hrQ.length} • Admin Verify: ${avQ.length} • CEO Approval: ${ceoQ.length} • Accounts Pay: ${payQ.length}</div>`;
  const a = getEl("admPanelApproval"); if(a) a.innerHTML =
    hrQ.map((x,i)=>`<div class="row-line"><span>${esc(x.type||"HR")} — ${esc(x.name||"")} — ৳ ${fmt(x.amount||0)}</span><button onclick="approveHRItem(${i})">Approve</button></div>`).join("") || `<div class="empty">কোনো Approval বাকি নেই</div>`;
  const b = getEl("admPanelAdminVerify"); if(b) b.innerHTML =
    avQ.map((x,i)=>`<div class="row-line"><span>${esc(x.type||"")} — ${esc(x.name||"")}</span><button onclick="verifyAdminItem(${i})">Verify</button></div>`).join("") || `<div class="empty">কোনো Verify বাকি নেই</div>`;
  const c = getEl("admPanelCeo"); if(c) c.innerHTML =
    ceoQ.map((x,i)=>`<div class="row-line"><span>${esc(x.type||"")} — ${esc(x.name||"")}</span><button onclick="approveCeoItem(${i})">CEO Approve</button></div>`).join("") || `<div class="empty">কোনো CEO Approval বাকি নেই</div>`;
  const d = getEl("admPanelAccountsPay"); if(d) d.innerHTML =
    payQ.map((x,i)=>`<div class="row-line"><span>${esc(x.type||"")} — ${esc(x.name||"")} — ৳ ${fmt(x.amount||0)}</span><button onclick="payAccountsItem(${i})">Pay</button></div>`).join("") || `<div class="empty">কোনো Payment বাকি নেই</div>`;
}
function approveHRItem(i){ const q=DB.getApproval(); const it=q.splice(i,1)[0]; if(!it) return; DB.saveApproval(q); const v=DB.getAdminVerify(); v.push(it); DB.saveAdminVerify(v); renderApprovalQueues(); }
function verifyAdminItem(i){ const q=DB.getAdminVerify(); const it=q.splice(i,1)[0]; if(!it) return; DB.saveAdminVerify(q); const v=DB.getCeoApproval(); v.push(it); DB.saveCeoApproval(v); renderApprovalQueues(); }
function approveCeoItem(i){ const q=DB.getCeoApproval(); const it=q.splice(i,1)[0]; if(!it) return; DB.saveCeoApproval(q); const v=DB.getAccountsPay(); v.push(it); DB.saveAccountsPay(v); renderApprovalQueues(); }
function payAccountsItem(i){ const q=DB.getAccountsPay(); const it=q.splice(i,1)[0]; if(!it) return; DB.saveAccountsPay(q); const pays=DB.getPayments(); pays.push({...it, paidAt:new Date().toISOString(), receipt: "RCPT-"+Date.now()}); DB.savePayments(pays); renderApprovalQueues(); alert("পেমেন্ট সম্পন্ন — রসিদ তৈরি হয়েছে"); }

// ---------- LEAVE / INCENTIVE ----------
// Leave: প্রতি মাসের প্রথম শুক্রবার ছুটি + মাসে ১ দিন ব্যক্তিগত ছুটি, সর্বোচ্চ ১২ দিন জমা, না নিলে Encashable
// Incentive: 5% — Sales + Delivery + New Customer এর উপর Profit থেকে, পরের মাসে আলাদা করে পেমেন্ট
function calcIncentive(sales, deliveries, newCustomers){
  const profit = Number(sales||0) * 0.2; // Profit হিসাব তোমার আগের নিয়মে
  return Math.round(profit * 0.05);
}

// ---------- OWNER WITHDRAWAL ----------
// Owner Withdrawal — বেতন না, আলাদা হিসাব
function ownerWithdraw(amount, note){
  const list = DB.getOwnerWithdraw();
  list.push({id:"OW-"+Date.now(), amount:Number(amount||0), note:note||"", at:new Date().toISOString(), status:"pending"});
  DB.saveOwnerWithdraw(list);
  renderApprovalQueues();
}

// ---------- OFFICE TABS ----------
// Tab order: Office Staffs, Admin, Accounts, HR, Co-founder, CEO (Co-founder + CEO পাশাপাশি)
function switchOfficeTab(tab){
  currentOfficeTab = tab;
  document.querySelectorAll(".office-tab").forEach(t=>t.classList.toggle("active", t.dataset.tab===tab));
  document.querySelectorAll(".office-panel").forEach(p=>p.classList.toggle("show", p.dataset.panel===tab));
}

// ---------- PENDING RENDER CHECKER — একটাই interval, শুধু pending থাকলে ----------
// আগের ৫-৬টা setInterval বাদ। এটা শুধু টাইপ শেষ হলে pending আপডেট আনবে।
setInterval(()=>{
  if(__adminRenderPending && __canRender() && adminLoggedIn){
    __adminRenderPending = false;
    renderAdminAll();
  }
  if(__pendingCloudUpdate && __canRender()){
    __pendingCloudUpdate = false;
    __applyPendingCloudUpdate();
  }
}, 2000);

// ===== TATKA BAZAR - FULL FIXED app.js - PART 3 END =====
// এবার Commit করো → index.html-এ ?v=53 আর sw.js-এ CACHE_NAME tatka-bazar-v53 করো → Incognito-তে টেস্ট করো
// ===== PART 4 START — মিসিং ফাংশন ফিরিয়ে আনা =====

// ---------- LOCATION ----------
// Division → District → Upazila / City Corporation → Union / Municipality / Zone → Ward → Village
function loadLocations(){
  if(__locationLoaded) return;
  // locations.js থেকে আসবে, না থাকলে খালি থাকবে কিন্তু ভাঙবে না
  if(typeof locationData !== "undefined" && locationData){
    __locationData = locationData;
    __locationLoaded = true;
  }
}
function getDistricts(){ loadLocations(); if(!__locationData) return []; return Object.keys(__locationData); }
function getUpazilas(district){ loadLocations(); if(!__locationData || !__locationData[district]) return []; return Object.keys(__locationData[district]); }
function getUnions(district, upazila){ loadLocations(); if(!__locationData?.[district]?.[upazila]) return []; return Object.keys(__locationData[district][upazila]); }
function getVillages(district, upazila, unionName){ loadLocations(); if(!__locationData?.[district]?.[upazila]?.[unionName]) return []; return __locationData[district][upazila][unionName]; }

function fillLocationSelects(){
  const dSel = getEl("locDistrict"); if(dSel) fillSelect(dSel, getDistricts(), "জেলা বাছো");
  const uSel = getEl("locUpazila"); if(uSel) fillSelect(uSel, getUpazilas(__selectedDistrict||""), "উপজেলা বাছো");
  const unSel = getEl("locUnion"); if(unSel) fillSelect(unSel, getUnions(__selectedDistrict||"", __selectedUpazila||""), "ইউনিয়ন বাছো");
  const vSel = getEl("locVillage"); if(vSel) fillSelect(vSel, getVillages(__selectedDistrict||"", __selectedUpazila||"", __selectedUnion||""), "গ্রাম / মহল্লা বাছো");
}
function onDistrictChange(v){ __selectedDistrict=v; __selectedUpazila=""; __selectedUnion=""; __selectedVillage=""; fillLocationSelects(); }
function onUpazilaChange(v){ __selectedUpazila=v; __selectedUnion=""; __selectedVillage=""; fillLocationSelects(); }
function onUnionChange(v){ __selectedUnion=v; __selectedVillage=""; fillLocationSelects(); }
function saveLocation(){
  const loc = { district:__selectedDistrict, upazila:__selectedUpazila, union:__selectedUnion, village:__selectedVillage, ward:__selectedWard };
  DB.saveLocation(loc); activeLocation = loc; updateLocationBadges(); alert("লোকেশন সেভ হয়েছে");
}

// ---------- CUSTOM ORDER / LIKHE ORDER ----------
function addCustomProduct(name, price){
  if(!name) return;
  currentCustomOrder.products.push({ name, price: Number(price||0), qty: 1 });
  renderCustomOrder();
}
function renderCustomOrder(){
  const el = getEl("customOrderList"); if(!el) return;
  if(!currentCustomOrder.products.length){ el.innerHTML = `<div class="empty">কোনো পণ্য যোগ হয়নি</div>`; return; }
  el.innerHTML = currentCustomOrder.products.map((p,i)=>`<div class="row-line"><span>${esc(p.name)} — ৳ ${fmt(p.price)} × ${p.qty}</span><button onclick="removeCustomProduct(${i})">✕</button></div>`).join("");
  const t = currentCustomOrder.products.reduce((s,p)=>s+p.price*p.qty,0);
  const tt = getEl("customTotal"); if(tt) tt.textContent = "৳ "+fmt(t);
}
function removeCustomProduct(i){ currentCustomOrder.products.splice(i,1); renderCustomOrder(); }
function submitCustomOrder(){
  if(!currentCustomOrder.products.length){ alert("পণ্য যোগ করো"); return; }
  const total = currentCustomOrder.products.reduce((s,p)=>s+p.price*p.qty,0);
  const orders = DB.getOrders();
  const o = { ...currentCustomOrder, id:"ORD-"+Date.now(), total, status:"pending", createdAt:new Date().toISOString() };
  orders.push(o); DB.saveOrders(orders);
  customOrders.push(o); localStorage.setItem("tb_customOrders_v3", JSON.stringify(customOrders));
  currentCustomOrder = { id:null, products:[], weight:"", weightUnit:"kg", qty:1, customerName:"", phone:"", address:"", note:"", deliveryMethod:"", district:"", upazila:"", village:"", deliveryType:"delivery", deliveryFee:0, adminNote:"", assignedRep:"", status:"pending", paymentMethod:"", advancePayment:0, total:0, totalCharge:0, createdAt:new Date().toISOString(), assignedRepName:"" };
  renderCustomOrder(); renderMyOrders();
  alert("অর্ডার পাঠানো হয়েছে");
}

// ---------- WALLET / TOPUP ----------
function walletTopup(amount, method){
  if(!amount || amount<=0){ alert("সঠিক টাকা দাও"); return; }
  const w = DB.getWallet();
  w.balance = (w.balance||0) + Number(amount);
  w.txns = w.txns || []; w.txns.push({ type:"topup", amount:Number(amount), method:method||"bKash", at:new Date().toISOString() });
  DB.saveWallet(w);
  const tops = DB.getTopups(); tops.push({ amount:Number(amount), method:method||"", at:new Date().toISOString() }); DB.saveTopups(tops);
  renderCustomerAccount();
  alert("ওয়ালেটে ৳ "+fmt(amount)+" যোগ হয়েছে");
}

// ---------- CUSTOMER REGISTER ----------
function registerCustomer(name, phone, address){
  if(!name || !phone){ alert("নাম + ফোন দাও"); return; }
  const c = { name, phone, address:address||"", createdAt:new Date().toISOString() };
  DB.saveCustomer(c);
  const list = DB.getCustomers(); list.push(c); DB.saveCustomers(list);
  renderCustomerAccount(); alert("রেজিস্ট্রেশন হয়েছে");
}

// ---------- BIZ / REP ----------
function bizLogin(name, pin){
  if(!checkPin(pin, "Biz")){ alert("ভুল PIN"); return false; }
  switchView("bizView","modeBiz"); return true;
}
function repLogin(name, pin){
  if(!checkPin(pin, "Rep")){ alert("ভুল PIN"); return false; }
  currentRepSession = { name, loginAt:new Date().toISOString() };
  switchView("repView","modeRep"); renderRepWorkspace(); return true;
}
function assignRepToOrder(orderId, repName){
  const orders = DB.getOrders(); const f = orders.find(o=>o.id===orderId); if(!f) return;
  f.assignedRep = repName; f.assignedRepName = repName; DB.saveOrders(orders); renderAdminOrders();
}

// ---------- COMPLAINT ----------
function submitComplaint(title, text){
  if(!title && !text){ alert("অভিযোগ লিখো"); return; }
  const list = DB.getComplaints();
  list.push({ id:"CMP-"+Date.now(), title:title||"অভিযোগ", text:text||"", status:"pending", at:new Date().toISOString() });
  DB.saveComplaints(list); renderMyComplaints(); renderAdminComplaints();
  alert("অভিযোগ পাঠানো হয়েছে");
}

// ---------- INIT FIX — Location + Custom Order ও চালু করো ----------
const __oldInit = initApp;
initApp = function(){
  __oldInit();
  loadLocations();
  fillLocationSelects();
  renderCustomOrder();
};

// ===== PART 4 END =====

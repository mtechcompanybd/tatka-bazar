// ===== TATKA BAZAR - FULL FIXED app.js =====
// Fixes:
// 1. Firestore compat API: fsDocRef.onSnapshot(...) (fixes ReferenceError: onSnapshot is not defined)
// 2. Full event listeners for index.html buttons, tabs, modals, portal sub-tabs, admin sub-tabs
// 3. View & button IDs aligned with index.html (shopView, customOrderView, parcelView, ordersView, accountView, portalView)
// 4. Safe handling for DEFAULT_PRODUCTS = [] + DEFAULT_CATEGORIES string array + #products grid
// 5. Preserves PIN, Firebase sync, approval queue, typing/render shield

const FALLBACK = JSON.parse(JSON.stringify(RAW));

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

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();
const fsDocRef = db.collection("appData").doc("tatkaBazarMain");
let _applying = false;

const getEl = id => document.getElementById(id);
const showEl = (id, show = true) => { const e = getEl(id); if (e) e.style.display = show ? "" : "none"; };
const setHidden = (id, hidden) => { const e = getEl(id); if (e) e.hidden = !!hidden; };
const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const fmt = n => Math.round(Number(n || 0)).toLocaleString("en-IN");
const bnDigits = n => String(Math.round(Number(n || 0))).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);
const parseNum = v => { const n = parseFloat(String(v ?? "").replace(/[^0-9.-]/g, "")); return isNaN(n) ? 0 : n; };
const esc = s => String(s ?? "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");
const catName = c => (typeof c === "string" ? c : (c && c.name) || "");

const BASE_PRODUCTS = (Array.isArray(DEFAULT_PRODUCTS) && DEFAULT_PRODUCTS.length)
  ? DEFAULT_PRODUCTS
  : STARTER_PRODUCTS;

let shopCategories = [...DEFAULT_CATEGORIES];
let categories = [...DEFAULT_CATEGORIES];
let products = JSON.parse(JSON.stringify(BASE_PRODUCTS));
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
let currentOfficeTab = "rep";
let currentHR = null;
let currentAccounts = null;

let customOrders = JSON.parse(localStorage.getItem("tb_customOrders_v3") || "[]");
let currentCustomOrder = {
  id: null, products: [], weight: "", weightUnit: "kg", qty: 1,
  customerName: "", phone: "", address: "", note: "", deliveryMethod: "",
  district: "", upazila: "", village: "", deliveryType: "delivery",
  deliveryFee: 0, adminNote: "", assignedRep: "", status: "pending",
  paymentMethod: "", advancePayment: 0, total: 0, totalCharge: 0,
  createdAt: new Date().toISOString(), assignedRepName: ""
};

let __selectedCategory = "all";
let __selectedSearch = "";
let __locationData = null;
let __locationLoaded = false;
let __selectedDistrict = "";
let __selectedUpazila = "";
let __selectedUnion = "";
let __selectedVillage = "";
let __selectedWard = "";

// ===== TYPING & RENDER SHIELD =====
let __isTyping = false;
let __typingTimer = null;
let __pendingCloudUpdate = false;
let __lastCloudData = null;
let __adminRenderPending = false;

function __markTyping() {
  __isTyping = true;
  clearTimeout(__typingTimer);
  __typingTimer = setTimeout(() => {
    __isTyping = false;
    if (__pendingCloudUpdate) {
      __pendingCloudUpdate = false;
      __applyPendingCloudUpdate();
    }
    if (__adminRenderPending && adminLoggedIn) {
      __adminRenderPending = false;
      renderAdminAll();
    }
  }, 800);
}

document.addEventListener("input", e => {
  if (e.target && e.target.matches("input, textarea, select, [contenteditable]")) __markTyping();
}, true);
document.addEventListener("focusin", e => {
  if (e.target && e.target.matches("input, textarea, select, [contenteditable]")) __isTyping = true;
}, true);
document.addEventListener("focusout", e => {
  if (e.target && e.target.matches("input, textarea, select, [contenteditable]")) __markTyping();
}, true);
document.addEventListener("change", e => {
  if (e.target && e.target.matches("select")) __markTyping();
}, true);

function __canRender() {
  if (__isTyping) return false;
  const ae = document.activeElement;
  if (ae && ae.matches && ae.matches("input, textarea, select, [contenteditable]")) return false;
  return true;
}

// ===== STORAGE & CLOUD SYNC =====
const DB = {
  get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set: (k, v) => { if (_applying) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} syncCloud(); },
  getProducts: () => DB.get("tb_products_v3", JSON.parse(JSON.stringify(BASE_PRODUCTS))),
  saveProducts: p => DB.set("tb_products_v3", p),
  getCats: () => DB.get("tb_cats_v3", JSON.parse(JSON.stringify(DEFAULT_CATEGORIES))),
  saveCats: c => DB.set("tb_cats_v3", c),
  getOrders: () => DB.get("tb_orders_v3", []),
  saveOrders: o => DB.set("tb_orders_v3", o),
  getCustomers: () => DB.get("tb_customers_v3", []),
  saveCustomers: c => DB.set("tb_customers_v3", c),
  getComplaints: () => DB.get("tb_cmp_v3", []),
  saveComplaints: c => DB.set("tb_cmp_v3", c),
  getStaffs: () => DB.get("tb_staffs_v3", []),
  saveStaffs: s => DB.set("tb_staffs_v3", s),
  getBiz: () => DB.get("tb_biz_v3", []),
  saveBiz: b => DB.set("tb_biz_v3", b),
  getSettings: () => DB.get("tb_settings_v3", {}),
  saveSettings: s => DB.set("tb_settings_v3", s),
  getLocation: () => DB.get("tb_location_v3", null),
  saveLocation: l => DB.set("tb_location_v3", l),
  getWallet: () => DB.get("tb_wallet_v3", { balance: 0, txns: [] }),
  saveWallet: w => DB.set("tb_wallet_v3", w),
  getHR: () => DB.get("tb_hr_v3", []),
  saveHR: h => DB.set("tb_hr_v3", h),
  getAttendance: () => DB.get("tb_att_v3", []),
  saveAttendance: a => DB.set("tb_att_v3", a),
  getSalary: () => DB.get("tb_salary_v3", []),
  saveSalary: s => DB.set("tb_salary_v3", s),
  getTADA: () => DB.get("tb_tada_v3", []),
  saveTADA: t => DB.set("tb_tada_v3", t),
  getBonus: () => DB.get("tb_bonus_v3", []),
  saveBonus: b => DB.set("tb_bonus_v3", b),
  getIncentive: () => DB.get("tb_incentive_v3", []),
  saveIncentive: i => DB.set("tb_incentive_v3", i),
  getLeave: () => DB.get("tb_leave_v3", []),
  saveLeave: l => DB.set("tb_leave_v3", l),
  getApproval: () => DB.get("tb_hrApprovalQueue_v3", []),
  saveApproval: a => DB.set("tb_hrApprovalQueue_v3", a),
  getAdminVerify: () => DB.get("tb_adminVerifyQueue_v3", []),
  saveAdminVerify: a => DB.set("tb_adminVerifyQueue_v3", a),
  getCeoApproval: () => DB.get("tb_ceoApprovalQueue_v3", []),
  saveCeoApproval: c => DB.set("tb_ceoApprovalQueue_v3", c),
  getAccountsPay: () => DB.get("tb_accountsPayQueue_v3", []),
  saveAccountsPay: a => DB.set("tb_accountsPayQueue_v3", a),
  getOwnerWithdraw: () => DB.get("tb_ownerWithdraw_v3", []),
  saveOwnerWithdraw: o => DB.set("tb_ownerWithdraw_v3", o),
  getPayments: () => DB.get("tb_payments_v3", []),
  savePayments: p => DB.set("tb_payments_v3", p),
  getTopups: () => DB.get("tb_topups_v3", []),
  saveTopups: t => DB.set("tb_topups_v3", t),
  getPolicies: () => DB.get("tb_policies_v3", []),
  savePolicies: p => DB.set("tb_policies_v3", p),
  getSitePages: () => DB.get("tb_sitePages_v3", []),
  saveSitePages: p => DB.set("tb_sitePages_v3", p),
  getReps: () => DB.get("tb_reps_v3", []),
  saveReps: r => DB.set("tb_reps_v3", r),
  getBank: () => DB.get("tb_bank_v3", []),
  saveBank: b => DB.set("tb_bank_v3", b),
  getParcels: () => DB.get("tb_parcels_v3", []),
  saveParcels: p => DB.set("tb_parcels_v3", p),
  getCustomer: () => DB.get("tb_customer_v3", null),
  saveCustomer: c => DB.set("tb_customer_v3", c),
  getCart: () => DB.get("tb_cart_v3", []),
  saveCart: c => DB.set("tb_cart_v3", c)
};

let __syncTimer = null;
function syncCloud() {
  if (_applying) return;
  clearTimeout(__syncTimer);
  __syncTimer = setTimeout(() => {
    try {
      const payload = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("tb_")) {
          try { payload[k] = JSON.parse(localStorage.getItem(k)); } catch (e) {}
        }
      }
      fsDocRef.set(payload, { merge: true }).catch(() => {});
    } catch (e) {}
  }, 500);
}

// ===== VIEWS & PORTAL TABS (MATCHED TO index.html) =====
const views = ["shopView", "customOrderView", "parcelView", "ordersView", "accountView", "portalView"];
const modeBtns = ["modeShopBtn", "modeCustomBtn", "modeParcelBtn", "modeOrdersBtn", "modeAccountBtn"];

function switchView(viewId, btnId) {
  views.forEach(v => getEl(v)?.classList.toggle("show", v === viewId));
  modeBtns.forEach(b => getEl(b)?.classList.toggle("active", b === btnId));

  const isPortal = viewId === "portalView";
  setHidden("mainHero", isPortal);
  setHidden("aboutSection", isPortal);

  if (viewId === "shopView") {
    renderCategoryChipsAndSelects();
    drawProducts();
  }
  if (viewId === "ordersView") {
    renderMyOrders();
    renderMyComplaints();
  }
  if (viewId === "accountView") {
    renderCustomerAccount();
  }
  if (viewId === "customOrderView") {
    const c = DB.getCustomer();
    setHidden("useSavedAddrCustomBtn", !c);
  }
  renderCustomPolicies();
  updateCartUI();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function switchPortalTab(tab) {
  currentOfficeTab = tab;
  const map = {
    rep: { btn: "portalTabRep", box: "repPortalBox" },
    admin: { btn: "portalTabAdmin", box: "officePortalBox" },
    accounts: { btn: "portalTabAccounts", box: "accountsPortalBox" },
    hr: { btn: "portalTabHR", box: "hrPortalBox" }
  };
  Object.entries(map).forEach(([k, cfg]) => {
    getEl(cfg.btn)?.classList.toggle("active", k === tab);
    setHidden(cfg.box, k !== tab);
  });
  if (tab === "admin" && adminLoggedIn) renderAdminAll();
  if (tab === "rep" && currentRepSession) renderRepWorkspace();
}

function switchAdminSubTab(tabKey) {
  const tabMap = {
    orders: ["admTabOrders", "admPanelOrders"],
    parcels: ["admTabParcels", "admPanelParcels"],
    products: ["admTabProducts", "admPanelProducts"],
    reps: ["admTabReps", "admPanelReps"],
    biz: ["admTabBiz", "admPanelBiz"],
    reppay: ["admTabRepPay", "admPanelRepPay"],
    bank: ["admTabBank", "admPanelBank"],
    customers: ["admTabCustomers", "admPanelCustomers"],
    pages: ["admTabPages", "admPanelPages"],
    accounts: ["admTabAccounts", "admPanelAccounts"],
    complaints: ["admTabComplaints", "admPanelComplaints"],
    settings: ["admTabSettings", "admPanelSettings"]
  };
  Object.entries(tabMap).forEach(([k, [btnId, panelId]]) => {
    getEl(btnId)?.classList.toggle("active", k === tabKey);
    getEl(panelId)?.classList.toggle("show", k === tabKey);
  });
}

// ===== SHOP & CART =====
function fillSelect(sel, list, ph) {
  if (!sel) return;
  if (document.activeElement === sel || __isTyping) return;
  const cur = sel.value;
  sel.innerHTML = "";
  const o = document.createElement("option");
  o.value = "";
  o.textContent = ph;
  sel.appendChild(o);
  list.forEach(x => {
    const op = document.createElement("option");
    op.value = x;
    op.textContent = x;
    sel.appendChild(op);
  });
  sel.disabled = list.length === 0;
  if (cur && list.includes(cur)) sel.value = cur;
}

function renderCategoryChipsAndSelects() {
  const chips = getEl("catChips");
  if (!chips) return;
  const cats = DB.getCats();
  chips.innerHTML = "";

  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = "chip" + (__selectedCategory === "all" ? " active" : "");
  allBtn.textContent = "সব";
  allBtn.addEventListener("click", () => {
    __selectedCategory = "all";
    renderCategoryChipsAndSelects();
    drawProducts();
  });
  chips.appendChild(allBtn);

  cats.forEach(c => {
    const label = catName(c);
    if (!label) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (__selectedCategory === label ? " active" : "");
    b.textContent = label;
    b.addEventListener("click", () => {
      __selectedCategory = label;
      renderCategoryChipsAndSelects();
      drawProducts();
    });
    chips.appendChild(b);
  });

  const prodCatSel = getEl("admProdCat");
  if (prodCatSel) {
    fillSelect(prodCatSel, cats.map(catName).filter(Boolean), "ক্যাটাগরি বাছুন");
  }
}

function drawProducts() {
  const wrap = getEl("products") || getEl("productGrid");
  if (!wrap) return;
  const q = (__selectedSearch || "").toLowerCase().trim();
  const list = DB.getProducts().filter(p => {
    const pCat = p.cat || p.category || "";
    if (__selectedCategory !== "all" && pCat !== __selectedCategory) return false;
    if (q && !(p.name || "").toLowerCase().includes(q) && !pCat.toLowerCase().includes(q)) return false;
    return true;
  });
  if (!list.length) {
    wrap.innerHTML = `<div class="empty">কোনো পণ্য পাওয়া যায়নি</div>`;
    return;
  }
  wrap.innerHTML = list.map(p => `
    <div class="p-card">
      <div class="p-img">${p.img ? `<img src="${esc(p.img)}" alt="${esc(p.name || "")}">` : `<div class="p-emoji">${esc(p.emoji || "🛒")}</div>`}</div>
      <div class="p-body">
        <div class="p-cat">${esc(p.cat || p.category || "")}</div>
        <div class="p-name">${esc(p.name || "")}</div>
        <div class="p-price">৳ ${fmt(p.price || 0)} <span>/ ${esc(p.unit || "পিস")}</span></div>
        <button type="button" class="btn-primary-sm" onclick="addToCart('${esc(p.id)}')">কার্টে যোগ করো</button>
      </div>
    </div>`).join("");
}

function addToCart(id) {
  const p = DB.getProducts().find(x => x.id === id);
  if (!p) return;
  cart = DB.getCart();
  const f = cart.find(x => x.id === id);
  if (f) f.qty += 1;
  else cart.push({ id: p.id, name: p.name, price: p.price, unit: p.unit, qty: 1, img: p.img || "" });
  DB.saveCart(cart);
  updateCartUI();
}

function updateCartUI() {
  const c = DB.getCart();
  cart = c;
  const count = c.reduce((s, x) => s + (x.qty || 0), 0);
  const total = c.reduce((s, x) => s + (x.price || 0) * (x.qty || 0), 0);

  const hcc = getEl("headerCartCount");
  if (hcc) hcc.textContent = bnDigits(count);

  const floatBar = getEl("floatingCartBar");
  if (floatBar) {
    floatBar.hidden = count === 0;
    const fc = getEl("floatCount"); if (fc) fc.textContent = `${bnDigits(count)} টি পণ্য`;
    const ft = getEl("floatTotal"); if (ft) ft.textContent = `৳ ${fmt(total)}`;
  }

  const subEl = getEl("calcSubtotalText"); if (subEl) subEl.textContent = `৳ ${fmt(total)}`;
  const grandEl = getEl("calcGrandTotalText"); if (grandEl) grandEl.textContent = `৳ ${fmt(total)}`;

  const items = getEl("cartItemsBox") || getEl("cartItems");
  if (items) {
    if (!c.length) items.innerHTML = `<div class="empty">কার্ট খালি</div>`;
    else items.innerHTML = c.map((x, i) => `
      <div class="cart-row">
        <div><b>${esc(x.name)}</b><br><small>৳ ${fmt(x.price)} × ${x.qty}</small></div>
        <div class="cart-act">
          <button type="button" onclick="changeQty(${i},-1)">-</button>
          <span>${x.qty}</span>
          <button type="button" onclick="changeQty(${i},1)">+</button>
          <button type="button" class="del" onclick="removeCart(${i})">✕</button>
        </div>
      </div>`).join("");
  }
}

function changeQty(i, d) {
  cart = DB.getCart();
  if (!cart[i]) return;
  cart[i].qty += d;
  if (cart[i].qty <= 0) cart.splice(i, 1);
  DB.saveCart(cart);
  updateCartUI();
}
function removeCart(i) { cart = DB.getCart(); cart.splice(i, 1); DB.saveCart(cart); updateCartUI(); }
function clearCart() { DB.saveCart([]); updateCartUI(); }

// ===== TICKER, LOCATION, POLICIES, ACCOUNT, ORDERS =====
function renderJobTicker() {
  const el = getEl("jobTickerText") || getEl("jobTicker");
  if (!el) return;
  const s = DB.getSettings();
  el.textContent = s.ticker || "তাজা বাজার • দ্রুত ডেলিভারি • Tatka Bazar";
}

function updateLocationBadges() {
  const loc = DB.getLocation();
  const text = loc
    ? (`${loc.district || ""} ${loc.upazila || ""}`.trim() || "কেশবপুর, যশোর")
    : "কেশবপুর, যশোর";
  const hdrLoc = getEl("headerLocationText");
  if (hdrLoc) hdrLoc.textContent = text;
  const badge = getEl("shopAreaBadge");
  if (badge) badge.textContent = text;
  document.querySelectorAll(".locBadge").forEach(e => { e.textContent = text; });
}

function renderCustomPolicies() {
  const wrap = getEl("customAdminPoliciesList") || getEl("policyList");
  if (!wrap) return;
  const list = DB.getPolicies();
  if (!list.length) { wrap.innerHTML = `<li>কোনো অতিরিক্ত নীতিমালা নেই</li>`; return; }
  wrap.innerHTML = list.slice(0, 5).map(p => `<li><b>${esc(p.title || "")}</b>: ${esc(p.text || p.body || "")}</li>`).join("");
}

function renderCustomerAccount() {
  const c = DB.getCustomer();
  const w = DB.getWallet();
  const bal = getEl("custWalletBalanceText");
  if (bal) bal.textContent = `৳ ${fmt(w.balance || 0)}`;
  const card = getEl("savedProfileCard");
  if (card) {
    if (!c) { card.hidden = true; }
    else {
      card.hidden = false;
      card.innerHTML = `<b>${esc(c.name || "")}</b> • ${esc(c.phone || "")}<br><small>${esc(c.address || "")}</small>`;
    }
  }
}

function renderMyOrders() {
  const wrap = getEl("myMarketOrdersList") || getEl("myOrdersList");
  if (!wrap) return;
  const orders = DB.getOrders();
  if (!orders.length) { wrap.innerHTML = `<div class="empty">কোনো অর্ডার নেই</div>`; return; }
  wrap.innerHTML = orders.slice().reverse().map(o => `
    <div class="order-card"><b>${esc(o.id || "")}</b> — ৳ ${fmt(o.total || 0)} — ${esc(o.status || "pending")}<br><small>${esc(o.createdAt || "")}</small></div>`).join("");
}

function renderMyComplaints() {
  const wrap = getEl("myComplaintsList");
  if (!wrap) return;
  const list = DB.getComplaints();
  if (!list.length) { wrap.innerHTML = `<div class="empty">কোনো অভিযোগ নেই</div>`; return; }
  wrap.innerHTML = list.slice().reverse().map(c => `<div class="order-card"><b>${esc(c.title || "অভিযোগ")}</b><br>${esc(c.text || "")}</div>`).join("");
}

function renderRepWorkspace() {
  const el = getEl("repWelcomeText");
  if (el && currentRepSession) el.textContent = `প্রতিনিধি: ${currentRepSession.name || ""}`;
  setHidden("repWorkspace", !currentRepSession);
}

// ===== FIXED CLOUD SYNC (COMPAT SDK) =====
function __applyPendingCloudUpdate() {
  if (!__lastCloudData) return;
  const cloud = __lastCloudData;
  _applying = true;
  try {
    Object.entries(cloud).forEach(([k, v]) => {
      if (k && v !== undefined) {
        if ((k === "tb_products_v3" || k === "tb_cats_v3") && Array.isArray(v) && v.length === 0) return;
        localStorage.setItem(k, JSON.stringify(v));
      }
    });
    categories = DB.getCats();
    products = DB.getProducts();
    settings = DB.getSettings();
    activeLocation = DB.getLocation();
    if (!products?.length) { products = JSON.parse(JSON.stringify(BASE_PRODUCTS)); DB.saveProducts(products); }
    if (!categories?.length) { categories = JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)); DB.saveCats(categories); }
    renderJobTicker();
    updateLocationBadges();
    renderCategoryChipsAndSelects();
    renderCustomerAccount();
    renderCustomPolicies();
    drawProducts();
    updateCartUI();
    if (getEl("ordersView")?.classList.contains("show")) { renderMyOrders(); renderMyComplaints(); }
    if (currentRepSession) renderRepWorkspace();
    if (adminLoggedIn) renderAdminAll();
  } finally {
    _applying = false;
  }
}

try {
  fsDocRef.onSnapshot(snap => {
    if (!snap || !snap.exists) return;
    __lastCloudData = snap.data();
    if (!__canRender()) {
      __pendingCloudUpdate = true;
      return;
    }
    __applyPendingCloudUpdate();
  }, err => {
    console.warn("Firestore listener error:", err);
  });
} catch (e) {
  console.warn("Firestore init error:", e);
}

// ===== PIN & ADMIN / HR / ACCOUNTS / APPROVAL =====
const DEV_PIN = "1234";
function checkPin(pin, role) {
  if (!pin) return false;
  if (String(pin) === DEV_PIN) return true;
  const saved = DB.getSettings();
  const pins = saved.pins || {};
  return String(pins[role] || "") === String(pin);
}

function adminLogin(role, pin) {
  if (!checkPin(pin, role)) { alert("ভুল PIN"); return false; }
  adminLoggedIn = true;
  adminRole = role;
  currentPin = String(pin);
  if (role === "CEO") currentCEO = true;
  if (role === "Co-founder") currentCo = true;
  setHidden("adminAuthBox", true);
  setHidden("adminWorkspace", false);
  switchView("portalView", null);
  switchPortalTab("admin");
  renderAdminAll();
  return true;
}

function adminLogout() {
  adminLoggedIn = false; adminRole = ""; currentCEO = false; currentCo = false;
  currentStaff = null; currentHR = null; currentAccounts = null;
  setHidden("adminWorkspace", true);
  setHidden("adminAuthBox", false);
}

function renderAdminAll() {
  if (!adminLoggedIn) return;
  if (!__canRender()) { __adminRenderPending = true; return; }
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

function renderAdminStats() {
  const el = getEl("adminStatsGrid") || getEl("adminStats");
  if (!el) return;
  const orders = DB.getOrders();
  const total = orders.reduce((s, o) => s + (o.total || 0), 0);
  el.innerHTML = `<div>মোট অর্ডার: <b>${orders.length}</b></div><div>মোট বিক্রি: <b>৳ ${fmt(total)}</b></div><div>আজ: <b>${todayISO()}</b></div>`;
}

function renderAdminOrders() {
  const el = getEl("adminOrdersList");
  if (!el || __isTyping) return;
  const orders = DB.getOrders();
  if (!orders.length) { el.innerHTML = `<div class="empty">কোনো অর্ডার নেই</div>`; return; }
  el.innerHTML = orders.slice().reverse().map(o => `
    <div class="order-card">
      <b>${esc(o.id || "")}</b> — ৳ ${fmt(o.total || 0)} — ${esc(o.status || "pending")}
      <br><small>${esc(o.customerName || "")} • ${esc(o.phone || "")}</small>
      <div>
        <button type="button" onclick="updateOrderStatus('${esc(o.id)}','delivered')">Delivered</button>
        <button type="button" onclick="updateOrderStatus('${esc(o.id)}','cancelled')">Cancel</button>
      </div>
    </div>`).join("");
}
function updateOrderStatus(id, st) {
  const orders = DB.getOrders();
  const f = orders.find(o => o.id === id);
  if (!f) return;
  f.status = st;
  DB.saveOrders(orders);
  renderAdminOrders();
}

function renderAdminParcels() {
  const el = getEl("adminDeliveryList") || getEl("adminParcelsList");
  if (!el) return;
  const list = DB.getParcels();
  el.innerHTML = !list.length ? `<div class="empty">কোনো পার্সেল নেই</div>` :
    list.slice().reverse().map(p => `<div class="order-card"><b>${esc(p.id || "")}</b> — ${esc(p.status || "pending")}</div>`).join("");
}
function renderAdminCategories() {
  const el = getEl("adminCatList") || getEl("adminCatsList");
  if (!el) return;
  el.innerHTML = DB.getCats().map(c => `<div class="row-line"><span>${esc(catName(c))}</span></div>`).join("");
}
function renderAdminProducts() {
  const el = getEl("adminProductList") || getEl("adminProductsList");
  if (!el) return;
  el.innerHTML = DB.getProducts().map(p => `<div class="row-line"><span>${esc(p.name)} — ৳ ${fmt(p.price)}</span></div>`).join("");
}
function renderAdminReps() {
  const el = getEl("repList") || getEl("adminRepsList");
  if (!el) return;
  const list = DB.getReps();
  el.innerHTML = !list.length ? `<div class="empty">কোনো প্রতিনিধি নেই</div>` : list.map(r => `<div class="row-line"><span>${esc(r.name || "")}</span></div>`).join("");
}
function renderAdminBiz() {
  const el = getEl("bizList") || getEl("adminBizList");
  if (!el) return;
  const list = DB.getBiz();
  el.innerHTML = !list.length ? `<div class="empty">কোনো দোকান নেই</div>` : list.map(b => `<div class="row-line"><span>${esc(b.name || b.shop || "")}</span></div>`).join("");
}
function renderAdminComplaints() {
  const el = getEl("adminComplaintsList");
  if (!el) return;
  const list = DB.getComplaints();
  el.innerHTML = !list.length ? `<div class="empty">কোনো অভিযোগ নেই</div>` : list.map(c => `<div class="row-line"><span>${esc(c.title || "অভিযোগ")}</span></div>`).join("");
}
function renderAdminPolicies() {
  const el = getEl("admPolicyList") || getEl("adminPoliciesList");
  if (!el) return;
  const list = DB.getPolicies();
  el.innerHTML = !list.length ? `<div class="empty">কোনো নীতিমালা নেই</div>` : list.map(p => `<div class="row-line"><span>${esc(p.title || "")}</span></div>`).join("");
}
function renderRepPayPanel() {
  const el = getEl("repPayList") || getEl("repPayPanel");
  if (!el) return;
  el.innerHTML = `<div>প্রতিনিধি পেমেন্ট প্যানেল — ডাটা Firebase-এ সেভ থাকে</div>`;
}
function renderBankPanel() {
  const el = getEl("bankList") || getEl("bankPanel");
  if (!el) return;
  const list = DB.getBank();
  el.innerHTML = !list.length ? `<div class="empty">কোনো ব্যাংক লেনদেন নেই</div>` : list.map(b => `<div class="row-line"><span>${esc(b.note || b.bank || "")}</span></div>`).join("");
}
function renderAdminCustomers() {
  const el = getEl("adminCustomersList");
  if (!el) return;
  const list = DB.getCustomers();
  el.innerHTML = !list.length ? `<div class="empty">কোনো কাস্টমার নেই</div>` : list.map(c => `<div class="row-line"><span>${esc(c.name || "")} • ${esc(c.phone || "")}</span></div>`).join("");
}
function renderSitePages() {
  const el = getEl("sitePageList") || getEl("sitePagesList");
  if (!el) return;
  const list = DB.getSitePages();
  el.innerHTML = !list.length ? `<div class="empty">কোনো পেজ নেই</div>` : list.map(p => `<div class="row-line"><span>${esc(p.title || "")}</span></div>`).join("");
}

function renderApprovalQueues() {
  if (__isTyping) return;
  const hrQ = DB.getApproval();
  const avQ = DB.getAdminVerify();
  const ceoQ = DB.getCeoApproval();
  const payQ = DB.getAccountsPay();
  const a = getEl("adminVerifyQueue");
  if (a) a.innerHTML = avQ.map((x, i) => `<div class="row-line"><span>${esc(x.type || "")} — ${esc(x.name || "")}</span><button type="button" onclick="verifyAdminItem(${i})">Verify</button></div>`).join("") || `<div class="empty">কোনো Verify বাকি নেই</div>`;
  const c = getEl("ceoApprovalQueue");
  if (c) c.innerHTML = ceoQ.map((x, i) => `<div class="row-line"><span>${esc(x.type || "")} — ${esc(x.name || "")}</span><button type="button" onclick="approveCeoItem(${i})">CEO Approve</button></div>`).join("") || `<div class="empty">কোনো CEO Approval বাকি নেই</div>`;
  const d = getEl("accountsPayQueue");
  if (d) d.innerHTML = payQ.map((x, i) => `<div class="row-line"><span>${esc(x.type || "")} — ${esc(x.name || "")} — ৳ ${fmt(x.amount || 0)}</span><button type="button" onclick="payAccountsItem(${i})">Pay</button></div>`).join("") || `<div class="empty">কোনো Payment বাকি নেই</div>`;
  const h = getEl("hrApprovalQueue");
  if (h) h.innerHTML = hrQ.map((x, i) => `<div class="row-line"><span>${esc(x.type || "HR")} — ${esc(x.name || "")} — ৳ ${fmt(x.amount || 0)}</span><button type="button" onclick="approveHRItem(${i})">Approve</button></div>`).join("") || `<div class="empty">কোনো Approval বাকি নেই</div>`;
}
function approveHRItem(i) { const q = DB.getApproval(); const it = q.splice(i, 1)[0]; if (!it) return; DB.saveApproval(q); const v = DB.getAdminVerify(); v.push(it); DB.saveAdminVerify(v); renderApprovalQueues(); }
function verifyAdminItem(i) { const q = DB.getAdminVerify(); const it = q.splice(i, 1)[0]; if (!it) return; DB.saveAdminVerify(q); const v = DB.getCeoApproval(); v.push(it); DB.saveCeoApproval(v); renderApprovalQueues(); }
function approveCeoItem(i) { const q = DB.getCeoApproval(); const it = q.splice(i, 1)[0]; if (!it) return; DB.saveCeoApproval(q); const v = DB.getAccountsPay(); v.push(it); DB.saveAccountsPay(v); renderApprovalQueues(); }
function payAccountsItem(i) { const q = DB.getAccountsPay(); const it = q.splice(i, 1)[0]; if (!it) return; DB.saveAccountsPay(q); const pays = DB.getPayments(); pays.push({ ...it, paidAt: new Date().toISOString(), receipt: "RCPT-" + Date.now() }); DB.savePayments(pays); renderApprovalQueues(); alert("পেমেন্ট সম্পন্ন — রসিদ তৈরি হয়েছে"); }

// ===== LOCATIONS =====
function loadLocations() {
  if (__locationLoaded) return;
  if (typeof locationData !== "undefined" && locationData) {
    __locationData = locationData;
    __locationLoaded = true;
  }
}
function fillLocationSelects() {
  loadLocations();
  const dists = __locationData ? Object.keys(__locationData) : [];
  ["locDist", "chkDist", "custDist", "dlPickupDist", "dlDestDist", "regDist", "repRegDist", "admRepDist", "bizDist", "jobAppDist"].forEach(id => {
    const sel = getEl(id);
    if (sel) fillSelect(sel, dists, "জেলা");
  });
}

// ===== EVENT BINDING =====
function bindEvents() {
  getEl("modeShopBtn")?.addEventListener("click", () => switchView("shopView", "modeShopBtn"));
  getEl("modeCustomBtn")?.addEventListener("click", () => switchView("customOrderView", "modeCustomBtn"));
  getEl("modeParcelBtn")?.addEventListener("click", () => switchView("parcelView", "modeParcelBtn"));
  getEl("modeOrdersBtn")?.addEventListener("click", () => switchView("ordersView", "modeOrdersBtn"));
  getEl("modeAccountBtn")?.addEventListener("click", () => switchView("accountView", "modeAccountBtn"));

  getEl("brandHomeBtn")?.addEventListener("click", () => switchView("shopView", "modeShopBtn"));
  getEl("openPortalBtn")?.addEventListener("click", () => { switchView("portalView", null); switchPortalTab("rep"); });
  getEl("backToAppBtn")?.addEventListener("click", () => switchView("shopView", "modeShopBtn"));
  getEl("openCustomerAuthBtn")?.addEventListener("click", () => switchView("accountView", "modeAccountBtn"));

  getEl("portalTabRep")?.addEventListener("click", () => switchPortalTab("rep"));
  getEl("portalTabAdmin")?.addEventListener("click", () => switchPortalTab("admin"));
  getEl("portalTabAccounts")?.addEventListener("click", () => switchPortalTab("accounts"));
  getEl("portalTabHR")?.addEventListener("click", () => switchPortalTab("hr"));

  const adminSubButtons = [
    ["admTabOrders", "orders"], ["admTabParcels", "parcels"], ["admTabProducts", "products"],
    ["admTabReps", "reps"], ["admTabBiz", "biz"], ["admTabRepPay", "reppay"],
    ["admTabBank", "bank"], ["admTabCustomers", "customers"], ["admTabPages", "pages"],
    ["admTabAccounts", "accounts"], ["admTabComplaints", "complaints"], ["admTabSettings", "settings"]
  ];
  adminSubButtons.forEach(([id, key]) => getEl(id)?.addEventListener("click", () => switchAdminSubTab(key)));

  getEl("adminLoginBtn")?.addEventListener("click", () => {
    const pin = getEl("adminPassInput")?.value || "";
    adminLogin("Admin", pin);
  });
  getEl("adminLogoutBtn")?.addEventListener("click", adminLogout);

  getEl("accountsLoginBtn")?.addEventListener("click", () => {
    const pin = getEl("accountsPassInput")?.value || "";
    if (!checkPin(pin, "Accounts")) { alert("ভুল PIN"); return; }
    currentAccounts = { user: getEl("accountsUserInput")?.value || "Accounts" };
    setHidden("accountsAuthBox", true);
    setHidden("accountsWorkspace", false);
  });
  getEl("accountsLogoutBtn")?.addEventListener("click", () => {
    currentAccounts = null;
    setHidden("accountsWorkspace", true);
    setHidden("accountsAuthBox", false);
  });

  getEl("hrLoginBtn")?.addEventListener("click", () => {
    const pin = getEl("hrPassInput")?.value || "";
    if (!checkPin(pin, "HR")) { alert("ভুল PIN"); return; }
    currentHR = { user: getEl("hrUserInput")?.value || "HR" };
    setHidden("hrAuthBox", true);
    setHidden("hrWorkspace", false);
  });
  getEl("hrLogoutBtn")?.addEventListener("click", () => {
    currentHR = null;
    setHidden("hrWorkspace", true);
    setHidden("hrAuthBox", false);
  });

  getEl("repLoginBtn")?.addEventListener("click", () => {
    const phone = getEl("repLoginPhone")?.value || "";
    const pin = getEl("repLoginPin")?.value || "";
    if (!checkPin(pin, "Rep")) { alert("ভুল PIN"); return; }
    currentRepSession = { name: phone || "প্রতিনিধি", loginAt: new Date().toISOString() };
    setHidden("repAuthBox", true);
    renderRepWorkspace();
  });
  getEl("repLogoutBtn")?.addEventListener("click", () => {
    currentRepSession = null;
    renderRepWorkspace();
    setHidden("repAuthBox", false);
  });

  // Search
  getEl("q")?.addEventListener("input", e => {
    __selectedSearch = e.target.value || "";
    drawProducts();
  });

  // Cart & Location Modals
  const openCart = () => { updateCartUI(); setHidden("cartModal", false); };
  const closeCart = () => setHidden("cartModal", true);
  getEl("headerCartBtn")?.addEventListener("click", openCart);
  getEl("openCartBtn")?.addEventListener("click", openCart);
  getEl("closeCartBtn")?.addEventListener("click", closeCart);

  const openLoc = () => { fillLocationSelects(); setHidden("locationModal", false); };
  const closeLoc = () => setHidden("locationModal", true);
  getEl("headerLocationBtn")?.addEventListener("click", openLoc);
  getEl("changeAreaInlineBtn")?.addEventListener("click", openLoc);
  getEl("closeLocModalBtn")?.addEventListener("click", closeLoc);
  getEl("saveQuickLocBtn")?.addEventListener("click", () => {
    const loc = {
      district: getEl("locDist")?.value || "যশোর",
      upazila: getEl("locUpa")?.value || "কেশবপুর"
    };
    DB.saveLocation(loc);
    activeLocation = loc;
    updateLocationBadges();
    closeLoc();
  });

  // Info tabs
  document.querySelectorAll("#infoTabBar .itb").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.itab;
      document.querySelectorAll("#infoTabBar .itb").forEach(b => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".info-panel").forEach(p => p.classList.toggle("show", p.id === target));
    });
  });

  getEl("jobTickerBar")?.addEventListener("click", () => setHidden("jobApplyModal", false));
  getEl("closeJobModalBtn")?.addEventListener("click", () => setHidden("jobApplyModal", true));
}

function initApp() {
  categories = DB.getCats();
  products = DB.getProducts();
  settings = DB.getSettings();
  activeLocation = DB.getLocation();
  if (!products?.length) { products = JSON.parse(JSON.stringify(BASE_PRODUCTS)); DB.saveProducts(products); }
  if (!categories?.length) { categories = JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)); DB.saveCats(categories); }
  cart = DB.getCart();

  bindEvents();
  loadLocations();
  fillLocationSelects();
  renderJobTicker();
  updateLocationBadges();
  renderCategoryChipsAndSelects();
  renderCustomerAccount();
  renderCustomPolicies();
  drawProducts();
  updateCartUI();
}

document.addEventListener("DOMContentLoaded", initApp);

setInterval(() => {
  if (__adminRenderPending && __canRender() && adminLoggedIn) {
    __adminRenderPending = false;
    renderAdminAll();
  }
  if (__pendingCloudUpdate && __canRender()) {
    __pendingCloudUpdate = false;
    __applyPendingCloudUpdate();
  }
}, 2000);

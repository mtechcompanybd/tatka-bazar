/* TATKA BAZAR - COMPLETE APP LOGIC | A Brand of M-Tech (Firebase-Ready) */

/* ========== ১. ইউটিলিটি ও বাংলা-ইংরেজি কনভার্টার ========== */
function toEnDigits(str) {
  const bn = "০১২৩৪৫৬৭৮৯";
  return String(str ?? "").replace(/[০-৯]/g, d => bn.indexOf(d));
}
function toBnDigits(str) {
  const bn = "০১২৩৪৫৬৭৮৯";
  return String(str ?? "").replace(/\d/g, d => bn[d]);
}
function normBn(str) {
  return String(str ?? "").normalize("NFC").replace(/য\u09BC/g, "য়").trim();
}
function money(n) { return "৳" + Number(n || 0).toLocaleString("bn-BD"); }
function weightBn(w) { return toBnDigits(Number(w || 0).toFixed(2)) + " কেজি"; }
function getEl(id) { return document.getElementById(id); }
function escapeHTML(v) {
  return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c]));
}
function isSafeImg(src) {
  return typeof src === "string" && (/^https?:\/\//i.test(src) || /^data:image\//i.test(src));
}
function cleanPhone(p) { return toEnDigits(p).replace(/[\s-]/g, ""); }
function validPhone(p) { return /^(?:\+?88)?01[3-9]\d{8}$/.test(cleanPhone(p)); }
function makeId(prefix) { return prefix + "-" + Date.now().toString().slice(-7); }
function todayISO() { return new Date().toISOString().slice(0, 10); }
function thisMonthISO() { return new Date().toISOString().slice(0, 7); }

/* ========== ২. ডিফল্ট ডেটা ও ডেটাবেজ লেয়ার ========== */
const DEFAULT_PRODUCTS = [
  { id: 1, name: "মিনিকেট চাল", cat: "নিত্যপ্রয়োজনীয়", price: 72, unit: "কেজি", kgPerUnit: 1, emoji: "🍚", img: "", note: "কেজি / গ্রামে অর্ডার করুন" },
  { id: 2, name: "মসুর ডাল", cat: "নিত্যপ্রয়োজনীয়", price: 125, unit: "কেজি", kgPerUnit: 1, emoji: "🫘", img: "", note: "" },
  { id: 3, name: "সয়াবিন তেল", cat: "নিত্যপ্রয়োজনীয়", price: 170, unit: "লিটার", kgPerUnit: 0.91, emoji: "🫗", img: "", note: "১ লিটার ≈ ০.৯১ কেজি" },
  { id: 4, name: "আলু", cat: "শাকসবজি", price: 35, unit: "কেজি", kgPerUnit: 1, emoji: "🥔", img: "", note: "" },
  { id: 5, name: "টমেটো", cat: "শাকসবজি", price: 60, unit: "কেজি", kgPerUnit: 1, emoji: "🍅", img: "", note: "" },
  { id: 6, name: "বেগুন", cat: "শাকসবজি", price: 55, unit: "কেজি", kgPerUnit: 1, emoji: "🍆", img: "", note: "" },
  { id: 7, name: "পালং শাক", cat: "শাকসবজি", price: 15, unit: "আঁটি", kgPerUnit: 0.25, emoji: "🥬", img: "", note: "প্রতি আঁটি (~২৫০ গ্রাম)" },
  { id: 8, name: "লাল শাক", cat: "শাকসবজি", price: 15, unit: "আঁটি", kgPerUnit: 0.25, emoji: "🌿", img: "", note: "প্রতি আঁটি (~২৫০ গ্রাম)" },
  { id: 9, name: "রুই মাছ", cat: "মাছ", price: 320, unit: "কেজি", kgPerUnit: 1, emoji: "🐟", img: "", note: "" },
  { id: 10, name: "তেলাপিয়া মাছ", cat: "মাছ", price: 190, unit: "কেজি", kgPerUnit: 1, emoji: "🐠", img: "", note: "" },
  { id: 11, name: "ফার্মের ডিম", cat: "অন্যান্য", price: 48, unit: "হালি", kgPerUnit: 0.25, emoji: "🥚", img: "", note: "১ হালি = ৪টি (~২৫০ গ্রাম)" },
  { id: 12, name: "হলুদ গুঁড়া", cat: "মসলা", price: 260, unit: "কেজি", kgPerUnit: 1, emoji: "🟡", img: "", note: "গ্রাম বা কেজিতে" },
  { id: 13, name: "মরিচ গুঁড়া", cat: "মসলা", price: 340, unit: "কেজি", kgPerUnit: 1, emoji: "🌶️", img: "", note: "গ্রাম বা কেজিতে" },
  { id: 14, name: "জিরা", cat: "মসলা", price: 680, unit: "কেজি", kgPerUnit: 1, emoji: "🧂", img: "", note: "গ্রাম বা কেজিতে" }
];

const DEFAULT_SETTINGS = {
  serviceCharge: 25,
  slabs: { s5: 25, s10: 50, s15: 75, s20: 100, s30: 125, s40: 150 },
  adminPin: "1234"
};

const DEFAULT_REPS = [
  { id: 101, name: "রফিকুল ইসলাম (ডেমো)", phone: "01700000001", district: "যশোর", upazila: "কেশবপুর", market: "কেশবপুর কাঁচাবাজার", address: "পৌরসভা রোড", nid: "", pin: "1234", status: "approved" }
];

const DEFAULT_BIZ = [
  { id: 201, shop: "মায়ের দোয়া সবজি ঘর", owner: "আব্দুল করিম", category: "কাঁচাবাজার ও সবজি", district: "যশোর", upazila: "কেশবপুর", market: "কেশবপুর কাঁচাবাজার", addr: "সবজি পট্টি, গলি ২", phone: "01711000001" },
  { id: 202, shop: "বিসমিল্লাহ মুদি স্টোর", owner: "মোঃ সেলিম", category: "মুদি ও নিত্যপণ্য", district: "যশোর", upazila: "কেশবপুর", market: "কেশবপুর বড় বাজার", addr: "মেইন রোড", phone: "01811000002" }
];

const DEFAULT_EMPLOYEES = [
  { id: 301, name: "সুমাইয়া আক্তার", role: "Founder & CEO", phone: "01912751495", basic: 15000, allowance: 3000, joinDate: "2026-01-01", status: "সক্রিয়" },
  { id: 302, name: "মোঃ জিনারুল ইসলাম", role: "Co-Founder & COO", phone: "01911786336", basic: 15000, allowance: 3000, joinDate: "2026-01-01", status: "সক্রিয়" },
  { id: 303, name: "শেখ পারভেজ মাহমুদ", role: "Delivery / Operations Manager", phone: "01912709914", basic: 10000, allowance: 2500, joinDate: "2026-01-01", status: "সক্রিয়" },
  { id: 304, name: "হাসিবুর রহমান", role: "Accounts & Finance Executive", phone: "01309519775", basic: 9000, allowance: 1500, joinDate: "2026-01-01", status: "সক্রিয়" },
  { id: 305, name: "Maria Sultana", role: "Digital Marketing & Sales", phone: "01910896121", basic: 9000, allowance: 1500, joinDate: "2026-01-01", status: "সক্রিয়" }
];

const DB = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(fallback));
    } catch { return JSON.parse(JSON.stringify(fallback)); }
  },
  set(key, val) { localStorage.setItem(key, JSON.stringify(val)); },
  getProducts() { return this.get("tb_products_v2", DEFAULT_PRODUCTS); },
  saveProducts(d) { this.set("tb_products_v2", d); },
  getOrders() { return this.get("tb_orders_v2", []); },
  saveOrders(d) { this.set("tb_orders_v2", d); },
  getParcels() { return this.get("tb_parcels_v2", []); },
  saveParcels(d) { this.set("tb_parcels_v2", d); },
  getReps() { return this.get("tb_reps_v2", DEFAULT_REPS); },
  saveReps(d) { this.set("tb_reps_v2", d); },
  getBiz() { return this.get("tb_biz_v2", DEFAULT_BIZ); },
  saveBiz(d) { this.set("tb_biz_v2", d); },
  getLedger() { return this.get("tb_ledger_v2", []); },
  saveLedger(d) { this.set("tb_ledger_v2", d); },
  getEmployees() { return this.get("tb_hr_v2", DEFAULT_EMPLOYEES); },
  saveEmployees(d) { this.set("tb_hr_v2", d); },
  getPayroll() { return this.get("tb_payroll_v2", []); },
  savePayroll(d) { this.set("tb_payroll_v2", d); },
  getSettings() { return this.get("tb_settings_v2", DEFAULT_SETTINGS); },
  saveSettings(d) { this.set("tb_settings_v2", d); },
  getCustomer() { return this.get("tb_customer_v2", null); },
  saveCustomer(d) { this.set("tb_customer_v2", d); },
  getLocation() {
    return this.get("tb_active_loc_v2", {
      division: "খুলনা", district: "যশোর", upazila: "কেশবপুর",
      areaType: "ইউনিয়ন", areaName: "কেশবপুর"
    });
  },
  saveLocation(d) { this.set("tb_active_loc_v2", d); }
};

/* ========== ৩. অ্যাপ স্টেট ========== */
let products = DB.getProducts();
let settings = DB.getSettings();
let activeLocation = DB.getLocation();
let cart = {};
let activeCat = "all";
let currentRepSession = null;
let adminLoggedIn = false;
let editingProdId = null;
let editingBizId = null;
let editingEmpId = null;
let payingEmpId = null;
let repEditingProdId = null;
let pendingAdmImgData = "";
let pendingRepImgData = "";

/* ========== ৪. দাম, ওজন ও পরিমাণ ক্যালকুলেশন ========== */
function getItemById(id) { return products.find(x => x.id === Number(id)); }

function priceForArea(item, areaType) {
  if (!item) return 0;
  const t = normBn(areaType);
  if (t === "সিটি কর্পোরেশন") return Number(item.priceCity) || Math.round(item.price * 1.08);
  if (t === "পৌরসভা") return Number(item.priceDiv) || Math.round(item.price * 1.05);
  return Number(item.price) || 0;
}

function getDeliveryCharge(weightKg) {
  const w = Number(weightKg) || 0;
  const s = settings.slabs;
  if (w <= 0) return 0;
  if (w <= 5) return Number(s.s5);
  if (w <= 10) return Number(s.s10);
  if (w <= 15) return Number(s.s15);
  if (w <= 20) return Number(s.s20);
  if (w <= 30) return Number(s.s30);
  if (w <= 40) return Number(s.s40);
  return -1;
}

function parseQtyInput(rawText, item) {
  const clean = toEnDigits(rawText).toLowerCase().trim();
  if (!clean) return { error: "পরিমাণ লিখুন" };
  const match = clean.match(/[\d.]+/);
  if (!match) return { error: "সঠিক সংখ্যা লিখুন (যেমন: ১ বা ৫০০ গ্রাম)" };
  const val = parseFloat(match[0]);
  if (!val || val <= 0) return { error: "পরিমাণ ০-এর বেশি হতে হবে" };

  const unit = item.unit;
  const kgPerUnit = Number(item.kgPerUnit) || 1;

  if (unit === "কেজি") {
    if (clean.includes("গ্রাম") || clean.includes("gm") || clean.includes("gram")) {
      const kg = val / 1000;
      return { qtyInUnit: kg, weightKg: kg * kgPerUnit, label: `${toBnDigits(val)} গ্রাম` };
    }
    return { qtyInUnit: val, weightKg: val * kgPerUnit, label: `${toBnDigits(val)} কেজি` };
  }
  if (unit === "লিটার") {
    if (clean.includes("মিলি") || clean.includes("ml")) {
      const liter = val / 1000;
      return { qtyInUnit: liter, weightKg: liter * kgPerUnit, label: `${toBnDigits(val)} মিলি` };
    }
    return { qtyInUnit: val, weightKg: val * kgPerUnit, label: `${toBnDigits(val)} লিটার` };
  }
  return { qtyInUnit: val, weightKg: val * kgPerUnit, label: `${toBnDigits(val)} ${unit}` };
}

function parseWeightKgText(text) {
  const clean = toEnDigits(text).toLowerCase().trim();
  const m = clean.match(/[\d.]+/);
  if (!m) return 0;
  const v = parseFloat(m[0]) || 0;
  if (clean.includes("গ্রাম") || clean.includes("gm")) return v / 1000;
  return v;
}

function getPresetsForUnit(unit) {
  if (unit === "কেজি") return ["২৫০ গ্রাম", "৫০০ গ্রাম", "১ কেজি", "২ কেজি"];
  if (unit === "লিটার") return ["৫০০ মিলি", "১ লিটার", "২ লিটার"];
  return [`১ ${unit}`, `২ ${unit}`, `৪ ${unit}`];
}

function getCartTotals(areaTypeOverride) {
  const areaType = areaTypeOverride || activeLocation.areaType;
  let subtotal = 0, weightKg = 0, count = 0;
  Object.entries(cart).forEach(([id, entry]) => {
    const it = getItemById(id);
    if (!it) return;
    subtotal += Math.round(priceForArea(it, areaType) * entry.qtyInUnit);
    weightKg += entry.weightKg;
    count++;
  });
  const serviceCharge = count > 0 ? Number(settings.serviceCharge) : 0;
  const rawDc = getDeliveryCharge(weightKg);
  const deliveryCharge = count > 0 ? (rawDc === -1 ? Number(settings.slabs.s40) : rawDc) : 0;
  return { count, subtotal, weightKg, serviceCharge, deliveryCharge, overWeight: rawDc === -1, grandTotal: subtotal + serviceCharge + deliveryCharge, areaType };
}

/* ========== ৫. ছবি কম্প্রেশন ========== */
function compressImageFile(file, callback) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 420;
      let w = img.width, h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) { h = Math.round(h * maxDim / w); w = maxDim; }
        else { w = Math.round(w * maxDim / h); h = maxDim; }
      }
      const canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);
      callback(canvas.toDataURL("image/jpeg", 0.75));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

/* ========== ৬. লোকেশন ড্রপডাউন হেল্পার ========== */
function fillSelect(sel, list, placeholder) {
  if (!sel) return;
  sel.innerHTML = "";
  const opt = document.createElement("option");
  opt.value = ""; opt.textContent = placeholder;
  sel.appendChild(opt);
  list.forEach(item => {
    const o = document.createElement("option");
    o.value = item; o.textContent = item;
    sel.appendChild(o);
  });
  sel.disabled = list.length === 0;
}

function getAreasFor(upazila, areaType) {
  if (typeof areaData === "undefined" || !upazila || !areaType) return [];
  const uObj = areaData[upazila];
  if (!uObj) return [];
  const want = normBn(areaType);
  for (const key of Object.keys(uObj)) {
    if (normBn(key) === want) return uObj[key] || [];
  }
  return [];
}

function wireLocation({ divId, distId, upaId, typeId, areaId, manualId, preset, onTypeChange }) {
  const divEl = getEl(divId), distEl = getEl(distId), upaEl = getEl(upaId);
  const typeEl = typeId ? getEl(typeId) : null;
  const areaEl = areaId ? getEl(areaId) : null;
  const manEl = manualId ? getEl(manualId) : null;
  const districts = typeof locationData !== "undefined" ? Object.keys(locationData) : [];
  if (distEl) fillSelect(distEl, districts, "জেলা নির্বাচন করুন");

  function refreshUpa(selectedUpa = "") {
    if (!distEl || !upaEl) return;
    const list = (typeof locationData !== "undefined" && locationData[distEl.value]) || [];
    fillSelect(upaEl, list, list.length ? "উপজেলা নির্বাচন করুন" : "আগে জেলা নির্বাচন করুন");
    if (selectedUpa && list.includes(selectedUpa)) upaEl.value = selectedUpa;
  }

  function refreshAreas(selectedArea = "") {
    if (!upaEl || !typeEl || !areaEl) return;
    const list = getAreasFor(upaEl.value, typeEl.value);
    fillSelect(areaEl, list, list.length ? "এলাকা নির্বাচন করুন" : "তালিকায় নেই - নিচে লিখুন");
    if (manEl) {
      manEl.hidden = list.length > 0;
      if (list.length > 0) manEl.value = "";
    }
    if (selectedArea && list.includes(selectedArea)) areaEl.value = selectedArea;
    else if (selectedArea && list.length === 0 && manEl) { manEl.hidden = false; manEl.value = selectedArea; }
  }

  if (divEl) divEl.addEventListener("change", () => {
    fillSelect(distEl, divEl.value === "খুলনা" ? districts : [], "জেলা নির্বাচন করুন");
    refreshUpa(); refreshAreas();
  });
  if (distEl) distEl.addEventListener("change", () => { refreshUpa(); refreshAreas(); });
  if (upaEl) upaEl.addEventListener("change", () => refreshAreas());
  if (typeEl) typeEl.addEventListener("change", () => { refreshAreas(); if (onTypeChange) onTypeChange(typeEl.value); });

  function setPreset(p) {
    if (!p) return;
    if (divEl && p.division) divEl.value = p.division;
    if (distEl && p.district) { distEl.value = p.district; refreshUpa(p.upazila); }
    if (typeEl && p.areaType) typeEl.value = p.areaType;
    refreshAreas(p.areaName);
  }
  if (preset) setPreset(preset);
  return { setPreset };
}

/* ========== ৭. ভিউ নেভিগেশন ও ইনফো ট্যাব ========== */
const views = ["shopView", "parcelView", "ordersView", "accountView", "portalView"];
const modeBtns = ["modeShopBtn", "modeParcelBtn", "modeOrdersBtn", "modeAccountBtn"];

function switchView(viewId, activeBtnId) {
  views.forEach(v => { const el = getEl(v); if (el) el.classList.toggle("show", v === viewId); });
  modeBtns.forEach(b => { const el = getEl(b); if (el) el.classList.toggle("active", b === activeBtnId); });
  if (getEl("mainHero")) getEl("mainHero").hidden = (viewId === "portalView");
  if (getEl("aboutSection")) getEl("aboutSection").hidden = (viewId === "portalView");
  if (viewId === "ordersView") renderMyOrders();
  if (viewId === "accountView") renderCustomerAccount();
  updateCartUI();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateLocationBadges() {
  const locText = `${activeLocation.upazila || activeLocation.district}, ${activeLocation.district} (${activeLocation.areaType})`;
  if (getEl("headerLocationText")) getEl("headerLocationText").textContent = locText;
  if (getEl("shopAreaBadge")) getEl("shopAreaBadge").textContent = `📍 এলাকা: ${activeLocation.areaName ? activeLocation.areaName + ", " : ""}${activeLocation.upazila}, ${activeLocation.district}`;
  const tierMap = { "ইউনিয়ন": "দামের স্তর: ইউনিয়ন / বেস রেট", "পৌরসভা": "দামের স্তর: পৌরসভা (+৫%)", "সিটি কর্পোরেশন": "দামের স্তর: সিটি কর্পোরেশন (+৮%)" };
  if (getEl("shopPricingTierText")) getEl("shopPricingTierText").textContent = tierMap[normBn(activeLocation.areaType)] || "দামের স্তর: বেস রেট";
}

getEl("brandHomeBtn").onclick = () => switchView("shopView", "modeShopBtn");
getEl("modeShopBtn").onclick = () => switchView("shopView", "modeShopBtn");
getEl("modeParcelBtn").onclick = () => switchView("parcelView", "modeParcelBtn");
getEl("modeOrdersBtn").onclick = () => switchView("ordersView", "modeOrdersBtn");
getEl("modeAccountBtn").onclick = () => switchView("accountView", "modeAccountBtn");
getEl("openCustomerAuthBtn").onclick = () => switchView("accountView", "modeAccountBtn");
getEl("openPortalBtn").onclick = () => {
  switchView("portalView", "");
  if (adminLoggedIn) renderAdminAll();
  if (currentRepSession) renderRepWorkspace();
};
getEl("backToAppBtn").onclick = () => switchView("shopView", "modeShopBtn");

/* কোম্পানি ইনফো ট্যাব ও ফুটার জাম্প */
function activateInfoTab(panelId) {
  document.querySelectorAll("#infoTabBar .itb").forEach(b => b.classList.toggle("active", b.dataset.itab === panelId));
  document.querySelectorAll(".info-panel").forEach(p => p.classList.toggle("show", p.id === panelId));
}
document.querySelectorAll("#infoTabBar .itb").forEach(btn => {
  btn.onclick = () => activateInfoTab(btn.dataset.itab);
});
document.querySelectorAll("[data-info-jump]").forEach(a => {
  a.onclick = e => {
    e.preventDefault();
    if (getEl("portalView").classList.contains("show")) switchView("shopView", "modeShopBtn");
    activateInfoTab(a.dataset.infoJump);
    getEl("aboutSection").scrollIntoView({ behavior: "smooth", block: "start" });
  };
});

/* ========== ৮. শপ ও প্রোডাক্ট রেন্ডার ========== */
function drawProducts() {
  const box = getEl("products");
  if (!box) return;
  const q = (getEl("q")?.value || "").trim().toLowerCase();
  const filtered = products.filter(it => (activeCat === "all" || it.cat === activeCat) && it.name.toLowerCase().includes(q));
  if (!filtered.length) {
    box.innerHTML = `<div class="card-box" style="grid-column:1/-1;text-align:center">কোনো পণ্য পাওয়া যায়নি।</div>`;
    return;
  }
  box.innerHTML = filtered.map(it => {
    const unitPrice = priceForArea(it, activeLocation.areaType);
    const presets = getPresetsForUnit(it.unit);
    const inCart = cart[it.id];
    const mediaHtml = isSafeImg(it.img) ? `<img src="${escapeHTML(it.img)}" alt="${escapeHTML(it.name)}">` : escapeHTML(it.emoji || "🛒");
    return `
      <article class="product-card">
        <div>
          <div class="prod-media"><span class="unit-tag">${escapeHTML(it.unit)}</span>${mediaHtml}</div>
          <span class="prod-cat">${escapeHTML(it.cat)}</span>
          <h3 class="prod-title">${escapeHTML(it.name)}</h3>
          <div class="prod-price-row"><strong>${money(unitPrice)}</strong><span>/ প্রতি ${escapeHTML(it.unit)}</span></div>
          ${it.note ? `<p class="prod-note">${escapeHTML(it.note)}</p>` : ""}
        </div>
        <div>
          <div class="preset-row">${presets.map(p => `<button type="button" class="preset-btn" data-preset-id="${it.id}" data-preset-val="${escapeHTML(p)}">${escapeHTML(p)}</button>`).join("")}</div>
          <div class="qty-action-row">
            <input type="text" class="qty-input" id="qty-${it.id}" value="১ ${escapeHTML(it.unit)}" aria-label="পরিমাণ">
            <button type="button" class="add-btn" data-add="${it.id}">+ যোগ করুন</button>
          </div>
          ${inCart ? `<div class="in-cart-pill">কার্টে আছে: ${escapeHTML(inCart.label)} (${money(Math.round(unitPrice * inCart.qtyInUnit))})</div>` : ""}
          <p class="err-text" id="qtyerr-${it.id}"></p>
        </div>
      </article>
    `;
  }).join("");

  box.querySelectorAll("[data-preset-id]").forEach(btn => {
    btn.onclick = () => {
      const id = Number(btn.dataset.presetId);
      if (getEl(`qty-${id}`)) getEl(`qty-${id}`).value = btn.dataset.presetVal;
      addToCart(id, btn.dataset.presetVal);
    };
  });
  box.querySelectorAll("[data-add]").forEach(btn => {
    btn.onclick = () => {
      const id = Number(btn.dataset.add);
      addToCart(id, getEl(`qty-${id}`)?.value || "");
    };
  });
}

function addToCart(id, rawVal) {
  const it = getItemById(id);
  if (!it) return;
  const parsed = parseQtyInput(rawVal, it);
  const errEl = getEl(`qtyerr-${id}`);
  if (parsed.error) { if (errEl) errEl.textContent = parsed.error; return; }
  if (errEl) errEl.textContent = "";
  cart[id] = { qtyInUnit: parsed.qtyInUnit, weightKg: parsed.weightKg, label: parsed.label };
  updateCartUI();
  drawProducts();
}

if (getEl("q")) getEl("q").addEventListener("input", drawProducts);
document.querySelectorAll("#catChips .chip").forEach(ch => {
  ch.onclick = () => {
    document.querySelectorAll("#catChips .chip").forEach(x => x.classList.remove("active"));
    ch.classList.add("active");
    activeCat = ch.dataset.cat;
    drawProducts();
  };
});

/* ========== ৯. ফ্লোটিং কার্ট ও কার্ট মোডাল ========== */
function updateCartUI() {
  const areaOverride = getEl("cartModal") && !getEl("cartModal").hidden && getEl("chkAreaType")?.value
    ? getEl("chkAreaType").value : activeLocation.areaType;
  const t = getCartTotals(areaOverride);

  if (getEl("headerCartCount")) getEl("headerCartCount").textContent = toBnDigits(t.count);
  const fBar = getEl("floatingCartBar");
  const isShopVisible = getEl("shopView")?.classList.contains("show");
  if (fBar) {
    fBar.hidden = !(t.count > 0 && isShopVisible);
    if (!fBar.hidden) {
      getEl("floatCount").textContent = `${toBnDigits(t.count)}টি পণ্য`;
      getEl("floatWeight").textContent = weightBn(t.weightKg);
      getEl("floatTotal").textContent = money(t.grandTotal);
    }
  }

  const itemsBox = getEl("cartItemsBox"), sumBox = getEl("cartSummaryBox");
  if (!itemsBox || !sumBox) return;
  if (t.count === 0) {
    itemsBox.innerHTML = `<p class="muted-text" style="text-align:center;padding:16px">আপনার বাজারের তালিকা খালি। পণ্য যোগ করুন।</p>`;
    sumBox.innerHTML = "";
    return;
  }
  itemsBox.innerHTML = Object.entries(cart).map(([id, entry]) => {
    const it = getItemById(id);
    if (!it) return "";
    const unitPrice = priceForArea(it, t.areaType);
    return `
      <div class="cart-line">
        <div><strong>${escapeHTML(it.name)}</strong><small style="display:block;color:var(--muted)">${escapeHTML(entry.label)} (${weightBn(entry.weightKg)}) • ${money(unitPrice)}/${escapeHTML(it.unit)}</small></div>
        <div style="display:flex;align-items:center;gap:8px"><b>${money(Math.round(unitPrice * entry.qtyInUnit))}</b><button type="button" class="btn-danger-sm" data-rm-cart="${id}">বাদ</button></div>
      </div>
    `;
  }).join("");
  itemsBox.querySelectorAll("[data-rm-cart]").forEach(b => {
    b.onclick = () => { delete cart[Number(b.dataset.rmCart)]; updateCartUI(); drawProducts(); };
  });
  sumBox.innerHTML = `
    <div class="sum-row"><span>পণ্যের মূল্য (${escapeHTML(t.areaType)})</span><b>${money(t.subtotal)}</b></div>
    <div class="sum-row"><span>মোট ওজন (অটো রূপান্তরিত)</span><b>${weightBn(t.weightKg)}</b></div>
    <div class="sum-row"><span>সার্ভিস চার্জ</span><b>${money(t.serviceCharge)}</b></div>
    <div class="sum-row"><span>পরিবহন খরচ (${t.overWeight ? "৪০ কেজির বেশি - আলোচনা সাপেক্ষ" : "ওজন অনুযায়ী অটো"})</span><b>${money(t.deliveryCharge)}</b></div>
    <div class="sum-total"><span>সর্বমোট বিল</span><span>${money(t.grandTotal)}</span></div>
  `;
}

function openCartModal() {
  getEl("cartModal").hidden = false;
  const saved = DB.getCustomer();
  if (getEl("useSavedAddrBtn")) getEl("useSavedAddrBtn").hidden = !saved;
  if (saved && !getEl("orderName").value) fillCheckoutFromCustomer(saved);
  updateCartUI();
}
getEl("headerCartBtn").onclick = openCartModal;
getEl("openCartBtn").onclick = openCartModal;
getEl("closeCartBtn").onclick = () => { getEl("cartModal").hidden = true; };

/* ========== ১০. লোকেশন ওয়ারিং ও এলাকা মোডাল ========== */
const quickLocCtrl = wireLocation({ divId: "locDiv", distId: "locDist", upaId: "locUpa", typeId: "locAreaType", areaId: "locAreaName", manualId: "locManualArea", preset: activeLocation });
const chkLocCtrl = wireLocation({ divId: "chkDiv", distId: "chkDist", upaId: "chkUpa", typeId: "chkAreaType", areaId: "chkAreaName", manualId: "chkManualArea", preset: activeLocation, onTypeChange: () => updateCartUI() });
const regLocCtrl = wireLocation({ divId: "regDiv", distId: "regDist", upaId: "regUpa", typeId: "regAreaType", areaId: "regAreaName", manualId: "regManualArea", preset: DB.getCustomer()?.address || activeLocation });
wireLocation({ divId: "dlPickupDiv", distId: "dlPickupDist", upaId: "dlPickupUpa", preset: { division: "খুলনা", district: activeLocation.district, upazila: activeLocation.upazila } });
wireLocation({ divId: "dlDestDiv", distId: "dlDestDist", upaId: "dlDestUpa", preset: { division: "খুলনা", district: activeLocation.district } });
wireLocation({ distId: "repRegDist", upaId: "repRegUpa" });
wireLocation({ distId: "admRepDist", upaId: "admRepUpa" });
wireLocation({ distId: "bizDist", upaId: "bizUpa" });

function openLocationModal() { quickLocCtrl.setPreset(activeLocation); getEl("locationModal").hidden = false; }
getEl("headerLocationBtn").onclick = openLocationModal;
getEl("changeAreaInlineBtn").onclick = openLocationModal;
getEl("closeLocModalBtn").onclick = () => { getEl("locationModal").hidden = true; };
getEl("saveQuickLocBtn").onclick = () => {
  const dist = getEl("locDist").value, upa = getEl("locUpa").value, areaType = getEl("locAreaType").value || "ইউনিয়ন";
  const areaName = getEl("locAreaName").value || getEl("locManualArea").value.trim() || upa;
  if (!dist || !upa) { alert("জেলা ও উপজেলা নির্বাচন করুন।"); return; }
  activeLocation = { division: "খুলনা", district: dist, upazila: upa, areaType, areaName };
  DB.saveLocation(activeLocation);
  chkLocCtrl.setPreset(activeLocation);
  updateLocationBadges(); drawProducts(); updateCartUI();
  getEl("locationModal").hidden = true;
};

/* ========== ১১. গ্রাহক নিবন্ধন ও প্রোফাইল ========== */
function renderCustomerAccount() {
  const c = DB.getCustomer(), card = getEl("savedProfileCard");
  if (getEl("headerUserLabel")) getEl("headerUserLabel").textContent = c ? c.name.split(" ")[0] : "নিবন্ধন / প্রোফাইল";
  if (!c) { if (card) card.hidden = true; return; }
  card.hidden = false;
  card.innerHTML = `<strong>✅ নিবন্ধিত গ্রাহক: ${escapeHTML(c.name)} (${escapeHTML(c.phone)})</strong><br><span>ঠিকানা: ${escapeHTML(c.address.details)}, ${escapeHTML(c.address.areaName || "")} (${escapeHTML(c.address.areaType)}), ${escapeHTML(c.address.upazila)}, ${escapeHTML(c.address.district)}</span>`;
  getEl("regName").value = c.name; getEl("regPhone").value = c.phone;
  getEl("regWard").value = c.address.ward || ""; getEl("regDetails").value = c.address.details || "";
  regLocCtrl.setPreset(c.address);
}

getEl("saveCustomerProfileBtn").onclick = () => {
  const name = getEl("regName").value.trim(), phone = getEl("regPhone").value.trim();
  const division = getEl("regDiv").value || "খুলনা", district = getEl("regDist").value, upazila = getEl("regUpa").value;
  const areaType = getEl("regAreaType").value, areaName = getEl("regAreaName").value || getEl("regManualArea").value.trim();
  const ward = getEl("regWard").value.trim(), details = getEl("regDetails").value.trim(), msg = getEl("registerMessage");

  if (!name || !validPhone(phone) || !district || !upazila || !areaType || !details) {
    msg.textContent = "অনুগ্রহ করে নাম, সঠিক মোবাইল, জেলা-উপজেলা-এলাকার ধরন এবং বিস্তারিত ঠিকানা লিখুন।";
    return;
  }
  DB.saveCustomer({ name, phone: cleanPhone(phone), address: { division, district, upazila, areaType, areaName, ward, details }, updatedAt: new Date().toISOString() });
  activeLocation = { division, district, upazila, areaType, areaName };
  DB.saveLocation(activeLocation);
  chkLocCtrl.setPreset(activeLocation);
  updateLocationBadges(); drawProducts(); renderCustomerAccount();
  msg.textContent = "✅ নিবন্ধন ও ঠিকানা সফলভাবে সংরক্ষিত হয়েছে!";
};

function fillCheckoutFromCustomer(c) {
  if (!c) return;
  getEl("orderName").value = c.name || ""; getEl("orderPhone").value = c.phone || "";
  getEl("chkWard").value = c.address?.ward || ""; getEl("chkDetails").value = c.address?.details || "";
  if (c.address) chkLocCtrl.setPreset(c.address);
  updateCartUI();
}
getEl("useSavedAddrBtn").onclick = () => fillCheckoutFromCustomer(DB.getCustomer());

/* ========== ১২. বাজার অর্ডার কনফার্ম ========== */
getEl("placeOrderBtn").onclick = () => {
  const msg = getEl("orderMessage");
  const t = getCartTotals(getEl("chkAreaType").value || activeLocation.areaType);
  if (t.count === 0) { msg.textContent = "কার্টে কোনো পণ্য নেই।"; return; }
  const name = getEl("orderName").value.trim(), phone = getEl("orderPhone").value.trim();
  const district = getEl("chkDist").value, upazila = getEl("chkUpa").value, areaType = getEl("chkAreaType").value;
  const areaName = getEl("chkAreaName").value || getEl("chkManualArea").value.trim();
  const ward = getEl("chkWard").value.trim(), details = getEl("chkDetails").value.trim(), note = getEl("chkNote").value.trim();

  if (!name || !validPhone(phone) || !district || !upazila || !areaType || !details) {
    msg.textContent = "অনুগ্রহ করে সঠিক নাম, মোবাইল ও সম্পূর্ণ ডেলিভারি ঠিকানা দিন।"; return;
  }
  const orderItems = Object.entries(cart).map(([id, entry]) => {
    const it = getItemById(id), unitPrice = priceForArea(it, areaType);
    return { productId: it.id, name: it.name, unit: it.unit, qtyText: entry.label, weightKg: entry.weightKg, unitPrice, subtotal: Math.round(unitPrice * entry.qtyInUnit) };
  });
  const order = {
    orderNo: makeId("TB"), customerName: name, phone: cleanPhone(phone),
    address: { division: "খুলনা", district, upazila, areaType, areaName, ward, details }, note, items: orderItems,
    totalWeightKg: t.weightKg, subtotal: t.subtotal, serviceCharge: t.serviceCharge, deliveryCharge: t.deliveryCharge, grandTotal: t.grandTotal,
    status: "অনুমোদনের অপেক্ষায়", assignedRepId: null, assignedRepName: "", createdAt: new Date().toISOString()
  };
  const orders = DB.getOrders(); orders.unshift(order); DB.saveOrders(orders);
  cart = {}; drawProducts(); updateCartUI();
  msg.innerHTML = `<div class="saved-profile-box">🎉 অর্ডার <b>${escapeHTML(order.orderNo)}</b> গ্রহণ করা হয়েছে!<br>সর্বমোট বিল: <b>${money(order.grandTotal)}</b> (ওজন: ${weightBn(order.totalWeightKg)})</div>`;
};

/* ========== ১৩. যেকোনো পণ্য ডেলিভারি (পার্সেল সেবা) ========== */
if (getEl("dlWeightKg")) {
  getEl("dlWeightKg").addEventListener("input", function () {
    const w = parseWeightKgText(this.value), badge = getEl("dlEstChargeBadge");
    if (!w) { badge.textContent = "ওজন লিখলে আনুমানিক পরিবহন চার্জ দেখাবে"; return; }
    const dc = getDeliveryCharge(w);
    badge.textContent = dc === -1
      ? `ওজন: ${weightBn(w)} — ৪০ কেজির বেশি (অ্যাডমিন চূড়ান্ত চার্জ নির্ধারণ করবেন)`
      : `ওজন: ${weightBn(w)} • আনুমানিক বেস চার্জ: ${money(dc)} (দূরত্ব ও বাহন অনুযায়ী অ্যাডমিন চূড়ান্ত করবেন)`;
  });
}

getEl("submitDeliveryOnlyBtn").onclick = () => {
  const v = id => getEl(id)?.value.trim() || "", msg = getEl("deliveryOnlyMessage");
  const product = v("dlProduct"), weightText = v("dlWeightKg"), weightKg = parseWeightKgText(weightText);
  const pickup = { division: v("dlPickupDiv"), district: v("dlPickupDist"), upazila: v("dlPickupUpa"), details: v("dlPickupDetails"), senderName: v("dlSenderName"), senderPhone: v("dlSenderPhone") };
  const dest = { division: v("dlDestDiv"), district: v("dlDestDist"), upazila: v("dlDestUpa"), details: v("dlDestDetails"), receiverName: v("dlReceiverName"), receiverPhone: v("dlReceiverPhone") };
  const time = v("dlTime"), vehicle = v("dlVehicle") || "প্রয়োজন অনুযায়ী", note = v("dlNote");

  if (!product || !weightKg || !pickup.district || !pickup.upazila || !pickup.details || !pickup.senderName || !validPhone(pickup.senderPhone) || !dest.district || !dest.upazila || !dest.details || !dest.receiverName || !validPhone(dest.receiverPhone) || !time) {
    msg.textContent = "অনুগ্রহ করে পণ্যের বিবরণ, ওজন, সংগ্রহ ও গন্তব্যের সম্পূর্ণ ঠিকানা, প্রেরক-প্রাপকের নাম-মোবাইল এবং সময় দিন।";
    return;
  }
  const parcel = { reqNo: makeId("DL"), product, weightText, weightKg, pickup, destination: dest, deliveryTime: time, vehicle, note, adminCharge: null, assignedRepId: null, assignedRepName: "", status: "অ্যাডমিন চার্জ নির্ধারণের অপেক্ষায়", createdAt: new Date().toISOString() };
  const list = DB.getParcels(); list.unshift(parcel); DB.saveParcels(list);
  msg.innerHTML = `<div class="saved-profile-box">✅ ডেলিভারি রিকুইজেশন <b>${escapeHTML(parcel.reqNo)}</b> পাঠানো হয়েছে! অ্যাডমিন চূড়ান্ত চার্জ নির্ধারণ করে প্রতিনিধির কাছে পাঠাবেন।</div>`;
  ["dlProduct", "dlWeightKg", "dlPickupDetails", "dlSenderName", "dlSenderPhone", "dlDestDetails", "dlReceiverName", "dlReceiverPhone", "dlTime", "dlNote"].forEach(id => { if (getEl(id)) getEl(id).value = ""; });
};

/* ========== ১৪. আমার অর্ডার ভিউ ========== */
function renderMyOrders() {
  const oBox = getEl("myMarketOrdersList"), pBox = getEl("myParcelList");
  const orders = DB.getOrders(), parcels = DB.getParcels();
  oBox.innerHTML = !orders.length ? `<p class="muted-text">এখনো কোনো বাজার অর্ডার করা হয়নি।</p>` : orders.map(o => `
    <div class="item-row-card">
      <p><b>${escapeHTML(o.orderNo)}</b> <span class="status-pill">${escapeHTML(o.status)}</span></p>
      <p>পণ্য: ${o.items.map(i => `${escapeHTML(i.name)} (${escapeHTML(i.qtyText)})`).join(", ")}</p>
      <p>ঠিকানা: ${escapeHTML(o.address.details)}, ${escapeHTML(o.address.upazila)}, ${escapeHTML(o.address.district)}</p>
      <p>মোট ওজন: ${weightBn(o.totalWeightKg)} • <b>সর্বমোট: ${money(o.grandTotal)}</b></p>
    </div>
  `).join("");
  pBox.innerHTML = !parcels.length ? `<p class="muted-text">এখনো কোনো পার্সেল ডেলিভারি রিকুইজেশন পাঠানো হয়নি।</p>` : parcels.map(p => `
    <div class="item-row-card">
      <p><b>${escapeHTML(p.reqNo)}</b> — ${escapeHTML(p.product)} (${weightBn(p.weightKg)}) <span class="status-pill pending">${escapeHTML(p.status)}</span></p>
      <p>সংগ্রহ: ${escapeHTML(p.pickup.details)} (${escapeHTML(p.pickup.upazila)}) → গন্তব্য: ${escapeHTML(p.destination.details)} (${escapeHTML(p.destination.upazila)})</p>
      <p>পরিবহণের মাধ্যম: ${escapeHTML(p.vehicle || "প্রয়োজন অনুযায়ী")} • <b>ডেলিভারি চার্জ:</b> ${p.adminCharge != null ? money(p.adminCharge) : "অ্যাডমিন নির্ধারণ করবেন"}</p>
    </div>
  `).join("");
}

/* ========== ১৫. অফিস / পার্টনার পোর্টাল (প্রতিনিধি) ========== */
getEl("portalTabRep").onclick = () => {
  getEl("portalTabRep").classList.add("active"); getEl("portalTabAdmin").classList.remove("active");
  getEl("repPortalBox").hidden = false; getEl("adminPortalBox").hidden = true;
};
getEl("portalTabAdmin").onclick = () => {
  getEl("portalTabAdmin").classList.add("active"); getEl("portalTabRep").classList.remove("active");
  getEl("adminPortalBox").hidden = false; getEl("repPortalBox").hidden = true;
};
getEl("repLoginTabBtn").onclick = () => { getEl("repLoginTabBtn").classList.add("active"); getEl("repRegTabBtn").classList.remove("active"); getEl("repLoginForm").hidden = false; getEl("repRegForm").hidden = true; };
getEl("repRegTabBtn").onclick = () => { getEl("repRegTabBtn").classList.add("active"); getEl("repLoginTabBtn").classList.remove("active"); getEl("repRegForm").hidden = false; getEl("repLoginForm").hidden = true; };

getEl("repRegBtn").onclick = () => {
  const v = id => getEl(id)?.value.trim() || "", msg = getEl("repRegMsg");
  const name = v("repRegName"), phone = v("repRegPhone"), district = v("repRegDist"), upazila = v("repRegUpa"), market = v("repRegMarket"), nid = v("repRegNid"), address = v("repRegAddr"), pin = v("repRegPin");
  if (!name || !validPhone(phone) || !district || !upazila || !market || !address || pin.length < 4) {
    msg.textContent = "নাম, সঠিক মোবাইল, জেলা-উপজেলা, বাজারের নাম, ঠিকানা এবং অন্তত ৪ সংখ্যার পিন দিন।"; return;
  }
  const reps = DB.getReps();
  if (reps.some(r => cleanPhone(r.phone) === cleanPhone(phone))) { msg.textContent = "এই মোবাইল নম্বর দিয়ে আগেই নিবন্ধন করা হয়েছে।"; return; }
  reps.push({ id: Date.now(), name, phone: cleanPhone(phone), district, upazila, market, address, nid, pin, status: "pending", createdAt: new Date().toISOString() });
  DB.saveReps(reps);
  msg.innerHTML = "✅ আবেদন জমা হয়েছে! অ্যাডমিন অনুমোদন দিলে আপনার পিন দিয়ে লগইন করতে পারবেন।";
  ["repRegName", "repRegPhone", "repRegMarket", "repRegNid", "repRegAddr", "repRegPin"].forEach(id => { if (getEl(id)) getEl(id).value = ""; });
};

getEl("repLoginBtn").onclick = () => {
  const phone = cleanPhone(getEl("repLoginPhone").value), pin = getEl("repLoginPin").value.trim(), msg = getEl("repLoginMsg");
  const rep = DB.getReps().find(r => cleanPhone(r.phone) === phone && r.pin === pin);
  if (!rep) { msg.textContent = "মোবাইল নম্বর বা পিন সঠিক নয়।"; return; }
  if (rep.status !== "approved") { msg.textContent = "আপনার অ্যাকাউন্ট এখনো অ্যাডমিন অনুমোদন করেননি।"; return; }
  currentRepSession = rep;
  getEl("repAuthBox").hidden = true; getEl("repWorkspace").hidden = false;
  getEl("repWelcomeText").textContent = `স্বাগতম, ${rep.name} (${rep.market})`;
  msg.textContent = "";
  renderRepWorkspace();
};
getEl("repLogoutBtn").onclick = () => { currentRepSession = null; getEl("repAuthBox").hidden = false; getEl("repWorkspace").hidden = true; };

function renderRepWorkspace() {
  if (!currentRepSession) return;
  const oBox = getEl("repAssignedOrdersList"), pBox = getEl("repAssignedParcelsList"), prodBox = getEl("repMarketProductsList");
  const orders = DB.getOrders().filter(o => Number(o.assignedRepId) === Number(currentRepSession.id));
  oBox.innerHTML = !orders.length ? `<p class="muted-text">আপনার নামে এখনো কোনো বাজার অর্ডার অ্যাসাইন করা হয়নি।</p>` : orders.map(o => `
    <div class="item-row-card">
      <p><b>${escapeHTML(o.orderNo)}</b> — ${escapeHTML(o.customerName)} (${escapeHTML(o.phone)}) <span class="status-pill">${escapeHTML(o.status)}</span></p>
      <p>পণ্য: ${o.items.map(i => `${escapeHTML(i.name)} (${escapeHTML(i.qtyText)})`).join(", ")}</p>
      <p>ঠিকানা: ${escapeHTML(o.address.details)}, ${escapeHTML(o.address.upazila)} • বিল: <b>${money(o.grandTotal)}</b></p>
      <div class="btn-row">
        <button type="button" class="btn-outline-sm" data-rep-ost="${escapeHTML(o.orderNo)}" data-st="বাজার সংগ্রহ চলছে">বাজার সংগ্রহ চলছে</button>
        <button type="button" class="btn-outline-sm" data-rep-ost="${escapeHTML(o.orderNo)}" data-st="ডেলিভারির পথে">ডেলিভারির পথে</button>
        <button type="button" class="btn-primary-sm" data-rep-ost="${escapeHTML(o.orderNo)}" data-st="ডেলিভারি সম্পন্ন">সম্পন্ন</button>
      </div>
    </div>
  `).join("");
  oBox.querySelectorAll("[data-rep-ost]").forEach(b => {
    b.onclick = () => {
      const list = DB.getOrders(), target = list.find(x => x.orderNo === b.dataset.repOst);
      if (target) { target.status = b.dataset.st; DB.saveOrders(list); renderRepWorkspace(); }
    };
  });

  const parcels = DB.getParcels().filter(p => Number(p.assignedRepId) === Number(currentRepSession.id));
  pBox.innerHTML = !parcels.length ? `<p class="muted-text">আপনার নামে এখনো কোনো পার্সেল ডেলিভারি পাঠানো হয়নি।</p>` : parcels.map(p => `
    <div class="item-row-card">
      <p><b>${escapeHTML(p.reqNo)}</b> — ${escapeHTML(p.product)} (${weightBn(p.weightKg)}) <span class="status-pill pending">${escapeHTML(p.status)}</span></p>
      <p>সংগ্রহের স্থান: ${escapeHTML(p.pickup.details)} (${escapeHTML(p.pickup.senderName)}, ${escapeHTML(p.pickup.senderPhone)})</p>
      <p>গন্তব্য: ${escapeHTML(p.destination.details)} (${escapeHTML(p.destination.receiverName)}, ${escapeHTML(p.destination.receiverPhone)})</p>
      <p>পরিবহণের মাধ্যম: ${escapeHTML(p.vehicle || "প্রয়োজন অনুযায়ী")} • <b>নির্ধারিত চার্জ: ${money(p.adminCharge)}</b></p>
      <div class="btn-row">
        <button type="button" class="btn-outline-sm" data-rep-pst="${escapeHTML(p.reqNo)}" data-st="পণ্য সংগ্রহ সম্পন্ন">পণ্য সংগ্রহ সম্পন্ন</button>
        <button type="button" class="btn-primary-sm" data-rep-pst="${escapeHTML(p.reqNo)}" data-st="ডেলিভারি সম্পন্ন">ডেলিভারি সম্পন্ন</button>
      </div>
    </div>
  `).join("");
  pBox.querySelectorAll("[data-rep-pst]").forEach(b => {
    b.onclick = () => {
      const list = DB.getParcels(), target = list.find(x => x.reqNo === b.dataset.repPst);
      if (target) { target.status = b.dataset.st; DB.saveParcels(list); renderRepWorkspace(); }
    };
  });

  prodBox.innerHTML = products.map(it => `
    <div class="item-row-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px">
      <div style="display:flex;align-items:center;gap:10px">
        <div style="width:44px;height:44px;border-radius:8px;overflow:hidden;background:#f2f6f3;display:grid;place-items:center;font-size:24px">
          ${isSafeImg(it.img) ? `<img src="${escapeHTML(it.img)}" style="width:100%;height:100%;object-fit:cover">` : escapeHTML(it.emoji)}
        </div>
        <div><b>${escapeHTML(it.name)}</b><small style="display:block;color:var(--muted)">${money(it.price)} / ${escapeHTML(it.unit)}</small></div>
      </div>
      <button type="button" class="btn-outline-sm" data-rep-editprod="${it.id}">📸 দাম ও ছবি আপডেট</button>
    </div>
  `).join("");
  prodBox.querySelectorAll("[data-rep-editprod]").forEach(b => {
    b.onclick = () => {
      const it = getItemById(b.dataset.repEditprod); if (!it) return;
      repEditingProdId = it.id; pendingRepImgData = it.img || "";
      getEl("repEditProdBox").hidden = false;
      getEl("repEditProdName").textContent = `আপডেট: ${it.name} (${it.unit})`;
      getEl("repEditProdPrice").value = it.price; getEl("repEditProdFile").value = ""; getEl("repEditMsg").textContent = "";
      getEl("repEditProdPreview").innerHTML = isSafeImg(pendingRepImgData) ? `<img src="${escapeHTML(pendingRepImgData)}" alt="">` : "";
      getEl("repEditProdBox").scrollIntoView({ behavior: "smooth", block: "center" });
    };
  });
}

getEl("repEditProdFile").addEventListener("change", function () {
  if (this.files[0]) compressImageFile(this.files[0], url => { pendingRepImgData = url; getEl("repEditProdPreview").innerHTML = `<img src="${url}" alt="">`; });
});
getEl("repCancelProdBtn").onclick = () => { getEl("repEditProdBox").hidden = true; repEditingProdId = null; };
getEl("repSaveProdBtn").onclick = () => {
  const it = getItemById(repEditingProdId), newPrice = Number(getEl("repEditProdPrice").value);
  if (!it || !newPrice || newPrice <= 0) { getEl("repEditMsg").textContent = "সঠিক দাম লিখুন।"; return; }
  it.price = newPrice; if (pendingRepImgData) it.img = pendingRepImgData;
  DB.saveProducts(products); drawProducts(); updateCartUI(); renderRepWorkspace();
  getEl("repEditMsg").textContent = "✅ বাজারের নতুন দাম ও ছবি লাইভ আপডেট হয়েছে!";
};

/* ========== ১৬. অ্যাডমিন প্যানেল ========== */
getEl("adminLoginBtn").onclick = () => {
  if (getEl("adminPinInput").value.trim() !== settings.adminPin) { getEl("adminLoginMsg").textContent = "ভুল অ্যাডমিন পিন! (ডিফল্ট: 1234)"; return; }
  adminLoggedIn = true; getEl("adminAuthBox").hidden = true; getEl("adminWorkspace").hidden = false; getEl("adminLoginMsg").textContent = "";
  renderAdminAll();
};
getEl("adminLogoutBtn").onclick = () => { adminLoggedIn = false; getEl("adminAuthBox").hidden = false; getEl("adminWorkspace").hidden = true; getEl("adminPinInput").value = ""; };

const adminTabs = [
  ["admTabOrders", "admPanelOrders"], ["admTabParcels", "admPanelParcels"],
  ["admTabProducts", "admPanelProducts"], ["admTabReps", "admPanelReps"],
  ["admTabBiz", "admPanelBiz"], ["admTabAccounts", "admPanelAccounts"],
  ["admTabHR", "admPanelHR"], ["admTabSettings", "admPanelSettings"]
];
adminTabs.forEach(([tabId, panelId]) => {
  getEl(tabId).onclick = () => {
    adminTabs.forEach(([t, p]) => { getEl(t).classList.toggle("active", t === tabId); getEl(p).classList.toggle("show", p === panelId); });
    if (tabId === "admTabAccounts") renderAdminAccounts();
    if (tabId === "admTabHR") renderAdminHR();
  };
});

function renderAdminAll() {
  if (!adminLoggedIn) return;
  renderAdminStats(); renderAdminOrders(); renderAdminParcels();
  renderAdminProducts(); renderAdminReps(); renderAdminBiz();
  renderAdminAccounts(); renderAdminHR(); loadAdminSettingsForm();
}

function renderAdminStats() {
  const orders = DB.getOrders(), parcels = DB.getParcels(), reps = DB.getReps().filter(r => r.status === "approved");
  const totalSales = orders.filter(o => o.status !== "বাতিল").reduce((s, o) => s + Number(o.grandTotal || 0), 0);
  getEl("adminStatsGrid").innerHTML = `
    <div class="stat-card"><small>মোট বাজার অর্ডার</small><strong>${toBnDigits(orders.length)}</strong></div>
    <div class="stat-card"><small>পার্সেল রিকুইজেশন</small><strong>${toBnDigits(parcels.length)}</strong></div>
    <div class="stat-card"><small>মোট বিক্রয়</small><strong>${money(totalSales)}</strong></div>
    <div class="stat-card"><small>সক্রিয় প্রতিনিধি</small><strong>${toBnDigits(reps.length)}</strong></div>
  `;
}

function renderAdminOrders() {
  const box = getEl("adminOrdersList"), orders = DB.getOrders(), reps = DB.getReps().filter(r => r.status === "approved");
  if (!orders.length) { box.innerHTML = `<p class="muted-text">এখনো কোনো বাজার অর্ডার আসেনি।</p>`; return; }
  box.innerHTML = orders.map(o => `
    <div class="item-row-card">
      <p><b>${escapeHTML(o.orderNo)}</b> — ${escapeHTML(o.customerName)} (${escapeHTML(o.phone)}) <span class="status-pill">${escapeHTML(o.status)}</span></p>
      <p>পণ্য: ${o.items.map(i => `${escapeHTML(i.name)} (${escapeHTML(i.qtyText)})`).join(", ")}</p>
      <p>ঠিকানা: ${escapeHTML(o.address.details)}, ${escapeHTML(o.address.areaName || "")} (${escapeHTML(o.address.areaType)}), ${escapeHTML(o.address.upazila)}</p>
      <p>ওজন: ${weightBn(o.totalWeightKg)} • বিল: <b>${money(o.grandTotal)}</b> ${o.assignedRepName ? `• প্রতিনিধি: <b>${escapeHTML(o.assignedRepName)}</b>` : ""}</p>
      <div class="form-grid-2" style="margin-top:8px">
        <select data-assign-orep="${escapeHTML(o.orderNo)}">
          <option value="">প্রতিনিধি নির্বাচন করুন</option>
          ${reps.map(r => `<option value="${r.id}" ${Number(o.assignedRepId) === Number(r.id) ? "selected" : ""}>${escapeHTML(r.name)} (${escapeHTML(r.upazila)})</option>`).join("")}
        </select>
        <select data-adm-ost="${escapeHTML(o.orderNo)}">
          ${["অনুমোদনের অপেক্ষায়", "প্রতিনিধির কাছে পাঠানো হয়েছে", "বাজার সংগ্রহ চলছে", "ডেলিভারির পথে", "ডেলিভারি সম্পন্ন", "বাতিল"].map(st => `<option ${o.status === st ? "selected" : ""}>${st}</option>`).join("")}
        </select>
      </div>
    </div>
  `).join("");
  box.querySelectorAll("[data-assign-orep]").forEach(sel => {
    sel.onchange = () => {
      const list = DB.getOrders(), target = list.find(x => x.orderNo === sel.dataset.assignOrep), rep = DB.getReps().find(r => Number(r.id) === Number(sel.value));
      if (target) { target.assignedRepId = rep ? rep.id : null; target.assignedRepName = rep ? rep.name : ""; if (rep && target.status === "অনুমোদনের অপেক্ষায়") target.status = "প্রতিনিধির কাছে পাঠানো হয়েছে"; DB.saveOrders(list); renderAdminOrders(); }
    };
  });
  box.querySelectorAll("[data-adm-ost]").forEach(sel => {
    sel.onchange = () => {
      const list = DB.getOrders(), target = list.find(x => x.orderNo === sel.dataset.admOst);
      if (target) { target.status = sel.value; DB.saveOrders(list); renderAdminOrders(); renderAdminStats(); renderAdminAccounts(); }
    };
  });
}

function renderAdminParcels() {
  const box = getEl("adminDeliveryList"), parcels = DB.getParcels(), reps = DB.getReps().filter(r => r.status === "approved");
  if (!parcels.length) { box.innerHTML = `<p class="muted-text">এখনো কোনো পার্সেল রিকুইজেশন আসেনি।</p>`; return; }
  box.innerHTML = parcels.map((p, idx) => `
    <div class="item-row-card">
      <p><b>${escapeHTML(p.reqNo)}</b> — ${escapeHTML(p.product)} (${weightBn(p.weightKg)}) <span class="status-pill pending">${escapeHTML(p.status)}</span></p>
      <p>সংগ্রহের স্থান: ${escapeHTML(p.pickup.details)} (${escapeHTML(p.pickup.upazila)}, ${escapeHTML(p.pickup.district)}) | প্রেরক: ${escapeHTML(p.pickup.senderName)} (${escapeHTML(p.pickup.senderPhone)})</p>
      <p>গন্তব্য: ${escapeHTML(p.destination.details)} (${escapeHTML(p.destination.upazila)}, ${escapeHTML(p.destination.district)}) | প্রাপক: ${escapeHTML(p.destination.receiverName)} (${escapeHTML(p.destination.receiverPhone)})</p>
      <p>সময়: ${escapeHTML(p.deliveryTime)} | বাহন: ${escapeHTML(p.vehicle || "প্রয়োজন অনুযায়ী")} ${p.note ? `| নোট: ${escapeHTML(p.note)}` : ""}</p>
      <div class="form-grid-3" style="margin-top:8px;align-items:end">
        <div><label>চূড়ান্ত চার্জ (৳)</label><input type="number" id="admPCharge-${idx}" value="${p.adminCharge ?? ""}" placeholder="চার্জ লিখুন"></div>
        <div><label>প্রতিনিধি নির্বাচন</label><select id="admPRep-${idx}"><option value="">প্রতিনিধি বাছাই</option>${reps.map(r => `<option value="${r.id}" ${Number(p.assignedRepId) === Number(r.id) ? "selected" : ""}>${escapeHTML(r.name)} (${escapeHTML(r.upazila)})</option>`).join("")}</select></div>
        <button type="button" class="btn-primary-sm" data-send-parcel="${idx}">চার্জ সেট ও প্রেরণ করুন</button>
      </div>
    </div>
  `).join("");
  box.querySelectorAll("[data-send-parcel]").forEach(btn => {
    btn.onclick = () => {
      const idx = Number(btn.dataset.sendParcel), ch = Number(getEl(`admPCharge-${idx}`).value), repId = Number(getEl(`admPRep-${idx}`).value);
      if (!ch || ch <= 0 || !repId) { alert("সঠিক চার্জ ও বাজার প্রতিনিধি নির্বাচন করুন।"); return; }
      const rep = DB.getReps().find(r => Number(r.id) === repId), list = DB.getParcels();
      list[idx].adminCharge = ch; list[idx].assignedRepId = repId; list[idx].assignedRepName = rep ? rep.name : ""; list[idx].status = "প্রতিনিধির কাছে পাঠানো হয়েছে";
      DB.saveParcels(list); renderAdminParcels(); renderAdminAccounts();
    };
  });
}

/* পণ্য ব্যবস্থাপনা */
getEl("admProdFile").addEventListener("change", function () {
  if (this.files[0]) compressImageFile(this.files[0], url => { pendingAdmImgData = url; getEl("admProdImgPreview").innerHTML = `<img src="${url}" alt="">`; });
});
function renderAdminProducts() {
  getEl("adminProductList").innerHTML = products.map(it => `
    <div class="item-row-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <div style="display:flex;align-items:center;gap:10px">
        <div style="width:48px;height:48px;border-radius:8px;overflow:hidden;background:#f2f6f3;display:grid;place-items:center;font-size:26px">${isSafeImg(it.img) ? `<img src="${escapeHTML(it.img)}" style="width:100%;height:100%;object-fit:cover">` : escapeHTML(it.emoji)}</div>
        <div><b>${escapeHTML(it.name)}</b> (${escapeHTML(it.cat)}) — ${money(it.price)} / ${escapeHTML(it.unit)}<small style="display:block;color:var(--muted)">১ ${escapeHTML(it.unit)} = ${toBnDigits(it.kgPerUnit)} কেজি • পৌরসভা: ${money(priceForArea(it, "পৌরসভা"))} • সিটি: ${money(priceForArea(it, "সিটি কর্পোরেশন"))}</small></div>
      </div>
      <div class="btn-row" style="margin-top:0">
        <button type="button" class="btn-outline-sm" data-adm-eprod="${it.id}">এডিট</button>
        <button type="button" class="btn-danger-sm" data-adm-dprod="${it.id}">ডিলিট</button>
      </div>
    </div>
  `).join("");
  getEl("adminProductList").querySelectorAll("[data-adm-eprod]").forEach(b => {
    b.onclick = () => {
      const it = getItemById(b.dataset.admEprod); if (!it) return;
      editingProdId = it.id; pendingAdmImgData = it.img || "";
      getEl("admProdName").value = it.name; getEl("admProdCat").value = it.cat; getEl("admProdUnit").value = it.unit;
      getEl("admProdKgPerUnit").value = it.kgPerUnit; getEl("admProdPrice").value = it.price;
      getEl("admProdPriceDiv").value = it.priceDiv || ""; getEl("admProdPriceCity").value = it.priceCity || "";
      getEl("admProdImg").value = (it.img && it.img.startsWith("http")) ? it.img : "";
      getEl("admProdEmoji").value = it.emoji || ""; getEl("admProdNote").value = it.note || "";
      getEl("admProdImgPreview").innerHTML = isSafeImg(it.img) ? `<img src="${escapeHTML(it.img)}" alt="">` : "";
      getEl("admProdCancelBtn").hidden = false; getEl("admProdMsg").textContent = `এডিট করছেন: ${it.name}`;
    };
  });
  getEl("adminProductList").querySelectorAll("[data-adm-dprod]").forEach(b => {
    b.onclick = () => {
      if (!confirm("পণ্যটি ডিলিট করবেন?")) return;
      products = products.filter(x => x.id !== Number(b.dataset.admDprod)); DB.saveProducts(products); renderAdminProducts(); drawProducts();
    };
  });
}
function clearAdmProdForm() {
  editingProdId = null; pendingAdmImgData = "";
  ["admProdName", "admProdPrice", "admProdPriceDiv", "admProdPriceCity", "admProdImg", "admProdEmoji", "admProdNote", "admProdFile"].forEach(id => { if (getEl(id)) getEl(id).value = ""; });
  getEl("admProdKgPerUnit").value = "1"; getEl("admProdImgPreview").innerHTML = ""; getEl("admProdCancelBtn").hidden = true;
}
getEl("admProdCancelBtn").onclick = () => { clearAdmProdForm(); getEl("admProdMsg").textContent = ""; };
getEl("admProdSaveBtn").onclick = () => {
  const name = getEl("admProdName").value.trim(), cat = getEl("admProdCat").value, unit = getEl("admProdUnit").value;
  const kgPerUnit = parseFloat(getEl("admProdKgPerUnit").value) || 1, price = Number(getEl("admProdPrice").value);
  const priceDiv = Number(getEl("admProdPriceDiv").value) || 0, priceCity = Number(getEl("admProdPriceCity").value) || 0;
  const img = pendingAdmImgData || getEl("admProdImg").value.trim(), emoji = getEl("admProdEmoji").value.trim() || "🛒", note = getEl("admProdNote").value.trim(), msg = getEl("admProdMsg");
  if (!name || !price || price <= 0) { msg.textContent = "পণ্যের নাম ও সঠিক বেস দাম দিন।"; return; }
  const payload = { name, cat, unit, kgPerUnit, price, priceDiv: priceDiv || undefined, priceCity: priceCity || undefined, img, emoji, note };
  if (editingProdId) { Object.assign(getItemById(editingProdId), payload); msg.textContent = "✅ পণ্য আপডেট হয়েছে!"; }
  else { products.push({ id: Date.now(), ...payload }); msg.textContent = "✅ নতুন পণ্য যোগ হয়েছে!"; }
  DB.saveProducts(products); clearAdmProdForm(); renderAdminProducts(); drawProducts(); updateCartUI();
};

/* বাজার প্রতিনিধি */
function renderAdminReps() {
  const reps = DB.getReps();
  getEl("repList").innerHTML = !reps.length ? `<p class="muted-text">কোনো বাজার প্রতিনিধি নেই।</p>` : reps.map(r => `
    <div class="item-row-card">
      <p><b>${escapeHTML(r.name)}</b> <span class="status-pill ${r.status === "approved" ? "" : "pending"}">${r.status === "approved" ? "অনুমোদিত" : "অনুমোদনের অপেক্ষায়"}</span></p>
      <p>মোবাইল: <a href="tel:${escapeHTML(r.phone)}">${escapeHTML(r.phone)}</a> • পিন: <code>${escapeHTML(r.pin)}</code></p>
      <p>এলাকা: ${escapeHTML(r.upazila || "")}, ${escapeHTML(r.district || "")} • বাজার: ${escapeHTML(r.market || "")}</p>
      <div class="btn-row">
        ${r.status !== "approved" ? `<button type="button" class="btn-primary-sm" data-app-rep="${r.id}">✅ অনুমোদন দিন</button>` : ""}
        <button type="button" class="btn-danger-sm" data-del-rep="${r.id}">ডিলিট</button>
      </div>
    </div>
  `).join("");
  getEl("repList").querySelectorAll("[data-app-rep]").forEach(b => {
    b.onclick = () => { const list = DB.getReps(), t = list.find(x => Number(x.id) === Number(b.dataset.appRep)); if (t) { t.status = "approved"; DB.saveReps(list); renderAdminReps(); renderAdminStats(); } };
  });
  getEl("repList").querySelectorAll("[data-del-rep]").forEach(b => {
    b.onclick = () => { if (!confirm("প্রতিনিধি মুছবেন?")) return; DB.saveReps(DB.getReps().filter(x => Number(x.id) !== Number(b.dataset.delRep))); renderAdminReps(); renderAdminStats(); };
  });
}
getEl("admRepSaveBtn").onclick = () => {
  const v = id => getEl(id)?.value.trim() || "";
  const name = v("admRepName"), phone = v("admRepPhone"), pin = v("admRepPin") || "1234", district = v("admRepDist"), upazila = v("admRepUpa"), market = v("admRepMarket");
  if (!name || !validPhone(phone) || !market) { alert("প্রতিনিধির নাম, সঠিক মোবাইল ও বাজারের নাম দিন।"); return; }
  const reps = DB.getReps(); reps.push({ id: Date.now(), name, phone: cleanPhone(phone), pin, district, upazila, market, status: "approved" });
  DB.saveReps(reps); ["admRepName", "admRepPhone", "admRepMarket"].forEach(id => { if (getEl(id)) getEl(id).value = ""; });
  renderAdminReps(); renderAdminStats();
};

/* ব্যবসায়ী ডিরেক্টরি */
function renderAdminBiz() {
  const q = (getEl("bizFilterArea")?.value || "").trim().toLowerCase();
  const list = DB.getBiz().filter(b => !q || [b.shop, b.owner, b.market, b.upazila, b.district, b.category].some(f => String(f || "").toLowerCase().includes(q)));
  getEl("bizList").innerHTML = !list.length ? `<p class="muted-text">কোনো ব্যবসায়ী পাওয়া যায়নি।</p>` : list.map(b => `
    <div class="item-row-card">
      <p><b>${escapeHTML(b.shop)}</b> <span class="status-pill">${escapeHTML(b.category)}</span></p>
      <p>প্রোপ্রাইটর: <b>${escapeHTML(b.owner)}</b> • মোবাইল: <a href="tel:${escapeHTML(b.phone)}">${escapeHTML(b.phone)}</a></p>
      <p>বাজার: ${escapeHTML(b.market)}, ${escapeHTML(b.upazila)}, ${escapeHTML(b.district)} • ঠিকানা: ${escapeHTML(b.addr)}</p>
      <div class="btn-row"><button type="button" class="btn-outline-sm" data-ebiz="${b.id}">এডিট</button><button type="button" class="btn-danger-sm" data-dbiz="${b.id}">ডিলিট</button></div>
    </div>
  `).join("");
  getEl("bizList").querySelectorAll("[data-ebiz]").forEach(btn => {
    btn.onclick = () => {
      const b = DB.getBiz().find(x => Number(x.id) === Number(btn.dataset.ebiz)); if (!b) return;
      editingBizId = b.id; getEl("bizShop").value = b.shop; getEl("bizOwner").value = b.owner; getEl("bizCategory").value = b.category;
      getEl("bizDist").value = b.district; getEl("bizDist").dispatchEvent(new Event("change")); getEl("bizUpa").value = b.upazila;
      getEl("bizMarket").value = b.market; getEl("bizAddr").value = b.addr; getEl("bizPhone").value = b.phone; getEl("bizCancelBtn").hidden = false;
    };
  });
  getEl("bizList").querySelectorAll("[data-dbiz]").forEach(btn => {
    btn.onclick = () => { if (!confirm("ব্যবসায়ীর তথ্য মুছবেন?")) return; DB.saveBiz(DB.getBiz().filter(x => Number(x.id) !== Number(btn.dataset.dbiz))); renderAdminBiz(); };
  });
}
if (getEl("bizFilterArea")) getEl("bizFilterArea").addEventListener("input", renderAdminBiz);
getEl("bizCancelBtn").onclick = () => { editingBizId = null; ["bizShop", "bizOwner", "bizMarket", "bizAddr", "bizPhone"].forEach(id => { getEl(id).value = ""; }); getEl("bizCancelBtn").hidden = true; };
getEl("bizSaveBtn").onclick = () => {
  const v = id => getEl(id)?.value.trim() || "";
  const shop = v("bizShop"), owner = v("bizOwner"), category = v("bizCategory"), district = v("bizDist"), upazila = v("bizUpa"), market = v("bizMarket"), addr = v("bizAddr"), phone = v("bizPhone");
  if (!shop || !owner || !district || !upazila || !market || !addr || !validPhone(phone)) { alert("দোকান, প্রোপ্রাইটর, এলাকা, ঠিকানা ও সঠিক মোবাইল দিন।"); return; }
  const list = DB.getBiz(), payload = { shop, owner, category, district, upazila, market, addr, phone: cleanPhone(phone) };
  if (editingBizId) { Object.assign(list.find(x => Number(x.id) === Number(editingBizId)), payload); editingBizId = null; getEl("bizCancelBtn").hidden = true; }
  else list.unshift({ id: Date.now(), ...payload });
  DB.saveBiz(list); ["bizShop", "bizOwner", "bizMarket", "bizAddr", "bizPhone"].forEach(id => { getEl(id).value = ""; }); renderAdminBiz();
};

/* ========== ১৭. হিসাব বিভাগ (Accounts & Ledger) ========== */
if (getEl("accDate")) getEl("accDate").value = todayISO();

function renderAdminAccounts() {
  const orders = DB.getOrders().filter(o => o.status !== "বাতিল");
  const parcels = DB.getParcels().filter(p => p.adminCharge != null);
  const ledger = DB.getLedger();

  const orderIncome = orders.reduce((s, o) => s + Number(o.grandTotal || 0), 0);
  const parcelIncome = parcels.reduce((s, p) => s + Number(p.adminCharge || 0), 0);
  const extraIncome = ledger.filter(x => x.type === "আয়").reduce((s, x) => s + Number(x.amount || 0), 0);
  const totalExpense = ledger.filter(x => x.type === "ব্যয়").reduce((s, x) => s + Number(x.amount || 0), 0);
  const netBalance = (orderIncome + parcelIncome + extraIncome) - totalExpense;

  getEl("accountsStatsGrid").innerHTML = `
    <div class="stat-card"><small>বাজার অর্ডার আয়</small><strong>${money(orderIncome)}</strong></div>
    <div class="stat-card"><small>পার্সেল ডেলিভারি আয়</small><strong>${money(parcelIncome)}</strong></div>
    <div class="stat-card"><small>মোট ব্যয় (বেতনসহ)</small><strong style="color:var(--danger)">${money(totalExpense)}</strong></div>
    <div class="stat-card"><small>নিট ব্যালেন্স (আয়-ব্যয়)</small><strong style="color:${netBalance >= 0 ? "var(--primary-dark)" : "var(--danger)"}">${money(netBalance)}</strong></div>
  `;

  const filter = getEl("accFilterType")?.value || "all";
  const shown = ledger.filter(x => filter === "all" || x.type === filter);
  getEl("accLedgerList").innerHTML = !shown.length
    ? `<p class="muted-text">লেজারে কোনো আয় বা ব্যয় এন্ট্রি নেই।</p>`
    : shown.map(item => `
      <div class="item-row-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <div>
          <p><span class="status-pill ${item.type === "ব্যয়" ? "danger" : ""}">${escapeHTML(item.type)}</span> <b>${escapeHTML(item.category)}</b> • ${escapeHTML(item.date)}</p>
          <p>${escapeHTML(item.note)}</p>
        </div>
        <div style="display:flex;align-items:center;gap:10px">
          <b style="color:${item.type === "ব্যয়" ? "var(--danger)" : "var(--primary)"}">${item.type === "ব্যয়" ? "-" : "+"}${money(item.amount)}</b>
          <button type="button" class="btn-danger-sm" data-del-acc="${item.id}">মুছুন</button>
        </div>
      </div>
    `).join("");

  getEl("accLedgerList").querySelectorAll("[data-del-acc]").forEach(btn => {
    btn.onclick = () => {
      if (!confirm("এই হিসাব এন্ট্রিটি মুছবেন?")) return;
      DB.saveLedger(DB.getLedger().filter(x => Number(x.id) !== Number(btn.dataset.delAcc)));
      renderAdminAccounts();
    };
  });
}

if (getEl("accFilterType")) getEl("accFilterType").addEventListener("change", renderAdminAccounts);
getEl("accSaveBtn").onclick = () => {
  const type = getEl("accType").value, category = getEl("accCategory").value;
  const amount = Number(getEl("accAmount").value), date = getEl("accDate").value || todayISO(), note = getEl("accNote").value.trim();
  const msg = getEl("accMsg");
  if (!amount || amount <= 0 || !note) { msg.textContent = "সঠিক টাকার পরিমাণ ও বিবরণ দিন।"; return; }
  const ledger = DB.getLedger();
  ledger.unshift({ id: Date.now(), type, category, amount, date, note });
  DB.saveLedger(ledger);
  getEl("accAmount").value = ""; getEl("accNote").value = "";
  msg.textContent = "✅ হিসাব লেজারে যুক্ত হয়েছে!";
  renderAdminAccounts();
};

/* ========== ১৮. HR ও কর্মীদের বেতন-ভাতা ========== */
if (getEl("hrJoinDate")) getEl("hrJoinDate").value = todayISO();
if (getEl("hrPayMonth")) getEl("hrPayMonth").value = thisMonthISO();

function updateNetPayPreview() {
  const base = Number(getEl("hrPayBaseTotal").value) || 0;
  const bonus = Number(getEl("hrPayBonus").value) || 0;
  const ded = Number(getEl("hrPayDeduction").value) || 0;
  const net = Math.max(0, base + bonus - ded);
  getEl("hrPayNetPreview").textContent = `নিট প্রদেয় বেতন-ভাতা: ${money(net)}`;
  return net;
}
["hrPayBonus", "hrPayDeduction"].forEach(id => {
  if (getEl(id)) getEl(id).addEventListener("input", updateNetPayPreview);
});

function renderAdminHR() {
  const emps = DB.getEmployees(), payroll = DB.getPayroll();
  const activeEmps = emps.filter(e => e.status === "সক্রিয়");
  const monthlyBudget = activeEmps.reduce((s, e) => s + Number(e.basic || 0) + Number(e.allowance || 0), 0);
  const curMonth = thisMonthISO();
  const paidThisMonth = payroll.filter(p => p.month === curMonth).reduce((s, p) => s + Number(p.netPaid || 0), 0);

  getEl("hrStatsGrid").innerHTML = `
    <div class="stat-card"><small>মোট কর্মী</small><strong>${toBnDigits(emps.length)}</strong></div>
    <div class="stat-card"><small>সক্রিয় কর্মী</small><strong>${toBnDigits(activeEmps.length)}</strong></div>
    <div class="stat-card"><small>মাসিক বেতন বাজেট</small><strong>${money(monthlyBudget)}</strong></div>
    <div class="stat-card"><small>চলতি মাসে পরিশোধিত</small><strong>${money(paidThisMonth)}</strong></div>
  `;

  getEl("hrEmployeeList").innerHTML = !emps.length ? `<p class="muted-text">কোনো কর্মী নেই।</p>` : emps.map(e => {
    const totalSal = Number(e.basic || 0) + Number(e.allowance || 0);
    return `
      <div class="item-row-card">
        <p><b>${escapeHTML(e.name)}</b> — ${escapeHTML(e.role)} <span class="status-pill ${e.status === "সক্রিয়" ? "" : "pending"}">${escapeHTML(e.status)}</span></p>
        <p>মোবাইল: <a href="tel:${escapeHTML(e.phone)}">${escapeHTML(e.phone)}</a> • যোগদান: ${escapeHTML(e.joinDate || "—")}</p>
        <p>মূল বেতন: ${money(e.basic)} + ভাতা: ${money(e.allowance)} = <b>মোট প্রাপ্য: ${money(totalSal)}</b></p>
        <div class="btn-row">
          <button type="button" class="btn-primary-sm" data-hr-pay="${e.id}">💵 বেতন পরিশোধ</button>
          <button type="button" class="btn-outline-sm" data-hr-edit="${e.id}">এডিট</button>
          <button type="button" class="btn-danger-sm" data-hr-del="${e.id}">ডিলিট</button>
        </div>
      </div>
    `;
  }).join("");

  getEl("hrEmployeeList").querySelectorAll("[data-hr-pay]").forEach(btn => {
    btn.onclick = () => {
      const emp = DB.getEmployees().find(x => Number(x.id) === Number(btn.dataset.hrPay));
      if (!emp) return;
      payingEmpId = emp.id;
      getEl("hrPayBox").hidden = false;
      getEl("hrPayEmpTitle").textContent = `💵 বেতন ও ভাতা পরিশোধ — ${emp.name} (${emp.role})`;
      getEl("hrPayMonth").value = thisMonthISO();
      getEl("hrPayBaseTotal").value = Number(emp.basic || 0) + Number(emp.allowance || 0);
      getEl("hrPayBonus").value = 0; getEl("hrPayDeduction").value = 0; getEl("hrPayNote").value = "";
      updateNetPayPreview();
      getEl("hrPayBox").scrollIntoView({ behavior: "smooth", block: "center" });
    };
  });

  getEl("hrEmployeeList").querySelectorAll("[data-hr-edit]").forEach(btn => {
    btn.onclick = () => {
      const emp = DB.getEmployees().find(x => Number(x.id) === Number(btn.dataset.hrEdit));
      if (!emp) return;
      editingEmpId = emp.id;
      getEl("hrName").value = emp.name; getEl("hrRole").value = emp.role; getEl("hrPhone").value = emp.phone;
      getEl("hrBasicSalary").value = emp.basic; getEl("hrAllowance").value = emp.allowance || 0;
      getEl("hrJoinDate").value = emp.joinDate || todayISO(); getEl("hrStatus").value = emp.status || "সক্রিয়";
      getEl("hrCancelBtn").hidden = false;
      getEl("hrMsg").textContent = `এডিট করছেন: ${emp.name}`;
    };
  });

  getEl("hrEmployeeList").querySelectorAll("[data-hr-del]").forEach(btn => {
    btn.onclick = () => {
      if (!confirm("এই কর্মীর তথ্য মুছে ফেলবেন?")) return;
      DB.saveEmployees(DB.getEmployees().filter(x => Number(x.id) !== Number(btn.dataset.hrDel)));
      renderAdminHR();
    };
  });

  getEl("hrPayrollHistory").innerHTML = !payroll.length ? `<p class="muted-text">এখনো কোনো বেতন পরিশোধ করা হয়নি।</p>` : payroll.map(p => `
    <div class="item-row-card">
      <p><b>${escapeHTML(p.empName)}</b> (${escapeHTML(p.empRole)}) • মাস: <b>${escapeHTML(p.month)}</b> <span class="status-pill">${escapeHTML(p.method)}</span></p>
      <p>মূল+ভাতা: ${money(p.baseTotal)} + বোনাস: ${money(p.bonus)} - কর্তন: ${money(p.deduction)} = <b>পরিশোধিত: ${money(p.netPaid)}</b></p>
      <p style="color:var(--muted)">তারিখ: ${escapeHTML(p.paidDate)} ${p.note ? `• নোট: ${escapeHTML(p.note)}` : ""}</p>
    </div>
  `).join("");
}

function clearHRForm() {
  editingEmpId = null;
  ["hrName", "hrPhone", "hrBasicSalary", "hrAllowance"].forEach(id => { if (getEl(id)) getEl(id).value = ""; });
  getEl("hrCancelBtn").hidden = true;
}
getEl("hrCancelBtn").onclick = () => { clearHRForm(); getEl("hrMsg").textContent = ""; };

getEl("hrSaveBtn").onclick = () => {
  const name = getEl("hrName").value.trim(), role = getEl("hrRole").value, phone = getEl("hrPhone").value.trim();
  const basic = Number(getEl("hrBasicSalary").value), allowance = Number(getEl("hrAllowance").value) || 0;
  const joinDate = getEl("hrJoinDate").value || todayISO(), status = getEl("hrStatus").value, msg = getEl("hrMsg");

  if (!name || !validPhone(phone) || !basic || basic <= 0) {
    msg.textContent = "কর্মীর নাম, সঠিক মোবাইল এবং মূল বেতন লিখুন।"; return;
  }
  const emps = DB.getEmployees(), payload = { name, role, phone: cleanPhone(phone), basic, allowance, joinDate, status };
  if (editingEmpId) {
    Object.assign(emps.find(x => Number(x.id) === Number(editingEmpId)), payload);
    msg.textContent = "✅ কর্মীর তথ্য আপডেট হয়েছে!";
  } else {
    emps.push({ id: Date.now(), ...payload });
    msg.textContent = "✅ নতুন কর্মী যুক্ত হয়েছে!";
  }
  DB.saveEmployees(emps); clearHRForm(); renderAdminHR();
};

getEl("hrPayCancelBtn").onclick = () => { getEl("hrPayBox").hidden = true; payingEmpId = null; };
getEl("hrPayConfirmBtn").onclick = () => {
  const emp = DB.getEmployees().find(x => Number(x.id) === Number(payingEmpId));
  if (!emp) return;
  const month = getEl("hrPayMonth").value || thisMonthISO();
  const baseTotal = Number(getEl("hrPayBaseTotal").value) || 0;
  const bonus = Number(getEl("hrPayBonus").value) || 0;
  const deduction = Number(getEl("hrPayDeduction").value) || 0;
  const netPaid = updateNetPayPreview();
  const method = getEl("hrPayMethod").value, note = getEl("hrPayNote").value.trim();

  const payroll = DB.getPayroll();
  payroll.unshift({ id: Date.now(), empId: emp.id, empName: emp.name, empRole: emp.role, month, baseTotal, bonus, deduction, netPaid, method, note, paidDate: todayISO() });
  DB.savePayroll(payroll);

  // স্বয়ংক্রিয়ভাবে হিসাব বিভাগের ব্যয়ের খাতায় যুক্ত করা
  const ledger = DB.getLedger();
  ledger.unshift({
    id: Date.now() + 1,
    type: "ব্যয়",
    category: "কর্মী বেতন-ভাতা",
    amount: netPaid,
    date: todayISO(),
    note: `${emp.name} (${emp.role}) — ${month} মাসের বেতন-ভাতা (${method})${note ? " • " + note : ""}`
  });
  DB.saveLedger(ledger);

  getEl("hrPayBox").hidden = true; payingEmpId = null;
  getEl("hrMsg").textContent = `✅ ${emp.name}-এর বেতন ${money(netPaid)} পরিশোধ হয়েছে এবং হিসাব বিভাগে ব্যয় হিসেবে যুক্ত হয়েছে!`;
  renderAdminHR();
  renderAdminAccounts();
};

/* ========== ১৯. সেটিংস ও রিসেট ========== */
function loadAdminSettingsForm() {
  getEl("setServiceCharge").value = settings.serviceCharge;
  getEl("setSlab5").value = settings.slabs.s5; getEl("setSlab10").value = settings.slabs.s10;
  getEl("setSlab15").value = settings.slabs.s15; getEl("setSlab20").value = settings.slabs.s20;
  getEl("setSlab30").value = settings.slabs.s30; getEl("setSlab40").value = settings.slabs.s40;
  getEl("setAdminPin").value = settings.adminPin;
}

getEl("saveSettingsBtn").onclick = () => {
  settings = {
    serviceCharge: Number(getEl("setServiceCharge").value) || 25,
    slabs: {
      s5: Number(getEl("setSlab5").value) || 25, s10: Number(getEl("setSlab10").value) || 50,
      s15: Number(getEl("setSlab15").value) || 75, s20: Number(getEl("setSlab20").value) || 100,
      s30: Number(getEl("setSlab30").value) || 125, s40: Number(getEl("setSlab40").value) || 150
    },
    adminPin: getEl("setAdminPin").value.trim() || "1234"
  };
  DB.saveSettings(settings); updateCartUI();
  getEl("settingsMsg").textContent = "✅ চার্জ ও সেটিংস সংরক্ষিত হয়েছে!";
};

getEl("resetDemoDataBtn").onclick = () => {
  if (!confirm("সব ডেমো অর্ডার, হিসাব, HR ও সেটিংস শুরুতে ফিরিয়ে আনবেন?")) return;
  ["tb_products_v2", "tb_orders_v2", "tb_parcels_v2", "tb_reps_v2", "tb_biz_v2", "tb_ledger_v2", "tb_hr_v2", "tb_payroll_v2", "tb_settings_v2", "tb_customer_v2", "tb_active_loc_v2"].forEach(k => localStorage.removeItem(k));
  location.reload();
};

/* ========== ২০. অ্যাপ শুরু ========== */
updateLocationBadges();
renderCustomerAccount();
drawProducts();
updateCartUI();

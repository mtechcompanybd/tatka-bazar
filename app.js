import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyArsxDdXJHuxvs7ggIXsGkoSYFW0y1L4V8",
  authDomain: "tatka-bazar-b5ed0.firebaseapp.com",
  projectId: "tatka-bazar-b5ed0",
  storageBucket: "tatka-bazar-b5ed0.firebasestorage.app",
  messagingSenderId: "1057084578664",
  appId: "1:1057084578664:web:544ea9e914afcbbd7694dd",
  measurementId: "G-9L922KXN03"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const fsDocRef = doc(db, "tatka_bazar_v3", "main_state");
let _applyingCloudSnapshot = false;

/* TATKA BAZAR - COMPLETE APP LOGIC v3 | A Brand of M-Tech (Firebase-Ready) */
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});

/* ========== ১. ইউটিলিটি ========== */
function toEnDigits(s) { const b = "০১২৩৪৫৬৭৮৯"; return String(s ?? "").replace(/[০-৯]/g, d => b.indexOf(d)); }
function toBnDigits(s) { const b = "০১২৩৪৫৬৭৮৯"; return String(s ?? "").replace(/\d/g, d => b[d]); }
function normBn(s) { return String(s ?? "").normalize("NFC").replace(/য\u09BC/g, "য়").trim(); }
function money(n) { return "৳" + Number(n || 0).toLocaleString("bn-BD"); }
function weightBn(w) { return toBnDigits(Number(w || 0).toFixed(2)) + " কেজি"; }
function distBn(d) { return toBnDigits(Number(d || 0).toFixed(1)) + " কিমি"; }
function getEl(id) { return document.getElementById(id); }
function esc(v) { return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c])); }
function isSafeImg(src) { return typeof src === "string" && (/^https?:\/\//i.test(src) || /^data:image\//i.test(src)); }
function cleanPhone(p) { return toEnDigits(p).replace(/[\s-]/g, ""); }
function validPhone(p) { return /^(?:\+?88)?01[3-9]\d{8}$/.test(cleanPhone(p)); }
function makeId(pre) { return pre + "-" + Date.now().toString().slice(-7); }
function todayISO() { return new Date().toISOString().slice(0, 10); }
function thisMonthISO() { return new Date().toISOString().slice(0, 7); }
function nowTimeHM() { const d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }

/* ডিসপ্যাচ জিরো পয়েন্ট (কেশবপুর বাজার কেন্দ্র) ও ওয়ার্ড/গ্রামের আনুমানিক দূরত্ব */
const DISPATCH_ZERO_POINT = { lat: 22.8535, lng: 89.2205 };
const WARD_VILLAGE_DISTANCES = {
  "১ নং ওয়ার্ড": 1.0,
  "২ নং ওয়ার্ড": 1.8,
  "৩ নং ওয়ার্ড": 2.5,
  "৪ নং ওয়ার্ড": 3.2,
  "৫ নং ওয়ার্ড": 4.5,
  "৬ নং ওয়ার্ড": 6.0,
  "৭ নং ওয়ার্ড": 7.5,
  "৮ নং ওয়ার্ড": 9.0,
  "৯ নং ওয়ার্ড": 11.0,
  "মজিদপুর": 5.2,
  "কায়েমখোলা": 3.5,
  "বাকাবর্শী": 4.2,
  "চাঁদড়া": 6.5,
  "সুফলাকাটি": 6.8,
  "রামপুর": 7.4,
  "নারায়ণপুর": 8.2,
  "সাগরদাঁড়ী": 14.5,
  "শেখপুরা": 13.8,
  "ত্রিমোহিনী": 9.2,
  "গৌরিঘোনা": 8.0,
  "পাজিয়া": 5.8,
  "বিদ্যানন্দকাটি": 7.0,
  "মঙ্গলকোট": 8.6,
  "সাতবাড়িয়া": 6.4,
  "হাসানপুর": 10.5
};

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = x => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

/* ========== ২. ডিফল্ট ডেটা ও DB লেয়ার ========== */
const DEFAULT_CATEGORIES = [
  { id: "নিত্যপ্রয়োজনীয়", name: "নিত্যপ্রয়োজনীয়", emoji: "🍚" },
  { id: "তরকারি ও শাকসবজি", name: "তরকারি ও শাকসবজি", emoji: "🥬" },
  { id: "মাছ ও মাংস", name: "মাছ ও মাংস", emoji: "🐟" },
  { id: "মসলা", name: "মসলা", emoji: "🌶️" },
  { id: "কসমেটিক্স", name: "কসমেটিক্স", emoji: "🧴" },
  { id: "শিশুদের পণ্য", name: "শিশুদের পণ্য", emoji: "🍼" },
  { id: "অন্যান্য", name: "অন্যান্য", emoji: "🥚" }
];

const DEFAULT_PRODUCTS = [
  { id: 1, name: "মিনিকেট চাল", cat: "নিত্যপ্রয়োজনীয়", cost: 66, price: 72, unit: "কেজি", kgPerUnit: 1, emoji: "🍚", img: "", note: "কেজি / গ্রামে অর্ডার করুন", negotiable: false },
  { id: 2, name: "মসুর ডাল", cat: "নিত্যপ্রয়োজনীয়", cost: 115, price: 125, unit: "কেজি", kgPerUnit: 1, emoji: "🫘", img: "", note: "", negotiable: false },
  { id: 3, name: "সয়াবিন তেল", cat: "নিত্যপ্রয়োজনীয়", cost: 162, price: 170, unit: "লিটার", kgPerUnit: 1.0, emoji: "🫗", img: "", note: "বোতল/প্যাকেজিংসহ মোট ওজন গণনা হবে", negotiable: false },
  { id: 4, name: "আলু", cat: "তরকারি ও শাকসবজি", cost: 28, price: 35, unit: "কেজি", kgPerUnit: 1, emoji: "🥔", img: "", note: "", negotiable: false },
  { id: 5, name: "টমেটো", cat: "তরকারি ও শাকসবজি", cost: 48, price: 60, unit: "কেজি", kgPerUnit: 1, emoji: "🍅", img: "", note: "", negotiable: false },
  { id: 6, name: "বেগুন", cat: "তরকারি ও শাকসবজি", cost: 45, price: 55, unit: "কেজি", kgPerUnit: 1, emoji: "🍆", img: "", note: "", negotiable: false },
  { id: 7, name: "পালং শাক", cat: "তরকারি ও শাকসবজি", cost: 10, price: 15, unit: "আঁটি", kgPerUnit: 0.25, emoji: "🥬", img: "", note: "প্যাকেজিংসহ ওজন যুক্ত হবে", negotiable: false },
  { id: 8, name: "লাল শাক", cat: "তরকারি ও শাকসবজি", cost: 10, price: 15, unit: "আঁটি", kgPerUnit: 0.25, emoji: "🌿", img: "", note: "প্যাকেজিংসহ ওজন যুক্ত হবে", negotiable: false },
  { id: 9, name: "রুই মাছ", cat: "মাছ ও মাংস", cost: 290, price: 320, unit: "কেজি", kgPerUnit: 1, emoji: "🐟", img: "", note: "", negotiable: false },
  { id: 10, name: "তেলাপিয়া মাছ", cat: "মাছ ও মাংস", cost: 170, price: 190, unit: "কেজি", kgPerUnit: 1, emoji: "🐠", img: "", note: "", negotiable: false },
  { id: 11, name: "ফার্মের ডিম", cat: "অন্যান্য", cost: 43, price: 48, unit: "হালি", kgPerUnit: 0.25, emoji: "🥚", img: "", note: "পিস, হালি বা ওজনে — ফাইনাল ওজন আপডেট হবে", negotiable: false },
  { id: 12, name: "হলুদ গুঁড়া", cat: "মসলা", cost: 230, price: 260, unit: "কেজি", kgPerUnit: 1, emoji: "🟡", img: "", note: "প্যাকেজিংসহ ওজন গণনা হবে", negotiable: false },
  { id: 13, name: "বডি লোশন (৪০০ মিলি)", cat: "কসমেটিক্স", cost: 195, price: 220, unit: "পিস", kgPerUnit: 0.48, emoji: "🧴", img: "", note: "বোতলসহ চূড়ান্ত ওজন গণনা হবে", negotiable: false },
  { id: 14, name: "বেবি ডায়াপার (প্যাক)", cat: "শিশুদের পণ্য", cost: 340, price: 380, unit: "পিস", kgPerUnit: 0.6, emoji: "🍼", img: "", note: "প্যাকেটসহ ওজন গণনা হবে", negotiable: false }
];

const DEFAULT_SETTINGS = {
  serviceCharge: 25,
  adminPin: "1234",
  lateTime: "09:30",
  bkashMerchant: "01911786336",
  nagadNo: "01911786336",
  rocketNo: "01911786336",
  bankInfo: "যোগাযোগের পর ব্যাংক অ্যাকাউন্ট নম্বর দেওয়া হবে",
  welcomeBonus: 0,
  cashbackPct: 0,
  checkoutPreviewDiscountType: "none",
  checkoutPreviewDiscountValue: 0,
  tickerActive: true,
  tickerText: "খুলনা বিভাগের প্রতিটি উপজেলা ও কাঁচাবাজারে বাজার প্রতিনিধি ও ডেলিভারি রাইডার নিয়োগ চলছে! আবেদন করতে এখানে ক্লিক করুন।"
};

const DEFAULT_REPS = [
  { id: 101, name: "রফিকুল ইসলাম (ডেমো)", phone: "01700000001", district: "যশোর", upazila: "কেশবপুর", market: "কেশবপুর কাঁচাবাজার", address: "পৌরসভা রোড", nid: "", pin: "1234", status: "approved" }
];

const DEFAULT_BIZ = [
  { id: 201, shop: "মায়ের দোয়া সবজি ঘর", owner: "আব্দুল করিম", category: "কাঁচাবাজার ও সবজি", district: "যশোর", upazila: "কেশবপুর", market: "কেশবপুর কাঁচাবাজার", addr: "সবজি পট্টি", phone: "01711000001" },
  { id: 202, shop: "বিসমিল্লাহ মুদি স্টোর", owner: "মোঃ সেলিম", category: "মুদি ও নিত্যপণ্য", district: "যশোর", upazila: "কেশবপুর", market: "কেশবপুর বড় বাজার", addr: "মেইন রোড", phone: "01811000002" }
];

const DEFAULT_EMPLOYEES = [
  { id: 301, empId: "EMP-101", name: "সুমাইয়া আক্তার", role: "Founder & CEO", phone: "01912751495", basic: 15000, allowance: 3000, joinDate: "2026-01-01", status: "সক্রিয়" },
  { id: 302, empId: "EMP-102", name: "মোঃ জিনারুল ইসলাম", role: "Co-Founder & COO", phone: "01911786336", basic: 15000, allowance: 3000, joinDate: "2026-01-01", status: "সক্রিয়" },
  { id: 303, empId: "EMP-103", name: "শেখ পারভেজ মাহমুদ", role: "Delivery / Operations Manager", phone: "01912709914", basic: 10000, allowance: 2500, joinDate: "2026-01-01", status: "সক্রিয়" },
  { id: 304, empId: "EMP-104", name: "হাসিবুর রহমান", role: "Accounts & Finance Executive", phone: "01309519775", basic: 9000, allowance: 1500, joinDate: "2026-01-01", status: "সক্রিয়" },
  { id: 305, empId: "EMP-105", name: "Maria Sultana", role: "Digital Marketing & Sales", phone: "01910896121", basic: 9000, allowance: 1500, joinDate: "2026-01-01", status: "সক্রিয়" }
];

const DB = {
  get(k, fb) {
    try {
      const r = localStorage.getItem(k);
      return r ? JSON.parse(r) : JSON.parse(JSON.stringify(fb));
    } catch {
      return JSON.parse(JSON.stringify(fb));
    }
  },
  set(k, v) {
    localStorage.setItem(k, JSON.stringify(v));
    if (!_applyingCloudSnapshot) {
      setDoc(fsDocRef, { [k]: v }, { merge: true }).catch(err => {
        console.warn("Firestore sync offline/queued:", err);
      });
    }
  },
  getCats: () => DB.get("tb_cats_v3", DEFAULT_CATEGORIES), saveCats: d => DB.set("tb_cats_v3", d),
  getProducts: () => DB.get("tb_products_v3", DEFAULT_PRODUCTS), saveProducts: d => DB.set("tb_products_v3", d),
  getOrders: () => DB.get("tb_orders_v3", []), saveOrders: d => DB.set("tb_orders_v3", d),
  getParcels: () => DB.get("tb_parcels_v3", []), saveParcels: d => DB.set("tb_parcels_v3", d),
  getReps: () => DB.get("tb_reps_v3", DEFAULT_REPS), saveReps: d => DB.set("tb_reps_v3", d),
  getBiz: () => DB.get("tb_biz_v3", DEFAULT_BIZ), saveBiz: d => DB.set("tb_biz_v3", d),
  getLedger: () => DB.get("tb_ledger_v3", []), saveLedger: d => DB.set("tb_ledger_v3", d),
  getEmployees: () => DB.get("tb_hr_v3", DEFAULT_EMPLOYEES), saveEmployees: d => DB.set("tb_hr_v3", d),
  getPayroll: () => DB.get("tb_payroll_v3", []), savePayroll: d => DB.set("tb_payroll_v3", d),
  getAdjustments: () => DB.get("tb_hr_adj_v3", []), saveAdjustments: d => DB.set("tb_hr_adj_v3", d),
  getAttendance: () => DB.get("tb_att_v3", []), saveAttendance: d => DB.set("tb_att_v3", d),
  getJobApps: () => DB.get("tb_jobs_v3", []), saveJobApps: d => DB.set("tb_jobs_v3", d),
  getComplaints: () => DB.get("tb_cmp_v3", []), saveComplaints: d => DB.set("tb_cmp_v3", d),
  getTopups: () => DB.get("tb_topups_v3", []), saveTopups: d => DB.set("tb_topups_v3", d),
  getPolicies: () => DB.get("tb_policies_v3", []), savePolicies: d => DB.set("tb_policies_v3", d),
  getSettings: () => ({ ...DEFAULT_SETTINGS, ...DB.get("tb_settings_v3", DEFAULT_SETTINGS) }), saveSettings: d => DB.set("tb_settings_v3", d),
  getCustomer: () => DB.get("tb_customer_v3", null), saveCustomer: d => DB.set("tb_customer_v3", d),
  getLocation: () => DB.get("tb_loc_v3", { division: "খুলনা", district: "যশোর", upazila: "কেশবপুর", areaType: "ইউনিয়ন", areaName: "কেশবপুর", ward: "১ নং ওয়ার্ড", distanceKm: 1.0 }),
  saveLocation: d => DB.set("tb_loc_v3", d)
};

/* ========== ৩. স্টেট ========== */
let categories = DB.getCats();
let products = DB.getProducts();
let settings = DB.getSettings();
let activeLocation = DB.getLocation();
let cart = {}, activeCat = "all", currentRepSession = null, adminLoggedIn = false;
let editingCatId = null, editingProdId = null, editingBizId = null, editingEmpId = null, payingEmpId = null, repEditingProdId = null, editingPolicyId = null;
let pendingAdmImgData = "", pendingRepImgData = "", pendingCmpImgData = "";
let activeChatOrderNo = null, activeChatRole = "customer";
let currentCheckoutDistanceKm = Number(activeLocation.distanceKm ?? 1.0);

/* ========== ৪. দাম, দূরত্ব (০-২০ কিমি) ও ওজন (০-১০০ কেজি, +২০% প্রতি ৫ কেজিতে) ========== */
function getItemById(id) { return products.find(x => x.id === Number(id)); }

function priceForArea(it) {
  if (!it) return 0;
  return Number(it.price) || 0;
}

function getZoneBaseFare(distanceKm) {
  const d = Number(distanceKm);
  if (d < 0 || d > 20) return -1;
  if (d <= 1) return 10;
  if (d <= 4) return 15;
  if (d <= 8) return 22;
  if (d <= 12) return 30;
  if (d <= 16) return 40;
  return 50;
}

function calculateTransportFare(weightKg, distanceKm = 1.0) {
  const w = Number(weightKg) || 0;
  const d = Number(distanceKm);
  if (w <= 0) return { charge: 0, negotiable: false, baseFare: 0, multiplierPct: 100 };
  const baseFare = getZoneBaseFare(d);
  if (baseFare === -1 || w > 100) {
    return { charge: 0, negotiable: true, baseFare: 0, multiplierPct: 0 };
  }
  const extraSteps = w > 5 ? Math.ceil((w - 5) / 5) : 0;
  const multiplierPct = 100 + extraSteps * 20;
  const charge = Math.round((baseFare * multiplierPct) / 100);
  return { charge, negotiable: false, baseFare, multiplierPct };
}

function parseQtyInput(rawText, it) {
  const clean = toEnDigits(rawText).toLowerCase().trim();
  if (!clean) return { error: "পরিমাণ লিখুন" };
  const m = clean.match(/[\d.]+/);
  if (!m) return { error: "সঠিক সংখ্যা লিখুন" };
  const val = parseFloat(m[0]);
  if (!val || val <= 0) return { error: "পরিমাণ ০-এর বেশি হতে হবে" };
  const unit = it.unit, kpu = Number(it.kgPerUnit) || 1;
  if (clean.includes("গ্রাম") || clean.includes("gm")) {
    const kg = val / 1000, q = unit === "কেজি" ? kg : (kg / kpu);
    return { qtyInUnit: q, weightKg: kg, label: `${toBnDigits(val)} গ্রাম` };
  }
  if (clean.includes("কেজি") || clean.includes("kg")) {
    const q = unit === "কেজি" ? val : (val / kpu);
    return { qtyInUnit: q, weightKg: val, label: `${toBnDigits(val)} কেজি` };
  }
  if (clean.includes("মিলি") || clean.includes("ml")) {
    const l = val / 1000; return { qtyInUnit: l, weightKg: l * kpu, label: `${toBnDigits(val)} মিলি` };
  }
  if (clean.includes("লিটার") || clean.includes("liter")) {
    return { qtyInUnit: val, weightKg: val * kpu, label: `${toBnDigits(val)} লিটার` };
  }
  if (clean.includes("পিস") || clean.includes("টি") || clean.includes("pc")) {
    const q = unit === "হালি" ? val / 4 : unit === "ডজন" ? val / 12 : val;
    return { qtyInUnit: q, weightKg: q * kpu, label: `${toBnDigits(val)} পিস` };
  }
  if (clean.includes("হালি")) {
    const q = unit === "পিস" ? val * 4 : unit === "ডজন" ? val / 3 : val;
    return { qtyInUnit: q, weightKg: q * kpu, label: `${toBnDigits(val)} হালি` };
  }
  if (clean.includes("ডজন")) {
    const q = unit === "হালি" ? val * 3 : unit === "পিস" ? val * 12 : val;
    return { qtyInUnit: q, weightKg: q * kpu, label: `${toBnDigits(val)} ডজন` };
  }
  return { qtyInUnit: val, weightKg: val * kpu, label: `${toBnDigits(val)} ${unit}` };
}

function parseWeightKgText(text) {
  const clean = toEnDigits(text).toLowerCase().trim(), m = clean.match(/[\d.]+/);
  if (!m) return 0;
  const v = parseFloat(m[0]) || 0;
  return (clean.includes("গ্রাম") || clean.includes("gm")) ? v / 1000 : v;
}

function getPresetsForUnit(unit) {
  if (unit === "কেজি") return ["২৫০ গ্রাম", "৫০০ গ্রাম", "১ কেজি", "২ কেজি"];
  if (unit === "লিটার") return ["৫০০ মিলি", "১ লিটার", "২ লিটার"];
  if (unit === "হালি") return ["২ পিস", "১ হালি", "৬ পিস", "১ ডজন"];
  if (unit === "আঁটি") return ["১ আঁটি", "২ আঁটি", "৫০০ গ্রাম", "১ কেজি"];
  return [`১ ${unit}`, `২ ${unit}`, `৪ ${unit}`];
}

function computeAdminDiscount(order, grossBeforeDiscount) {
  const type = order?.adminDiscountType || "none";
  const val = Number(order?.adminDiscountValue) || 0;
  if (type === "none" || val <= 0 || grossBeforeDiscount <= 0) return 0;
  if (type === "percent") return Math.min(grossBeforeDiscount, Math.round((grossBeforeDiscount * val) / 100));
  return Math.min(grossBeforeDiscount, Math.round(val));
}

function getCartTotals(distanceKm = currentCheckoutDistanceKm) {
  let subtotal = 0, costTotal = 0, weightKg = 0, count = 0, hasNegotiable = false;
  Object.entries(cart).forEach(([id, entry]) => {
    const it = getItemById(id); if (!it) return;
    subtotal += Math.round(priceForArea(it) * entry.qtyInUnit);
    costTotal += Math.round((Number(it.cost) || 0) * entry.qtyInUnit);
    weightKg += entry.weightKg; count++;
    if (it.negotiable) hasNegotiable = true;
  });
  const fareInfo = calculateTransportFare(weightKg, distanceKm);
  const negotiable = count > 0 && (hasNegotiable || fareInfo.negotiable);
  const serviceCharge = count > 0 && !negotiable ? (Number(settings.serviceCharge) || 25) : 0;
  const deliveryCharge = count > 0 && !negotiable ? fareInfo.charge : 0;
  return {
    count, subtotal, costTotal, weightKg, distanceKm,
    serviceCharge, deliveryCharge, negotiable,
    multiplierPct: fareInfo.multiplierPct,
    grandTotal: subtotal + serviceCharge + deliveryCharge
  };
}

/* ========== ৫. ছবি কম্প্রেশন ও পেমেন্ট গাইড ========== */
function compressImageFile(file, cb) {
  if (!file) return;
  const r = new FileReader();
  r.onload = e => {
    const img = new Image();
    img.onload = () => {
      const max = 420; let w = img.width, h = img.height;
      if (w > max || h > max) { if (w > h) { h = Math.round(h * max / w); w = max; } else { w = Math.round(w * max / h); h = max; } }
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h); cb(c.toDataURL("image/jpeg", 0.75));
    };
    img.src = e.target.result;
  };
  r.readAsDataURL(file);
}

function wirePayMethodUI(selId, guideId, trxId) {
  const sel = getEl(selId), guide = getEl(guideId), trx = trxId ? getEl(trxId) : null;
  if (!sel || !guide) return () => {};
  function update() {
    const m = sel.value, c = DB.getCustomer();
    if (m === "COD") { guide.hidden = true; if (trx) trx.hidden = true; return; }
    if (m === "Wallet") {
      if (trx) trx.hidden = true; guide.hidden = false;
      guide.innerHTML = c
        ? `আপনার টাটকা ওয়ালেট ব্যালেন্স: <b>${money(c.walletBalance || 0)}</b>। অর্ডার কনফার্ম করলে এই ব্যালেন্স থেকে বিল কাটা হবে।`
        : `⚠️ ওয়ালেট ব্যবহার করতে প্রথমে <b>নিবন্ধন ও ওয়ালেট</b> ট্যাবে গিয়ে নিবন্ধন করুন।`;
      return;
    }
    if (trx) trx.hidden = false; guide.hidden = false;
    const num = m === "bKash" ? settings.bkashMerchant : m === "Nagad" ? settings.nagadNo : settings.rocketNo;
    let html = "";
    if (m === "bKash") html = `মার্চেন্ট বিকাশ নম্বর: <code>${esc(num)}</code> (bKash অ্যাপ থেকে <b>Make Payment</b> করে প্রেরক নম্বর ও TrxID দিন)`;
    else if (m === "Nagad") html = `নগদ নম্বর: <code>${esc(num)}</code> (Send Money করে প্রেরক নম্বর ও TrxID দিন)`;
    else if (m === "Rocket") html = `রকেট নম্বর: <code>${esc(num)}</code> (Send Money করে প্রেরক নম্বর ও TrxID দিন)`;
    else if (m === "Bank") html = `ব্যাংক তথ্য: <b>${esc(settings.bankInfo)}</b> (ট্রান্সফার করে অ্যাকাউন্ট ও রেফারেন্স নং দিন)`;
    guide.innerHTML = html + (m !== "Bank" ? ` <button type="button" class="btn-outline-sm" onclick="navigator.clipboard?.writeText('${esc(num)}');this.textContent='কপি হয়েছে'">কপি</button>` : "");
  }
  sel.addEventListener("change", update); update(); return update;
}

/* ========== ৬. লোকেশন ড্রপডাউন, ওয়ার্ড/গ্রাম ও GPS দূরত্ব ========== */
function fillSelect(sel, list, ph) {
  if (!sel) return;
  sel.innerHTML = ""; const o = document.createElement("option"); o.value = ""; o.textContent = ph; sel.appendChild(o);
  list.forEach(x => { const op = document.createElement("option"); op.value = x; op.textContent = x; sel.appendChild(op); });
  sel.disabled = list.length === 0;
}
function getAreasFor(upazila, areaType) {
  if (typeof areaData === "undefined" || !upazila || !areaType) return [];
  const uObj = areaData[upazila]; if (!uObj) return [];
  const want = normBn(areaType);
  for (const k of Object.keys(uObj)) if (normBn(k) === want) return uObj[k] || [];
  return [];
}

function refreshWardVillageDropdown(ddId, areaName, upazilaName, presetVal = "") {
  const sel = getEl(ddId);
  if (!sel) return;
  const info = typeof getWardAndVillagesForArea === "function"
    ? getWardAndVillagesForArea(areaName, upazilaName)
    : { wards: Object.keys(WARD_VILLAGE_DISTANCES).filter(k => k.includes("ওয়ার্ড")), villages: [] };

  sel.innerHTML = "";
  const ph = document.createElement("option");
  ph.value = "";
  ph.textContent = "ওয়ার্ড নম্বর বা গ্রাম নির্বাচন করুন";
  sel.appendChild(ph);

  const wardGrp = document.createElement("optgroup");
  wardGrp.label = "ওয়ার্ড নম্বর";
  (info.wards || []).forEach(w => {
    const op = document.createElement("option");
    op.value = w;
    op.textContent = w;
    wardGrp.appendChild(op);
  });
  sel.appendChild(wardGrp);

  if (info.villages && info.villages.length) {
    const vilGrp = document.createElement("optgroup");
    vilGrp.label = `${areaName || "এলাকার"} গ্রাম / মহল্লা`;
    info.villages.forEach(v => {
      const op = document.createElement("option");
      op.value = v;
      op.textContent = v;
      vilGrp.appendChild(op);
    });
    sel.appendChild(vilGrp);
  }

  if (presetVal) {
    const exists = Array.from(sel.options).some(o => o.value === presetVal);
    if (!exists) {
      const customOp = document.createElement("option");
      customOp.value = presetVal;
      customOp.textContent = presetVal;
      sel.appendChild(customOp);
    }
    sel.value = presetVal;
  }
}

function wireLocation({ divId, distId, upaId, typeId, areaId, manualId, wardDdId, wardInputId, preset, onTypeChange }) {
  const divEl = getEl(divId), distEl = getEl(distId), upaEl = getEl(upaId), typeEl = typeId ? getEl(typeId) : null, areaEl = areaId ? getEl(areaId) : null, manEl = manualId ? getEl(manualId) : null;
  const dists = typeof locationData !== "undefined" ? Object.keys(locationData) : [];
  if (distEl) fillSelect(distEl, dists, "জেলা নির্বাচন করুন");

  function syncWardList(currentWard = "") {
    if (!wardDdId) return;
    const areaVal = (areaEl && areaEl.value) || (manEl && manEl.value) || "";
    const upaVal = (upaEl && upaEl.value) || "";
    refreshWardVillageDropdown(wardDdId, areaVal, upaVal, currentWard);
  }

  function refUpa(u = "") {
    if (!distEl || !upaEl) return;
    const l = (typeof locationData !== "undefined" && locationData[distEl.value]) || [];
    fillSelect(upaEl, l, l.length ? "উপজেলা নির্বাচন করুন" : "আগে জেলা নির্বাচন করুন");
    if (u && l.includes(u)) upaEl.value = u;
    syncWardList(wardInputId ? getEl(wardInputId)?.value || "" : "");
  }
  function refArea(a = "", wardPreset = "") {
    if (!upaEl || !typeEl || !areaEl) return;
    const l = getAreasFor(upaEl.value, typeEl.value);
    fillSelect(areaEl, l, l.length ? "এলাকা নির্বাচন করুন" : "তালিকায় নেই - নিচে লিখুন");
    if (manEl) { manEl.hidden = l.length > 0; if (l.length > 0) manEl.value = ""; }
    if (a && l.includes(a)) areaEl.value = a;
    else if (a && l.length === 0 && manEl) { manEl.hidden = false; manEl.value = a; }
    syncWardList(wardPreset);
  }
  if (divEl) divEl.addEventListener("change", () => { fillSelect(distEl, divEl.value === "খুলনা" ? dists : [], "জেলা নির্বাচন করুন"); refUpa(); refArea(); });
  if (distEl) distEl.addEventListener("change", () => { refUpa(); refArea(); });
  if (upaEl) upaEl.addEventListener("change", () => refArea());
  if (typeEl) typeEl.addEventListener("change", () => { refArea(); if (onTypeChange) onTypeChange(typeEl.value); });
  if (areaEl) areaEl.addEventListener("change", () => { if (wardInputId && getEl(wardInputId)) getEl(wardInputId).value = ""; syncWardList(""); });
  if (manEl) manEl.addEventListener("input", () => syncWardList(wardInputId ? getEl(wardInputId)?.value || "" : ""));

  function setPreset(p) {
    if (!p) return;
    if (divEl && p.division) divEl.value = p.division;
    if (distEl && p.district) { distEl.value = p.district; refUpa(p.upazila); }
    if (typeEl && p.areaType) typeEl.value = p.areaType;
    refArea(p.areaName, p.ward || "");
  }
  if (preset) setPreset(preset);
  return { setPreset, syncWardList };
}

function bindWardAndGpsControls(ddId, inputId, btnId, txtId, onDistUpdated) {
  const dd = getEl(ddId), inp = getEl(inputId), btn = getEl(btnId), txt = getEl(txtId);
  if (dd && inp) {
    dd.addEventListener("change", () => {
      if (dd.value) {
        inp.value = dd.value;
        const d = WARD_VILLAGE_DISTANCES[dd.value] ?? 2.5;
        if (txt) txt.textContent = `দূরত্ব (${dd.value}): ${distBn(d)} (জিরো পয়েন্ট থেকে)`;
        if (onDistUpdated) onDistUpdated(d);
      }
    });
  }
  if (btn) {
    btn.addEventListener("click", () => {
      if (!navigator.geolocation) {
        if (txt) txt.textContent = "এই ডিভাইসে GPS সমর্থিত নয়। ওয়ার্ড বা গ্রাম বেছে নিন।";
        return;
      }
      if (txt) txt.textContent = "GPS লোকেশন নির্ণয় করা হচ্ছে...";
      navigator.geolocation.getCurrentPosition(
        pos => {
          const km = haversineKm(DISPATCH_ZERO_POINT.lat, DISPATCH_ZERO_POINT.lng, pos.coords.latitude, pos.coords.longitude);
          if (txt) txt.textContent = km > 20 ? `GPS দূরত্ব: ${distBn(km)} (২০ কিমির বেশি — আলোচনা সাপেক্ষে)` : `GPS দূরত্ব: ${distBn(km)} (জিরো পয়েন্ট থেকে)`;
          if (onDistUpdated) onDistUpdated(km);
        },
        () => {
          if (txt) txt.textContent = "GPS অনুমতি পাওয়া যায়নি। ওয়ার্ড বা গ্রাম নির্বাচন করুন।";
        },
        { timeout: 6000 }
      );
    });
  }
}

/* ========== ৭. ভিউ নেভিগেশন ও হেডলাইন বার ========== */
const views = ["shopView", "customOrderView", "parcelView", "ordersView", "accountView", "portalView"];
const modeBtns = ["modeShopBtn", "modeCustomBtn", "modeParcelBtn", "modeOrdersBtn", "modeAccountBtn"];

function switchView(viewId, activeBtnId) {
  views.forEach(v => getEl(v)?.classList.toggle("show", v === viewId));
  modeBtns.forEach(b => getEl(b)?.classList.toggle("active", b === activeBtnId));
  if (getEl("mainHero")) getEl("mainHero").hidden = (viewId === "portalView");
  if (getEl("aboutSection")) getEl("aboutSection").hidden = (viewId === "portalView");
  if (viewId === "ordersView") { renderMyOrders(); renderMyComplaints(); }
  if (viewId === "accountView") renderCustomerAccount();
  if (viewId === "customOrderView") {
    const c = DB.getCustomer();
    if (getEl("useSavedAddrCustomBtn")) getEl("useSavedAddrCustomBtn").hidden = !c;
  }
  renderCustomPolicies();
  updateCartUI();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderJobTicker() {
  const bar = getEl("jobTickerBar"), txt = getEl("jobTickerText");
  if (!bar || !txt) return;
  bar.hidden = !settings.tickerActive;
  txt.textContent = settings.tickerText;
}
getEl("jobTickerBar").onclick = () => { getEl("jobModalBannerText").textContent = settings.tickerText; getEl("jobAppMsg").textContent = ""; getEl("jobApplyModal").hidden = false; };
getEl("closeJobModalBtn").onclick = () => { getEl("jobApplyModal").hidden = true; };
getEl("submitJobAppBtn").onclick = () => {
  const name = getEl("jobAppName").value.trim(), phone = getEl("jobAppPhone").value.trim(), dist = getEl("jobAppDist").value, upa = getEl("jobAppUpa").value, role = getEl("jobAppRole").value, exp = getEl("jobAppExp").value.trim(), msg = getEl("jobAppMsg");
  if (!name || !validPhone(phone) || !dist || !upa || !exp) { msg.textContent = "নাম, সঠিক মোবাইল, জেলা-উপজেলা ও অভিজ্ঞতা লিখুন।"; return; }
  const jobs = DB.getJobApps(); jobs.unshift({ id: Date.now(), name, phone: cleanPhone(phone), district: dist, upazila: upa, role, exp, status: "নতুন আবেদন", date: todayISO() });
  DB.saveJobApps(jobs); msg.textContent = "✅ আপনার চাকরির আবেদন জমা হয়েছে! শীঘ্রই HR বিভাগ থেকে যোগাযোগ করা হবে।";
  ["jobAppName", "jobAppPhone", "jobAppExp"].forEach(id => { getEl(id).value = ""; });
};

getEl("brandHomeBtn").onclick = () => switchView("shopView", "modeShopBtn");
getEl("modeShopBtn").onclick = () => switchView("shopView", "modeShopBtn");
getEl("modeCustomBtn").onclick = () => switchView("customOrderView", "modeCustomBtn");
getEl("goToCustomOrderBtn").onclick = () => switchView("customOrderView", "modeCustomBtn");
getEl("modeParcelBtn").onclick = () => switchView("parcelView", "modeParcelBtn");
getEl("modeOrdersBtn").onclick = () => switchView("ordersView", "modeOrdersBtn");
getEl("modeAccountBtn").onclick = () => switchView("accountView", "modeAccountBtn");
getEl("openCustomerAuthBtn").onclick = () => switchView("accountView", "modeAccountBtn");
getEl("openComplaintBtn").onclick = () => { switchView("ordersView", "modeOrdersBtn"); setTimeout(() => getEl("complaintSection").scrollIntoView({ behavior: "smooth" }), 120); };
getEl("jumpToComplaintBtn").onclick = () => getEl("complaintSection").scrollIntoView({ behavior: "smooth" });
getEl("footerComplaintLink").onclick = e => { e.preventDefault(); switchView("ordersView", "modeOrdersBtn"); setTimeout(() => getEl("complaintSection").scrollIntoView({ behavior: "smooth" }), 120); };
getEl("openPortalBtn").onclick = () => {
  switchView("portalView", ""); renderSelfAttendanceList();
  if (adminLoggedIn) renderAdminAll(); if (currentRepSession) renderRepWorkspace();
};
getEl("backToAppBtn").onclick = () => switchView("shopView", "modeShopBtn");

function activateInfoTab(id) {
  document.querySelectorAll("#infoTabBar .itb").forEach(b => b.classList.toggle("active", b.dataset.itab === id));
  document.querySelectorAll(".info-panel").forEach(p => p.classList.toggle("show", p.id === id));
  if (id === "infoPanelPolicies") renderCustomPolicies();
}
document.querySelectorAll("#infoTabBar .itb").forEach(b => { b.onclick = () => activateInfoTab(b.dataset.itab); });
document.querySelectorAll("[data-info-jump]").forEach(a => {
  a.onclick = e => {
    e.preventDefault();
    if (getEl("portalView").classList.contains("show")) switchView("shopView", "modeShopBtn");
    activateInfoTab(a.dataset.infoJump); getEl("aboutSection").scrollIntoView({ behavior: "smooth" });
  };
});

/* ========== ৮. ডায়নামিক ক্যাটাগরি ও শপ ========== */
function renderCategoryChipsAndSelects() {
  const chips = getEl("catChips"), admSel = getEl("admProdCat");
  if (chips) {
    chips.innerHTML = `<button type="button" class="chip ${activeCat === "all" ? "active" : ""}" data-cat="all">সকল পণ্য</button>` +
      categories.map(c => `<button type="button" class="chip ${activeCat === c.name ? "active" : ""}" data-cat="${esc(c.name)}">${esc(c.emoji || "📦")} ${esc(c.name)}</button>`).join("");
    chips.querySelectorAll(".chip").forEach(ch => { ch.onclick = () => { activeCat = ch.dataset.cat; renderCategoryChipsAndSelects(); drawProducts(); }; });
  }
  if (admSel) {
    const prev = admSel.value;
    admSel.innerHTML = categories.map(c => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join("");
    if (prev) admSel.value = prev;
  }
}

function drawProducts() {
  const box = getEl("products"); if (!box) return;
  const q = (getEl("q")?.value || "").trim().toLowerCase();
  const filtered = products.filter(it => (activeCat === "all" || it.cat === activeCat) && it.name.toLowerCase().includes(q));
  if (!filtered.length) { box.innerHTML = `<div class="card-box" style="grid-column:1/-1;text-align:center">কোনো পণ্য পাওয়া যায়নি।</div>`; return; }

  box.innerHTML = filtered.map(it => {
    const unitPrice = priceForArea(it), presets = getPresetsForUnit(it.unit), inCart = cart[it.id];
    const mediaHtml = isSafeImg(it.img) ? `<img src="${esc(it.img)}" alt="${esc(it.name)}">` : esc(it.emoji || "🛒");
    return `
      <article class="product-card">
        <div>
          <div class="prod-media"><span class="unit-tag">${esc(it.unit)}</span>${it.negotiable ? `<span class="neg-tag">চার্জ আলোচনা সাপেক্ষে</span>` : ""}${mediaHtml}</div>
          <span class="prod-cat">${esc(it.cat)}</span>
          <h3 class="prod-title">${esc(it.name)}</h3>
          <div class="prod-price-row"><strong>${money(unitPrice)}</strong><span>/ প্রতি ${esc(it.unit)}</span></div>
          ${it.note ? `<p class="prod-note">${esc(it.note)}</p>` : ""}
        </div>
        <div>
          <div class="preset-row">${presets.map(p => `<button type="button" class="preset-btn" data-pid="${it.id}" data-pval="${esc(p)}">${esc(p)}</button>`).join("")}</div>
          <div class="qty-action-row"><input type="text" class="qty-input" id="qty-${it.id}" value="১ ${esc(it.unit)}"><button type="button" class="add-btn" data-add="${it.id}">+ যোগ করুন</button></div>
          ${inCart ? `<div class="in-cart-pill">কার্টে: ${esc(inCart.label)} (${money(Math.round(unitPrice * inCart.qtyInUnit))})</div>` : ""}
          <p class="err-text" id="qtyerr-${it.id}"></p>
        </div>
      </article>
    `;
  }).join("");
  box.querySelectorAll("[data-pid]").forEach(b => { b.onclick = () => { const id = Number(b.dataset.pid); if (getEl(`qty-${id}`)) getEl(`qty-${id}`).value = b.dataset.pval; addToCart(id, b.dataset.pval); }; });
  box.querySelectorAll("[data-add]").forEach(b => { b.onclick = () => { const id = Number(b.dataset.add); addToCart(id, getEl(`qty-${id}`)?.value || ""); }; });
}

function addToCart(id, rawVal) {
  const it = getItemById(id); if (!it) return;
  const parsed = parseQtyInput(rawVal, it), errEl = getEl(`qtyerr-${id}`);
  if (parsed.error) { if (errEl) errEl.textContent = parsed.error; return; }
  if (errEl) errEl.textContent = "";
  cart[id] = { qtyInUnit: parsed.qtyInUnit, weightKg: parsed.weightKg, label: parsed.label };
  updateCartUI(); drawProducts();
}
if (getEl("q")) getEl("q").addEventListener("input", drawProducts);

/* ========== ৯. কার্ট, অটো-ক্যালকুলেশন ও লোকেশন ওয়ারিং ========== */
function updateCartUI() {
  const t = getCartTotals(currentCheckoutDistanceKm);
  if (getEl("headerCartCount")) getEl("headerCartCount").textContent = toBnDigits(t.count);
  const fBar = getEl("floatingCartBar"), isShop = getEl("shopView")?.classList.contains("show");
  if (fBar) {
    fBar.hidden = !(t.count > 0 && isShop);
    if (!fBar.hidden) {
      getEl("floatCount").textContent = `${toBnDigits(t.count)}টি পণ্য`;
      getEl("floatWeight").textContent = weightBn(t.weightKg);
      getEl("floatTotal").textContent = t.negotiable ? `${money(t.subtotal)} + আলোচনা সাপেক্ষে` : money(t.grandTotal);
    }
  }
  const iBox = getEl("cartItemsBox");
  if (!iBox) return;
  if (t.count === 0) {
    iBox.innerHTML = `<p class="muted-text" style="text-align:center;padding:14px">বাজারের তালিকা খালি।</p>`;
    if (getEl("calcSubtotalText")) getEl("calcSubtotalText").textContent = money(0);
    if (getEl("calcDistLabel")) getEl("calcDistLabel").textContent = distBn(currentCheckoutDistanceKm);
    if (getEl("calcWeightLabel")) getEl("calcWeightLabel").textContent = weightBn(0);
    if (getEl("calcDeliveryText")) getEl("calcDeliveryText").textContent = money(0);
    if (getEl("calcServiceText")) getEl("calcServiceText").textContent = money(0);
    if (getEl("calcAdminDiscountRow")) getEl("calcAdminDiscountRow").hidden = true;
    if (getEl("calcGrandTotalText")) getEl("calcGrandTotalText").textContent = money(0);
    return;
  }

  iBox.innerHTML = Object.entries(cart).map(([id, en]) => {
    const it = getItemById(id); if (!it) return "";
    const up = priceForArea(it);
    return `<div class="cart-line"><div><strong>${esc(it.name)}</strong><small style="display:block;color:var(--muted)">${esc(en.label)} (প্যাকেজিংসহ ${weightBn(en.weightKg)}) • ${money(up)}/${esc(it.unit)}</small></div><div style="display:flex;align-items:center;gap:8px"><b>${money(Math.round(up * en.qtyInUnit))}</b><button type="button" class="btn-danger-sm" data-rm="${id}">বাদ</button></div></div>`;
  }).join("");
  iBox.querySelectorAll("[data-rm]").forEach(b => { b.onclick = () => { delete cart[Number(b.dataset.rm)]; updateCartUI(); drawProducts(); }; });

  if (getEl("calcSubtotalText")) getEl("calcSubtotalText").textContent = money(t.subtotal);
  if (getEl("calcDistLabel")) getEl("calcDistLabel").textContent = distBn(t.distanceKm);
  if (getEl("calcWeightLabel")) getEl("calcWeightLabel").textContent = weightBn(t.weightKg);
  if (getEl("calcDeliveryText")) getEl("calcDeliveryText").textContent = t.negotiable ? "আলোচনা সাপেক্ষে" : `${money(t.deliveryCharge)} (${toBnDigits(t.multiplierPct)}%)`;
  if (getEl("calcServiceText")) getEl("calcServiceText").textContent = t.negotiable ? "আলোচনা সাপেক্ষে" : money(t.serviceCharge);

  const previewDraft = {
    adminDiscountType: settings.checkoutPreviewDiscountType || "none",
    adminDiscountValue: settings.checkoutPreviewDiscountValue || 0
  };
  const discAmt = computeAdminDiscount(previewDraft, t.grandTotal);
  if (getEl("calcAdminDiscountRow")) {
    getEl("calcAdminDiscountRow").hidden = discAmt <= 0;
    if (discAmt > 0 && getEl("calcAdminDiscountText")) {
      getEl("calcAdminDiscountText").textContent = `-${money(discAmt)} (অ্যাডমিন অনুমোদিত)`;
    }
  }
  if (getEl("calcGrandTotalText")) {
    const netPreview = Math.max(0, t.grandTotal - discAmt);
    getEl("calcGrandTotalText").textContent = t.negotiable ? `${money(t.subtotal)} + চার্জ (আলোচনা সাপেক্ষে)` : money(netPreview);
  }
}

function updateLocationBadges() {
  if (getEl("headerLocationText")) getEl("headerLocationText").textContent = `${activeLocation.upazila || activeLocation.district}, ${activeLocation.district}`;
  if (getEl("shopAreaBadge")) getEl("shopAreaBadge").textContent = `📍 এলাকা: ${activeLocation.areaName ? activeLocation.areaName + ", " : ""}${activeLocation.upazila}, ${activeLocation.district}`;
  if (getEl("shopPricingTierText")) getEl("shopPricingTierText").textContent = `দামের স্তর: সংশ্লিষ্ট বাজার / এলাকার প্রচলিত দাম • দূরত্ব: ${distBn(currentCheckoutDistanceKm)}`;
}

const quickLocCtrl = wireLocation({ divId: "locDiv", distId: "locDist", upaId: "locUpa", typeId: "locAreaType", areaId: "locAreaName", manualId: "locManualArea", preset: activeLocation });
const chkLocCtrl = wireLocation({ divId: "chkDiv", distId: "chkDist", upaId: "chkUpa", typeId: "chkAreaType", areaId: "chkAreaName", manualId: "chkManualArea", wardDdId: "chkWardDropdown", wardInputId: "chkWard", preset: activeLocation, onTypeChange: () => updateCartUI() });
const custLocCtrl = wireLocation({ divId: "custDiv", distId: "custDist", upaId: "custUpa", typeId: "custAreaType", areaId: "custAreaName", manualId: "custManualArea", wardDdId: "custWardDropdown", wardInputId: "custWard", preset: activeLocation });
const regLocCtrl = wireLocation({ divId: "regDiv", distId: "regDist", upaId: "regUpa", typeId: "regAreaType", areaId: "regAreaName", manualId: "regManualArea", wardDdId: "regWardDropdown", wardInputId: "regWard", preset: DB.getCustomer()?.address || activeLocation });
wireLocation({ divId: "dlPickupDiv", distId: "dlPickupDist", upaId: "dlPickupUpa", preset: { division: "খুলনা", district: activeLocation.district, upazila: activeLocation.upazila } });
wireLocation({ divId: "dlDestDiv", distId: "dlDestDist", upaId: "dlDestUpa", preset: { division: "খুলনা", district: activeLocation.district } });
wireLocation({ distId: "repRegDist", upaId: "repRegUpa" });
wireLocation({ distId: "admRepDist", upaId: "admRepUpa" });
wireLocation({ distId: "bizDist", upaId: "bizUpa" });
wireLocation({ distId: "jobAppDist", upaId: "jobAppUpa" });

bindWardAndGpsControls("chkWardDropdown", "chkWard", "chkUseGpsBtn", "chkGpsDistanceText", km => {
  currentCheckoutDistanceKm = km;
  updateLocationBadges();
  updateCartUI();
});
bindWardAndGpsControls("custWardDropdown", "custWard", "custUseGpsBtn", "custGpsDistanceText", km => {
  currentCheckoutDistanceKm = km;
  updateLocationBadges();
});
bindWardAndGpsControls("regWardDropdown", "regWard", null, null, null);

const refChkPay = wirePayMethodUI("chkPayMethod", "chkPayGuideBox", "chkTrxFields");
const refCustPay = wirePayMethodUI("custPayMethod", "custPayGuideBox", "custTrxFields");
const refTopupPay = wirePayMethodUI("topupMethod", "topupGuideBox", null);

function openCartModal() {
  getEl("cartModal").hidden = false;
  const c = DB.getCustomer();
  if (getEl("useSavedAddrBtn")) getEl("useSavedAddrBtn").hidden = !c;
  if (c && !getEl("orderName").value) fillAddrForm(c, "orderName", "orderPhone", "chkWard", "chkDetails", chkLocCtrl);
  refChkPay(); updateCartUI();
}
getEl("headerCartBtn").onclick = openCartModal;
getEl("openCartBtn").onclick = openCartModal;
getEl("closeCartBtn").onclick = () => { getEl("cartModal").hidden = true; };
getEl("headerLocationBtn").onclick = () => { quickLocCtrl.setPreset(activeLocation); getEl("locationModal").hidden = false; };
getEl("changeAreaInlineBtn").onclick = () => { quickLocCtrl.setPreset(activeLocation); getEl("locationModal").hidden = false; };
getEl("closeLocModalBtn").onclick = () => { getEl("locationModal").hidden = true; };
getEl("saveQuickLocBtn").onclick = () => {
  const dist = getEl("locDist").value, upa = getEl("locUpa").value, areaType = getEl("locAreaType").value || "ইউনিয়ন", areaName = getEl("locAreaName").value || getEl("locManualArea").value.trim() || upa;
  if (!dist || !upa) { alert("জেলা ও উপজেলা নির্বাচন করুন।"); return; }
  activeLocation = { ...activeLocation, division: "খুলনা", district: dist, upazila: upa, areaType, areaName };
  DB.saveLocation(activeLocation); chkLocCtrl.setPreset(activeLocation); custLocCtrl.setPreset(activeLocation);
  updateLocationBadges(); drawProducts(); updateCartUI(); getEl("locationModal").hidden = true;
};

/* ========== ১০. গ্রাহক নিবন্ধন ও ওয়ালেট ========== */
function renderCustomerAccount() {
  const c = DB.getCustomer(), card = getEl("savedProfileCard"), wPanel = getEl("customerWalletPanel");
  if (getEl("headerUserLabel")) getEl("headerUserLabel").textContent = c ? `${c.name.split(" ")[0]} (${money(c.walletBalance || 0)})` : "ওয়ালেট / প্রোফাইল";
  if (!c) { if (card) card.hidden = true; if (wPanel) wPanel.hidden = true; return; }
  card.hidden = false; wPanel.hidden = false;
  card.innerHTML = `<strong>✅ নিবন্ধিত গ্রাহক: ${esc(c.name)} (${esc(c.phone)})</strong><br><span>ঠিকানা: ${esc(c.address.details)}, ${esc(c.address.ward ? c.address.ward + ", " : "")}${esc(c.address.areaName || "")}, ${esc(c.address.upazila)}, ${esc(c.address.district)}</span>`;
  getEl("custWalletBalanceText").textContent = money(c.walletBalance || 0);
  getEl("custCashbackBadge").textContent = `ক্যাশব্যাক: ${toBnDigits(settings.cashbackPct || 0)}%`;
  refTopupPay();
  const hist = c.walletHistory || [];
  getEl("custWalletHistory").innerHTML = !hist.length ? `<p class="muted-text">ওয়ালেট লেনদেনের ইতিহাস নেই।</p>` : hist.slice(0, 8).map(h => `
    <div class="item-row-card" style="padding:10px;display:flex;justify-content:space-between;align-items:center">
      <div><p><b>${esc(h.note)}</b></p><small style="color:var(--muted)">${esc(h.date)}</small></div>
      <b style="color:${h.amount >= 0 ? "var(--primary)" : "var(--danger)"}">${h.amount >= 0 ? "+" : ""}${money(h.amount)}</b>
    </div>
  `).join("");
  getEl("regName").value = c.name; getEl("regPhone").value = c.phone;
  getEl("regWard").value = c.address.ward || ""; getEl("regDetails").value = c.address.details || "";
  regLocCtrl.setPreset(c.address);
}

getEl("saveCustomerProfileBtn").onclick = () => {
  const name = getEl("regName").value.trim(), phone = getEl("regPhone").value.trim(), division = getEl("regDiv").value || "খুলনা";
  const district = getEl("regDist").value, upazila = getEl("regUpa").value, areaType = getEl("regAreaType").value, areaName = getEl("regAreaName").value || getEl("regManualArea").value.trim();
  const ward = getEl("regWard").value.trim(), details = getEl("regDetails").value.trim(), msg = getEl("registerMessage");
  if (!name || !validPhone(phone) || !district || !upazila || !areaType || !details) { msg.textContent = "নাম, সঠিক মোবাইল, সম্পূর্ণ এলাকা ও ঠিকানা দিন।"; return; }
  const existing = DB.getCustomer(), bonus = !existing && Number(settings.welcomeBonus) > 0 ? Number(settings.welcomeBonus) : 0;
  const walletBalance = existing ? (existing.walletBalance || 0) : bonus;
  const walletHistory = existing ? (existing.walletHistory || []) : (bonus > 0 ? [{ note: "নতুন নিবন্ধন ওয়েলকাম বোনাস", amount: bonus, date: todayISO() }] : []);
  DB.saveCustomer({ name, phone: cleanPhone(phone), address: { division, district, upazila, areaType, areaName, ward, details }, walletBalance, walletHistory, updatedAt: new Date().toISOString() });
  activeLocation = { ...activeLocation, division, district, upazila, areaType, areaName, ward };
  DB.saveLocation(activeLocation); chkLocCtrl.setPreset(activeLocation); custLocCtrl.setPreset(activeLocation);
  updateLocationBadges(); drawProducts(); renderCustomerAccount();
  msg.textContent = bonus > 0 ? `✅ নিবন্ধন সফল ও ${money(bonus)} ওয়েলকাম বোনাস ওয়ালেটে যুক্ত হয়েছে!` : "✅ নিবন্ধন ও ঠিকানা সংরক্ষিত হয়েছে!";
};

getEl("submitTopupBtn").onclick = () => {
  const c = DB.getCustomer(), amt = Number(getEl("topupAmount").value), method = getEl("topupMethod").value;
  const sender = getEl("topupSender").value.trim(), trx = getEl("topupTrxId").value.trim(), msg = getEl("topupMsg");
  if (!c) { msg.textContent = "আগে নিবন্ধন করুন।"; return; }
  if (!amt || amt <= 0 || !sender || !trx) { msg.textContent = "সঠিক টাকা, প্রেরক নম্বর ও TrxID দিন।"; return; }
  const topups = DB.getTopups();
  topups.unshift({ id: Date.now(), customerName: c.name, customerPhone: c.phone, amount: amt, method, sender, trxId: trx, status: "যাচাইয়ের অপেক্ষায়", date: todayISO() });
  DB.saveTopups(topups); ["topupAmount", "topupSender", "topupTrxId"].forEach(id => { getEl(id).value = ""; });
  msg.textContent = "✅ অগ্রিম জমার আবেদন পাঠানো হয়েছে! অ্যাডমিন অনুমোদন দিলে ওয়ালেটে টাকা যোগ হবে।";
};

function fillAddrForm(c, nameId, phoneId, wardId, detId, locCtrl) {
  if (!c) return;
  getEl(nameId).value = c.name || ""; getEl(phoneId).value = c.phone || "";
  getEl(wardId).value = c.address?.ward || ""; getEl(detId).value = c.address?.details || "";
  if (c.address) locCtrl.setPreset(c.address);
  if (c.address?.ward && WARD_VILLAGE_DISTANCES[c.address.ward] != null) {
    currentCheckoutDistanceKm = WARD_VILLAGE_DISTANCES[c.address.ward];
    updateLocationBadges();
  }
}
getEl("useSavedAddrBtn").onclick = () => { fillAddrForm(DB.getCustomer(), "orderName", "orderPhone", "chkWard", "chkDetails", chkLocCtrl); updateCartUI(); };
getEl("useSavedAddrCustomBtn").onclick = () => fillAddrForm(DB.getCustomer(), "custOrderName", "custOrderPhone", "custWard", "custDetails", custLocCtrl);

/* ========== ১১. অর্ডার কনফার্ম (শপ + লিখে অর্ডার) ও অ্যাডমিন ডিসকাউন্ট ========== */
function buildBillBreakdownHTML(o) {
  const gross = Number(o.subtotal || 0) + (o.negotiable ? 0 : Number(o.serviceCharge || 0) + Number(o.deliveryCharge || 0));
  const discAmt = computeAdminDiscount(o, gross);
  const netPayable = Math.max(0, gross - discAmt);
  const discLabel = o.adminDiscountType === "percent"
    ? `${toBnDigits(o.adminDiscountValue)}% (-${money(discAmt)})`
    : `-${money(discAmt)}`;
  return `
    <div class="bill-breakdown">
      <div><span>পণ্যের মোট দাম:</span><span>${money(o.subtotal)}</span></div>
      <div><span>সার্ভিস চার্জ:</span><span>${o.negotiable && !o.serviceCharge ? "আলোচনা সাপেক্ষে" : money(o.serviceCharge)}</span></div>
      <div><span>পরিবহণ (${distBn(o.distanceKm ?? 1)} • প্যাকেজিংসহ ${weightBn(o.totalWeightKg)}):</span><span>${o.negotiable && !o.deliveryCharge ? "আলোচনা সাপেক্ষে" : money(o.deliveryCharge)}</span></div>
      ${discAmt > 0 ? `<div class="bill-discount"><span>অ্যাডমিন ডিসকাউন্ট:</span><span>${discLabel}</span></div>` : ""}
      <div class="bill-grand"><span>সর্বমোট বিল:</span><span>${o.negotiable && !o.serviceCharge && !o.deliveryCharge ? money(o.subtotal) + " + আলোচনা সাপেক্ষে" : money(netPayable)}</span></div>
    </div>
  `;
}

function processOrderPayment(payMethod, sender, trxId, grandTotal, msgEl) {
  if (payMethod === "Wallet") {
    const c = DB.getCustomer();
    if (!c) { msgEl.textContent = "ওয়ালেট দিয়ে পেমেন্ট করতে আগে নিবন্ধন করুন।"; return null; }
    if ((c.walletBalance || 0) < grandTotal) { msgEl.textContent = `ওয়ালেটে পর্যাপ্ত ব্যালেন্স নেই (${money(c.walletBalance || 0)})।`; return null; }
    if (grandTotal > 0) {
      c.walletBalance = (c.walletBalance || 0) - grandTotal;
      c.walletHistory = c.walletHistory || [];
      c.walletHistory.unshift({ note: "অর্ডারে পরিশোধ", amount: -grandTotal, date: todayISO() });
      DB.saveCustomer(c); renderCustomerAccount();
    }
    return { paymentMethod: "টাটকা ওয়ালেট", paymentStatus: "পরিশোধিত (ওয়ালেট)", sender: c.phone, trxId: "WALLET", cashCollected: false, cashSettled: true };
  }
  if (payMethod !== "COD") {
    if (!sender || !trxId) { msgEl.textContent = "অনুগ্রহ করে প্রেরক নম্বর ও Transaction ID (TrxID) লিখুন।"; return null; }
    return { paymentMethod: payMethod, paymentStatus: "পেমেন্ট যাচাইয়ের অপেক্ষায়", sender, trxId, cashCollected: false, cashSettled: false };
  }
  return { paymentMethod: "ডেলিভারির সময় ক্যাশ (COD)", paymentStatus: "বাকি (ডেলিভারিতে ক্যাশ)", sender: "", trxId: "", cashCollected: false, cashSettled: false };
}

getEl("placeOrderBtn").onclick = () => {
  const msg = getEl("orderMessage"), t = getCartTotals(currentCheckoutDistanceKm);
  if (t.count === 0) { msg.textContent = "কার্টে কোনো পণ্য নেই।"; return; }
  const name = getEl("orderName").value.trim(), phone = getEl("orderPhone").value.trim(), dist = getEl("chkDist").value, upa = getEl("chkUpa").value;
  const areaType = getEl("chkAreaType").value || activeLocation.areaType;
  const areaName = getEl("chkAreaName").value || getEl("chkManualArea").value.trim(), ward = getEl("chkWard").value.trim(), details = getEl("chkDetails").value.trim();
  const dTime = getEl("chkDeliveryTime").value, note = getEl("chkNote").value.trim(), isPreOrder = getEl("chkIsPreOrder").checked;
  if (!name || !validPhone(phone) || !dist || !upa || !details || !dTime) { msg.textContent = "নাম, সঠিক মোবাইল, সম্পূর্ণ ঠিকানা ও ডেলিভারির সময় দিন।"; return; }
  const payInfo = processOrderPayment(getEl("chkPayMethod").value, getEl("chkPaySender").value.trim(), getEl("chkPayTrxId").value.trim(), t.grandTotal, msg);
  if (!payInfo) return;
  const orderItems = Object.entries(cart).map(([id, en]) => {
    const it = getItemById(id), up = priceForArea(it);
    return { productId: it.id, name: it.name, unit: it.unit, qtyText: en.label, weightKg: en.weightKg, unitPrice: up, subtotal: Math.round(up * en.qtyInUnit) };
  });
  const order = {
    orderNo: makeId("TB"), isCustomText: false, customerName: name, phone: cleanPhone(phone),
    address: { division: "খুলনা", district: dist, upazila: upa, areaType, areaName, ward, details },
    distanceKm: currentCheckoutDistanceKm,
    deliveryTime: dTime, isPreOrder, note, items: orderItems, customText: "",
    totalWeightKg: t.weightKg, subtotal: t.subtotal, actualCost: t.costTotal,
    serviceCharge: t.serviceCharge, deliveryCharge: t.deliveryCharge, actualDeliveryCost: 0,
    adminDiscountType: "none", adminDiscountValue: 0,
    negotiable: t.negotiable, grandTotal: t.grandTotal, ...payInfo,
    status: "অনুমোদনের অপেক্ষায়", assignedRepId: null, assignedRepName: "", cashbackCredited: false, chats: [], createdAt: new Date().toISOString()
  };
  const orders = DB.getOrders(); orders.unshift(order); DB.saveOrders(orders);
  cart = {}; drawProducts(); updateCartUI();
  msg.innerHTML = `<div class="saved-profile-box">🎉 অর্ডার <b>${esc(order.orderNo)}</b> সফল! (${esc(order.paymentMethod)}) ${buildBillBreakdownHTML(order)}</div>`;
};

getEl("submitCustomOrderBtn").onclick = () => {
  const msg = getEl("customOrderMsg"), textList = getEl("custOrderListText").value.trim();
  const estW = parseWeightKgText(getEl("custOrderEstWeight").value) || 0, dTime = getEl("custDeliveryTime").value;
  const isPreOrder = getEl("custIsPreOrder").checked;
  const fareInfo = calculateTransportFare(estW, currentCheckoutDistanceKm);
  const negotiable = getEl("custNegotiable").checked || fareInfo.negotiable || estW === 0;
  const name = getEl("custOrderName").value.trim(), phone = getEl("custOrderPhone").value.trim(), dist = getEl("custDist").value, upa = getEl("custUpa").value;
  const areaType = getEl("custAreaType").value, areaName = getEl("custAreaName").value || getEl("custManualArea").value.trim();
  const ward = getEl("custWard").value.trim(), details = getEl("custDetails").value.trim(), note = getEl("custNote").value.trim();
  if (!textList || !name || !validPhone(phone) || !dist || !upa || !details || !dTime) { msg.textContent = "বাজারের তালিকা, নাম, সঠিক মোবাইল, ঠিকানা ও ডেলিভারির সময় দিন।"; return; }
  const sc = negotiable ? 0 : (Number(settings.serviceCharge) || 25), dc = negotiable ? 0 : fareInfo.charge;
  const payInfo = processOrderPayment(getEl("custPayMethod").value, getEl("custPaySender").value.trim(), getEl("custPayTrxId").value.trim(), sc + dc, msg);
  if (!payInfo) return;
  const order = {
    orderNo: makeId("TB"), isCustomText: true, customerName: name, phone: cleanPhone(phone),
    address: { division: "খুলনা", district: dist, upazila: upa, areaType, areaName, ward, details },
    distanceKm: currentCheckoutDistanceKm,
    deliveryTime: dTime, isPreOrder, note, items: [], customText: textList,
    totalWeightKg: estW, subtotal: 0, actualCost: 0, serviceCharge: sc, deliveryCharge: dc, actualDeliveryCost: 0,
    adminDiscountType: "none", adminDiscountValue: 0,
    negotiable, grandTotal: sc + dc, ...payInfo,
    status: "অনুমোদনের অপেক্ষায়", assignedRepId: null, assignedRepName: "", cashbackCredited: false, chats: [], createdAt: new Date().toISOString()
  };
  const orders = DB.getOrders(); orders.unshift(order); DB.saveOrders(orders);
  getEl("custOrderListText").value = "";
  msg.innerHTML = `<div class="saved-profile-box">✅ লিখিত অর্ডার <b>${esc(order.orderNo)}</b> পাঠানো হয়েছে! প্রতিনিধি ওজন ও বাজারদর যাচাই করে ফাইনাল বিল যুক্ত করবেন। ${buildBillBreakdownHTML(order)}</div>`;
};

/* ========== ১২. পার্সেল ডেলিভারি ========== */
if (getEl("dlWeightKg")) {
  getEl("dlWeightKg").addEventListener("input", function () {
    const w = parseWeightKgText(this.value), badge = getEl("dlEstChargeBadge");
    if (!w) { badge.textContent = "ওজন লিখলে আনুমানিক চার্জ দেখাবে"; return; }
    const f = calculateTransportFare(w, currentCheckoutDistanceKm);
    badge.textContent = f.negotiable
      ? `প্যাকেজিংসহ ওজন: ${weightBn(w)} — ১০০ কেজি/২০ কিমির বাইরে আলোচনা সাপেক্ষে`
      : `প্যাকেজিংসহ ওজন: ${weightBn(w)} • আনুমানিক পরিবহন চার্জ: ${money(f.charge)} (${toBnDigits(f.multiplierPct)}%)`;
  });
}
getEl("submitDeliveryOnlyBtn").onclick = () => {
  const v = id => getEl(id)?.value.trim() || "", msg = getEl("deliveryOnlyMessage");
  const product = v("dlProduct"), weightText = v("dlWeightKg"), weightKg = parseWeightKgText(weightText);
  const pickup = { division: v("dlPickupDiv"), district: v("dlPickupDist"), upazila: v("dlPickupUpa"), details: v("dlPickupDetails"), senderName: v("dlSenderName"), senderPhone: v("dlSenderPhone") };
  const dest = { division: v("dlDestDiv"), district: v("dlDestDist"), upazila: v("dlDestUpa"), details: v("dlDestDetails"), receiverName: v("dlReceiverName"), receiverPhone: v("dlReceiverPhone") };
  const time = v("dlTime"), vehicle = v("dlVehicle"), note = v("dlNote");
  if (!product || !weightKg || !pickup.district || !pickup.upazila || !pickup.details || !pickup.senderName || !validPhone(pickup.senderPhone) || !dest.district || !dest.upazila || !dest.details || !dest.receiverName || !validPhone(dest.receiverPhone) || !time) {
    msg.textContent = "সবগুলো তারকা (*) চিহ্নিত ঘর পূরণ করুন।"; return;
  }
  const parcels = DB.getParcels(), reqNo = makeId("DL");
  parcels.unshift({ reqNo, product, weightText, weightKg, pickup, destination: dest, deliveryTime: time, vehicle, note, adminCharge: null, actualCost: 0, assignedRepId: null, assignedRepName: "", status: "চার্জ নির্ধারণের অপেক্ষায়", createdAt: new Date().toISOString() });
  DB.saveParcels(parcels); msg.innerHTML = `<div class="saved-profile-box">✅ পার্সেল রিকুইজেশন <b>${esc(reqNo)}</b> পাঠানো হয়েছে!</div>`;
  ["dlProduct", "dlWeightKg", "dlPickupDetails", "dlSenderName", "dlSenderPhone", "dlDestDetails", "dlReceiverName", "dlReceiverPhone", "dlTime", "dlNote"].forEach(id => { if (getEl(id)) getEl(id).value = ""; });
};

/* ========== ১৩. আমার অর্ডার (১০ মিনিটে বাতিল ও কেনাকাটার আগে শুধু বাড়ানো), চ্যাট ও অভিযোগ বক্স ========== */
function isWithinCancelWindow(order) {
  if (!order?.createdAt) return false;
  const elapsedMs = Date.now() - new Date(order.createdAt).getTime();
  return elapsedMs <= 10 * 60 * 1000;
}
function canModifyBeforeProcurement(order) {
  return order && !order.isCustomText && order.status === "অনুমোদনের অপেক্ষায়";
}

function renderMyOrders() {
  const oBox = getEl("myMarketOrdersList"), pBox = getEl("myParcelList"), orders = DB.getOrders(), parcels = DB.getParcels();
  oBox.innerHTML = !orders.length ? `<p class="muted-text">এখনো কোনো বাজার অর্ডার নেই।</p>` : orders.map(o => {
    const canCancel = o.status !== "বাতিল" && o.status !== "ডেলিভারি সম্পন্ন" && isWithinCancelWindow(o);
    const canAdd = canModifyBeforeProcurement(o);
    return `
      <div class="item-row-card">
        <p><b>${esc(o.orderNo)}</b> ${o.isPreOrder ? `<span class="status-pill pending">অগ্রিম অর্ডার</span>` : ""} <span class="status-pill ${o.status === "বাতিল" ? "danger" : ""}">${esc(o.status)}</span></p>
        <p>${o.isCustomText ? `<b>লিখিত ফর্দ:</b> ${esc(o.customText)}` : `<b>পণ্য:</b> ${o.items.map(i => `${esc(i.name)} (${esc(i.qtyText)})`).join(", ")}`}</p>
        <p>ডেলিভারির সময়: ${esc(o.deliveryTime || "—")} • পেমেন্ট: <b>${esc(o.paymentMethod)}</b> (${esc(o.paymentStatus)})</p>
        ${buildBillBreakdownHTML(o)}
        ${canAdd ? `
          <div class="form-grid-3" style="margin-top:8px">
            <select id="addProdSel-${esc(o.orderNo)}">${products.map(p => `<option value="${p.id}">${esc(p.name)} (${esc(p.unit)})</option>`).join("")}</select>
            <input type="text" id="addProdQty-${esc(o.orderNo)}" placeholder="বাড়তি পরিমাণ (যেমন: ১ কেজি)">
            <button type="button" class="btn-primary-sm" data-add-item="${esc(o.orderNo)}">+ অর্ডার বাড়ান</button>
          </div>
        ` : `<small style="color:var(--muted);display:block;margin-top:6px">কেনাকাটা শুরু হয়ে গেলে বা ১০ মিনিট পার হলে বাতিল/কমানো গ্রহণযোগ্য নয়।</small>`}
        <div class="btn-row">
          ${canCancel ? `<button type="button" class="btn-danger-sm" data-cancel-ord="${esc(o.orderNo)}">✕ অর্ডার বাতিল (১০ মিনিটের মধ্যে)</button>` : ""}
          <button type="button" class="btn-outline-sm" data-open-chat="${esc(o.orderNo)}">💬 কথা বলুন (${toBnDigits((o.chats || []).length)})</button>
          <a class="btn-outline-sm" href="tel:+8801912709914">📞 হেল্পলাইন</a>
        </div>
      </div>
    `;
  }).join("");

  oBox.querySelectorAll("[data-cancel-ord]").forEach(b => {
    b.onclick = () => {
      const list = DB.getOrders(), o = list.find(x => x.orderNo === b.dataset.cancelOrd);
      if (!o) return;
      if (!isWithinCancelWindow(o)) { alert("অর্ডারের ১০ মিনিট পার হয়ে যাওয়ায় আর বাতিল করা যাবে না।"); return; }
      if (!confirm(`অর্ডার ${o.orderNo} বাতিল করতে চান?`)) return;
      o.status = "বাতিল";
      DB.saveOrders(list);
      renderMyOrders();
    };
  });

  oBox.querySelectorAll("[data-add-item]").forEach(b => {
    b.onclick = () => {
      const no = b.dataset.addItem, list = DB.getOrders(), o = list.find(x => x.orderNo === no);
      if (!o || !canModifyBeforeProcurement(o)) { alert("কেনাকাটা শুরু হয়ে যাওয়ায় আর পরিবর্তন করা যাবে না।"); return; }
      const pid = Number(getEl(`addProdSel-${no}`)?.value);
      const rawQty = getEl(`addProdQty-${no}`)?.value || "";
      const it = getItemById(pid);
      if (!it) return;
      const parsed = parseQtyInput(rawQty, it);
      if (parsed.error) { alert(parsed.error); return; }
      const up = priceForArea(it);
      const addSub = Math.round(up * parsed.qtyInUnit);
      o.items.push({ productId: it.id, name: it.name, unit: it.unit, qtyText: `+${parsed.label}`, weightKg: parsed.weightKg, unitPrice: up, subtotal: addSub });
      o.subtotal = Number(o.subtotal || 0) + addSub;
      o.actualCost = Number(o.actualCost || 0) + Math.round((Number(it.cost) || 0) * parsed.qtyInUnit);
      o.totalWeightKg = Number(o.totalWeightKg || 0) + parsed.weightKg;
      const fareInfo = calculateTransportFare(o.totalWeightKg, o.distanceKm ?? 1);
      o.negotiable = o.negotiable || fareInfo.negotiable;
      o.deliveryCharge = o.negotiable ? 0 : fareInfo.charge;
      o.serviceCharge = o.negotiable ? 0 : (Number(settings.serviceCharge) || 25);
      const gross = o.subtotal + o.serviceCharge + o.deliveryCharge;
      o.grandTotal = Math.max(0, gross - computeAdminDiscount(o, gross));
      DB.saveOrders(list);
      alert(`✅ ${it.name} (${parsed.label}) অর্ডারে যুক্ত হয়েছে!`);
      renderMyOrders();
    };
  });

  oBox.querySelectorAll("[data-open-chat]").forEach(b => { b.onclick = () => openOrderChat(b.dataset.openChat, "customer"); });

  pBox.innerHTML = !parcels.length ? `<p class="muted-text">কোনো পার্সেল রিকুইজেশন নেই।</p>` : parcels.map(p => `
    <div class="item-row-card"><p><b>${esc(p.reqNo)}</b> — ${esc(p.product)} (${weightBn(p.weightKg)}) <span class="status-pill pending">${esc(p.status)}</span></p><p>সংগ্রহ: ${esc(p.pickup.details)} → গন্তব্য: ${esc(p.destination.details)}</p><p>বাহন: ${esc(p.vehicle)} • <b>চার্জ:</b> ${p.adminCharge != null ? money(p.adminCharge) : "অ্যাডমিন নির্ধারণ করবেন"}</p></div>
  `).join("");
}

function openOrderChat(orderNo, role) {
  activeChatOrderNo = orderNo; activeChatRole = role;
  getEl("chatModalTitle").textContent = `💬 অর্ডার ${orderNo} — কথোপকথন`;
  getEl("orderChatModal").hidden = false; renderChatMessages();
}
function renderChatMessages() {
  const o = DB.getOrders().find(x => x.orderNo === activeChatOrderNo), list = getEl("chatMessagesList");
  if (!o) return;
  const msgs = o.chats || [];
  list.innerHTML = !msgs.length ? `<p class="muted-text" style="text-align:center">এখনো কোনো মেসেজ নেই। কথা বলা শুরু করুন!</p>` : msgs.map(m => `<div class="chat-bubble ${m.senderRole === activeChatRole ? "me" : "other"}"><b>${esc(m.senderLabel)}:</b> ${esc(m.text)}<small>${esc(m.time)}</small></div>`).join("");
  list.scrollTop = list.scrollHeight;
}
getEl("closeChatModalBtn").onclick = () => { getEl("orderChatModal").hidden = true; };
getEl("sendChatMsgBtn").onclick = () => {
  const text = getEl("chatMsgInput").value.trim(); if (!text || !activeChatOrderNo) return;
  const orders = DB.getOrders(), o = orders.find(x => x.orderNo === activeChatOrderNo); if (!o) return;
  o.chats = o.chats || []; const labelMap = { customer: "গ্রাহক", rep: "বাজার প্রতিনিধি", admin: "অ্যাডমিন" };
  o.chats.push({ senderRole: activeChatRole, senderLabel: labelMap[activeChatRole] || "ইউজার", text, time: `${todayISO()} ${nowTimeHM()}` });
  DB.saveOrders(orders); getEl("chatMsgInput").value = ""; renderChatMessages();
  if (getEl("ordersView").classList.contains("show")) renderMyOrders();
  if (currentRepSession) renderRepWorkspace();
  if (adminLoggedIn) renderAdminOrders();
};

getEl("cmpFile").addEventListener("change", function () { if (this.files[0]) compressImageFile(this.files[0], u => { pendingCmpImgData = u; getEl("cmpImgPreview").innerHTML = `<img src="${u}" alt="">`; }); });
getEl("submitComplaintBtn").onclick = () => {
  const orderNo = getEl("cmpOrderNo").value.trim() || "সাধারণ", phone = getEl("cmpPhone").value.trim(), type = getEl("cmpType").value, details = getEl("cmpDetails").value.trim(), msg = getEl("cmpMsg");
  if (!validPhone(phone) || !details) { msg.textContent = "সঠিক মোবাইল নম্বর ও অভিযোগের বিবরণ লিখুন।"; return; }
  const cmps = DB.getComplaints();
  cmps.unshift({ id: makeId("CMP"), orderNo, phone: cleanPhone(phone), type, details, img: pendingCmpImgData, status: "অপেক্ষমান", reply: "", date: todayISO() });
  DB.saveComplaints(cmps); pendingCmpImgData = ""; getEl("cmpImgPreview").innerHTML = "";
  ["cmpOrderNo", "cmpDetails", "cmpFile"].forEach(id => { getEl(id).value = ""; });
  msg.textContent = "✅ আপনার অভিযোগ জমা হয়েছে! অ্যাডমিন দ্রুত সমাধান দেবেন।"; renderMyComplaints();
};
function renderMyComplaints() {
  const cmps = DB.getComplaints();
  getEl("myComplaintsList").innerHTML = !cmps.length ? `<p class="muted-text">কোনো অভিযোগ জমা দেওয়া হয়নি।</p>` : cmps.map(c => `
    <div class="item-row-card"><p><b>${esc(c.id)}</b> (${esc(c.orderNo)}) — ${esc(c.type)} <span class="status-pill ${c.status === "সমাধান হয়েছে" ? "" : "pending"}">${esc(c.status)}</span></p><p>${esc(c.details)}</p>${c.reply ? `<p style="color:var(--primary-dark);background:var(--primary-soft);padding:6px;border-radius:6px"><b>অ্যাডমিনের উত্তর:</b> ${esc(c.reply)}</p>` : ""}</div>
  `).join("");
}

/* ========== ১৪. পার্টনার পোর্টাল: হাজিরা ও প্রতিনিধি ========== */
getEl("portalTabRep").onclick = () => { ["portalTabRep", "portalTabAttend", "portalTabAdmin"].forEach(id => getEl(id).classList.toggle("active", id === "portalTabRep")); getEl("repPortalBox").hidden = false; getEl("attendPortalBox").hidden = true; getEl("adminPortalBox").hidden = true; };
getEl("portalTabAttend").onclick = () => { ["portalTabRep", "portalTabAttend", "portalTabAdmin"].forEach(id => getEl(id).classList.toggle("active", id === "portalTabAttend")); getEl("attendPortalBox").hidden = false; getEl("repPortalBox").hidden = true; getEl("adminPortalBox").hidden = true; renderSelfAttendanceList(); };
getEl("portalTabAdmin").onclick = () => { ["portalTabRep", "portalTabAttend", "portalTabAdmin"].forEach(id => getEl(id).classList.toggle("active", id === "portalTabAdmin")); getEl("adminPortalBox").hidden = false; getEl("repPortalBox").hidden = true; getEl("attendPortalBox").hidden = true; };

function markAttendance(action) {
  const key = getEl("attStaffIdOrPhone").value.trim(), msg = getEl("attSelfMsg");
  if (!key) { msg.textContent = "কর্মী আইডি নং (যেমন EMP-101) অথবা মোবাইল নম্বর লিখুন।"; return; }
  const emp = DB.getEmployees().find(e => e.empId.toLowerCase() === key.toLowerCase() || cleanPhone(e.phone) === cleanPhone(key));
  if (!emp) { msg.textContent = "এই আইডি বা মোবাইল নম্বরটি HR তালিকায় পাওয়া যায়নি।"; return; }
  const saveWithGps = gpsText => {
    const list = DB.getAttendance(), today = todayISO(), time = nowTimeHM();
    let rec = list.find(a => a.empId === emp.empId && a.date === today);
    if (action === "in") {
      if (rec && rec.checkIn) { msg.textContent = `${emp.name}-এর আজকের Check-In ইতিমধ্যে ${rec.checkIn}-এ সম্পন্ন হয়েছে।`; return; }
      const late = time > (settings.lateTime || "09:30");
      if (!rec) { rec = { id: Date.now(), empId: emp.empId, empName: emp.name, role: emp.role, date: today, checkIn: time, checkOut: "", status: late ? "বিলম্ব" : "উপস্থিত", gps: gpsText }; list.unshift(rec); }
      else { rec.checkIn = time; rec.status = late ? "বিলম্ব" : "উপস্থিত"; rec.gps = gpsText; }
      DB.saveAttendance(list); msg.textContent = `✅ ${emp.name} (${emp.empId}) — ${time} টায় Check-In সফল (${rec.status})!`;
    } else {
      if (!rec || !rec.checkIn) { msg.textContent = "আগে Check-In করুন।"; return; }
      rec.checkOut = time; DB.saveAttendance(list); msg.textContent = `🏁 ${emp.name} (${emp.empId}) — ${time} টায় Check-Out সম্পন্ন!`;
    }
    renderSelfAttendanceList();
  };
  if (getEl("attCaptureGps").checked && navigator.geolocation) {
    msg.textContent = "লোকেশন ও সময় রেকর্ড হচ্ছে...";
    navigator.geolocation.getCurrentPosition(p => saveWithGps(`${p.coords.latitude.toFixed(4)},${p.coords.longitude.toFixed(4)}`), () => saveWithGps("লোকেশন অনুমতি নেই"), { timeout: 4000 });
  } else saveWithGps("");
}
getEl("attCheckInBtn").onclick = () => markAttendance("in");
getEl("attCheckOutBtn").onclick = () => markAttendance("out");
function renderSelfAttendanceList() {
  const list = DB.getAttendance().filter(a => a.date === todayISO());
  getEl("attSelfHistoryList").innerHTML = !list.length ? `<p class="muted-text">আজ এখনো কেউ অনলাইন হাজিরা দেয়নি।</p>` : list.map(a => `<div class="item-row-card"><p><b>${esc(a.empName)}</b> (<code>${esc(a.empId)}</code>) <span class="status-pill ${a.status === "বিলম্ব" ? "pending" : ""}">${esc(a.status)}</span></p><p>Check-In: <b>${esc(a.checkIn || "—")}</b> • Check-Out: <b>${esc(a.checkOut || "—")}</b> ${a.gps ? `• GPS: ${esc(a.gps)}` : ""}</p></div>`).join("");
}

getEl("repLoginTabBtn").onclick = () => { getEl("repLoginTabBtn").classList.add("active"); getEl("repRegTabBtn").classList.remove("active"); getEl("repLoginForm").hidden = false; getEl("repRegForm").hidden = true; };
getEl("repRegTabBtn").onclick = () => { getEl("repRegTabBtn").classList.add("active"); getEl("repLoginTabBtn").classList.remove("active"); getEl("repRegForm").hidden = false; getEl("repLoginForm").hidden = true; };
getEl("repRegBtn").onclick = () => {
  const v = id => getEl(id)?.value.trim() || "", msg = getEl("repRegMsg");
  const name = v("repRegName"), phone = v("repRegPhone"), district = v("repRegDist"), upazila = v("repRegUpa"), market = v("repRegMarket"), nid = v("repRegNid"), address = v("repRegAddr"), pin = v("repRegPin");
  if (!name || !validPhone(phone) || !district || !upazila || !market || !address || pin.length < 4) { msg.textContent = "সব তথ্য ও ৪ সংখ্যার পিন দিন।"; return; }
  const reps = DB.getReps(); if (reps.some(r => cleanPhone(r.phone) === cleanPhone(phone))) { msg.textContent = "এই নম্বরে আগেই নিবন্ধন আছে।"; return; }
  reps.push({ id: Date.now(), name, phone: cleanPhone(phone), district, upazila, market, address, nid, pin, status: "pending" });
  DB.saveReps(reps); msg.textContent = "✅ আবেদন জমা হয়েছে! অ্যাডমিন অনুমোদনের পর লগইন করুন।";
};
getEl("repLoginBtn").onclick = () => {
  const phone = cleanPhone(getEl("repLoginPhone").value), pin = getEl("repLoginPin").value.trim(), msg = getEl("repLoginMsg");
  const rep = DB.getReps().find(r => cleanPhone(r.phone) === phone && r.pin === pin);
  if (!rep) { msg.textContent = "নম্বর বা পিন ভুল।"; return; }
  if (rep.status !== "approved") { msg.textContent = "এখনো অ্যাডমিন অনুমোদন দেননি।"; return; }
  currentRepSession = rep; getEl("repAuthBox").hidden = true; getEl("repWorkspace").hidden = false;
  getEl("repWelcomeText").textContent = `স্বাগতম, ${rep.name} (${rep.market})`; renderRepWorkspace();
};
getEl("repLogoutBtn").onclick = () => { currentRepSession = null; getEl("repAuthBox").hidden = false; getEl("repWorkspace").hidden = true; };

function renderRepWorkspace() {
  if (!currentRepSession) return;
  const oBox = getEl("repAssignedOrdersList"), pBox = getEl("repAssignedParcelsList"), prodBox = getEl("repMarketProductsList");
  const orders = DB.getOrders().filter(o => Number(o.assignedRepId) === Number(currentRepSession.id));
  oBox.innerHTML = !orders.length ? `<p class="muted-text">কোনো অর্ডার অ্যাসাইন নেই।</p>` : orders.map(o => {
    const gross = Number(o.subtotal || 0) + Number(o.serviceCharge || 0) + Number(o.deliveryCharge || 0);
    const net = Math.max(0, gross - computeAdminDiscount(o, gross));
    return `
      <div class="item-row-card">
        <p><b>${esc(o.orderNo)}</b> — ${esc(o.customerName)} (${esc(o.phone)}) <span class="status-pill">${esc(o.status)}</span></p>
        <p>${o.isCustomText ? `<b>ফর্দ:</b> ${esc(o.customText)}` : `<b>পণ্য:</b> ${o.items.map(i => `${esc(i.name)} (${esc(i.qtyText)})`).join(", ")}`}</p>
        <p>ঠিকানা: ${esc(o.address.details)}, ${esc(o.address.upazila)} • পেমেন্ট: ${esc(o.paymentMethod)} (${esc(o.paymentStatus)}) • প্রদেয়: <b>${money(net)}</b></p>
        <div class="form-grid-4" style="margin-top:8px">
          <div><label>ফাইনাল ওজন — প্যাকেজিংসহ (কেজি)</label><input type="number" step="0.01" id="repW-${esc(o.orderNo)}" value="${o.totalWeightKg}"></div>
          <div><label>বিক্রয় মূল্য (৳)</label><input type="number" id="repSub-${esc(o.orderNo)}" value="${o.subtotal}"></div>
          <div><label>ক্রয়মূল্য (৳ - গোপন)</label><input type="number" id="repCost-${esc(o.orderNo)}" value="${o.actualCost || 0}"></div>
          <div><label>সার্ভিস+ডেলিভারি (৳)</label><input type="number" id="repFee-${esc(o.orderNo)}" value="${(Number(o.serviceCharge)||0) + (Number(o.deliveryCharge)||0)}"></div>
        </div>
        <div class="btn-row">
          <button type="button" class="btn-primary-sm" data-rep-savefin="${esc(o.orderNo)}">✅ ফাইনাল ওজন ও বিল আপডেট</button>
          <button type="button" class="btn-outline-sm" data-rep-ost="${esc(o.orderNo)}" data-st="বাজার সংগ্রহ চলছে">সংগ্রহ চলছে</button>
          <button type="button" class="btn-outline-sm" data-rep-ost="${esc(o.orderNo)}" data-st="ডেলিভারির পথে">পথে আছে</button>
          <button type="button" class="btn-primary-sm" data-rep-ost="${esc(o.orderNo)}" data-st="ডেলিভারি সম্পন্ন">সম্পন্ন</button>
          ${o.paymentMethod.includes("COD") && !o.cashCollected ? `<button type="button" class="btn-outline-sm" data-rep-cash="${esc(o.orderNo)}">💵 ক্যাশ সংগ্রহ করেছি</button>` : ""}
          <button type="button" class="btn-outline-sm" data-rep-chat="${esc(o.orderNo)}">💬 চ্যাট (${toBnDigits((o.chats || []).length)})</button>
          <a class="btn-outline-sm" href="tel:${esc(o.phone)}">📞 কল</a>
        </div>
      </div>
    `;
  }).join("");
  oBox.querySelectorAll("[data-rep-savefin]").forEach(b => {
    b.onclick = () => {
      const no = b.dataset.repSavefin, list = DB.getOrders(), o = list.find(x => x.orderNo === no); if (!o) return;
      o.totalWeightKg = parseFloat(getEl(`repW-${no}`).value) || o.totalWeightKg; o.subtotal = Number(getEl(`repSub-${no}`).value) || 0;
      o.actualCost = Number(getEl(`repCost-${no}`).value) || 0; const totFee = Number(getEl(`repFee-${no}`).value) || 0;
      o.serviceCharge = Math.min(Number(settings.serviceCharge) || 25, totFee); o.deliveryCharge = Math.max(0, totFee - o.serviceCharge);
      const gross = o.subtotal + o.serviceCharge + o.deliveryCharge;
      o.grandTotal = Math.max(0, gross - computeAdminDiscount(o, gross));
      DB.saveOrders(list); alert(`অর্ডার ${no}-এর ফাইনাল বিল ${money(o.grandTotal)} আপডেট হয়েছে!`); renderRepWorkspace();
    };
  });
  oBox.querySelectorAll("[data-rep-ost]").forEach(b => { b.onclick = () => { const list = DB.getOrders(), o = list.find(x => x.orderNo === b.dataset.repOst); if (o) { o.status = b.dataset.st; if (b.dataset.st === "ডেলিভারি সম্পন্ন") applyCashbackOnComplete(o); DB.saveOrders(list); renderRepWorkspace(); } }; });
  oBox.querySelectorAll("[data-rep-cash]").forEach(b => { b.onclick = () => { const list = DB.getOrders(), o = list.find(x => x.orderNo === b.dataset.repCash); if (o) { o.cashCollected = true; o.paymentStatus = "প্রতিনিধির হাতে ক্যাশ (জমা বাকি)"; DB.saveOrders(list); renderRepWorkspace(); } }; });
  oBox.querySelectorAll("[data-rep-chat]").forEach(b => { b.onclick = () => openOrderChat(b.dataset.repChat, "rep"); });

  const parcels = DB.getParcels().filter(p => Number(p.assignedRepId) === Number(currentRepSession.id));
  pBox.innerHTML = !parcels.length ? `<p class="muted-text">কোনো পার্সেল নেই।</p>` : parcels.map(p => `<div class="item-row-card"><p><b>${esc(p.reqNo)}</b> — ${esc(p.product)} (${weightBn(p.weightKg)}) <span class="status-pill pending">${esc(p.status)}</span></p><p>সংগ্রহ: ${esc(p.pickup.details)} (${esc(p.pickup.senderPhone)}) → গন্তব্য: ${esc(p.destination.details)} (${esc(p.destination.receiverPhone)})</p><p>বাহন: ${esc(p.vehicle)} • চার্জ: <b>${money(p.adminCharge)}</b></p><div class="btn-row"><button type="button" class="btn-outline-sm" data-rp="${esc(p.reqNo)}" data-st="পণ্য সংগ্রহ সম্পন্ন">সংগ্রহ সম্পন্ন</button><button type="button" class="btn-primary-sm" data-rp="${esc(p.reqNo)}" data-st="ডেলিভারি সম্পন্ন">ডেলিভারি সম্পন্ন</button></div></div>`).join("");
  pBox.querySelectorAll("[data-rp]").forEach(b => { b.onclick = () => { const l = DB.getParcels(), p = l.find(x => x.reqNo === b.dataset.rp); if (p) { p.status = b.dataset.st; DB.saveParcels(l); renderRepWorkspace(); } }; });

  prodBox.innerHTML = products.map(it => `<div class="item-row-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div><b>${esc(it.name)}</b> <small style="color:var(--muted)">ক্রয়: ${money(it.cost || 0)} • বিক্রয়: ${money(it.price)}/${esc(it.unit)}</small></div><button type="button" class="btn-outline-sm" data-rep-ep="${it.id}">📸 দাম ও ছবি</button></div>`).join("");
  prodBox.querySelectorAll("[data-rep-ep]").forEach(b => {
    b.onclick = () => {
      const it = getItemById(b.dataset.repEp); if (!it) return;
      repEditingProdId = it.id; pendingRepImgData = it.img || "";
      getEl("repEditProdBox").hidden = false; getEl("repEditProdName").textContent = `আপডেট: ${it.name}`;
      getEl("repEditProdCost").value = it.cost || 0; getEl("repEditProdPrice").value = it.price;
      getEl("repEditProdFile").value = ""; getEl("repEditMsg").textContent = "";
      getEl("repEditProdPreview").innerHTML = isSafeImg(pendingRepImgData) ? `<img src="${esc(pendingRepImgData)}">` : "";
      getEl("repEditProdBox").scrollIntoView({ behavior: "smooth", block: "center" });
    };
  });
}
getEl("repEditProdFile").addEventListener("change", function () { if (this.files[0]) compressImageFile(this.files[0], u => { pendingRepImgData = u; getEl("repEditProdPreview").innerHTML = `<img src="${u}">`; }); });
getEl("repCancelProdBtn").onclick = () => { getEl("repEditProdBox").hidden = true; };
getEl("repSaveProdBtn").onclick = () => {
  const it = getItemById(repEditingProdId), cost = Number(getEl("repEditProdCost").value) || 0, price = Number(getEl("repEditProdPrice").value);
  if (!it || !price) return;
  it.cost = cost; it.price = price; if (pendingRepImgData) it.img = pendingRepImgData;
  DB.saveProducts(products); drawProducts(); updateCartUI(); renderRepWorkspace(); getEl("repEditMsg").textContent = "✅ ক্রয়-বিক্রয় দাম ও ছবি আপডেট হয়েছে!";
};

function applyCashbackOnComplete(order) {
  if (order.cashbackCredited) return;
  const pct = Number(settings.cashbackPct) || 0; if (pct <= 0 || order.subtotal <= 0) return;
  const c = DB.getCustomer(); if (!c || cleanPhone(c.phone) !== cleanPhone(order.phone)) return;
  const cbAmt = Math.round((order.subtotal * pct) / 100); if (cbAmt <= 0) return;
  c.walletBalance = (c.walletBalance || 0) + cbAmt; c.walletHistory = c.walletHistory || [];
  c.walletHistory.unshift({ note: `অর্ডার ${order.orderNo}-এ ${pct}% ক্যাশব্যাক`, amount: cbAmt, date: todayISO() });
  DB.saveCustomer(c); order.cashbackCredited = true; renderCustomerAccount();
}

/* ========== ১৫. অ্যাডমিন প্যানেল (অর্ডার ডিসকাউন্ট ও নীতিমালা যুক্তকরণসহ) ========== */
getEl("adminLoginBtn").onclick = () => {
  if (getEl("adminPinInput").value.trim() !== settings.adminPin) { getEl("adminLoginMsg").textContent = "ভুল পিন!"; return; }
  adminLoggedIn = true; getEl("adminAuthBox").hidden = true; getEl("adminWorkspace").hidden = false; renderAdminAll();
};
getEl("adminLogoutBtn").onclick = () => { adminLoggedIn = false; getEl("adminAuthBox").hidden = false; getEl("adminWorkspace").hidden = true; };

const admTabs = [
  ["admTabOrders", "admPanelOrders"], ["admTabParcels", "admPanelParcels"], ["admTabProducts", "admPanelProducts"],
  ["admTabReps", "admPanelReps"], ["admTabBiz", "admPanelBiz"], ["admTabAccounts", "admPanelAccounts"],
  ["admTabHR", "admPanelHR"], ["admTabComplaints", "admPanelComplaints"], ["admTabSettings", "admPanelSettings"]
];
admTabs.forEach(([t, p]) => {
  getEl(t).onclick = () => {
    admTabs.forEach(([ti, pi]) => { getEl(ti).classList.toggle("active", ti === t); getEl(pi).classList.toggle("show", pi === p); });
    if (t === "admTabAccounts") renderAdminAccounts();
    if (t === "admTabHR") renderAdminHR();
    if (t === "admTabComplaints") renderAdminComplaints();
    if (t === "admTabSettings") renderAdminPolicies();
  };
});

function renderAdminAll() {
  if (!adminLoggedIn) return;
  renderAdminStats(); renderAdminOrders(); renderAdminParcels(); renderAdminCategories(); renderAdminProducts();
  renderAdminReps(); renderAdminBiz(); renderAdminAccounts(); renderAdminHR(); renderAdminComplaints(); renderAdminPolicies(); loadAdminSettingsForm();
}
function renderAdminStats() {
  const o = DB.getOrders(), p = DB.getParcels(), reps = DB.getReps().filter(r => r.status === "approved"), cmps = DB.getComplaints().filter(c => c.status !== "সমাধান হয়েছে");
  const sales = o.filter(x => x.status !== "বাতিল").reduce((s, x) => s + Number(x.grandTotal || 0), 0);
  getEl("adminStatsGrid").innerHTML = `
    <div class="stat-card"><small>মোট অর্ডার / পার্সেল</small><strong>${toBnDigits(o.length)} / ${toBnDigits(p.length)}</strong></div>
    <div class="stat-card"><small>মোট বিক্রয় মূল্য</small><strong>${money(sales)}</strong></div>
    <div class="stat-card"><small>সক্রিয় প্রতিনিধি</small><strong>${toBnDigits(reps.length)}</strong></div>
    <div class="stat-card"><small>অমীমাংসিত অভিযোগ</small><strong style="color:var(--danger)">${toBnDigits(cmps.length)}</strong></div>
  `;
}

function renderAdminOrders() {
  const box = getEl("adminOrdersList"), orders = DB.getOrders(), reps = DB.getReps().filter(r => r.status === "approved");
  if (!orders.length) { box.innerHTML = `<p class="muted-text">কোনো বাজার অর্ডার আসেনি।</p>`; return; }
  box.innerHTML = orders.map(o => {
    const discType = o.adminDiscountType || "none";
    const discVal = Number(o.adminDiscountValue) || 0;
    return `
      <div class="item-row-card">
        <p><b>${esc(o.orderNo)}</b> ${o.isPreOrder ? `<span class="status-pill pending">অগ্রিম</span>` : ""} — ${esc(o.customerName)} (${esc(o.phone)}) <span class="status-pill">${esc(o.status)}</span></p>
        <p>${o.isCustomText ? `<b>ফর্দ:</b> ${esc(o.customText)}` : `<b>পণ্য:</b> ${o.items.map(i => `${esc(i.name)} (${esc(i.qtyText)})`).join(", ")}`}</p>
        <p>ঠিকানা: ${esc(o.address.details)}, ${esc(o.address.upazila)} • দূরত্ব: ${distBn(o.distanceKm ?? 1)} • সময়: ${esc(o.deliveryTime || "—")}</p>
        <p>পেমেন্ট: <b>${esc(o.paymentMethod)}</b> (${esc(o.paymentStatus)}) ${o.trxId && o.trxId !== "WALLET" ? `• প্রেরক: ${esc(o.sender)} • TrxID: <code>${esc(o.trxId)}</code>` : ""}</p>
        ${buildBillBreakdownHTML(o)}
        <div class="form-grid-4" style="margin-top:8px">
          <div><label>ওজন (কেজি)</label><input type="number" step="0.01" id="admOW-${esc(o.orderNo)}" value="${o.totalWeightKg}"></div>
          <div><label>বিক্রয় দাম (৳)</label><input type="number" id="admOSub-${esc(o.orderNo)}" value="${o.subtotal}"></div>
          <div><label>ক্রয়মূল্য (৳ - গোপন)</label><input type="number" id="admOCost-${esc(o.orderNo)}" value="${o.actualCost || 0}"></div>
          <div><label>সার্ভিস+ডেলি. চার্জ (৳)</label><input type="number" id="admOFee-${esc(o.orderNo)}" value="${(Number(o.serviceCharge)||0)+(Number(o.deliveryCharge)||0)}"></div>
        </div>
        <div class="form-grid-4" style="margin-top:6px">
          <div><label>অ্যাডমিন ডিসকাউন্ট ধরন</label><select id="admODiscType-${esc(o.orderNo)}"><option value="none" ${discType === "none" ? "selected" : ""}>নেই</option><option value="amount" ${discType === "amount" ? "selected" : ""}>সরাসরি টাকা (৳)</option><option value="percent" ${discType === "percent" ? "selected" : ""}>শতকরা (%)</option></select></div>
          <div><label>ডিসকাউন্ট মান</label><input type="number" step="0.5" id="admODiscVal-${esc(o.orderNo)}" value="${discVal}" placeholder="টাকা বা %"></div>
          <div><label>প্রতিনিধি</label><select data-ao-rep="${esc(o.orderNo)}"><option value="">নির্বাচন</option>${reps.map(r => `<option value="${r.id}" ${Number(o.assignedRepId) === Number(r.id) ? "selected" : ""}>${esc(r.name)}</option>`).join("")}</select></div>
          <div><label>অবস্থা</label><select data-ao-st="${esc(o.orderNo)}">${["অনুমোদনের অপেক্ষায়", "প্রতিনিধির কাছে পাঠানো হয়েছে", "বাজার সংগ্রহ চলছে", "ডেলিভারির পথে", "ডেলিভারি সম্পন্ন", "বাতিল"].map(st => `<option ${o.status === st ? "selected" : ""}>${st}</option>`).join("")}</select></div>
        </div>
        <div class="btn-row">
          <button type="button" class="btn-primary-sm" data-ao-save="${esc(o.orderNo)}">💾 হিসাব, ওজন ও ডিসকাউন্ট সেভ</button>
          ${o.paymentStatus === "পেমেন্ট যাচাইয়ের অপেক্ষায়" ? `<button type="button" class="btn-primary-sm" data-ao-vpay="${esc(o.orderNo)}">✅ পেমেন্ট যাচাই সম্পন্ন</button>` : ""}
          ${o.cashCollected && !o.cashSettled ? `<button type="button" class="btn-outline-sm" data-ao-settle="${esc(o.orderNo)}">✅ অফিসে ক্যাশ জমা হয়েছে</button>` : ""}
          <button type="button" class="btn-outline-sm" data-ao-chat="${esc(o.orderNo)}">💬 চ্যাট (${toBnDigits((o.chats || []).length)})</button>
          <a class="btn-outline-sm" href="tel:${esc(o.phone)}">📞 কল</a>
        </div>
      </div>
    `;
  }).join("");
  box.querySelectorAll("[data-ao-save]").forEach(b => {
    b.onclick = () => {
      const no = b.dataset.aoSave, list = DB.getOrders(), o = list.find(x => x.orderNo === no); if (!o) return;
      o.totalWeightKg = parseFloat(getEl(`admOW-${no}`).value) || 0;
      o.subtotal = Number(getEl(`admOSub-${no}`).value) || 0;
      o.actualCost = Number(getEl(`admOCost-${no}`).value) || 0;
      const totFee = Number(getEl(`admOFee-${no}`).value) || 0;
      o.serviceCharge = Math.min(Number(settings.serviceCharge) || 25, totFee);
      o.deliveryCharge = Math.max(0, totFee - o.serviceCharge);
      o.adminDiscountType = getEl(`admODiscType-${no}`)?.value || "none";
      o.adminDiscountValue = Number(getEl(`admODiscVal-${no}`)?.value) || 0;
      const gross = o.subtotal + o.serviceCharge + o.deliveryCharge;
      o.grandTotal = Math.max(0, gross - computeAdminDiscount(o, gross));
      DB.saveOrders(list); renderAdminOrders(); renderAdminStats(); renderAdminAccounts();
    };
  });
  box.querySelectorAll("[data-ao-rep]").forEach(s => { s.onchange = () => { const list = DB.getOrders(), o = list.find(x => x.orderNo === s.dataset.aoRep), r = DB.getReps().find(x => Number(x.id) === Number(s.value)); if (o) { o.assignedRepId = r ? r.id : null; o.assignedRepName = r ? r.name : ""; if (r && o.status === "অনুমোদনের অপেক্ষায়") o.status = "প্রতিনিধির কাছে পাঠানো হয়েছে"; DB.saveOrders(list); renderAdminOrders(); } }; });
  box.querySelectorAll("[data-ao-st]").forEach(s => { s.onchange = () => { const list = DB.getOrders(), o = list.find(x => x.orderNo === s.dataset.aoSt); if (o) { o.status = s.value; if (s.value === "ডেলিভারি সম্পন্ন") applyCashbackOnComplete(o); DB.saveOrders(list); renderAdminOrders(); renderAdminStats(); renderAdminAccounts(); } }; });
  box.querySelectorAll("[data-ao-vpay]").forEach(b => { b.onclick = () => { const list = DB.getOrders(), o = list.find(x => x.orderNo === b.dataset.aoVpay); if (o) { o.paymentStatus = "পরিশোধিত (যাচাইকৃত)"; DB.saveOrders(list); renderAdminOrders(); } }; });
  box.querySelectorAll("[data-ao-settle]").forEach(b => { b.onclick = () => { const list = DB.getOrders(), o = list.find(x => x.orderNo === b.dataset.aoSettle); if (o) { o.cashSettled = true; o.paymentStatus = "পরিশোধিত (অফিসে জমা)"; DB.saveOrders(list); renderAdminOrders(); } }; });
  box.querySelectorAll("[data-ao-chat]").forEach(b => { b.onclick = () => openOrderChat(b.dataset.aoChat, "admin"); });
}

function renderAdminParcels() {
  const box = getEl("adminDeliveryList"), parcels = DB.getParcels(), reps = DB.getReps().filter(r => r.status === "approved");
  if (!parcels.length) { box.innerHTML = `<p class="muted-text">কোনো পার্সেল নেই।</p>`; return; }
  box.innerHTML = parcels.map((p, i) => `<div class="item-row-card"><p><b>${esc(p.reqNo)}</b> — ${esc(p.product)} (${weightBn(p.weightKg)}) <span class="status-pill pending">${esc(p.status)}</span></p><p>সংগ্রহ: ${esc(p.pickup.details)} (${esc(p.pickup.senderPhone)}) → গন্তব্য: ${esc(p.destination.details)} (${esc(p.destination.receiverPhone)})</p><p>বাহন: ${esc(p.vehicle)} • সময়: ${esc(p.deliveryTime)}</p><div class="form-grid-4" style="margin-top:8px;align-items:end"><div><label>গ্রাহক চার্জ (৳)</label><input type="number" id="admPC-${i}" value="${p.adminCharge ?? ""}"></div><div><label>প্রকৃত খরচ (৳)</label><input type="number" id="admPCost-${i}" value="${p.actualCost || 0}"></div><div><label>প্রতিনিধি</label><select id="admPR-${i}"><option value="">বাছাই</option>${reps.map(r => `<option value="${r.id}" ${Number(p.assignedRepId) === Number(r.id) ? "selected" : ""}>${esc(r.name)}</option>`).join("")}</select></div><button type="button" class="btn-primary-sm" data-send-p="${i}">সেট ও প্রেরণ</button></div></div>`).join("");
  box.querySelectorAll("[data-send-p]").forEach(b => { b.onclick = () => { const i = Number(b.dataset.sendP), ch = Number(getEl(`admPC-${i}`).value), cost = Number(getEl(`admPCost-${i}`).value) || 0, rid = Number(getEl(`admPR-${i}`).value); if (!ch || !rid) { alert("চার্জ ও প্রতিনিধি দিন।"); return; } const r = DB.getReps().find(x => Number(x.id) === rid), l = DB.getParcels(); l[i].adminCharge = ch; l[i].actualCost = cost; l[i].assignedRepId = rid; l[i].assignedRepName = r ? r.name : ""; l[i].status = "প্রতিনিধির কাছে পাঠানো হয়েছে"; DB.saveParcels(l); renderAdminParcels(); renderAdminAccounts(); }; });
}

function renderAdminCategories() {
  getEl("adminCatList").innerHTML = categories.map((c, idx) => `<span class="chip">${esc(c.emoji || "📦")} ${esc(c.name)} <button type="button" data-ecat="${idx}" style="border:none;background:none;cursor:pointer">✏️</button> <button type="button" data-dcat="${idx}" style="border:none;background:none;cursor:pointer;color:var(--danger)">✕</button></span>`).join("");
  getEl("adminCatList").querySelectorAll("[data-ecat]").forEach(b => { b.onclick = () => { const c = categories[Number(b.dataset.ecat)]; editingCatId = Number(b.dataset.ecat); getEl("admCatName").value = c.name; getEl("admCatEmoji").value = c.emoji || ""; getEl("admCatCancelBtn").hidden = false; }; });
  getEl("adminCatList").querySelectorAll("[data-dcat]").forEach(b => { b.onclick = () => { if (!confirm("ক্যাটাগরি মুছবেন?")) return; categories.splice(Number(b.dataset.dcat), 1); DB.saveCats(categories); renderAdminCategories(); renderCategoryChipsAndSelects(); }; });
}
getEl("admCatCancelBtn").onclick = () => { editingCatId = null; getEl("admCatName").value = ""; getEl("admCatEmoji").value = ""; getEl("admCatCancelBtn").hidden = true; };
getEl("admCatSaveBtn").onclick = () => {
  const name = getEl("admCatName").value.trim(), emoji = getEl("admCatEmoji").value.trim() || "📦", msg = getEl("admCatMsg");
  if (!name) { msg.textContent = "ক্যাটাগরির নাম লিখুন।"; return; }
  if (editingCatId != null) { categories[editingCatId] = { id: name, name, emoji }; editingCatId = null; getEl("admCatCancelBtn").hidden = true; msg.textContent = "✅ ক্যাটাগরি আপডেট হয়েছে!"; }
  else { categories.push({ id: name, name, emoji }); msg.textContent = "✅ নতুন ক্যাটাগরি যোগ হয়েছে!"; }
  DB.saveCats(categories); getEl("admCatName").value = ""; getEl("admCatEmoji").value = ""; renderAdminCategories(); renderCategoryChipsAndSelects();
};

function handleAdmProdImageInput(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const fileNameEl = document.getElementById("admProdFileName");
  if (fileNameEl) fileNameEl.textContent = "ফাইল: " + file.name;
  compressImageFile(file, dataUrl => {
    pendingAdmImgData = dataUrl;
    const previewEl = document.getElementById("admProdImgPreview");
    if (previewEl) previewEl.innerHTML = `<img src="${pendingAdmImgData}" alt="Preview" style="max-width: 120px; border-radius: 6px;" />`;
  });
}
const admProdGalleryEl = document.getElementById("admProdGalleryFile");
const admProdCameraEl = document.getElementById("admProdCameraFile");
if (admProdGalleryEl) admProdGalleryEl.addEventListener("change", handleAdmProdImageInput);
if (admProdCameraEl) admProdCameraEl.addEventListener("change", handleAdmProdImageInput);

function renderAdminProducts() {
  getEl("adminProductList").innerHTML = products.map(it => `<div class="item-row-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div><b>${esc(it.name)}</b> (${esc(it.cat)}) — ক্রয়: <b>${money(it.cost || 0)}</b> • বিক্রয়: <b>${money(it.price)}/${esc(it.unit)}</b> • ওজন: <b>${weightBn(it.kgPerUnit || 1)}</b> ${it.negotiable ? `<span class="status-pill pending">আলোচনা সাপেক্ষে</span>` : ""}</div><div class="btn-row" style="margin-top:0"><button type="button" class="btn-outline-sm" data-ep="${it.id}">এডিট</button><button type="button" class="btn-danger-sm" data-dp="${it.id}">ডিলিট</button></div></div>`).join("");
  getEl("adminProductList").querySelectorAll("[data-ep]").forEach(b => {
    b.onclick = () => {
      const it = getItemById(b.dataset.ep); if (!it) return;
      editingProdId = it.id; pendingAdmImgData = it.img || "";
      getEl("admProdName").value = it.name; getEl("admProdCat").value = it.cat; getEl("admProdUnit").value = it.unit;
      getEl("admProdKgPerUnit").value = it.kgPerUnit; getEl("admProdCost").value = it.cost || 0; getEl("admProdPrice").value = it.price;
      if (getEl("admProdMarket")) getEl("admProdMarket").value = it.market || "";
      getEl("admProdImg").value = (it.img && it.img.startsWith("http")) ? it.img : "";
      getEl("admProdImgPreview").innerHTML = isSafeImg(it.img) ? `<img src="${esc(it.img)}">` : "";
      getEl("admProdEmoji").value = it.emoji || ""; getEl("admProdNote").value = it.note || "";
      getEl("admProdNegotiable").checked = !!it.negotiable; getEl("admProdCancelBtn").hidden = false; getEl("admProdMsg").textContent = `এডিট করছেন: ${it.name}`;
    };
  });
  getEl("adminProductList").querySelectorAll("[data-dp]").forEach(b => { b.onclick = () => { if (!confirm("ডিলিট করবেন?")) return; products = products.filter(x => x.id !== Number(b.dataset.dp)); DB.saveProducts(products); renderAdminProducts(); drawProducts(); }; });
}
getEl("admProdCancelBtn").onclick = () => {
  editingProdId = null; pendingAdmImgData = ""; getEl("admProdCancelBtn").hidden = true; getEl("admProdImgPreview").innerHTML = "";
  ["admProdName", "admProdCost", "admProdPrice", "admProdMarket", "admProdImg", "admProdEmoji", "admProdNote"].forEach(id => { if (getEl(id)) getEl(id).value = ""; });
};
getEl("admProdSaveBtn").onclick = () => {
  const name = getEl("admProdName").value.trim(), cat = getEl("admProdCat").value, unit = getEl("admProdUnit").value, kgPerUnit = parseFloat(getEl("admProdKgPerUnit").value) || 1;
  const cost = Number(getEl("admProdCost").value) || 0, price = Number(getEl("admProdPrice").value), market = getEl("admProdMarket")?.value.trim() || "";
  const img = pendingAdmImgData || getEl("admProdImg").value.trim(), emoji = getEl("admProdEmoji").value.trim() || "🛒", note = getEl("admProdNote").value.trim(), negotiable = getEl("admProdNegotiable").checked;
  if (!name || !price) { getEl("admProdMsg").textContent = "নাম ও বিক্রয় দাম দিন।"; return; }
  const p = { name, cat, unit, kgPerUnit, cost, price, market, img, emoji, note, negotiable };
  if (editingProdId) { Object.assign(getItemById(editingProdId), p); editingProdId = null; getEl("admProdCancelBtn").hidden = true; getEl("admProdMsg").textContent = "✅ আপডেট হয়েছে!"; }
  else { products.push({ id: Date.now(), ...p }); getEl("admProdMsg").textContent = "✅ নতুন পণ্য যোগ হয়েছে!"; }
  DB.saveProducts(products); pendingAdmImgData = ""; getEl("admProdImgPreview").innerHTML = "";
  ["admProdName", "admProdCost", "admProdPrice", "admProdMarket", "admProdImg", "admProdEmoji", "admProdNote"].forEach(id => { if (getEl(id)) getEl(id).value = ""; });
  renderAdminProducts(); drawProducts(); updateCartUI();
};

function renderAdminReps() {
  getEl("repList").innerHTML = DB.getReps().map(r => `<div class="item-row-card"><p><b>${esc(r.name)}</b> <span class="status-pill ${r.status === "approved" ? "" : "pending"}">${r.status === "approved" ? "অনুমোদিত" : "অপেক্ষায়"}</span></p><p>মোবাইল: <a href="tel:${esc(r.phone)}">${esc(r.phone)}</a> • পিন: <code>${esc(r.pin)}</code> • ${esc(r.market)} (${esc(r.upazila)})</p><div class="btn-row">${r.status !== "approved" ? `<button type="button" class="btn-primary-sm" data-ar="${r.id}">অনুমোদন</button>` : ""}<button type="button" class="btn-danger-sm" data-dr="${r.id}">ডিলিট</button></div></div>`).join("");
  getEl("repList").querySelectorAll("[data-ar]").forEach(b => { b.onclick = () => { const l = DB.getReps(); l.find(x => x.id === Number(b.dataset.ar)).status = "approved"; DB.saveReps(l); renderAdminReps(); renderAdminStats(); }; });
  getEl("repList").querySelectorAll("[data-dr]").forEach(b => { b.onclick = () => { DB.saveReps(DB.getReps().filter(x => x.id !== Number(b.dataset.dr))); renderAdminReps(); renderAdminStats(); }; });
}
getEl("admRepSaveBtn").onclick = () => {
  const name = getEl("admRepName").value.trim(), phone = getEl("admRepPhone").value.trim(), pin = getEl("admRepPin").value.trim() || "1234", district = getEl("admRepDist").value, upazila = getEl("admRepUpa").value, market = getEl("admRepMarket").value.trim();
  if (!name || !validPhone(phone) || !market) { alert("নাম, সঠিক মোবাইল ও বাজার দিন।"); return; }
  const l = DB.getReps(); l.push({ id: Date.now(), name, phone: cleanPhone(phone), pin, district, upazila, market, status: "approved" }); DB.saveReps(l);
  ["admRepName", "admRepPhone", "admRepMarket"].forEach(id => getEl(id).value = ""); renderAdminReps(); renderAdminStats();
};

function renderAdminBiz() {
  const q = (getEl("bizFilterArea")?.value || "").trim().toLowerCase(), list = DB.getBiz().filter(b => !q || [b.shop, b.owner, b.market, b.upazila].some(f => String(f || "").toLowerCase().includes(q)));
  getEl("bizList").innerHTML = !list.length ? `<p class="muted-text">ব্যবসায়ী নেই।</p>` : list.map(b => `<div class="item-row-card"><p><b>${esc(b.shop)}</b> (${esc(b.category)})</p><p>প্রোপ্রাইটর: ${esc(b.owner)} • <a href="tel:${esc(b.phone)}">${esc(b.phone)}</a> • ${esc(b.market)}, ${esc(b.upazila)}</p><div class="btn-row"><button type="button" class="btn-outline-sm" data-eb="${b.id}">এডিট</button><button type="button" class="btn-danger-sm" data-db="${b.id}">ডিলিট</button></div></div>`).join("");
  getEl("bizList").querySelectorAll("[data-eb]").forEach(btn => {
    btn.onclick = () => {
      const b = DB.getBiz().find(x => x.id === Number(btn.dataset.eb)); if (!b) return;
      editingBizId = b.id; getEl("bizShop").value = b.shop; getEl("bizOwner").value = b.owner; getEl("bizCategory").value = b.category;
      getEl("bizDist").value = b.district; getEl("bizDist").dispatchEvent(new Event("change")); getEl("bizUpa").value = b.upazila;
      getEl("bizMarket").value = b.market; getEl("bizAddr").value = b.addr; getEl("bizPhone").value = b.phone; getEl("bizCancelBtn").hidden = false;
    };
  });
  getEl("bizList").querySelectorAll("[data-db]").forEach(b => { b.onclick = () => { DB.saveBiz(DB.getBiz().filter(x => x.id !== Number(b.dataset.db))); renderAdminBiz(); }; });
}
if (getEl("bizFilterArea")) getEl("bizFilterArea").addEventListener("input", renderAdminBiz);
getEl("bizCancelBtn").onclick = () => { editingBizId = null; getEl("bizCancelBtn").hidden = true; ["bizShop", "bizOwner", "bizMarket", "bizAddr", "bizPhone"].forEach(id => getEl(id).value = ""); };
getEl("bizSaveBtn").onclick = () => {
  const v = id => getEl(id)?.value.trim() || "", shop = v("bizShop"), owner = v("bizOwner"), category = v("bizCategory"), district = v("bizDist"), upazila = v("bizUpa"), market = v("bizMarket"), addr = v("bizAddr"), phone = v("bizPhone");
  if (!shop || !owner || !validPhone(phone)) { alert("তথ্য পূরণ করুন।"); return; }
  const l = DB.getBiz(), payload = { shop, owner, category, district, upazila, market, addr, phone: cleanPhone(phone) };
  if (editingBizId) { Object.assign(l.find(x => x.id === editingBizId), payload); editingBizId = null; getEl("bizCancelBtn").hidden = true; }
  else l.unshift({ id: Date.now(), ...payload });
  DB.saveBiz(l); ["bizShop", "bizOwner", "bizMarket", "bizAddr", "bizPhone"].forEach(id => getEl(id).value = ""); renderAdminBiz();
};

/* ========== ১৬. হিসাব ও প্রফিট বিভাগ ========== */
if (getEl("accDate")) getEl("accDate").value = todayISO();
function renderAdminAccounts() {
  const orders = DB.getOrders().filter(o => o.status !== "বাতিল"), parcels = DB.getParcels().filter(p => p.adminCharge != null), ledger = DB.getLedger();
  const productMargin = orders.reduce((s, o) => s + (Number(o.subtotal || 0) - Number(o.actualCost || 0)), 0);
  const serviceIncome = orders.reduce((s, o) => s + Number(o.serviceCharge || 0), 0);
  const netTransportIncome = orders.reduce((s, o) => s + (Number(o.deliveryCharge || 0) - Number(o.actualDeliveryCost || 0)), 0) + parcels.reduce((s, p) => s + (Number(p.adminCharge || 0) - Number(p.actualCost || 0)), 0);
  const totalDiscountGiven = orders.reduce((s, o) => {
    const gross = Number(o.subtotal || 0) + Number(o.serviceCharge || 0) + Number(o.deliveryCharge || 0);
    return s + computeAdminDiscount(o, gross);
  }, 0);
  const extraIncome = ledger.filter(x => x.type === "আয়").reduce((s, x) => s + Number(x.amount || 0), 0);
  const totalExpense = ledger.filter(x => x.type === "ব্যয়").reduce((s, x) => s + Number(x.amount || 0), 0);
  const netProfit = (productMargin + serviceIncome + netTransportIncome + extraIncome) - totalExpense - totalDiscountGiven;
  const walletDep = DB.getCustomer()?.walletBalance || 0;

  getEl("accountsStatsGrid").innerHTML = `
    <div class="stat-card"><small>পণ্যের ক্রয়-বিক্রয় লাভ (Margin)</small><strong>${money(productMargin)}</strong></div>
    <div class="stat-card"><small>সার্ভিস চার্জ থেকে আয়</small><strong>${money(serviceIncome)}</strong></div>
    <div class="stat-card"><small>পরিবহণ ও পার্সেল নিট আয়</small><strong>${money(netTransportIncome)}</strong></div>
    <div class="stat-card"><small>অতিরিক্ত আয় / প্রদত্ত ডিসকাউন্ট</small><strong>${money(extraIncome)} / -${money(totalDiscountGiven)}</strong></div>
    <div class="stat-card"><small>মোট ব্যয় (বেতন+অফিস)</small><strong style="color:var(--danger)">${money(totalExpense)}</strong></div>
    <div class="stat-card"><small>প্রকৃত নিট প্রফিট / লস (গ্রাহক ওয়ালেট: ${money(walletDep)})</small><strong style="color:${netProfit >= 0 ? "var(--primary-dark)" : "var(--danger)"}">${money(netProfit)}</strong></div>
  `;
  const topups = DB.getTopups();
  getEl("adminTopupList").innerHTML = !topups.length ? `<p class="muted-text">কোনো ওয়ালেট অগ্রিম জমার আবেদন নেই।</p>` : topups.map(tp => `<div class="item-row-card"><p><b>${esc(tp.customerName)}</b> (${esc(tp.customerPhone)}) — <b>${money(tp.amount)}</b> via ${esc(tp.method)} <span class="status-pill ${tp.status === "অনুমোদিত" ? "" : "pending"}">${esc(tp.status)}</span></p><p>প্রেরক: ${esc(tp.sender)} • TrxID: <code>${esc(tp.trxId)}</code> • তারিখ: ${esc(tp.date)}</p>${tp.status === "যাচাইয়ের অপেক্ষায়" ? `<div class="btn-row"><button type="button" class="btn-primary-sm" data-app-tp="${tp.id}">✅ অনুমোদন ও ওয়ালেটে যোগ</button><button type="button" class="btn-danger-sm" data-rej-tp="${tp.id}">বাতিল</button></div>` : ""}</div>`).join("");
  getEl("adminTopupList").querySelectorAll("[data-app-tp]").forEach(b => {
    b.onclick = () => {
      const list = DB.getTopups(), tp = list.find(x => x.id === Number(b.dataset.appTp)); if (!tp) return;
      const c = DB.getCustomer(); if (c) { c.walletBalance = (c.walletBalance || 0) + Number(tp.amount); c.walletHistory = c.walletHistory || []; c.walletHistory.unshift({ note: `অগ্রিম জমা (${tp.method}: ${tp.trxId})`, amount: Number(tp.amount), date: todayISO() }); DB.saveCustomer(c); renderCustomerAccount(); }
      tp.status = "অনুমোদিত"; DB.saveTopups(list); renderAdminAccounts();
    };
  });
  getEl("adminTopupList").querySelectorAll("[data-rej-tp]").forEach(b => { b.onclick = () => { const list = DB.getTopups(), tp = list.find(x => x.id === Number(b.dataset.rejTp)); if (tp) { tp.status = "বাতিল"; DB.saveTopups(list); renderAdminAccounts(); } }; });

  const ft = getEl("accFilterType")?.value || "all", fd = getEl("accFilterDate")?.value || "";
  const shown = ledger.filter(x => (ft === "all" || x.type === ft) && (!fd || x.date === fd));
  getEl("accLedgerList").innerHTML = !shown.length ? `<p class="muted-text">লেজারে এন্ট্রি নেই।</p>` : shown.map(item => `<div class="item-row-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div><p><span class="status-pill ${item.type === "ব্যয়" ? "danger" : ""}">${esc(item.type)}</span> <b>${esc(item.category)}</b> • ${esc(item.date)}</p><p>${esc(item.note)}</p></div><div style="display:flex;align-items:center;gap:8px"><b style="color:${item.type === "ব্যয়" ? "var(--danger)" : "var(--primary)"}">${item.type === "ব্যয়" ? "-" : "+"}${money(item.amount)}</b><button type="button" class="btn-danger-sm" data-da="${item.id}">মুছুন</button></div></div>`).join("");
  getEl("accLedgerList").querySelectorAll("[data-da]").forEach(b => { b.onclick = () => { DB.saveLedger(DB.getLedger().filter(x => x.id !== Number(b.dataset.da))); renderAdminAccounts(); }; });
}
getEl("admGiveWalletBonusBtn").onclick = () => {
  const amt = Number(getEl("admWalletBonusAmt").value), note = getEl("admWalletBonusNote").value.trim() || "অ্যাডমিন বোনাস / রিফান্ড", c = DB.getCustomer();
  if (!c) { alert("কোনো নিবন্ধিত গ্রাহক নেই।"); return; } if (!amt || amt <= 0) { alert("সঠিক টাকা লিখুন।"); return; }
  c.walletBalance = (c.walletBalance || 0) + amt; c.walletHistory = c.walletHistory || []; c.walletHistory.unshift({ note, amount: amt, date: todayISO() });
  DB.saveCustomer(c); getEl("admWalletBonusAmt").value = ""; getEl("admWalletBonusNote").value = "";
  renderCustomerAccount(); renderAdminAccounts(); alert(`${c.name}-এর ওয়ালেটে ${money(amt)} যোগ হয়েছে!`);
};
if (getEl("accFilterType")) getEl("accFilterType").addEventListener("change", renderAdminAccounts);
if (getEl("accFilterDate")) getEl("accFilterDate").addEventListener("change", renderAdminAccounts);
getEl("accClearDateBtn").onclick = () => { getEl("accFilterDate").value = ""; renderAdminAccounts(); };
getEl("accSaveBtn").onclick = () => {
  const type = getEl("accType").value, category = getEl("accSourceInput").value.trim(), amount = Number(getEl("accAmount").value), date = getEl("accDate").value || todayISO(), note = getEl("accNote").value.trim(), msg = getEl("accMsg");
  if (!category || !amount || amount <= 0 || !note) { msg.textContent = "খাত/উৎস, টাকা ও বিবরণ লিখুন।"; return; }
  const l = DB.getLedger(); l.unshift({ id: Date.now(), type, category, amount, date, note }); DB.saveLedger(l);
  getEl("accSourceInput").value = ""; getEl("accAmount").value = ""; getEl("accNote").value = ""; msg.textContent = "✅ তারিখ অনুযায়ী লেজারে যুক্ত হয়েছে!"; renderAdminAccounts();
};

/* ========== ১৭. HR: আইডি, হাজিরা, বোনাস-জরিমানা, বেতন ও চাকরি ========== */
if (getEl("hrJoinDate")) getEl("hrJoinDate").value = todayISO();
if (getEl("hrAdjDate")) getEl("hrAdjDate").value = todayISO();
if (getEl("hrAttDate")) getEl("hrAttDate").value = todayISO();
if (getEl("hrPayMonth")) getEl("hrPayMonth").value = thisMonthISO();

function updateNetPayPreview() {
  const net = Math.max(0, (Number(getEl("hrPayBaseTotal").value) || 0) + (Number(getEl("hrPayBonus").value) || 0) - (Number(getEl("hrPayDeduction").value) || 0));
  getEl("hrPayNetPreview").textContent = `নিট প্রদেয় বেতন-ভাতা: ${money(net)}`; return net;
}
["hrPayBonus", "hrPayDeduction"].forEach(id => getEl(id)?.addEventListener("input", updateNetPayPreview));

function renderAdminHR() {
  const emps = DB.getEmployees(), payroll = DB.getPayroll(), adjs = DB.getAdjustments(), curMonth = thisMonthISO();
  const active = emps.filter(e => e.status === "সক্রিয়"), budget = active.reduce((s, e) => s + Number(e.basic || 0) + Number(e.allowance || 0), 0);
  const paidThisMonth = payroll.filter(p => p.month === curMonth).reduce((s, p) => s + Number(p.netPaid || 0), 0);
  getEl("hrStatsGrid").innerHTML = `<div class="stat-card"><small>মোট / সক্রিয় কর্মী</small><strong>${toBnDigits(emps.length)} / ${toBnDigits(active.length)}</strong></div><div class="stat-card"><small>মাসিক বেতন বাজেট</small><strong>${money(budget)}</strong></div><div class="stat-card"><small>চলতি মাসে পরিশোধ</small><strong>${money(paidThisMonth)}</strong></div><div class="stat-card"><small>চাকরির আবেদন</small><strong>${toBnDigits(DB.getJobApps().length)}</strong></div>`;

  fillSelect(getEl("hrAdjEmp"), [], "কর্মী বাছাই করুন");
  emps.forEach(e => { const o = document.createElement("option"); o.value = e.id; o.textContent = `${e.empId} — ${e.name}`; getEl("hrAdjEmp").appendChild(o); });
  getEl("hrAdjEmp").disabled = emps.length === 0;

  getEl("hrAdjList").innerHTML = adjs.slice(0, 8).map(a => `<div class="item-row-card" style="padding:8px 12px;display:flex;justify-content:space-between;align-items:center"><span><span class="status-pill ${a.type === "বোনাস" ? "" : "danger"}">${esc(a.type)}</span> <b>${esc(a.empName)}</b> (${esc(a.empId)}) — ${money(a.amount)} • ${esc(a.date)} (${esc(a.reason)})</span><button type="button" class="btn-danger-sm" data-dadj="${a.id}">✕</button></div>`).join("");
  getEl("hrAdjList").querySelectorAll("[data-dadj]").forEach(b => { b.onclick = () => { DB.saveAdjustments(DB.getAdjustments().filter(x => x.id !== Number(b.dataset.dadj))); renderAdminHR(); }; });

  getEl("hrEmployeeList").innerHTML = emps.map(e => `<div class="item-row-card"><p><code>${esc(e.empId)}</code> <b>${esc(e.name)}</b> — ${esc(e.role)} <span class="status-pill ${e.status === "সক্রিয়" ? "" : "pending"}">${esc(e.status)}</span></p><p>মোবাইল: <a href="tel:${esc(e.phone)}">${esc(e.phone)}</a> • মূল: ${money(e.basic)} + ভাতা: ${money(e.allowance)} = <b>${money(Number(e.basic) + Number(e.allowance))}</b></p><div class="btn-row"><button type="button" class="btn-primary-sm" data-hp="${e.id}">💵 বেতন পরিশোধ</button><button type="button" class="btn-outline-sm" data-he="${e.id}">এডিট</button><button type="button" class="btn-danger-sm" data-hd="${e.id}">ডিলিট</button></div></div>`).join("");
  getEl("hrEmployeeList").querySelectorAll("[data-hp]").forEach(b => {
    b.onclick = () => {
      const emp = DB.getEmployees().find(x => x.id === Number(b.dataset.hp)); if (!emp) return;
      payingEmpId = emp.id; const m = getEl("hrPayMonth").value || thisMonthISO();
      const mAdjs = DB.getAdjustments().filter(a => Number(a.empDbId) === Number(emp.id) && String(a.date).startsWith(m));
      const bonusSum = mAdjs.filter(a => a.type === "বোনাস").reduce((s, a) => s + Number(a.amount), 0), dedSum = mAdjs.filter(a => a.type !== "বোনাস").reduce((s, a) => s + Number(a.amount), 0);
      getEl("hrPayBox").hidden = false; getEl("hrPayEmpTitle").textContent = `💵 বেতন পরিশোধ — ${emp.empId}: ${emp.name}`;
      getEl("hrPayBaseTotal").value = Number(emp.basic || 0) + Number(emp.allowance || 0);
      getEl("hrPayBonus").value = bonusSum; getEl("hrPayDeduction").value = dedSum; getEl("hrPayNote").value = "";
      updateNetPayPreview(); getEl("hrPayBox").scrollIntoView({ behavior: "smooth", block: "center" });
    };
  });
  getEl("hrEmployeeList").querySelectorAll("[data-he]").forEach(b => {
    b.onclick = () => { const e = DB.getEmployees().find(x => x.id === Number(b.dataset.he)); if (!e) return; editingEmpId = e.id; getEl("hrEmpId").value = e.empId; getEl("hrName").value = e.name; getEl("hrRole").value = e.role; getEl("hrPhone").value = e.phone; getEl("hrBasicSalary").value = e.basic; getEl("hrAllowance").value = e.allowance; getEl("hrJoinDate").value = e.joinDate || todayISO(); getEl("hrStatus").value = e.status; getEl("hrCancelBtn").hidden = false; };
  });
  getEl("hrEmployeeList").querySelectorAll("[data-hd]").forEach(b => { b.onclick = () => { DB.saveEmployees(DB.getEmployees().filter(x => x.id !== Number(b.dataset.hd))); renderAdminHR(); }; });

  const attDate = getEl("hrAttDate").value || todayISO(), attList = DB.getAttendance();
  getEl("hrAttendanceList").innerHTML = emps.map(e => {
    const rec = attList.find(a => a.empId === e.empId && a.date === attDate);
    return `<div class="item-row-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><div><p><code>${esc(e.empId)}</code> <b>${esc(e.name)}</b> <span class="status-pill ${rec ? (rec.status === "বিলম্ব" || rec.status === "অনুপস্থিত" ? "pending" : "") : "danger"}">${rec ? esc(rec.status) : "হাজিরা নেই"}</span></p><small style="color:var(--muted)">In: ${rec?.checkIn || "—"} • Out: ${rec?.checkOut || "—"} ${rec?.gps ? `• GPS: ${esc(rec.gps)}` : ""}</small></div><div class="btn-row" style="margin-top:0"><button type="button" class="btn-outline-sm" data-attm="${esc(e.empId)}" data-st="উপস্থিত">উপস্থিত</button><button type="button" class="btn-outline-sm" data-attm="${esc(e.empId)}" data-st="বিলম্ব">বিলম্ব</button><button type="button" class="btn-outline-sm" data-attm="${esc(e.empId)}" data-st="ছুটিতে">ছুটি</button><button type="button" class="btn-danger-sm" data-attm="${esc(e.empId)}" data-st="অনুপস্থিত">অনুপস্থিত</button></div></div>`;
  }).join("");
  getEl("hrAttendanceList").querySelectorAll("[data-attm]").forEach(b => {
    b.onclick = () => {
      const emp = DB.getEmployees().find(x => x.empId === b.dataset.attm), list = DB.getAttendance();
      let rec = list.find(a => a.empId === emp.empId && a.date === attDate);
      if (!rec) { rec = { id: Date.now(), empId: emp.empId, empName: emp.name, role: emp.role, date: attDate, checkIn: b.dataset.st === "উপস্থিত" || b.dataset.st === "বিলম্ব" ? nowTimeHM() : "", checkOut: "", status: b.dataset.st, gps: "অ্যাডমিন মার্ক" }; list.unshift(rec); }
      else rec.status = b.dataset.st;
      DB.saveAttendance(list); renderAdminHR();
    };
  });

  const jobs = DB.getJobApps();
  getEl("hrJobAppsList").innerHTML = !jobs.length ? `<p class="muted-text">কোনো চাকরির আবেদন নেই।</p>` : jobs.map(j => `<div class="item-row-card"><p><b>${esc(j.name)}</b> (<a href="tel:${esc(j.phone)}">${esc(j.phone)}</a>) — পদ: <b>${esc(j.role)}</b> <span class="status-pill">${esc(j.status)}</span></p><p>এলাকা: ${esc(j.upazila)}, ${esc(j.district)} • বিবরণ: ${esc(j.exp)}</p><div class="btn-row"><button type="button" class="btn-primary-sm" data-hire="${j.id}">✅ HR-এ নিয়োগ দিন</button><button type="button" class="btn-danger-sm" data-djob="${j.id}">মুছুন</button></div></div>`).join("");
  getEl("hrJobAppsList").querySelectorAll("[data-hire]").forEach(b => {
    b.onclick = () => {
      const jobsL = DB.getJobApps(), j = jobsL.find(x => x.id === Number(b.dataset.hire)); if (!j) return;
      const empsL = DB.getEmployees(), newId = "EMP-" + (101 + empsL.length);
      empsL.push({ id: Date.now(), empId: newId, name: j.name, role: j.role, phone: j.phone, basic: 8000, allowance: 1500, joinDate: todayISO(), status: "সক্রিয়" });
      j.status = "নিয়োগপ্রাপ্ত (" + newId + ")"; DB.saveEmployees(empsL); DB.saveJobApps(jobsL); renderAdminHR();
    };
  });
  getEl("hrJobAppsList").querySelectorAll("[data-djob]").forEach(b => { b.onclick = () => { DB.saveJobApps(DB.getJobApps().filter(x => x.id !== Number(b.dataset.djob))); renderAdminHR(); }; });
  getEl("hrPayrollHistory").innerHTML = !payroll.length ? `<p class="muted-text">বেতন পরিশোধের ইতিহাস নেই।</p>` : payroll.map(p => `<div class="item-row-card"><p><code>${esc(p.empId || "")}</code> <b>${esc(p.empName)}</b> • মাস: ${esc(p.month)} • পরিশোধিত: <b>${money(p.netPaid)}</b> (${esc(p.method)})</p></div>`).join("");
}

if (getEl("hrAttDate")) getEl("hrAttDate").addEventListener("change", renderAdminHR);
getEl("hrCancelBtn").onclick = () => { editingEmpId = null; getEl("hrCancelBtn").hidden = true; ["hrEmpId", "hrName", "hrPhone", "hrBasicSalary", "hrAllowance"].forEach(id => getEl(id).value = ""); };
getEl("hrSaveBtn").onclick = () => {
  const emps = DB.getEmployees(), empId = getEl("hrEmpId").value.trim() || ("EMP-" + (101 + emps.length)), name = getEl("hrName").value.trim(), role = getEl("hrRole").value, phone = getEl("hrPhone").value.trim(), basic = Number(getEl("hrBasicSalary").value), allowance = Number(getEl("hrAllowance").value) || 0, joinDate = getEl("hrJoinDate").value || todayISO(), status = getEl("hrStatus").value;
  if (!name || !validPhone(phone) || !basic) { getEl("hrMsg").textContent = "নাম, সঠিক মোবাইল ও মূল বেতন দিন।"; return; }
  const payload = { empId, name, role, phone: cleanPhone(phone), basic, allowance, joinDate, status };
  if (editingEmpId) { Object.assign(emps.find(x => x.id === editingEmpId), payload); editingEmpId = null; getEl("hrCancelBtn").hidden = true; }
  else emps.push({ id: Date.now(), ...payload });
  DB.saveEmployees(emps); ["hrEmpId", "hrName", "hrPhone", "hrBasicSalary", "hrAllowance"].forEach(id => getEl(id).value = ""); renderAdminHR();
};
getEl("hrAdjSaveBtn").onclick = () => {
  const empDbId = Number(getEl("hrAdjEmp").value), type = getEl("hrAdjType").value, amount = Number(getEl("hrAdjAmount").value), date = getEl("hrAdjDate").value || todayISO(), reason = getEl("hrAdjReason").value.trim(), emp = DB.getEmployees().find(e => e.id === empDbId);
  if (!emp || !amount || !reason) { getEl("hrAdjMsg").textContent = "কর্মী, টাকা ও কারণ দিন।"; return; }
  const adjs = DB.getAdjustments(); adjs.unshift({ id: Date.now(), empDbId: emp.id, empId: emp.empId, empName: emp.name, type, amount, date, reason });
  DB.saveAdjustments(adjs); getEl("hrAdjAmount").value = ""; getEl("hrAdjReason").value = ""; getEl("hrAdjMsg").textContent = "✅ সংরক্ষিত হয়েছে!"; renderAdminHR();
};
getEl("hrPayCancelBtn").onclick = () => { getEl("hrPayBox").hidden = true; };
getEl("hrPayConfirmBtn").onclick = () => {
  const emp = DB.getEmployees().find(x => x.id === payingEmpId); if (!emp) return;
  const month = getEl("hrPayMonth").value || thisMonthISO(), baseTotal = Number(getEl("hrPayBaseTotal").value) || 0, bonus = Number(getEl("hrPayBonus").value) || 0, deduction = Number(getEl("hrPayDeduction").value) || 0, netPaid = updateNetPayPreview(), method = getEl("hrPayMethod").value, note = getEl("hrPayNote").value.trim();
  const pr = DB.getPayroll(); pr.unshift({ id: Date.now(), empId: emp.empId, empName: emp.name, empRole: emp.role, month, baseTotal, bonus, deduction, netPaid, method, note, paidDate: todayISO() }); DB.savePayroll(pr);
  const ld = DB.getLedger(); ld.unshift({ id: Date.now() + 1, type: "ব্যয়", category: "কর্মী বেতন-ভাতা", amount: netPaid, date: todayISO(), note: `${emp.empId} ${emp.name} — ${month} বেতন (${method})` }); DB.saveLedger(ld);
  getEl("hrPayBox").hidden = true; renderAdminHR(); renderAdminAccounts();
};

/* ========== ১৮. অ্যাডমিন নীতিমালা ব্যবস্থাপনা, অভিযোগ ও সেটিংস ========== */
function renderCustomPolicies() {
  const box = getEl("customAdminPoliciesList");
  if (!box) return;
  const pols = DB.getPolicies();
  if (!pols.length) { box.innerHTML = ""; return; }
  box.innerHTML = `<h4 style="margin-bottom:6px">অ্যাডমিন সংযোজিত অতিরিক্ত নীতিমালা</h4>` + pols.map(p => `
    <div class="item-row-card" style="padding:10px 12px">
      <p><b>${esc(p.orderNo ? p.orderNo + ". " : "")}${esc(p.title)}</b></p>
      <p>${esc(p.body)}</p>
    </div>
  `).join("");
}

function renderAdminPolicies() {
  const box = getEl("admPolicyList");
  if (!box) return;
  const pols = DB.getPolicies();
  box.innerHTML = !pols.length ? `<p class="muted-text">অতিরিক্ত কোনো নীতিমালা যুক্ত করা হয়নি।</p>` : pols.map(p => `
    <div class="item-row-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <div><p><b>${esc(p.orderNo ? p.orderNo + ". " : "")}${esc(p.title)}</b></p><p>${esc(p.body)}</p></div>
      <div class="btn-row" style="margin-top:0">
        <button type="button" class="btn-outline-sm" data-epol="${p.id}">এডিট</button>
        <button type="button" class="btn-danger-sm" data-dpol="${p.id}">মুছুন</button>
      </div>
    </div>
  `).join("");
  box.querySelectorAll("[data-epol]").forEach(b => {
    b.onclick = () => {
      const p = DB.getPolicies().find(x => x.id === Number(b.dataset.epol)); if (!p) return;
      editingPolicyId = p.id;
      getEl("admPolicyTitle").value = p.title;
      if (getEl("admPolicyOrder")) getEl("admPolicyOrder").value = p.orderNo || "";
      getEl("admPolicyBody").value = p.body;
      if (getEl("admPolicyCancelBtn")) getEl("admPolicyCancelBtn").hidden = false;
    };
  });
  box.querySelectorAll("[data-dpol]").forEach(b => {
    b.onclick = () => {
      if (!confirm("এই নীতিমালাটি মুছবেন?")) return;
      DB.savePolicies(DB.getPolicies().filter(x => x.id !== Number(b.dataset.dpol)));
      renderAdminPolicies(); renderCustomPolicies();
    };
  });
}

if (getEl("admPolicyCancelBtn")) {
  getEl("admPolicyCancelBtn").onclick = () => {
    editingPolicyId = null;
    getEl("admPolicyTitle").value = "";
    if (getEl("admPolicyOrder")) getEl("admPolicyOrder").value = "";
    getEl("admPolicyBody").value = "";
    getEl("admPolicyCancelBtn").hidden = true;
  };
}

if (getEl("admPolicySaveBtn")) {
  getEl("admPolicySaveBtn").onclick = () => {
    const title = getEl("admPolicyTitle").value.trim();
    const orderNo = getEl("admPolicyOrder")?.value.trim() || "";
    const body = getEl("admPolicyBody").value.trim();
    const msg = getEl("admPolicyMsg");
    if (!title || !body) { msg.textContent = "নীতিমালার শিরোনাম ও বিস্তারিত বিবরণ লিখুন।"; return; }
    const pols = DB.getPolicies();
    if (editingPolicyId) {
      const found = pols.find(x => x.id === editingPolicyId);
      if (found) { found.title = title; found.orderNo = orderNo; found.body = body; }
      editingPolicyId = null;
      if (getEl("admPolicyCancelBtn")) getEl("admPolicyCancelBtn").hidden = true;
      msg.textContent = "✅ নীতিমালা আপডেট হয়েছে!";
    } else {
      pols.push({ id: Date.now(), orderNo, title, body });
      msg.textContent = "✅ নতুন নীতিমালা যুক্ত হয়েছে!";
    }
    DB.savePolicies(pols);
    getEl("admPolicyTitle").value = "";
    if (getEl("admPolicyOrder")) getEl("admPolicyOrder").value = "";
    getEl("admPolicyBody").value = "";
    renderAdminPolicies();
    renderCustomPolicies();
  };
}

function renderAdminComplaints() {
  const cmps = DB.getComplaints();
  getEl("adminComplaintsList").innerHTML = !cmps.length ? `<p class="muted-text">কোনো অভিযোগ আসেনি।</p>` : cmps.map(c => `<div class="item-row-card"><p><b>${esc(c.id)}</b> (${esc(c.orderNo)}) — <a href="tel:${esc(c.phone)}">${esc(c.phone)}</a> • ${esc(c.type)} <span class="status-pill ${c.status === "সমাধান হয়েছে" ? "" : "pending"}">${esc(c.status)}</span></p><p>${esc(c.details)}</p>${isSafeImg(c.img) ? `<div class="img-preview-sm"><img src="${esc(c.img)}"></div>` : ""}<div class="form-grid-2" style="margin-top:8px"><input type="text" id="cmpR-${esc(c.id)}" value="${esc(c.reply)}" placeholder="সমাধান / উত্তর..."><select id="cmpS-${esc(c.id)}">${["অপেক্ষমান", "তদন্ত চলছে", "সমাধান হয়েছে"].map(s => `<option ${c.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></div><button type="button" class="btn-primary-sm" data-scmp="${esc(c.id)}" style="margin-top:6px">উত্তর ও অবস্থা সেভ</button></div>`).join("");
  getEl("adminComplaintsList").querySelectorAll("[data-scmp]").forEach(b => { b.onclick = () => { const id = b.dataset.scmp, list = DB.getComplaints(), c = list.find(x => x.id === id); if (c) { c.reply = getEl(`cmpR-${id}`).value.trim(); c.status = getEl(`cmpS-${id}`).value; DB.saveComplaints(list); renderAdminComplaints(); renderAdminStats(); } }; });
}
function loadAdminSettingsForm() {
  getEl("setTickerActive").checked = !!settings.tickerActive; getEl("setTickerText").value = settings.tickerText || "";
  getEl("setBkashMerchant").value = settings.bkashMerchant || ""; getEl("setNagadNo").value = settings.nagadNo || "";
  getEl("setRocketNo").value = settings.rocketNo || ""; getEl("setBankInfo").value = settings.bankInfo || "";
  getEl("setWelcomeBonus").value = settings.welcomeBonus || 0; getEl("setCashbackPct").value = settings.cashbackPct || 0;
  getEl("setServiceCharge").value = settings.serviceCharge ?? 25;
  getEl("setLateTime").value = settings.lateTime || "09:30"; getEl("setAdminPin").value = settings.adminPin;
}
getEl("saveSettingsBtn").onclick = () => {
  settings = {
    ...settings,
    tickerActive: getEl("setTickerActive").checked, tickerText: getEl("setTickerText").value.trim(),
    bkashMerchant: getEl("setBkashMerchant").value.trim() || "01911786336", nagadNo: getEl("setNagadNo").value.trim(),
    rocketNo: getEl("setRocketNo").value.trim(), bankInfo: getEl("setBankInfo").value.trim(),
    welcomeBonus: Number(getEl("setWelcomeBonus").value) || 0, cashbackPct: Number(getEl("setCashbackPct").value) || 0,
    serviceCharge: Number(getEl("setServiceCharge").value) || 25,
    lateTime: getEl("setLateTime").value || "09:30", adminPin: getEl("setAdminPin").value.trim() || "1234"
  };
  DB.saveSettings(settings); renderJobTicker(); refChkPay(); refCustPay(); refTopupPay(); updateCartUI(); renderCustomerAccount();
  getEl("settingsMsg").textContent = "✅ সব সেটিংস সংরক্ষিত হয়েছে!";
};
getEl("resetDemoDataBtn").onclick = () => {
  if (!confirm("সব ডেমো ডেটা মুছে শুরুতে ফিরিয়ে আনবেন?")) return;
  Object.keys(localStorage).filter(k => k.startsWith("tb_")).forEach(k => localStorage.removeItem(k)); location.reload();
};

/* ========== ১৯. শুরু ও রিয়েল-টাইম Firestore সিঙ্ক ========== */
renderJobTicker(); updateLocationBadges(); renderCategoryChipsAndSelects(); renderCustomerAccount(); renderCustomPolicies(); drawProducts(); updateCartUI();

onSnapshot(fsDocRef, (snap) => {
  if (!snap.exists()) return;
  const cloudData = snap.data();
  _applyingCloudSnapshot = true;
  try {
    Object.entries(cloudData).forEach(([k, v]) => {
      if (k && v !== undefined) {
        localStorage.setItem(k, JSON.stringify(v));
      }
    });
    categories = DB.getCats();
    products = DB.getProducts();
    settings = DB.getSettings();
    activeLocation = DB.getLocation();

    renderJobTicker();
    updateLocationBadges();
    renderCategoryChipsAndSelects();
    renderCustomerAccount();
    renderCustomPolicies();
    drawProducts();
    updateCartUI();

    if (getEl("ordersView")?.classList.contains("show")) {
      renderMyOrders();
      renderMyComplaints();
    }
    if (currentRepSession) renderRepWorkspace();
    if (adminLoggedIn) renderAdminAll();
  } finally {
    _applyingCloudSnapshot = false;
  }
});

// ===== TATKA BAZAR - CLEANED app.js v50 - PART 1/3 =====
// Firebase connected - DB.set = Firebase + localStorage
// অপ্রয়োজনীয় ডুপ্লিকেট প্যাচ বাদ, সব ফাংশন ঠিক আছে

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getFirestore, doc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";
const firebaseConfig={apiKey:"AIzaSyArsxDdXJHuxvs7ggIXsGkoSYFW0y1L4V8",authDomain:"tatka-bazar-b5ed0.firebaseapp.com",projectId:"tatka-bazar-b5ed0",storageBucket:"tatka-bazar-b5ed0.firebasestorage.app",messagingSenderId:"1057084578664",appId:"1:1057084578664:web:544ea9e914afcbbd7694dd",measurementId:"G-9L922KXN03"};
const app=initializeApp(firebaseConfig); const db=getFirestore(app); const fsDocRef=doc(db,"tatka_bazar_v3","main_state");
let _applying=false;
if("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});

// ===== TYPING SHIELD - টাইপ করার সময় রি-রেন্ডার বন্ধ =====
let isTyping=false;
document.addEventListener("focusin",e=>{ if(e.target.matches("input,textarea,select")) isTyping=true; });
document.addEventListener("focusout",e=>{ if(e.target.matches("input,textarea,select")) isTyping=false; });
function canRender(){ return !isTyping; }

// ===== HELPERS =====
function toEnDigits(s){const b="০১২৩৪৫৬৭৮৯";return String(s??"").replace(/[০-৯]/g,d=>b.indexOf(d));}
function toBnDigits(s){const b="০১২৩৪৫৬৭৮৯";return String(s??"").replace(/\d/g,d=>b[d]);}
function normBn(s){return String(s??"").normalize("NFC").replace(/য\u09BC/g,"য়").trim();}
function money(n){return "৳"+Number(n||0).toLocaleString("bn-BD");}
function weightBn(w){return toBnDigits(Number(w||0).toFixed(2))+" কেজি";}
function distBn(d){return toBnDigits(Number(d||0).toFixed(1))+" কিমি";}
function getEl(id){return document.getElementById(id);} function onClick(id,fn){const e=getEl(id); if(e) e.onclick=fn;} function onChange(id,fn){const e=getEl(id); if(e) e.onchange=fn;} function onInput(id,fn){const e=getEl(id); if(e) e.oninput=fn;} function setVal(id,v){const e=getEl(id); if(e) e.value=v??"";} function getVal(id){const e=getEl(id); return e?String(e.value??""):"";} function setText(id,t){const e=getEl(id); if(e) e.textContent=t??"";} function setHtml(id,h){const e=getEl(id); if(e) e.innerHTML=h??"";} function setHidden(id,h){const e=getEl(id); if(e) e.hidden=!!h;} function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));} function isSafeImg(s){return typeof s==="string"&&(/^https?:\/\//i.test(s)||/^data:[STRIPPED] function cleanPhone(p){return toEnDigits(p).replace(/[\s-]/g,"");} function validPhone(p){return /^(?:\+?88)?01[3-9]\d{8}$/.test(cleanPhone(p));} function makeId(pre){return pre+"-"+Date.now().toString().slice(-7);} function todayISO(){return new Date().toISOString().slice(0,10);} function thisMonthISO(){return new Date().toISOString().slice(0,7);} function nowTimeHM(){const d=new Date(); return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");}

const DISPATCH_ZERO_POINT={lat:22.8535,lng:89.2205};
const WARD_VILLAGE_DISTANCES={"১ নং ওয়ার্ড":1.0,"২ নং ওয়ার্ড":1.8,"৩ নং ওয়ার্ড":2.5,"৪ নং ওয়ার্ড":3.2,"৫ নং ওয়ার্ড":4.5,"৬ নং ওয়ার্ড":6.0,"৭ নং ওয়ার্ড":7.5,"৮ নং ওয়ার্ড":9.0,"৯ নং ওয়ার্ড":11.0,"মজিদপুর":5.2,"কায়েমখোলা":3.5,"সাগরদাঁড়ী":14.5};
function haversineKm(a,b,c,d){const R=6371,t=x=>x*Math.PI/180,dl=t(c-a),dn=t(d-b),q=Math.sin(dl/2)**2+Math.cos(t(a))*Math.cos(t(c))*Math.sin(dn/2)**2; return Number((R*2*Math.atan2(Math.sqrt(q),Math.sqrt(1-q))).toFixed(1));}
const DEFAULT_CATEGORIES=[{id:"নিত্যপ্রয়োজনীয়",name:"নিত্যপ্রয়োজনীয়",emoji:"🍚"},{id:"তরকারি ও শাকসবজি",name:"তরকারি ও শাকসবজি",emoji:"🥬"},{id:"মাছ ও মাংস",name:"মাছ ও মাংস",emoji:"🐟"},{id:"মসলা",name:"মসলা",emoji:"🌶️"},{id:"কসমেটিক্স",name:"কসমেটিক্স",emoji:"🧴"},{id:"শিশুদের পণ্য",name:"শিশুদের পণ্য",emoji:"🍼"},{id:"অন্যান্য",name:"অন্যান্য",emoji:"🥚"}];
const DEFAULT_PRODUCTS=[{id:1,name:"মিনিকেট চাল",cat:"নিত্যপ্রয়োজনীয়",cost:66,price:72,unit:"কেজি",kgPerUnit:1,emoji:"🍚",img:"",note:"কেজি / গ্রামে অর্ডার করুন",negotiable:false},{id:2,name:"মসুর ডাল",cat:"নিত্যপ্রয়োজনীয়",cost:115,price:125,unit:"কেজি",kgPerUnit:1,emoji:"🫘",img:"",note:"",negotiable:false},{id:3,name:"সয়াবিন তেল",cat:"নিত্যপ্রয়োজনীয়",cost:162,price:170,unit:"লিটার",kgPerUnit:1,emoji:"🫗",img:"",note:"",negotiable:false},{id:4,name:"আলু",cat:"তরকারি ও শাকসবজি",cost:28,price:35,unit:"কেজি",kgPerUnit:1,emoji:"🥔",img:"",note:"",negotiable:false},{id:5,name:"টমেটো",cat:"তরকারি ও শাকসবজি",cost:48,price:60,unit:"কেজি",kgPerUnit:1,emoji:"🍅",img:"",note:"",negotiable:false},{id:6,name:"রুই মাছ",cat:"মাছ ও মাংস",cost:290,price:320,unit:"কেজি",kgPerUnit:1,emoji:"🐟",img:"",note:"",negotiable:false},{id:7,name:"ফার্মের ডিম",cat:"অন্যান্য",cost:43,price:48,unit:"হালি",kgPerUnit:.25,emoji:"🥚",img:"",note:"",negotiable:false},{id:8,name:"হলুদ গুঁড়া",cat:"মসলা",cost:230,price:260,unit:"কেজি",kgPerUnit:1,emoji:"🟡",img:"",note:"",negotiable:false}];
const DEFAULT_SETTINGS={serviceCharge:25,adminPin:"1234",lateTime:"09:30",bkashMerchant:"01911786336 (Merchant)",nagadNo:"01911786336",rocketNo:"019117863367 (Check Digit 7)",bankInfo:"Dutch-Bangla Bank PLC | হিসাবের নাম: Moral Tiles City | হিসাব নং: 1801100373127 | শাখা: Satkhira",welcomeBonus:0,cashbackPct:0,checkoutPreviewDiscountType:"none",checkoutPreviewDiscountValue:0,tickerActive:true,tickerText:"খুলনা বিভাগের প্রতিটি উপজেলা ও কাঁচাবাজারে বাজার প্রতিনিধি ও ডেলিভারি রাইডার নিয়োগ চলছে! আবেদন করতে এখানে ক্লিক করুন।"};
const DEFAULT_REPS=[{id:101,name:"রফিকুল ইসলাম (ডেমো)",phone:"01700000001",district:"যশোর",upazila:"কেশবপুর",market:"কেশবপুর কাঁচাবাজার",address:"পৌরসভা রোড",nid:"",pin:"1234",status:"approved"}];
const DEFAULT_BIZ=[{id:201,shop:"মায়ের দোয়া সবজি ঘর",owner:"আব্দুল করিম",category:"কাঁচাবাজার ও সবজি",district:"যশোর",upazila:"কেশবপুর",market:"কেশবপুর কাঁচাবাজার",addr:"সবজি পট্টি",phone:"01711000001"}];
const DEFAULT_EMPLOYEES=[{id:301,empId:"EMP-101",name:"সুমাইয়া আক্তার",role:"Founder & CEO",phone:"01912751495",basic:15000,allowance:3000,joinDate:"2026-01-01",status:"সক্রিয়"},{id:302,empId:"EMP-102",name:"মোঃ জিনারুল ইসলাম",role:"Co-Founder & COO",phone:"01911786336",basic:15000,allowance:3000,joinDate:"2026-01-01",status:"সক্রিয়"},{id:303,empId:"EMP-103",name:"শেখ মাহমুদ পারভেজ",role:"Delivery / Operations Manager",phone:"01912709914",basic:10000,allowance:2500,joinDate:"2026-01-01",status:"সক্রিয়"},{id:304,empId:"EMP-104",name:"হাসিবুর রহমান",role:"Accounts & Finance Executive",phone:"01309519775",basic:9000,allowance:1500,joinDate:"2026-01-01",status:"সক্রিয়"},{id:305,empId:"EMP-105",name:"Maria Sultana",role:"Digital Marketing & Sales",phone:"01910896121",basic:9000,allowance:1500,joinDate:"2026-01-01",status:"সক্রিয়"}];

// ===== DB - Firebase connected =====
const DB={get(k,fb){try{const r=localStorage.getItem(k); if(r){const p=JSON.parse(r); if(Array.isArray(p)&&p.length===0&&Array.isArray(fb)&&fb.length>0) return JSON.parse(JSON.stringify(fb)); return p;} return JSON.parse(JSON.stringify(fb));}catch{return JSON.parse(JSON.stringify(fb));}},set(k,v){localStorage.setItem(k,JSON.stringify(v)); if(!_applying){setDoc(fsDocRef,{[k]:v},{merge:true}).catch(()=>{});}},
getCats:()=>DB.get("tb_cats_v3",DEFAULT_CATEGORIES),saveCats:d=>DB.set("tb_cats_v3",d),getProducts:()=>DB.get("tb_products_v3",DEFAULT_PRODUCTS),saveProducts:d=>DB.set("tb_products_v3",d),getOrders:()=>DB.get("tb_orders_v3",[]),saveOrders:d=>DB.set("tb_orders_v3",d),getParcels:()=>DB.get("tb_parcels_v3",[]),saveParcels:d=>DB.set("tb_parcels_v3",d),getReps:()=>DB.get("tb_reps_v3",DEFAULT_REPS),saveReps:d=>DB.set("tb_reps_v3",d),getBiz:()=>DB.get("tb_biz_v3",DEFAULT_BIZ),saveBiz:d=>DB.set("tb_biz_v3",d),getLedger:()=>DB.get("tb_ledger_v3",[]),saveLedger:d=>DB.set("tb_ledger_v3",d),getEmployees:()=>DB.get("tb_hr_v3",DEFAULT_EMPLOYEES),saveEmployees:d=>DB.set("tb_hr_v3",d),getPayroll:()=>DB.get("tb_payroll_v3",[]),savePayroll:d=>DB.set("tb_payroll_v3",d),getAdjustments:()=>DB.get("tb_hr_adj_v3",[]),saveAdjustments:d=>DB.set("tb_hr_adj_v3",d),getAttendance:()=>DB.get("tb_att_v3",[]),saveAttendance:d=>DB.set("tb_att_v3",d),getJobApps:()=>DB.get("tb_jobs_v3",[]),saveJobApps:d=>DB.set("tb_jobs_v3",d),getComplaints:()=>DB.get("tb_cmp_v3",[]),saveComplaints:d=>DB.set("tb_cmp_v3",d),getTopups:()=>DB.get("tb_topups_v3",[]),saveTopups:d=>DB.set("tb_topups_v3",d),getPolicies:()=>DB.get("tb_policies_v3",[]),savePolicies:d=>DB.set("tb_policies_v3",d),getSettings:()=>({...DEFAULT_SETTINGS,...DB.get("tb_settings_v3",DEFAULT_SETTINGS)}),saveSettings:d=>DB.set("tb_settings_v3",d),getCustomer:()=>DB.get("tb_customer_v3",null),saveCustomer:d=>{DB.set("tb_customer_v3",d); try{if(d&&d.phone){const m=DB.get("tb_custaccounts_v3",{}); const ph=String(d.phone).replace(/\D/g,""); const prev=m[ph]||{}; m[ph]={...prev,...d,phone:ph,walletBalance:(d.walletBalance??prev.walletBalance??0),walletHistory:d.walletHistory||prev.walletHistory||[],pin:d.pin||prev.pin||"",updatedAt:new Date().toISOString()}; DB.set("tb_custaccounts_v3",m);}}catch{}},getCustAccounts:()=>DB.get("tb_custaccounts_v3",{}),saveCustAccounts:m=>DB.set("tb_custaccounts_v3",m),getLocation:()=>DB.get("tb_loc_v3",{division:"খুলনা",district:"যশোর",upazila:"কেশবপুর",areaType:"ইউনিয়ন",areaName:"কেশবপুর",ward:"১ নং ওয়ার্ড",distanceKm:1.0}),saveLocation:d=>DB.set("tb_loc_v3",d)};

let categories=DB.getCats(),products=DB.getProducts(),settings=DB.getSettings(),activeLocation=DB.getLocation(),cart={},activeCat="all",currentRepSession=null,adminLoggedIn=false,accountsLoggedIn=false,hrLoggedIn=false,cofounderLoggedIn=false,ceoLoggedIn=false;
let editingCatId=null,editingProdId=null,editingBizId=null,editingEmpId=null,payingEmpId=null,repEditingProdId=null,editingPolicyId=null,pendingAdmImgData="",pendingRepImgData="",pendingCmpImgData="",activeChatOrderNo=null,activeChatRole="customer",currentCheckoutDistanceKm=Number(activeLocation.distanceKm??1.0);

// ===== PERMISSION - এক জায়গায় =====
function canEditStaff(){ return hrLoggedIn; } // Office Staffs এডিট/ডিলেট শুধু HR
function canViewMgmt(){ return cofounderLoggedIn || ceoLoggedIn || hrLoggedIn || adminLoggedIn; }

function getItemById(id){return products.find(x=>x.id===Number(id));}
function priceForArea(it){return it?Number(it.price)||0:0;}
function getZoneBaseFare(d){d=Number(d); if(d<0||d>20) return -1; if(d<=1) return 10; if(d<=4) return 15; if(d<=8) return 22; if(d<=12) return 30; if(d<=16) return 40; return 50;}
function calculateTransportFare(w,d=1.0){w=Number(w)||0; d=Number(d); if(w<=0) return {charge:0,negotiable:false,baseFare:0,multiplierPct:100}; const base=getZoneBaseFare(d); if(base===-1||w>100) return {charge:0,negotiable:true,baseFare:0,multiplierPct:0}; const extra=w>5?Math.ceil((w-5)/5):0; const mp=100+extra*20; return {charge:Math.round(base*mp/100),negotiable:false,baseFare:base,multiplierPct:mp};}
function parseQtyInput(raw,it){const clean=toEnDigits(raw).toLowerCase().trim(); if(!clean) return {error:"পরিমাণ লিখুন"}; const m=clean.match(/[\d.]+/); if(!m) return {error:"সঠিক সংখ্যা লিখুন"}; const val=parseFloat(m[0]); if(!val||val<=0) return {error:"পরিমাণ ০-এর বেশি হতে হবে"}; const unit=it.unit,kpu=Number(it.kgPerUnit)||1; if(clean.includes("গ্রাম")||clean.includes("gm")){const kg=val/1000,q=unit==="কেজি"?kg:kg/kpu; return {qtyInUnit:q,weightKg:kg,label:`${toBnDigits(val)} গ্রাম`};} if(clean.includes("কেজি")||clean.includes("kg")){const q=unit==="কেজি"?val:val/kpu; return {qtyInUnit:q,weightKg:val,label:`${toBnDigits(val)} কেজি`};} if(clean.includes("মিলি")||clean.includes("ml")){const l=val/1000; return {qtyInUnit:l,weightKg:l*kpu,label:`${toBnDigits(val)} মিলি`};} if(clean.includes("লিটার")||clean.includes("liter")) return {qtyInUnit:val,weightKg:val*kpu,label:`${toBnDigits(val)} লিটার`}; if(clean.includes("পিস")||clean.includes("টি")||clean.includes("pc")){const q=unit==="হালি"?val/4:unit==="ডজন"?val/12:val; return {qtyInUnit:q,weightKg:q*kpu,label:`${toBnDigits(val)} পিস`};} if(clean.includes("হালি")){const q=unit==="পিস"?val*4:unit==="ডজন"?val/3:val; return {qtyInUnit:q,weightKg:q*kpu,label:`${toBnDigits(val)} হালি`};} if(clean.includes("ডজন")){const q=unit==="হালি"?val*3:unit==="পিস"?val*12:val; return {qtyInUnit:q,weightKg:q*kpu,label:`${toBnDigits(val)} ডজন`};} return {qtyInUnit:val,weightKg:val*kpu,label:`${toBnDigits(val)} ${unit}`};}
function parseWeightKgText(t){const c=toEnDigits(t).toLowerCase().trim(),m=c.match(/[\d.]+/); if(!m) return 0; const v=parseFloat(m[0])||0; return (c.includes("গ্রাম")||c.includes("gm"))?v/1000:v;}
function getPresetsForUnit(u){if(u==="কেজি") return ["২৫০ গ্রাম","৫০০ গ্রাম","১ কেজি","২ কেজি"]; if(u==="লিটার") return ["৫০০ মিলি","১ লিটার","২ লিটার"]; if(u==="হালি") return ["২ পিস","১ হালি","৬ পিস","১ ডজন"]; if(u==="আঁটি") return ["১ আঁটি","২ আঁটি","৫০০ গ্রাম","১ কেজি"]; return [`১ ${u}`,`২ ${u}`,`৪ ${u}`];}
function computeAdminDiscount(o,g){const ty=o?.adminDiscountType||"none",v=Number(o?.adminDiscountValue)||0; if(ty==="none"||v<=0||g<=0) return 0; if(ty==="percent") return Math.min(g,Math.round(g*v/100)); return Math.min(g,Math.round(v));}
function getCartTotals(d=currentCheckoutDistanceKm){let sub=0,cost=0,w=0,cnt=0,hasNeg=false; Object.entries(cart).forEach(([id,en])=>{const it=getItemById(id); if(!it) return; sub+=Math.round(priceForArea(it)*en.qtyInUnit); cost+=Math.round((Number(it.cost)||0)*en.qtyInUnit); w+=en.weightKg; cnt++; if(it.negotiable) hasNeg=true;}); const f=calculateTransportFare(w,d); const neg=cnt>0&&(hasNeg||f.negotiable); const sc=cnt>0&&!neg?(Number(settings.serviceCharge)||25):0; const dc=cnt>0&&!neg?f.charge:0; return {count:cnt,subtotal:sub,costTotal:cost,weightKg:w,distanceKm:d,serviceCharge:sc,deliveryCharge:dc,negotiable:neg,multiplierPct:f.multiplierPct,grandTotal:sub+sc+dc};}
function compressImageFile(file,cb){if(!file) return; const r=new FileReader(); r.onload=e=>{const img=new Image(); img.onload=()=>{const max=420; let w=img.width,h=img.height; if(w>max||h>max){if(w>h){h=Math.round(h*max/w); w=max;} else {w=Math.round(w*max/h); h=max;}} const c=document.createElement("canvas"); c.width=w; c.height=h; c.getContext("2d").drawImage(img,0,0,w,h); cb(c.toDataURL("image/jpeg",0.75));}; img.src=e.target.result;}; r.readAsDataURL(file);}
function wirePayMethodUI(selId,guideId,trxId){const sel=getEl(selId),guide=getEl(guideId),trx=trxId?getEl(trxId):null; if(!sel||!guide) return ()=>{}; function upd(){const m=sel.value,c=DB.getCustomer(); if(m==="COD"){guide.hidden=true; if(trx) trx.hidden=true; return;} if(m==="Wallet"){if(trx) trx.hidden=true; guide.hidden=false; guide.innerHTML=c?`আপনার টাটকা ওয়ালেট ব্যালেন্স: <b>${money(c.walletBalance||0)}</b>। সূত্র: জমা + বোনাস + ক্যাশব্যাক − খরচ = ব্যালেন্স।`:`⚠️ ওয়ালেট ব্যবহার করতে আগে নিবন্ধন করুন।`; return;} if(trx) trx.hidden=false; guide.hidden=false; if(m==="Bank"){ guide.innerHTML=`🏦 <b>Dutch-Bangla Bank PLC</b> — হিসাবের নাম: <b>Moral Tiles City</b> — হিসাব নং: <code>1801100373127</code> — শাখা: <b>Satkhira</b>। ব্যাংকে জমা দিয়ে <b>জমার তথ্য / রেফারেন্স</b> দিন।`; return; } const num=m==="bKash"?settings.bkashMerchant:m==="Nagad"?settings.nagadNo:settings.rocketNo; const label=m==="bKash"?"bKash (Merchant)":m==="Nagad"?"Nagad":"Rocket (Check Digit 7 সহ)"; guide.innerHTML=`<b>${label}</b> — নম্বর: <code>${esc(num)}</code> (Send Money / Make Payment করে প্রেরক নম্বর ও <b>TrxID</b> দিন — TrxID ছাড়া যাচাই হবে না)`;} sel.addEventListener("change",upd); upd(); return upd;}
function fillSelect(sel,list,ph){if(!sel) return; sel.innerHTML=""; const o=document.createElement("option"); o.value=""; o.textContent=ph; sel.appendChild(o); list.forEach(x=>{const op=document.createElement("option"); op.value=x; op.textContent=x; sel.appendChild(op);}); sel.disabled=list.length===0;}
function getAreasFor(upazila,areaType){if(typeof areaData==="undefined"||!upazila||!areaType) return []; const u=areaData[upazila]; if(!u) return []; const want=normBn(areaType); for(const k of Object.keys(u)) if(normBn(k)===want) return u[k]||[]; return [];}
function refreshWardVillageDropdown(ddId,areaName,upazilaName,preset=""){const sel=getEl(ddId); if(!sel) return; const info=typeof getWardAndVillagesForArea==="function"?getWardAndVillagesForArea(areaName,upazilaName):{wards:Object.keys(WARD_VILLAGE_DISTANCES).filter(k=>k.includes("ওয়ার্ড")),villages:[]}; sel.innerHTML=""; const ph=document.createElement("option"); ph.value=""; ph.textContent="ওয়ার্ড নম্বর বা গ্রাম নির্বাচন করুন"; sel.appendChild(ph); const wg=document.createElement("optgroup"); wg.label="ওয়ার্ড নম্বর"; (info.wards||[]).forEach(w=>{const op=document.createElement("option"); op.value=w; op.textContent=w; wg.appendChild(op);}); sel.appendChild(wg); if(info.villages?.length){const vg=document.createElement("optgroup"); vg.label=`${areaName||"এলাকার"} গ্রাম / মহল্লা`; info.villages.forEach(v=>{const op=document.createElement("option"); op.value=v; op.textContent=v; vg.appendChild(op);}); sel.appendChild(vg);} if(preset){const ex=Array.from(sel.options).some(o=>o.value===preset); if(!ex){const co=document.createElement("option"); co.value=preset; co.textContent=preset; sel.appendChild(co);} sel.value=preset;}}
function wireLocation({divId,distId,upaId,typeId,areaId,manualId,wardDdId,wardInputId,preset,onTypeChange}){const divEl=divId?getEl(divId):null,distEl=distId?getEl(distId):null,upaEl=upaId?getEl(upaId):null,typeEl=typeId?getEl(typeId):null,areaEl=areaId?getEl(areaId):null,manEl=manualId?getEl(manualId):null; const dists=typeof locationData!=="undefined"?Object.keys(locationData):[]; if(distEl) fillSelect(distEl,dists,"জেলা নির্বাচন করুন"); function syncWard(cur=""){if(!wardDdId) return; const a=(areaEl&&areaEl.value)||(manEl&&manEl.value)||""; const u=(upaEl&&upaEl.value)||""; refreshWardVillageDropdown(wardDdId,a,u,cur);} function refUpa(u=""){if(!distEl||!upaEl) return; const l=(typeof locationData!=="undefined"&&locationData[distEl.value])||[]; fillSelect(upaEl,l,l.length?"উপজেলা নির্বাচন করুন":"আগে জেলা নির্বাচন করুন"); if(u&&l.includes(u)) upaEl.value=u; syncWard(wardInputId?getVal(wardInputId):"");} function refArea(a="",wp=""){if(!upaEl||!typeEl||!areaEl) return; const l=getAreasFor(upaEl.value,typeEl.value); fillSelect(areaEl,l,l.length?"এলাকা নির্বাচন করুন":"তালিকায় নেই - নিচে লিখুন"); if(manEl){manEl.hidden=l.length>0; if(l.length>0) manEl.value="";} if(a&&l.includes(a)) areaEl.value=a; else if(a&&l.length===0&&manEl){manEl.hidden=false; manEl.value=a;} syncWard(wp);} if(divEl) divEl.addEventListener("change",()=>{fillSelect(distEl,divEl.value==="খুলনা"?dists:[],"জেলা নির্বাচন করুন"); refUpa(); refArea();}); if(distEl) distEl.addEventListener("change",()=>{refUpa(); refArea();}); if(upaEl) upaEl.addEventListener("change",()=>refArea()); if(typeEl) typeEl.addEventListener("change",()=>{refArea(); if(onTypeChange) onTypeChange(typeEl.value);}); if(areaEl) areaEl.addEventListener("change",()=>{if(wardInputId) setVal(wardInputId,""); syncWard("");}); if(manEl) manEl.addEventListener("input",()=>syncWard(wardInputId?getVal(wardInputId):"")); function setPreset(p){if(!p) return; if(divEl&&p.division) divEl.value=p.division; if(distEl&&p.district){distEl.value=p.district; refUpa(p.upazila);} if(typeEl&&p.areaType) typeEl.value=p.areaType; refArea(p.areaName,p.ward||"");} if(preset) setPreset(preset); return {setPreset,syncWardList:syncWard};}
function bindWardAndGpsControls(ddId,inputId,btnId,txtId,onDist){const dd=ddId?getEl(ddId):null,inp=inputId?getEl(inputId):null,btn=btnId?getEl(btnId):null,txt=txtId?getEl(txtId):null; if(dd&&inp){dd.addEventListener("change",()=>{if(dd.value){inp.value=dd.value; const d=WARD_VILLAGE_DISTANCES[dd.value]??2.5; if(txt) txt.textContent=`দূরত্ব (${dd.value}): ${distBn(d)}`; if(onDist) onDist(d);}});} if(btn){btn.addEventListener("click",()=>{if(!navigator.geolocation){if(txt) txt.textContent="GPS সমর্থিত নয়।"; return;} if(txt) txt.textContent="GPS নির্ণয় হচ্ছে..."; navigator.geolocation.getCurrentPosition(pos=>{const km=haversineKm(DISPATCH_ZERO_POINT.lat,DISPATCH_ZERO_POINT.lng,pos.coords.latitude,pos.coords.longitude); if(txt) txt.textContent=`GPS দূরত্ব: ${distBn(km)}`; if(onDist) onDist(km);},()=>{if(txt) txt.textContent="GPS অনুমতি পাওয়া যায়নি।";},{timeout:6000});});}}

const views=["shopView","customOrderView","parcelView","ordersView","accountView","portalView"]; const modeBtns=["modeShopBtn","modeCustomBtn","modeParcelBtn","modeOrdersBtn","modeAccountBtn"];
function switchView(id,btn){views.forEach(v=>getEl(v)?.classList.toggle("show",v===id)); modeBtns.forEach(b=>getEl(b)?.classList.toggle("active",b===btn)); setHidden("mainHero",id==="portalView"); setHidden("aboutSection",id==="portalView"); if(id==="shopView"){renderCategoryChipsAndSelects(); drawProducts();} if(id==="ordersView"){renderMyOrders(); renderMyComplaints();} if(id==="accountView") renderCustomerAccount(); if(id==="customOrderView"){const c=DB.getCustomer(); setHidden("useSavedAddrCustomBtn",!c);} renderCustomPolicies(); updateCartUI(); window.scrollTo({top:0,behavior:"smooth"});}
function renderJobTicker(){const bar=getEl("jobTickerBar"),txt=getEl("jobTickerText"); if(!bar||!txt) return; bar.hidden=!settings.tickerActive; txt.textContent=settings.tickerText;}
onClick("jobTickerBar",()=>{setText("jobModalBannerText",settings.tickerText); setText("jobAppMsg",""); setHidden("jobApplyModal",false);});
onClick("closeJobModalBtn",()=>setHidden("jobApplyModal",true));
onClick("submitJobAppBtn",()=>{const name=getVal("jobAppName").trim(),phone=getVal("jobAppPhone").trim(),dist=getVal("jobAppDist"),upa=getVal("jobAppUpa"),role=getVal("jobAppRole"),exp=getVal("jobAppExp").trim(); if(!name||!validPhone(phone)||!dist||!upa||!exp){setText("jobAppMsg","নাম, সঠিক মোবাইল, জেলা-উপজেলা ও অভিজ্ঞতা লিখুন।"); return;} const jobs=DB.getJobApps(); jobs.unshift({id:Date.now(),name,phone:cleanPhone(phone),district:dist,upazila:upa,role,exp,status:"নতুন আবেদন",date:todayISO()}); DB.saveJobApps(jobs); setText("jobAppMsg","✅ আবেদন জমা হয়েছে!"); ["jobAppName","jobAppPhone","jobAppExp"].forEach(i=>setVal(i,""));});
onClick("brandHomeBtn",()=>switchView("shopView","modeShopBtn")); onClick("modeShopBtn",()=>switchView("shopView","modeShopBtn")); onClick("modeCustomBtn",()=>switchView("customOrderView","modeCustomBtn")); onClick("goToCustomOrderBtn",()=>switchView("customOrderView","modeCustomBtn")); onClick("modeParcelBtn",()=>switchView("parcelView","modeParcelBtn")); onClick("modeOrdersBtn",()=>switchView("ordersView","modeOrdersBtn")); onClick("modeAccountBtn",()=>switchView("accountView","modeAccountBtn")); onClick("openCustomerAuthBtn",()=>switchView("accountView","modeAccountBtn")); onClick("openComplaintBtn",()=>{switchView("ordersView","modeOrdersBtn"); setTimeout(()=>getEl("complaintSection")?.scrollIntoView({behavior:"smooth"}),120);}); onClick("jumpToComplaintBtn",()=>getEl("complaintSection")?.scrollIntoView({behavior:"smooth"})); onClick("footerComplaintLink",e=>{e.preventDefault(); switchView("ordersView","modeOrdersBtn"); setTimeout(()=>getEl("complaintSection")?.scrollIntoView({behavior:"smooth"}),120);});
onClick("openPortalBtn",()=>{switchView("portalView",""); renderSelfAttendanceList(); if(adminLoggedIn) renderAdminAll(); if(currentRepSession) renderRepWorkspace();});
onClick("backToAppBtn",()=>switchView("shopView","modeShopBtn"));
function activateInfoTab(id){document.querySelectorAll("#infoTabBar .itb").forEach(b=>b.classList.toggle("active",b.dataset.itab===id)); document.querySelectorAll(".info-panel").forEach(p=>p.classList.toggle("show",p.id===id)); if(id==="infoPanelPolicies") renderCustomPolicies();}
document.querySelectorAll("#infoTabBar .itb").forEach(b=>{b.onclick=()=>activateInfoTab(b.dataset.itab);});
document.querySelectorAll("[data-info-jump]").forEach(a=>{a.onclick=e=>{e.preventDefault(); if(getEl("portalView")?.classList.contains("show")) switchView("shopView","modeShopBtn"); activateInfoTab(a.dataset.infoJump); getEl("aboutSection")?.scrollIntoView({behavior:"smooth"});};});
function renderCategoryChipsAndSelects(){const chips=getEl("catChips"),admSel=getEl("admProdCat"); if(chips){chips.innerHTML=`<button type="button" class="chip ${activeCat==="all"?"active":""}" data-cat="all">সকল পণ্য</button>`+categories.map(c=>`<button type="button" class="chip ${activeCat===c.name?"active":""}" data-cat="${esc(c.name)}">${esc(c.emoji||"📦")} ${esc(c.name)}</button>`).join(""); chips.querySelectorAll(".chip").forEach(ch=>{ch.onclick=()=>{activeCat=ch.dataset.cat; renderCategoryChipsAndSelects(); drawProducts();};});} if(admSel){const prev=admSel.value; admSel.innerHTML=categories.map(c=>`<option value="${esc(c.name)}">${esc(c.name)}</option>`).join(""); if(prev) admSel.value=prev;}}
function drawProducts(){const box=getEl("products"); if(!box) return; const q=getVal("q").trim().toLowerCase(); const f=products.filter(it=>(activeCat==="all"||it.cat===activeCat)&&it.name.toLowerCase().includes(q)); if(!f.length){box.innerHTML=`<div class="card-box" style="grid-column:1/-1;text-align:center">কোনো পণ্য পাওয়া যায়নি।</div>`; return;} box.innerHTML=f.map(it=>{const up=priceForArea(it),pres=getPresetsForUnit(it.unit),inCart=cart[it.id]; const media=isSafeImg(it.img)?`<img src="${esc(it.img)}" alt="${esc(it.name)}">`:esc(it.emoji||"🛒"); return `<article class="product-card"><div><div class="prod-media"><span class="unit-tag">${esc(it.unit)}</span>${it.negotiable?`<span class="neg-tag">আলোচনা সাপেক্ষে</span>`:""}${media}</div><span class="prod-cat">${esc(it.cat)}</span><h3 class="prod-title">${esc(it.name)}</h3><div class="prod-price-row"><strong>${money(up)}</strong><span>/ প্রতি ${esc(it.unit)}</span></div>${it.note?`<p class="prod-note">${esc(it.note)}</p>`:""}</div><div><div class="preset-row">${pres.map(p=>`<button type="button" class="preset-btn" data-pid="${it.id}" data-pval="${esc(p)}">${esc(p)}</button>`).join("")}</div><div class="qty-action-row"><input type="text" class="qty-input" id="qty-${it.id}" value="১ ${esc(it.unit)}"><button type="button" class="add-btn" data-add="${it.id}">+ যোগ করুন</button></div>${inCart?`<div class="in-cart-pill">কার্টে: ${esc(inCart.label)} (${money(Math.round(up*inCart.qtyInUnit))})</div>`:""}<p class="err-text" id="qtyerr-${it.id}"></p></div></article>`;}).join(""); box.querySelectorAll("[data-pid]").forEach(b=>{b.onclick=()=>{setVal(`qty-${Number(b.dataset.pid)}`,b.dataset.pval); addToCart(Number(b.dataset.pid),b.dataset.pval);};}); box.querySelectorAll("[data-add]").forEach(b=>{b.onclick=()=>addToCart(Number(b.dataset.add),getVal(`qty-${b.dataset.add}`));});}
function addToCart(id,raw){const it=getItemById(id); if(!it) return; const p=parseQtyInput(raw,it); if(p.error){setText(`qtyerr-${id}`,p.error); return;} setText(`qtyerr-${id}`,""); cart[id]={qtyInUnit:p.qtyInUnit,weightKg:p.weightKg,label:p.label}; updateCartUI(); drawProducts();}
onInput("q",drawProducts);
function updateCartUI(){const t=getCartTotals(currentCheckoutDistanceKm); setText("headerCartCount",toBnDigits(t.count)); const fBar=getEl("floatingCartBar"),isShop=getEl("shopView")?.classList.contains("show"); if(fBar){fBar.hidden=!(t.count>0&&isShop); if(!fBar.hidden){setText("floatCount",`${toBnDigits(t.count)}টি পণ্য`); setText("floatWeight",weightBn(t.weightKg)); setText("floatTotal",t.negotiable?`${money(t.subtotal)} + আলোচনা সাপেক্ষে`:money(t.grandTotal));}} const iBox=getEl("cartItemsBox"); if(!iBox) return; if(t.count===0){iBox.innerHTML=`<p class="muted-text" style="text-align:center;padding:14px">বাজারের তালিকা খালি।</p>`; setText("calcSubtotalText",money(0)); setText("calcDistLabel",distBn(currentCheckoutDistanceKm)); setText("calcWeightLabel",weightBn(0)); setText("calcDeliveryText",money(0)); setText("calcServiceText",money(0)); setHidden("calcAdminDiscountRow",true); setText("calcGrandTotalText",money(0)); return;} iBox.innerHTML=Object.entries(cart).map(([id,en])=>{const it=getItemById(id); if(!it) return ""; const up=priceForArea(it); return `<div class="cart-line"><div><strong>${esc(it.name)}</strong><small style="display:block;color:var(--muted)">${esc(en.label)} (${weightBn(en.weightKg)}) • ${money(up)}/${esc(it.unit)}</small></div><div style="display:flex;align-items:center;gap:8px"><b>${money(Math.round(up*en.qtyInUnit))}</b><button type="button" class="btn-danger-sm" data-rm="${id}">বাদ</button></div></div>`;}).join(""); iBox.querySelectorAll("[data-rm]").forEach(b=>{b.onclick=()=>{delete cart[Number(b.dataset.rm)]; updateCartUI(); drawProducts();};}); setText("calcSubtotalText",money(t.subtotal)); setText("calcDistLabel",distBn(t.distanceKm)); setText("calcWeightLabel",weightBn(t.weightKg)); setText("calcDeliveryText",t.negotiable?"আলোচনা সাপেক্ষে":`${money(t.deliveryCharge)} (${toBnDigits(t.multiplierPct)}%)`); setText("calcServiceText",t.negotiable?"আলোচনা সাপেক্ষে":money(t.serviceCharge)); const preview={adminDiscountType:settings.checkoutPreviewDiscountType||"none",adminDiscountValue:settings.checkoutPreviewDiscountValue||0}; const disc=computeAdminDiscount(preview,t.grandTotal); setHidden("calcAdminDiscountRow",disc<=0); if(disc>0) setText("calcDiscountText",`-${money(disc)}`); setText("calcGrandTotalText",t.negotiable?`${money(t.subtotal)} + আলোচনা সাপেক্ষে`:money(Math.max(0,t.grandTotal-disc)));}
function updateLocationBadges(){setText("headerLocationText",`${activeLocation.upazila||activeLocation.district}, ${activeLocation.district}`); setText("shopAreaBadge",`📍 এলাকা: ${activeLocation.areaName?activeLocation.areaName+", ":""}${activeLocation.upazila}, ${activeLocation.district}`); setText("shopPricingTierText",`দামের স্তর: সংশ্লিষ্ট বাজার / এলাকার প্রচলিত দাম • দূরত্ব: ${distBn(currentCheckoutDistanceKm)}`);}
const quickLocCtrl=wireLocation({divId:"locDiv",distId:"locDist",upaId:"locUpa",typeId:"locAreaType",areaId:"locAreaName",manualId:"locManualArea",preset:activeLocation});
const chkLocCtrl=wireLocation({divId:"chkDiv",distId:"chkDist",upaId:"chkUpa",typeId:"chkAreaType",areaId:"chkAreaName",manualId:"chkManualArea",wardDdId:"chkWardDropdown",wardInputId:"chkWard",preset:activeLocation,onTypeChange:()=>updateCartUI()});
const custLocCtrl=wireLocation({divId:"custDiv",distId:"custDist",upaId:"custUpa",typeId:"custAreaType",areaId:"custAreaName",manualId:"custManualArea",wardDdId:"custWardDropdown",wardInputId:"custWard",preset:activeLocation});
const regLocCtrl=wireLocation({divId:"regDiv",distId:"regDist",upaId:"regUpa",typeId:"regAreaType",areaId:"regAreaName",manualId:"regManualArea",wardDdId:"regWardDropdown",wardInputId:"regWard",preset:DB.getCustomer()?.address||activeLocation});
wireLocation({divId:"dlPickupDiv",distId:"dlPickupDist",upaId:"dlPickupUpa",preset:{division:"খুলনা",district:activeLocation.district,upazila:activeLocation.upazila}});
wireLocation({divId:"dlDestDiv",distId:"dlDestDist",upaId:"dlDestUpa",preset:{division:"খুলনা",district:activeLocation.district}});
wireLocation({distId:"repRegDist",upaId:"repRegUpa"}); wireLocation({distId:"admRepDist",upaId:"admRepUpa"}); wireLocation({distId:"bizDist",upaId:"bizUpa"}); wireLocation({distId:"jobAppDist",upaId:"jobAppUpa"});
bindWardAndGpsControls("chkWardDropdown","chkWard","chkUseGpsBtn","chkGpsDistanceText",km=>{currentCheckoutDistanceKm=km; updateLocationBadges(); updateCartUI();});
bindWardAndGpsControls("custWardDropdown","custWard","custUseGpsBtn","custGpsDistanceText",km=>{currentCheckoutDistanceKm=km; updateLocationBadges();});
bindWardAndGpsControls("regWardDropdown","regWard",null,null,null);
const refChkPay=wirePayMethodUI("chkPayMethod","chkPayGuideBox","chkTrxFields"); const refCustPay=wirePayMethodUI("custPayMethod","custPayGuideBox","custTrxFields"); const refTopupPay=wirePayMethodUI("topupMethod","topupGuideBox",null);
function openCartModal(){setHidden("cartModal",false); const c=DB.getCustomer(); setHidden("useSavedAddrBtn",!c); if(c&&!getVal("orderName")) fillAddrForm(c,"orderName","orderPhone","chkWard","chkDetails",chkLocCtrl); refChkPay(); updateCartUI();}
onClick("headerCartBtn",openCartModal); onClick("openCartBtn",openCartModal); onClick("closeCartBtn",()=>setHidden("cartModal",true));
onClick("headerLocationBtn",()=>{quickLocCtrl.setPreset(activeLocation); setHidden("locationModal",false);}); onClick("changeAreaInlineBtn",()=>{quickLocCtrl.setPreset(activeLocation); setHidden("locationModal",false);}); onClick("closeLocModalBtn",()=>setHidden("locationModal",true));
onClick("saveQuickLocBtn",()=>{const dist=getVal("locDist"),upa=getVal("locUpa"),areaType=getVal("locAreaType")||"ইউনিয়ন",areaName=getVal("locAreaName")||getVal("locManualArea").trim()||upa; if(!dist||!upa){alert("জেলা ও উপজেলা নির্বাচন করুন।"); return;} activeLocation={...activeLocation,division:"খুলনা",district:dist,upazila:upa,areaType,areaName}; DB.saveLocation(activeLocation); chkLocCtrl.setPreset(activeLocation); custLocCtrl.setPreset(activeLocation); updateLocationBadges(); drawProducts(); updateCartUI(); setHidden("locationModal",true);});
function renderCustomerAccount(){const c=DB.getCustomer(); setText("headerUserLabel",c?`${c.name.split(" ")[0]} (${money(c.walletBalance||0)})`:"ওয়ালেট / প্রোফাইল"); if(!c){setHidden("savedProfileCard",true); setHidden("customerWalletPanel",true); return;} setHidden("savedProfileCard",false); setHidden("customerWalletPanel",false); setHtml("savedProfileCard",`<strong>✅ নিবন্ধিত গ্রাহক: ${esc(c.name)} (${esc(c.phone)})</strong><br><span>ঠিকানা: ${esc(c.address.details)}, ${esc(c.address.ward?c.address.ward+", ":"")}${esc(c.address.areaName||"")}, ${esc(c.address.upazila)}, ${esc(c.address.district)}</span>`); setText("custWalletBalanceText",money(c.walletBalance||0)); setText("custCashbackBadge",`ক্যাশব্যাক: ${toBnDigits(settings.cashbackPct||0)}%`); refTopupPay(); const hist=c.walletHistory||[]; setHtml("custWalletHistory",!hist.length?`<p class="muted-text">ওয়ালেট লেনদেনের ইতিহাস নেই।</p>`:hist.slice(0,8).map(h=>`<div class="item-row-card" style="padding:10px;display:flex;justify-content:space-between"><div><p><b>${esc(h.note)}</b></p><small>${esc(h.date)}</small></div><b style="color:${h.amount>=0?"var(--primary)":"var(--danger)"}">${h.amount>=0?"+":""}${money(h.amount)}</b></div>`).join("")); setVal("regName",c.name); setVal("regPhone",c.phone); setVal("regWard",c.address.ward||""); setVal("regDetails",c.address.details||""); regLocCtrl.setPreset(c.address);}
onClick("saveCustomerProfileBtn",()=>{const name=getVal("regName").trim(),phone=getVal("regPhone").trim(),division=getVal("regDiv")||"খুলনা",district=getVal("regDist"),upazila=getVal("regUpa"),areaType=getVal("regAreaType"),areaName=getVal("regAreaName")||getVal("regManualArea").trim(),ward=getVal("regWard").trim(),details=getVal("regDetails").trim(); if(!name||!validPhone(phone)||!district||!upazila||!areaType||!details){setText("registerMessage","নাম, সঠিক মোবাইল, সম্পূর্ণ এলাকা ও ঠিকানা দিন।"); return;} const ph=cleanPhone(phone),pin=getVal("regPin").trim(),accts=DB.getCustAccounts(),oldAcct=accts[ph]||null; if(oldAcct&&oldAcct.pin&&pin&&oldAcct.pin!==pin){setText("registerMessage","❌ ভুল PIN। এই নম্বরে আগের অ্যাকাউন্ট আছে — সঠিক PIN দিন।"); return;} if(oldAcct&&oldAcct.pin&&!pin){setText("registerMessage","❌ এই নম্বরে অ্যাকাউন্ট আছে — PIN দিন।"); return;} const bonus=!oldAcct&&Number(settings.welcomeBonus)>0?Number(settings.welcomeBonus):0; const bal=oldAcct?(oldAcct.walletBalance||0):bonus; const hist=oldAcct?(oldAcct.walletHistory||[]):(bonus>0?[{note:"নতুন নিবন্ধন ওয়েলকাম বোনাস",amount:bonus,date:todayISO()}]:[]); DB.saveCustomer({name,phone:ph,pin:pin||oldAcct?.pin||"",address:{division,district,upazila,areaType,areaName,ward,details},walletBalance:bal,walletHistory:hist,updatedAt:new Date().toISOString()}); activeLocation={...activeLocation,division,district,upazila,areaType,areaName,ward}; DB.saveLocation(activeLocation); chkLocCtrl.setPreset(activeLocation); custLocCtrl.setPreset(activeLocation); updateLocationBadges(); drawProducts(); renderCustomerAccount(); setText("registerMessage",oldAcct?`✅ পুরানো অ্যাকাউন্ট ফিরে পেয়েছেন! ওয়ালেট: ${money(bal)}`:(bonus>0?`✅ নিবন্ধন সফল ও ${money(bonus)} বোনাস!`:"✅ নিবন্ধন সংরক্ষিত!"));});
onClick("custRecoverBtn",()=>{const ph=cleanPhone(getVal("custRecoverPhone").trim()),pin=getVal("custRecoverPin").trim(); if(!validPhone(ph)){setText("custRecoverMsg","সঠিক মোবাইল নম্বর দিন।"); return;} const acct=(DB.getCustAccounts()||{})[ph]; if(!acct){setText("custRecoverMsg","❌ এই নম্বরে কোনো অ্যাকাউন্ট পাওয়া যায়নি।"); return;} if(acct.pin&&acct.pin!==pin){setText("custRecoverMsg","❌ ভুল PIN।"); return;} if(acct.pin&&!pin){setText("custRecoverMsg","❌ PIN দিন।"); return;} DB.saveCustomer({...acct,phone:ph}); renderCustomerAccount(); setText("custRecoverMsg",`✅ অ্যাকাউন্ট ফিরে পেয়েছেন! ওয়ালেট: ${money(acct.walletBalance||0)}`);});
onClick("submitTopupBtn",()=>{const c=DB.getCustomer(),amt=Number(getVal("topupAmount")),method=getVal("topupMethod"),sender=getVal("topupSender").trim(),trx=getVal("topupTrxId").trim(); if(!c){setText("topupMsg","আগে নিবন্ধন করুন।"); return;} if(!amt||amt<=0||!sender||!trx){setText("topupMsg","সঠিক টাকা, প্রেরক নম্বর ও TrxID দিন।"); return;} const t=DB.getTopups(); t.unshift({id:Date.now(),customerName:c.name,customerPhone:c.phone,amount:amt,method,sender,trxId:trx,status:"যাচাইয়ের অপেক্ষায়",date:todayISO()}); DB.saveTopups(t); ["topupAmount","topupSender","topupTrxId"].forEach(i=>setVal(i,"")); setText("topupMsg","✅ টপ-আপ আবেদন পাঠানো হয়েছে! অ্যাডমিন অনুমোদন দিলে ওয়ালেটে যোগ হবে।");});
function fillAddrForm(c,n,p,w,d,ctrl){if(!c) return; setVal(n,c.name||""); setVal(p,c.phone||""); setVal(w,c.address?.ward||""); setVal(d,c.address?.details||""); if(c.address) ctrl.setPreset(c.address); if(c.address?.ward&&WARD_VILLAGE_DISTANCES[c.address.ward]!=null){currentCheckoutDistanceKm=WARD_VILLAGE_DISTANCES[c.address.ward]; updateLocationBadges();}}
onClick("useSavedAddrBtn",()=>{fillAddrForm(DB.getCustomer(),"orderName","orderPhone","chkWard","chkDetails",chkLocCtrl); updateCartUI();});
onClick("useSavedAddrCustomBtn",()=>fillAddrForm(DB.getCustomer(),"custOrderName","custOrderPhone","custWard","custDetails",custLocCtrl));
function buildBillBreakdownHTML(o){const gross=Number(o.subtotal||0)+(o.negotiable?0:Number(o.serviceCharge||0)+Number(o.deliveryCharge||0)); const disc=computeAdminDiscount(o,gross); const net=Math.max(0,gross-disc); const label=o.adminDiscountType==="percent"?`${toBnDigits(o.adminDiscountValue)}% (-${money(disc)})`:`-${money(disc)}`; return `<div class="bill-breakdown"><div><span>পণ্যের মোট:</span><span>${money(o.subtotal)}</span></div><div><span>সার্ভিস:</span><span>${money(o.serviceCharge)}</span></div><div><span>পরিবহণ (${distBn(o.distanceKm??1)} • ${weightBn(o.totalWeightKg)}):</span><span>${money(o.deliveryCharge)}</span></div>${disc>0?`<div><span>ডিসকাউন্ট:</span><span>${label}</span></div>`:""}<div class="bill-grand"><span>সর্বমোট:</span><span>${money(net)}</span></div></div>`;}
function processOrderPayment(method,sender,trx,total,msgId){if(method==="Wallet"){const c=DB.getCustomer(); if(!c){setText(msgId,"ওয়ালেটে পেমেন্ট করতে আগে নিবন্ধন করুন।"); return null;} if((c.walletBalance||0)<total){setText(msgId,`ওয়ালেটে পর্যাপ্ত ব্যালেন্স নেই (${money(c.walletBalance||0)})। সূত্র: জমা + বোনাস + ক্যাশব্যাক − খরচ = ব্যালেন্স`); return null;} if(total>0){c.walletBalance-=total; c.walletHistory=c.walletHistory||[]; c.walletHistory.unshift({note:"অর্ডারে পরিশোধ",amount:-total,date:todayISO()}); DB.saveCustomer(c); renderCustomerAccount();} return {paymentMethod:"টাটকা ওয়ালেট",paymentStatus:"পরিশোধিত (ওয়ালেট)",sender:c.phone,trxId:"WALLET",cashCollected:false,cashSettled:true};} if(method!=="COD"){if(!sender||!trx){setText(msgId,"প্রেরক নম্বর ও TrxID লিখুন।"); return null;} return {paymentMethod:method,paymentStatus:"পেমেন্ট যাচাইয়ের অপেক্ষায়",sender,trxId:trx,cashCollected:false,cashSettled:false};} return {paymentMethod:"ডেলিভারির সময় ক্যাশ (COD)",paymentStatus:"বাকি (ডেলিভারিতে ক্যাশ)",sender:"",trxId:"",cashCollected:false,cashSettled:false};}
onClick("placeOrderBtn",()=>{const t=getCartTotals(currentCheckoutDistanceKm); if(t.count===0){setText("orderMessage","কার্ট খালি।"); return;} const name=getVal("orderName").trim(),phone=getVal("orderPhone").trim(),dist=getVal("chkDist"),upa=getVal("chkUpa"),areaType=getVal("chkAreaType")||activeLocation.areaType,areaName=getVal("chkAreaName")||getVal("chkManualArea").trim(),ward=getVal("chkWard").trim(),details=getVal("chkDetails").trim(),dTime=getVal("chkDeliveryTime"),note=getVal("chkNote").trim(),isPre=!!getEl("chkIsPreOrder")?.checked; if(!name||!validPhone(phone)||!dist||!upa||!details||!dTime){setText("orderMessage","নাম, সঠিক মোবাইল, ঠিকানা ও ডেলিভারির সময় দিন।"); return;} const pay=processOrderPayment(getVal("chkPayMethod"),getVal("chkPaySender").trim(),getVal("chkPayTrxId").trim(),t.grandTotal,"orderMessage"); if(!pay) return; const items=Object.entries(cart).map(([id,en])=>{const it=getItemById(id),up=priceForArea(it); return {productId:it.id,name:it.name,unit:it.unit,qtyText:en.label,weightKg:en.weightKg,unitPrice:up,subtotal:Math.round(up*en.qtyInUnit)};}); const order={orderNo:makeId("TB"),date:todayISO(),isCustomText:false,customerName:name,phone:cleanPhone(phone),address:{division:"খুলনা",district:dist,upazila:upa,areaType,areaName,ward,details},distanceKm:currentCheckoutDistanceKm,deliveryTime:dTime,isPreOrder:isPre,note,items,customText:"",totalWeightKg:t.weightKg,subtotal:t.subtotal,actualCost:t.costTotal,serviceCharge:t.serviceCharge,deliveryCharge:t.deliveryCharge,actualDeliveryCost:0,adminDiscountType:"none",adminDiscountValue:0,negotiable:t.negotiable,grandTotal:t.grandTotal,...pay,status:"অনুমোদনের অপেক্ষায়",assignedRepId:null,assignedRepName:"",cashbackCredited:false,chats:[],createdAt:new Date().toISOString()}; const orders=DB.getOrders(); orders.unshift(order); DB.saveOrders(orders); cart={}; drawProducts(); updateCartUI(); setHtml("orderMessage",`<div class="saved-profile-box">🎉 অর্ডার <b>${esc(order.orderNo)}</b> সফল! ${buildBillBreakdownHTML(order)}</div>`);});
onClick("submitCustomOrderBtn",()=>{const text=getVal("custOrderListText").trim(),estW=parseWeightKgText(getVal("custOrderEstWeight"))||0,dTime=getVal("custDeliveryTime"),isPre=!!getEl("custIsPreOrder")?.checked,fare=calculateTransportFare(estW,currentCheckoutDistanceKm),neg=!!getEl("custNegotiable")?.checked||fare.negotiable||estW===0,name=getVal("custOrderName").trim(),phone=getVal("custOrderPhone").trim(),dist=getVal("custDist"),upa=getVal("custUpa"),areaType=getVal("custAreaType"),areaName=getVal("custAreaName")||getVal("custManualArea").trim(),ward=getVal("custWard").trim(),details=getVal("custDetails").trim(),note=getVal("custNote").trim(); if(!text||!name||!validPhone(phone)||!dist||!upa||!details||!dTime){setText("customOrderMsg","তালিকা, নাম, মোবাইল, ঠিকানা ও সময় দিন।"); return;} const sc=neg?0:(Number(settings.serviceCharge)||25),dc=neg?0:fare.charge; const pay=processOrderPayment(getVal("custPayMethod"),getVal("custPaySender").trim(),getVal("custPayTrxId").trim(),sc+dc,"customOrderMsg"); if(!pay) return; const order={orderNo:makeId("TB"),isCustomText:true,customerName:name,phone:cleanPhone(phone),address:{division:"খুলনা",district:dist,upazila:upa,areaType,areaName,ward,details},distanceKm:currentCheckoutDistanceKm,deliveryTime:dTime,isPreOrder:isPre,note,items:[],customText:text,totalWeightKg:estW,subtotal:0,actualCost:0,serviceCharge:sc,deliveryCharge:dc,actualDeliveryCost:0,adminDiscountType:"none",adminDiscountValue:0,negotiable:neg,grandTotal:sc+dc,...pay,status:"অনুমোদনের অপেক্ষায়",assignedRepId:null,assignedRepName:"",cashbackCredited:false,chats:[],createdAt:new Date().toISOString()}; const orders=DB.getOrders(); orders.unshift(order); DB.saveOrders(orders); setVal("custOrderListText",""); setHtml("customOrderMsg",`<div class="saved-profile-box">✅ লিখিত অর্ডার <b>${esc(order.orderNo)}</b> পাঠানো হয়েছে! ${buildBillBreakdownHTML(order)}</div>`);});
onInput("dlWeightKg",function(){const w=parseWeightKgText(this.value); if(!w){setText("dlEstChargeBadge","ওজন লিখলে আনুমানিক চার্জ দেখাবে"); return;} const f=calculateTransportFare(w,currentCheckoutDistanceKm); setText("dlEstChargeBadge",f.negotiable?`ওজন: ${weightBn(w)} — আলোচনা সাপেক্ষে`:`ওজন: ${weightBn(w)} • আনুমানিক চার্জ: ${money(f.charge)} (${toBnDigits(f.multiplierPct)}%)`);});
onClick("submitDeliveryOnlyBtn",()=>{const v=id=>getVal(id).trim(); const product=v("dlProduct"),weightText=v("dlWeightKg"),weightKg=parseWeightKgText(weightText),pickup={division:v("dlPickupDiv"),district:v("dlPickupDist"),upazila:v("dlPickupUpa"),details:v("dlPickupDetails"),senderName:v("dlSenderName"),senderPhone:v("dlSenderPhone")},dest={division:v("dlDestDiv"),district:v("dlDestDist"),upazila:v("dlDestUpa"),details:v("dlDestDetails"),receiverName:v("dlReceiverName"),receiverPhone:v("dlReceiverPhone")},time=v("dlTime"),vehicle=v("dlVehicle"),note=v("dlNote"); if(!product||!weightKg||!pickup.district||!pickup.upazila||!pickup.details||!pickup.senderName||!validPhone(pickup.senderPhone)||!dest.district||!dest.upazila||!dest.details||!dest.receiverName||!validPhone(dest.receiverPhone)||!time){setText("deliveryOnlyMessage","সব তারকা (*) ঘর পূরণ করুন।"); return;} const ps=DB.getParcels(),reqNo=makeId("DL"); ps.unshift({reqNo,product,weightText,weightKg,pickup,destination:dest,deliveryTime:time,vehicle,note,adminCharge:null,actualCost:0,assignedRepId:null,assignedRepName:"",status:"চার্জ নির্ধারণের অপেক্ষায়",createdAt:new Date().toISOString()}); DB.saveParcels(ps); setHtml("deliveryOnlyMessage",`<div class="saved-profile-box">✅ পার্সেল <b>${esc(reqNo)}</b> পাঠানো হয়েছে!</div>`); ["dlProduct","dlWeightKg","dlPickupDetails","dlSenderName","dlSenderPhone","dlDestDetails","dlReceiverName","dlReceiverPhone","dlTime","dlNote"].forEach(i=>setVal(i,""));});
function isWithinCancelWindow(o){if(!o?.createdAt) return false; return (Date.now()-new Date(o.createdAt).getTime())<=10*60*1000;}
function canModifyBeforeProcurement(o){return o&&!o.isCustomText&&o.status==="অনুমোদনের অপেক্ষায়";}
function renderMyOrders(){const oBox=getEl("myMarketOrdersList"),pBox=getEl("myParcelList"),orders=DB.getOrders(),parcels=DB.getParcels(); if(oBox){oBox.innerHTML=!orders.length?`<p class="muted-text">কোনো অর্ডার নেই।</p>`:orders.map(o=>{const canCancel=o.status!=="বাতিল"&&o.status!=="ডেলিভারি সম্পন্ন"&&isWithinCancelWindow(o); const canAdd=canModifyBeforeProcurement(o); return `<div class="item-row-card"><p><b>${esc(o.orderNo)}</b> <span class="status-pill ${o.status==="বাতিল"?"danger":""}">${esc(o.status)}</span></p><p>${o.isCustomText?`<b>ফর্দ:</b> ${esc(o.customText)}`:`<b>পণ্য:</b> ${o.items.map(i=>`${esc(i.name)} (${esc(i.qtyText)})`).join(", ")}`}</p><p>ডেলিভারি: ${esc(o.deliveryTime||"—")} • পেমেন্ট: <b>${esc(o.paymentMethod)}</b> (${esc(o.paymentStatus)})</p>${buildBillBreakdownHTML(o)}${canAdd?`<div class="form-grid-3" style="margin-top:8px"><select id="addProdSel-${esc(o.orderNo)}">${products.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join("")}</select><input type="text" id="addProdQty-${esc(o.orderNo)}" placeholder="বাড়তি পরিমাণ"><button type="button" class="btn-primary-sm" data-add-item="${esc(o.orderNo)}">+ অর্ডার বাড়ান</button></div>`:`<small>কেনাকাটা শুরু হলে বা ১০ মিনিট পার হলে বাতিল/কমানো যাবে না।</small>`}<div class="btn-row">${canCancel?`<button type="button" class="btn-danger-sm" data-cancel-ord="${esc(o.orderNo)}">✕ বাতিল (১০ মিনিট)</button>`:""}<button type="button" class="btn-outline-sm" data-open-chat="${esc(o.orderNo)}">💬 চ্যাট (${toBnDigits((o.chats||[]).length)})</button><a class="btn-outline-sm" href="tel:+8801912709914">📞 হেল্পলাইন</a></div></div>`;}).join(""); oBox.querySelectorAll("[data-cancel-ord]").forEach(b=>{b.onclick=()=>{const l=DB.getOrders(),o=l.find(x=>x.orderNo===b.dataset.cancelOrd); if(!o) return; if(!isWithinCancelWindow(o)){alert("১০ মিনিট পার হয়ে গেছে।"); return;} if(!confirm("বাতিল করবেন?")) return; o.status="বাতিল"; DB.saveOrders(l); renderMyOrders();};}); oBox.querySelectorAll("[data-add-item]").forEach(b=>{b.onclick=()=>{const no=b.dataset.addItem,l=DB.getOrders(),o=l.find(x=>x.orderNo===no); if(!o||!canModifyBeforeProcurement(o)){alert("আর পরিবর্তন করা যাবে না।"); return;} const pid=Number(getVal(`addProdSel-${no}`)),raw=getVal(`addProdQty-${no}`),it=getItemById(pid); if(!it) return; const p=parseQtyInput(raw,it); if(p.error){alert(p.error); return;} const up=priceForArea(it),addSub=Math.round(up*p.qtyInUnit); o.items.push({productId:it.id,name:it.name,unit:it.unit,qtyText:`+${p.label}`,weightKg:p.weightKg,unitPrice:up,subtotal:addSub}); o.subtotal+=addSub; o.actualCost+=Math.round((Number(it.cost)||0)*p.qtyInUnit); o.totalWeightKg+=p.weightKg; const f=calculateTransportFare(o.totalWeightKg,o.distanceKm??1); o.negotiable=o.negotiable||f.negotiable; o.deliveryCharge=o.negotiable?0:f.charge; o.serviceCharge=o.negotiable?0:(Number(settings.serviceCharge)||25); const gross=o.subtotal+o.serviceCharge+o.deliveryCharge; o.grandTotal=Math.max(0,gross-computeAdminDiscount(o,gross)); DB.saveOrders(l); alert("✅ যুক্ত হয়েছে!"); renderMyOrders();};}); oBox.querySelectorAll("[data-open-chat]").forEach(b=>{b.onclick=()=>openOrderChat(b.dataset.openChat,"customer");});} if(pBox){pBox.innerHTML=!parcels.length?`<p class="muted-text">কোনো পার্সেল নেই।</p>`:parcels.map(p=>`<div class="item-row-card"><p><b>${esc(p.reqNo)}</b> — ${esc(p.product)} (${weightBn(p.weightKg)}) <span class="status-pill pending">${esc(p.status)}</span></p><p>${esc(p.pickup.details)} → ${esc(p.destination.details)}</p><p>বাহন: ${esc(p.vehicle)} • চার্জ: ${p.adminCharge!=null?money(p.adminCharge):"অ্যাডমিন নির্ধারণ করবেন"}</p></div>`).join("");}}
function openOrderChat(no,role){activeChatOrderNo=no; activeChatRole=role; setText("chatModalTitle",`💬 অর্ডার ${no}`); setHidden("orderChatModal",false); renderChatMessages();}
function renderChatMessages(){const o=DB.getOrders().find(x=>x.orderNo===activeChatOrderNo),list=getEl("chatMessagesList"); if(!o||!list) return; const msgs=o.chats||[]; list.innerHTML=!msgs.length?`<p class="muted-text">কোনো মেসেজ নেই।</p>`:msgs.map(m=>`<div class="chat-bubble ${m.senderRole===activeChatRole?"me":"other"}"><b>${esc(m.senderLabel)}:</b> ${esc(m.text)}<small>${esc(m.time)}</small></div>`).join(""); list.scrollTop=list.scrollHeight;}
onClick("closeChatModalBtn",()=>setHidden("orderChatModal",true));
onClick("sendChatMsgBtn",()=>{const text=getVal("chatMsgInput").trim(); if(!text||!activeChatOrderNo) return; const orders=DB.getOrders(),o=orders.find(x=>x.orderNo===activeChatOrderNo); if(!o) return; o.chats=o.chats||[]; const lm={customer:"গ্রাহক",rep:"বাজার প্রতিনিধি",admin:"অ্যাডমিন"}; o.chats.push({senderRole:activeChatRole,senderLabel:lm[activeChatRole]||"ইউজার",text,time:`${todayISO()} ${nowTimeHM()}`}); DB.saveOrders(orders); setVal("chatMsgInput",""); renderChatMessages(); if(getEl("ordersView")?.classList.contains("show")) renderMyOrders(); if(currentRepSession) renderRepWorkspace(); if(adminLoggedIn) renderAdminOrders();});
onChange("cmpFile",function(){if(this.files[0]) compressImageFile(this.files[0],u=>{pendingCmpImgData=u; setHtml("cmpImgPreview",`<img src="${u}">`);});});
onClick("submitComplaintBtn",()=>{const orderNo=getVal("cmpOrderNo").trim()||"সাধারণ",phone=getVal("cmpPhone").trim(),type=getVal("cmpType"),details=getVal("cmpDetails").trim(); if(!validPhone(phone)||!details){setText("cmpMsg","সঠিক মোবাইল ও বিবরণ দিন।"); return;} const cmps=DB.getComplaints(); cmps.unshift({id:makeId("CMP"),orderNo,phone:cleanPhone(phone),type,details,img:pendingCmpImgData,status:"অপেক্ষমান",reply:"",date:todayISO()}); DB.saveComplaints(cmps); pendingCmpImgData=""; setHtml("cmpImgPreview",""); ["cmpOrderNo","cmpDetails","cmpFile"].forEach(i=>setVal(i,"")); setText("cmpMsg","✅ অভিযোগ জমা হয়েছে!"); renderMyComplaints();});
function renderMyComplaints(){const cmps=DB.getComplaints(); setHtml("myComplaintsList",!cmps.length?`<p class="muted-text">কোনো অভিযোগ নেই।</p>`:cmps.map(c=>`<div class="item-row-card"><p><b>${esc(c.id)}</b> (${esc(c.orderNo)}) — ${esc(c.type)} <span class="status-pill ${c.status==="সমাধান হয়েছে"?"":"pending"}">${esc(c.status)}</span></p><p>${esc(c.details)}</p>${c.reply?`<p><b>অ্যাডমিনের উত্তর:</b> ${esc(c.reply)}</p>`:""}</div>`).join(""));}
// ===== TATKA BAZAR - CLEANED app.js v50 - PART 2/3 =====
// পার্ট ১ এর নিচে বসাবে

// ===== ADMIN - LOGIN / DASHBOARD =====
function renderAdminAll(){ if(!adminLoggedIn) return; renderAdminOrders(); renderAdminParcels(); renderAdminProducts(); renderAdminCategories(); renderAdminReps(); renderAdminBiz(); renderAdminTopups(); renderAdminComplaints(); renderAdminJobs(); renderAdminPolicies(); renderAdminLedger(); renderAdminStaffReadOnly(); renderAdminApprovalQueues(); }
function renderAdminStaffReadOnly(){
  // Admin শুধু দেখবে - এডিট/ডিলেট HR করবে
  const box=getEl("adminStaffList"); if(!box) return;
  const emps=DB.getEmployees();
  box.innerHTML=!emps.length?`<p class="muted-text">কোনো স্টাফ নেই।</p>`:emps.map(e=>`<div class="item-row-card"><div><b>${esc(e.name)}</b> — ${esc(e.role)} (${esc(e.empId)})<br><small>${esc(e.phone)} • বেসিক: ${money(e.basic)} + ভাতা: ${money(e.allowance)}</small></div><span class="status-pill">👁️ দেখছেন (এডিট HR করবে)</span></div>`).join("");
}
onClick("adminLoginBtn",()=>{
  const pin=getVal("adminPinInput").trim();
  if(pin===String(settings.adminPin||"1234")){ adminLoggedIn=true; setHidden("adminLoginBox",true); setHidden("adminPanel",false); renderAdminAll(); setText("adminLoginMsg","✅ অ্যাডমিন লগইন সফল"); }
  else setText("adminLoginMsg","❌ ভুল PIN");
});
onClick("adminLogoutBtn",()=>{ adminLoggedIn=false; setHidden("adminPanel",true); setHidden("adminLoginBox",false); setVal("adminPinInput",""); });
onClick("adminForgotPinBtn",()=>{ setHidden("adminPinResetBox",false); setText("adminPinResetMsg",""); });
onClick("adminPinResetSendBtn",()=>{
  const phone=cleanPhone(getVal("adminPinResetPhone").trim());
  if(!validPhone(phone)){ setText("adminPinResetMsg","❌ সঠিক মোবাইল দিন"); return; }
  // একই ডিভাইসে রিসেট - OTP ডেমো: 123456
  setText("adminPinResetMsg","✅ OTP পাঠানো হয়েছে (ডেমো OTP: 123456) - নিচে OTP + নতুন PIN দিন");
  setHidden("adminPinResetVerifyBox",false);
});
onClick("adminPinResetVerifyBtn",()=>{
  const otp=getVal("adminPinResetOtp").trim(), npin=getVal("adminPinResetNewPin").trim();
  if(otp!=="123456"){ setText("adminPinResetMsg","❌ ভুল OTP"); return; }
  if(npin.length<4){ setText("adminPinResetMsg","❌ নতুন PIN কমপক্ষে ৪ সংখ্যা"); return; }
  settings={...settings, adminPin:npin}; DB.saveSettings(settings);
  setText("adminPinResetMsg","✅ PIN বদলে গেছে! নতুন PIN দিয়ে লগইন করুন");
  setHidden("adminPinResetVerifyBox",true); setHidden("adminPinResetBox",true);
});

// ===== ADMIN - ORDERS =====
function renderAdminOrders(){
  const box=getEl("adminOrdersList"); if(!box) return;
  const orders=DB.getOrders(), reps=DB.getReps();
  if(!orders.length){ box.innerHTML=`<p class="muted-text">কোনো অর্ডার নেই।</p>`; return; }
  box.innerHTML=orders.map(o=>`<div class="item-row-card">
    <p><b>${esc(o.orderNo)}</b> — ${esc(o.customerName)} (${esc(o.phone)}) <span class="status-pill">${esc(o.status)}</span></p>
    <p>${o.isCustomText?esc(o.customText):o.items.map(i=>`${esc(i.name)} (${esc(i.qtyText)})`).join(", ")}</p>
    <p>ঠিকানা: ${esc(o.address.details)}, ${esc(o.address.ward||"")}, ${esc(o.address.areaName||"")}, ${esc(o.address.upazila)}, ${esc(o.address.district)}</p>
    ${buildBillBreakdownHTML(o)}
    <p>পেমেন্ট: ${esc(o.paymentMethod)} — ${esc(o.paymentStatus)} ${o.trxId?`• Trx: ${esc(o.trxId)}`:""}</p>
    <div class="form-grid-3" style="margin-top:8px">
      <select id="repSel-${esc(o.orderNo)}"><option value="">প্রতিনিধি নির্বাচন</option>${reps.filter(r=>r.status==="approved").map(r=>`<option value="${r.id}" ${o.assignedRepId==r.id?"selected":""}>${esc(r.name)} (${esc(r.upazila)})</option>`).join("")}</select>
      <input type="number" id="admDisc-${esc(o.orderNo)}" placeholder="ডিসকাউন্ট %" value="${o.adminDiscountType==="percent"?o.adminDiscountValue:""}">
      <select id="admStatus-${esc(o.orderNo)}"><option>অনুমোদনের অপেক্ষায়</option><option>অনুমোদিত</option><option>কেনাকাটা চলছে</option><option>ডেলিভারিতে</option><option>ডেলিভারি সম্পন্ন</option><option>বাতিল</option></select>
    </div>
    <div class="btn-row">
      <button type="button" class="btn-primary-sm" data-adm-save="${esc(o.orderNo)}">💾 সংরক্ষণ</button>
      <button type="button" class="btn-outline-sm" data-adm-chat="${esc(o.orderNo)}">💬 চ্যাট</button>
      <button type="button" class="btn-outline-sm" data-adm-receipt="${esc(o.orderNo)}">🧾 রশিদ</button>
    </div></div>`).join("");
  box.querySelectorAll("[data-adm-save]").forEach(b=>b.onclick=()=>{
    const no=b.dataset.admSave, l=DB.getOrders(), o=l.find(x=>x.orderNo===no); if(!o) return;
    const repId=getVal(`repSel-${no}`), rep=DB.getReps().find(r=>String(r.id)===String(repId));
    if(rep){ o.assignedRepId=rep.id; o.assignedRepName=rep.name; }
    const dv=Number(getVal(`admDisc-${no}`))||0;
    if(dv>0){ o.adminDiscountType="percent"; o.adminDiscountValue=dv; }
    const st=getVal(`admStatus-${no}`); const old=o.status; o.status=st;
    // ডেলিভারি সম্পন্ন হলে ক্যাশব্যাক + হিসাব
    if(st==="ডেলিভারি সম্পন্ন" && old!=="ডেলিভারি সম্পন্ন"){
      if(!o.cashbackCredited && Number(settings.cashbackPct)>0 && o.paymentMethod!=="টাটকা ওয়ালেট"){
        const cb=Math.round(o.grandTotal*Number(settings.cashbackPct)/100);
        if(cb>0){ const accts=DB.getCustAccounts(), ph=String(o.phone).replace(/\D/g,""); const acc=accts[ph]; if(acc){ acc.walletBalance=(acc.walletBalance||0)+cb; acc.walletHistory=acc.walletHistory||[]; acc.walletHistory.unshift({note:`ক্যাশব্যাক (${o.orderNo})`,amount:cb,date:todayISO()}); DB.saveCustAccounts(accts); } }
        o.cashbackCredited=true;
      }
      // হিসাব: বিক্রি + খরচ
      const led=DB.getLedger();
      const gross=o.subtotal+Number(o.serviceCharge||0)+Number(o.deliveryCharge||0);
      const net=Math.max(0, gross-computeAdminDiscount(o,gross));
      led.unshift({id:Date.now(), date:todayISO(), type:"বিক্রি", desc:`অর্ডার ${o.orderNo} - ${o.customerName}`, income:net, expense:0, cost:Number(o.actualCost||0), profit:net-Number(o.actualCost||0)});
      DB.saveLedger(led);
    }
    DB.saveOrders(l); renderAdminOrders(); renderAdminLedger(); alert("✅ সংরক্ষিত");
  });
  box.querySelectorAll("[data-adm-chat]").forEach(b=>b.onclick=()=>openOrderChat(b.dataset.admChat,"admin"));
  box.querySelectorAll("[data-adm-receipt]").forEach(b=>b.onclick=()=>{
    const o=DB.getOrders().find(x=>x.orderNo===b.dataset.admReceipt); if(!o) return;
    const w=window.open("","_blank"); w.document.write(`<html><head><title>রশিদ ${o.orderNo}</title><style>body{font-family:sans-serif;padding:20px}table{width:100%;border-collapse:collapse}td{border:1px solid #ddd;padding:8px}</style></head><body><h2>টাটকা বাজার - রশিদ</h2><p>অর্ডার: ${o.orderNo}<br>গ্রাহক: ${o.customerName} (${o.phone})<br>ঠিকানা: ${o.address.details}, ${o.address.upazila}</p>${buildBillBreakdownHTML(o)}<p>পেমেন্ট: ${o.paymentMethod} - ${o.paymentStatus}</p><p>ধন্যবাদ!</p></body></html>`);
  });
}
function renderAdminParcels(){
  const box=getEl("adminParcelsList"); if(!box) return;
  const ps=DB.getParcels();
  box.innerHTML=!ps.length?`<p class="muted-text">কোনো পার্সেল নেই।</p>`:ps.map(p=>`<div class="item-row-card"><p><b>${esc(p.reqNo)}</b> — ${esc(p.product)} (${weightBn(p.weightKg)}) <span class="status-pill">${esc(p.status)}</span></p><p>${esc(p.pickup.details)} → ${esc(p.destination.details)}</p><div class="form-grid-3"><input type="number" id="parcelCharge-${esc(p.reqNo)}" placeholder="চার্জ ৳" value="${p.adminCharge??""}"><select id="parcelStatus-${esc(p.reqNo)}"><option>চার্জ নির্ধারণের অপেক্ষায়</option><option>অনুমোদিত</option><option>ডেলিভারিতে</option><option>ডেলিভারি সম্পন্ন</option><option>বাতিল</option></select><button type="button" class="btn-primary-sm" data-parcel-save="${esc(p.reqNo)}">💾 সংরক্ষণ</button></div></div>`).join("");
  box.querySelectorAll("[data-parcel-save]").forEach(b=>b.onclick=()=>{ const l=DB.getParcels(), p=l.find(x=>x.reqNo===b.dataset.parcelSave); if(!p) return; p.adminCharge=Number(getVal(`parcelCharge-${p.reqNo}`))||0; p.status=getVal(`parcelStatus-${p.reqNo}`); DB.saveParcels(l); renderAdminParcels(); alert("✅ সংরক্ষিত"); });
}
function renderAdminProducts(){
  const box=getEl("adminProductsList"); if(!box) return;
  box.innerHTML=!products.length?`<p class="muted-text">কোনো পণ্য নেই।</p>`:products.map(it=>`<div class="item-row-card"><div><b>${esc(it.name)}</b> — ${esc(it.cat)}<br><small>ক্রয়: ${money(it.cost)} • বিক্রি: ${money(it.price)} / ${esc(it.unit)} ${it.negotiable?"• আলোচনা সাপেক্ষে":""}</small></div><div class="btn-row"><button type="button" class="btn-outline-sm" data-edit-prod="${it.id}">✏️ এডিট</button><button type="button" class="btn-danger-sm" data-del-prod="${it.id}">🗑️ ডিলেট</button></div></div>`).join("");
  box.querySelectorAll("[data-edit-prod]").forEach(b=>b.onclick=()=>{ const it=getItemById(b.dataset.editProd); if(!it) return; editingProdId=it.id; setVal("admProdName",it.name); setVal("admProdCat",it.cat); setVal("admProdCost",it.cost); setVal("admProdPrice",it.price); setVal("admProdUnit",it.unit); setVal("admProdKg",it.kgPerUnit); setVal("admProdNote",it.note||""); setVal("admProdImg",it.img||""); const neg=getEl("admProdNeg"); if(neg) neg.checked=!!it.negotiable; getEl("admProdForm")?.scrollIntoView({behavior:"smooth"}); });
  box.querySelectorAll("[data-del-prod]").forEach(b=>b.onclick=()=>{ if(!confirm("পণ্যটি ডিলেট করবেন?")) return; products=products.filter(x=>x.id!==Number(b.dataset.delProd)); DB.saveProducts(products); drawProducts(); renderAdminProducts(); });
}
function renderAdminCategories(){
  const box=getEl("adminCatsList"); if(!box) return;
  box.innerHTML=categories.map(c=>`<div class="item-row-card"><span>${esc(c.emoji||"📦")} ${esc(c.name)}</span><div class="btn-row"><button type="button" class="btn-outline-sm" data-edit-cat="${esc(c.name)}">✏️</button><button type="button" class="btn-danger-sm" data-del-cat="${esc(c.name)}">🗑️</button></div></div>`).join("");
  box.querySelectorAll("[data-edit-cat]").forEach(b=>b.onclick=()=>{ editingCatId=b.dataset.editCat; setVal("admCatName",b.dataset.editCat); });
  box.querySelectorAll("[data-del-cat]").forEach(b=>b.onclick=()=>{ if(!confirm("ক্যাটাগরি ডিলেট করবেন?")) return; categories=categories.filter(x=>x.name!==b.dataset.delCat); DB.saveCats(categories); renderCategoryChipsAndSelects(); renderAdminCategories(); });
}
onClick("admAddCatBtn",()=>{ const name=getVal("admCatName").trim(), emoji=getVal("admCatEmoji").trim()||"📦"; if(!name){ alert("ক্যাটাগরি নাম দিন"); return; } if(editingCatId){ categories=categories.map(c=>c.name===editingCatId?{...c,name,emoji}:c); editingCatId=null; } else if(!categories.some(c=>c.name===name)) categories.push({id:name,name,emoji}); DB.saveCats(categories); setVal("admCatName",""); renderCategoryChipsAndSelects(); renderAdminCategories(); });
onClick("admSaveProdBtn",()=>{
  const name=getVal("admProdName").trim(); if(!name){ alert("পণ্যের নাম দিন"); return; }
  const data={name, cat:getVal("admProdCat")||"অন্যান্য", cost:Number(getVal("admProdCost"))||0, price:Number(getVal("admProdPrice"))||0, unit:getVal("admProdUnit")||"কেজি", kgPerUnit:Number(getVal("admProdKg"))||1, note:getVal("admProdNote").trim(), img:getVal("admProdImg").trim(), emoji:"🛒", negotiable:!!getEl("admProdNeg")?.checked };
  if(editingProdId){ products=products.map(p=>p.id===editingProdId?{...p,...data}:p); editingProdId=null; } else products.push({id:Date.now(),...data});
  DB.saveProducts(products); drawProducts(); renderAdminProducts(); ["admProdName","admProdCost","admProdPrice","admProdNote","admProdImg"].forEach(i=>setVal(i,"")); alert("✅ পণ্য সংরক্ষিত");
});
onChange("admProdImgFile",function(){ if(this.files[0]) compressImageFile(this.files[0],u=>{ pendingAdmImgData=u; setVal("admProdImg",u); setHtml("admProdImgPreview",`<img src="${u}" style="width:80px;border-radius:8px">`); }); });
function renderAdminReps(){
  const box=getEl("adminRepsList"); if(!box) return; const reps=DB.getReps();
  box.innerHTML=!reps.length?`<p class="muted-text">কোনো প্রতিনিধি নেই।</p>`:reps.map(r=>`<div class="item-row-card"><div><b>${esc(r.name)}</b> — ${esc(r.phone)}<br><small>${esc(r.upazila)}, ${esc(r.market||"")} • ${esc(r.status)}</small></div><div class="btn-row"><button type="button" class="btn-primary-sm" data-rep-approve="${r.id}">✅ অনুমোদন</button><button type="button" class="btn-danger-sm" data-rep-del="${r.id}">🗑️</button></div></div>`).join("");
  box.querySelectorAll("[data-rep-approve]").forEach(b=>b.onclick=()=>{ const l=DB.getReps(), r=l.find(x=>x.id==b.dataset.repApprove); if(r){ r.status="approved"; DB.saveReps(l); renderAdminReps(); } });
  box.querySelectorAll("[data-rep-del]").forEach(b=>b.onclick=()=>{ if(!confirm("ডিলেট করবেন?")) return; DB.saveReps(DB.getReps().filter(x=>x.id!=b.dataset.repDel)); renderAdminReps(); });
}
function renderAdminBiz(){
  const box=getEl("adminBizList"); if(!box) return; const biz=DB.getBiz();
  box.innerHTML=!biz.length?`<p class="muted-text">কোনো ব্যবসা নেই।</p>`:biz.map(b=>`<div class="item-row-card"><div><b>${esc(b.shop)}</b> — ${esc(b.owner)}<br><small>${esc(b.category)} • ${esc(b.upazila)}, ${esc(b.phone)}</small></div><button type="button" class="btn-danger-sm" data-biz-del="${b.id}">🗑️</button></div>`).join("");
  box.querySelectorAll("[data-biz-del]").forEach(b=>b.onclick=()=>{ if(!confirm("ডিলেট করবেন?")) return; DB.saveBiz(DB.getBiz().filter(x=>x.id!=b.dataset.bizDel)); renderAdminBiz(); });
}
onClick("admSaveBizBtn",()=>{ const shop=getVal("bizShop").trim(), owner=getVal("bizOwner").trim(), phone=getVal("bizPhone").trim(); if(!shop||!owner||!validPhone(phone)){ alert("দোকান, মালিক, সঠিক মোবাইল দিন"); return; } const biz=DB.getBiz(); biz.push({id:Date.now(), shop, owner, category:getVal("bizCategory"), district:getVal("bizDist"), upazila:getVal("bizUpa"), market:getVal("bizMarket").trim(), addr:getVal("bizAddr").trim(), phone:cleanPhone(phone)}); DB.saveBiz(biz); renderAdminBiz(); ["bizShop","bizOwner","bizPhone","bizMarket","bizAddr"].forEach(i=>setVal(i,"")); alert("✅ ব্যবসা যুক্ত হয়েছে"); });
function renderAdminTopups(){
  const box=getEl("adminTopupsList"); if(!box) return; const t=DB.getTopups();
  box.innerHTML=!t.length?`<p class="muted-text">কোনো টপ-আপ নেই।</p>`:t.map(x=>`<div class="item-row-card"><div><b>${esc(x.customerName)}</b> (${esc(x.customerPhone)}) — ${money(x.amount)} • ${esc(x.method)}<br><small>Trx: ${esc(x.trxId)} • ${esc(x.status)}</small></div>${x.status==="যাচাইয়ের অপেক্ষায়"?`<div class="btn-row"><button type="button" class="btn-primary-sm" data-topup-ok="${x.id}">✅ অনুমোদন</button><button type="button" class="btn-danger-sm" data-topup-no="${x.id}">❌ বাতিল</button></div>`:""}</div>`).join("");
  box.querySelectorAll("[data-topup-ok]").forEach(b=>b.onclick=()=>{ const l=DB.getTopups(), x=l.find(v=>v.id==b.dataset.topupOk); if(!x) return; x.status="অনুমোদিত"; DB.saveTopups(l); const accts=DB.getCustAccounts(), acc=accts[String(x.customerPhone).replace(/\D/g,"")]; if(acc){ acc.walletBalance=(acc.walletBalance||0)+Number(x.amount); acc.walletHistory=acc.walletHistory||[]; acc.walletHistory.unshift({note:`ওয়ালেট টপ-আপ (${x.method})`,amount:Number(x.amount),date:todayISO()}); DB.saveCustAccounts(accts); } const led=DB.getLedger(); led.unshift({id:Date.now(),date:todayISO(),type:"ওয়ালেট জমা",desc:`টপ-আপ ${x.customerName}`,income:Number(x.amount),expense:0,cost:0,profit:Number(x.amount)}); DB.saveLedger(led); renderAdminTopups(); renderAdminLedger(); alert("✅ ওয়ালেটে যোগ হয়েছে"); });
  box.querySelectorAll("[data-topup-no]").forEach(b=>b.onclick=()=>{ const l=DB.getTopups(), x=l.find(v=>v.id==b.dataset.topupNo); if(x){ x.status="বাতিল"; DB.saveTopups(l); renderAdminTopups(); } });
}
function renderAdminComplaints(){
  const box=getEl("adminComplaintsList"); if(!box) return; const cmps=DB.getComplaints();
  box.innerHTML=!cmps.length?`<p class="muted-text">কোনো অভিযোগ নেই।</p>`:cmps.map(c=>`<div class="item-row-card"><p><b>${esc(c.id)}</b> (${esc(c.orderNo)}) — ${esc(c.type)} <span class="status-pill">${esc(c.status)}</span></p><p>${esc(c.details)}</p>${c.img?`<img src="${esc(c.img)}" style="width:90px;border-radius:8px">`:""}<div class="form-grid-3"><input type="text" id="cmpReply-${esc(c.id)}" placeholder="উত্তর লিখুন" value="${esc(c.reply||"")}"><select id="cmpStatus-${esc(c.id)}"><option>অপেক্ষমান</option><option>প্রক্রিয়াধীন</option><option>সমাধান হয়েছে</option></select><button type="button" class="btn-primary-sm" data-cmp-save="${esc(c.id)}">💾 সংরক্ষণ</button></div></div>`).join("");
  box.querySelectorAll("[data-cmp-save]").forEach(b=>b.onclick=()=>{ const l=DB.getComplaints(), c=l.find(x=>x.id===b.dataset.cmpSave); if(!c) return; c.reply=getVal(`cmpReply-${c.id}`); c.status=getVal(`cmpStatus-${c.id}`); DB.saveComplaints(l); renderAdminComplaints(); renderMyComplaints(); alert("✅ সংরক্ষিত"); });
}
function renderAdminJobs(){
  const box=getEl("adminJobsList"); if(!box) return; const jobs=DB.getJobApps();
  box.innerHTML=!jobs.length?`<p class="muted-text">কোনো আবেদন নেই।</p>`:jobs.map(j=>`<div class="item-row-card"><div><b>${esc(j.name)}</b> — ${esc(j.phone)}<br><small>${esc(j.district)}, ${esc(j.upazila)} • ${esc(j.role)} • ${esc(j.status)}</small><p>${esc(j.exp)}</p></div><div class="btn-row"><button type="button" class="btn-primary-sm" data-job-ok="${j.id}">✅ গ্রহণ</button><button type="button" class="btn-danger-sm" data-job-no="${j.id}">❌ বাতিল</button></div></div>`).join("");
  box.querySelectorAll("[data-job-ok]").forEach(b=>b.onclick=()=>{ const l=DB.getJobApps(), j=l.find(x=>x.id==b.dataset.jobOk); if(j){ j.status="গৃহীত"; DB.saveJobApps(l); renderAdminJobs(); } });
  box.querySelectorAll("[data-job-no]").forEach(b=>b.onclick=()=>{ const l=DB.getJobApps(), j=l.find(x=>x.id==b.dataset.jobNo); if(j){ j.status="বাতিল"; DB.saveJobApps(l); renderAdminJobs(); } });
}
function renderAdminPolicies(){
  const box=getEl("adminPoliciesList"); if(!box) return; const ps=DB.getPolicies();
  box.innerHTML=!ps.length?`<p class="muted-text">কোনো নীতিমালা নেই।</p>`:ps.map(p=>`<div class="item-row-card"><b>${esc(p.title)}</b><p>${esc(p.text)}</p><button type="button" class="btn-danger-sm" data-pol-del="${p.id}">🗑️</button></div>`).join("");
  box.querySelectorAll("[data-pol-del]").forEach(b=>b.onclick=()=>{ DB.savePolicies(DB.getPolicies().filter(x=>x.id!=b.dataset.polDel)); renderAdminPolicies(); renderCustomPolicies(); });
}
onClick("admSavePolicyBtn",()=>{ const title=getVal("admPolicyTitle").trim(), text=getVal("admPolicyText").trim(); if(!title||!text){ alert("শিরোনাম ও লেখা দিন"); return; } const ps=DB.getPolicies(); if(editingPolicyId){ DB.savePolicies(ps.map(p=>p.id===editingPolicyId?{...p,title,text}:p)); editingPolicyId=null; } else { ps.push({id:Date.now(),title,text}); DB.savePolicies(ps); } setVal("admPolicyTitle",""); setVal("admPolicyText",""); renderAdminPolicies(); renderCustomPolicies(); });
function renderCustomPolicies(){ const box=getEl("customPoliciesList"); if(!box) return; const ps=DB.getPolicies(); box.innerHTML=!ps.length?`<p class="muted-text">কোনো নীতিমালা প্রকাশিত হয়নি।</p>`:ps.map(p=>`<div class="item-row-card"><b>${esc(p.title)}</b><p>${esc(p.text)}</p></div>`).join(""); }
function renderAdminLedger(){
  const box=getEl("adminLedgerList"); if(!box) return; const led=DB.getLedger();
  const inc=led.reduce((s,x)=>s+Number(x.income||0),0), exp=led.reduce((s,x)=>s+Number(x.expense||0),0), cost=led.reduce((s,x)=>s+Number(x.cost||0),0);
  const sumEl=getEl("adminLedgerSummary"); if(sumEl) sumEl.innerHTML=`মোট আয়: <b>${money(inc)}</b> • মোট খরচ: <b>${money(exp)}</b> • পণ্য খরচ: <b>${money(cost)}</b> • লাভ: <b>${money(inc-exp-cost)}</b>`;
  box.innerHTML=!led.length?`<p class="muted-text">কোনো হিসাব নেই।</p>`:led.slice(0,30).map(x=>`<div class="item-row-card"><div><b>${esc(x.type)}</b> — ${esc(x.desc)}<br><small>${esc(x.date)}</small></div><div style="text-align:right">আয়: ${money(x.income)}<br>খরচ: ${money(x.expense)}<br>লাভ: ${money(x.profit||0)}</div></div>`).join("");
}
onClick("admAddLedgerBtn",()=>{
  const type=getVal("admLedgerType"), desc=getVal("admLedgerDesc").trim(), inc=Number(getVal("admLedgerIncome"))||0, exp=Number(getVal("admLedgerExpense"))||0;
  if(!desc){ alert("বিবরণ দিন"); return; }
  const led=DB.getLedger(); led.unshift({id:Date.now(),date:todayISO(),type,desc,income:inc,expense:exp,cost:0,profit:inc-exp}); DB.saveLedger(led);
  ["admLedgerDesc","admLedgerIncome","admLedgerExpense"].forEach(i=>setVal(i,"")); renderAdminLedger(); alert("✅ হিসাব যুক্ত হয়েছে");
});

// ===== REP - REGISTER / LOGIN / WORKSPACE =====
onChange("repRegFile",function(){ if(this.files[0]) compressImageFile(this.files[0],u=>{ pendingRepImgData=u; setHtml("repRegImgPreview",`<img src="${u}" style="width:80px;border-radius:8px">`); }); });
onClick("repRegisterBtn",()=>{
  const name=getVal("repRegName").trim(), phone=getVal("repRegPhone").trim(), pin=getVal("repRegPin").trim();
  if(!name||!validPhone(phone)||pin.length<4){ setText("repRegMsg","নাম, সঠিক মোবাইল, ৪ সংখ্যার PIN দিন"); return; }
  const reps=DB.getReps();
  if(reps.some(r=>cleanPhone(r.phone)===cleanPhone(phone))){ setText("repRegMsg","❌ এই নম্বরে আগেই নিবন্ধন আছে"); return; }
  reps.push({id:Date.now(), name, phone:cleanPhone(phone), district:getVal("repRegDist"), upazila:getVal("repRegUpa"), market:getVal("repRegMarket").trim(), address:getVal("repRegAddr").trim(), nid:getVal("repRegNid").trim(), pin, img:pendingRepImgData, status:"অনুমোদনের অপেক্ষায়"});
  DB.saveReps(reps); pendingRepImgData=""; setText("repRegMsg","✅ আবেদন জমা হয়েছে! অ্যাডমিন অনুমোদন দিলে লগইন করতে পারবেন"); ["repRegName","repRegPhone","repRegPin","repRegMarket","repRegAddr","repRegNid"].forEach(i=>setVal(i,""));
});
onClick("repLoginBtn",()=>{
  const phone=cleanPhone(getVal("repLoginPhone").trim()), pin=getVal("repLoginPin").trim();
  const rep=DB.getReps().find(r=>cleanPhone(r.phone)===phone && r.pin===pin);
  if(!rep){ setText("repLoginMsg","❌ ভুল মোবাইল / PIN"); return; }
  if(rep.status!=="approved"){ setText("repLoginMsg","⏳ অ্যাডমিন অনুমোদনের অপেক্ষায়"); return; }
  currentRepSession=rep; setHidden("repLoginBox",true); setHidden("repWorkspace",false); setText("repLoginMsg","✅ লগইন সফল"); renderRepWorkspace();
});
onClick("repLogoutBtn",()=>{ currentRepSession=null; setHidden("repWorkspace",true); setHidden("repLoginBox",false); });
function renderRepWorkspace(){
  if(!currentRepSession) return;
  setText("repWelcomeText",`👋 ${currentRepSession.name} — ${currentRepSession.upazila}`);
  const orders=DB.getOrders().filter(o=>o.assignedRepId==currentRepSession.id);
  const box=getEl("repOrdersList"); if(box) box.innerHTML=!orders.length?`<p class="muted-text">আপনাকে কোনো অর্ডার দেওয়া হয়নি।</p>`:orders.map(o=>`<div class="item-row-card"><p><b>${esc(o.orderNo)}</b> — ${esc(o.customerName)} (${esc(o.phone)}) <span class="status-pill">${esc(o.status)}</span></p><p>${o.isCustomText?esc(o.customText):o.items.map(i=>`${esc(i.name)} (${esc(i.qtyText)})`).join(", ")}</p><p>ঠিকানা: ${esc(o.address.details)}, ${esc(o.address.upazila)} • ডেলিভারি: ${esc(o.deliveryTime)}</p>${buildBillBreakdownHTML(o)}<div class="btn-row"><button type="button" class="btn-outline-sm" data-rep-chat="${esc(o.orderNo)}">💬 চ্যাট</button><a class="btn-outline-sm" href="tel:${esc(o.phone)}">📞 গ্রাহক</a></div></div>`).join("");
  box?.querySelectorAll("[data-rep-chat]").forEach(b=>b.onclick=()=>openOrderChat(b.dataset.repChat,"rep"));
  // রিপ্রেজেন্টেটিভের নিজের পণ্য / দাম - Admin অনুমোদন ছাড়া লাইভ হবে না, শুধু প্রস্তাব
  const myBox=getEl("repMyProductsList"); if(myBox){ const mine=products.filter(p=>p.repId==currentRepSession.id); myBox.innerHTML=!mine.length?`<p class="muted-text">আপনার কোনো পণ্য নেই।</p>`:mine.map(p=>`<div class="item-row-card"><b>${esc(p.name)}</b> — ${money(p.price)} / ${esc(p.unit)} <span class="status-pill">${p.repApproved?"✅ লাইভ":"⏳ অনুমোদনের অপেক্ষায়"}</span></div>`).join(""); }
}
onClick("repAddProdBtn",()=>{
  if(!currentRepSession){ alert("আগে লগইন করুন"); return; }
  const name=getVal("repProdName").trim(), price=Number(getVal("repProdPrice"))||0; if(!name||!price){ alert("পণ্য ও দাম দিন"); return; }
  products.push({id:Date.now(), name, cat:getVal("repProdCat")||"অন্যান্য", cost:0, price, unit:getVal("repProdUnit")||"কেজি", kgPerUnit:1, emoji:"🛒", img:"", note:"প্রতিনিধির পণ্য", negotiable:false, repId:currentRepSession.id, repApproved:false});
  DB.saveProducts(products); ["repProdName","repProdPrice"].forEach(i=>setVal(i,"")); renderRepWorkspace(); alert("✅ পণ্য প্রস্তাব পাঠানো হয়েছে - অ্যাডমিন অনুমোদন দিলে লাইভ হবে");
});

// ===== HR - একটাই চেইন: HR → Admin → Co-founder → CEO → Accounts → রশিদ =====
function sendApproval(payload){
  // payload: {kind: 'leave'|'salary'|'incentive'|'bonus', empId, empName, month, amount, details}
  const q=DB.get("tb_approval_v3",[]);
  const item={id:makeId("APPR"), ...payload, stage:"admin", status:"Admin যাচাইয়ের অপেক্ষায়", date:todayISO(), createdAt:new Date().toISOString(), history:[{stage:"hr", at:todayISO(), note:"HR থেকে পাঠানো"}]};
  q.unshift(item); DB.set("tb_approval_v3",q);
  return item;
}
function renderAdminApprovalQueues(){
  const box=getEl("adminApprovalList"); if(!box) return;
  const q=DB.get("tb_approval_v3",[]).filter(x=>x.stage==="admin");
  box.innerHTML=!q.length?`<p class="muted-text">Admin যাচাইয়ের অপেক্ষায় কিছু নেই।</p>`:q.map(x=>`<div class="item-row-card"><div><b>${esc(x.kind)} — ${esc(x.empName)}</b> (${esc(x.month||"")})<br><small>${esc(x.details||"")} • টাকা: ${money(x.amount)}</small></div><div class="btn-row"><button type="button" class="btn-primary-sm" data-appr-ok="${x.id}">✅ যাচাই → Co-founder</button><button type="button" class="btn-danger-sm" data-appr-no="${x.id}">❌ বাতিল</button></div></div>`).join("");
  box.querySelectorAll("[data-appr-ok]").forEach(b=>b.onclick=()=>{ const l=DB.get("tb_approval_v3",[]), x=l.find(v=>v.id===b.dataset.apprOk); if(!x) return; x.stage="cofounder"; x.status="Co-founder অনুমোদনের অপেক্ষায়"; x.history.push({stage:"admin",at:todayISO(),note:"Admin যাচাই করেছেন"}); DB.set("tb_approval_v3",l); renderAdminApprovalQueues(); alert("✅ Co-founder এর কাছে পাঠানো হয়েছে"); });
  box.querySelectorAll("[data-appr-no]").forEach(b=>b.onclick=()=>{ const l=DB.get("tb_approval_v3",[]), x=l.find(v=>v.id===b.dataset.apprNo); if(!x) return; x.stage="rejected"; x.status="বাতিল (Admin)"; DB.set("tb_approval_v3",l); renderAdminApprovalQueues(); });
}
function renderCofounderQueue(){
  const box=getEl("cofounderApprovalList"); if(!box) return;
  const q=DB.get("tb_approval_v3",[]).filter(x=>x.stage==="cofounder");
  box.innerHTML=!q.length?`<p class="muted-text">Co-founder অনুমোদনের অপেক্ষায় কিছু নেই।</p>`:q.map(x=>`<div class="item-row-card"><div><b>${esc(x.kind)} — ${esc(x.empName)}</b> • ${money(x.amount)}<br><small>${esc(x.details||"")}</small></div><div class="btn-row"><button type="button" class="btn-primary-sm" data-co-ok="${x.id}">✅ অনুমোদন → CEO</button><button type="button" class="btn-danger-sm" data-co-no="${x.id}">❌ বাতিল</button></div></div>`).join("");
  box.querySelectorAll("[data-co-ok]").forEach(b=>b.onclick=()=>{ const l=DB.get("tb_approval_v3",[]), x=l.find(v=>v.id===b.dataset.coOk); if(!x) return; x.stage="ceo"; x.status="CEO (সুমাইয়া) অনুমোদনের অপেক্ষায়"; x.history.push({stage:"cofounder",at:todayISO(),note:"Co-founder অনুমোদন করেছেন"}); DB.set("tb_approval_v3",l); renderCofounderQueue(); alert("✅ CEO এর কাছে পাঠানো হয়েছে"); });
  box.querySelectorAll("[data-co-no]").forEach(b=>b.onclick=()=>{ const l=DB.get("tb_approval_v3",[]), x=l.find(v=>v.id===b.dataset.coNo); if(!x) return; x.stage="rejected"; x.status="বাতিল (Co-founder)"; DB.set("tb_approval_v3",l); renderCofounderQueue(); });
}
function renderCEOQueue(){
  const box=getEl("ceoApprovalList"); if(!box) return;
  const q=DB.get("tb_approval_v3",[]).filter(x=>x.stage==="ceo");
  box.innerHTML=!q.length?`<p class="muted-text">CEO অনুমোদনের অপেক্ষায় কিছু নেই।</p>`:q.map(x=>`<div class="item-row-card"><div><b>${esc(x.kind)} — ${esc(x.empName)}</b> • ${money(x.amount)}<br><small>${esc(x.details||"")}</small></div><div class="btn-row"><button type="button" class="btn-primary-sm" data-ceo-ok="${x.id}">✅ অনুমোদন → Accounts</button><button type="button" class="btn-danger-sm" data-ceo-no="${x.id}">❌ বাতিল</button></div></div>`).join("");
  box.querySelectorAll("[data-ceo-ok]").forEach(b=>b.onclick=()=>{ const l=DB.get("tb_approval_v3",[]), x=l.find(v=>v.id===b.dataset.ceoOk); if(!x) return; x.stage="accounts"; x.status="Accounts পেমেন্টের অপেক্ষায়"; x.history.push({stage:"ceo",at:todayISO(),note:"CEO সুমাইয়া অনুমোদন করেছেন"}); DB.set("tb_approval_v3",l); renderCEOQueue(); alert("✅ Accounts এ পাঠানো হয়েছে"); });
  box.querySelectorAll("[data-ceo-no]").forEach(b=>b.onclick=()=>{ const l=DB.get("tb_approval_v3",[]), x=l.find(v=>v.id===b.dataset.ceoNo); if(!x) return; x.stage="rejected"; x.status="বাতিল (CEO)"; DB.set("tb_approval_v3",l); renderCEOQueue(); });
}
function renderAccountsQueue(){
  const box=getEl("accountsPayList"); if(!box) return;
  const q=DB.get("tb_approval_v3",[]).filter(x=>x.stage==="accounts");
  box.innerHTML=!q.length?`<p class="muted-text">Accounts পেমেন্টের অপেক্ষায় কিছু নেই।</p>`:q.map(x=>`<div class="item-row-card"><div><b>${esc(x.kind)} — ${esc(x.empName)}</b> • ${money(x.amount)}<br><small>${esc(x.details||"")} • CEO অনুমোদিত</small></div><div class="btn-row"><button type="button" class="btn-primary-sm" data-acc-pay="${x.id}">💰 পেমেন্ট সম্পন্ন + রশিদ</button></div></div>`).join("");
  box.querySelectorAll("[data-acc-pay]").forEach(b=>b.onclick=()=>{
    const l=DB.get("tb_approval_v3",[]), x=l.find(v=>v.id===b.dataset.accPay); if(!x) return;
    x.stage="done"; x.status="পরিশোধিত + রশিদ দেওয়া হয়েছে"; x.history.push({stage:"accounts",at:todayISO(),note:"Accounts পেমেন্ট করেছেন"}); DB.set("tb_approval_v3",l);
    // Payroll / Ledger এ তোলা
    const pay=DB.getPayroll(); pay.unshift({id:Date.now(), empId:x.empId, empName:x.empName, month:x.month||thisMonthISO(), kind:x.kind, amount:Number(x.amount), status:"পরিশোধিত", date:todayISO()}); DB.savePayroll(pay);
    const led=DB.getLedger(); led.unshift({id:Date.now(),date:todayISO(),type:x.kind==="leave"?"ছুটির বেতন":x.kind,desc:`${x.empName} - ${x.kind} (${x.month||""})`,income:0,expense:Number(x.amount),cost:0,profit:-Number(x.amount)}); DB.saveLedger(led);
    renderAccountsQueue(); renderAdminLedger();
    const w=window.open("","_blank"); w.document.write(`<html><head><title>রশিদ ${x.id}</title><style>body{font-family:sans-serif;padding:20px}</style></head><body><h2>টাটকা বাজার - পেমেন্ট রশিদ</h2><p>${x.empName}<br>${x.kind} — ${x.month||""}<br>টাকা: ${money(x.amount)}<br>অনুমোদন: HR → Admin → Co-founder → CEO সুমাইয়া → Accounts</p><p>গ্রহণকারীর স্বাক্ষর: ___________</p></body></html>`);
  });
}
function renderHRStaff(){
  const box=getEl("hrStaffList"); if(!box) return; const emps=DB.getEmployees();
  box.innerHTML=!emps.length?`<p class="muted-text">কোনো স্টাফ নেই।</p>`:emps.map(e=>`<div class="item-row-card"><div><b>${esc(e.name)}</b> — ${esc(e.role)} (${esc(e.empId)})<br><small>${esc(e.phone)} • বেসিক: ${money(e.basic)} + ভাতা: ${money(e.allowance)} • যোগদান: ${esc(e.joinDate)}</small></div><div class="btn-row"><button type="button" class="btn-outline-sm" data-hr-edit="${e.id}">✏️ এডিট</button><button type="button" class="btn-danger-sm" data-hr-del="${e.id}">🗑️ ডিলেট</button><button type="button" class="btn-primary-sm" data-hr-pay="${e.id}">💰 বেতন / ইনসেনটিভ পাঠান</button></div></div>`).join("");
  box.querySelectorAll("[data-hr-edit]").forEach(b=>b.onclick=()=>{ if(!canEditStaff()){ alert("শুধু HR এডিট করতে পারবে"); return; } const e=DB.getEmployees().find(x=>x.id==b.dataset.hrEdit); if(!e) return; editingEmpId=e.id; setVal("hrEmpName",e.name); setVal("hrEmpRole",e.role); setVal("hrEmpPhone",e.phone); setVal("hrEmpBasic",e.basic); setVal("hrEmpAllowance",e.allowance); setVal("hrEmpJoin",e.joinDate); getEl("hrEmpForm")?.scrollIntoView({behavior:"smooth"}); });
  box.querySelectorAll("[data-hr-del]").forEach(b=>b.onclick=()=>{ if(!canEditStaff()){ alert("শুধু HR ডিলেট করতে পারবে"); return; } if(!confirm("স্টাফ ডিলেট করবেন?")) return; DB.saveEmployees(DB.getEmployees().filter(x=>x.id!=b.dataset.hrDel)); renderHRStaff(); });
  box.querySelectorAll("[data-hr-pay]").forEach(b=>b.onclick=()=>{ payingEmpId=Number(b.dataset.hrPay); setHidden("hrPayBox",false); const e=DB.getEmployees().find(x=>x.id===payingEmpId); if(e) setText("hrPayTitle",`💰 ${e.name} — বেতন / ইনসেনটিভ`); });
}
onClick("hrSaveEmpBtn",()=>{
  if(!canEditStaff()){ alert("শুধু HR এডিট করতে পারবে"); return; }
  const name=getVal("hrEmpName").trim(), role=getVal("hrEmpRole").trim(), phone=getVal("hrEmpPhone").trim();
  if(!name||!role||!validPhone(phone)){ alert("নাম, পদ, সঠিক মোবাইল দিন"); return; }
  const data={name, role, phone:cleanPhone(phone), basic:Number(getVal("hrEmpBasic"))||0, allowance:Number(getVal("hrEmpAllowance"))||0, joinDate:getVal("hrEmpJoin")||todayISO(), status:"সক্রিয়"};
  let emps=DB.getEmployees();
  if(editingEmpId){ emps=emps.map(e=>e.id===editingEmpId?{...e,...data}:e); editingEmpId=null; } else emps.push({id:Date.now(), empId:"EMP-"+(100+emps.length+1), ...data});
  DB.saveEmployees(emps); ["hrEmpName","hrEmpRole","hrEmpPhone","hrEmpBasic","hrEmpAllowance"].forEach(i=>setVal(i,"")); renderHRStaff(); alert("✅ স্টাফ সংরক্ষিত");
});
// HR - ছুটি: প্রথম শুক্রবার কোম্পানি ছুটি + মাসে ১ দিন ব্যক্তিগত, সর্বোচ্চ ১২ দিন জমা, না নিলে টাকা
onClick("hrLeaveSendBtn",()=>{
  if(!payingEmpId && !getVal("hrLeaveEmp")){ alert("আগে স্টাফ নির্বাচন করুন (বেতন / ইনসেনটিভ বাটন)"); return; }
  const emps=DB.getEmployees(); const emp=emps.find(x=>x.id===payingEmpId) || emps[0]; if(!emp) return;
  const days=Number(getVal("hrLeaveDays"))||1, reason=getVal("hrLeaveReason").trim()||"ব্যক্তিগত ছুটি", date=getVal("hrLeaveDate")||todayISO();
  sendApproval({kind:"leave", empId:emp.id, empName:emp.name, month:date.slice(0,7), amount:0, details:`${days} দিন ছুটি — ${reason} — তারিখ: ${date} (নিয়ম: মাসে ১ দিন, সর্বোচ্চ ১২ দিন জমা, না নিলে জানুয়ারি বেতনের সাথে টাকা)`});
  setText("hrLeaveMsg","✅ ছুটির আবেদন Admin যাচাইয়ে পাঠানো হয়েছে"); ["hrLeaveDays","hrLeaveReason"].forEach(i=>setVal(i,""));
});
// HR - বেতন / ইনসেনটিভ / বোনাস - একবারই পাঠাবে
onClick("hrPaySendBtn",()=>{
  const emp=DB.getEmployees().find(x=>x.id===payingEmpId); if(!emp){ alert("আগে স্টাফ নির্বাচন করুন"); return; }
  const kind=getVal("hrPayKind")||"salary", month=getVal("hrPayMonth")||thisMonthISO();
  let amount=0, details="";
  if(kind==="salary"){ amount=Number(emp.basic)+Number(emp.allowance); details=`মাসিক বেতন — বেসিক ${money(emp.basic)} + ভাতা ${money(emp.allowance)}`; }
  else if(kind==="incentive"){ const sales=Number(getVal("hrIncSales"))||0, del=Number(getVal("hrIncDelivery"))||0, nc=Number(getVal("hrIncNewCust"))||0; const profit=Math.round(sales*0.10); amount=Math.round(profit*0.05); details=`ইনসেনটিভ ৫% — বিক্রি ${money(sales)} + ডেলিভারি ${del}টি + নতুন গ্রাহক ${nc}জন → লাভের অংশ ${money(profit)} এর ৫%`; }
  else if(kind==="bonus"){ amount=Number(getVal("hrBonusAmount"))||0; details=`বোনাস — ${getVal("hrBonusReason").trim()||"বোনাস"}`; }
  if(amount<=0 && kind!=="salary"){ alert("টাকার পরিমাণ দিন"); return; }
  sendApproval({kind, empId:emp.id, empName:emp.name, month, amount, details});
  setText("hrPayMsg",`✅ ${kind} — ${money(amount)} Admin যাচাইয়ে পাঠানো হয়েছে`); setHidden("hrPayBox",true);
});
function renderSelfAttendanceList(){
  const box=getEl("selfAttendanceList"); if(!box) return; const att=DB.getAttendance();
  box.innerHTML=!att.length?`<p class="muted-text">কোনো হাজিরা নেই।</p>`:att.slice(0,20).map(a=>`<div class="item-row-card"><b>${esc(a.empName||"স্টাফ")}</b> — ${esc(a.date)} ${esc(a.time||"")} • ${esc(a.type||"হাজিরা")}</div>`).join("");
}
onClick("selfCheckInBtn",()=>{ const att=DB.getAttendance(); att.unshift({id:Date.now(), empName:"আমি", date:todayISO(), time:nowTimeHM(), type:"চেক-ইন"}); DB.saveAttendance(att); renderSelfAttendanceList(); alert("✅ চেক-ইন হয়েছে"); });
onClick("selfCheckOutBtn",()=>{ const att=DB.getAttendance(); att.unshift({id:Date.now(), empName:"আমি", date:todayISO(), time:nowTimeHM(), type:"চেক-আউট"}); DB.saveAttendance(att); renderSelfAttendanceList(); alert("✅ চেক-আউট হয়েছে"); });

// ===== LOGIN - HR / Accounts / Co-founder / CEO - একটাই PIN সিস্টেম (1234 ডেভ) =====
function doRoleLogin(role, pinInputId, msgId, onOk){
  const pin=getVal(pinInputId).trim();
  if(pin!=="1234"){ setText(msgId,"❌ ভুল PIN (ডেভ PIN: 1234)"); return; }
  if(role==="hr") hrLoggedIn=true; if(role==="accounts") accountsLoggedIn=true; if(role==="cofounder") cofounderLoggedIn=true; if(role==="ceo") ceoLoggedIn=true;
  setText(msgId,"✅ লগইন সফল"); onOk&&onOk();
}
onClick("hrLoginBtn",()=>doRoleLogin("hr","hrPinInput","hrLoginMsg",()=>{ setHidden("hrLoginBox",true); setHidden("hrPanel",false); renderHRStaff(); renderSelfAttendanceList(); }));
onClick("hrLogoutBtn",()=>{ hrLoggedIn=false; setHidden("hrPanel",true); setHidden("hrLoginBox",false); });
onClick("accountsLoginBtn",()=>doRoleLogin("accounts","accountsPinInput","accountsLoginMsg",()=>{ setHidden("accountsLoginBox",true); setHidden("accountsPanel",false); renderAccountsQueue(); renderAdminLedger(); }));
onClick("accountsLogoutBtn",()=>{ accountsLoggedIn=false; setHidden("accountsPanel",true); setHidden("accountsLoginBox",false); });
onClick("cofounderLoginBtn",()=>doRoleLogin("cofounder","cofounderPinInput","cofounderLoginMsg",()=>{ setHidden("cofounderLoginBox",true); setHidden("cofounderPanel",false); renderCofounderQueue(); }));
onClick("cofounderLogoutBtn",()=>{ cofounderLoggedIn=false; setHidden("cofounderPanel",true); setHidden("cofounderLoginBox",false); });
onClick("ceoLoginBtn",()=>doRoleLogin("ceo","ceoPinInput","ceoLoginMsg",()=>{ setHidden("ceoLoginBox",true); setHidden("ceoPanel",false); renderCEOQueue(); }));
onClick("ceoLogoutBtn",()=>{ ceoLoggedIn=false; setHidden("ceoPanel",true); setHidden("ceoLoginBox",false); });

// ===== OWNER WITHDRAWAL - বেতন না, আলাদা =====
onClick("ownerWithdrawBtn",()=>{
  const who=getVal("ownerWithdrawWho")||"Founder", amount=Number(getVal("ownerWithdrawAmount"))||0, note=getVal("ownerWithdrawNote").trim();
  if(amount<=0){ alert("টাকা দিন"); return; }
  const led=DB.getLedger(); led.unshift({id:Date.now(),date:todayISO(),type:"মালিক উত্তোলন",desc:`${who} — ${note||"উত্তোলন"} (বেতন নয়)`,income:0,expense:amount,cost:0,profit:-amount}); DB.saveLedger(led);
  setVal("ownerWithdrawAmount",""); setVal("ownerWithdrawNote",""); renderAdminLedger(); alert("✅ মালিক উত্তোলন হিসাব হয়েছে");
});

// ===== SETTINGS =====
onClick("saveSettingsBtn",()=>{
  settings={...settings, serviceCharge:Number(getVal("setServiceCharge"))||25, bkashMerchant:getVal("setBkash").trim()||settings.bkashMerchant, nagadNo:getVal("setNagad").trim()||settings.nagadNo, rocketNo:getVal("setRocket").trim()||settings.rocketNo, welcomeBonus:Number(getVal("setWelcomeBonus"))||0, cashbackPct:Number(getVal("setCashback"))||0, checkoutPreviewDiscountType:getVal("setDiscType")||"none", checkoutPreviewDiscountValue:Number(getVal("setDiscValue"))||0, tickerActive:!!getEl("setTickerActive")?.checked, tickerText:getVal("setTickerText").trim()||settings.tickerText };
  DB.saveSettings(settings); renderJobTicker(); updateCartUI(); alert("✅ সেটিংস সংরক্ষিত");
});
function fillSettingsForm(){ setVal("setServiceCharge",settings.serviceCharge); setVal("setBkash",settings.bkashMerchant); setVal("setNagad",settings.nagadNo); setVal("setRocket",settings.rocketNo); setVal("setWelcomeBonus",settings.welcomeBonus); setVal("setCashback",settings.cashbackPct); setVal("setDiscType",settings.checkoutPreviewDiscountType); setVal("setDiscValue",settings.checkoutPreviewDiscountValue); const t=getEl("setTickerActive"); if(t) t.checked=!!settings.tickerActive; setVal("setTickerText",settings.tickerText); }

// ===== INIT =====
function initApp(){
  renderJobTicker(); renderCategoryChipsAndSelects(); drawProducts(); updateLocationBadges(); updateCartUI(); renderCustomerAccount(); renderCustomPolicies(); fillSettingsForm();
  // Firebase live sync - টাইপ করার সময় রি-রেন্ডার করবে না
  onSnapshot(fsDocRef,(snap)=>{ if(!snap.exists()) return; const data=snap.data(); if(!data) return; _applying=true; try{ Object.entries(data).forEach(([k,v])=>{ try{ localStorage.setItem(k,JSON.stringify(v)); }catch{} }); categories=DB.getCats(); products=DB.getProducts(); settings=DB.getSettings(); if(canRender() && !adminLoggedIn && !currentRepSession){ drawProducts(); updateCartUI(); } }finally{ _applying=false; } },()=>{});
  // ১০ সেকেন্ড পর পর নয় - শুধু প্রয়োজনে
  setInterval(()=>{ if(canRender()){ if(getEl("shopView")?.classList.contains("show")) updateCartUI(); } },15000);
  console.log("Tatka Bazar v50 clean loaded - Firebase connected");
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",initApp); else initApp();
// ===== TATKA BAZAR - CLEANED app.js v50 - PART 3/3 (LAST) =====
// পার্ট ২ এর নিচে বসাবে - এরপর ফাইল শেষ

// ===== LOCATIONS.JS এর সাথে মিল =====
// locations.js এ থাকতে হবে: locationData, areaData, getWardAndVillagesForArea
// না থাকলে অ্যাপ ভাঙবে না - নিচের fallback চলবে
if(typeof locationData==="undefined"){
  var locationData={"যশোর":["কেশবপুর","যশোর সদর","মনিরামপুর","অভয়নগর","বাঘারপাড়া","চৌগাছা","ঝিকরগাছা","শার্শা"],"খুলনা":["খুলনা সদর","ডুমুরিয়া","পাইকগাছা","দাকোপ","বটিয়াঘাটা","ফুলতলা","রূপসা","তেরখাদা","কয়রা"],"সাতক্ষীরা":["সাতক্ষীরা সদর","তালা","কলারোয়া","আশাশুনি","দেবহাটা","কালিগঞ্জ","শ্যামনগর"]};
}
if(typeof areaData==="undefined"){
  var areaData={"কেশবপুর":{"ইউনিয়ন":["কেশবপুর","মজিদপুর","সাগরদাঁড়ী","ত্রিমোহিনী","সাতবাড়িয়া","পাঁজিয়া","সুফলাকাটি","গৌরীঘোনা","মঙ্গলকোট","বিদ্যানন্দকাটি","হাসানপুর"],"পৌরসভা":["কেশবপুর পৌরসভা"]},"যশোর সদর":{"ইউনিয়ন":["চাঁচড়া","উপশহর","আরবপুর"],"পৌরসভা":["যশোর পৌরসভা"]}};
}
if(typeof getWardAndVillagesForArea!=="function"){
  var getWardAndVillagesForArea=function(areaName,upazilaName){
    // locations.js এ আসল তালিকা থাকলে সেটাই চলবে, এটা শুধু fallback
    return {wards:["১ নং ওয়ার্ড","২ নং ওয়ার্ড","৩ নং ওয়ার্ড","৪ নং ওয়ার্ড","৫ নং ওয়ার্ড","৬ নং ওয়ার্ড","৭ নং ওয়ার্ড","৮ নং ওয়ার্ড","৯ নং ওয়ার্ড"], villages:[]};
  };
}

// ===== বাকি ছোট ফাংশন - ডিলেট করিনি =====
function renderAdminAllSafe(){ try{ if(adminLoggedIn) renderAdminAll(); }catch(e){ console.log("admin render:",e); } }

// গ্রাহকের অর্ডার হিস্ট্রি - আমার অর্ডার ট্যাবে আবার আঁকা
function refreshMyViews(){ try{ if(getEl("ordersView")?.classList.contains("show")){ renderMyOrders(); renderMyComplaints(); } if(getEl("accountView")?.classList.contains("show")) renderCustomerAccount(); }catch(e){} }

// পোর্টাল খুললে যার লগইন আছে তার প্যানেল দেখাবে
function renderPortalOnOpen(){
  renderSelfAttendanceList();
  if(adminLoggedIn) renderAdminAll();
  if(currentRepSession) renderRepWorkspace();
  if(hrLoggedIn) renderHRStaff();
  if(cofounderLoggedIn) renderCofounderQueue();
  if(ceoLoggedIn) renderCEOQueue();
  if(accountsLoggedIn){ renderAccountsQueue(); renderAdminLedger(); }
}

// অ্যাডমিন - রিপ্রেজেন্টেটিভের পণ্য অনুমোদন
function renderRepProductApprovals(){
  const box=getEl("repProdApprovalList"); if(!box) return;
  const pending=products.filter(p=>p.repId && !p.repApproved);
  box.innerHTML=!pending.length?`<p class="muted-text">অনুমোদনের অপেক্ষায় কোনো প্রতিনিধির পণ্য নেই।</p>`:pending.map(p=>`<div class="item-row-card"><div><b>${esc(p.name)}</b> — ${money(p.price)} / ${esc(p.unit)}<br><small>প্রতিনিধি ID: ${p.repId}</small></div><div class="btn-row"><button type="button" class="btn-primary-sm" data-rep-prod-ok="${p.id}">✅ লাইভ করুন</button><button type="button" class="btn-danger-sm" data-rep-prod-no="${p.id}">❌ বাতিল</button></div></div>`).join("");
  box.querySelectorAll("[data-rep-prod-ok]").forEach(b=>b.onclick=()=>{ products=products.map(p=>p.id==b.dataset.repProdOk?{...p,repApproved:true}:p); DB.saveProducts(products); drawProducts(); renderRepProductApprovals(); alert("✅ পণ্য লাইভ হয়েছে"); });
  box.querySelectorAll("[data-rep-prod-no]").forEach(b=>b.onclick=()=>{ if(!confirm("বাতিল করবেন?")) return; products=products.filter(p=>p.id!=b.dataset.repProdNo); DB.saveProducts(products); renderRepProductApprovals(); });
}

// অ্যাডমিন - আজকের হিসাব সারাংশ (ড্যাশবোর্ড)
function renderTodaySummary(){
  const box=getEl("todaySummaryBox"); if(!box) return;
  const led=DB.getLedger().filter(x=>x.date===todayISO());
  const inc=led.reduce((s,x)=>s+Number(x.income||0),0), exp=led.reduce((s,x)=>s+Number(x.expense||0),0), cost=led.reduce((s,x)=>s+Number(x.cost||0),0);
  const orders=DB.getOrders().filter(o=>o.date===todayISO());
  box.innerHTML=`<div class="item-row-card"><b>📊 আজ (${todayISO()})</b><br>অর্ডার: <b>${toBnDigits(orders.length)}টি</b> • আয়: <b>${money(inc)}</b> • খরচ: <b>${money(exp)}</b> • পণ্য খরচ: <b>${money(cost)}</b> • লাভ: <b>${money(inc-exp-cost)}</b></div>`;
}

// সার্চ / ফিল্টার - অ্যাডমিন অর্ডার খোঁজা
function filterAdminOrders(q){
  const box=getEl("adminOrdersList"); if(!box) return;
  const qq=(q||"").trim().toLowerCase(); if(!qq){ renderAdminOrders(); return; }
  const orders=DB.getOrders().filter(o=>(o.orderNo||"").toLowerCase().includes(qq)||(o.customerName||"").toLowerCase().includes(qq)||(o.phone||"").includes(qq));
  box.innerHTML=!orders.length?`<p class="muted-text">কিছু পাওয়া যায়নি।</p>`:orders.map(o=>`<div class="item-row-card"><b>${esc(o.orderNo)}</b> — ${esc(o.customerName)} (${esc(o.phone)}) — ${esc(o.status)}<br>${buildBillBreakdownHTML(o)}</div>`).join("");
}
onInput("adminOrderSearch",function(){ filterAdminOrders(this.value); });

// ওয়ালেট ব্যালেন্স সব জায়গায় আপডেট
function syncWalletUI(){ const c=DB.getCustomer(); if(c) setText("headerUserLabel",`${c.name.split(" ")[0]} (${money(c.walletBalance||0)})`); }

// পুরনো v22-v27 প্যাচ ফাংশনগুলো আর দরকার নেই - একটাই চেইন এখন
// hrPayConfirm / leaveSave / incCalc - সব এখন sendApproval() দিয়ে যায়
// ডাবল onClick বাদ দেওয়া হয়েছে, তাই এক ক্লিকে একবারই যাবে

// ===== FINAL CHECK - ফাইল শেষে একবার =====
try{
  renderPortalOnOpen();
  renderRepProductApprovals();
  renderTodaySummary();
  syncWalletUI();
  console.log("Tatka Bazar v50 - PART 3 loaded - all parts complete");
}catch(e){ console.log("part3 init:",e); }

// ===== END OF app.js v50 CLEANED - 3 PARTS COMPLETE =====

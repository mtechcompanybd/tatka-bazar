ensureCompanyBankSeeded();

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getFirestore, doc, setDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";
const firebaseConfig={apiKey:"AIzaSyArsxDdXJHuxvs7ggIXsGkoSYFW0y1L4V8",authDomain:"tatka-bazar-b5ed0.firebaseapp.com",projectId:"tatka-bazar-b5ed0",storageBucket:"tatka-bazar-b5ed0.firebasestorage.app",messagingSenderId:"1057084578664",appId:"1:1057084578664:web:544ea9e914afcbbd7694dd",measurementId:"G-9L922KXN03"};
const app=initializeApp(firebaseConfig); const db=getFirestore(app); const fsDocRef=doc(db,"tatka_bazar_v3","main_state"); let _applying=false;
if("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});
function toEnDigits(s){const b="০১২৩৪৫৬৭৮৯";return String(s??"").replace(/[০-৯]/g,d=>b.indexOf(d));}
function toBnDigits(s){const b="০১২৩৪৫৬৭৮৯";return String(s??"").replace(/\d/g,d=>b[d]);}
function normBn(s){return String(s??"").normalize("NFC").replace(/য\u09BC/g,"য়").trim();}
function money(n){return "৳"+Number(n||0).toLocaleString("bn-BD");}
function weightBn(w){return toBnDigits(Number(w||0).toFixed(2))+" কেজি";}
function distBn(d){return toBnDigits(Number(d||0).toFixed(1))+" কিমি";}
function getEl(id){return document.getElementById(id);} function onClick(id,fn){const e=getEl(id); if(e) e.onclick=fn;} function onChange(id,fn){const e=getEl(id); if(e) e.onchange=fn;} function onInput(id,fn){const e=getEl(id); if(e) e.oninput=fn;} function setVal(id,v){const e=getEl(id); if(e) e.value=v??"";} function getVal(id){const e=getEl(id); return e?String(e.value??""):"";} function setText(id,t){const e=getEl(id); if(e) e.textContent=t??"";} function setHtml(id,h){const e=getEl(id); if(e) e.innerHTML=h??"";} function setHidden(id,h){const e=getEl(id); if(e) e.hidden=!!h;} function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));} function isSafeImg(s){return typeof s==="string"&&(/^https?:\/\//i.test(s)||/^data:image\//i.test(s));} function cleanPhone(p){return toEnDigits(p).replace(/[\s-]/g,"");} function validPhone(p){return /^(?:\+?88)?01[3-9]\d{8}$/.test(cleanPhone(p));} function makeId(pre){return pre+"-"+Date.now().toString().slice(-7);} function todayISO(){return new Date().toISOString().slice(0,10);} function thisMonthISO(){return new Date().toISOString().slice(0,7);} function nowTimeHM(){const d=new Date(); return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");}
const DISPATCH_ZERO_POINT={lat:22.8535,lng:89.2205};
const WARD_VILLAGE_DISTANCES={"১ নং ওয়ার্ড":1.0,"২ নং ওয়ার্ড":1.8,"৩ নং ওয়ার্ড":2.5,"৪ নং ওয়ার্ড":3.2,"৫ নং ওয়ার্ড":4.5,"৬ নং ওয়ার্ড":6.0,"৭ নং ওয়ার্ড":7.5,"৮ নং ওয়ার্ড":9.0,"৯ নং ওয়ার্ড":11.0,"মজিদপুর":5.2,"কায়েমখোলা":3.5,"সাগরদাঁড়ী":14.5};
function haversineKm(a,b,c,d){const R=6371,t=x=>x*Math.PI/180,dl=t(c-a),dn=t(d-b),q=Math.sin(dl/2)**2+Math.cos(t(a))*Math.cos(t(c))*Math.sin(dn/2)**2; return Number((R*2*Math.atan2(Math.sqrt(q),Math.sqrt(1-q))).toFixed(1));}
const DEFAULT_CATEGORIES=[{id:"নিত্যপ্রয়োজনীয়",name:"নিত্যপ্রয়োজনীয়",emoji:"🍚"},{id:"তরকারি ও শাকসবজি",name:"তরকারি ও শাকসবজি",emoji:"🥬"},{id:"মাছ ও মাংস",name:"মাছ ও মাংস",emoji:"🐟"},{id:"মসলা",name:"মসলা",emoji:"🌶️"},{id:"কসমেটিক্স",name:"কসমেটিক্স",emoji:"🧴"},{id:"শিশুদের পণ্য",name:"শিশুদের পণ্য",emoji:"🍼"},{id:"অন্যান্য",name:"অন্যান্য",emoji:"🥚"}];
const DEFAULT_PRODUCTS=[{id:1,name:"মিনিকেট চাল",cat:"নিত্যপ্রয়োজনীয়",cost:66,price:72,unit:"কেজি",kgPerUnit:1,emoji:"🍚",img:"",note:"কেজি / গ্রামে অর্ডার করুন",negotiable:false},{id:2,name:"মসুর ডাল",cat:"নিত্যপ্রয়োজনীয়",cost:115,price:125,unit:"কেজি",kgPerUnit:1,emoji:"🫘",img:"",note:"",negotiable:false},{id:3,name:"সয়াবিন তেল",cat:"নিত্যপ্রয়োজনীয়",cost:162,price:170,unit:"লিটার",kgPerUnit:1,emoji:"🫗",img:"",note:"",negotiable:false},{id:4,name:"আলু",cat:"তরকারি ও শাকসবজি",cost:28,price:35,unit:"কেজি",kgPerUnit:1,emoji:"🥔",img:"",note:"",negotiable:false},{id:5,name:"টমেটো",cat:"তরকারি ও শাকসবজি",cost:48,price:60,unit:"কেজি",kgPerUnit:1,emoji:"🍅",img:"",note:"",negotiable:false},{id:6,name:"রুই মাছ",cat:"মাছ ও মাংস",cost:290,price:320,unit:"কেজি",kgPerUnit:1,emoji:"🐟",img:"",note:"",negotiable:false},{id:7,name:"ফার্মের ডিম",cat:"অন্যান্য",cost:43,price:48,unit:"হালি",kgPerUnit:.25,emoji:"🥚",img:"",note:"",negotiable:false},{id:8,name:"হলুদ গুঁড়া",cat:"মসলা",cost:230,price:260,unit:"কেজি",kgPerUnit:1,emoji:"🟡",img:"",note:"",negotiable:false}];
const DEFAULT_SETTINGS={serviceCharge:25,adminPin:"1234",lateTime:"09:30",bkashMerchant:"01911786336 (Merchant)",nagadNo:"01911786336",rocketNo:"019117863367 (Check Digit 7)",bankInfo:"Dutch-Bangla Bank PLC | হিসাবের নাম: Moral Tiles City | হিসাব নং: 1801100373127 | শাখা: Satkhira",welcomeBonus:0,cashbackPct:0,checkoutPreviewDiscountType:"none",checkoutPreviewDiscountValue:0,tickerActive:true,tickerText:"খুলনা বিভাগের প্রতিটি উপজেলা ও কাঁচাবাজারে বাজার প্রতিনিধি ও ডেলিভারি রাইডার নিয়োগ চলছে! আবেদন করতে এখানে ক্লিক করুন।"};
const DEFAULT_REPS=[{id:101,name:"রফিকুল ইসলাম (ডেমো)",phone:"01700000001",district:"যশোর",upazila:"কেশবপুর",market:"কেশবপুর কাঁচাবাজার",address:"পৌরসভা রোড",nid:"",pin:"1234",status:"approved"}];
const DEFAULT_BIZ=[{id:201,shop:"মায়ের দোয়া সবজি ঘর",owner:"আব্দুল করিম",category:"কাঁচাবাজার ও সবজি",district:"যশোর",upazila:"কেশবপুর",market:"কেশবপুর কাঁচাবাজার",addr:"সবজি পট্টি",phone:"01711000001"}];
const DEFAULT_EMPLOYEES=[{id:301,empId:"EMP-101",name:"সুমাইয়া আক্তার",role:"Founder & CEO",phone:"01912751495",basic:15000,allowance:3000,joinDate:"2026-01-01",status:"সক্রিয়"},{id:302,empId:"EMP-102",name:"মোঃ জিনারুল ইসলাম",role:"Co-Founder & COO",phone:"01911786336",basic:15000,allowance:3000,joinDate:"2026-01-01",status:"সক্রিয়"},{id:303,empId:"EMP-103",name:"শেখ মাহমুদ পারভেজ",role:"Delivery / Operations Manager",phone:"01912709914",basic:10000,allowance:2500,joinDate:"2026-01-01",status:"সক্রিয়"},{id:304,empId:"EMP-104",name:"হাসিবুর রহমান",role:"Accounts & Finance Executive",phone:"01309519775",basic:9000,allowance:1500,joinDate:"2026-01-01",status:"সক্রিয়"},{id:305,empId:"EMP-105",name:"Maria Sultana",role:"Digital Marketing & Sales",phone:"01910896121",basic:9000,allowance:1500,joinDate:"2026-01-01",status:"সক্রিয়"}];
const DB={get(k,fb){try{const r=localStorage.getItem(k); if(r){const p=JSON.parse(r); if(Array.isArray(p)&&p.length===0&&Array.isArray(fb)&&fb.length>0) return JSON.parse(JSON.stringify(fb)); return p;} return JSON.parse(JSON.stringify(fb));}catch{return JSON.parse(JSON.stringify(fb));}},set(k,v){localStorage.setItem(k,JSON.stringify(v)); if(!_applying){setDoc(fsDocRef,{[k]:v},{merge:true}).catch(()=>{});}},
getCats:()=>DB.get("tb_cats_v3",DEFAULT_CATEGORIES),saveCats:d=>DB.set("tb_cats_v3",d),getProducts:()=>DB.get("tb_products_v3",DEFAULT_PRODUCTS),saveProducts:d=>DB.set("tb_products_v3",d),getOrders:()=>DB.get("tb_orders_v3",[]),saveOrders:d=>DB.set("tb_orders_v3",d),getParcels:()=>DB.get("tb_parcels_v3",[]),saveParcels:d=>DB.set("tb_parcels_v3",d),getReps:()=>DB.get("tb_reps_v3",DEFAULT_REPS),saveReps:d=>DB.set("tb_reps_v3",d),getBiz:()=>DB.get("tb_biz_v3",DEFAULT_BIZ),saveBiz:d=>DB.set("tb_biz_v3",d),getLedger:()=>DB.get("tb_ledger_v3",[]),saveLedger:d=>DB.set("tb_ledger_v3",d),getEmployees:()=>DB.get("tb_hr_v3",DEFAULT_EMPLOYEES),saveEmployees:d=>DB.set("tb_hr_v3",d),getPayroll:()=>DB.get("tb_payroll_v3",[]),savePayroll:d=>DB.set("tb_payroll_v3",d),getAdjustments:()=>DB.get("tb_hr_adj_v3",[]),saveAdjustments:d=>DB.set("tb_hr_adj_v3",d),getAttendance:()=>DB.get("tb_att_v3",[]),saveAttendance:d=>DB.set("tb_att_v3",d),getJobApps:()=>DB.get("tb_jobs_v3",[]),saveJobApps:d=>DB.set("tb_jobs_v3",d),getComplaints:()=>DB.get("tb_cmp_v3",[]),saveComplaints:d=>DB.set("tb_cmp_v3",d),getTopups:()=>DB.get("tb_topups_v3",[]),saveTopups:d=>DB.set("tb_topups_v3",d),getPolicies:()=>DB.get("tb_policies_v3",[]),savePolicies:d=>DB.set("tb_policies_v3",d),getSettings:()=>({...DEFAULT_SETTINGS,...DB.get("tb_settings_v3",DEFAULT_SETTINGS)}),saveSettings:d=>DB.set("tb_settings_v3",d),getCustomer:()=>DB.get("tb_customer_v3",null),saveCustomer:d=>{DB.set("tb_customer_v3",d); try{if(d&&d.phone){const m=DB.get("tb_custaccounts_v3",{}); const ph=String(d.phone).replace(/\D/g,""); const prev=m[ph]||{}; m[ph]={...prev,...d,phone:ph,walletBalance:(d.walletBalance??prev.walletBalance??0),walletHistory:d.walletHistory||prev.walletHistory||[],pin:d.pin||prev.pin||"",updatedAt:new Date().toISOString()}; DB.set("tb_custaccounts_v3",m);}}catch{}},getCustAccounts:()=>DB.get("tb_custaccounts_v3",{}),saveCustAccounts:m=>DB.set("tb_custaccounts_v3",m),getLocation:()=>DB.get("tb_loc_v3",{division:"খুলনা",district:"যশোর",upazila:"কেশবপুর",areaType:"ইউনিয়ন",areaName:"কেশবপুর",ward:"১ নং ওয়ার্ড",distanceKm:1.0}),saveLocation:d=>DB.set("tb_loc_v3",d)};
let categories=DB.getCats(),products=DB.getProducts(),settings=DB.getSettings(),activeLocation=DB.getLocation(),cart={},activeCat="all",currentRepSession=null,adminLoggedIn=false,accountsLoggedIn=false,hrLoggedIn=false;
let editingCatId=null,editingProdId=null,editingBizId=null,editingEmpId=null,payingEmpId=null,repEditingProdId=null,editingPolicyId=null,pendingAdmImgData="",pendingRepImgData="",pendingCmpImgData="",activeChatOrderNo=null,activeChatRole="customer",currentCheckoutDistanceKm=Number(activeLocation.distanceKm??1.0);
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
// OFFICE - 4 SEPARATE TABS: Rep / Admin / Accounts / HR — একজনের কাজ আরেকজনের ঘরে দেখাবে না
function showOfficeTab(which){["portalTabRep","portalTabAdmin","portalTabAccounts","portalTabHR"].forEach(id=>getEl(id)?.classList.toggle("active",id==="portalTab"+which)); setHidden("repPortalBox",which!=="Rep"); setHidden("officePortalBox",which!=="Admin"); setHidden("accountsPortalBox",which!=="Accounts"); setHidden("hrPortalBox",which!=="HR"); if(which==="HR"&&hrLoggedIn) renderAdminHR(); if(which==="Admin"&&adminLoggedIn) renderAdminAll(); if(which==="Accounts"&&accountsLoggedIn) renderAccountsWorkspace();}
onClick("portalTabRep",()=>showOfficeTab("Rep")); onClick("portalTabAdmin",()=>showOfficeTab("Admin")); onClick("portalTabAccounts",()=>showOfficeTab("Accounts")); onClick("portalTabHR",()=>showOfficeTab("HR"));
function markAttendance(action){const key=getVal("attStaffIdOrPhone").trim(); if(!key){setText("attSelfMsg","EMP ID বা মোবাইল দিন।"); return;} const emp=DB.getEmployees().find(e=>e.empId.toLowerCase()===key.toLowerCase()||cleanPhone(e.phone)===cleanPhone(key)); if(!emp){setText("attSelfMsg","HR তালিকায় পাওয়া যায়নি।"); return;} const save=gps=>{const list=DB.getAttendance(),today=todayISO(),time=nowTimeHM(); let rec=list.find(a=>a.empId===emp.empId&&a.date===today); if(action==="in"){if(rec&&rec.checkIn){setText("attSelfMsg",`আজকের Check-In ${rec.checkIn} এ হয়েছে।`); return;} const late=time>(settings.lateTime||"09:30"); if(!rec){rec={id:Date.now(),empId:emp.empId,empName:emp.name,role:emp.role,date:today,checkIn:time,checkOut:"",status:late?"বিলম্ব":"উপস্থিত",gps}; list.unshift(rec);} else {rec.checkIn=time; rec.status=late?"বিলম্ব":"উপস্থিত"; rec.gps=gps;} DB.saveAttendance(list); setText("attSelfMsg",`✅ ${emp.name} — ${time} Check-In (${rec.status})`);} else {if(!rec||!rec.checkIn){setText("attSelfMsg","আগে Check-In করুন।"); return;} rec.checkOut=time; DB.saveAttendance(list); setText("attSelfMsg",`🏁 ${emp.name} — ${time} Check-Out`);} renderSelfAttendanceList();}; if(getEl("attCaptureGps")?.checked&&navigator.geolocation){setText("attSelfMsg","লোকেশন রেকর্ড হচ্ছে..."); navigator.geolocation.getCurrentPosition(p=>save(`${p.coords.latitude.toFixed(4)},${p.coords.longitude.toFixed(4)}`),()=>save("অনুমতি নেই"),{timeout:4000});} else save("");}
onClick("attCheckInBtn",()=>markAttendance("in")); onClick("attCheckOutBtn",()=>markAttendance("out"));
function renderSelfAttendanceList(){const list=DB.getAttendance().filter(a=>a.date===todayISO()); setHtml("attSelfHistoryList",!list.length?`<p class="muted-text">আজ কেউ হাজিরা দেয়নি।</p>`:list.map(a=>`<div class="item-row-card"><p><b>${esc(a.empName)}</b> (${esc(a.empId)}) <span class="status-pill">${esc(a.status)}</span></p><p>In: ${esc(a.checkIn||"—")} • Out: ${esc(a.checkOut||"—")}</p></div>`).join(""));}
onClick("repLoginTabBtn",()=>{getEl("repLoginTabBtn")?.classList.add("active"); getEl("repRegTabBtn")?.classList.remove("active"); setHidden("repLoginForm",false); setHidden("repRegForm",true);});
onClick("repRegTabBtn",()=>{getEl("repRegTabBtn")?.classList.add("active"); getEl("repLoginTabBtn")?.classList.remove("active"); setHidden("repRegForm",false); setHidden("repLoginForm",true);});
onClick("repRegBtn",()=>{const v=id=>getVal(id).trim(); const name=v("repRegName"),phone=v("repRegPhone"),district=v("repRegDist"),upazila=v("repRegUpa"),market=v("repRegMarket"),nid=v("repRegNid"),address=v("repRegAddr"),pin=v("repRegPin"); if(!name||!validPhone(phone)||!district||!upazila||!market||!address||pin.length<4){setText("repRegMsg","সব তথ্য ও ৪ সংখ্যার পিন দিন।"); return;} const reps=DB.getReps(); if(reps.some(r=>cleanPhone(r.phone)===cleanPhone(phone))){setText("repRegMsg","এই নম্বরে আগেই আছে।"); return;} reps.push({id:Date.now(),name,phone:cleanPhone(phone),district,upazila,market,address,nid,pin,status:"pending"}); DB.saveReps(reps); setText("repRegMsg","✅ আবেদন জমা হয়েছে!");});
onClick("repLoginBtn",()=>{const phone=cleanPhone(getVal("repLoginPhone")),pin=getVal("repLoginPin").trim(); const rep=DB.getReps().find(r=>cleanPhone(r.phone)===phone&&r.pin===pin); if(!rep){setText("repLoginMsg","নম্বর বা পিন ভুল।"); return;} if(rep.status!=="approved"){setText("repLoginMsg","এখনো অনুমোদন হয়নি।"); return;} currentRepSession=rep; setHidden("repAuthBox",true); setHidden("repWorkspace",false); setText("repWelcomeText",`স্বাগতম, ${rep.name} (${rep.market})`); renderRepWorkspace();});
onClick("repLogoutBtn",()=>{currentRepSession=null; setHidden("repAuthBox",false); setHidden("repWorkspace",true);});
function renderRepWorkspace(){if(!currentRepSession) return; const oBox=getEl("repAssignedOrdersList"),pBox=getEl("repAssignedParcelsList"),prodBox=getEl("repMarketProductsList"); const orders=DB.getOrders().filter(o=>Number(o.assignedRepId)===Number(currentRepSession.id)); if(oBox){oBox.innerHTML=!orders.length?`<p class="muted-text">কোনো অর্ডার নেই।</p>`:orders.map(o=>{const gross=Number(o.subtotal||0)+Number(o.serviceCharge||0)+Number(o.deliveryCharge||0); const net=Math.max(0,gross-computeAdminDiscount(o,gross)); return `<div class="item-row-card"><p><b>${esc(o.orderNo)}</b> — ${esc(o.customerName)} <span class="status-pill">${esc(o.status)}</span></p><p>${o.isCustomText?esc(o.customText):o.items.map(i=>`${esc(i.name)} (${esc(i.qtyText)})`).join(", ")}</p><p>ঠিকানা: ${esc(o.address.details)}, ${esc(o.address.upazila)} • প্রদেয়: <b>${money(net)}</b></p><div class="form-grid-4" style="margin-top:8px"><div><label>ওজন</label><input type="number" step="0.01" id="repW-${esc(o.orderNo)}" value="${o.totalWeightKg}"></div><div><label>বিক্রয়</label><input type="number" id="repSub-${esc(o.orderNo)}" value="${o.subtotal}"></div><div><label>ক্রয় (গোপন)</label><input type="number" id="repCost-${esc(o.orderNo)}" value="${o.actualCost||0}"></div><div><label>ফি</label><input type="number" id="repFee-${esc(o.orderNo)}" value="${(Number(o.serviceCharge)||0)+(Number(o.deliveryCharge)||0)}"></div></div><div class="btn-row"><button class="btn-primary-sm" data-rep-savefin="${esc(o.orderNo)}">✅ বিল আপডেট</button><button class="btn-outline-sm" data-rep-ost="${esc(o.orderNo)}" data-st="বাজার সংগ্রহ চলছে">সংগ্রহ চলছে</button><button class="btn-outline-sm" data-rep-ost="${esc(o.orderNo)}" data-st="ডেলিভারির পথে">পথে</button><button class="btn-primary-sm" data-rep-ost="${esc(o.orderNo)}" data-st="ডেলিভারি সম্পন্ন">সম্পন্ন</button>${o.paymentMethod.includes("COD")&&!o.cashCollected?`<button class="btn-outline-sm" data-rep-cash="${esc(o.orderNo)}">💵 ক্যাশ সংগ্রহ</button>`:""}<button class="btn-outline-sm" data-rep-chat="${esc(o.orderNo)}">💬 চ্যাট</button></div></div>`;}).join(""); oBox.querySelectorAll("[data-rep-savefin]").forEach(b=>{b.onclick=()=>{const no=b.dataset.repSavefin,l=DB.getOrders(),o=l.find(x=>x.orderNo===no); if(!o) return; o.totalWeightKg=parseFloat(getVal(`repW-${no}`))||o.totalWeightKg; o.subtotal=Number(getVal(`repSub-${no}`))||0; o.actualCost=Number(getVal(`repCost-${no}`))||0; const tf=Number(getVal(`repFee-${no}`))||0; o.serviceCharge=Math.min(Number(settings.serviceCharge)||25,tf); o.deliveryCharge=Math.max(0,tf-o.serviceCharge); const g=o.subtotal+o.serviceCharge+o.deliveryCharge; o.grandTotal=Math.max(0,g-computeAdminDiscount(o,g)); DB.saveOrders(l); alert("✅ আপডেট হয়েছে!"); renderRepWorkspace();};}); oBox.querySelectorAll("[data-rep-ost]").forEach(b=>{b.onclick=()=>{const l=DB.getOrders(),o=l.find(x=>x.orderNo===b.dataset.repOst); if(o){o.status=b.dataset.st; if(b.dataset.st==="ডেলিভারি সম্পন্ন") applyCashbackOnComplete(o); DB.saveOrders(l); renderRepWorkspace();}};}); oBox.querySelectorAll("[data-rep-cash]").forEach(b=>{b.onclick=()=>{const l=DB.getOrders(),o=l.find(x=>x.orderNo===b.dataset.repCash); if(o){o.cashCollected=true; o.paymentStatus="প্রতিনিধির হাতে ক্যাশ (জমা বাকি)"; DB.saveOrders(l); renderRepWorkspace();}};}); oBox.querySelectorAll("[data-rep-chat]").forEach(b=>{b.onclick=()=>openOrderChat(b.dataset.repChat,"rep");});} const parcels=DB.getParcels().filter(p=>Number(p.assignedRepId)===Number(currentRepSession.id)); if(pBox){pBox.innerHTML=!parcels.length?`<p class="muted-text">কোনো পার্সেল নেই।</p>`:parcels.map(p=>`<div class="item-row-card"><p><b>${esc(p.reqNo)}</b> — ${esc(p.product)} <span class="status-pill pending">${esc(p.status)}</span></p><div class="btn-row"><button class="btn-outline-sm" data-rp="${esc(p.reqNo)}" data-st="পণ্য সংগ্রহ সম্পন্ন">সংগ্রহ</button><button class="btn-primary-sm" data-rp="${esc(p.reqNo)}" data-st="ডেলিভারি সম্পন্ন">সম্পন্ন</button></div></div>`).join(""); pBox.querySelectorAll("[data-rp]").forEach(b=>{b.onclick=()=>{const l=DB.getParcels(),p=l.find(x=>x.reqNo===b.dataset.rp); if(p){p.status=b.dataset.st; DB.saveParcels(l); renderRepWorkspace();}};});} if(prodBox){prodBox.innerHTML=products.map(it=>`<div class="item-row-card" style="display:flex;justify-content:space-between"><div><b>${esc(it.name)}</b> <small>ক্রয়: ${money(it.cost||0)} • বিক্রয়: ${money(it.price)}/${esc(it.unit)}</small></div><button class="btn-outline-sm" data-rep-ep="${it.id}">📸 দাম ও ছবি</button></div>`).join(""); prodBox.querySelectorAll("[data-rep-ep]").forEach(b=>{b.onclick=()=>{const it=getItemById(b.dataset.repEp); if(!it) return; repEditingProdId=it.id; pendingRepImgData=it.img||""; setHidden("repEditProdBox",false); setText("repEditProdName",`আপডেট: ${it.name}`); setVal("repEditProdCost",it.cost||0); setVal("repEditProdPrice",it.price); setVal("repEditProdFile",""); setText("repEditMsg",""); setHtml("repEditProdPreview",isSafeImg(pendingRepImgData)?`<img src="${esc(pendingRepImgData)}">`:"");};});}}
onChange("repEditProdFile",function(){if(this.files[0]) compressImageFile(this.files[0],u=>{pendingRepImgData=u; setHtml("repEditProdPreview",`<img src="${u}">`);});});
onClick("repCancelProdBtn",()=>setHidden("repEditProdBox",true));
onClick("repSaveProdBtn",()=>{const it=getItemById(repEditingProdId),cost=Number(getVal("repEditProdCost"))||0,price=Number(getVal("repEditProdPrice")); if(!it||!price) return; it.cost=cost; it.price=price; if(pendingRepImgData) it.img=pendingRepImgData; DB.saveProducts(products); drawProducts(); updateCartUI(); renderRepWorkspace(); setText("repEditMsg","✅ আপডেট হয়েছে!");});
function applyCashbackOnComplete(order){if(order.cashbackCredited) return; const pct=Number(settings.cashbackPct)||0; if(pct<=0||order.subtotal<=0) return; const c=DB.getCustomer(); if(!c||cleanPhone(c.phone)!==cleanPhone(order.phone)) return; const cb=Math.round(order.subtotal*pct/100); if(cb<=0) return; c.walletBalance=(c.walletBalance||0)+cb; c.walletHistory=c.walletHistory||[]; c.walletHistory.unshift({note:`অর্ডার ${order.orderNo} ক্যাশব্যাক`,amount:cb,date:todayISO()}); DB.saveCustomer(c); order.cashbackCredited=true; renderCustomerAccount();}
// ADMIN
onClick("adminLoginBtn",()=>{const c=getRoleCreds("admin"); if(getVal("adminUserInput").trim()!==c.user||getVal("adminPassInput")!==c.pass){setText("adminLoginMsg","ভুল ইউজার / পাসওয়ার্ড!"); return;} adminLoggedIn=true; setHidden("adminAuthBox",true); setHidden("adminWorkspace",false); renderAdminAll();});
onClick("adminLogoutBtn",()=>{adminLoggedIn=false,accountsLoggedIn=false,hrLoggedIn=false; setHidden("adminAuthBox",false); setHidden("adminWorkspace",true);});
const admTabs=[["admTabOrders","admPanelOrders"],["admTabParcels","admPanelParcels"],["admTabProducts","admPanelProducts"],["admTabReps","admPanelReps"],["admTabBiz","admPanelBiz"],["admTabAccounts","admPanelAccounts"],["admTabComplaints","admPanelComplaints"],["admTabSettings","admPanelSettings"]];
admTabs.forEach(([t,p])=>{onClick(t,()=>{admTabs.forEach(([ti,pi])=>{getEl(ti)?.classList.toggle("active",ti===t); getEl(pi)?.classList.toggle("show",pi===p);}); if(t==="admTabAccounts") renderAdminAccounts(); if(t==="admTabComplaints") renderAdminComplaints(); if(t==="admTabSettings") renderAdminPolicies();});});
function renderAdminAll(){if(!adminLoggedIn) return; renderAdminStats(); renderAdminOrders(); renderAdminParcels(); renderAdminCategories(); renderAdminProducts(); renderAdminReps(); renderAdminBiz(); renderAdminComplaints(); renderAdminPolicies(); renderRepPayPanel(); renderBankPanel(); renderAdminCustomers(); renderSitePages();}
function renderAdminStats(){const o=DB.getOrders(),p=DB.getParcels(),reps=DB.getReps().filter(r=>r.status==="approved"),cmps=DB.getComplaints().filter(c=>c.status!=="সমাধান হয়েছে"); const sales=o.filter(x=>x.status!=="বাতিল").reduce((s,x)=>s+Number(x.grandTotal||0),0); setHtml("adminStatsGrid",`<div class="stat-card"><small>মোট অর্ডার / পার্সেল</small><strong>${toBnDigits(o.length)} / ${toBnDigits(p.length)}</strong></div><div class="stat-card"><small>মোট বিক্রয়</small><strong>${money(sales)}</strong></div><div class="stat-card"><small>সক্রিয় প্রতিনিধি</small><strong>${toBnDigits(reps.length)}</strong></div><div class="stat-card"><small>অমীমাংসিত অভিযোগ</small><strong style="color:var(--danger)">${toBnDigits(cmps.length)}</strong></div>`);}
function renderAdminOrders(){const box=getEl("adminOrdersList"),orders=DB.getOrders(),reps=DB.getReps().filter(r=>r.status==="approved"); if(!box) return; if(!orders.length){box.innerHTML=`<p class="muted-text">কোনো অর্ডার আসেনি।</p>`; return;} box.innerHTML=orders.map(o=>{const dt=o.adminDiscountType||"none",dv=Number(o.adminDiscountValue)||0; return `<div class="item-row-card"><p><b>${esc(o.orderNo)}</b> — ${esc(o.customerName)} (${esc(o.phone)}) <span class="status-pill">${esc(o.status)}</span></p><p>${o.isCustomText?esc(o.customText):o.items.map(i=>`${esc(i.name)} (${esc(i.qtyText)})`).join(", ")}</p><p>ঠিকানা: ${esc(o.address.details)}, ${esc(o.address.upazila)} • পেমেন্ট: ${esc(o.paymentMethod)} (${esc(o.paymentStatus)})</p>${buildBillBreakdownHTML(o)}<div class="form-grid-4" style="margin-top:8px"><div><label>ওজন</label><input type="number" step="0.01" id="admOW-${esc(o.orderNo)}" value="${o.totalWeightKg}"></div><div><label>বিক্রয়</label><input type="number" id="admOSub-${esc(o.orderNo)}" value="${o.subtotal}"></div><div><label>ক্রয় (গোপন)</label><input type="number" id="admOCost-${esc(o.orderNo)}" value="${o.actualCost||0}"></div><div><label>ফি</label><input type="number" id="admOFee-${esc(o.orderNo)}" value="${(Number(o.serviceCharge)||0)+(Number(o.deliveryCharge)||0)}"></div></div><div class="form-grid-4" style="margin-top:6px"><div><label>ডিসকাউন্ট ধরন</label><select id="admODiscType-${esc(o.orderNo)}"><option value="none" ${dt==="none"?"selected":""}>নেই</option><option value="amount" ${dt==="amount"?"selected":""}>টাকা</option><option value="percent" ${dt==="percent"?"selected":""}>%</option></select></div><div><label>ডিসকাউন্ট মান</label><input type="number" id="admODiscVal-${esc(o.orderNo)}" value="${dv}"></div><div><label>প্রতিনিধি</label><select data-ao-rep="${esc(o.orderNo)}"><option value="">নির্বাচন</option>${reps.map(r=>`<option value="${r.id}" ${Number(o.assignedRepId)===Number(r.id)?"selected":""}>${esc(r.name)}</option>`).join("")}</select></div><div><label>অবস্থা</label><select data-ao-st="${esc(o.orderNo)}">${["অনুমোদনের অপেক্ষায়","প্রতিনিধির কাছে পাঠানো হয়েছে","বাজার সংগ্রহ চলছে","ডেলিভারির পথে","ডেলিভারি সম্পন্ন","বাতিল"].map(st=>`<option ${o.status===st?"selected":""}>${st}</option>`).join("")}</select></div></div><div class="btn-row"><button class="btn-primary-sm" data-ao-save="${esc(o.orderNo)}">💾 সেভ</button>${o.paymentStatus==="পেমেন্ট যাচাইয়ের অপেক্ষায়"?`<button class="btn-primary-sm" data-ao-vpay="${esc(o.orderNo)}">✅ পেমেন্ট যাচাই</button>`:""}${o.cashCollected&&!o.cashSettled?`<button class="btn-outline-sm" data-ao-settle="${esc(o.orderNo)}">✅ ক্যাশ জমা</button>`:""}<button class="btn-outline-sm" data-ao-chat="${esc(o.orderNo)}">💬 চ্যাট</button></div></div>`;}).join(""); box.querySelectorAll("[data-ao-save]").forEach(b=>{b.onclick=()=>{const no=b.dataset.aoSave,l=DB.getOrders(),o=l.find(x=>x.orderNo===no); if(!o) return; o.totalWeightKg=parseFloat(getVal(`admOW-${no}`))||0; o.subtotal=Number(getVal(`admOSub-${no}`))||0; o.actualCost=Number(getVal(`admOCost-${no}`))||0; const tf=Number(getVal(`admOFee-${no}`))||0; o.serviceCharge=Math.min(Number(settings.serviceCharge)||25,tf); o.deliveryCharge=Math.max(0,tf-o.serviceCharge); o.adminDiscountType=getVal(`admODiscType-${no}`)||"none"; o.adminDiscountValue=Number(getVal(`admODiscVal-${no}`))||0; const g=o.subtotal+o.serviceCharge+o.deliveryCharge; o.grandTotal=Math.max(0,g-computeAdminDiscount(o,g)); DB.saveOrders(l); renderAdminOrders(); renderAdminStats(); renderAdminAccounts();};}); box.querySelectorAll("[data-ao-rep]").forEach(s=>{s.onchange=()=>{const l=DB.getOrders(),o=l.find(x=>x.orderNo===s.dataset.aoRep),r=DB.getReps().find(x=>Number(x.id)===Number(s.value)); if(o){o.assignedRepId=r?r.id:null; o.assignedRepName=r?r.name:""; if(r&&o.status==="অনুমোদনের অপেক্ষায়") o.status="প্রতিনিধির কাছে পাঠানো হয়েছে"; DB.saveOrders(l); renderAdminOrders();}};}); box.querySelectorAll("[data-ao-st]").forEach(s=>{s.onchange=()=>{const l=DB.getOrders(),o=l.find(x=>x.orderNo===s.dataset.aoSt); if(o){o.status=s.value; if(s.value==="ডেলিভারি সম্পন্ন") applyCashbackOnComplete(o); DB.saveOrders(l); renderAdminOrders(); renderAdminStats(); renderAdminAccounts();}};}); box.querySelectorAll("[data-ao-vpay]").forEach(b=>{b.onclick=()=>{const l=DB.getOrders(),o=l.find(x=>x.orderNo===b.dataset.aoVpay); if(o){o.paymentStatus="পরিশোধিত (যাচাইকৃত)"; DB.saveOrders(l); renderAdminOrders();}};}); box.querySelectorAll("[data-ao-settle]").forEach(b=>{b.onclick=()=>{const l=DB.getOrders(),o=l.find(x=>x.orderNo===b.dataset.aoSettle); if(o){o.cashSettled=true; o.paymentStatus="পরিশোধিত (অফিসে জমা)"; DB.saveOrders(l); renderAdminOrders();}};}); box.querySelectorAll("[data-ao-chat]").forEach(b=>{b.onclick=()=>openOrderChat(b.dataset.aoChat,"admin");});}
function renderAdminParcels(){const box=getEl("adminDeliveryList"),parcels=DB.getParcels(),reps=DB.getReps().filter(r=>r.status==="approved"); if(!box) return; if(!parcels.length){box.innerHTML=`<p class="muted-text">কোনো পার্সেল নেই।</p>`; return;} box.innerHTML=parcels.map((p,i)=>`<div class="item-row-card"><p><b>${esc(p.reqNo)}</b> — ${esc(p.product)} <span class="status-pill pending">${esc(p.status)}</span></p><p>${esc(p.pickup.details)} → ${esc(p.destination.details)}</p><div class="form-grid-4" style="margin-top:8px;align-items:end"><div><label>চার্জ</label><input type="number" id="admPC-${i}" value="${p.adminCharge??""}"></div><div><label>খরচ</label><input type="number" id="admPCost-${i}" value="${p.actualCost||0}"></div><div><label>প্রতিনিধি</label><select id="admPR-${i}"><option value="">বাছাই</option>${reps.map(r=>`<option value="${r.id}" ${Number(p.assignedRepId)===Number(r.id)?"selected":""}>${esc(r.name)}</option>`).join("")}</select></div><button class="btn-primary-sm" data-send-p="${i}">সেট ও প্রেরণ</button></div></div>`).join(""); box.querySelectorAll("[data-send-p]").forEach(b=>{b.onclick=()=>{const i=Number(b.dataset.sendP),ch=Number(getVal(`admPC-${i}`)),cost=Number(getVal(`admPCost-${i}`))||0,rid=Number(getVal(`admPR-${i}`)); if(!ch||!rid){alert("চার্জ ও প্রতিনিধি দিন।"); return;} const r=DB.getReps().find(x=>Number(x.id)===rid),l=DB.getParcels(); l[i].adminCharge=ch; l[i].actualCost=cost; l[i].assignedRepId=rid; l[i].assignedRepName=r?r.name:""; l[i].status="প্রতিনিধির কাছে পাঠানো হয়েছে"; DB.saveParcels(l); renderAdminParcels(); renderAdminAccounts();};});}
function renderAdminCategories(){const box=getEl("adminCatList"); if(!box) return; box.innerHTML=categories.map((c,idx)=>`<span class="chip">${esc(c.emoji||"📦")} ${esc(c.name)} <button data-ecat="${idx}">✏️</button> <button data-dcat="${idx}">✕</button></span>`).join(""); box.querySelectorAll("[data-ecat]").forEach(b=>{b.onclick=()=>{const c=categories[Number(b.dataset.ecat)]; editingCatId=Number(b.dataset.ecat); setVal("admCatName",c.name); setVal("admCatEmoji",c.emoji||""); setHidden("admCatCancelBtn",false);};}); box.querySelectorAll("[data-dcat]").forEach(b=>{b.onclick=()=>{if(!confirm("মুছবেন?")) return; categories.splice(Number(b.dataset.dcat),1); DB.saveCats(categories); renderAdminCategories(); renderCategoryChipsAndSelects();};});}
onClick("admCatCancelBtn",()=>{editingCatId=null; setVal("admCatName",""); setVal("admCatEmoji",""); setHidden("admCatCancelBtn",true);});
onClick("admCatSaveBtn",()=>{const name=getVal("admCatName").trim(),emoji=getVal("admCatEmoji").trim()||"📦"; if(!name){setText("admCatMsg","নাম লিখুন।"); return;} if(editingCatId!=null){categories[editingCatId]={id:name,name,emoji}; editingCatId=null; setHidden("admCatCancelBtn",true); setText("admCatMsg","✅ আপডেট!");} else {categories.push({id:name,name,emoji}); setText("admCatMsg","✅ যোগ হয়েছে!");} DB.saveCats(categories); setVal("admCatName",""); setVal("admCatEmoji",""); renderAdminCategories(); renderCategoryChipsAndSelects();});
function handleAdmProdImageInput(e){const f=e.target.files&&e.target.files[0]; if(!f) return; setText("admProdFileName","ফাইল: "+f.name); compressImageFile(f,u=>{pendingAdmImgData=u; setHtml("admProdImgPreview",`<img src="${pendingAdmImgData}">`);});}
onChange("admProdGalleryFile",handleAdmProdImageInput); onChange("admProdCameraFile",handleAdmProdImageInput);
function renderAdminProducts(){const box=getEl("adminProductList"); if(!box) return; box.innerHTML=products.map(it=>`<div class="item-row-card" style="display:flex;justify-content:space-between"><div><b>${esc(it.name)}</b> (${esc(it.cat)}) — ক্রয়: ${money(it.cost||0)} • বিক্রয়: ${money(it.price)}/${esc(it.unit)}</div><div class="btn-row"><button class="btn-outline-sm" data-ep="${it.id}">এডিট</button><button class="btn-danger-sm" data-dp="${it.id}">ডিলিট</button></div></div>`).join(""); box.querySelectorAll("[data-ep]").forEach(b=>{b.onclick=()=>{const it=getItemById(b.dataset.ep); if(!it) return; editingProdId=it.id; pendingAdmImgData=it.img||""; setVal("admProdName",it.name); setVal("admProdCat",it.cat); setVal("admProdUnit",it.unit); setVal("admProdKgPerUnit",it.kgPerUnit); setVal("admProdCost",it.cost||0); setVal("admProdPrice",it.price); setVal("admProdMarket",it.market||""); setVal("admProdImg",(it.img&&it.img.startsWith("http"))?it.img:""); setHtml("admProdImgPreview",isSafeImg(it.img)?`<img src="${esc(it.img)}">`:""); setVal("admProdEmoji",it.emoji||""); setVal("admProdNote",it.note||""); if(getEl("admProdNegotiable")) getEl("admProdNegotiable").checked=!!it.negotiable; setHidden("admProdCancelBtn",false); setText("admProdMsg",`এডিট: ${it.name}`);};}); box.querySelectorAll("[data-dp]").forEach(b=>{b.onclick=()=>{if(!confirm("ডিলিট করবেন?")) return; products=products.filter(x=>x.id!==Number(b.dataset.dp)); DB.saveProducts(products); renderAdminProducts(); drawProducts();};});}
onClick("admProdCancelBtn",()=>{editingProdId=null; pendingAdmImgData=""; setHidden("admProdCancelBtn",true); setHtml("admProdImgPreview",""); ["admProdName","admProdCost","admProdPrice","admProdMarket","admProdImg","admProdEmoji","admProdNote"].forEach(i=>setVal(i,""));});
onClick("admProdSaveBtn",()=>{const name=getVal("admProdName").trim(),cat=getVal("admProdCat"),unit=getVal("admProdUnit"),kg=parseFloat(getVal("admProdKgPerUnit"))||1,cost=Number(getVal("admProdCost"))||0,price=Number(getVal("admProdPrice")),market=getVal("admProdMarket").trim(),img=pendingAdmImgData||getVal("admProdImg").trim(),emoji=getVal("admProdEmoji").trim()||"🛒",note=getVal("admProdNote").trim(),neg=!!getEl("admProdNegotiable")?.checked; if(!name||!price){setText("admProdMsg","নাম ও দাম দিন।"); return;} const p={name,cat,unit,kgPerUnit:kg,cost,price,market,img,emoji,note,negotiable:neg}; if(editingProdId){Object.assign(getItemById(editingProdId),p); editingProdId=null; setHidden("admProdCancelBtn",true); setText("admProdMsg","✅ আপডেট!");} else {products.push({id:Date.now(),...p}); setText("admProdMsg","✅ যোগ হয়েছে!");} DB.saveProducts(products); pendingAdmImgData=""; setHtml("admProdImgPreview",""); ["admProdName","admProdCost","admProdPrice","admProdMarket","admProdImg","admProdEmoji","admProdNote"].forEach(i=>setVal(i,"")); renderAdminProducts(); drawProducts(); updateCartUI();});
function renderAdminReps(){const box=getEl("repList"); if(!box) return; box.innerHTML=DB.getReps().map(r=>`<div class="item-row-card"><p><b>${esc(r.name)}</b> <span class="status-pill ${r.status==="approved"?"":"pending"}">${r.status==="approved"?"অনুমোদিত":"অপেক্ষায়"}</span></p><p>${esc(r.phone)} • PIN: •••• • ${esc(r.market)}</p><div class="btn-row">${r.status!=="approved"?`<button class="btn-primary-sm" data-ar="${r.id}">অনুমোদন</button>`:""}<button class="btn-primary-sm" data-reset-rep="${r.id}">🔑 PIN রিসেট</button><button class="btn-danger-sm" data-dr="${r.id}">ডিলিট</button></div></div>`).join(""); box.querySelectorAll("[data-ar]").forEach(b=>{b.onclick=()=>{const l=DB.getReps(); l.find(x=>x.id===Number(b.dataset.ar)).status="approved"; DB.saveReps(l); renderAdminReps(); renderAdminStats();};}); box.querySelectorAll("[data-dr]").forEach(b=>{b.onclick=()=>{DB.saveReps(DB.getReps().filter(x=>x.id!==Number(b.dataset.dr))); renderAdminReps(); renderAdminStats();};}); box.querySelectorAll("[data-reset-rep]").forEach(b=>{b.onclick=()=>{const l=DB.getReps(); const rep=l.find(x=>x.id===Number(b.dataset.resetRep)); if(!rep){alert("প্রতিনিধি পাওয়া যায়নি।"); return;} const np=(prompt("নতুন PIN দিন ("+(rep.name||"")+" — "+(rep.phone||"")+") — ৪ সংখ্যা","")||"").trim(); if(!/^\d{4}$/.test(np)){alert("৪ সংখ্যার PIN দিন।"); return;} rep.pin=np; DB.saveReps(l); renderAdminReps(); alert("✅ PIN রিসেট হয়েছে। প্রতিনিধিকে নতুন PIN দিন: "+np);};});}
onClick("admRepSaveBtn",()=>{const name=getVal("admRepName").trim(),phone=getVal("admRepPhone").trim(),pin=getVal("admRepPin").trim()||"1234",district=getVal("admRepDist"),upazila=getVal("admRepUpa"),market=getVal("admRepMarket").trim(); if(!name||!validPhone(phone)||!market){alert("নাম, মোবাইল ও বাজার দিন।"); return;} const l=DB.getReps(); l.push({id:Date.now(),name,phone:cleanPhone(phone),pin,district,upazila,market,status:"approved"}); DB.saveReps(l); ["admRepName","admRepPhone","admRepMarket"].forEach(i=>setVal(i,"")); renderAdminReps(); renderAdminStats();});
function renderAdminBiz(){const box=getEl("bizList"); if(!box) return; const q=getVal("bizFilterArea").trim().toLowerCase(),list=DB.getBiz().filter(b=>!q||[b.shop,b.owner,b.market,b.upazila].some(f=>String(f||"").toLowerCase().includes(q))); box.innerHTML=!list.length?`<p class="muted-text">পাওয়া যায়নি।</p>`:list.map(b=>`<div class="item-row-card"><p><b>${esc(b.shop)}</b> — ${esc(b.owner)}</p><p>📍 ${esc(b.market)}, ${esc(b.upazila)} • 📞 ${esc(b.phone)}</p><div class="btn-row"><button class="btn-outline-sm" data-ebiz="${b.id}">এডিট</button><button class="btn-danger-sm" data-dbiz="${b.id}">ডিলিট</button></div></div>`).join(""); box.querySelectorAll("[data-ebiz]").forEach(b=>{b.onclick=()=>{const it=DB.getBiz().find(x=>x.id===Number(b.dataset.ebiz)); if(!it) return; editingBizId=it.id; setVal("bizShop",it.shop); setVal("bizOwner",it.owner); setVal("bizCategory",it.category); setVal("bizDist",it.district); setVal("bizUpa",it.upazila); setVal("bizMarket",it.market); setVal("bizAddr",it.addr); setVal("bizPhone",it.phone); setHidden("bizCancelBtn",false);};}); box.querySelectorAll("[data-dbiz]").forEach(b=>{b.onclick=()=>{if(!confirm("মুছবেন?")) return; DB.saveBiz(DB.getBiz().filter(x=>x.id!==Number(b.dataset.dbiz))); renderAdminBiz();};});}
onInput("bizFilterArea",renderAdminBiz);
onClick("bizCancelBtn",()=>{editingBizId=null; setHidden("bizCancelBtn",true); ["bizShop","bizOwner","bizMarket","bizAddr","bizPhone"].forEach(i=>setVal(i,""));});
onClick("bizSaveBtn",()=>{const shop=getVal("bizShop").trim(),owner=getVal("bizOwner").trim(),category=getVal("bizCategory"),district=getVal("bizDist"),upazila=getVal("bizUpa"),market=getVal("bizMarket").trim(),addr=getVal("bizAddr").trim(),phone=getVal("bizPhone").trim(); if(!shop||!owner||!district||!upazila||!market||!addr||!validPhone(phone)){alert("সব তথ্য দিন।"); return;} const list=DB.getBiz(); if(editingBizId){Object.assign(list.find(x=>x.id===editingBizId),{shop,owner,category,district,upazila,market,addr,phone:cleanPhone(phone)}); editingBizId=null; setHidden("bizCancelBtn",true);} else list.unshift({id:Date.now(),shop,owner,category,district,upazila,market,addr,phone:cleanPhone(phone)}); DB.saveBiz(list); ["bizShop","bizOwner","bizMarket","bizAddr","bizPhone"].forEach(i=>setVal(i,"")); renderAdminBiz();});
function renderAdminAccounts(){if(!accountsLoggedIn) return; const orders=DB.getOrders(),parcels=DB.getParcels(),ledger=DB.getLedger(),topups=DB.getTopups(),c=DB.getCustomer(); const dateFilter=getVal("accFilterDate"),typeFilter=getVal("accFilterType")||"all"; let sales=0,cost=0,del=0,ser=0,discT=0,cashPend=0; orders.forEach(o=>{if(o.status==="বাতিল") return; const g=Number(o.subtotal||0)+Number(o.serviceCharge||0)+Number(o.deliveryCharge||0); const disc=computeAdminDiscount(o,g); sales+=Math.max(0,g-disc); cost+=Number(o.actualCost||0); del+=Number(o.deliveryCharge||0); ser+=Number(o.serviceCharge||0); discT+=disc; if(o.cashCollected&&!o.cashSettled) cashPend+=Math.max(0,g-disc);}); parcels.forEach(p=>{if(p.adminCharge){sales+=Number(p.adminCharge); cost+=Number(p.actualCost||0);}}); let li=0,le=0; ledger.forEach(e=>{if(e.type==="আয়") li+=Number(e.amount)||0; else le+=Number(e.amount)||0;}); const payroll=DB.getPayroll().reduce((s,p)=>s+Number(p.net||0),0); const profit=sales-cost-payroll+li-le; setHtml("adminAccountsStatsGrid",`<div class="stat-card"><small>মোট বিক্রয়</small><strong>${money(sales)}</strong></div><div class="stat-card"><small>মোট ক্রয়</small><strong>${money(cost)}</strong></div><div class="stat-card"><small>সার্ভিস+ডেলিভারি</small><strong>${money(ser+del)}</strong></div><div class="stat-card"><small>ডিসকাউন্ট</small><strong>${money(discT)}</strong></div><div class="stat-card"><small>প্রতিনিধির হাতে ক্যাশ</small><strong style="color:var(--danger)">${money(cashPend)}</strong></div><div class="stat-card"><small>নেট প্রফিট</small><strong>${money(profit)}</strong></div>`); setHtml("adminTopupList",!topups.length?`<p class="muted-text">কোনো টপ-আপ নেই।</p>`:topups.map(t=>`<div class="item-row-card"><p><b>${esc(t.customerName)}</b> — <b>${money(t.amount)}</b> (${esc(t.method)}) <span class="status-pill ${t.status==="অনুমোদিত"?"":"pending"}">${esc(t.status)}</span></p><p>প্রেরক: ${esc(t.sender)} • TrxID: ${esc(t.trxId)}</p>${t.status==="যাচাইয়ের অপেক্ষায়"?`<div class="btn-row"><button class="btn-primary-sm" data-approve-top="${t.id}">✅ অনুমোদন</button><button class="btn-danger-sm" data-reject-top="${t.id}">বাতিল</button></div>`:""}</div>`).join("")); getEl("adminTopupList")?.querySelectorAll("[data-approve-top]").forEach(b=>{b.onclick=()=>{const l=DB.getTopups(),t=l.find(x=>x.id===Number(b.dataset.approveTop)); if(!t) return; t.status="অনুমোদিত"; DB.saveTopups(l); const accts2=DB.getCustAccounts(),ph2=cleanPhone(t.customerPhone),acct2=accts2[ph2]; if(acct2){acct2.walletBalance=(acct2.walletBalance||0)+Number(t.amount); acct2.walletHistory=acct2.walletHistory||[]; acct2.walletHistory.unshift({note:`ওয়ালেটে অগ্রিম জমা (${t.method})`,amount:Number(t.amount),date:todayISO()}); DB.saveCustAccounts(accts2); walletLedgerAdd({customer:t.customerName, type:'জমা', method:t.method, amount:Number(t.amount), trxId:t.trxId||'', bankRef: t.method==='Bank' ? 'DBBL 1801100373127 Satkhira' : '', balanceAfter: acct2.walletBalance, note:'ওয়ালেটে অগ্রিম জমা'}); const cust=DB.getCustomer(); if(cust&&cleanPhone(cust.phone)===ph2){cust.walletBalance=acct2.walletBalance; cust.walletHistory=acct2.walletHistory; DB.saveCustomer(cust); renderCustomerAccount();}} renderAdminAccounts();};}); getEl("adminTopupList")?.querySelectorAll("[data-reject-top]").forEach(b=>{b.onclick=()=>{const l=DB.getTopups(),t=l.find(x=>x.id===Number(b.dataset.rejectTop)); if(t){t.status="বাতিল"; DB.saveTopups(l); renderAdminAccounts();}};}); const filtered=ledger.filter(e=>(!dateFilter||e.date===dateFilter)&&(typeFilter==="all"||e.type===typeFilter)); setHtml("accLedgerList",!filtered.length?`<p class="muted-text">কোনো লেজার নেই।</p>`:filtered.map(e=>`<div class="item-row-card"><p><b>${esc(e.source)}</b> — ${esc(e.note)} <span class="status-pill">${esc(e.type)}</span></p><p>${esc(e.date)} • <b>${e.type==="আয়"?"+":"-"}${money(e.amount)}</b></p></div>`).join(""));}
onClick("admGiveWalletBonusBtn",()=>{const amt=Number(getVal("admWalletBonusAmt"))||0,note=getVal("admWalletBonusNote").trim()||"অ্যাডমিন বোনাস"; const cust=DB.getCustomer(); if(!cust){alert("কোনো গ্রাহক নেই।"); return;} if(amt<=0){alert("সঠিক টাকা দিন।"); return;} cust.walletBalance=(cust.walletBalance||0)+amt; cust.walletHistory=cust.walletHistory||[]; cust.walletHistory.unshift({note,amount:amt,date:todayISO()}); DB.saveCustomer(cust); setVal("admWalletBonusAmt",""); setVal("admWalletBonusNote",""); renderAdminAccounts(); renderCustomerAccount(); alert(`${money(amt)} বোনাস যোগ হয়েছে!`);});

onChange("accKhat",()=>{const k=getVal("accKhat"); const show=["বেতন","টি.এ (TA)","ডি.এ (DA)","বোনাস","ইনসেনটিভ"].some(x=>k.includes(x)); setHidden("accStaffFields",!show); setHidden("accStaffHint",!show);});
onChange("accStaffId",()=>{const emp=DB.getEmployees().find(e=>e.empId.toLowerCase()===getVal("accStaffId").trim().toLowerCase()); if(emp){setVal("accStaffName",emp.name); setVal("accStaffPost",emp.role);}});
onChange("repPayRep",()=>{const rep=DB.getReps().find(r=>Number(r.id)===Number(getVal("repPayRep"))); if(rep&&getEl("repPayMarket")) setVal("repPayMarket",rep.market||"");});

onClick("accSaveBtn",()=>{const type=getVal("accType"),khat=getVal("accKhat"),source=(khat||getVal("accSourceInput").trim()),amount=Number(getVal("accAmount"))||0,date=getVal("accDate")||todayISO(),note=getVal("accNote").trim(); const staffName=getVal("accStaffName").trim(),staffId=getVal("accStaffId").trim(),staffPost=getVal("accStaffPost").trim(); const isSalaryKhat=["বেতন","টি.এ (TA)","ডি.এ (DA)","বোনাস","ইনসেনটিভ"].some(k=>khat.includes(k)); if(!source||!amount||!note){setText("accMsg","খাত, টাকা ও বিবরণ দিন।"); return;} if(isSalaryKhat&&(!staffName||!staffId||!staffPost)){setText("accMsg","বেতন / টি.এ / ডি.এ / বোনাস / ইনসেনটিভ — কর্মীর নাম + স্টাফ আইডি + পদ দিন।"); return;} const staffSuffix=isSalaryKhat?` — ${staffName} (${staffId}, ${staffPost})`:""; const l=DB.getLedger(); l.unshift({id:Date.now(),type,source:source+staffSuffix,khat:khat||"",staffName,staffId,staffPost,amount,date,note}); DB.saveLedger(l); ["accSourceInput","accAmount","accNote","accStaffName","accStaffId","accStaffPost"].forEach(i=>setVal(i,"")); setText("accMsg","✅ যোগ হয়েছে!"); renderAdminAccounts(); if(typeof accountsLoggedIn!=="undefined"&&accountsLoggedIn) renderAccountsWorkspace();});
onChange("accFilterDate",renderAdminAccounts); onChange("accFilterType",renderAdminAccounts); onClick("accClearDateBtn",()=>{setVal("accFilterDate",""); renderAdminAccounts();});
function renderAdminHR(){if(!hrLoggedIn) return; const emps=DB.getEmployees(),atts=DB.getAttendance().filter(a=>a.date===(getVal("hrAttDate")||todayISO())); const todayCount=DB.getAttendance().filter(a=>a.date===todayISO()).length; setHtml("hrStatsGrid",`<div class="stat-card"><small>মোট কর্মী</small><strong>${toBnDigits(emps.length)}</strong></div><div class="stat-card"><small>আজ উপস্থিত</small><strong>${toBnDigits(todayCount)}</strong></div><div class="stat-card"><small>মোট বেতন (বেস)</small><strong>${money(emps.reduce((s,e)=>s+Number(e.basic||0)+Number(e.allowance||0),0))}</strong></div>`); setHtml("hrEmployeeList",emps.map(e=>`<div class="item-row-card"><p><b>${esc(e.name)}</b> (${esc(e.empId)}) — ${esc(e.role)} <span class="status-pill">${esc(e.status)}</span></p><p>📞 ${esc(e.phone)} • বেস: ${money(e.basic)} + ভাতা: ${money(e.allowance)}</p><div class="btn-row"><button class="btn-primary-sm" data-payemp="${e.id}">💵 বেতন দিন</button><button class="btn-outline-sm" data-eemp="${e.id}">এডিট</button><button class="btn-danger-sm" data-demp="${e.id}">ডিলিট</button></div></div>`).join("")); getEl("hrEmployeeList")?.querySelectorAll("[data-payemp]").forEach(b=>{b.onclick=()=>{const e=emps.find(x=>x.id===Number(b.dataset.payemp)); if(!e) return; payingEmpId=e.id; setHidden("hrPayBox",false); setText("hrPayEmpTitle",`💵 বেতন — ${e.name}`); setVal("hrPayMonth",thisMonthISO()); setVal("hrPayBaseTotal",Number(e.basic||0)+Number(e.allowance||0)); setVal("hrPayBonus",0); setVal("hrPayDeduction",0); setVal("hrPayNote",""); updateHrPayPreview();};}); getEl("hrEmployeeList")?.querySelectorAll("[data-eemp]").forEach(b=>{b.onclick=()=>{const e=emps.find(x=>x.id===Number(b.dataset.eemp)); if(!e) return; editingEmpId=e.id; setVal("hrEmpId",e.empId); setVal("hrName",e.name); setVal("hrRole",e.role); setVal("hrPhone",e.phone); setVal("hrBasicSalary",e.basic); setVal("hrAllowance",e.allowance); setVal("hrJoinDate",e.joinDate); setVal("hrStatus",e.status); setHidden("hrCancelBtn",false);};}); getEl("hrEmployeeList")?.querySelectorAll("[data-demp]").forEach(b=>{b.onclick=()=>{if(!confirm("মুছবেন?")) return; DB.saveEmployees(emps.filter(x=>x.id!==Number(b.dataset.demp))); renderAdminHR();};}); setHtml("hrAttendanceList",!atts.length?`<p class="muted-text">এই তারিখে হাজিরা নেই।</p>`:atts.map(a=>`<div class="item-row-card"><p><b>${esc(a.empName)}</b> (${esc(a.empId)}) <span class="status-pill">${esc(a.status)}</span></p><p>In: ${esc(a.checkIn||"—")} • Out: ${esc(a.checkOut||"—")}</p></div>`).join("")); setHtml("hrJobAppsList",!DB.getJobApps().length?`<p class="muted-text">কোনো আবেদন নেই।</p>`:DB.getJobApps().map(j=>`<div class="item-row-card"><p><b>${esc(j.name)}</b> (${esc(j.phone)}) — ${esc(j.role)}</p><p>${esc(j.district)}, ${esc(j.upazila)} • ${esc(j.exp)}</p></div>`).join("")); setHtml("hrPayrollHistory",!DB.getPayroll().length?`<p class="muted-text">কোনো বেতন ইতিহাস নেই।</p>`:DB.getPayroll().map(p=>`<div class="item-row-card"><p><b>${esc(p.empName)}</b> — ${esc(p.month)} • নেট: <b>${money(p.net)}</b></p><p>${esc(p.note||"")}</p></div>`).join("")); const adjSel=getEl("hrAdjEmp"); if(adjSel){const prev=adjSel.value; adjSel.innerHTML=`<option value="">নির্বাচন</option>`+emps.map(e=>`<option value="${e.id}">${esc(e.name)} (${esc(e.empId)})</option>`).join(""); if(prev) adjSel.value=prev;} setHtml("hrAdjList",!DB.getAdjustments().length?`<p class="muted-text">কোনো এন্ট্রি নেই।</p>`:DB.getAdjustments().slice(0,10).map(a=>`<div class="item-row-card"><p><b>${esc(a.empName)}</b> — ${esc(a.type)}: <b>${money(a.amount)}</b></p><p>${esc(a.reason)}</p></div>`).join(""));}
function updateHrPayPreview(){const base=Number(getVal("hrPayBaseTotal"))||0,bonus=Number(getVal("hrPayBonus"))||0,ded=Number(getVal("hrPayDeduction"))||0; setText("hrPayNetPreview",`নেট প্রদেয়: ${money(Math.max(0,base+bonus-ded))}`);}
["hrPayBaseTotal","hrPayBonus","hrPayDeduction"].forEach(id=>onInput(id,updateHrPayPreview));
onClick("hrCancelBtn",()=>{editingEmpId=null; setHidden("hrCancelBtn",true); ["hrEmpId","hrName","hrPhone","hrBasicSalary","hrAllowance","hrJoinDate"].forEach(i=>setVal(i,""));});
onClick("hrSaveBtn",()=>{const empId=getVal("hrEmpId").trim(),name=getVal("hrName").trim(),role=getVal("hrRole"),phone=getVal("hrPhone").trim(),basic=Number(getVal("hrBasicSalary"))||0,allowance=Number(getVal("hrAllowance"))||0,joinDate=getVal("hrJoinDate")||todayISO(),status=getVal("hrStatus"); if(!name||!validPhone(phone)){setText("hrMsg","নাম ও সঠিক মোবাইল দিন।"); return;} const list=DB.getEmployees(); if(editingEmpId){Object.assign(list.find(x=>x.id===editingEmpId),{empId:empId||`EMP-${100+list.length}`,name,role,phone:cleanPhone(phone),basic,allowance,joinDate,status}); editingEmpId=null; setHidden("hrCancelBtn",true); setText("hrMsg","✅ আপডেট!");} else {list.push({id:Date.now(),empId:empId||`EMP-${100+list.length+1}`,name,role,phone:cleanPhone(phone),basic,allowance,joinDate,status}); setText("hrMsg","✅ যোগ হয়েছে!");} DB.saveEmployees(list); ["hrEmpId","hrName","hrPhone","hrBasicSalary","hrAllowance","hrJoinDate"].forEach(i=>setVal(i,"")); renderAdminHR();});
onClick("hrAdjSaveBtn",()=>{const empId=Number(getVal("hrAdjEmp")),type=getVal("hrAdjType"),amount=Number(getVal("hrAdjAmount"))||0,date=getVal("hrAdjDate")||todayISO(),reason=getVal("hrAdjReason").trim(); const emp=DB.getEmployees().find(e=>e.id===empId); if(!emp||!amount||!reason){setText("hrAdjMsg","কর্মী, টাকা ও কারণ দিন।"); return;} const l=DB.getAdjustments(); l.unshift({id:Date.now(),empId:emp.id,empName:emp.name,type,amount,date,reason}); DB.saveAdjustments(l); setVal("hrAdjAmount",""); setVal("hrAdjReason",""); setText("hrAdjMsg","✅ সংরক্ষিত!"); renderAdminHR();});
onClick("hrPayCancelBtn",()=>setHidden("hrPayBox",true));
onClick("hrPayConfirmBtn",()=>{const emp=DB.getEmployees().find(e=>e.id===payingEmpId); if(!emp) return; const month=getVal("hrPayMonth")||thisMonthISO(),base=Number(getVal("hrPayBaseTotal"))||0,bonus=Number(getVal("hrPayBonus"))||0,ded=Number(getVal("hrPayDeduction"))||0,method=getVal("hrPayMethod"),note=getVal("hrPayNote").trim(),net=Math.max(0,base+bonus-ded); const pr=DB.getPayroll(); pr.unshift({id:Date.now(),empId:emp.id,empName:emp.name,empIdNo:emp.empId,month,base,bonus,deduction:ded,net,method,note,date:todayISO()}); DB.savePayroll(pr); const led=DB.getLedger(); led.unshift({id:Date.now(),type:"ব্যয়",source:`বেতন — ${emp.name} (${month})`,amount:net,date:todayISO(),note:note||"মাসিক বেতন"}); DB.saveLedger(led); setHidden("hrPayBox",true); payingEmpId=null; renderAdminHR(); renderAdminAccounts(); alert(`✅ ${emp.name} কে ${money(net)} বেতন দেওয়া হয়েছে!`);});
onChange("hrAttDate",renderAdminHR);
function renderAdminComplaints(){if(!adminLoggedIn) return; const list=DB.getComplaints(); setHtml("adminComplaintsList",!list.length?`<p class="muted-text">কোনো অভিযোগ নেই।</p>`:list.map(c=>`<div class="item-row-card"><p><b>${esc(c.id)}</b> (${esc(c.orderNo)}) — ${esc(c.type)} <span class="status-pill ${c.status==="সমাধান হয়েছে"?"":"pending"}">${esc(c.status)}</span></p><p>${esc(c.details)} • 📞 ${esc(c.phone)}</p>${c.img?`<img src="${esc(c.img)}" style="max-width:120px;border-radius:8px">`:""}${c.reply?`<p><b>উত্তর:</b> ${esc(c.reply)}</p>`:`<div class="form-grid-2" style="margin-top:8px"><input type="text" id="cmpRep-${c.id}" placeholder="উত্তর লিখুন..."><button class="btn-primary-sm" data-reply-cmp="${c.id}">উত্তর ও সমাধান</button></div>`}</div>`).join("")); getEl("adminComplaintsList")?.querySelectorAll("[data-reply-cmp]").forEach(b=>{b.onclick=()=>{const l2=DB.getComplaints(),c=l2.find(x=>x.id===b.dataset.replyCmp); const reply=getVal(`cmpRep-${c.id}`).trim(); if(!c||!reply) return; c.reply=reply; c.status="সমাধান হয়েছে"; DB.saveComplaints(l2); renderAdminComplaints(); renderAdminStats();};});}
function renderCustomPolicies(){const list=DB.getPolicies(); setHtml("customAdminPoliciesList",!list.length?"":list.map(p=>`<li><strong>${esc(p.order?p.order+". ":"")}${esc(p.title)}:</strong> ${esc(p.body)}</li>`).join(""));}
function renderAdminPolicies(){if(!adminLoggedIn) return; const list=DB.getPolicies(); setHtml("admPolicyList",!list.length?`<p class="muted-text">কোনো কাস্টম নীতিমালা নেই।</p>`:list.map(p=>`<div class="item-row-card"><p><b>${esc(p.order?p.order+". ":"")}${esc(p.title)}</b></p><p>${esc(p.body)}</p><div class="btn-row"><button class="btn-outline-sm" data-epol="${p.id}">এডিট</button><button class="btn-danger-sm" data-dpol="${p.id}">ডিলিট</button></div></div>`).join("")); getEl("admPolicyList")?.querySelectorAll("[data-epol]").forEach(b=>{b.onclick=()=>{const p=list.find(x=>x.id===Number(b.dataset.epol)); if(!p) return; editingPolicyId=p.id; setVal("admPolicyTitle",p.title); setVal("admPolicyOrder",p.order||""); setVal("admPolicyBody",p.body); setHidden("admPolicyCancelBtn",false);};}); getEl("admPolicyList")?.querySelectorAll("[data-dpol]").forEach(b=>{b.onclick=()=>{if(!confirm("মুছবেন?")) return; DB.savePolicies(list.filter(x=>x.id!==Number(b.dataset.dpol))); renderAdminPolicies(); renderCustomPolicies();};});}
onClick("admPolicyCancelBtn",()=>{editingPolicyId=null; setHidden("admPolicyCancelBtn",true); ["admPolicyTitle","admPolicyOrder","admPolicyBody"].forEach(i=>setVal(i,""));});
onClick("admPolicySaveBtn",()=>{const title=getVal("admPolicyTitle").trim(),order=getVal("admPolicyOrder").trim(),body=getVal("admPolicyBody").trim(); if(!title||!body){setText("admPolicyMsg","শিরোনাম ও বিবরণ দিন।"); return;} const list=DB.getPolicies(); if(editingPolicyId){Object.assign(list.find(x=>x.id===editingPolicyId),{title,order,body}); editingPolicyId=null; setHidden("admPolicyCancelBtn",true); setText("admPolicyMsg","✅ আপডেট!");} else {list.push({id:Date.now(),title,order,body}); setText("admPolicyMsg","✅ যোগ হয়েছে!");} DB.savePolicies(list); ["admPolicyTitle","admPolicyOrder","admPolicyBody"].forEach(i=>setVal(i,"")); renderAdminPolicies(); renderCustomPolicies();});
function loadAdminSettingsForm(){setVal("setTickerText",settings.tickerText); if(getEl("setTickerActive")) getEl("setTickerActive").checked=!!settings.tickerActive; setVal("setBkashMerchant",settings.bkashMerchant); setVal("setNagadNo",settings.nagadNo); setVal("setRocketNo",settings.rocketNo); setVal("setBankInfo",settings.bankInfo); setVal("setWelcomeBonus",settings.welcomeBonus); setVal("setCashbackPct",settings.cashbackPct); setVal("setServiceCharge",settings.serviceCharge); setVal("setLateTime",settings.lateTime); setVal("setAdminPin",settings.adminPin);}
onClick("saveSettingsBtn",()=>{settings={...settings,tickerText:getVal("setTickerText").trim()||settings.tickerText,tickerActive:!!getEl("setTickerActive")?.checked,bkashMerchant:getVal("setBkashMerchant").trim()||settings.bkashMerchant,nagadNo:getVal("setNagadNo").trim(),rocketNo:getVal("setRocketNo").trim(),bankInfo:getVal("setBankInfo").trim(),welcomeBonus:Number(getVal("setWelcomeBonus"))||0,cashbackPct:Number(getVal("setCashbackPct"))||0,serviceCharge:Number(getVal("setServiceCharge"))||25,lateTime:getVal("setLateTime")||"09:30",adminPin:getVal("setAdminPin").trim()||settings.adminPin}; DB.saveSettings(settings); renderJobTicker(); setText("settingsMsg","✅ সেটিংস সংরক্ষিত!");});
onClick("resetDemoDataBtn",()=>{if(!confirm("সব ডেটা রিসেট করবেন?")) return; ["tb_orders_v3","tb_parcels_v3","tb_reps_v3","tb_biz_v3","tb_ledger_v3","tb_hr_v3","tb_payroll_v3","tb_hr_adj_v3","tb_att_v3","tb_jobs_v3","tb_cmp_v3","tb_topups_v3","tb_policies_v3","tb_customer_v3"].forEach(k=>localStorage.removeItem(k)); categories=JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)); products=JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)); settings=JSON.parse(JSON.stringify(DEFAULT_SETTINGS)); DB.saveCats(categories); DB.saveProducts(products); DB.saveSettings(settings); setVal("hrAttDate",todayISO()); renderCategoryChipsAndSelects(); drawProducts(); renderAdminAll(); renderCustomerAccount(); setText("settingsMsg","✅ রিসেট হয়েছে!");});
setVal("hrAttDate",todayISO()); setVal("accDate",todayISO()); setVal("hrAdjDate",todayISO()); setVal("hrJoinDate",todayISO());
renderJobTicker(); updateLocationBadges(); renderCategoryChipsAndSelects(); renderCustomerAccount(); renderCustomPolicies(); drawProducts(); updateCartUI();
onSnapshot(fsDocRef,(snap)=>{if(!snap.exists()) return; const cloud=snap.data(); _applying=true; try{Object.entries(cloud).forEach(([k,v])=>{if(k&&v!==undefined){if((k==="tb_products_v3"||k==="tb_cats_v3")&&Array.isArray(v)&&v.length===0) return; localStorage.setItem(k,JSON.stringify(v));}}); categories=DB.getCats(); products=DB.getProducts(); settings=DB.getSettings(); activeLocation=DB.getLocation(); if(!products?.length){products=JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)); DB.saveProducts(products);} if(!categories?.length){categories=JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)); DB.saveCats(categories);} renderJobTicker(); updateLocationBadges(); renderCategoryChipsAndSelects(); renderCustomerAccount(); renderCustomPolicies(); drawProducts(); updateCartUI(); if(getEl("ordersView")?.classList.contains("show")){renderMyOrders(); renderMyComplaints();} if(currentRepSession) renderRepWorkspace(); if(adminLoggedIn) renderAdminAll();} finally {_applying=false;}});

/* ===== TATKA BAZAR v11 — SEPARATED ROLES: Admin / Accounts / HR / Rep ===== */
/* Admin এর কাজ শুধু Admin এ, Accounts এর কাজ শুধু Accounts এ, HR এর কাজ শুধু HR এ। */
function getRoleCreds(role){const d={admin:{user:"admin",pass:"1234"},accounts:{user:"accounts",pass:"1234"},hr:{user:"hr",pass:"1234"}}; const s=DB.getSettings?DB.getSettings():settings; const saved=(s&&s.roleCreds&&s.roleCreds[role])||null; return saved||d[role];}
function saveRoleCreds(role,user,pass){const s=DB.getSettings(); s.roleCreds=s.roleCreds||{}; s.roleCreds[role]={user,pass}; DB.saveSettings(s); settings=s; return true;}
function getBankAccounts(){const s=DB.getSettings(); return Array.isArray(s.bankAccounts)?s.bankAccounts:[];}
function saveBankAccounts(list){const s=DB.getSettings(); s.bankAccounts=list; DB.saveSettings(s); settings=s;}
function getRepPayments(){try{const o=localStorage.getItem("tatka_rep_payments"); if(o){const v=JSON.parse(o); if(Array.isArray(v)&&v.length){localStorage.removeItem("tatka_rep_payments"); DB.set("tb_reppay_v3",v); return v;}}}catch{} try{return DB.get("tb_reppay_v3",[]);}catch{return [];}}
function saveRepPayments(list){DB.set("tb_reppay_v3",list);}
function getSitePages(){try{const o=localStorage.getItem("tatka_site_pages"); if(o){const v=JSON.parse(o); if(v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length){localStorage.removeItem("tatka_site_pages"); DB.set("tb_sitepages_v3",v); return v;}}}catch{} try{return DB.get("tb_sitepages_v3",{});}catch{return {};}}
function saveSitePages(o){DB.set("tb_sitepages_v3",o);}
function getLeaves(){try{const o=localStorage.getItem("tatka_leaves"); if(o){const v=JSON.parse(o); if(Array.isArray(v)&&v.length){localStorage.removeItem("tatka_leaves"); DB.set("tb_leaves_v3",v); return v;}}}catch{} try{return DB.get("tb_leaves_v3",[]);}catch{return [];}}
function saveLeaves(l){DB.set("tb_leaves_v3",l);}
function getIncentives(){try{const o=localStorage.getItem("tatka_incentives"); if(o){const v=JSON.parse(o); if(Array.isArray(v)&&v.length){localStorage.removeItem("tatka_incentives"); DB.set("tb_incentives_v3",v); return v;}}}catch{} try{return DB.get("tb_incentives_v3",[]);}catch{return [];}}
function saveIncentives(l){DB.set("tb_incentives_v3",l);}
/* --- Accounts login + workspace (Accounts-only) --- */
onClick("accountsLoginBtn",()=>{const c=getRoleCreds("accounts"); if(getVal("accountsUserInput").trim()!==c.user||getVal("accountsPassInput")!==c.pass){setText("accountsLoginMsg","ভুল ইউজার / পাসওয়ার্ড!"); return;} accountsLoggedIn=true; setHidden("accountsAuthBox",true); setHidden("accountsWorkspace",false); renderAccountsWorkspace();});
onClick("accountsLogoutBtn",()=>{accountsLoggedIn=false; setHidden("accountsAuthBox",false); setHidden("accountsWorkspace",true);});
onClick("accountsChangePassBtn",()=>{const u=getVal("accountsNewUser").trim(),p=getVal("accountsNewPass").trim(); if(!u||!p){setText("accountsPassMsg","ইউজার + পাসওয়ার্ড দিন।"); return;} saveRoleCreds("accounts",u,p); setText("accountsPassMsg","✅ Accounts পাসওয়ার্ড বদলে গেছে।");});

/* v15: চূড়ান্ত = শুধু "ডেলিভারি সম্পন্ন". অপেক্ষমান অর্ডার লাভে ধরা হবে না। তারিখ = o.date না থাকলে createdAt থেকে। */
function orderDateOf(o){ return (o.date||"").slice(0,10) || (o.createdAt||"").slice(0,10) || ""; }
function isFinalOrder(o){ return o.status==="ডেলিভারি সম্পন্ন"; }

function renderAccountsWorkspace(){if(!accountsLoggedIn) return; const orders=DB.getOrders(),parcels=DB.getParcels(),ledger=DB.getLedger(); const from=getVal("accStatsFrom"),to=getVal("accStatsTo")||from; const inRange=(d)=>!from||((d||"").slice(0,10)>=from&&(d||"").slice(0,10)<=to); const finalOrders=orders.filter(o=>isFinalOrder(o)&&inRange(orderDateOf(o))); let sales=0,cost=0,ser=0,trans=0; finalOrders.forEach(o=>{sales+=Number(o.grandTotal||0); cost+=Number(o.actualCost||0); ser+=Number(o.serviceCharge||0); trans+=Number(o.deliveryCharge||0);}); const prodProfit=finalOrders.reduce((s,o)=>s+(Number(o.grandTotal||0)-Number(o.actualCost||0)-Number(o.serviceCharge||0)-Number(o.deliveryCharge||0)),0); const ledIn=ledger.filter(e=>inRange(e.date)); let fine=0,otherInc=0,exp=0; ledIn.forEach(e=>{if(e.type==="আয়"){if((e.source||"").includes("জরিমানা")) fine+=Number(e.amount)||0; else otherInc+=Number(e.amount)||0;} else exp+=Number(e.amount)||0;}); const totalInc=prodProfit+ser+trans+fine+otherInc; const profit=totalInc-exp; setHtml("accountsStatsGrid",`<div class="stat-card"><small>চূড়ান্ত অর্ডার</small><strong>${toBnDigits(finalOrders.length)} টি</strong></div><div class="stat-card"><small>ডেলিভারি সম্পন্ন</small><strong>${toBnDigits(finalOrders.length)} টি</strong></div><div class="stat-card"><small>মোট বিক্রয় ${from?"("+from+" থেকে "+(to||from)+")":""}</small><strong>${money(sales)}</strong></div><div class="stat-card"><small>পণ্য ক্রয়ের মোট টাকা</small><strong>${money(cost)}</strong></div><div class="stat-card"><small>মোট আয়</small><strong>${money(totalInc)}</strong></div><div class="stat-card"><small>মোট ব্যয়</small><strong>${money(exp)}</strong></div><div class="stat-card"><small>${profit>=0?"✅ লাভ":"❌ ক্ষতি"}</small><strong>${money(profit)}</strong></div>`); setHtml("accIncomeBreakdown",`<div class="item-row-card"><p>📦 পণ্য বিক্রয় লাভ (বিক্রয়মূল্য − ক্রয়মূল্য): <b>${money(prodProfit)}</b></p><p>🛎️ সার্ভিস চার্জ: <b>${money(ser)}</b> • 🚚 পরিবহন চার্জ: <b>${money(trans)}</b></p><p>⚠️ কর্মীর জরিমানা থেকে আয়: <b>${money(fine)}</b> • ➕ অন্যান্য আয়: <b>${money(otherInc)}</b></p><p>💰 মোট আয়: <b>${money(totalInc)}</b></p></div>`);
 setHtml("accLedgerList2",!ledger.length?`<p class="muted-text">কোনো লেজার নেই।</p>`:ledger.slice(-30).reverse().map(e=>`<div class="item-row-card"><p><b>${esc(e.source)}</b> — ${money(e.amount)} (${esc(e.type)})</p><p>${esc(e.date||"")} • ${esc(e.note||"")}</p></div>`).join(""));
 const pays=getRepPayments(); setHtml("accRepPayList",!pays.length?`<p class="muted-text">প্রতিনিধিকে এখনো টাকা দেওয়ার রেকর্ড নেই।</p>`:pays.slice(-30).reverse().map(p=>`<div class="item-row-card"><p><b>${esc(p.repName)}</b> — ${money(p.amount)} ${p.market?`• 🏪 মার্কেট: ${esc(p.market)}`:""}</p><p>অর্ডার: ${esc(p.orderNo)} • তারিখ: ${esc(p.date)} • ${esc(p.note||"")}</p></div>`).join(""));
 const banks=getBankAccounts(); setHtml("accBankList",!banks.length?`<p class="muted-text">কোনো ব্যাংক একাউন্ট যোগ হয়নি।</p>`:banks.map(b=>`<div class="item-row-card"><p><b>${esc(b.bank)}</b> — ${esc(b.accNo)}</p><p>${esc(b.holder||"")} • ${esc(b.branch||"")}</p></div>`).join(""));
 const byDay={}; finalOrders.forEach(o=>{ const d=orderDateOf(o)||"তারিখ নেই"; byDay[d]=(byDay[d]||0)+Number(o.grandTotal||0);}); const prs=DB.getPayroll(); setHtml("accPayrollList",!prs.length?`<p class="muted-text">এখনো কোনো বেতন / ভাতা দেওয়া হয়নি।</p>`:prs.slice(0,30).map(p=>`<div class="item-row-card"><p><b>${esc(p.empName||"")}</b> (${esc(p.empIdNo||"")}) • ${esc((DB.getEmployees().find(e=>e.id===p.empId)||{}).role||"")}</p><p>মাস: ${esc(p.month||"")} • বেস: ${money(p.base)} • বোনাস: ${money(p.bonus)} • কাটা: ${money(p.deduction)} • <b>নেট: ${money(p.net)}</b> • ${esc(p.method||"")}</p></div>`).join("")); renderRepPayPanel(); renderWalletLedger(getVal('walletLedgerDate')); renderAccountsFinalReport(); setHtml("accSalesReport",Object.keys(byDay).length?Object.entries(byDay).sort().reverse().slice(0,30).map(([d,v])=>`<div class="item-row-card"><p><b>${esc(d)}</b> — বিক্রয়: ${money(v)}</p></div>`).join(""):`<p class="muted-text">সেলস রিপোর্ট নেই।</p>`);}
/* --- HR login (HR-only, salary hidden without login) --- */
onClick("hrLoginBtn",()=>{const c=getRoleCreds("hr"); if(getVal("hrUserInput").trim()!==c.user||getVal("hrPassInput")!==c.pass){setText("hrLoginMsg","ভুল ইউজার / পাসওয়ার্ড!"); return;} hrLoggedIn=true; setHidden("hrAuthBox",true); setHidden("hrWorkspace",false); renderAdminHR();});
onClick("hrLogoutBtn",()=>{hrLoggedIn=false; setHidden("hrAuthBox",false); setHidden("hrWorkspace",true);});
onClick("hrChangePassBtn",()=>{const u=getVal("hrNewUser").trim(),p=getVal("hrNewPass").trim(); if(!u||!p){setText("hrPassMsg","ইউজার + পাসওয়ার্ড দিন।"); return;} saveRoleCreds("hr",u,p); setText("hrPassMsg","✅ HR পাসওয়ার্ড বদলে গেছে।");});
/* --- Admin own password --- */
onClick("adminChangePassBtn",()=>{const u=getVal("adminNewUser").trim(),p=getVal("adminNewPass").trim(); if(!u||!p){setText("adminPassMsg","ইউজার + পাসওয়ার্ড দিন।"); return;} saveRoleCreds("admin",u,p); setText("adminPassMsg","✅ Admin পাসওয়ার্ড বদলে গেছে। পরেরবার নতুনটা দিয়ে ঢুকবেন।");});
/* --- Admin: Rep payment per order, date-wise --- */
function renderRepPayPanel(){const orders=DB.getOrders(),reps=DB.getReps().filter(r=>r.status==="approved"); const oSel=getEl("repPayOrder"),rSel=getEl("repPayRep"); if(oSel) oSel.innerHTML=orders.map(o=>`<option value="${esc(o.orderNo)}">${esc(o.orderNo)} — ${esc(o.customerName||"গ্রাহক")}</option>`).join(""); if(rSel) rSel.innerHTML=reps.map(r=>`<option value="${r.id}">${esc(r.name)} (${esc(r.market||"")})</option>`).join(""); const pays=getRepPayments(); setHtml("repPayList",!pays.length?`<p class="muted-text">এখনো রেকর্ড নেই।</p>`:pays.slice(-50).reverse().map(p=>`<div class="item-row-card"><p><b>${esc(p.repName)}</b> — ${money(p.amount)}</p><p>অর্ডার: ${esc(p.orderNo)} ${p.market?`• 🏪 মার্কেট: ${esc(p.market)}`:""} • তারিখ: ${esc(p.date)} • ${esc(p.note||"")}</p></div>`).join("")); const byRep={}; pays.forEach(p=>{byRep[p.repName]=(byRep[p.repName]||0)+Number(p.amount||0);}); const sumHtml=Object.entries(byRep).map(([n,v])=>`<b>${esc(n)}: ${money(v)}</b>`).join(" • "); if(sumHtml) setHtml("repPayList",`<p>মোট দেওয়া — ${sumHtml}</p>`+getEl("repPayList").innerHTML); }
onClick("repPaySaveBtn",()=>{if(!adminLoggedIn&&!accountsLoggedIn) return; const orderNo=getVal("repPayOrder"),repId=Number(getVal("repPayRep")),amount=Number(getVal("repPayAmount"))||0,date=getVal("repPayDate")||todayISO(),note=getVal("repPayNote").trim(); const rep=DB.getReps().find(r=>Number(r.id)===repId); if(!orderNo||!rep||!amount){setText("repPayMsg","অর্ডার + প্রতিনিধি + টাকা দিন।"); return;} const market=getVal("repPayMarket").trim()||rep.market||""; const pays=getRepPayments(); pays.push({id:Date.now(),orderNo,repId,repName:rep.name,market,amount,date,note}); saveRepPayments(pays); setText("repPayMsg","✅ টাকা দেওয়া সেভ হয়েছে।"); renderRepPayPanel(); if(typeof accountsLoggedIn!=="undefined"&&accountsLoggedIn) renderAccountsWorkspace();});
/* --- Admin: multiple bank accounts --- */
function renderBankPanel(){const banks=getBankAccounts(); setHtml("bankList",!banks.length?`<p class="muted-text">কোনো ব্যাংক যোগ হয়নি।</p>`:banks.map((b,i)=>`<div class="item-row-card"><p><b>${esc(b.bank)}</b> — ${esc(b.accNo)}</p><p>${esc(b.holder||"")} • ${esc(b.branch||"")}</p><button class="btn-outline-sm" data-del-bank="${i}">✕ মুছুন</button></div>`).join("")); getEl("bankList")?.querySelectorAll("[data-del-bank]").forEach(btn=>{btn.onclick=()=>{const l=getBankAccounts(); l.splice(Number(btn.dataset.delBank),1); saveBankAccounts(l); renderBankPanel();};});}
onClick("bankAddBtn",()=>{if(!adminLoggedIn) return; const bank=getVal("bankName").trim(),accNo=getVal("bankAccNo").trim(),branch=getVal("bankBranch").trim(),holder=getVal("bankHolder").trim(); if(!bank||!accNo){setText("bankMsg","ব্যাংক + একাউন্ট নম্বর দিন।"); return;} const l=getBankAccounts(); l.push({bank,accNo,branch,holder}); saveBankAccounts(l); setText("bankMsg","✅ ব্যাংক যোগ হয়েছে।"); renderBankPanel();});
/* --- Admin: registered customers + wallet --- */
function renderAdminCustomers(){let list=[]; try{list=Object.values(DB.getCustAccounts()||{}).map(a=>({name:a.name||"গ্রাহক",phone:a.phone||"—",wallet:a.walletBalance||0,orders:0,total:0}));}catch{} const fromOrders={}; DB.getOrders().forEach(o=>{const key=(o.customerPhone||o.phone||"")+"|"+(o.customerName||o.name||""); if(key.trim()!=="|") fromOrders[key]={name:o.customerName||o.name||"গ্রাহক",phone:o.customerPhone||o.phone||"—",orders:(fromOrders[key]?.orders||0)+1,total:(fromOrders[key]?.total||0)+Number(o.grandTotal||0)};}); const merged=[...list]; Object.values(fromOrders).forEach(c=>{const ex2=merged.find(m=>m.phone===c.phone); if(ex2){ex2.orders=(ex2.orders||0)+c.orders; ex2.total=(ex2.total||0)+c.total;} else merged.push({...c,wallet:0});}); const self=DB.getCustomer(); setHtml("adminCustomersList",!merged.length&&!self?`<p class="muted-text">এখনো নিবন্ধিত গ্রাহক নেই।</p>`:merged.map(c=>`<div class="item-row-card"><p><b>${esc(c.name)}</b> — ${esc(c.phone)}</p><p>অর্ডার: ${toBnDigits(c.orders||0)} • মোট কেনা: ${money(c.total||0)} • ওয়ালেট ব্যালেন্স: <b>${money(c.wallet||0)}</b></p><div class="btn-row"><button class="btn-primary-sm" data-reset-pin="${esc(c.phone)}">🔑 PIN রিসেট</button></div></div>`).join("")+(self?`<div class="item-row-card"><p><b>${esc(self.name||"এই ডিভাইসের গ্রাহক")}</b> — ${esc(self.phone||"")}</p><p>ওয়ালেট ব্যালেন্স: <b>${money(self.walletBalance||self.wallet||0)}</b></p>${self.phone?`<div class="btn-row"><button class="btn-primary-sm" data-reset-pin="${esc(self.phone)}">🔑 PIN রিসেট</button></div>`:""}</div>`:"")); getEl("adminCustomersList")?.querySelectorAll("[data-reset-pin]").forEach(b=>{b.onclick=()=>{if(!adminLoggedIn) return; const ph=cleanPhone(b.dataset.resetPin); const accts=DB.getCustAccounts(); const acct=accts[ph]; if(!acct){alert("অ্যাকাউন্ট পাওয়া যায়নি।"); return;} const np=(prompt(`নতুন PIN দিন (${acct.name||""} — ${ph}) — ৪ সংখ্যা`,"")||"").trim(); if(!/^\d{4}$/.test(np)){alert("৪ সংখ্যার PIN দিন।"); return;} acct.pin=np; DB.saveCustAccounts(accts); const cust=DB.getCustomer(); if(cust&&cleanPhone(cust.phone)===ph){cust.pin=np; DB.saveCustomer(cust);} renderAdminCustomers(); alert(`✅ PIN রিসেট হয়েছে। গ্রাহককে নতুন PIN দিন: ${np}`);};});}
/* --- Admin: site pages (About / Services / How / Contact / Identity / Vision) --- */
function renderSitePages(){const pages=getSitePages(); const keys={about:"About us",services:"সেবা সমূহ",how:"যেভাবে কাজ করে",contact:"Contact us",identity:"আমাদের পরিচয়",vision:"লক্ষ্য ও ভবিষ্যৎ পরিকল্পনা"}; setHtml("sitePageList",Object.keys(pages).length?Object.entries(pages).map(([k,p])=>`<div class="item-row-card"><p><b>${esc(keys[k]||k)} — ${esc(p.title||"")}</b></p><p>${esc((p.body||"").slice(0,200))}</p></div>`).join(""):`<p class="muted-text">এখনো কোনো পেজ এডিট হয়নি। নিচে লিখে সেভ করুন।</p>`);}
onClick("sitePageSaveBtn",()=>{if(!adminLoggedIn) return; const key=getVal("sitePageKey"),title=getVal("sitePageTitle").trim(),body=getVal("sitePageBody").trim(); if(!body){setText("sitePageMsg","লেখা দিন।"); return;} const p=getSitePages(); p[key]={title,body,updatedAt:todayISO()}; saveSitePages(p); setText("sitePageMsg","✅ পেজ সেভ হয়েছে।"); renderSitePages();});
/* --- HR: leave + incentive (5%) --- */
function renderLeaveInc(){const emps=DB.getEmployees(); const eSel=getEl("leaveEmp"),iSel=getEl("incEmp"); if(eSel) eSel.innerHTML=emps.map(e=>`<option value="${e.empId}">${esc(e.name)} (${esc(e.empId)})</option>`).join(""); if(iSel) iSel.innerHTML=emps.map(e=>`<option value="${e.empId}">${esc(e.name)} (${esc(e.empId)})</option>`).join(""); const leaves=getLeaves(); setHtml("leaveList",!leaves.length?`<p class="muted-text">ছুটির রেকর্ড নেই।</p>`:leaves.slice(-30).reverse().map(l=>{const used=leaves.filter(x=>x.empId===l.empId&&x.type==="ছুটি নিলো").length; const left=Math.max(0,12-used); return `<div class="item-row-card"><p><b>${esc(l.empName)}</b> — ${esc(l.type)} • ${esc(l.date)}</p><p>এই কর্মীর মোট ছুটি নেওয়া: ${toBnDigits(used)} দিন • জমা বাকি: ${toBnDigits(left)} দিন</p></div>`;}).join("")); const incs=getIncentives(); setHtml("incList",!incs.length?`<p class="muted-text">ইনসেনটিভ হিসাব নেই।</p>`:incs.slice(-30).reverse().map(x=>`<div class="item-row-card"><p><b>${esc(x.empName)}</b> — ${esc(x.month)}</p><p>লাভ: ${money(x.profit)} • ইনসেনটিভ (৫%): <b>${money(x.amount)}</b> • ${esc(x.status)}</p></div>`).join(""));}
onClick("leaveSaveBtn",()=>{if(!hrLoggedIn) return; const empId=getVal("leaveEmp"),date=getVal("leaveDate")||todayISO(),type=getVal("leaveType"); const emp=DB.getEmployees().find(e=>e.empId===empId); if(!emp){setText("leaveMsg","কর্মী বেছে নিন।"); return;} const l=getLeaves(); l.push({id:Date.now(),empId,empName:emp.name,date,type}); saveLeaves(l); setText("leaveMsg","✅ ছুটি সেভ হয়েছে।"); renderLeaveInc();});
onClick("incCalcBtn",()=>{if(!hrLoggedIn) return; const empId=getVal("incEmp"),month=getVal("incMonth"),profit=Number(getVal("incProfit"))||0; const emp=DB.getEmployees().find(e=>e.empId===empId); if(!emp||!profit){setText("incMsg","কর্মী + লাভের টাকা দিন।"); return;} const amount=Math.round(profit*0.05); const l=getIncentives(); l.push({id:Date.now(),empId,empName:emp.name,month,profit,amount,status:"অনুমোদনের অপেক্ষায়"}); saveIncentives(l); setText("incMsg",`✅ ইনসেনটিভ: ${money(amount)} (লাভ ${money(profit)} এর ৫%) — পরের মাসে আলাদাভাবে দেওয়া হবে।`); renderLeaveInc();});
/* Wire new admin sub-tabs */
(function(){const extra=[["admTabRepPay","admPanelRepPay"],["admTabBank","admPanelBank"],["admTabCustomers","admPanelCustomers"],["admTabPages","admPanelPages"]]; extra.forEach(([tab,panel])=>{const b=getEl(tab); if(b) b.onclick=()=>{document.querySelectorAll(".asub").forEach(x=>x.classList.remove("active")); b.classList.add("active"); document.querySelectorAll(".adm-panel").forEach(p=>p.classList.remove("show")); getEl(panel)?.classList.add("show"); if(panel==="admPanelRepPay") renderRepPayPanel(); if(panel==="admPanelBank") renderBankPanel(); if(panel==="admPanelCustomers") renderAdminCustomers(); if(panel==="admPanelPages") renderSitePages();};});})();

/* v13 PAYMENT FIX + WALLET LEDGER */
const COMPANY_BANK_SEED = {bank:"Dutch-Bangla Bank PLC", accNo:"1801100373127", branch:"Satkhira", holder:"Moral Tiles City"};
function ensureCompanyBankSeeded(){ try{ const s=DB.getSettings(); const banks=Array.isArray(s.bankAccounts)?s.bankAccounts:[]; const has=banks.some(b=> String(b.accNo||'').replace(/\D/g,'')==='1801100373127'); if(!has){ banks.unshift({bank:'Dutch-Bangla Bank PLC', accNo:'1801100373127', branch:'Satkhira', holder:'Moral Tiles City'}); s.bankAccounts=banks; DB.saveSettings(s); settings=s; } }catch(e){} }
function walletLedgerAdd(entry){ try{ const list = DB.get('walletLedger') || []; list.unshift({id:'WL'+Date.now()+Math.floor(Math.random()*1000), date: entry.date || new Date().toISOString().slice(0,10), time: new Date().toLocaleTimeString('bn-BD'), customer: entry.customer||'', type: entry.type||'', method: entry.method||'', amount: Number(entry.amount)||0, trxId: entry.trxId||'', bankRef: entry.bankRef||'', orderNo: entry.orderNo||'', balanceAfter: entry.balanceAfter ?? '', note: entry.note||''}); DB.set('walletLedger', list); }catch(e){} }
function renderWalletLedger(filterDate){ try{ const el=getEl('walletLedgerList'); if(!el) return; const list=DB.get('walletLedger')||[]; const rows = filterDate ? list.filter(r=> r.date===filterDate) : list; el.innerHTML = rows.length ? rows.slice(0,50).map(r=> '<div class="ledger-row"><b>'+r.date+'</b> • '+(r.type==='জমা'?'🟢 জমা':'🔴 খরচ')+' • '+r.customer+' • '+r.method+' • ৳'+r.amount.toLocaleString('bn-BD')+(r.trxId?' • TrxID: '+r.trxId:'')+(r.bankRef?' • ব্যাংক: '+r.bankRef:'')+(r.orderNo?' • অর্ডার: '+r.orderNo:'')+(r.balanceAfter!==''?' • বাকি: ৳'+Number(r.balanceAfter).toLocaleString('bn-BD'):'')+'</div>').join('') : '<p class="muted-text">এখনো কোনো ওয়ালেট লেনদেন নেই।</p>'; }catch(e){} }
function renderAccountsFinalReport(){ try{ const el=getEl('accFinalReport'); if(!el) return; const from=getVal('accReportDate'), to=getVal('accReportDateTo')||from; const orders=DB.getOrders().filter(o=> isFinalOrder(o) && (!from || (orderDateOf(o)>=from && orderDateOf(o)<=to))); let prodProfit=0, ser=0, trans=0; orders.forEach(o=>{ prodProfit += (Number(o.grandTotal||0)-Number(o.actualCost||0)-Number(o.serviceCharge||0)-Number(o.deliveryCharge||0)); ser+=Number(o.serviceCharge||0); trans+=Number(o.deliveryCharge||0); }); const ledger=DB.getLedger().filter(e=> (!from || ((e.date||'').slice(0,10)>=from && (e.date||'').slice(0,10)<=to))); let fine=0, otherInc=0, exp=0; ledger.forEach(e=>{ if(e.type==='আয়'){ if((e.source||"").includes("জরিমানা")) fine+=Number(e.amount)||0; else otherInc+=Number(e.amount)||0; } else exp+=Number(e.amount)||0; }); const totalInc=prodProfit+ser+trans+fine+otherInc; const profit=totalInc-exp; el.innerHTML=`<div class="item-row-card"><p>📦 পণ্য বিক্রয় লাভ (বিক্রয় − ক্রয়): <b>${money(prodProfit)}</b></p><p>🛎️ সার্ভিস চার্জ: <b>${money(ser)}</b> • 🚚 পরিবহন চার্জ: <b>${money(trans)}</b> • ➕ অন্যান্য আয়: <b>${money(otherInc)}</b></p><p>💰 মোট আয়: <b>${money(totalInc)}</b> • 🧾 মোট ব্যয়: <b>${money(exp)}</b></p><p><b>${profit>=0?'✅ লাভ':'❌ ক্ষতি'}: ${money(profit)}</b> ${from?('('+(from||'')+' থেকে '+(to||'')+')'):''}</p></div>`; }catch(e){} }
onClick('accReportBtn',()=>renderAccountsFinalReport());
onClick('walletLedgerFilterBtn',()=>renderWalletLedger(getVal('walletLedgerDate')));
onClick('accStatsFilterBtn',()=>renderAccountsWorkspace());
/* ===== Tatka Bazar HR Approval Chain - APPEND ONLY - v21 ===== */
/* HR -> Admin Verify -> CEO (Sumaiya, PIN 1234) -> Accounts Pay -> Receipt + Ledger */
/* Paste this whole block at the VERY END of app.js. Do not delete anything above. */
let ceoUnlocked = false;
const getApprovals = () => DB.get("tb_hr_approvals_v3", []);
const saveApprovals = (l) => DB.set("tb_hr_approvals_v3", l);
const apprStatusBn = (s) => s === "hr_sent" ? "HR পাঠিয়েছে - Admin যাচাই বাকি" : s === "admin_verified" ? "Admin যাচাই হয়েছে - CEO অনুমোদন বাকি" : s === "ceo_approved" ? "CEO অনুমোদন হয়েছে - Accounts পেমেন্ট বাকি" : s === "paid" ? "পেমেন্ট হয়েছে + রশিদ" : s === "rejected" ? "বাতিল হয়েছে" : s;
function sendApproval(kind, title, empName, amount, meta){
  const l = getApprovals();
  l.unshift({ id: Date.now() + Math.floor(Math.random()*1000), kind, title, empName: empName || "-", amount: Number(amount) || 0, meta: meta || {}, status: "hr_sent", date: todayISO(), createdAt: new Date().toISOString() });
  saveApprovals(l); renderApprovalQueues();
  return true;
}
function renderApprovalQueues(){
  const all = getApprovals();
  const hrBox = getEl("hrApprovalQueue");
  if(hrBox){
    const mine = all.filter(a => a.status !== "paid" && a.status !== "rejected");
    hrBox.innerHTML = mine.length ? mine.map(a => `<div class="stack-item"><b>${esc(a.title)}</b> - ${esc(a.empName)} - ${money(a.amount)}<br><small>${apprStatusBn(a.status)} | ${a.date}</small></div>`).join("") : "<p class='muted-text'>এখনো অনুমোদনে কিছু পাঠানো হয়নি।</p>";
  }
  const admBox = getEl("adminVerifyQueue");
  if(admBox){
    const list = all.filter(a => a.status === "hr_sent");
    admBox.innerHTML = list.length ? list.map(a => `<div class="stack-item"><b>${esc(a.title)}</b> - ${esc(a.empName)} - ${money(a.amount)}<br><small>${a.date} | ${esc((a.meta && a.meta.note) || "")}</small><div class="btn-row"><button class="btn-primary-sm" onclick="window.__tbAdminVerify(${a.id})">যাচাই করে CEO-এর কাছে পাঠান</button><button class="btn-outline-sm" onclick="window.__tbReject(${a.id},'Admin')">বাতিল</button></div></div>`).join("") : "<p class='muted-text'>Admin যাচাইয়ের জন্য কিছু আসেনি।</p>";
  }
  const ceoBox = getEl("ceoApprovalQueue");
  if(ceoBox){
    if(!ceoUnlocked){ ceoBox.innerHTML = "<p class='muted-text'>CEO PIN দিয়ে ঘর খুলুন। ডিফল্ট PIN: 1234</p>"; }
    else {
      const list = all.filter(a => a.status === "admin_verified");
      ceoBox.innerHTML = list.length ? list.map(a => `<div class="stack-item"><b>${esc(a.title)}</b> - ${esc(a.empName)} - ${money(a.amount)}<br><small>${a.date}</small><div class="btn-row"><button class="btn-primary-sm" onclick="window.__tbCeoApprove(${a.id})">CEO অনুমোদন দিন</button><button class="btn-outline-sm" onclick="window.__tbReject(${a.id},'CEO')">বাতিল</button></div></div>`).join("") : "<p class='muted-text'>CEO অনুমোদনের জন্য কিছু আসেনি।</p>";
    }
  }
  const payBox = getEl("accountsPayQueue");
  if(payBox){
    const list = all.filter(a => a.status === "ceo_approved");
    payBox.innerHTML = list.length ? list.map(a => `<div class="stack-item"><b>${esc(a.title)}</b> - ${esc(a.empName)} - ${money(a.amount)}<br><small>${a.date} | CEO অনুমোদিত</small><div class="btn-row"><button class="btn-primary-sm" onclick="window.__tbPay(${a.id})">পেমেন্ট দিন + রশিদ</button></div></div>`).join("") : "<p class='muted-text'>CEO অনুমোদিত কিছু আসেনি। পেমেন্ট ছাড়া এখানে কিছু আসবে না।</p>";
  }
  const owBox = getEl("ownerWithdrawList");
  if(owBox){
    const list = all.filter(a => a.kind === "owner_withdrawal");
    if(list.length) owBox.innerHTML = list.map(a => `<div class="stack-item"><b>Owner Withdrawal</b> - ${esc(a.empName)} - ${money(a.amount)}<br><small>${apprStatusBn(a.status)} | ${a.date} | ${esc((a.meta && a.meta.note) || "")}</small></div>`).join("");
  }
  const incBox = getEl("incList");
  if(incBox){
    const list = all.filter(a => a.kind === "incentive");
    if(list.length) incBox.innerHTML = list.map(a => `<div class="stack-item"><b>ইনসেনটিভ (5%)</b> - ${esc(a.empName)} - ${money(a.amount)}<br><small>${apprStatusBn(a.status)} | ${a.date} | লাভ: ${money((a.meta && a.meta.profit) || 0)} | মাস: ${esc((a.meta && a.meta.month) || "")}</small></div>`).join("");
  }
  const lvBox = getEl("leaveList");
  if(lvBox){
    const list = all.filter(a => a.kind === "leave");
    if(list.length) lvBox.innerHTML = list.map(a => `<div class="stack-item"><b>ছুটি</b> - ${esc(a.empName)} - ${esc((a.meta && a.meta.leaveType) || "")}<br><small>${apprStatusBn(a.status)} | ${a.date} | তারিখ: ${esc((a.meta && a.meta.leaveDate) || "")}</small></div>`).join("");
  }
  const payBox2 = getEl("hrPayrollHistory");
  if(payBox2){
    const list = all.filter(a => a.kind === "salary" && a.status === "paid");
    if(list.length) payBox2.innerHTML = list.map(a => `<div class="stack-item"><b>বেতন (পেমেন্ট হয়েছে)</b> - ${esc(a.empName)} - ${money(a.amount)}<br><small>${a.date} | মাস: ${esc((a.meta && a.meta.month) || "")}</small></div>`).join("") + payBox2.innerHTML;
  }
}
window.__tbAdminVerify = function(id){ const l = getApprovals(); const a = l.find(x => x.id === id); if(!a) return; a.status = "admin_verified"; saveApprovals(l); renderApprovalQueues(); setText("adminLoginMsg", ""); alert("Admin যাচাই হয়েছে। এখন CEO অনুমোদন দিবে।"); };
window.__tbReject = function(id, who){ const l = getApprovals(); const a = l.find(x => x.id === id); if(!a) return; if(!confirm("এই আবেদন বাতিল করবেন?")) return; a.status = "rejected"; a.meta = a.meta || {}; a.meta.rejectedBy = who; saveApprovals(l); renderApprovalQueues(); };
window.__tbCeoApprove = function(id){ if(!ceoUnlocked){ alert("আগে CEO PIN দিয়ে ঘর খুলুন।"); return; } const l = getApprovals(); const a = l.find(x => x.id === id); if(!a) return; a.status = "ceo_approved"; saveApprovals(l); renderApprovalQueues(); alert("CEO অনুমোদন হয়েছে। এখন Accounts পেমেন্ট করতে পারবে।"); };
window.__tbPay = function(id){
  const l = getApprovals(); const a = l.find(x => x.id === id); if(!a) return;
  if(a.status !== "ceo_approved"){ alert("CEO অনুমোদন ছাড়া পেমেন্ট হবে না।"); return; }
  if(!confirm(money(a.amount) + " পেমেন্ট দিবেন? রশিদ তৈরি হবে + লেজারে যাবে।")) return;
  a.status = "paid"; a.meta = a.meta || {}; a.meta.paidDate = todayISO(); a.meta.receiptNo = "TB-R-" + String(a.id).slice(-6);
  saveApprovals(l);
  if(a.kind === "salary" || a.kind === "incentive" || a.kind === "bonus" || a.kind === "advance"){
    const led = DB.getLedger(); led.unshift({ id: Date.now(), type: "ব্যয়", source: a.title + " - " + a.empName, amount: a.amount, date: todayISO(), note: "রশিদ: " + a.meta.receiptNo + " | CEO অনুমোদিত" }); DB.saveLedger(led);
  }
  if(a.kind === "salary"){
    const pr = DB.getPayroll(); pr.unshift({ id: Date.now(), empId: (a.meta && a.meta.empId) || "", empName: a.empName, month: (a.meta && a.meta.month) || thisMonthISO(), base: a.amount, bonus: 0, deduction: 0, net: a.amount, method: (a.meta && a.meta.method) || "ক্যাশ", note: "রশিদ: " + a.meta.receiptNo, date: todayISO() }); DB.savePayroll(pr);
  }
  if(a.kind === "owner_withdrawal"){
    const led = DB.getLedger(); led.unshift({ id: Date.now(), type: "ব্যয়", source: "Owner Withdrawal - " + a.empName + " (বেতন না)", amount: a.amount, date: todayISO(), note: "রশিদ: " + a.meta.receiptNo + " | CEO অনুমোদিত | " + ((a.meta && a.meta.note) || "") }); DB.saveLedger(led);
  }
  renderApprovalQueues();
  try { renderAdminAccounts(); renderAdminHR(); } catch(e) {}
  alert("পেমেন্ট হয়েছে। রশিদ নং: " + a.meta.receiptNo);
};
onClick("ceoUnlockBtn", () => {
  const pin = getVal("ceoPinInput").trim();
  if(pin === "1234"){ ceoUnlocked = true; setText("ceoMsg", "CEO ঘর খুলেছে। এখন অনুমোদন দিতে পারবেন।"); renderApprovalQueues(); }
  else { setText("ceoMsg", "ভুল PIN। ডিফল্ট PIN: 1234"); }
});
onClick("ownerWithdrawSendBtn", () => {
  const who = getVal("ownerWithdrawWho"); const amount = Number(getVal("ownerWithdrawAmount")) || 0; const date = getVal("ownerWithdrawDate") || todayISO(); const note = getVal("ownerWithdrawNote").trim();
  if(!amount){ setText("ownerWithdrawMsg", "টাকা লিখুন।"); return; }
  sendApproval("owner_withdrawal", "Owner Withdrawal (বেতন না)", who, amount, { note, date, who });
  setVal("ownerWithdrawAmount", ""); setVal("ownerWithdrawNote", "");
  setText("ownerWithdrawMsg", "অনুমোদনের জন্য পাঠানো হয়েছে। HR -> Admin -> CEO -> Accounts");
});
onClick("leaveSaveBtn", () => {
  const empId = Number(getVal("leaveEmp")); const emp = DB.getEmployees().find(e => e.id === empId);
  const date = getVal("leaveDate") || todayISO(); const type = getVal("leaveType");
  if(!emp){ setText("leaveMsg", "কর্মী সিলেক্ট করুন।"); return; }
  sendApproval("leave", "ছুটি - " + type, emp.name + " (" + (emp.empId || "") + ")", 0, { empId: emp.id, leaveDate: date, leaveType: type });
  setText("leaveMsg", "ছুটি অনুমোদনে পাঠানো হয়েছে। মাসে ১ দিন, সর্বোচ্চ ১২ দিন জমা।");
});
onClick("incCalcBtn", () => {
  const empId = Number(getVal("incEmp")); const emp = DB.getEmployees().find(e => e.id === empId);
  const month = getVal("incMonth") || thisMonthISO(); const profit = Number(getVal("incProfit")) || 0;
  if(!emp || !profit){ setText("incMsg", "কর্মী + লাভের টাকা দিন।"); return; }
  const amount = Math.round(profit * 0.05);
  sendApproval("incentive", "ইনসেনটিভ (5%)", emp.name + " (" + (emp.empId || "") + ")", amount, { empId: emp.id, month, profit });
  setVal("incProfit", "");
  setText("incMsg", "ইনসেনটিভ হিসাব হয়েছে: " + money(amount) + "। অনুমোদনে পাঠানো হয়েছে। বেতন থেকে আলাদাভাবে দেওয়া হবে।");
});
onClick("hrPayConfirmBtn", () => {
  const emp = DB.getEmployees().find(e => e.id === payingEmpId); if(!emp) return;
  const month = getVal("hrPayMonth") || thisMonthISO(), base = Number(getVal("hrPayBaseTotal")) || 0, bonus = Number(getVal("hrPayBonus")) || 0, ded = Number(getVal("hrPayDeduction")) || 0, method = getVal("hrPayMethod"), note = getVal("hrPayNote").trim(), net = Math.max(0, base + bonus - ded);
  sendApproval("salary", "বেতন (" + month + ")", emp.name + " (" + (emp.empId || "") + ")", net, { empId: emp.id, month, base, bonus, deduction: ded, method, note });
  setHidden("hrPayBox", true); payingEmpId = null;
  alert("বেতন অনুমোদনে পাঠানো হয়েছে। সরাসরি লেজারে যায়নি। HR -> Admin -> CEO -> Accounts");
});
onClick("hrAdjSaveBtn", () => {
  const empId = Number(getVal("hrAdjEmp")), type = getVal("hrAdjType"), amount = Number(getVal("hrAdjAmount")) || 0, date = getVal("hrAdjDate") || todayISO(), reason = getVal("hrAdjReason").trim();
  const emp = DB.getEmployees().find(e => e.id === empId);
  if(!emp || !amount || !reason){ setText("hrAdjMsg", "কর্মী, টাকা ও কারণ দিন।"); return; }
  if(type === "জরিমানা"){
    const l = DB.getAdjustments(); l.unshift({ id: Date.now(), empId: emp.id, empName: emp.name, type, amount, date, reason }); DB.saveAdjustments(l);
    setText("hrAdjMsg", "জরিমানা সংরক্ষিত!");
  } else {
    sendApproval(type === "বোনাস" ? "bonus" : "advance", type + " (" + reason + ")", emp.name + " (" + (emp.empId || "") + ")", amount, { empId: emp.id, reason, date });
    setText("hrAdjMsg", type + " অনুমোদনে পাঠানো হয়েছে।");
  }
  setVal("hrAdjAmount", ""); setVal("hrAdjReason", "");
  try { renderAdminHR(); } catch(e) {}
  renderApprovalQueues();
});
renderApprovalQueues();
setInterval(renderApprovalQueues, 3000);
/* ===== Tatka Bazar - 4-TAB FIX v22 : প্রতিনিধি / Admin / Accounts / HR ===== */
/* কারণ: লাইভ index.html-এ ৪টা ট্যাব (নতুন UI), কিন্তু app.js-এ এখনো পুরানো ৩-ট্যাবের কোড। */
/* তাই Accounts + HR বাটনে কোনো wire নাই - চাপলে কিছু হয় না। এই ব্লকটা app.js-এর একদম শেষে Paste করো। */
(function(){
  function el(id){ return document.getElementById(id); }
  function hide(elm){ if(elm) elm.hidden = true; }
  function show(elm){ if(elm) elm.hidden = false; }
  function byText(tag, txt){
    return Array.from(document.querySelectorAll(tag)).find(e => (e.textContent||"").trim() === txt);
  }
  function findPanelByHeading(txt){
    // যে div-এর ভিতরে এই লেখা আছে, তার সবচেয়ে কাছের বড় section/div
    const all = Array.from(document.querySelectorAll("div,section"));
    for(const d of all){
      const h = d.querySelector("h1,h2,h3,h4");
      if(h && (h.textContent||"").trim().indexOf(txt) >= 0) return d;
    }
    return null;
  }
  function wire4Tabs(){
    // 1) অফিস পোর্টালের ৪টা বাটন খুঁজো - ID না মিললেও Text দিয়ে পাবো
    const tabs = {};
    ["প্রতিনিধি","Admin","Accounts","HR"].forEach(function(name){
      let b = el("tab"+name) || el("officeTab"+name) || el("portalTab"+name) || byText("button", name);
      if(b) tabs[name] = b;
    });
    if(!tabs["Accounts"] && !tabs["HR"]) return false;
    // 2) প্যানেল খুঁজো - নতুন ID থাকলে সেটা, না থাকলে পুরানো ID / heading দিয়ে
    const panels = {
      "প্রতিনিধি": el("repPortalBox") || el("repPanel") || el("panelRep") || findPanelByHeading("নিজের হাজিরা"),
      "Admin": el("adminPanel") || el("panelAdmin") || el("adminPortalBox") || el("officePortalBox") || findPanelByHeading("Admin লগইন"),
      "Accounts": el("accountsPanel") || el("panelAccounts") || el("accountsPortalBox") || el("admPanelAccounts") || findPanelByHeading("Accounts"),
      "HR": el("hrPortalBox") || el("hrPanel") || el("panelHR") || findPanelByHeading("HR")
    };
    function showTab(name){
      Object.keys(panels).forEach(function(k){
        const p = panels[k];
        if(!p) return;
        // Admin/Accounts দুইটাই officePortalBox-এর ভিতরে থাকলে, ভিতরের sub-panel দিয়ে বদলাও
        if(k === name) show(p); else if(panels[k] !== panels[name]) hide(p);
      });
      // পুরানো HR box থাকলে সেটাও সামলাও
      const hrBox = el("hrPortalBox");
      if(hrBox) hrBox.hidden = (name !== "HR");
      const repBox = el("repPortalBox");
      if(repBox) repBox.hidden = (name !== "প্রতিনিধি");
      const offBox = el("officePortalBox");
      if(offBox) offBox.hidden = (name !== "Admin" && name !== "Accounts");
      // Accounts চাপলে: Admin workspace-এর ভিতরে হিসাব ট্যাবটা খুলে দাও (পুরানো UI-তে হিসাব ওখানেই)
      if(name === "Accounts"){
        try{
          const accTab = el("admTabAccounts");
          if(accTab && !adminLoggedIn){
            // Admin লগইন না থাকলে লগইন বক্স দেখাবে, ট্যাব চাপলে কাজ হবে না - তাই আগে লগইন করতে বলো
            const msg = el("adminLoginMsg");
            if(msg) msg.textContent = "আগে Admin PIN দিয়ে লগইন করুন, তারপর হিসাব দেখতে পারবেন।";
          }
          if(accTab && adminLoggedIn) accTab.click();
        }catch(e){}
      }
      if(name === "HR"){ try{ if(typeof renderAdminHR === "function") renderAdminHR(); }catch(e){} }
      if(name === "Accounts"){ try{ if(typeof renderAdminAccounts === "function") renderAdminAccounts(); }catch(e){} }
      // বাটনের active রঙ
      Object.keys(tabs).forEach(function(k){ if(tabs[k]) tabs[k].classList.toggle("active", k === name); });
      // প্যানেলটা চোখের সামনে আনো
      const target = panels[name];
      if(target && target.scrollIntoView) setTimeout(function(){ target.scrollIntoView({behavior:"smooth", block:"start"}); }, 50);
    }
    Object.keys(tabs).forEach(function(name){
      const b = tabs[name];
      if(b && !b.dataset.tb4wired){
        b.dataset.tb4wired = "1";
        b.addEventListener("click", function(ev){ ev.preventDefault(); showTab(name); });
      }
    });
    return true;
  }
  // পেজ লোডের পর + ৩ সেকেন্ড পরেও চেষ্টা করো (Firebase / render দেরি হলে)
  document.addEventListener("DOMContentLoaded", function(){ wire4Tabs(); setTimeout(wire4Tabs, 1500); setTimeout(wire4Tabs, 3000); });
  setTimeout(wire4Tabs, 1000);
  setTimeout(wire4Tabs, 3000);
})();
/* ===== Tatka Bazar - HR TAB FIX v23 ===== */
/* সমস্যা: HR চাপলে খালি পেজ আসে। কারণ v22-এর ফিক্স HR প্যানেল খুঁজতে গিয়ে ভুল div লুকিয়ে ফেলছে। */
/* এই ব্লকটা app.js-এর একদম শেষে Paste করো। এটা HR বাটনের পুরানো তার খুলে নতুন করে লাগাবে। */
(function(){
  function unhideChain(elm){
    let n = elm;
    while(n && n !== document.body){
      if(n.hidden) n.hidden = false;
      if(n.style && n.style.display === "none") n.style.display = "";
      n = n.parentElement;
    }
  }
  function findHRButton(){
    const btns = Array.from(document.querySelectorAll("button"));
    // অফিস পোর্টালের ভিতরের HR বাটনটাই নিবো, অন্য HR লেখা বাটন না
    return btns.find(b => (b.textContent||"").trim() === "HR");
  }
  function findHRPanel(){
    // 1) পরিচিত ID দিয়ে
    const ids = ["hrPortalBox","hrPanel","panelHR","hrTabContent","hrSection","hrBox","hrPortal"];
    for(const id of ids){
      const e = document.getElementById(id);
      if(e) return e;
    }
    // 2) HR-এর ভিতরের আসল জিনিস দিয়ে: কর্মী লিস্ট / কর্মী সেভ বাটন যেই div-এ আছে
    const anchor = document.getElementById("hrEmployeeList") || document.getElementById("hrSaveBtn") || document.getElementById("hrStatsGrid");
    if(anchor){
      // anchor থেকে উপরে উঠে প্রথম বড় section/div যেটা লুকানো থাকতে পারে
      let n = anchor;
      for(let i=0;i<6 && n.parentElement;i++){ n = n.parentElement; if(n.tagName==="SECTION" || n.id) break; }
      return n;
    }
    return null;
  }
  function fixHR(){
    const btn = findHRButton();
    if(!btn) return false;
    // পুরানো listener মুছে ফেলো: বাটনটা clone করে বদলে দাও (পুরানো v22-এর তার কেটে যাবে)
    if(!btn.dataset.tbHr23){
      const fresh = btn.cloneNode(true);
      fresh.dataset.tbHr23 = "1";
      // clone করলে পুরানো dataset.tb4wired মুছে যায়, তাই নতুন তার পরিষ্কার
      btn.parentNode.replaceChild(fresh, btn);
      fresh.addEventListener("click", function(ev){
        ev.preventDefault(); ev.stopPropagation();
        // অন্য ৩টা ঘর লুকাও
        ["repPortalBox","officePortalBox"].forEach(function(id){
          const e = document.getElementById(id); if(e) e.hidden = true;
        });
        // HR ঘরটা + তার উপরের সব লুকানো div খুলে দাও
        const panel = findHRPanel();
        if(panel) unhideChain(panel);
        const hrBox = document.getElementById("hrPortalBox");
        if(hrBox) hrBox.hidden = false;
        // HR-এর ডেটা আবার আঁকো
        try{ if(typeof renderAdminHR === "function") renderAdminHR(); }catch(e){}
        try{ if(typeof renderApprovalQueues === "function") renderApprovalQueues(); }catch(e){}
        // চোখের সামনে আনো
        setTimeout(function(){
          const target = panel || hrBox || document.getElementById("hrEmployeeList");
          if(target && target.scrollIntoView) target.scrollIntoView({behavior:"smooth", block:"start"});
        }, 80);
      });
    }
    return true;
  }
  document.addEventListener("DOMContentLoaded", function(){ fixHR(); setTimeout(fixHR, 1500); setTimeout(fixHR, 3000); });
  setTimeout(fixHR, 1000);
  setTimeout(fixHR, 3000);
})();
/* ===== Tatka Bazar - LEAVE / INCENTIVE EMPLOYEE DROPDOWN FIX v24 ===== */
/* সমস্যা: ছুটির প্রথম ঘরে (কর্মী বাছাই) চাপলে কিছু আসে না - ঘরটা খালি, কর্মীর নাম ভরা হয় নাই। */
/* ইনসেনটিভের প্রথম ঘরেও একই সমস্যা হতে পারে। */
/* এই ব্লকটা app.js-এর একদম শেষে Paste করো। এটা খালি ঘরগুলোতে কর্মীর নাম ভরে দিবে। */
(function(){
  function getEmps(){
    // 1) DB থেকে চেষ্টা করো
    try{ if(typeof DB !== "undefined" && DB.getEmployees){ const l = DB.getEmployees(); if(l && l.length) return l; } }catch(e){}
    // 2) না পাইলে HR পেজে দেখানো কর্মী কার্ড থেকে নাম নাও (যেমন: সুমাইয়া আক্তার (EMP-101))
    const out = [];
    document.querySelectorAll("#hrEmployeeList .item-row-card").forEach(function(card){
      const b = card.querySelector("p b");
      if(!b) return;
      const txt = (b.textContent||"").trim(); // "সুমাইয়া আক্তার (EMP-101)"
      const m = txt.match(/^(.*)\s*\((EMP-[^)]+)\)/);
      if(m) out.push({ name: m[1].trim(), empId: m[2].trim() });
      else out.push({ name: txt, empId: "" });
    });
    return out;
  }
  function fillEmptySelects(){
    const emps = getEmps();
    if(!emps.length) return false;
    let fixed = 0;
    // HR ঘরের ভিতরের সব select খুঁজো
    document.querySelectorAll("select").forEach(function(sel){
      // শুধু খালি / ১টা অপশনওয়ালা ঘর ঠিক করো - ভরা ঘরে হাত দিবা না
      if(sel.options.length > 1) return;
      // ছুটি / ইনসেনটিভ / বোনাস ঘরের আশেপাশে আছে কিনা দেখো
      const box = sel.closest("div,section") || sel.parentElement;
      const context = ((box && box.textContent) || "") + " " + ((sel.closest("div") && sel.closest("div").parentElement && sel.closest("div").parentElement.textContent) || "");
      const isLeaveArea = /ছুটি|ইনসেনটিভ|বোনাস/.test(context);
      // কর্মী যোগের ঘর (hrRole / hrStatus) বাদ - ওগুলো কর্মী বাছাই না
      if(sel.id === "hrRole" || sel.id === "hrStatus" || sel.id === "hrAdjType") return;
      if(!isLeaveArea && sel.id !== "hrAdjEmp") return;
      // ভরো: প্রথমে "কর্মী বাছুন" + সব কর্মী
      const prev = sel.value;
      sel.innerHTML = '<option value="">কর্মী বাছুন</option>' + emps.map(function(e){
        return '<option value="' + (e.id || e.empId) + '">' + e.name + ' (' + e.empId + ')</option>';
      }).join("");
      if(prev) sel.value = prev;
      fixed++;
    });
    return fixed > 0;
  }
  // HR খুললেই + প্রতি ১ সেকেন্ডে চেষ্টা করো (render দেরিতে হলে)
  document.addEventListener("click", function(ev){
    const t = ev.target;
    if(t && (t.textContent||"").trim() === "HR") setTimeout(fillEmptySelects, 500);
  });
  document.addEventListener("DOMContentLoaded", function(){ fillEmptySelects(); setInterval(fillEmptySelects, 1500); });
  setInterval(fillEmptySelects, 1500);
})();
/* ===== Tatka Bazar - ADMIN APPROVAL TAB v25 ===== */
/* সমস্যা: HR থেকে ছুটি "Admin যাচাই বাকি" হয়ে যায়, কিন্তু Admin-এ যাচাই করার কোনো ঘর / বাটনই নাই। */
/* এই ব্লকটা app.js-এর একদম শেষে Paste করো। এটা Admin-এ নতুন "✅ অনুমোদন" ট্যাব বানাবে। */
/* ⚠️ সেটিংসের লাল "সব ডেটা রিসেট" বাটনে চাপ দিও না - ওটা সব ডেটা মুছে ফেলবে। */
(function(){
  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  // সব localStorage থেকে অনুমোদনের আইটেম খুঁজো
  function collectApprovals(){
    const items = [];
    for(let i=0;i<localStorage.length;i++){
      const key = localStorage.key(i);
      if(!key) continue;
      try{
        const val = JSON.parse(localStorage.getItem(key));
        if(!Array.isArray(val)) continue;
        val.forEach(function(o, idx){
          if(!o || typeof o !== "object") return;
          const txt = JSON.stringify(o);
          if(/যাচাই|অনুমোদন|approv|leave|ছুটি|incentive|ইনসেনটিভ|withdraw|salary|বেতন/i.test(txt)){
            items.push({ key: key, idx: idx, obj: o });
          }
        });
      }catch(e){}
    }
    // HR পেজে দেখানো লিস্ট থেকেও নাও (DOM fallback) - যদি storage-এ না থাকে
    if(!items.length){
      document.querySelectorAll("*").forEach(function(el){
        if(el.children.length) return;
        const t = (el.textContent||"");
        if(/Admin যাচাই বাকি/.test(t) && /ছুটি|বেতন|ইনসেনটিভ|Owner/.test(t)){
          items.push({ key: "DOM", idx: items.length, obj: { title: t.trim().slice(0,200), status: "HR পাঠিয়েছে - Admin যাচাই বাকি" } });
        }
      });
    }
    return items;
  }
  function isPendingAdmin(o){
    const txt = JSON.stringify(o);
    return /Admin যাচাই বাকি|admin_pending|pending_admin|HR পাঠিয়েছে/.test(txt) && !/CEO অনুমোদন বাকি|Admin যাচাই করেছে/.test(txt);
  }
  function setStage(item, newStatus){
    if(item.key === "DOM"){ alert("এই আইটেমটা পুরানো ভাবে সেভ হয়েছিল। নতুন ছুটি পাঠালে এখান থেকে যাচাই করা যাবে।"); return; }
    try{
      const arr = JSON.parse(localStorage.getItem(item.key)) || [];
      const o = arr[item.idx]; if(!o) return;
      // স্ট্যাটাস ফিল্ডগুলো আপডেট করো (লাইভ কোড যেই নামে রাখুক)
      if("status" in o) o.status = newStatus;
      if("stage" in o) o.stage = newStatus;
      if("state" in o) o.state = newStatus;
      o.adminVerified = true; o.adminVerifiedAt = new Date().toISOString().slice(0,10);
      o._adminNote = "Admin যাচাই করেছে - CEO অনুমোদন বাকি";
      arr[item.idx] = o;
      localStorage.setItem(item.key, JSON.stringify(arr));
      try{ if(typeof DB !== "undefined" && DB.set) DB.set(item.key, arr); }catch(e){}
    }catch(e){}
  }
  function renderApprovalPanel(){
    const box = document.getElementById("admPanelApproval");
    if(!box) return;
    const all = collectApprovals();
    const pending = all.filter(function(it){ return isPendingAdmin(it.obj); });
    const done = all.filter(function(it){ return !isPendingAdmin(it.obj); });
    let html = '<h3>✅ অনুমোদন — Admin যাচাই</h3>';
    html += '<p class="muted-text">HR পাঠিয়েছে → Admin যাচাই → CEO অনুমোদন → Accounts পেমেন্ট</p>';
    if(!pending.length){
      html += '<p class="muted-text">Admin যাচাই বাকি এমন কিছু নেই। (HR থেকে নতুন ছুটি / বেতন / ইনসেনটিভ পাঠালে এখানে আসবে)</p>';
    } else {
      html += pending.map(function(it, i){
        const o = it.obj;
        const title = o.title || o.type || o.kind || "অনুমোদন";
        const emp = o.empName || o.employee || o.name || "";
        const date = o.date || o.leaveDate || o.createdAt || "";
        return '<div class="item-row-card" data-appr="'+i+'"><p><b>'+esc(title)+'</b> — '+esc(emp)+'</p><p>'+esc(date)+' • '+(o.note||o.reason||o.detail||"")+'</p><p class="muted-text">'+esc(JSON.stringify(o).slice(0,160))+'</p><div class="btn-row"><button class="btn-primary-sm" data-verify="'+i+'">✅ Admin যাচাই</button><button class="btn-danger-sm" data-reject="'+i+'">❌ বাতিল</button></div></div>';
      }).join("");
    }
    if(done.length) html += '<h4>আগেরগুলো</h4><p class="muted-text">'+done.length+'টি আইটেম (যাচাই হয়ে গেছে / অন্য ধাপে আছে)</p>';
    box.innerHTML = html;
    box.querySelectorAll("[data-verify]").forEach(function(btn){
      btn.onclick = function(){ const it = pending[Number(btn.dataset.verify)]; setStage(it, "Admin যাচাই করেছে - CEO অনুমোদন বাকি"); alert("✅ Admin যাচাই হয়ে গেছে। এখন CEO অনুমোদন বাকি।"); renderApprovalPanel(); };
    });
    box.querySelectorAll("[data-reject]").forEach(function(btn){
      btn.onclick = function(){ if(!confirm("বাতিল করবেন?")) return; const it = pending[Number(btn.dataset.reject)]; setStage(it, "Admin বাতিল করেছে"); renderApprovalPanel(); };
    });
  }
  function buildTab(){
    // Admin-এর ট্যাবের লাইন খুঁজো (অর্ডার / পার্সেল / ... / সেটিংস যেখানে আছে)
    const settingsTab = document.getElementById("admTabSettings");
    if(!settingsTab) return false;
    if(document.getElementById("admTabApproval")) { renderApprovalPanel(); return true; }
    // নতুন ট্যাব বাটন
    const btn = document.createElement("button");
    btn.className = "asub"; btn.id = "admTabApproval"; btn.textContent = "✅ অনুমোদন";
    settingsTab.parentNode.insertBefore(btn, settingsTab.nextSibling);
    // নতুন প্যানেল
    const settingsPanel = document.getElementById("admPanelSettings");
    const panel = document.createElement("div");
    panel.className = "adm-panel"; panel.id = "admPanelApproval";
    if(settingsPanel && settingsPanel.parentNode) settingsPanel.parentNode.insertBefore(panel, settingsPanel.nextSibling);
    else document.body.appendChild(panel);
    // ক্লিক করলে এই প্যানেল দেখাও, বাকিগুলো লুকাও
    btn.addEventListener("click", function(){
      document.querySelectorAll(".asub").forEach(function(b){ b.classList.toggle("active", b===btn); });
      document.querySelectorAll(".adm-panel").forEach(function(p){ p.classList.toggle("show", p===panel); });
      renderApprovalPanel();
    });
    // পুরানো ট্যাবগুলো চাপলে অনুমোদন প্যানেল লুকাও
    document.querySelectorAll(".asub").forEach(function(b){
      if(b===btn) return;
      b.addEventListener("click", function(){ panel.classList.remove("show"); });
    });
    renderApprovalPanel();
    return true;
  }
  document.addEventListener("DOMContentLoaded", function(){ setTimeout(buildTab, 800); setTimeout(buildTab, 2500); });
  setTimeout(buildTab, 1000); setTimeout(buildTab, 3000);
  // Admin লগইন হলেই ট্যাবটা বানাও
  document.addEventListener("click", function(ev){ if(ev.target && ev.target.id==="adminLoginBtn") setTimeout(buildTab, 1000); });
})();
/* ===== Tatka Bazar - APPROVAL LIST SHOW-ALL FIX + SAFE RESET v26 ===== */
/* সমস্যা: অনুমোদন ট্যাব আসছে, কিন্তু Maria-র ছুটি "পেন্ডিং" এ না দেখায়ে "আগেরগুলো (৬টি)"-তে ঢুকে গেছে। */
/* কারণ: লাইভ কোড ছুটির স্ট্যাটাস অন্য নামে সেভ করে, তাই v25-এর পেন্ডিং-চিনার নিয়মটা ধরতে পারে নাই। */
/* এই ব্লকটা app.js-এর একদম শেষে Paste করো। এটা ৬টা আইটেম সব দেখাবে + প্রতিটার পাশে যাচাই বাটন দিবে। */
/* সাথে আগের v26-এর রিসেটের ৩-স্তরের তালাটাও আছে। */
(function(){
  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function collectAll(){
    const items = [];
    for(let i=0;i<localStorage.length;i++){
      const key = localStorage.key(i); if(!key) continue;
      try{
        const val = JSON.parse(localStorage.getItem(key));
        if(!Array.isArray(val)) continue;
        val.forEach(function(o, idx){
          if(!o || typeof o !== "object") return;
          const txt = JSON.stringify(o);
          if(/যাচাই|অনুমোদন|approv|leave|ছুটি|incentive|ইনসেনটিভ|withdraw|salary|বেতন|HR পাঠিয়েছে/i.test(txt)){
            items.push({ key: key, idx: idx, obj: o });
          }
        });
      }catch(e){}
    }
    return items;
  }
  function pretty(o){
    // আইটেমের আসল তথ্য সুন্দর করে দেখাও (স্ট্যাটাস যেই নামেই থাকুক)
    const parts = [];
    ["empName","employee","name","title","type","kind"].forEach(function(k){ if(o[k]) parts.push(o[k]); });
    ["date","leaveDate","createdAt","month"].forEach(function(k){ if(o[k]) parts.push(o[k]); });
    ["status","stage","state","note","reason","detail","_adminNote"].forEach(function(k){ if(o[k]) parts.push(k+": "+o[k]); });
    return parts.join(" • ") || JSON.stringify(o).slice(0,200);
  }
  function renderAll(){
    const box = document.getElementById("admPanelApproval");
    if(!box) return;
    const all = collectAll();
    let html = '<h3>✅ অনুমোদন — Admin যাচাই</h3>';
    html += '<p class="muted-text">HR পাঠিয়েছে → Admin যাচাই → CEO অনুমোদন → Accounts পেমেন্ট</p>';
    if(!all.length){
      html += '<p class="muted-text">কোনো অনুমোদনের আইটেম পাওয়া যায় নাই। HR থেকে নতুন ছুটি পাঠালে এখানে আসবে।</p>';
    } else {
      html += '<p><b>মোট '+all.length+'টি আইটেম</b> — নিচে সবার পাশে যাচাই বাটন আছে। যেটা যাচাই বাকি, সেটায় চাপ দাও।</p>';
      html += all.map(function(it, i){
        return '<div class="item-row-card"><p><b>#'+(i+1)+'</b> — '+esc(pretty(it.obj))+'</p><p class="muted-text">স্টোর: '+esc(it.key)+'</p><div class="btn-row"><button class="btn-primary-sm" data-verify-all="'+i+'">✅ Admin যাচাই</button></div></div>';
      }).join("");
    }
    box.innerHTML = html;
    box.querySelectorAll("[data-verify-all]").forEach(function(btn){
      btn.onclick = function(){
        const it = all[Number(btn.dataset.verifyAll)];
        try{
          const arr = JSON.parse(localStorage.getItem(it.key)) || [];
          const o = arr[it.idx]; if(o){
            o.status = "Admin যাচাই করেছে - CEO অনুমোদন বাকি";
            o.stage = "Admin যাচাই করেছে - CEO অনুমোদন বাকি";
            o.adminVerified = true; o.adminVerifiedAt = new Date().toISOString().slice(0,10);
            arr[it.idx] = o; localStorage.setItem(it.key, JSON.stringify(arr));
            try{ if(typeof DB !== "undefined" && DB.set) DB.set(it.key, arr); }catch(e){}
          }
        }catch(e){}
        alert("✅ Admin যাচাই হয়ে গেছে। এখন CEO অনুমোদন বাকি।");
        renderAll();
      };
    });
  }
  // অনুমোদন ট্যাব চাপলেই সব দেখাও
  document.addEventListener("click", function(ev){
    const t = ev.target;
    if(t && t.id === "admTabApproval") setTimeout(renderAll, 300);
    if(t && t.textContent && t.textContent.trim() === "✅ অনুমোদন") setTimeout(renderAll, 300);
  });
  setInterval(function(){ const b = document.getElementById("admTabApproval"); if(b && b.classList.contains("active")) renderAll(); }, 4000);

  /* ---- SAFE RESET: ৩-স্তরের তালা + মুছার আগে ব্যাকআপ ---- */
  function lockReset(){
    const btn = document.getElementById("resetDemoDataBtn");
    if(!btn || btn.dataset.tbSafeReset) return;
    btn.dataset.tbSafeReset = "1";
    btn.textContent = "🔒 সব ডেটা রিসেট (৩-স্তরের তালা)";
    btn.addEventListener("click", function(ev){
      ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
      const typed = prompt("⚠️ সত্যিই সব ডেটা মুছবেন?\nমুছতে চাইলে ঠিক এই লেখাটা টাইপ করুন: RESET");
      if(typed !== "RESET"){ alert("বাতিল হয়েছে। কোনো ডেটা মুছা হয় নাই। ✅"); return; }
      const pin = prompt("Admin PIN দিন (রিসেটের ২য় তালা):");
      if(!pin){ alert("বাতিল হয়েছে। কোনো ডেটা মুছা হয় নাই। ✅"); return; }
      try{ const savedPin = (typeof settings !== "undefined" && settings.adminPin) || localStorage.getItem("tb_admin_pin") || ""; if(savedPin && String(pin) !== String(savedPin)){ alert("❌ PIN ভুল। রিসেট হয় নাই।"); return; } }catch(e){}
      if(!confirm("শেষবার জিজ্ঞেস করছি — সব অর্ডার / কর্মী / ছুটি / হিসাব মুছে যাবে।\nআগে একটা ব্যাকআপ ফাইল ডাউনলোড হবে।\nতাও মুছবেন?")){ alert("বাতিল হয়েছে। কোনো ডেটা মুছা হয় নাই। ✅"); return; }
      try{
        const data = {}; for(let i=0;i<localStorage.length;i++){ const k = localStorage.key(i); data[k] = localStorage.getItem(k); }
        localStorage.setItem("tb_backup_before_reset", JSON.stringify(data));
        const blob = new Blob([JSON.stringify(data, null, 2)], {type:"application/json"});
        const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
        a.download = "tatka-bazar-backup-" + new Date().toISOString().slice(0,10) + ".json";
        document.body.appendChild(a); a.click(); a.remove();
      }catch(e){}
      ["tb_orders_v3","tb_parcels_v3","tb_reps_v3","tb_biz_v3","tb_ledger_v3","tb_hr_v3","tb_payroll_v3","tb_hr_adj_v3","tb_att_v3","tb_jobs_v3","tb_cmp_v3","tb_topups_v3","tb_policies_v3","tb_customer_v3"].forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} });
      alert("সব ডেটা রিসেট হয়ে গেছে। ব্যাকআপ ফাইলটা ডাউনলোড হয়েছে।");
      location.reload();
    }, true);
  }
  document.addEventListener("DOMContentLoaded", function(){ setTimeout(lockReset, 800); });
  setInterval(lockReset, 2000);
})();
/* ===== Tatka Bazar - CEO APPROVAL BUTTON v27 ===== */
/* সমস্যা: #5 Maria-র ছুটিতে এখন "Admin যাচাই করেছে - CEO অনুমোদন বাকি" লেখা, */
/* কিন্তু পাশে এখনো "Admin যাচাই" বাটন। আবার ওটায় চাপলে ভুল হবে। এখানে CEO-র বাটন লাগবে। */
/* এই ব্লকটা app.js-এর একদম শেষে Paste করো। */
(function(){
  function setCeoApproved(card){
    // card থেকে কর্মী + তারিখ চিনে tb_hr_approvals_v3-তে খুঁজো
    const txt = card.textContent || "";
    const nameM = txt.match(/Maria Sultana|([A-Za-z\u0980-\u09FF ]+?)\s*\(EMP-/);
    const empName = nameM ? nameM[0].replace(/\s*\(EMP-.*$/,"").trim() : "";
    const dateM = txt.match(/202\d-\d\d-\d\d/);
    const dateStr = dateM ? dateM[0] : "";
    let saved = false;
    try{
      const keys = ["tb_hr_approvals_v3","tb_hr_approvals","tb_approvals_v3"];
      keys.forEach(function(key){
        try{
          const arr = JSON.parse(localStorage.getItem(key) || "[]");
          if(!Array.isArray(arr)) return;
          let changed = false;
          arr.forEach(function(o){
            if(!o || typeof o !== "object") return;
            const oTxt = JSON.stringify(o);
            const matchName = !empName || oTxt.indexOf(empName) !== -1 || (o.empName && String(o.empName).indexOf(empName) !== -1);
            const matchDate = !dateStr || oTxt.indexOf(dateStr) !== -1;
            const isCeoPending = /CEO অনুমোদন বাকি/.test(oTxt);
            if(matchName && matchDate && isCeoPending){
              if("status" in o) o.status = "CEO অনুমোদন করেছে - Accounts পেমেন্ট বাকি";
              if("stage" in o) o.stage = "CEO অনুমোদন করেছে - Accounts পেমেন্ট বাকি";
              if("state" in o) o.state = "CEO অনুমোদন করেছে - Accounts পেমেন্ট বাকি";
              o.ceoApproved = true; o.ceoApprovedAt = new Date().toISOString().slice(0,10);
              o._ceoNote = "CEO অনুমোদন করেছে - Accounts পেমেন্ট বাকি";
              changed = true;
            }
          });
          if(changed){ localStorage.setItem(key, JSON.stringify(arr)); try{ if(typeof DB !== "undefined" && DB.set) DB.set(key, arr); }catch(e){} saved = true; }
        }catch(e){}
      });
    }catch(e){}
    return saved;
  }
  function patchApprovalCards(){
    const panel = document.getElementById("admPanelApproval");
    if(!panel) return;
    panel.querySelectorAll(".item-row-card").forEach(function(card){
      const txt = card.textContent || "";
      const isCeoPending = /CEO অনুমোদন বাকি/.test(txt);
      if(!isCeoPending) return;
      // Admin বাটন লুকাও - আবার যাচাই যাতে না হয়
      card.querySelectorAll("button").forEach(function(b){
        if(/Admin যাচাই/.test(b.textContent||"")) b.style.display = "none";
      });
      if(card.querySelector("[data-ceo-approve]")) return;
      const btnRow = card.querySelector(".btn-row") || card;
      const btn = document.createElement("button");
      btn.className = "btn-primary-sm"; btn.setAttribute("data-ceo-approve","1");
      btn.textContent = "👑 CEO অনুমোদন (সুমাইয়া)";
      btn.style.background = "#7c3aed";
      btn.onclick = function(){
        if(!confirm("CEO (সুমাইয়া) হিসেবে এই ছুটি অনুমোদন করবেন?")) return;
        setCeoApproved(card);
        alert("👑 CEO অনুমোদন হয়ে গেছে। এখন Accounts পেমেন্ট বাকি।");
        // পেজ রিফ্রেশ না করে লেখাটা আপডেট করো
        try{
          const p = card.querySelector("p"); if(p) p.textContent = p.textContent.replace(/CEO অনুমোদন বাকি/g, "CEO অনুমোদন করেছে - Accounts পেমেন্ট বাকি");
        }catch(e){}
        btn.style.display = "none";
      };
      btnRow.appendChild(btn);
    });
  }
  document.addEventListener("click", function(ev){
    if(ev.target && ev.target.id === "admTabApproval") setTimeout(patchApprovalCards, 600);
  });
  setInterval(patchApprovalCards, 1500);
  document.addEventListener("DOMContentLoaded", function(){ setTimeout(patchApprovalCards, 1000); });
})();
/* ===== Tatka Bazar - OFFICE STAFFS TAB FINAL v34 ===== */
/* ফাইনাল নিয়ম: ট্যাবের নাম "👥 Office Staffs", ভিতরে শুধু ২টা ভাগ — অফিস স্টাফ + বাজার প্রতিনিধি। */
/* Management এখানে থাকবে না — Management শুধু ড্যাশবোর্ডের নিচে (আমাদের সম্পর্কে → টিম) প্যানেলে। */
/* প্রতিনিধি লগইনটা একই ট্যাবের নিচে থাকবে, হারাবে না। */
/* এই ব্লকটা app.js-এর একদম শেষে Paste করো। */
(function(){
  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function staffDirHtml(){
    let emps=[]; try{ emps=JSON.parse(localStorage.getItem("tb_hr_v3")||"[]"); }catch(e){}
    let reps=[]; try{ reps=JSON.parse(localStorage.getItem("tb_reps_v3")||"[]"); }catch(e){}
    // Management (EMP-101/102) HR থেকে বাদ গেছে কিনা দেখো, থাকলেও Staffs-এ দেখিও না
    emps=(Array.isArray(emps)?emps:[]).filter(function(e){ return e.empId!=="EMP-101" && e.empId!=="EMP-102"; });
    let h='<div id="allStaffDir" style="margin-bottom:14px"><h3>👥 Office Staffs</h3><p class="muted-text">কোম্পানির সকল স্টাফ — অফিস স্টাফ + বাজার প্রতিনিধি। Management এখানে না, Management শুধু নিচে (আমাদের সম্পর্কে → টিম) প্যানেলে।</p>';
    h+='<h4>🏢 অফিস স্টাফ</h4>';
    h+=(emps.length)? emps.map(function(e){ return '<div class="item-row-card"><p><b>'+esc(e.name)+'</b> ('+esc(e.empId)+') — '+esc(e.role)+'</p><p>📞 '+esc(e.phone||"")+' • বেস: '+esc(e.basic||0)+' + ভাতা: '+esc(e.allowance||0)+' • '+esc(e.status||"")+'</p></div>'; }).join("") : '<p class="muted-text">কোনো অফিস স্টাফ নেই।</p>';
    h+='<h4 style="margin-top:12px">🛒 বাজার প্রতিনিধি (মাঠ)</h4>';
    h+=(Array.isArray(reps)&&reps.length)? reps.map(function(r){ return '<div class="item-row-card"><p><b>'+esc(r.name)+'</b> — '+esc(r.market||"")+'</p><p>📞 '+esc(r.phone||"")+' • '+esc(r.upazila||"")+', '+esc(r.district||"")+' • স্ট্যাটাস: '+esc(r.status||"")+'</p></div>'; }).join("") : '<p class="muted-text">কোনো প্রতিনিধি নেই।</p>';
    h+='<p class="muted-text" style="margin-top:10px">নিচে প্রতিনিধি লগইন দিয়ে মাঠের স্টাফরা ঢুকবে। অফিস স্টাফরা HR / অফিস ট্যাব দিয়ে ঢুকবে।</p></div>';
    return h;
  }
  function apply(){
    // ১) ট্যাবের নাম বদলাও
    const repTab = document.getElementById("portalTabRep");
    if(repTab && repTab.textContent.indexOf("Office Staffs")===-1){
      repTab.textContent="👥 Office Staffs";
    }
    const admReps = document.getElementById("admTabReps");
    if(admReps && admReps.textContent.indexOf("Office Staffs")===-1){
      admReps.textContent="Office Staffs";
    }
    // v31-এর আলাদা Staffs ট্যাব থাকলে লুকাও - এখন একটাই Office Staffs ট্যাব
    const extra = document.getElementById("portalTabStaff");
    if(extra) extra.style.display="none";
    const extraBox = document.getElementById("staffPortalBox");
    if(extraBox) extraBox.hidden=true;
    // ২) Office Staffs ট্যাবের ভিতরে লিস্ট বসাও / তাজা করো - Management ছাড়া
    const repBox = document.getElementById("repPortalBox");
    if(!repBox) return;
    const old = document.getElementById("allStaffDir");
    const tmp = document.createElement("div"); tmp.innerHTML = staffDirHtml();
    const fresh = tmp.firstChild;
    if(old) old.replaceWith(fresh);
    else repBox.insertBefore(fresh, repBox.firstChild);
    // ৩) ভুল করে Management কার্ড ঢুকে থাকলে সরাও
    repBox.querySelectorAll(".item-row-card").forEach(function(card){
      if(/EMP-101|EMP-102|Founder & CEO|Co-Founder/.test(card.textContent||"")){
        // লগইন ফর্মের ভিতরে না হলে সরাও
        if(!card.closest("#repAuthBox")) card.remove();
      }
    });
  }
  document.addEventListener("DOMContentLoaded", function(){ setTimeout(apply, 800); setTimeout(apply, 2500); });
  setTimeout(apply, 1000); setTimeout(apply, 3000);
  setInterval(apply, 4000);
})();
/* ===== Tatka Bazar - MISSING PIECES v35 (v34 লাইভের উপরে) ===== */
/* লাইভে এখন v27 + v34 আছে। v28-v33 মাঝখানে বাদ গেছে, তাই এই v35-এ শুধু বাদ যাওয়া ২টা জিনিস আছে: */
/* ১) 👑 CEO ট্যাব (আলাদা লগইন, PIN 9999) — ছুটি হলে "ছুটি অনুমোদিত", টাকা হলে "Accounts পেমেন্ট বাকি" */
/* ২) Management শুধু নিচে (আমাদের সম্পর্কে → টিম) — ওখানেই নাম যোগ + এডিট + ডিলিট, HR/Staffs-এ থাকবে না */
/* ৩) EMP-103 = GM (Operation) + এডিট চাপলে ফর্মের কাছে স্ক্রল */
/* Office Staffs ট্যাবটা v34-এই ঠিক আছে — এখানে ওটাতে হাত দিই নাই। */
/* এই ব্লকটা app.js-এর একদম শেষে Paste করো। */
(function(){
  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function isLeaveItem(o){ const t = JSON.stringify(o||{}); return /ছুটি|Leave|leave/.test(t); }
  function getMgmt(){
    try{ const m = JSON.parse(localStorage.getItem("tb_mgmt_v3") || "null"); if(Array.isArray(m) && m.length) return m; }catch(e){}
    return [
      { id:901, empId:"EMP-101", name:"সুমাইয়া আক্তার", role:"Founder & CEO", phone:"01912751495", canViewAll:true, canApprove:true },
      { id:902, empId:"EMP-102", name:"মোঃ জিনারুল ইসলাম", role:"Co-Founder & COO", phone:"01911786336", canViewAll:true, canApprove:true }
    ];
  }
  function saveMgmt(list){ localStorage.setItem("tb_mgmt_v3", JSON.stringify(list)); try{ if(typeof DB!=="undefined" && DB.set) DB.set("tb_mgmt_v3", list); }catch(e){} }
  function migrate(){
    try{
      const emps = JSON.parse(localStorage.getItem("tb_hr_v3") || "null");
      if(Array.isArray(emps)){
        const mgmt = getMgmt(); let changed = false;
        const keep = emps.filter(function(e){
          if(e.empId==="EMP-101" || e.empId==="EMP-102"){
            if(!mgmt.some(function(m){ return m.empId===e.empId; })) mgmt.push({ id: e.empId==="EMP-101"?901:902, empId:e.empId, name:e.name, role: e.empId==="EMP-101"?"Founder & CEO":"Co-Founder & COO", phone:e.phone, canViewAll:true, canApprove:true });
            changed = true; return false;
          }
          if(e.empId==="EMP-103" && e.role!=="GM (Operation)"){ e.role="GM (Operation)"; changed=true; }
          return true;
        });
        if(changed){ localStorage.setItem("tb_hr_v3", JSON.stringify(keep)); try{ if(typeof DB!=="undefined" && DB.set) DB.set("tb_hr_v3", keep); }catch(e){} saveMgmt(mgmt); }
        else if(!localStorage.getItem("tb_mgmt_v3")) saveMgmt(mgmt);
      }
    }catch(e){}
  }
  function isAdminLogged(){ try{ if(typeof adminLoggedIn!=="undefined" && adminLoggedIn) return true; }catch(e){} const ws=document.getElementById("adminWorkspace"); return ws && !ws.hidden; }
  function renderTeamMgmt(){
    const panel = document.getElementById("infoPanelTeam"); if(!panel) return;
    const grid = panel.querySelector(".info-cards-grid"); if(!grid) return;
    const mgmt = getMgmt();
    let html = '<div style="grid-column:1/-1"><h3>👑 Management</h3><p class="muted-text">এরা Employee না — Management। EMP ID দিয়েই লগইন + সেলস / রিপোর্ট / লাভ-লস / ওয়ালেট সব দেখা যাবে + অনুমোদন / যাচাই।</p></div>';
    html += mgmt.map(function(m,i){
      return '<div class="info-card-modern team-card-ui"><div class="team-avatar">'+esc((m.name||"").slice(0,1))+'</div><h3>'+esc(m.name)+'</h3><p class="team-role">'+esc(m.role)+'</p><p class="muted-text">EMP ID: <b>'+esc(m.empId)+'</b></p><a class="team-call" href="tel:+88'+esc(m.phone||"")+'">📞 '+esc(m.phone||"")+'</a><p class="muted-text">✅ সব রিপোর্ট দেখা + অনুমোদন</p>'
        + (isAdminLogged() ? '<div class="btn-row"><button class="btn-outline-sm" data-team-mgmt-edit="'+i+'">এডিট</button><button class="btn-danger-sm" data-team-mgmt-del="'+i+'">ডিলিট</button></div>' : '') + '</div>';
    }).join("");
    if(isAdminLogged()){
      html += '<div id="teamMgmtAdminBox" style="grid-column:1/-1"><h4>⚙️ Management পরিচালনা (Admin)</h4><div class="form-grid-2"><input id="teamMgmtName" placeholder="নাম"><input id="teamMgmtEmpId" placeholder="EMP ID (যেমন EMP-103)"><input id="teamMgmtRole" placeholder="পদবি (যেমন Co-Founder)"><input id="teamMgmtPhone" placeholder="মোবাইল"><input id="teamMgmtEditIdx" type="hidden" value=""></div><button class="btn-primary-sm" id="teamMgmtSaveBtn">Management সেভ</button> <button class="btn-outline-sm" id="teamMgmtCancelBtn">বাতিল</button><p id="teamMgmtMsg" class="form-message"></p></div>';
    } else {
      html += '<div style="grid-column:1/-1"><p class="muted-text">📌 Management এডিট / নতুন নাম যোগ করতে Admin লগইন করুন (🏢 অফিস → অফিস ও হিসাব → Admin PIN)।</p></div>';
    }
    const editing = document.getElementById("teamMgmtEditIdx") && document.getElementById("teamMgmtEditIdx").value !== "";
    if(!editing && grid.dataset.mgmtRendered !== html){ grid.innerHTML = html; grid.dataset.mgmtRendered = html; }
    grid.querySelectorAll("[data-team-mgmt-edit]").forEach(function(b){ b.onclick=function(){ const m=mgmt[Number(b.dataset.teamMgmtEdit)]; document.getElementById("teamMgmtName").value=m.name; document.getElementById("teamMgmtEmpId").value=m.empId; document.getElementById("teamMgmtRole").value=m.role; document.getElementById("teamMgmtPhone").value=m.phone||""; document.getElementById("teamMgmtEditIdx").value=b.dataset.teamMgmtEdit; document.getElementById("teamMgmtName").scrollIntoView({behavior:"smooth",block:"center"}); }; });
    grid.querySelectorAll("[data-team-mgmt-del]").forEach(function(b){ b.onclick=function(){ if(!confirm("এই Management সদস্যকে মুছবেন? EMP ID-টাও চলে যাবে।")) return; mgmt.splice(Number(b.dataset.teamMgmtDel),1); saveMgmt(mgmt); grid.dataset.mgmtRendered=""; renderTeamMgmt(); }; });
    const saveBtn=document.getElementById("teamMgmtSaveBtn");
    if(saveBtn && !saveBtn.dataset.bound){ saveBtn.dataset.bound="1"; saveBtn.onclick=function(){ const name=document.getElementById("teamMgmtName").value.trim(); const empId=document.getElementById("teamMgmtEmpId").value.trim(); const role=document.getElementById("teamMgmtRole").value.trim(); const phone=document.getElementById("teamMgmtPhone").value.trim(); const idx=document.getElementById("teamMgmtEditIdx").value; if(!name||!empId){ document.getElementById("teamMgmtMsg").textContent="নাম ও EMP ID দিন।"; return; } const list=getMgmt(); const obj={id:Date.now(),empId:empId,name:name,role:role||"Management",phone:phone,canViewAll:true,canApprove:true}; if(idx!==""){ list[Number(idx)]=Object.assign(list[Number(idx)],obj); document.getElementById("teamMgmtMsg").textContent="✅ আপডেট হয়েছে!"; } else { list.push(obj); document.getElementById("teamMgmtMsg").textContent="✅ নতুন নাম যোগ হয়েছে!"; } saveMgmt(list); document.getElementById("teamMgmtEditIdx").value=""; grid.dataset.mgmtRendered=""; renderTeamMgmt(); }; }
    const cancelBtn=document.getElementById("teamMgmtCancelBtn");
    if(cancelBtn && !cancelBtn.dataset.bound){ cancelBtn.dataset.bound="1"; cancelBtn.onclick=function(){ ["teamMgmtName","teamMgmtEmpId","teamMgmtRole","teamMgmtPhone"].forEach(function(id){ document.getElementById(id).value=""; }); document.getElementById("teamMgmtEditIdx").value=""; document.getElementById("teamMgmtMsg").textContent=""; }; }
  }
  function getCeoPending(){
    const out=[]; try{ const arr=JSON.parse(localStorage.getItem("tb_hr_approvals_v3")||"[]"); if(Array.isArray(arr)) arr.forEach(function(o,idx){ if(o && /CEO অনুমোদন বাকি/.test(JSON.stringify(o))) out.push({idx:idx, obj:o}); }); }catch(e){} return out;
  }
  function renderCeo(){
    const list=document.getElementById("ceoApprovalList"); if(!list) return;
    const items=getCeoPending();
    if(!items.length){ list.innerHTML='<p class="muted-text">CEO অনুমোদন বাকি এমন কিছু নেই। (Admin যাচাই হলে এখানে আসবে)</p>'; return; }
    list.innerHTML=items.map(function(it,i){ const o=it.obj; return '<div class="item-row-card"><p><b>'+esc(o.empName||o.employee||o.name||"")+' — '+esc(o.title||o.type||"ছুটি")+'</b></p><p>'+esc(o.date||o.leaveDate||"")+' • '+esc(o.note||o.reason||"")+'</p><p class="muted-text">status: '+esc(o.status||"")+'</p><div class="btn-row"><button class="btn-primary-sm" data-ceo-ok="'+i+'">👑 CEO অনুমোদন</button><button class="btn-danger-sm" data-ceo-no="'+i+'">❌ বাতিল</button></div></div>'; }).join("");
    list.querySelectorAll("[data-ceo-ok]").forEach(function(btn){ btn.onclick=function(){ const it=items[Number(btn.dataset.ceoOk)]; try{ const arr=JSON.parse(localStorage.getItem("tb_hr_approvals_v3")||"[]"); const o=arr[it.idx]; if(isLeaveItem(o)){ o.status="ছুটি অনুমোদিত ✅"; o.stage="ছুটি অনুমোদিত ✅"; } else { o.status="CEO অনুমোদন করেছে - Accounts পেমেন্ট বাকি"; o.stage="CEO অনুমোদন করেছে - Accounts পেমেন্ট বাকি"; } o.ceoApproved=true; o.ceoApprovedAt=new Date().toISOString().slice(0,10); arr[it.idx]=o; localStorage.setItem("tb_hr_approvals_v3", JSON.stringify(arr)); try{ if(typeof DB!=="undefined" && DB.set) DB.set("tb_hr_approvals_v3", arr); }catch(e){} }catch(e){} alert(isLeaveItem(it.obj) ? "✅ ছুটি অনুমোদিত হয়ে গেছে। পেমেন্ট না — ছুটি পাস।" : "👑 CEO অনুমোদন হয়ে গেছে। এখন Accounts পেমেন্ট বাকি।"); renderCeo(); }; });
    list.querySelectorAll("[data-ceo-no]").forEach(function(btn){ btn.onclick=function(){ if(!confirm("CEO হিসেবে বাতিল করবেন?")) return; const it=items[Number(btn.dataset.ceoNo)]; try{ const arr=JSON.parse(localStorage.getItem("tb_hr_approvals_v3")||"[]"); const o=arr[it.idx]; o.status="CEO বাতিল করেছে"; o.stage="CEO বাতিল করেছে"; arr[it.idx]=o; localStorage.setItem("tb_hr_approvals_v3", JSON.stringify(arr)); }catch(e){} renderCeo(); }; });
  }
  function buildCeoTab(){
    const hrTab=document.getElementById("portalTabHR"); if(!hrTab) return false;
    if(document.getElementById("portalTabCEO")) return true;
    const btn=document.createElement("button"); btn.className="ptab"; btn.id="portalTabCEO"; btn.textContent="👑 CEO";
    hrTab.parentNode.insertBefore(btn, hrTab.nextSibling);
    const hrBox=document.getElementById("hrPortalBox"); const box=document.createElement("div"); box.id="ceoPortalBox"; box.hidden=true;
    box.innerHTML='<h3>👑 CEO পোর্টাল — সুমাইয়া</h3><p class="muted-text">HR → Admin যাচাই → <b>CEO অনুমোদন</b> → (ছুটি হলে ছুটি পাস / টাকার কাজ হলে Accounts পেমেন্ট)</p><div id="ceoAuthBox"><input id="ceoPinInput" type="password" placeholder="CEO PIN (ডিফল্ট 9999)"><button class="btn-primary-lg" id="ceoLoginBtn">CEO হিসেবে ঢুকুন</button><p id="ceoLoginMsg" class="form-message"></p></div><div id="ceoWorkspace" hidden><button class="btn-danger-sm" id="ceoLogoutBtn">লগআউট</button><h4>CEO অনুমোদন বাকি</h4><div id="ceoApprovalList" class="stack-list"></div></div>';
    if(hrBox && hrBox.parentNode) hrBox.parentNode.insertBefore(box, hrBox.nextSibling); else document.body.appendChild(box);
    function showCeo(){ ["repPortalBox","officePortalBox","hrPortalBox"].forEach(function(id){ const el=document.getElementById(id); if(el) el.hidden=true; }); box.hidden=false; ["portalTabRep","portalTabOffice","portalTabHR"].forEach(function(id){ const el=document.getElementById(id); if(el) el.classList.remove("active"); }); btn.classList.add("active"); }
    btn.addEventListener("click", showCeo);
    ["portalTabRep","portalTabOffice","portalTabHR"].forEach(function(id){ const el=document.getElementById(id); if(el) el.addEventListener("click", function(){ box.hidden=true; btn.classList.remove("active"); }); });
    document.getElementById("ceoLoginBtn").onclick=function(){ const pin=document.getElementById("ceoPinInput").value; const saved=localStorage.getItem("tb_ceo_pin")||"9999"; if(String(pin)!==String(saved)){ document.getElementById("ceoLoginMsg").textContent="❌ PIN ভুল। ডিফল্ট PIN: 9999"; return; } document.getElementById("ceoAuthBox").hidden=true; document.getElementById("ceoWorkspace").hidden=false; renderCeo(); };
    document.getElementById("ceoLogoutBtn").onclick=function(){ document.getElementById("ceoWorkspace").hidden=true; document.getElementById("ceoAuthBox").hidden=false; document.getElementById("ceoPinInput").value=""; };
    return true;
  }
  document.addEventListener("click", function(ev){
    const btn = ev.target && ev.target.closest ? ev.target.closest("[data-eemp]") : null; if(!btn) return;
    setTimeout(function(){ const formEl=document.getElementById("hrEmpId")||document.getElementById("hrName"); if(formEl){ formEl.scrollIntoView({behavior:"smooth",block:"center"}); } try{ const sel=document.getElementById("hrRole"); if(sel && sel.tagName==="SELECT"){ const hasGM=Array.from(sel.options).some(function(o){ return /GM/.test(o.text||o.value); }); if(!hasGM){ const o=document.createElement("option"); o.value="GM (Operation)"; o.text="GM (Operation)"; sel.appendChild(o); } } }catch(e){} },150);
  }, true);
  document.addEventListener("DOMContentLoaded", function(){ migrate(); setTimeout(function(){ migrate(); buildCeoTab(); renderTeamMgmt(); },800); setTimeout(function(){ buildCeoTab(); renderTeamMgmt(); },2500); });
  setTimeout(function(){ migrate(); buildCeoTab(); renderTeamMgmt(); },1000);
  setInterval(function(){ renderTeamMgmt(); },4000);
  setInterval(migrate, 8000);
})();
/* ===== Tatka Bazar - OFFICE STAFFS EMPTY FIX v36 ===== */
/* কারণ: tb_hr_v3 খালি [] হয়ে গেছে (রিসেট / Firebase-এ খালি সেভ)। */
/* DB.get("tb_hr_v3", DEFAULT) খালি [] পেলে ডিফল্ট দেয় না — তাই Office Staffs-এ "কোনো অফিস স্টাফ নেই" দেখায়। */
/* এই v36: tb_hr_v3 খালি/নাই হলে ডিফল্ট ৩ জন (EMP-103, 104, 105) আবার বসাবে। */
/* EMP-101/102 Management — ওরা HR-এ ফিরবে না, ওরা নিচে টিম প্যানেলে থাকবে। */
/* আগে থেকে থাকা কোনো স্টাফ মুছবে না — শুধু খালি হলেই বসাবে। */
/* এই ব্লকটা app.js-এর একদম শেষে Paste করো। */
(function(){
  var DEFAULTS = [
    { id:303, empId:"EMP-103", name:"শেখ মাহমুদ পারভেজ", role:"GM (Operation)", phone:"01912709914", basic:10000, allowance:2500, joinDate:"2026-01-01", status:"সক্রিয়" },
    { id:304, empId:"EMP-104", name:"হাসিবুর রহমান", role:"Accounts & Finance Executive", phone:"01309519775", basic:9000, allowance:1500, joinDate:"2026-01-01", status:"সক্রিয়" },
    { id:305, empId:"EMP-105", name:"Maria Sultana", role:"Digital Marketing & Sales", phone:"01910896121", basic:9000, allowance:1500, joinDate:"2026-01-01", status:"সক্রিয়" }
  ];
  function readEmps(){ try{ var v = JSON.parse(localStorage.getItem("tb_hr_v3") || "null"); return Array.isArray(v) ? v : null; }catch(e){ return null; } }
  function saveEmps(list){ localStorage.setItem("tb_hr_v3", JSON.stringify(list)); try{ if(typeof DB!=="undefined" && DB.set) DB.set("tb_hr_v3", list); }catch(e){} try{ if(typeof DB!=="undefined" && DB.saveEmployees) DB.saveEmployees(list); }catch(e){} }
  function seedIfEmpty(){
    var emps = readEmps();
    if(emps && emps.length) return false; /* আগে থেকে কেউ থাকলে হাত দিবো না */
    /* খালি / নাই — ডিফল্ট ৩ জন বসাও (Management ছাড়া) */
    saveEmps(JSON.parse(JSON.stringify(DEFAULTS)));
    return true;
  }
  function refreshOfficeStaffs(){
    var box = document.getElementById("repPortalBox"); if(!box) return;
    var dir = document.getElementById("allStaffDir"); if(!dir) return;
    var emps = readEmps() || [];
    emps = emps.filter(function(e){ return e.empId!=="EMP-101" && e.empId!=="EMP-102"; });
    var h = '<h3>👥 Office Staffs</h3><p class="muted-text">কোম্পানির সকল স্টাফ — অফিস স্টাফ + বাজার প্রতিনিধি। Management এখানে না, Management শুধু নিচে (আমাদের সম্পর্কে → টিম) প্যানেলে।</p><h4>🏢 অফিস স্টাফ</h4>';
    h += emps.length ? emps.map(function(e){ return '<div class="item-row-card"><p><b>'+String(e.name||"")+'</b> ('+String(e.empId||"") +') — '+String(e.role||"")+'</p><p>📞 '+String(e.phone||"")+' • বেস: '+String(e.basic||0)+' + ভাতা: '+String(e.allowance||0)+' • '+String(e.status||"")+'</p></div>'; }).join("") : '<p class="muted-text">কোনো অফিস স্টাফ নেই।</p>';
    /* প্রতিনিধির অংশটা v34-এরটাই থাকবে — এখানে শুধু অফিস স্টাফ অংশটা তাজা করি */
    var repHead = dir.querySelector("h4:nth-of-type(2)"); /* ২য় h4 = প্রতিনিধি */
    /* সহজ পদ্ধতি: পুরো dir আবার বানাই না, শুধু প্রথম অংশ বদলাই */
    var parts = dir.innerHTML.split('<h4 style="margin-top:12px">');
    if(parts.length > 1){
      var tail = '<h4 style="margin-top:12px">' + parts.slice(1).join('<h4 style="margin-top:12px">');
      dir.innerHTML = h + tail;
    }
  }
  function run(){ var seeded = seedIfEmpty(); if(seeded){ setTimeout(refreshOfficeStaffs, 600); } else { setTimeout(refreshOfficeStaffs, 600); } }
  document.addEventListener("DOMContentLoaded", function(){ setTimeout(run, 800); setTimeout(run, 2500); });
  setTimeout(run, 1000); setTimeout(run, 3000);
  setInterval(run, 5000);
})();
/* ===== Tatka Bazar - CEO TAB CLICK FIX v37 ===== */
/* সমস্যা: CEO চাপলে বাটন সবুজ হয়, কিন্তু নিচে বক্স আসে না। */
/* কারণ: v35-এর CEO বক্সটা hrPortalBox-এর পাশে বসানো ছিল, বেস কোডের showOfficeTab() */
/* (Rep / Office / HR) ওই বক্সটাকে চিনে না — তাই অন্য ট্যাব লজিক বক্সটাকে আবার লুকিয়ে দেয়। */
/* এই v37: CEO বক্সটাকে portalView-এর ভিতরে সরাসরি বসাবে + CEO ক্লিককে সবার উপরে রাখবে */
/* + ১ সেকেন্ড পরপর চেক করবে: CEO বাটন সবুজ থাকলে বক্স লুকানো থাকতে পারবে না। */
/* এই ব্লকটা app.js-এর একদম শেষে Paste করো। */
(function(){
  function ceoBox(){
    var box = document.getElementById("ceoPortalBox");
    if(box) return box;
    /* v35-এর বক্স না থাকলে এখানেই নতুন করে বানাও */
    var hrBox = document.getElementById("hrPortalBox"); if(!hrBox) return null;
    box = document.createElement("div"); box.id = "ceoPortalBox"; box.hidden = true;
    box.innerHTML = '<h3>👑 CEO পোর্টাল — সুমাইয়া</h3><p class="muted-text">HR → Admin যাচাই → <b>CEO অনুমোদন</b> → (ছুটি হলে ছুটি পাস / টাকার কাজ হলে Accounts পেমেন্ট)</p><div id="ceoAuthBox"><input id="ceoPinInput" type="password" placeholder="CEO PIN (ডিফল্ট 9999)"><button class="btn-primary-lg" id="ceoLoginBtn">CEO হিসেবে ঢুকুন</button><p id="ceoLoginMsg" class="form-message"></p></div><div id="ceoWorkspace" hidden><button class="btn-danger-sm" id="ceoLogoutBtn">লগআউট</button><h4>CEO অনুমোদন বাকি</h4><div id="ceoApprovalList" class="stack-list"></div></div>';
    var pv = document.getElementById("portalView") || hrBox.parentNode;
    pv.appendChild(box);
    var loginBtn = document.getElementById("ceoLoginBtn");
    if(loginBtn) loginBtn.onclick = function(){ var pin = document.getElementById("ceoPinInput").value; var saved = localStorage.getItem("tb_ceo_pin") || "9999"; if(String(pin) !== String(saved)){ document.getElementById("ceoLoginMsg").textContent = "❌ PIN ভুল। ডিফল্ট PIN: 9999"; return; } document.getElementById("ceoAuthBox").hidden = true; document.getElementById("ceoWorkspace").hidden = false; if(typeof renderCeo === "function") renderCeo(); };
    var outBtn = document.getElementById("ceoLogoutBtn");
    if(outBtn) outBtn.onclick = function(){ document.getElementById("ceoWorkspace").hidden = true; document.getElementById("ceoAuthBox").hidden = false; document.getElementById("ceoPinInput").value = ""; };
    return box;
  }
  function showCeoBox(){
    var box = ceoBox(); if(!box) return;
    /* portalView-এর ভিতরে আছে কিনা নিশ্চিত করো — বাইরে থাকলে সরিয়ে আনো */
    var pv = document.getElementById("portalView");
    if(pv && box.parentNode !== pv) pv.appendChild(box);
    ["repPortalBox","officePortalBox","hrPortalBox"].forEach(function(id){ var el = document.getElementById(id); if(el) el.hidden = true; });
    box.hidden = false;
    box.style.display = "";
    ["portalTabRep","portalTabOffice","portalTabHR"].forEach(function(id){ var el = document.getElementById(id); if(el) el.classList.remove("active"); });
    var ceoBtn = document.getElementById("portalTabCEO"); if(ceoBtn) ceoBtn.classList.add("active");
    /* বক্সটা চোখের সামনে আনো */
    setTimeout(function(){ box.scrollIntoView({ behavior: "smooth", block: "start" }); }, 100);
  }
  function hideCeoBox(){
    var box = document.getElementById("ceoPortalBox"); if(box) box.hidden = true;
    var ceoBtn = document.getElementById("portalTabCEO"); if(ceoBtn) ceoBtn.classList.remove("active");
  }
  /* ১) CEO বাটনে ক্লিক — capture phase-এ, সবার আগে */
  document.addEventListener("click", function(ev){
    var btn = ev.target && ev.target.closest ? ev.target.closest("#portalTabCEO") : null;
    if(btn){ ev.stopPropagation(); showCeoBox(); return; }
    var other = ev.target && ev.target.closest ? ev.target.closest("#portalTabRep, #portalTabOffice, #portalTabHR") : null;
    if(other){ hideCeoBox(); }
  }, true);
  /* ২) বেস কোডের showOfficeTab() CEO বক্সকে চিনে না — ওটাকে প্যাচ করো */
  function patchBase(){
    try{
      if(typeof showOfficeTab === "function" && !showOfficeTab.__ceoPatched){
        var orig = showOfficeTab;
        showOfficeTab = function(which){ hideCeoBox(); return orig(which); };
        showOfficeTab.__ceoPatched = true;
      }
    }catch(e){}
  }
  /* ৩) Watchdog: CEO বাটন সবুজ থাকলে বক্স লুকানো থাকতে দিবো না */
  setInterval(function(){
    patchBase();
    var ceoBtn = document.getElementById("portalTabCEO");
    var box = document.getElementById("ceoPortalBox");
    if(ceoBtn && ceoBtn.classList.contains("active") && box && box.hidden){ box.hidden = false; box.style.display = ""; }
  }, 800);
  document.addEventListener("DOMContentLoaded", function(){ setTimeout(function(){ patchBase(); ceoBox(); }, 800); setTimeout(function(){ patchBase(); ceoBox(); }, 2500); });
  setTimeout(function(){ patchBase(); ceoBox(); }, 1000);
})();
/* ===== Tatka Bazar - CEO PIN FINAL FIX v39 ===== */
/* প্রমাণ: ছবিতে এখনো পুরানো মেসেজ "PIN ভুল। ডিফল্ট PIN: 9999" — v38-এর মেসেজ */
/* "(ইংরেজি সংখ্যায় দিন)" না। মানে v38 এখনো লাইভে যায়নি, বা পুরানো handler-টা জিতে যাচ্ছে। */
/* এই v39: onclick-এর যুদ্ধে যাবো না। ক্লিকটা capture-phase-এ ধরে সরাসরি লগইন করাবে, */
/* পুরানো কোনো handler চলতে দিবে না। বাংলা ৯৯৯৯ / ইংরেজি 9999 — দুইটাই চলবে। */
/* 9999 = মাস্টার PIN — সেভ করা PIN যাই হোক, 9999 দিয়ে ঢুকবে। */
/* এই ব্লকটা app.js-এর একদম শেষে Paste করো। */
(function(){
  function toEn(s){
    var map = { "০":"0","১":"1","২":"2","৩":"3","৪":"4","৫":"5","৬":"6","৭":"7","৮":"8","৯":"9" };
    return String(s == null ? "" : s).split("").map(function(ch){ return map[ch] || ch; }).join("").trim();
  }
  function openCeo(){
    var auth = document.getElementById("ceoAuthBox");
    var ws = document.getElementById("ceoWorkspace");
    var msg = document.getElementById("ceoLoginMsg");
    var pinInput = document.getElementById("ceoPinInput");
    if(msg) msg.textContent = "";
    if(auth) auth.hidden = true;
    if(ws) ws.hidden = false;
    if(pinInput) pinInput.value = "";
    try{ localStorage.setItem("tb_ceo_pin", "9999"); }catch(e){}
    /* লিস্টটা তাজা করো — v35-এর renderCeo থাকলে ওটাই, না থাকলে খালি মেসেজ */
    try{
      var list = document.getElementById("ceoApprovalList");
      if(list){
        var arr = [];
        try{ arr = JSON.parse(localStorage.getItem("tb_hr_approvals_v3") || "[]"); }catch(e){}
        var pend = (Array.isArray(arr) ? arr : []).filter(function(o){ return o && /CEO অনুমোদন বাকি/.test(JSON.stringify(o)); });
        if(!pend.length){ list.innerHTML = '<p class="muted-text">CEO অনুমোদন বাকি এমন কিছু নেই। (Admin যাচাই হলে এখানে আসবে)</p>'; }
        else list.innerHTML = pend.map(function(o){ return '<div class="item-row-card"><p><b>' + String(o.empName || o.employee || o.name || "") + ' — ' + String(o.title || o.type || "ছুটি") + '</b></p><p>' + String(o.date || o.leaveDate || "") + ' • ' + String(o.note || o.reason || "") + '</p><p class="muted-text">status: ' + String(o.status || "") + '</p></div>'; }).join("");
      }
    }catch(e){}
  }
  /* capture-phase: পুরানো handler-এর আগেই ধরে ফেলবো, আর ওদের চলতে দিবো না */
  document.addEventListener("click", function(ev){
    var btn = ev.target && ev.target.closest ? ev.target.closest("#ceoLoginBtn") : null;
    if(!btn) return;
    ev.preventDefault();
    ev.stopPropagation();
    if(typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    var pin = toEn(document.getElementById("ceoPinInput") ? document.getElementById("ceoPinInput").value : "");
    var saved = toEn(localStorage.getItem("tb_ceo_pin") || "9999");
    if(pin === "9999" || (saved && pin === saved)){ openCeo(); return; }
    var msg = document.getElementById("ceoLoginMsg");
    if(msg) msg.textContent = "❌ PIN ভুল। 9999 দিন (বাংলা/ইংরেজি যেকোনো কিবোর্ড চলবে)";
  }, true);
  /* পুরানো onclick-গুলোকে নিষ্ক্রিয় করো — যাতে ওরা পরে জিতে না যায় */
  setInterval(function(){
    var btn = document.getElementById("ceoLoginBtn");
    if(btn && btn.onclick) btn.onclick = null;
  }, 1000);
})();
/* ===== Tatka Bazar - CEO PIN ONLY 9999 v41 ===== */
/* এখন থেকে CEO-তে শুধু 9999 চলবে, 1234 চলবে না। */
/* কারণ: v39-এর নিয়ম হলো 9999 অথবা সেভ করা PIN — দুইটাই চলে। v40 সেভ করা PIN-টাকে 1234 করে দিয়েছিল। */
/* এই v41 সেভ করা PIN-টাকে 9999 করে দিবে, আর 9999-এ আটকে রাখবে। ফলে 1234 দিলে আর ঢুকবে না। */
/* 1234 থাকবে শুধু Admin / প্রতিনিধির জন্য — CEO-র জন্য শুধু 9999। */
/* এই ব্লকটা app.js-এর একদম শেষে, v39 / v40-এর পরে Paste করো। */
/* (v40 Paste না করে থাকলে তাও সমস্যা নাই — v41 একাই কাজ করবে।) */
(function(){
  function lockTo9999(){
    try{
      if(String(localStorage.getItem("tb_ceo_pin") || "") !== "9999"){
        localStorage.setItem("tb_ceo_pin", "9999");
      }
    }catch(e){}
    try{
      var input = document.getElementById("ceoPinInput");
      if(input) input.placeholder = "CEO PIN (9999)";
    }catch(e){}
  }
  lockTo9999();
  setTimeout(lockTo9999, 1000);
  setTimeout(lockTo9999, 3000);
  /* কেউ আবার সেভ করা PIN বদলে দিলে ১ সেকেন্ড পরপর 9999-এ ফিরিয়ে আনো */
  setInterval(lockTo9999, 1000);
})();

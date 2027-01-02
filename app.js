// ===== TATKA BAZAR app.js v83 | PART 1/3 | locations.js v56 + index.html v83 =====
const firebaseConfig={apiKey:"AIzaSyCRYFCKY3jWz7rXc0hBZ6ZQjO5W4Q8s7E",authDomain:"tatka-bazar-2025.firebaseapp.com",projectId:"tatka-bazar-2025",storageBucket:"tatka-bazar-2025.firebasestorage.app",messagingSenderId:"1094294053742",appId:"1:1094294053742:web:c9e1fc2c6cbfbd0b30a9eb5"};
if(!firebase.apps.length) firebase.initializeApp(firebaseConfig);
const db=firebase.firestore();
const fsDocRef=db.collection("appData").doc("tatkaBazarMain");
let _applying=false;
const getEl=id=>document.getElementById(id);
const setHidden=(id,h)=>{const e=getEl(id); if(e) e.hidden=!!h;};
const todayISO=()=>{const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;};
const fmt=n=>Math.round(Number(n||0)).toLocaleString("en-IN");
const bnDigits=n=>String(Math.round(Number(n||0))).replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d]);
const parseNum=v=>{const n=parseFloat(String(v??"").replace(/[^0-9.-]/g,"")); return isNaN(n)?0:n;};
const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const normPhone=p=>String(p||"").replace(/[^0-9]/g,"").replace(/^880/,"0").replace(/^\+880/,"0");
const catName=c=>typeof c==="string"?c:(c&&c.name)||"";
// DEFAULT_CATEGORIES locations.js থেকে আসে
const STARTER_PRODUCTS=[{id:"p-alu",name:"আলু (নতুন)",cat:"কাঁচাবাজার ও সবজি",price:45,unit:"কেজি",emoji:"🥔"},{id:"p-dim",name:"মুরগির ডিম",cat:"মাছ ও মাংস",price:52,unit:"হালি",emoji:"🥚"},{id:"p-chal",name:"মিনিকেট চাল",cat:"মুদি",price:72,unit:"কেজি",emoji:"🌾"},{id:"p-tel",name:"সয়াবিন তেল",cat:"মুদি",price:175,unit:"লিটার",emoji:"🫙"}];
const BASE_PRODUCTS=(Array.isArray(DEFAULT_PRODUCTS)&&DEFAULT_PRODUCTS.length)?DEFAULT_PRODUCTS:STARTER_PRODUCTS;
let categories=[...DEFAULT_CATEGORIES], products=JSON.parse(JSON.stringify(BASE_PRODUCTS)), settings={}, cart=[], currentUser=null;
let __selectedCategory="all", __selectedSearch="", __isTyping=false, __typingTimer=null, __pendingCloudUpdate=false, __lastCloudData=null, __adminRenderPending=false;
function __markTyping(){__isTyping=true; clearTimeout(__typingTimer); __typingTimer=setTimeout(()=>{__isTyping=false; if(__pendingCloudUpdate){__pendingCloudUpdate=false; __applyPendingCloudUpdate();} if(__adminRenderPending&&currentUser){__adminRenderPending=false; renderRoleDashboard();}},800);}
document.addEventListener("input",e=>{if(e.target&&e.target.matches("input, textarea, select")) __markTyping();},true);
document.addEventListener("focusin",e=>{if(e.target&&e.target.matches("input, textarea, select")) __isTyping=true;},true);
document.addEventListener("focusout",e=>{if(e.target&&e.target.matches("input, textarea, select")) __markTyping();},true);
function __canRender(){if(__isTyping) return false; const ae=document.activeElement; if(ae&&ae.matches&&ae.matches("input, textarea, select")) return false; return true;}
function togglePass(id,btn){const el=getEl(id); if(!el) return; if(el.type==="password"){el.type="text"; if(btn) btn.innerHTML="🙈";} else {el.type="password"; if(btn) btn.innerHTML="👁️";}}
const DB={
 get:(k,d)=>{try{const v=localStorage.getItem(k); return v?JSON.parse(v):d;}catch(e){return d;}},
 set:(k,v)=>{if(_applying) return; try{localStorage.setItem(k,JSON.stringify(v));}catch(e){} syncCloud();},
 getProducts:()=>DB.get("tb_products_v3",JSON.parse(JSON.stringify(BASE_PRODUCTS))), saveProducts:p=>DB.set("tb_products_v3",p),
 getCats:()=>DB.get("tb_cats_v3",[...DEFAULT_CATEGORIES]), saveCats:c=>DB.set("tb_cats_v3",c),
 getOrders:()=>DB.get("tb_orders_v3",[]), saveOrders:o=>DB.set("tb_orders_v3",o),
 getCustomers:()=>DB.get("tb_customers_v3",[]), saveCustomers:c=>DB.set("tb_customers_v3",c),
 getComplaints:()=>DB.get("tb_cmp_v3",[]), saveComplaints:c=>DB.set("tb_cmp_v3",c),
 getStaffs:()=>DB.get("tb_staffs_v3",[]), saveStaffs:s=>DB.set("tb_staffs_v3",s),
 getBiz:()=>DB.get("tb_biz_v3",[]), saveBiz:b=>DB.set("tb_biz_v3",b),
 getSettings:()=>DB.get("tb_settings_v3",{}), saveSettings:s=>DB.set("tb_settings_v3",s),
 getLocation:()=>DB.get("tb_location_v3",null), saveLocation:l=>DB.set("tb_location_v3",l),
 getLedger:()=>DB.get("tb_ledger_v3",[]), saveLedger:l=>DB.set("tb_ledger_v3",l),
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
 getHR:()=>DB.get("tb_hr_v3",[]), saveHR:h=>DB.set("tb_hr_v3",h),
 getAttendance:()=>DB.get("tb_att_v3",[]), saveAttendance:a=>DB.set("tb_att_v3",a),
 getApproval:()=>DB.get("tb_hrApprovalQueue_v3",[]), saveApproval:a=>DB.set("tb_hrApprovalQueue_v3",a),
 getAdminVerify:()=>DB.get("tb_adminVerifyQueue_v3",[]), saveAdminVerify:a=>DB.set("tb_adminVerifyQueue_v3",a),
 getCeoApproval:()=>DB.get("tb_ceoApprovalQueue_v3",[]), saveCeoApproval:c=>DB.set("tb_ceoApprovalQueue_v3",c),
 getAccountsPay:()=>DB.get("tb_accountsPayQueue_v3",[]), saveAccountsPay:a=>DB.set("tb_accountsPayQueue_v3",a),
 getPayments:()=>DB.get("tb_payments_v3",[]), savePayments:p=>DB.set("tb_payments_v3",p),
};
let __syncTimer=null;
function syncCloud(){if(_applying) return; clearTimeout(__syncTimer); __syncTimer=setTimeout(()=>{try{const payload={}; for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i); if(k&&k.startsWith("tb_")){try{payload[k]=JSON.parse(localStorage.getItem(k));}catch(e){}}} fsDocRef.set(payload,{merge:true}).catch(()=>{});}catch(e){}},500);}
const ROLE_LABEL={customer:"Customer",representative:"প্রতিনিধি",accounts:"Accounts",hr:"HR",admin:"Admin",owner:"Owner / CEO"};
function hashPass(p){let h=0; const s=String(p||""); for(let i=0;i<s.length;i++){h=((h<<5)-h)+s.charCodeAt(i); h=h|0;} return "h"+Math.abs(h);}
function findUser(phone){return DB.getUsers().find(u=>normPhone(u.phone)===normPhone(phone));}
function ensureOwner(){const us=DB.getUsers(); if(!us.find(u=>normPhone(u.phone)==="01912709914")){us.push({name:"Owner - Tatka Bazar",phone:"01912709914",password:hashPass("tatka123"),role:"owner",secretQ:"village",secretA:"keshabpur",createdAt:new Date().toISOString()}); DB.saveUsers(us);}}
function doLogin(phone,password,msgEl){
 phone=normPhone(phone); if(!phone||phone.length<10){if(msgEl) msgEl.textContent="সঠিক মোবাইল নম্বর দাও"; return false;}
 if(!password){if(msgEl) msgEl.textContent="পাসওয়ার্ড দাও"; return false;}
 ensureOwner();
 let user=findUser(phone);
 if(!user){const cust=DB.getCustomers().find(c=>normPhone(c.phone||c.mobile)===phone); if(cust&&(cust.pass||cust.password)){const old=String(cust.pass||cust.password||""); if(old===String(password)||old===hashPass(password)){user={name:cust.name||"Customer",phone,password:hashPass(password),role:"customer",secretQ:cust.secretQ||"village",secretA:cust.secretA||"",createdAt:new Date().toISOString()}; const us=DB.getUsers(); us.push(user); DB.saveUsers(us);}}}
 if(!user){if(msgEl) msgEl.textContent="এই নম্বরে অ্যাকাউন্ট নেই। Customer হলে রেজিস্টার করো, Staff হলে Admin-কে বলো।"; return false;}
 if(user.password!==hashPass(password)&&user.password!==String(password)){if(msgEl) msgEl.textContent="পাসওয়ার্ড ভুল হয়েছে"; return false;}
 if(user.password===String(password)){const us=DB.getUsers(); const f=us.find(u=>normPhone(u.phone)===phone); if(f){f.password=hashPass(password); DB.saveUsers(us); user=f;}}
 currentUser={name:user.name,phone:user.phone,role:user.role,market:user.market||"",mustChangePass:!!user.mustChangePass};
 DB.saveSession(currentUser); if(msgEl) msgEl.textContent="";
 setHidden("loginModal",true);
 const lbl=getEl("headerUserLabel"); if(lbl) lbl.textContent=user.name;
 if(currentUser.mustChangePass){alert("অস্থায়ী পাসওয়ার্ড দিয়ে ঢুকেছো। এখনই নতুন পাসওয়ার্ড সেট করো।"); switchView("accountView","modeAccountBtn");}
 else {switchView("portalView",null); renderRoleDashboard();}
 return true;
}
function doLogout(){currentUser=null; DB.saveSession(null); const lbl=getEl("headerUserLabel"); if(lbl) lbl.textContent="লগইন"; setHidden("portalWorkspace",true); setHidden("portalLoginBox",false); ["repDashboard","adminDashboard","accountsDashboard","hrDashboard"].forEach(id=>setHidden(id,true)); switchView("shopView","modeShopBtn");}
function requireRole(roles){return currentUser&&roles.includes(currentUser.role);}
function resetPasswordBySecret(phone,secretA,newPass){phone=normPhone(phone); const us=DB.getUsers(); const u=us.find(x=>normPhone(x.phone)===phone); if(!u) return "এই নম্বরে অ্যাকাউন্ট নেই"; if(u.role!=="customer") return "Staff হলে Admin-কে বলো"; if(String(u.secretA||"").trim().toLowerCase()!==String(secretA||"").trim().toLowerCase()) return "সিক্রেট উত্তর ভুল হয়েছে"; if(!newPass||newPass.length<6) return "নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে"; u.password=hashPass(newPass); u.mustChangePass=false; DB.saveUsers(us); const cs=DB.getCustomers(); const c=cs.find(x=>normPhone(x.phone||x.mobile)===phone); if(c){c.pass=newPass; c.password=newPass; DB.saveCustomers(cs);} return "OK";}
function adminResetPassword(phone,newPass){if(!requireRole(["admin","owner"])) return "শুধু Admin / Owner পারবে"; phone=normPhone(phone); const us=DB.getUsers(); const u=us.find(x=>normPhone(x.phone)===phone); if(!u) return "এই নম্বরে ইউজার নেই"; if(!newPass||newPass.length<6) return "নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে"; u.password=hashPass(newPass); u.mustChangePass=true; DB.saveUsers(us); return "OK";}
// ===== MASTER LOCATION - locations.js v56 এর ১টাই ফাংশন, সব ফর্মে একই =====
function fillSel(sel,list,ph){if(!sel) return; if(document.activeElement===sel||__isTyping) return; const cur=sel.value; sel.innerHTML=""; const o=document.createElement("option"); o.value=""; o.textContent=ph; sel.appendChild(o); (list||[]).forEach(x=>{if(x==null||x==="") return; const op=document.createElement("option"); op.value=x; op.textContent=x; sel.appendChild(op);}); sel.disabled=!(list||[]).length; if(cur&&(list||[]).includes(cur)) sel.value=cur;}
function fillSelForce(sel,list,ph){if(!sel) return; const cur=sel.value; sel.innerHTML=""; const o=document.createElement("option"); o.value=""; o.textContent=ph; sel.appendChild(o); (list||[]).forEach(x=>{const op=document.createElement("option"); op.value=x; op.textContent=x; sel.appendChild(op);}); sel.disabled=!(list||[]).length; if(cur&&(list||[]).includes(cur)) sel.value=cur;}
function bindChain(o){
 const divEl=getEl(o.div), distEl=getEl(o.dist), upaEl=getEl(o.upa), typeEl=getEl(o.type), areaEl=getEl(o.area), wardEl=getEl(o.ward);
 if(!distEl||distEl.dataset.chainBound) return; distEl.dataset.chainBound="1";
 const getDists=()=>{try{if(typeof getDistrictsForDivision==="function") return getDistrictsForDivision(divEl?divEl.value:"খুলনা");}catch(e){} return typeof districtData!=="undefined"?districtData["খুলনা"]||[]:[];};
 const getUpas=(d)=>{try{if(typeof getUpazilasForDistrict==="function") return getUpazilasForDistrict(d);}catch(e){} return [];};
 const getTypes=(u)=>{try{if(typeof getAreaTypesForUpazila==="function") return getAreaTypesForUpazila(u);}catch(e){} return ["ইউনিয়ন","পৌরসভা","সিটি কর্পোরেশন"];};
 const getAreas=(u,t)=>{try{if(typeof getAreasForUpazilaByType==="function") return getAreasForUpazilaByType(u,t);}catch(e){} try{if(typeof getAreasForUpazila==="function") return getAreasForUpazila(u);}catch(e){} return [];};
 const getWards=(a)=>{try{if(typeof getWardAndVillagesForArea==="function"){const r=getWardAndVillagesForArea(a); if(r&&r.wards&&r.wards.length) return r.wards;}}catch(e){} if(a&&a.includes("সিটি কর্পোরেশন")) return [...Array(31)].map((_,i)=>(i+1)+" নং ওয়ার্ড"); return [...Array(9)].map((_,i)=>(i+1)+" নং ওয়ার্ড");};
 if(divEl&&!divEl.dataset.chainBound){divEl.dataset.chainBound="1"; divEl.addEventListener("change",()=>{fillSelForce(distEl,getDists(),"জেলা"); if(upaEl) fillSelForce(upaEl,[],"উপজেলা"); if(typeEl) fillSelForce(typeEl,[],"ধরন"); if(areaEl) fillSelForce(areaEl,[],"এলাকা"); if(wardEl) fillSelForce(wardEl,[],"ওয়ার্ড");});}
 distEl.addEventListener("change",()=>{fillSelForce(upaEl,getUpas(distEl.value),"উপজেলা"); if(typeEl) fillSelForce(typeEl,[],"ধরন"); if(areaEl) fillSelForce(areaEl,[],"এলাকা"); if(wardEl) fillSelForce(wardEl,[],"ওয়ার্ড");});
 if(upaEl&&!upaEl.dataset.chainBound){upaEl.dataset.chainBound="1"; upaEl.addEventListener("change",()=>{const types=getTypes(upaEl.value); if(typeEl){fillSelForce(typeEl,types,"ধরন"); if(types.length){typeEl.value=types[0]; typeEl.dispatchEvent(new Event("change"));}} else if(areaEl){fillSelForce(areaEl,getAreas(upaEl.value,""),"এলাকা");}});}
 if(typeEl&&!typeEl.dataset.chainBound){typeEl.dataset.chainBound="1"; typeEl.addEventListener("change",()=>{if(areaEl) fillSelForce(areaEl,getAreas(upaEl?upaEl.value:"",typeEl.value),"এলাকা"); if(wardEl) fillSelForce(wardEl,[],"ওয়ার্ড");});}
 if(areaEl&&!areaEl.dataset.chainBound){areaEl.dataset.chainBound="1"; areaEl.addEventListener("change",()=>{if(wardEl) fillSelForce(wardEl,getWards(areaEl.value),"ওয়ার্ড");});}
}
function setupLocationChains(){
 bindChain({div:"regDiv",dist:"regDist",upa:"regUpa",type:"regAreaType",area:"regAreaName",ward:"regWardDropdown"});
 bindChain({div:"custDiv",dist:"custDist",upa:"custUpa",type:"custAreaType",area:"custAreaName",ward:"custWardDropdown"});
 bindChain({div:"locDiv",dist:"locDist",upa:"locUpa",type:"locAreaType",area:"locAreaName",ward:null});
 bindChain({div:"dlPickupDiv",dist:"dlPickupDist",upa:"dlPickupUpa",type:"dlPickupAreaType",area:"dlPickupAreaName",ward:"dlPickupWardDropdown"});
 bindChain({div:"dlDestDiv",dist:"dlDestDist",upa:"dlDestUpa",type:"dlDestAreaType",area:"dlDestAreaName",ward:"dlDestWardDropdown"});
 bindChain({div:"chkDiv",dist:"chkDist",upa:"chkUpa",type:"chkAreaType",area:"chkAreaName",ward:"chkWardDropdown"});
 // initial fill
 const allDists=(()=>{try{return getDistrictsForDivision("খুলনা");}catch(e){return [];}})();
 ["regDist","custDist","locDist","chkDist","dlPickupDist","dlDestDist","bizDist","jobAppDist"].forEach(id=>{const s=getEl(id); if(s&&s.options.length<=1) fillSelForce(s,allDists,"জেলা");});
}
// ===== TATKA BAZAR app.js v83 | PART 2/3 =====
const views=["shopView","customOrderView","parcelView","ordersView","accountView","portalView"];
const modeBtns=["modeShopBtn","modeCustomBtn","modeParcelBtn","modeOrdersBtn","modeAccountBtn"];
function switchView(viewId,btnId){
 views.forEach(v=>getEl(v)?.classList.toggle("show",v===viewId));
 modeBtns.forEach(b=>getEl(b)?.classList.toggle("active",b===btnId));
 const isPortal=viewId==="portalView"; setHidden("mainHero",isPortal); setHidden("aboutSection",isPortal);
 if(viewId==="shopView"){renderCategoryChipsAndSelects(); drawProducts();}
 if(viewId==="ordersView"){renderMyOrders(); renderMyComplaints();}
 if(viewId==="accountView"){renderCustomerAccount();}
 if(viewId==="portalView"){if(currentUser) renderRoleDashboard(); else {setHidden("portalLoginBox",false); setHidden("portalWorkspace",true);}}
 renderCustomPolicies(); updateCartUI(); window.scrollTo({top:0,behavior:"smooth"});
}
function renderRoleDashboard(){
 if(!currentUser) return;
 setHidden("portalLoginBox",true); setHidden("portalForgotBox",true); setHidden("portalWorkspace",false);
 const nm=getEl("portalUserName"); if(nm) nm.textContent=currentUser.name;
 const rl=getEl("portalUserRole"); if(rl) rl.textContent=ROLE_LABEL[currentUser.role]||currentUser.role;
 ["repDashboard","adminDashboard","accountsDashboard","hrDashboard"].forEach(id=>setHidden(id,true));
 if(currentUser.role==="representative") setHidden("repDashboard",false);
 if(currentUser.role==="admin"||currentUser.role==="owner"){setHidden("adminDashboard",false); renderAdminAll();}
 if(currentUser.role==="accounts") setHidden("accountsDashboard",false);
 if(currentUser.role==="hr") setHidden("hrDashboard",false);
 if(currentUser.role==="customer"){const pc=getEl("portalContent"); if(pc) pc.innerHTML=`<div class="card-box"><p>তুমি Customer হিসাবে লগইন করেছো।</p><button class="btn-primary-sm" onclick="document.getElementById('modeShopBtn').click()">বাজার করুন</button></div>`;}
 renderApprovalQueues();
}
function switchAdminSubTab(tabKey){
 const m={orders:["admTabOrders","admPanelOrders"],parcels:["admTabParcels","admPanelParcels"],products:["admTabProducts","admPanelProducts"],reps:["admTabReps","admPanelReps"],biz:["admTabBiz","admPanelBiz"],reppay:["admTabRepPay","admPanelRepPay"],bank:["admTabBank","admPanelBank"],customers:["admTabCustomers","admPanelCustomers"],pages:["admTabPages","admPanelPages"],accounts:["admTabAccounts","admPanelAccounts"],complaints:["admTabComplaints","admPanelComplaints"],settings:["admTabSettings","admPanelSettings"],users:["admTabUsers","admPanelUsers"]};
 Object.entries(m).forEach(([k,[b,p]])=>{getEl(b)?.classList.toggle("active",k===tabKey); getEl(p)?.classList.toggle("show",k===tabKey);});
}
function renderCategoryChipsAndSelects(){
 const chips=getEl("catChips"); if(!chips) return; const cats=DB.getCats(); chips.innerHTML="";
 const all=document.createElement("button"); all.type="button"; all.className="chip"+(__selectedCategory==="all"?" active":""); all.textContent="সব"; all.addEventListener("click",()=>{__selectedCategory="all"; renderCategoryChipsAndSelects(); drawProducts();}); chips.appendChild(all);
 cats.forEach(c=>{const label=catName(c); if(!label) return; const b=document.createElement("button"); b.type="button"; b.className="chip"+(__selectedCategory===label?" active":""); b.textContent=label; b.addEventListener("click",()=>{__selectedCategory=label; renderCategoryChipsAndSelects(); drawProducts();}); chips.appendChild(b);});
 const ps=getEl("admProdCat"); if(ps) fillSel(ps,cats.map(catName).filter(Boolean),"ক্যাটাগরি বাছুন");
}
function drawProducts(){
 const wrap=getEl("products"); if(!wrap) return;
 const q=(__selectedSearch||"").toLowerCase().trim();
 const list=DB.getProducts().filter(p=>{const pc=p.cat||p.category||""; if(__selectedCategory!=="all"&&pc!==__selectedCategory) return false; if(q&&!(p.name||"").toLowerCase().includes(q)&&!pc.toLowerCase().includes(q)) return false; return true;});
 if(!list.length){wrap.innerHTML=`<div class="empty">কোনো পণ্য পাওয়া যায়নি</div>`; return;}
 wrap.innerHTML=list.map(p=>`<div class="p-card"><div class="p-img">${p.img?`<img src="${esc(p.img)}" loading="lazy" onerror="this.style.display='none'">`:`<div class="p-emoji">${esc(p.emoji||"🛒")}</div>`}</div><div class="p-body"><div class="p-cat">${esc(p.cat||p.category||"")}</div><div class="p-name">${esc(p.name||"")}</div><div class="p-price">৳ ${fmt(p.price||0)} <span>/ ${esc(p.unit||"পিস")}</span></div><button type="button" class="btn-primary-sm" onclick="addToCart('${esc(p.id)}')">কার্টে যোগ করো</button></div></div>`).join("");
}
function addToCart(id){const p=DB.getProducts().find(x=>x.id===id); if(!p) return; cart=DB.getCart(); const f=cart.find(x=>x.id===id); if(f) f.qty+=1; else cart.push({id:p.id,name:p.name,price:p.price,unit:p.unit,qty:1,img:p.img||""}); DB.saveCart(cart); updateCartUI();}
function updateCartUI(){
 const c=DB.getCart(); cart=c; const count=c.reduce((s,x)=>s+(x.qty||0),0); const total=c.reduce((s,x)=>s+(x.price||0)*(x.qty||0),0);
 const hcc=getEl("headerCartCount"); if(hcc) hcc.textContent=bnDigits(count);
 const fb=getEl("floatingCartBar"); if(fb){fb.hidden=count===0; const fc=getEl("floatCount"); if(fc) fc.textContent=`${bnDigits(count)} টি পণ্য`; const ft=getEl("floatTotal"); if(ft) ft.textContent=`৳ ${fmt(total)}`;}
 const sub=getEl("calcSubtotalText"); if(sub) sub.textContent=`৳ ${fmt(total)}`;
 const gr=getEl("calcGrandTotalText"); if(gr) gr.textContent=`৳ ${fmt(total)}`;
 const items=getEl("cartItemsBox"); if(items){if(!c.length) items.innerHTML=`<div class="empty">কার্ট খালি</div>`; else items.innerHTML=c.map((x,i)=>`<div class="cart-row"><div><b>${esc(x.name)}</b><br><small>৳ ${fmt(x.price)} × ${x.qty}</small></div><div class="cart-act"><button type="button" onclick="changeQty(${i},-1)">-</button><span>${x.qty}</span><button type="button" onclick="changeQty(${i},1)">+</button><button type="button" onclick="removeCart(${i})">✕</button></div></div>`).join("");}
}
function changeQty(i,d){cart=DB.getCart(); if(!cart[i]) return; cart[i].qty+=d; if(cart[i].qty<=0) cart.splice(i,1); DB.saveCart(cart); updateCartUI();}
function removeCart(i){cart=DB.getCart(); cart.splice(i,1); DB.saveCart(cart); updateCartUI();}
function clearCart(){DB.saveCart([]); updateCartUI();}
function renderJobTicker(){const el=getEl("jobTickerText"); if(!el) return; const s=DB.getSettings(); el.textContent=s.ticker||"তাজা বাজার • দ্রুত ডেলিভারি • Tatka Bazar";}
function updateLocationBadges(){const loc=DB.getLocation(); const text=loc?(`${loc.district||""} ${loc.upazila||""}`.trim()||"কেশবপুর, যশোর"):"কেশবপুর, যশোর"; const h=getEl("headerLocationText"); if(h) h.textContent=text; const b=getEl("shopAreaBadge"); if(b) b.textContent=text;}
function renderCustomPolicies(){const w=getEl("customAdminPoliciesList"); if(!w) return; const l=DB.getPolicies(); if(!l.length){w.innerHTML=`<li>কোনো অতিরিক্ত নীতিমালা নেই</li>`; return;} w.innerHTML=l.slice(0,5).map(p=>`<li><b>${esc(p.title||"")}</b>: ${esc(p.text||p.body||"")}</li>`).join("");}
// ===== MASTER SAVE - গ্রাহক নিবন্ধন =====
function getMyCustId(){const c=DB.getCustomer(); if(c&&c.phone) return normPhone(c.phone); if(currentUser) return normPhone(currentUser.phone); return "";}
function getBalanceFor(phone){const pid=normPhone(phone); let bal=0; DB.getLedger().forEach(e=>{if(normPhone(e.custId||e.phone||"")===pid) bal+=(Number(e.joma||0)-Number(e.khoroch||0));}); return bal;}
function addLedgerEntry(phone,joma,khoroch,biboron){const l=DB.getLedger(); l.push({custId:normPhone(phone),phone:normPhone(phone),joma:Number(joma||0),khoroch:Number(khoroch||0),biboron:biboron||"",createdAt:Date.now(),date:todayISO()}); DB.saveLedger(l);}
function renderCustomerAccount(){
 const c=DB.getCustomer(); const phone=getMyCustId();
 const bal=getEl("custWalletBalanceText"); if(bal) bal.textContent=`৳ ${fmt(phone?getBalanceFor(phone):0)}`;
 const card=getEl("savedProfileCard"); if(card){if(!c){card.hidden=true;} else {card.hidden=false; card.innerHTML=`<b>${esc(c.name||"")}</b> • ${esc(c.phone||"")}<br><small>${esc(c.address||"")}</small><br><b>আমার জমা: ৳ ${fmt(getBalanceFor(c.phone))}</b>`;}}
 const panel=getEl("customerWalletPanel"); if(panel) panel.hidden=!c;
 renderLedgerList();
}
function renderLedgerList(){
 const w=getEl("custWalletHistory"); if(!w) return; const phone=getMyCustId(); if(!phone){w.innerHTML=`<div class="empty">আগে নিবন্ধন করো</div>`; return;}
 const led=DB.getLedger().filter(e=>normPhone(e.custId||e.phone||"")===phone).slice().reverse(); let bal=getBalanceFor(phone);
 if(!led.length){w.innerHTML=`<div class="empty">এখনো কোনো লেনদেন নেই — টপ-আপ করলে এখানে দেখাবে</div>`; return;}
 let run=0; const rows=DB.getLedger().filter(e=>normPhone(e.custId||e.phone||"")===phone).map(e=>{run+=(Number(e.joma||0)-Number(e.khoroch||0)); return {...e,run};}).reverse();
 w.innerHTML=rows.map(e=>`<div class="row-line"><span>${esc(e.date||new Date(e.createdAt).toLocaleDateString("bn-BD"))} — ${esc(e.biboron||"")}</span><span>${e.joma?`+ ৳ ${fmt(e.joma)}`:""} ${e.khoroch?`- ৳ ${fmt(e.khoroch)}`:""} • জমা: ৳ ${fmt(e.run)}</span></div>`).join("");
}
function registerCustomer(){
 const name=getEl("regName")?.value.trim()||""; const phone=normPhone(getEl("regPhone")?.value||""); const pass=getEl("regPassword")?.value||""; const secretA=getEl("regSecretA")?.value.trim()||""; const secretQ=getEl("regSecretQ")?.value||"village";
 const ward=getEl("regWardDropdown")?.value||getEl("regWard")?.value||"";
 const fullAddr=[getEl("regDiv")?.value||"",getEl("regDist")?.value||"",getEl("regUpa")?.value||"",getEl("regAreaType")?.value||"",getEl("regAreaName")?.value||getEl("regManualArea")?.value||"",ward,getEl("regDetails")?.value||""].filter(Boolean).join(", ");
 const msg=getEl("registerMessage");
 if(!name){if(msg) msg.textContent="নাম দাও"; return;}
 if(phone.length<10){if(msg) msg.textContent="সঠিক মোবাইল নম্বর দাও"; return;}
 if(!pass||pass.length<6){if(msg) msg.textContent="পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে"; return;}
 if(!secretA){if(msg) msg.textContent="সিক্রেট উত্তর দাও — পাসওয়ার্ড ভুলে গেলে লাগবে"; return;}
 const users=DB.getUsers(); let u=users.find(x=>normPhone(x.phone)===phone);
 if(u){u.name=name; u.password=hashPass(pass); u.secretQ=secretQ; u.secretA=secretA; u.role=u.role||"customer"; DB.saveUsers(users);}
 else {u={name,phone,password:hashPass(pass),role:"customer",secretQ,secretA,createdAt:new Date().toISOString()}; users.push(u); DB.saveUsers(users);}
 const custs=DB.getCustomers(); let ex=custs.find(c=>normPhone(c.phone||c.mobile)===phone);
 const custObj={name,phone,mobile:phone,pass, password:pass,ward,address:fullAddr,secretQ,secretA,createdAt:new Date().toISOString()};
 if(ex){Object.assign(ex,custObj);} else {custObj.custId="CUS-"+Date.now().toString().slice(-6); custs.push(custObj);}
 DB.saveCustomers(custs);
 DB.saveCustomer({name,phone,mobile:phone,division:getEl("regDiv")?.value||"",district:getEl("regDist")?.value||"",upazila:getEl("regUpa")?.value||"",areaType:getEl("regAreaType")?.value||"",areaName:getEl("regAreaName")?.value||getEl("regManualArea")?.value||"",ward,address:fullAddr});
 const s=DB.getSettings(); const wb=parseNum(s.welcomeBonus||0);
 if(wb>0 && !DB.getLedger().some(e=>normPhone(e.custId||"")===phone && (e.biboron||"").includes("ওয়েলকাম"))){addLedgerEntry(phone,wb,0,"ওয়েলকাম বোনাস");}
 if(msg) msg.textContent="রেজিস্ট্রেশন হয়ে গেছে। এখন লগইন করো।";
 renderCustomerAccount(); alert("নিবন্ধন সফল হয়েছে ✅ — এখন লগইন করো।"); setHidden("loginModal",false);
}
function registerCustomerWallet(){registerCustomer();}
function placeOrder(){
 const name=getEl("orderName")?.value.trim()||currentUser?.name||""; const phone=normPhone(getEl("orderPhone")?.value||currentUser?.phone||""); const msg=getEl("orderMessage");
 if(!name||phone.length<10){if(msg) msg.textContent="নাম + সঠিক মোবাইল দাও"; return;}
 const c=DB.getCart(); if(!c.length){if(msg) msg.textContent="কার্ট খালি"; return;}
 const total=c.reduce((s,x)=>s+(x.price||0)*(x.qty||0),0);
 const payMethod=getEl("chkPayMethod")?.value||"COD";
 if(payMethod==="Wallet"){const bal=getBalanceFor(phone); if(bal<total){if(msg) msg.textContent=`আমার জমায় টাকা কম আছে (৳ ${fmt(bal)}) — আগে টপ-আপ করো`; return;} addLedgerEntry(phone,0,total,"বাজার — অর্ডার");}
 const order={id:"ORD-"+Date.now(),customerName:name,phone,items:c,total,status:"pending",createdAt:new Date().toISOString(),address:[getEl("chkDiv")?.value||"",getEl("chkDist")?.value||"",getEl("chkUpa")?.value||"",getEl("chkAreaType")?.value||"",getEl("chkAreaName")?.value||getEl("chkManualArea")?.value||"",getEl("chkWardDropdown")?.value||"",getEl("chkVillage")?.value||"",getEl("chkDetails")?.value||""].filter(Boolean).join(", "),payMethod,note:getEl("chkNote")?.value||""};
 const orders=DB.getOrders(); orders.push(order); DB.saveOrders(orders);
 clearCart(); setHidden("cartModal",true); if(msg) msg.textContent="অর্ডার হয়ে গেছে: "+order.id; alert("অর্ডার হয়ে গেছে: "+order.id); switchView("ordersView","modeOrdersBtn");
}
function renderMyOrders(){const w=getEl("myMarketOrdersList"); if(!w) return; const o=DB.getOrders(); if(!o.length){w.innerHTML=`<div class="empty">কোনো অর্ডার নেই</div>`; return;} w.innerHTML=o.slice().reverse().map(x=>`<div class="order-card"><b>${esc(x.id||"")}</b> — ৳ ${fmt(x.total||0)} — ${esc(x.status||"pending")}<br><small>${esc(x.createdAt||"")}</small></div>`).join("");}
function renderMyComplaints(){const w=getEl("myComplaintsList"); if(!w) return; const l=DB.getComplaints(); if(!l.length){w.innerHTML=`<div class="empty">কোনো অভিযোগ নেই</div>`; return;} w.innerHTML=l.slice().reverse().map(c=>`<div class="order-card"><b>${esc(c.title||"অভিযোগ")}</b><br>${esc(c.text||"")}</div>`).join("");}
function __applyPendingCloudUpdate(){
 if(!__lastCloudData) return; const cloud=__lastCloudData; _applying=true;
 try{Object.entries(cloud).forEach(([k,v])=>{if(k&&v!==undefined){if((k==="tb_products_v3"||k==="tb_cats_v3")&&Array.isArray(v)&&v.length===0) return; localStorage.setItem(k,JSON.stringify(v));}}); categories=DB.getCats(); products=DB.getProducts(); settings=DB.getSettings(); if(!products?.length){products=JSON.parse(JSON.stringify(BASE_PRODUCTS)); DB.saveProducts(products);} if(!categories?.length){categories=[...DEFAULT_CATEGORIES]; DB.saveCats(categories);} renderJobTicker(); updateLocationBadges(); renderCategoryChipsAndSelects(); renderCustomerAccount(); renderCustomPolicies(); drawProducts(); updateCartUI(); if(getEl("ordersView")?.classList.contains("show")){renderMyOrders(); renderMyComplaints();} ensureOwner(); if(currentUser) renderRoleDashboard();}
 finally{_applying=false;}
}
try{fsDocRef.onSnapshot(snap=>{if(!snap||!snap.exists) return; __lastCloudData=snap.data(); if(!__canRender()){__pendingCloudUpdate=true; return;} __applyPendingCloudUpdate();},err=>{console.warn(err);});}catch(e){}
// ===== TATKA BAZAR app.js v83 | PART 3/3 =====
function renderAdminAll(){
 if(!currentUser||!["admin","owner"].includes(currentUser.role)) return;
 if(!__canRender()){__adminRenderPending=true; return;}
 renderAdminStats(); renderAdminOrders(); renderAdminParcels(); renderAdminCategories(); renderAdminProducts(); renderAdminReps(); renderAdminBiz(); renderAdminComplaints(); renderAdminPolicies(); renderAdminCustomers(); renderSitePages(); renderApprovalQueues(); renderAdminUsers(); __adminRenderPending=false;
}
function renderAdminStats(){const el=getEl("adminStatsGrid"); if(!el) return; const o=DB.getOrders(); const t=o.reduce((s,x)=>s+(x.total||0),0); el.innerHTML=`<div>মোট অর্ডার: <b>${o.length}</b></div><div>মোট বিক্রি: <b>৳ ${fmt(t)}</b></div><div>আজ: <b>${todayISO()}</b></div><div>ইউজার: <b>${DB.getUsers().length}</b></div>`;}
function renderAdminOrders(){const el=getEl("adminOrdersList"); if(!el||__isTyping) return; const o=DB.getOrders(); if(!o.length){el.innerHTML=`<div class="empty">কোনো অর্ডার নেই</div>`; return;} el.innerHTML=o.slice().reverse().map(x=>`<div class="order-card"><b>${esc(x.id||"")}</b> — ৳ ${fmt(x.total||0)} — ${esc(x.status||"pending")}<br><small>${esc(x.customerName||"")} • ${esc(x.phone||"")}</small><div><button type="button" onclick="updateOrderStatus('${esc(x.id)}','delivered')">Delivered</button> <button type="button" onclick="updateOrderStatus('${esc(x.id)}','cancelled')">Cancel</button></div></div>`).join("");}
function updateOrderStatus(id,st){const o=DB.getOrders(); const f=o.find(x=>x.id===id); if(!f) return; f.status=st; DB.saveOrders(o); renderAdminOrders();}
function renderAdminParcels(){const el=getEl("adminDeliveryList"); if(!el) return; const l=DB.getParcels(); el.innerHTML=!l.length?`<div class="empty">কোনো পার্সেল নেই</div>`:l.slice().reverse().map(p=>`<div class="order-card"><b>${esc(p.id||"")}</b> — ${esc(p.status||"pending")}<br><small>সংগ্রহ: ${esc(p.pickupAddress||"")}</small><br><small>গন্তব্য: ${esc(p.destAddress||"")}</small></div>`).join("");}
function renderAdminCategories(){const el=getEl("adminCatList"); if(!el) return; el.innerHTML=DB.getCats().map(c=>`<div class="row-line"><span>${esc(catName(c))}</span></div>`).join("");}
function renderAdminProducts(){const el=getEl("adminProductList"); if(!el) return; el.innerHTML=DB.getProducts().map(p=>`<div class="row-line"><span>${esc(p.name)} — ৳ ${fmt(p.price)}</span> <button type="button" onclick="editProduct('${esc(p.id)}')">এডিট</button> <button type="button" onclick="deleteProduct('${esc(p.id)}')">ডিলিট</button></div>`).join("");}
function editProduct(id){const p=DB.getProducts().find(x=>x.id===id); if(!p) return; getEl("admProdName").value=p.name||""; getEl("admProdCost").value=p.cost||""; getEl("admProdPrice").value=p.price||""; getEl("admProdUnit").value=p.unit||""; getEl("admProdImg").value=p.img||""; getEl("admProdEmoji").value=p.emoji||""; getEl("admProdMarket").value=p.market||""; if(getEl("admProdCat")) getEl("admProdCat").value=p.cat||""; getEl("admProdSaveBtn").dataset.editId=id; alert("এখন নিচের ফর্মে দাম বদলে সেভ চাপ দাও");}
function deleteProduct(id){if(!confirm("পণ্যটা ডিলিট করবা?")) return; DB.saveProducts(DB.getProducts().filter(p=>p.id!==id)); renderAdminProducts(); drawProducts();}
function renderAdminReps(){const el=getEl("repList"); if(!el) return; const l=DB.getReps(); el.innerHTML=!l.length?`<div class="empty">কোনো প্রতিনিধি নেই</div>`:l.map(r=>`<div class="row-line"><span>${esc(r.name||"")} • ${esc(r.phone||"")} • ${esc(r.market||"")}</span></div>`).join("");}
function renderAdminBiz(){const el=getEl("bizList"); if(!el) return; const l=DB.getBiz(); el.innerHTML=!l.length?`<div class="empty">কোনো দোকান নেই</div>`:l.map(b=>`<div class="row-line"><span>${esc(b.name||b.shop||"")}</span></div>`).join("");}
function renderAdminComplaints(){const el=getEl("adminComplaintsList"); if(!el) return; const l=DB.getComplaints(); el.innerHTML=!l.length?`<div class="empty">কোনো অভিযোগ নেই</div>`:l.map(c=>`<div class="row-line"><span>${esc(c.title||"অভিযোগ")} — ${esc(c.text||"")}</span></div>`).join("");}
function renderAdminPolicies(){const el=getEl("admPolicyList"); if(!el) return; const l=DB.getPolicies(); el.innerHTML=!l.length?`<div class="empty">কোনো নীতিমালা নেই</div>`:l.map(p=>`<div class="row-line"><span>${esc(p.title||"")}</span></div>`).join("");}
function renderAdminCustomers(){const el=getEl("adminCustomersList"); if(!el) return; const l=DB.getCustomers(); el.innerHTML=!l.length?`<div class="empty">কোনো কাস্টমার নেই</div>`:l.map(c=>`<div class="row-line"><span><b>${esc(c.name||"")}</b> • ${esc(c.phone||c.mobile||"")} • আমার জমা: ৳ ${fmt(getBalanceFor(c.phone||c.mobile))}</span></div>`).join("");}
function renderSitePages(){const el=getEl("sitePageList"); if(!el) return; const l=DB.getSitePages(); el.innerHTML=!l.length?`<div class="empty">কোনো পেজ নেই</div>`:l.map(p=>`<div class="row-line"><span>${esc(p.title||"")}</span></div>`).join("");}
function renderAdminUsers(){const el=getEl("admUsersList"); if(!el) return; const us=DB.getUsers(); if(!us.length){el.innerHTML=`<div class="empty">কোনো ইউজার নেই</div>`; return;} el.innerHTML=us.map(u=>`<div class="row-line"><span><b>${esc(u.name)}</b> • ${esc(u.phone)} • <b>${esc(ROLE_LABEL[u.role]||u.role)}</b></span><button type="button" onclick="deleteUser('${esc(u.phone)}')">ডিলিট</button></div>`).join("");}
function deleteUser(phone){if(!requireRole(["admin","owner"])) return; if(!confirm("এই ইউজারটা ডিলিট করবা?")) return; DB.saveUsers(DB.getUsers().filter(u=>normPhone(u.phone)!==normPhone(phone))); renderAdminUsers();}
function renderApprovalQueues(){
 if(__isTyping) return;
 const hrQ=DB.getApproval(), avQ=DB.getAdminVerify(), ceoQ=DB.getCeoApproval(), payQ=DB.getAccountsPay();
 const a=getEl("adminVerifyQueue"); if(a) a.innerHTML=avQ.map((x,i)=>`<div class="row-line"><span>${esc(x.type||"")} — ${esc(x.name||"")}</span><button type="button" onclick="verifyAdminItem(${i})">Verify</button></div>`).join("")||`<div class="empty">কোনো Verify বাকি নেই</div>`;
 const c=getEl("ceoApprovalQueue"); if(c) c.innerHTML=ceoQ.map((x,i)=>`<div class="row-line"><span>${esc(x.type||"")} — ${esc(x.name||"")}</span>${currentUser&&["admin","owner"].includes(currentUser.role)?`<button type="button" onclick="approveCeoItem(${i})">CEO Approve</button>`:""}</div>`).join("")||`<div class="empty">কোনো CEO Approval বাকি নেই</div>`;
 const d=getEl("accountsPayQueue"); if(d) d.innerHTML=payQ.map((x,i)=>`<div class="row-line"><span>${esc(x.type||"")} — ${esc(x.name||"")} — ৳ ${fmt(x.amount||0)}</span>${currentUser&&["accounts","admin","owner"].includes(currentUser.role)?`<button type="button" onclick="payAccountsItem(${i})">Pay</button>`:""}</div>`).join("")||`<div class="empty">কোনো Payment বাকি নেই</div>`;
 const h=getEl("hrApprovalQueue"); if(h) h.innerHTML=hrQ.map((x,i)=>`<div class="row-line"><span>${esc(x.type||"HR")} — ${esc(x.name||"")} — ৳ ${fmt(x.amount||0)}</span></div>`).join("")||`<div class="empty">কোনো Approval বাকি নেই</div>`;
}
function verifyAdminItem(i){if(!requireRole(["admin","owner"])) return; const q=DB.getAdminVerify(); const it=q.splice(i,1)[0]; if(!it) return; DB.saveAdminVerify(q); const v=DB.getCeoApproval(); v.push(it); DB.saveCeoApproval(v); renderApprovalQueues();}
function approveCeoItem(i){if(!requireRole(["admin","owner"])) return; const q=DB.getCeoApproval(); const it=q.splice(i,1)[0]; if(!it) return; DB.saveCeoApproval(q); const v=DB.getAccountsPay(); v.push(it); DB.saveAccountsPay(v); renderApprovalQueues();}
function payAccountsItem(i){if(!requireRole(["accounts","admin","owner"])) return; const q=DB.getAccountsPay(); const it=q.splice(i,1)[0]; if(!it) return; DB.saveAccountsPay(q); const pays=DB.getPayments(); pays.push({...it,paidAt:new Date().toISOString(),receipt:"RCPT-"+Date.now()}); DB.savePayments(pays); renderApprovalQueues(); alert("পেমেন্ট সম্পন্ন — রশিদ তৈরি হয়েছে");}
function adminCreateUser(){
 if(!requireRole(["admin","owner"])){alert("শুধু Admin / Owner পারবে"); return;}
 const name=getEl("admUserName")?.value.trim()||""; const phone=normPhone(getEl("admUserPhone")?.value||""); const pass=getEl("admUserPass")?.value||""; const role=getEl("admUserRole")?.value||"representative"; const market=getEl("admUserMarket")?.value||""; const msg=getEl("admUserMsg");
 if(!name||phone.length<10||!pass||pass.length<6){if(msg) msg.textContent="নাম + সঠিক মোবাইল + ৬ অক্ষরের পাসওয়ার্ড দাও"; return;}
 const us=DB.getUsers(); if(us.find(x=>normPhone(x.phone)===phone)){if(msg) msg.textContent="এই নম্বরে ইউজার আছে। পাসওয়ার্ড রিসেট করো।"; return;}
 us.push({name,phone,password:hashPass(pass),role,market,mustChangePass:true,createdAt:new Date().toISOString(),createdBy:currentUser?.phone||""}); DB.saveUsers(us);
 if(role==="representative"){const reps=DB.getReps(); reps.push({name,phone,market,createdAt:new Date().toISOString()}); DB.saveReps(reps);}
 if(msg) msg.textContent=`${name} - ${ROLE_LABEL[role]} ইউজার বানানো হয়েছে।`; renderAdminUsers();
}
function bindAll(){
 getEl("modeShopBtn")?.addEventListener("click",()=>switchView("shopView","modeShopBtn"));
 getEl("modeCustomBtn")?.addEventListener("click",()=>switchView("customOrderView","modeCustomBtn"));
 getEl("modeParcelBtn")?.addEventListener("click",()=>switchView("parcelView","modeParcelBtn"));
 getEl("modeOrdersBtn")?.addEventListener("click",()=>switchView("ordersView","modeOrdersBtn"));
 getEl("modeAccountBtn")?.addEventListener("click",()=>switchView("accountView","modeAccountBtn"));
 getEl("brandHomeBtn")?.addEventListener("click",()=>switchView("shopView","modeShopBtn"));
 getEl("backToAppBtn")?.addEventListener("click",()=>switchView("shopView","modeShopBtn"));
 getEl("openLoginBtn")?.addEventListener("click",()=>{if(currentUser) switchView("portalView",null); else setHidden("loginModal",false);});
 getEl("closeLoginModalBtn")?.addEventListener("click",()=>setHidden("loginModal",true));
 getEl("loginSubmitBtn")?.addEventListener("click",()=>doLogin(getEl("loginPhone")?.value||"",getEl("loginPassword")?.value||"",getEl("loginMsg")));
 getEl("loginForgotBtn")?.addEventListener("click",()=>{setHidden("loginModal",true); switchView("accountView","modeAccountBtn");});
 getEl("loginGoRegisterBtn")?.addEventListener("click",()=>{setHidden("loginModal",true); switchView("accountView","modeAccountBtn");});
 getEl("portalLoginBtn")?.addEventListener("click",()=>doLogin(getEl("portalPhone")?.value||"",getEl("portalPassword")?.value||"",getEl("portalLoginMsg")));
 getEl("portalLogoutBtn")?.addEventListener("click",doLogout);
 getEl("adminLogoutBtn")?.addEventListener("click",doLogout);
 getEl("accountsLogoutBtn")?.addEventListener("click",doLogout);
 getEl("hrLogoutBtn")?.addEventListener("click",doLogout);
 getEl("portalForgotBtn")?.addEventListener("click",()=>{setHidden("portalLoginBox",true); setHidden("portalForgotBox",false);});
 getEl("forgotBackBtn")?.addEventListener("click",()=>{setHidden("portalForgotBox",true); setHidden("portalLoginBox",false);});
 getEl("forgotResetBtn")?.addEventListener("click",()=>{const r=resetPasswordBySecret(getEl("forgotPhone")?.value||"",getEl("forgotSecretA")?.value||"",getEl("forgotNewPass")?.value||""); const m=getEl("forgotMsg"); if(m) m.textContent=(r==="OK"?"পাসওয়ার্ড বদলে গেছে। এখন লগইন করো।":r); if(r==="OK"){setHidden("portalForgotBox",true); setHidden("portalLoginBox",false);}});
 getEl("custRecoverBtn")?.addEventListener("click",()=>{const r=resetPasswordBySecret(getEl("custRecoverPhone")?.value||"",getEl("custRecoverSecretA")?.value||"",getEl("custRecoverNewPass")?.value||""); const m=getEl("custRecoverMsg"); if(m) m.textContent=(r==="OK"?"পাসওয়ার্ড বদলে গেছে। এখন লগইন করো।":r);});
 getEl("q")?.addEventListener("input",e=>{__selectedSearch=e.target.value||""; drawProducts();});
 const openCart=()=>{updateCartUI(); setHidden("cartModal",false);}; const closeCart=()=>setHidden("cartModal",true);
 getEl("headerCartBtn")?.addEventListener("click",openCart); getEl("openCartBtn")?.addEventListener("click",openCart); getEl("closeCartBtn")?.addEventListener("click",closeCart);
 const openLoc=()=>{setupLocationChains(); setHidden("locationModal",false);}; const closeLoc=()=>setHidden("locationModal",true);
 getEl("headerLocationBtn")?.addEventListener("click",openLoc); getEl("changeAreaInlineBtn")?.addEventListener("click",openLoc); getEl("closeLocModalBtn")?.addEventListener("click",closeLoc);
 getEl("saveQuickLocBtn")?.addEventListener("click",()=>{const loc={district:getEl("locDist")?.value||"যশোর",upazila:getEl("locUpa")?.value||"কেশবপুর"}; DB.saveLocation(loc); updateLocationBadges(); closeLoc();});
 document.querySelectorAll("#infoTabBar .itb").forEach(btn=>{btn.addEventListener("click",()=>{const t=btn.dataset.itab; document.querySelectorAll("#infoTabBar .itb").forEach(b=>b.classList.toggle("active",b===btn)); document.querySelectorAll(".info-panel").forEach(p=>p.classList.toggle("show",p.id===t));});});
 getEl("jobTickerBar")?.addEventListener("click",()=>setHidden("jobApplyModal",false));
 getEl("closeJobModalBtn")?.addEventListener("click",()=>setHidden("jobApplyModal",true));
 [["admTabOrders","orders"],["admTabParcels","parcels"],["admTabProducts","products"],["admTabReps","reps"],["admTabBiz","biz"],["admTabRepPay","reppay"],["admTabBank","bank"],["admTabCustomers","customers"],["admTabPages","pages"],["admTabAccounts","accounts"],["admTabComplaints","complaints"],["admTabSettings","settings"],["admTabUsers","users"]].forEach(([id,k])=>getEl(id)?.addEventListener("click",()=>switchAdminSubTab(k)));
 // গ্রাহক নিবন্ধন + আমার জমা
 getEl("saveCustomerProfileBtn")?.addEventListener("click",registerCustomer);
 getEl("showMyJomaBtn")?.addEventListener("click",()=>{renderCustomerAccount(); const bal=getEl("custWalletBalanceText"); if(bal) alert("আমার জমা: "+bal.textContent);});
 getEl("showMyLedgerBtn")?.addEventListener("click",()=>{renderLedgerList(); document.getElementById("custWalletHistory")?.scrollIntoView({behavior:"smooth"});});
 getEl("submitTopupBtn")?.addEventListener("click",()=>{
   const phone=getMyCustId(); if(!phone){alert("আগে নিবন্ধন করো"); return;}
   const amt=parseNum(getEl("topupAmount")?.value); if(!amt){alert("টাকার পরিমাণ দাও"); return;}
   const tops=DB.getTopups(); tops.push({phone,amount:amt,method:getEl("topupMethod")?.value||"bKash",sender:getEl("topupSender")?.value||"",trxId:getEl("topupTrxId")?.value||"",status:"pending",createdAt:new Date().toISOString()}); DB.saveTopups(tops);
   const m=getEl("topupMsg"); if(m) m.textContent="টপ-আপ আবেদন পাঠানো হয়েছে — Admin অনুমোদন দিলে জমা হবে।";
   addLedgerEntry(phone,amt,0,"টপ-আপ — "+(getEl("topupMethod")?.value||"bKash")); renderCustomerAccount(); alert("টপ-আপ জমা হয়েছে ✅");
 });
 getEl("admCreateUserBtn")?.addEventListener("click",adminCreateUser);
 getEl("admResetPassBtn")?.addEventListener("click",()=>{const r=adminResetPassword(getEl("admResetPhone")?.value||"",getEl("admResetNewPass")?.value||""); const m=getEl("admResetMsg"); if(m) m.textContent=(r==="OK"?"পাসওয়ার্ড রিসেট হয়ে গেছে।":r); if(r==="OK") renderAdminUsers();});
 getEl("placeOrderBtn")?.addEventListener("click",placeOrder);
 // লিখে অর্ডার
 getEl("submitCustomOrderBtn")?.addEventListener("click",()=>{
   const listTxt=getEl("custOrderListText")?.value.trim()||""; const name=getEl("custOrderName")?.value.trim()||""; const phone=normPhone(getEl("custOrderPhone")?.value||""); const m=getEl("customOrderMsg");
   if(!listTxt||!name||phone.length<10){if(m) m.textContent="তালিকা + নাম + সঠিক মোবাইল দাও"; return;}
   const o={id:"ORD-"+Date.now(),customerName:name,phone,items:[{name:listTxt,qty:1,price:0}],total:0,status:"pending",createdAt:new Date().toISOString(),address:[getEl("custDiv")?.value||"",getEl("custDist")?.value||"",getEl("custUpa")?.value||"",getEl("custAreaType")?.value||"",getEl("custAreaName")?.value||getEl("custManualArea")?.value||"",getEl("custWardDropdown")?.value||"",getEl("custWard")?.value||"",getEl("custDetails")?.value||""].filter(Boolean).join(", "),payMethod:getEl("custPayMethod")?.value||"COD",note:getEl("custNote")?.value||""};
   const orders=DB.getOrders(); orders.push(o); DB.saveOrders(orders); if(m) m.textContent="অর্ডার পাঠানো হয়েছে: "+o.id; alert("অর্ডার পাঠানো হয়েছে: "+o.id); switchView("ordersView","modeOrdersBtn");
 });
 // পার্সেল
 getEl("submitDeliveryOnlyBtn")?.addEventListener("click",()=>{
   const prod=getEl("dlProduct")?.value.trim()||""; const m=getEl("deliveryOnlyMessage"); if(!prod){if(m) m.textContent="পণ্যের নাম দাও"; return;}
   const pickupAddress=[getEl("dlPickupDiv")?.value||"",getEl("dlPickupDist")?.value||"",getEl("dlPickupUpa")?.value||"",getEl("dlPickupAreaType")?.value||"",getEl("dlPickupAreaName")?.value||getEl("dlPickupManualArea")?.value||"",getEl("dlPickupWardDropdown")?.value||"",getEl("dlPickupWard")?.value||"",getEl("dlPickupDetails")?.value||""].filter(Boolean).join(", ");
   const destAddress=[getEl("dlDestDiv")?.value||"",getEl("dlDestDist")?.value||"",getEl("dlDestUpa")?.value||"",getEl("dlDestAreaType")?.value||"",getEl("dlDestAreaName")?.value||getEl("dlDestManualArea")?.value||"",getEl("dlDestWardDropdown")?.value||"",getEl("dlDestWard")?.value||"",getEl("dlDestDetails")?.value||""].filter(Boolean).join(", ");
   const p={id:"PCL-"+Date.now(),product:prod,weight:getEl("dlWeightKg")?.value||"",sender:getEl("dlSenderName")?.value||"",senderPhone:getEl("dlSenderPhone")?.value||"",receiver:getEl("dlReceiverName")?.value||"",receiverPhone:getEl("dlReceiverPhone")?.value||"",pickupAddress,destAddress,address:destAddress,status:"pending",createdAt:new Date().toISOString()}; const l=DB.getParcels(); l.push(p); DB.saveParcels(l); if(m) m.textContent="পার্সেল রিকুয়েস্ট পাঠানো হয়েছে: "+p.id; alert("পার্সেল পাঠানো হয়েছে: "+p.id);
 });
 // অভিযোগ
 getEl("submitComplaintBtn")?.addEventListener("click",()=>{
   const txt=getEl("cmpDetails")?.value.trim()||""; const phone=normPhone(getEl("cmpPhone")?.value||""); const m=getEl("cmpMsg"); if(!txt||phone.length<10){if(m) m.textContent="মোবাইল + বিবরণ দাও"; return;}
   const l=DB.getComplaints(); l.push({title:getEl("cmpType")?.value||"অভিযোগ",text:txt,phone,orderNo:getEl("cmpOrderNo")?.value||"",createdAt:new Date().toISOString()}); DB.saveComplaints(l); if(m) m.textContent="অভিযোগ পাঠানো হয়েছে"; renderMyComplaints();
 });
 // পণ্য / ক্যাটাগরি / প্রতিনিধি
 getEl("admProdSaveBtn")?.addEventListener("click",()=>{
   const name=getEl("admProdName")?.value.trim()||""; if(!name) return; const list=DB.getProducts(); const editId=getEl("admProdSaveBtn").dataset.editId||"";
   const obj={id:editId||("p-"+Date.now()),name,cat:getEl("admProdCat")?.value||"",unit:getEl("admProdUnit")?.value||"পিস",cost:parseNum(getEl("admProdCost")?.value),price:parseNum(getEl("admProdPrice")?.value),img:getEl("admProdImg")?.value||"",emoji:getEl("admProdEmoji")?.value||"🛒",market:getEl("admProdMarket")?.value||"",note:getEl("admProdNote")?.value||""};
   if(editId){const i=list.findIndex(p=>p.id===editId); if(i>=0) list[i]=obj; delete getEl("admProdSaveBtn").dataset.editId;} else list.push(obj); DB.saveProducts(list); renderAdminProducts(); drawProducts(); const m=getEl("admProdMsg"); if(m) m.textContent="পণ্য সেভ হয়েছে";
 });
 getEl("admCatSaveBtn")?.addEventListener("click",()=>{const n=getEl("admCatName")?.value.trim()||""; if(!n) return; const cats=DB.getCats(); cats.push(n); DB.saveCats(cats); renderCategoryChipsAndSelects(); renderAdminCategories();});
 getEl("admRepSaveBtn")?.addEventListener("click",()=>{
   const name=getEl("admRepName")?.value.trim()||""; const phone=normPhone(getEl("admRepPhone")?.value||""); const pass=getEl("admRepPassword")?.value||"123456"; if(!name||phone.length<10) return;
   const us=DB.getUsers(); if(!us.find(u=>normPhone(u.phone)===phone)) us.push({name,phone,password:hashPass(pass),role:"representative",market:getEl("admRepMarket")?.value||"",mustChangePass:true,createdAt:new Date().toISOString()}); DB.saveUsers(us);
   const reps=DB.getReps(); reps.push({name,phone,market:getEl("admRepMarket")?.value||""}); DB.saveReps(reps); renderAdminReps(); renderAdminUsers(); alert("প্রতিনিধি বানানো হয়েছে। পাসওয়ার্ড: "+pass);
 });
 // HR - বেতন / ছুটি / ইনসেনটিভ / Owner Withdrawal -> সব HR Queue এ যাবে, Admin Verify -> CEO -> Accounts
 getEl("hrSaveBtn")?.addEventListener("click",()=>{const name=getEl("hrName")?.value.trim()||""; if(!name) return; const hr=DB.getHR(); hr.push({empId:getEl("hrEmpId")?.value||"",name,role:getEl("hrRole")?.value||"",phone:normPhone(getEl("hrPhone")?.value||""),basic:parseNum(getEl("hrBasicSalary")?.value),allowance:parseNum(getEl("hrAllowance")?.value),joinDate:getEl("hrJoinDate")?.value||"",status:getEl("hrStatus")?.value||"সক্রিয়"}); DB.saveHR(hr); const m=getEl("hrMsg"); if(m) m.textContent="কর্মী সেভ হয়েছে";});
 getEl("leaveSaveBtn")?.addEventListener("click",()=>{const q=DB.getApproval(); q.push({type:"ছুটি - "+(getEl("leaveType")?.value||""),name:getEl("leaveEmp")?.value||"Staff",amount:0,date:getEl("leaveDate")?.value||"",createdAt:new Date().toISOString()}); DB.saveApproval(q); renderApprovalQueues();});
 getEl("incCalcBtn")?.addEventListener("click",()=>{const p=parseNum(getEl("incProfit")?.value); const amt=Math.round(p*0.05); const q=DB.getApproval(); q.push({type:"ইনসেনটিভ (৫%)",name:getEl("incEmp")?.value||"Staff",amount:amt,month:getEl("incMonth")?.value||"",createdAt:new Date().toISOString()}); DB.saveApproval(q); renderApprovalQueues(); const m=getEl("incMsg"); if(m) m.textContent=`ইনসেনটিভ: ৳ ${fmt(amt)} — অনুমোদনের জন্য পাঠানো হয়েছে`;});
 getEl("ownerWithdrawSendBtn")?.addEventListener("click",()=>{const amt=parseNum(getEl("ownerWithdrawAmount")?.value); if(!amt) return; const q=DB.getApproval(); q.push({type:"Owner Withdrawal",name:getEl("ownerWithdrawWho")?.value||"Owner",amount:amt,note:getEl("ownerWithdrawNote")?.value||"",date:getEl("ownerWithdrawDate")?.value||"",createdAt:new Date().toISOString()}); DB.saveApproval(q); renderApprovalQueues();});
 getEl("accSaveBtn")?.addEventListener("click",()=>{const amt=parseNum(getEl("accAmount")?.value); if(!amt) return; const pays=DB.getPayments(); pays.push({type:getEl("accType")?.value||"ব্যয়",khat:getEl("accKhat")?.value||"",amount:amt,date:getEl("accDate")?.value||todayISO(),note:getEl("accNote")?.value||"",createdAt:new Date().toISOString()}); DB.savePayments(pays); const m=getEl("accMsg"); if(m) m.textContent="লেজারে যোগ হয়েছে";});
 getEl("attCheckInBtn")?.addEventListener("click",()=>{const a=DB.getAttendance(); a.push({phone:currentUser?.phone||"",type:"Check-In",date:todayISO(),time:new Date().toLocaleTimeString()}); DB.saveAttendance(a);});
 getEl("attCheckOutBtn")?.addEventListener("click",()=>{const a=DB.getAttendance(); a.push({phone:currentUser?.phone||"",type:"Check-Out",date:todayISO(),time:new Date().toLocaleTimeString()}); DB.saveAttendance(a);});
 // Settings
 getEl("saveSettingsBtn")?.addEventListener("click",()=>{const s=DB.getSettings(); s.ticker=getEl("setTickerText")?.value||s.ticker||""; s.welcomeBonus=parseNum(getEl("setWelcomeBonus")?.value||s.welcomeBonus||0); s.cashbackPct=parseNum(getEl("setCashbackPct")?.value||s.cashbackPct||0); s.serviceCharge=parseNum(getEl("setServiceCharge")?.value||s.serviceCharge||0); DB.saveSettings(s); const m=getEl("settingsMsg"); if(m) m.textContent="সেটিংস সেভ হয়েছে"; renderJobTicker();});
}
function initApp(){
 categories=DB.getCats(); products=DB.getProducts(); settings=DB.getSettings(); cart=DB.getCart();
 if(!products?.length){products=JSON.parse(JSON.stringify(BASE_PRODUCTS)); DB.saveProducts(products);}
 if(!categories?.length){categories=[...DEFAULT_CATEGORIES]; DB.saveCats(categories);}
 ensureOwner();
 const sess=DB.getSession(); if(sess&&sess.phone){currentUser=sess; const lbl=getEl("headerUserLabel"); if(lbl) lbl.textContent=sess.name;}
 bindAll(); setupLocationChains(); renderJobTicker(); updateLocationBadges(); renderCategoryChipsAndSelects(); renderCustomerAccount(); renderCustomPolicies(); drawProducts(); updateCartUI();
}
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",initApp);} else {initApp();}
setInterval(()=>{if(__adminRenderPending&&__canRender()&&currentUser){__adminRenderPending=false; renderRoleDashboard();} if(__pendingCloudUpdate&&__canRender()){__pendingCloudUpdate=false; __applyPendingCloudUpdate();}},2000);

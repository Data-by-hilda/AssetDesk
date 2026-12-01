'use strict';
/* =========================================================
   IT ASSET REGISTER - script.js
   Sections: 1 Config & data | 2 Helpers | 3 Navigation |
   4 Dashboard | 5 Asset table | 6 Asset form | 7 Maintenance |
   8 Reports & CSV | 9 Settings | 10 Start-up
   ========================================================= */

/* ---------- 1. CONFIG & DATA ---------- */
const CATEGORIES = ['Laptop','Desktop','Printer','Monitor','Router','Switch','Keyboard','Mouse','Server','Other'];
const DEPARTMENTS = ['Finance','HR','IT','Sales','Operations','Marketing','Administration'];
const CONDITIONS = ['Excellent','Good','Fair','Poor','Damaged'];
const STATUSES = ['Active','Available','Under Repair','Retired'];
const PRIORITIES = ['Low','Medium','High','Critical'];
const M_STATUSES = ['Pending','In Progress','Resolved'];
const STATUS_COLORS = {'Active':'#16a34a','Available':'#2563eb','Under Repair':'#ea7a0c','Retired':'#7b8494'};
const A_KEY = 'itar_assets', M_KEY = 'itar_maintenance';

// Sample assets: name, category, brand, model, serial, employee, dept, location, purchase, warranty, condition, status, cost
const SEED_ASSETS = [
 ['HP EliteBook 840 G8','Laptop','HP','EliteBook 840 G8','5CG2145KQ1','Grace Wanjiku','Finance','HQ - Floor 2','2023-02-14','2026-02-14','Good','Active',1450],
 ['Dell Latitude 5420','Laptop','Dell','Latitude 5420','DL5420-88A2','Brian Otieno','Sales','HQ - Floor 1','2023-06-01','2026-12-20','Good','Active',1280],
 ['Lenovo ThinkPad T14','Laptop','Lenovo','ThinkPad T14 Gen 3','PF3K7XQ2','Amina Hassan','HR','HQ - Floor 3','2024-01-10','2027-01-10','Excellent','Active',1390],
 ['HP EliteBook 650 G9','Laptop','HP','EliteBook 650 G9','5CG3398MN4','Peter Kamau','Operations','Warehouse Office','2022-09-05','2025-09-05','Poor','Under Repair',1100],
 ['Dell OptiPlex 7090','Desktop','Dell','OptiPlex 7090','DO7090-4471','Lucy Njeri','Administration','Reception','2022-03-18','2025-03-18','Fair','Active',980],
 ['HP ProDesk 400 G7','Desktop','HP','ProDesk 400 G7','MXL1190PQ2','Daniel Mwangi','Finance','HQ - Floor 2','2023-08-22','2027-02-10','Good','Active',860],
 ['Lenovo ThinkCentre M70','Desktop','Lenovo','ThinkCentre M70q','MJ0A3BX7','','IT','Server Room','2024-03-12','2027-03-12','Excellent','Available',790],
 ['HP LaserJet Pro M404dn','Printer','HP','LaserJet Pro M404dn','PHBGK12345','','Administration','Print Room','2021-11-30','2024-11-30','Fair','Active',420],
 ['HP Color LaserJet M454','Printer','HP','Color LaserJet M454dn','PHBGM77821','','Marketing','HQ - Floor 3','2023-04-17','2026-04-17','Damaged','Under Repair',560],
 ['Dell UltraSharp U2422H','Monitor','Dell','U2422H','CN0W9X8R','Grace Wanjiku','Finance','HQ - Floor 2','2023-02-14','2026-02-14','Excellent','Active',310],
 ['Dell P2422H Monitor','Monitor','Dell','P2422H','CN0P2422X1','Brian Otieno','Sales','HQ - Floor 1','2023-06-01','2026-06-01','Good','Active',240],
 ['Cisco ISR 1100 Router','Router','Cisco','ISR1100-4G','FGL2345A1B','','IT','Server Room','2022-05-09','2027-01-15','Good','Active',1850],
 ['TP-Link Office Router','Router','TP-Link','ER605 v2','22A1B3C4D5','','Administration','Branch Office','2021-02-01','2024-02-01','Poor','Retired',120],
 ['Cisco Catalyst 2960 Switch','Switch','Cisco','Catalyst 2960-24TT','FOC1122X0AB','','IT','Server Room','2020-10-15','2023-10-15','Fair','Active',950],
 ['Logitech MK270 Keyboard & Mouse','Keyboard','Logitech','MK270','2145LZ0033','Lucy Njeri','Administration','Reception','2024-05-20','2026-12-30','Excellent','Active',35],
 ['Logitech M185 Mouse','Mouse','Logitech','M185','2210SZ4417','','IT','IT Store','2024-07-02','2026-07-02','Excellent','Available',14],
 ['Dell PowerEdge R450 Server','Server','Dell','PowerEdge R450','SVC-R450-001','','IT','Server Room','2023-01-25','2028-01-25','Excellent','Active',5200]
];
// Sample maintenance: asset index, problem, date reported, technician, priority, status, cost, notes
const SEED_MAINT = [
 [3,'Laptop will not boot after Windows update','2026-11-18','Kevin Mutua','High','In Progress',0,'Reimaging drive, awaiting SSD test.'],
 [8,'Paper jam and fuser error on every print','2026-11-22','Sarah Achieng','Medium','Pending',0,'Vendor quote requested.'],
 [4,'Cracked screen on adjacent display','2026-10-05','Kevin Mutua','Low','Resolved',85,'Replaced cable and display bracket.'],
 [1,'Battery drains within one hour','2026-09-14','Sarah Achieng','Medium','Resolved',60,'Replaced battery pack.'],
 [11,'Intermittent WAN drops at peak hours','2026-11-27','Kevin Mutua','Critical','In Progress',0,'Firmware upgrade scheduled tonight.']
];

let assets = [], tickets = [];
let state = {sortKey:'id', dir:1, page:1, perPage:8, editingId:null};

function seedData(){
  assets = SEED_ASSETS.map((r,i)=>({id:fmtId('AST',i+1),name:r[0],category:r[1],brand:r[2],model:r[3],serial:r[4],employee:r[5],department:r[6],location:r[7],purchaseDate:r[8],warranty:r[9],condition:r[10],status:r[11],cost:r[12],notes:'',created:Date.now()-(20-i)*86400000}));
  tickets = SEED_MAINT.map((r,i)=>({id:fmtId('TKT',1001+i),assetId:assets[r[0]].id,problem:r[1],dateReported:r[2],technician:r[3],priority:r[4],status:r[5],cost:r[6],notes:r[7],repairDate:r[5]==='Resolved'?r[2]:''}));
  save();
}
function save(){ localStorage.setItem(A_KEY,JSON.stringify(assets)); localStorage.setItem(M_KEY,JSON.stringify(tickets)); }
function load(){
  try{ assets = JSON.parse(localStorage.getItem(A_KEY)); tickets = JSON.parse(localStorage.getItem(M_KEY)); }catch(e){ assets=null; }
  if(!Array.isArray(assets) || !Array.isArray(tickets)) seedData();
}

/* ---------- 2. HELPERS ---------- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug = s => String(s).toLowerCase().replace(/\s+/g,'-');
const fmtId = (p,n) => p+'-'+String(n).padStart(3,'0');
const badge = (txt,prefix='s') => `<span class="badge ${prefix}-${slug(txt)}">${esc(txt)}</span>`;
const fmtDate = d => d ? new Date(d+'T00:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) : '-';
const money = n => '$'+Number(n||0).toLocaleString(undefined,{minimumFractionDigits:0,maximumFractionDigits:2});
const options = (arr,first) => (first?`<option value="">${first}</option>`:'')+arr.map(v=>`<option>${v}</option>`).join('');
const daysUntil = d => Math.ceil((new Date(d+'T00:00:00') - new Date().setHours(0,0,0,0))/86400000);
const countBy = (list,key) => list.reduce((o,x)=>{o[x[key]]=(o[x[key]]||0)+1;return o;},{});
const emptyState = (icon,msg) => `<div class="empty"><i class="fa-solid ${icon}"></i>${msg}</div>`;
const assetName = id => (assets.find(a=>a.id===id)||{}).name || 'Deleted asset';

function toast(msg,type=''){
  const t = document.createElement('div'); t.className='toast '+type; t.textContent=msg;
  $('#toasts').appendChild(t); setTimeout(()=>t.remove(),3200);
}
function openModal(html){ $('#modal').innerHTML=html; $('#overlay').classList.add('open'); }
function closeModal(){ $('#overlay').classList.remove('open'); }
function confirmBox(msg,onYes){
  openModal(`<h3>Please confirm</h3><p>${msg}</p><div class="form-actions"><button class="btn ghost" id="noBtn">Cancel</button><button class="btn danger" id="yesBtn">Yes, continue</button></div>`);
  $('#noBtn').onclick = closeModal;
  $('#yesBtn').onclick = ()=>{ closeModal(); onYes(); };
}

/* ---------- 3. NAVIGATION ---------- */
const TITLES = {dashboard:'Dashboard',assets:'All Assets',add:'Add New Asset',maintenance:'Maintenance & Repairs',reports:'Reports',settings:'Settings'};
function navigate(page){
  if(page==='add' && state.editingId===null) resetForm();
  $$('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+page));
  $$('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
  $('#pageTitle').textContent = (page==='add' && state.editingId) ? 'Edit Asset' : TITLES[page];
  $('#sidebar').classList.remove('open');
  renderAll();
  window.scrollTo(0,0);
}
function renderAll(){ renderDashboard(); renderAssets(); renderMaintenance(); renderReports(); }

/* ---------- 4. DASHBOARD ---------- */
function renderDashboard(){
  const count = s => assets.filter(a=>a.status===s).length;
  const cards = [
    ['Total Assets',assets.length,'fa-boxes-stacked','#e0e7ff','#4338ca','All registered equipment'],
    ['Active',count('Active'),'fa-circle-check','#dcfce7','#16a34a','In daily use'],
    ['Under Repair',count('Under Repair'),'fa-screwdriver-wrench','#ffedd5','#ea7a0c','Being fixed'],
    ['Retired',count('Retired'),'fa-box-archive','#e8eaee','#5b6475','Out of service'],
    ['Available',count('Available'),'fa-warehouse','#dbeafe','#2563eb','Ready to assign']];
  $('#statCards').innerHTML = cards.map(c=>`<div class="stat"><div class="ico" style="background:${c[3]};color:${c[4]}"><i class="fa-solid ${c[2]}"></i></div><div><b>${c[1]}</b><span>${c[0]}<br>${c[5]}</span></div></div>`).join('');

  const recent = [...assets].sort((a,b)=>b.created-a.created).slice(0,5);
  $('#recentAssets').innerHTML = recent.length ? recent.map(a=>`<div class="list-row"><div>${esc(a.name)}<small>${a.id} - ${esc(a.department)}</small></div>${badge(a.status)}</div>`).join('') : emptyState('fa-inbox','No assets yet. Add your first asset.');

  const attn = [];
  assets.forEach(a=>{
    if(a.status==='Under Repair') attn.push([a,'Under repair']);
    else if(['Poor','Damaged'].includes(a.condition) && a.status!=='Retired') attn.push([a,'Condition: '+a.condition]);
    else if(a.status!=='Retired' && a.warranty && daysUntil(a.warranty)<=60) attn.push([a, daysUntil(a.warranty)<0?'Warranty expired':'Warranty ends soon']);
  });
  $('#attention').innerHTML = attn.length ? attn.slice(0,6).map(([a,why])=>`<div class="list-row"><div>${esc(a.name)}<small>${a.id}</small></div><span class="badge s-under-repair">${why}</span></div>`).join('') : emptyState('fa-circle-check','Nothing needs attention right now.');
  $('#bellDot').style.display = attn.length ? 'block':'none';

  $('#statusOverview').innerHTML = assets.length ? donut(STATUSES.map(s=>[s,count(s),STATUS_COLORS[s]]),assets.length) : emptyState('fa-chart-pie','No data to chart.');

  const rm = [...tickets].sort((a,b)=>b.dateReported.localeCompare(a.dateReported)).slice(0,5);
  $('#recentMaint').innerHTML = rm.length ? rm.map(t=>`<div class="list-row"><div>${esc(t.problem)}<small>${t.id} - ${esc(assetName(t.assetId))}</small></div>${badge(t.status)}</div>`).join('') : emptyState('fa-screwdriver-wrench','No maintenance records yet.');
}
function donut(parts,total){
  let acc=0; const stops = parts.map(([,n,c])=>{const s=acc/total*100; acc+=n; return `${c} ${s}% ${acc/total*100}%`;});
  return `<div class="donut-wrap"><div class="donut" style="background:conic-gradient(${stops.join(',')})" data-total="${total}"></div><div class="legend">${parts.map(([l,n,c])=>`<div><i style="background:${c}"></i>${l}: <b>${n}</b></div>`).join('')}</div></div>`;
}

/* ---------- 5. ASSET TABLE ---------- */
const COLS = [['id','Asset ID'],['name','Asset Name'],['category','Category'],['brand','Brand'],['serial','Serial Number'],['employee','Assigned Employee'],['department','Department'],['location','Location'],['purchaseDate','Purchase Date'],['warranty','Warranty Expiry'],['condition','Condition'],['status','Status']];

function filteredAssets(){
  const q = $('#search').value.trim().toLowerCase();
  const f = {category:$('#fCategory').value,department:$('#fDept').value,condition:$('#fCond').value,status:$('#fStatus').value};
  return assets.filter(a=>
    (!q || [a.id,a.name,a.serial,a.employee,a.brand,a.location].join(' ').toLowerCase().includes(q)) &&
    Object.keys(f).every(k=>!f[k] || a[k]===f[k]));
}
function renderAssets(){
  $('#assetTable thead').innerHTML = '<tr>'+COLS.map(([k,l])=>`<th class="sortable" data-key="${k}">${l} ${state.sortKey===k?(state.dir>0?'▲':'▼'):''}</th>`).join('')+'<th>Actions</th></tr>';
  const list = filteredAssets().sort((a,b)=>String(a[state.sortKey]||'').localeCompare(String(b[state.sortKey]||''),undefined,{numeric:true})*state.dir);
  const pages = Math.max(1,Math.ceil(list.length/state.perPage));
  state.page = Math.min(state.page,pages);
  const rows = list.slice((state.page-1)*state.perPage, state.page*state.perPage);
  $('#assetTable tbody').innerHTML = rows.length ? rows.map(a=>`<tr>
    <td><b>${a.id}</b></td><td>${esc(a.name)}</td><td>${esc(a.category)}</td><td>${esc(a.brand)}</td><td>${esc(a.serial)}</td>
    <td>${esc(a.employee)||'<span style="color:var(--muted)">Unassigned</span>'}</td><td>${esc(a.department)}</td><td>${esc(a.location)}</td>
    <td>${fmtDate(a.purchaseDate)}</td><td>${fmtDate(a.warranty)}</td><td>${esc(a.condition)}</td><td>${badge(a.status)}</td>
    <td class="act"><button data-act="view" data-id="${a.id}" title="View"><i class="fa-solid fa-eye"></i></button><button data-act="edit" data-id="${a.id}" title="Edit"><i class="fa-solid fa-pen"></i></button><button class="del" data-act="del" data-id="${a.id}" title="Delete"><i class="fa-solid fa-trash"></i></button></td></tr>`).join('')
    : `<tr><td colspan="13">${emptyState('fa-magnifying-glass','No assets match your search or filters.')}</td></tr>`;
  $('#pager').innerHTML = `<span>Showing ${rows.length} of ${list.length} assets</span><div class="pages"><button data-pg="${state.page-1}" ${state.page<=1?'disabled':''}>Prev</button>${Array.from({length:pages},(_,i)=>`<button data-pg="${i+1}" class="${i+1===state.page?'on':''}">${i+1}</button>`).join('')}<button data-pg="${state.page+1}" ${state.page>=pages?'disabled':''}>Next</button></div>`;
}
function viewAsset(id){
  const a = assets.find(x=>x.id===id); if(!a) return;
  const rows = [['Asset ID',a.id],['Name',a.name],['Category',a.category],['Brand',a.brand],['Model',a.model||'-'],['Serial number',a.serial],['Assigned to',a.employee||'Unassigned'],['Department',a.department],['Location',a.location],['Purchase date',fmtDate(a.purchaseDate)],['Purchase cost',money(a.cost)],['Warranty expiry',fmtDate(a.warranty)],['Condition',a.condition]];
  openModal(`<h3>${esc(a.name)}</h3><div class="detail-grid">${rows.map(([l,v])=>`<div><span>${l}</span>${esc(v)}</div>`).join('')}<div><span>Status</span>${badge(a.status)}</div><div style="grid-column:1/-1"><span>Notes</span>${esc(a.notes)||'-'}</div></div><div class="form-actions"><button class="btn primary" id="closeM">Close</button></div>`);
  $('#closeM').onclick = closeModal;
}
function deleteAsset(id){
  confirmBox(`Delete asset <b>${esc(id)}</b>? Its maintenance records will also be removed.`,()=>{
    assets = assets.filter(a=>a.id!==id); tickets = tickets.filter(t=>t.assetId!==id);
    save(); renderAll(); toast('Asset deleted');
  });
}

/* ---------- 6. ASSET FORM ---------- */
const FIELDS = {name:'#fName',category:'#fCat',brand:'#fBrand',model:'#fModel',serial:'#fSerial',employee:'#fEmp',department:'#fDep',location:'#fLoc',purchaseDate:'#fPurchase',cost:'#fCost',warranty:'#fWarranty',condition:'#fCondition',status:'#fStat',notes:'#fNotes'};

function nextAssetId(){ return fmtId('AST', assets.reduce((m,a)=>Math.max(m,parseInt(a.id.split('-')[1])||0),0)+1); }
function resetForm(){
  state.editingId = null; $('#assetForm').reset();
  $('#fId').value = nextAssetId(); $('#formTitle').textContent='Register new asset'; $('#saveBtn').textContent='Save asset';
  $$('#assetForm .field').forEach(f=>f.classList.remove('invalid'));
}
function editAsset(id){
  const a = assets.find(x=>x.id===id); if(!a) return;
  state.editingId = id;
  Object.entries(FIELDS).forEach(([k,sel])=>$(sel).value = a[k] ?? '');
  $('#fId').value = id; $('#formTitle').textContent='Edit asset '+id; $('#saveBtn').textContent='Update asset';
  navigate('add');
}
function setError(sel,msg){
  const field = $(sel).closest('.field'); field.classList.toggle('invalid',!!msg);
  const e = field.querySelector('.err'); if(e) e.textContent = msg||'';
  return !msg;
}
function validateForm(){
  const v = k => $(FIELDS[k]).value.trim();
  let ok = true;
  [['name','Enter the asset name.'],['category','Choose a category.'],['brand','Enter the brand.'],['serial','Enter the serial number.'],['department','Choose a department.'],['location','Enter the location.'],['purchaseDate','Choose the purchase date.'],['warranty','Choose the warranty expiry date.']]
    .forEach(([k,m])=>{ if(!setError(FIELDS[k],v(k)?'':m)) ok=false; });
  if(v('serial') && assets.some(a=>a.serial.toLowerCase()===v('serial').toLowerCase() && a.id!==state.editingId)){ setError(FIELDS.serial,'This serial number is already registered.'); ok=false; }
  if(v('purchaseDate') && v('warranty') && v('warranty')<v('purchaseDate')){ setError(FIELDS.warranty,'Warranty must end after the purchase date.'); ok=false; }
  if(v('cost') && Number(v('cost'))<0){ setError(FIELDS.cost,'Cost cannot be negative.'); ok=false; } else setError(FIELDS.cost,'');
  return ok;
}
function submitForm(e){
  e.preventDefault();
  if(!validateForm()){ toast('Please fix the highlighted fields.','error'); return; }
  const data = {}; Object.entries(FIELDS).forEach(([k,sel])=>data[k]=$(sel).value.trim());
  data.cost = Number(data.cost)||0;
  if(state.editingId){
    Object.assign(assets.find(a=>a.id===state.editingId), data); toast('Asset updated');
  } else { assets.push({id:nextAssetId(),created:Date.now(),...data}); toast('Asset added to the register'); }
  save(); state.editingId = null; navigate('assets');
}

/* ---------- 7. MAINTENANCE ---------- */
function renderMaintenance(){
  const rep = assets.filter(a=>a.status==='Under Repair');
  $('#underRepair').innerHTML = rep.length ? rep.map(a=>`<div class="list-row"><div>${esc(a.name)}<small>${a.id} - ${esc(a.location)}</small></div><button class="btn ghost" data-newfor="${a.id}">Log request</button></div>`).join('') : emptyState('fa-circle-check','No assets are under repair.');
  $('#maintTable thead').innerHTML = '<tr><th>Ticket ID</th><th>Asset ID</th><th>Asset Name</th><th>Reported Problem</th><th>Date Reported</th><th>Technician</th><th>Priority</th><th>Repair Status</th><th>Actions</th></tr>';
  const sf = $('#mStatusFilter').value;
  const list = tickets.filter(t=>!sf||t.status===sf).sort((a,b)=>b.dateReported.localeCompare(a.dateReported));
  $('#maintTable tbody').innerHTML = list.length ? list.map(t=>`<tr><td><b>${t.id}</b></td><td>${t.assetId}</td><td>${esc(assetName(t.assetId))}</td><td style="white-space:normal;min-width:200px">${esc(t.problem)}</td><td>${fmtDate(t.dateReported)}</td><td>${esc(t.technician)||'Unassigned'}</td><td>${badge(t.priority,'p')}</td><td>${badge(t.status)}</td><td class="act"><button data-tedit="${t.id}" title="Update"><i class="fa-solid fa-pen"></i></button><button class="del" data-tdel="${t.id}" title="Delete"><i class="fa-solid fa-trash"></i></button></td></tr>`).join('') : `<tr><td colspan="9">${emptyState('fa-screwdriver-wrench','No maintenance records found.')}</td></tr>`;
}
function ticketForm(ticketId,presetAsset){
  const t = tickets.find(x=>x.id===ticketId) || {assetId:presetAsset||'',problem:'',dateReported:new Date().toISOString().slice(0,10),technician:'',priority:'Medium',status:'Pending',cost:'',notes:'',repairDate:''};
  const sel = (arr,val)=>arr.map(o=>`<option ${o===val?'selected':''}>${o}</option>`).join('');
  openModal(`<h3>${ticketId?'Update ticket '+ticketId:'New maintenance request'}</h3>
  <form id="tForm" novalidate><div class="form-grid" style="grid-template-columns:1fr 1fr">
    <div class="field full"><label>Asset *</label><select id="tAsset" ${ticketId?'disabled':''}><option value="">Choose asset</option>${assets.map(a=>`<option value="${a.id}" ${a.id===t.assetId?'selected':''}>${a.id} - ${esc(a.name)}</option>`).join('')}</select><small class="err"></small></div>
    <div class="field full"><label>Reported problem *</label><textarea id="tProblem" rows="2">${esc(t.problem)}</textarea><small class="err"></small></div>
    <div class="field"><label>Date reported</label><input id="tDate" type="date" value="${t.dateReported}"></div>
    <div class="field"><label>Repair date</label><input id="tRepair" type="date" value="${t.repairDate||''}"></div>
    <div class="field"><label>Technician</label><input id="tTech" value="${esc(t.technician)}"></div>
    <div class="field"><label>Repair cost (USD)</label><input id="tCost" type="number" min="0" step="0.01" value="${t.cost}"></div>
    <div class="field"><label>Priority</label><select id="tPri">${sel(PRIORITIES,t.priority)}</select></div>
    <div class="field"><label>Status</label><select id="tStat">${sel(M_STATUSES,t.status)}</select></div>
    <div class="field full"><label>Repair notes</label><textarea id="tNotes" rows="2">${esc(t.notes)}</textarea></div>
  </div><div class="form-actions"><button type="button" class="btn ghost" id="tCancel">Cancel</button><button class="btn primary">${ticketId?'Update ticket':'Save request'}</button></div></form>`);
  $('#tCancel').onclick = closeModal;
  $('#tForm').onsubmit = e=>{
    e.preventDefault();
    const ok1 = setError('#tAsset',$('#tAsset').value?'':'Choose an asset.');
    const ok2 = setError('#tProblem',$('#tProblem').value.trim()?'':'Describe the problem.');
    if(!ok1||!ok2) return;
    const rec = {assetId:$('#tAsset').value,problem:$('#tProblem').value.trim(),dateReported:$('#tDate').value,repairDate:$('#tRepair').value,technician:$('#tTech').value.trim(),cost:Number($('#tCost').value)||0,priority:$('#tPri').value,status:$('#tStat').value,notes:$('#tNotes').value.trim()};
    const asset = assets.find(a=>a.id===rec.assetId);
    if(ticketId) Object.assign(tickets.find(x=>x.id===ticketId),rec);
    else tickets.push({id:fmtId('TKT',tickets.reduce((m,x)=>Math.max(m,parseInt(x.id.split('-')[1])),1000)+1),...rec});
    // Keep asset status in sync with the repair ticket
    if(asset){ if(rec.status!=='Resolved') asset.status='Under Repair'; else if(asset.status==='Under Repair') asset.status='Active'; }
    save(); closeModal(); renderAll(); toast(ticketId?'Ticket updated':'Maintenance request recorded');
  };
}

/* ---------- 8. REPORTS & CSV ---------- */
function barChart(obj,color='#2563eb'){
  const entries = Object.entries(obj).sort((a,b)=>b[1]-a[1]); const max = Math.max(1,...entries.map(e=>e[1]));
  return entries.length ? entries.map(([k,n])=>`<div class="bar-row"><span>${esc(k)}</span><div class="bar-track"><div class="bar-fill" style="width:${n/max*100}%;background:${color}"></div></div><b>${n}</b></div>`).join('') : emptyState('fa-chart-simple','No data yet.');
}
function renderReports(){
  $('#rCat').innerHTML = barChart(countBy(assets,'category'));
  $('#rDept').innerHTML = barChart(countBy(assets,'department'),'#0f1f3d');
  $('#rCond').innerHTML = barChart(countBy(assets,'condition'),'#ea7a0c');
  const rep = assets.filter(a=>a.status==='Under Repair');
  $('#rRepair').innerHTML = rep.length ? rep.map(a=>`<div class="list-row"><div>${esc(a.name)}<small>${a.id} - ${esc(a.department)}</small></div>${badge(a.status)}</div>`).join('') : emptyState('fa-circle-check','No equipment under repair.');
  const exp = assets.filter(a=>a.status!=='Retired' && a.warranty && daysUntil(a.warranty)>=0 && daysUntil(a.warranty)<=90).sort((a,b)=>a.warranty.localeCompare(b.warranty));
  $('#rWarranty').innerHTML = exp.length ? exp.map(a=>`<div class="list-row"><div>${esc(a.name)}<small>${a.id} - expires ${fmtDate(a.warranty)}</small></div><span class="badge s-under-repair">${daysUntil(a.warranty)} days left</span></div>`).join('') : emptyState('fa-shield-halved','No warranties expire in the next 90 days.');
}
function exportCSV(){
  if(!assets.length){ toast('No assets to export','error'); return; }
  const heads = ['id','name','category','brand','model','serial','employee','department','location','purchaseDate','cost','warranty','condition','status','notes'];
  const cell = v => '"'+String(v??'').replace(/"/g,'""')+'"';
  const csv = [heads.join(','),...assets.map(a=>heads.map(h=>cell(a[h])).join(','))].join('\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  link.download = 'it-assets-'+new Date().toISOString().slice(0,10)+'.csv';
  link.click(); URL.revokeObjectURL(link.href); toast('CSV exported');
}

/* ---------- 9. SETTINGS ---------- */
function resetData(){ confirmBox('Replace all records with the original sample data?',()=>{ seedData(); renderAll(); toast('Sample data restored'); }); }
function clearData(){ confirmBox('Delete <b>all</b> assets and maintenance records? This cannot be undone.',()=>{ assets=[]; tickets=[]; save(); renderAll(); toast('All records deleted'); }); }

/* ---------- 10. START-UP ---------- */
function init(){
  load();
  $('#today').textContent = new Date().toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long',year:'numeric'});
  // Fill dropdowns
  $('#fCategory').innerHTML = options(CATEGORIES,'All categories'); $('#fDept').innerHTML = options(DEPARTMENTS,'All departments');
  $('#fCond').innerHTML = options(CONDITIONS,'All conditions'); $('#fStatus').innerHTML = options(STATUSES,'All statuses');
  $('#fCat').innerHTML = options(CATEGORIES,'Choose category'); $('#fDep').innerHTML = options(DEPARTMENTS,'Choose department');
  $('#fCondition').innerHTML = options(CONDITIONS); $('#fStat').innerHTML = options(STATUSES);
  $('#mStatusFilter').innerHTML = options(M_STATUSES,'All ticket statuses');

  // Navigation
  $$('.nav-btn').forEach(b=>b.onclick=()=>{ state.editingId=null; navigate(b.dataset.page); });
  $$('[data-goto]').forEach(b=>b.onclick=()=>{ state.editingId=null; navigate(b.dataset.goto); });
  $('#menuBtn').onclick = ()=>$('#sidebar').classList.toggle('open');
  $('#bellBtn').onclick = ()=>navigate('dashboard');
  $('#globalSearch').addEventListener('keydown',e=>{ if(e.key==='Enter'){ $('#search').value=e.target.value; state.page=1; navigate('assets'); } });

  // Filters, sorting, paging
  ['#search','#fCategory','#fDept','#fCond','#fStatus'].forEach(s=>$(s).addEventListener('input',()=>{state.page=1;renderAssets();}));
  $('#clearFilters').onclick = ()=>{ ['#search','#fCategory','#fDept','#fCond','#fStatus'].forEach(s=>$(s).value=''); renderAssets(); };
  $('#assetTable').addEventListener('click',e=>{
    const th = e.target.closest('th[data-key]');
    if(th){ state.dir = state.sortKey===th.dataset.key ? -state.dir : 1; state.sortKey = th.dataset.key; renderAssets(); return; }
    const b = e.target.closest('button[data-act]'); if(!b) return;
    ({view:viewAsset,edit:editAsset,del:deleteAsset})[b.dataset.act](b.dataset.id);
  });
  $('#pager').addEventListener('click',e=>{ const b=e.target.closest('button[data-pg]'); if(b&&!b.disabled){ state.page=+b.dataset.pg; renderAssets(); } });

  // Form
  $('#assetForm').addEventListener('submit',submitForm);
  $('#cancelForm').onclick = ()=>{ state.editingId=null; navigate('assets'); };

  // Maintenance
  $('#newTicket').onclick = ()=>ticketForm();
  $('#mStatusFilter').onchange = renderMaintenance;
  $('#page-maintenance').addEventListener('click',e=>{
    const n=e.target.closest('[data-newfor]'), ed=e.target.closest('[data-tedit]'), del=e.target.closest('[data-tdel]');
    if(n) ticketForm(null,n.dataset.newfor);
    if(ed) ticketForm(ed.dataset.tedit);
    if(del) confirmBox('Delete ticket '+del.dataset.tdel+'?',()=>{ tickets=tickets.filter(t=>t.id!==del.dataset.tdel); save(); renderAll(); toast('Ticket deleted'); });
  });

  // Reports, settings, modal
  $('#exportCsv').onclick = $('#exportCsv2').onclick = exportCSV;
  $('#resetData').onclick = resetData; $('#clearData').onclick = clearData;
  $('#overlay').addEventListener('click',e=>{ if(e.target.id==='overlay') closeModal(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeModal(); });

  resetForm(); renderAll();
}
document.addEventListener('DOMContentLoaded',init);
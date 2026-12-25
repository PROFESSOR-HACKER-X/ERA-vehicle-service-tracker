const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let records=[];try{records=JSON.parse(localStorage.getItem('era-vehicle-services')||'[]');}catch(e){records=[];}
$('date').value=new Date().toISOString().slice(0,10);
function save(){localStorage.setItem('era-vehicle-services',JSON.stringify(records));}
function statusOf(r){if(!r.nextDate)return{label:'No due date',cls:''};
 const today=new Date();today.setHours(0,0,0,0);
 const due=new Date(r.nextDate+'T00:00:00');
 const days=Math.round((due-today)/86400000);
 if(days<0)return{label:'Overdue by '+Math.abs(days)+'d',cls:'over',due:true};
 if(days===0)return{label:'Due today',cls:'soon',due:true};
 if(days<=14)return{label:'Due in '+days+'d',cls:'soon',due:true};
 return{label:'Due in '+days+'d',cls:'ok',due:false};}
function render(){const q=$('search').value.trim().toLowerCase();
 const rows=records.filter(r=>!q||(r.vehicle+' '+r.service).toLowerCase().includes(q))
  .sort((a,b)=>(a.nextDate||'9999').localeCompare(b.nextDate||'9999'));
 $('statCount').textContent=records.length;
 $('statCost').textContent='Rs '+records.reduce((a,r)=>a+(+r.cost||0),0).toLocaleString('en-US');
 $('statDue').textContent=records.filter(r=>statusOf(r).due).length;
 if(!rows.length){$('list').innerHTML='<div class="empty">No service records yet.<br>Add your first oil change or service above and never miss the next one.</div>';return;}
 $('list').innerHTML=rows.map(r=>{const s=statusOf(r);
  return '<div class="rec"><div><h3>'+esc(r.service)+' — '+esc(r.vehicle)+'</h3><p>'+
  'Done: '+esc(r.date||'—')+(r.odo?' · '+Number(r.odo).toLocaleString()+' km':'')+
  (r.nextDate?' · Next due: '+esc(r.nextDate):'')+
  (r.cost?' · Rs '+Number(r.cost).toLocaleString('en-US'):'')+'</p></div>'+
  '<div class="row"><span class="badge '+s.cls+'">'+s.label+'</span>'+
  '<button class="btn ghost small" data-del="'+r.id+'">Delete</button></div></div>';}).join('');
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{
  records=records.filter(r=>r.id!==+b.dataset.del);save();render();
  $('status').textContent='Record deleted.';});}
$('addBtn').onclick=()=>{const vehicle=$('vehicle').value.trim();
 if(!vehicle){$('status').className='status bad';$('status').textContent='Please enter a vehicle name first.';$('vehicle').focus();return;}
 records.push({id:Date.now(),vehicle,service:$('service').value,date:$('date').value,
  odo:$('odo').value,nextDate:$('nextDate').value,cost:$('cost').value});
 save();render();
 $('status').className='status ok';
 $('status').textContent='✓ '+$('service').value+' saved for '+vehicle+'.';
 $('odo').value='';$('cost').value='';};
$('search').addEventListener('input',render);
$('clearBtn').onclick=()=>{if(!records.length)return;
 if(confirm('Delete all '+records.length+' service records?')){records=[];save();render();
  $('status').className='status';$('status').textContent='All records cleared.';}};
render();

// Mock data generation
const randomChoice = list => list[Math.floor(Math.random()*list.length)];
const formatCurrency = n => `$${n.toFixed(2)}`;
const pad2 = n => String(n).padStart(2,'0');
const nowIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
};

const customers = ["Acme Corp","Globex","Umbrella","Soylent","Initech","Stark"];
const drivers = ["A. Singh","B. Chen","C. Lopez","D. Smith","E. Patel","F. Kim"];
const orderStatuses = ["pending","in_transit","delivered","cancelled"];

function generateData(count=24){
  const orders = [];
  const shipments = [];
  for(let i=1;i<=count;i++){
    const status = randomChoice(orderStatuses);
    const total = 50 + Math.random()*450;
    const order = { id: 1000+i, customer: randomChoice(customers), date: nowIso(), status, total };
    orders.push(order);
    const hasShipment = status !== 'cancelled';
    if(hasShipment){
      const eta = new Date(Date.now()+ (Math.random()*8-2)*3600000);
      const etaStr = `${pad2(eta.getHours())}:${pad2(eta.getMinutes())}`;
      shipments.push({ id: 5000+i, orderId: order.id, driver: randomChoice(drivers), eta: etaStr, status: status === 'pending' ? 'in_transit' : status });
    }
  }
  return {orders, shipments};
}

const state = generateData();

// Rendering helpers
function statusPill(status){
  return `<span class="status ${status}">${status.replace('_',' ')}</span>`;
}

function renderKPIs(){
  const ordersToday = state.orders.length;
  const inTransit = state.shipments.filter(s=>s.status==='in_transit').length;
  const delivered = state.shipments.filter(s=>s.status==='delivered').length;
  const onTimeRate = delivered === 0 ? 0 : Math.round((delivered/state.shipments.length)*100);
  const incidents = state.orders.filter(o=>o.status==='cancelled').length;
  document.getElementById('kpiOrders').textContent = String(ordersToday);
  document.getElementById('kpiInTransit').textContent = String(inTransit);
  document.getElementById('kpiOnTime').textContent = `${onTimeRate}%`;
  document.getElementById('kpiIncidents').textContent = String(incidents);
}

function renderTables(){
  const filter = document.getElementById('statusFilter').value;
  const q = document.getElementById('search').value.toLowerCase().trim();

  const ordersBody = document.querySelector('#ordersTable tbody');
  const shipmentsBody = document.querySelector('#shipmentsTable tbody');
  ordersBody.innerHTML = '';
  shipmentsBody.innerHTML = '';

  const orders = state.orders.filter(o=>{
    const matchStatus = filter==='all' || o.status===filter;
    const matchQ = q==='' || `${o.id} ${o.customer}`.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });
  const shipments = state.shipments.filter(s=>{
    const matchStatus = filter==='all' || s.status===filter;
    const matchQ = q==='' || `${s.id} ${s.orderId} ${s.driver}`.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  for(const o of orders.slice(0,12)){
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${o.id}</td><td>${o.customer}</td><td>${o.date}</td><td>${statusPill(o.status)}</td><td>${formatCurrency(o.total)}</td>`;
    ordersBody.appendChild(tr);
  }

  for(const s of shipments.slice(0,12)){
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${s.id}</td><td>${s.orderId}</td><td>${s.driver}</td><td>${s.eta}</td><td>${statusPill(s.status)}</td>`;
    shipmentsBody.appendChild(tr);
  }
}

// Charts
let ordersChart, shipmentsChart;
function renderCharts(){
  const ctx1 = document.getElementById('ordersChart');
  const ctx2 = document.getElementById('shipmentsChart');

  const counts = orderStatuses.reduce((acc,s)=>{acc[s]=state.orders.filter(o=>o.status===s).length;return acc;},{});
  const labels1 = Object.keys(counts).map(s=>s.replace('_',' '));
  const data1 = Object.values(counts);

  if(ordersChart){ ordersChart.destroy(); }
  ordersChart = new Chart(ctx1, {
    type: 'doughnut',
    data: { labels: labels1, datasets: [{ data: data1, backgroundColor: ['#f59e0b','#0ea5e9','#22c55e','#ef4444'] }]},
    options: { plugins: { legend: { position: 'bottom', labels: { color: '#e2e8f0' } } } }
  });

  const hours = Array.from({length: 12}, (_,i)=>`${i+8}:00`);
  const perHour = hours.map(()=>Math.round(Math.random()*8));
  if(shipmentsChart){ shipmentsChart.destroy(); }
  shipmentsChart = new Chart(ctx2, {
    type: 'line',
    data: { labels: hours, datasets: [{ label: 'Shipments', data: perHour, borderColor: '#4f46e5', backgroundColor: 'rgba(79,70,229,.2)', fill: true, tension: .35 }]},
    options: { scales: { x: { ticks: { color: '#94a3b8' } }, y: { ticks: { color: '#94a3b8' } } }, plugins:{ legend:{ labels:{ color:'#e2e8f0' } } }}
  });
}

// Live updates
function tick(){
  // randomly update a shipment status to simulate activity
  if(state.shipments.length){
    const idx = Math.floor(Math.random()*state.shipments.length);
    const s = state.shipments[idx];
    const next = s.status === 'in_transit' && Math.random() > 0.5 ? 'delivered' : s.status;
    s.status = next;
  }
  renderKPIs();
  renderTables();
  renderCharts();
}

function init(){
  renderKPIs();
  renderTables();
  renderCharts();
  document.getElementById('statusFilter').addEventListener('change', renderTables);
  document.getElementById('search').addEventListener('input', renderTables);
  setInterval(tick, 8000);
}

window.addEventListener('DOMContentLoaded', init);


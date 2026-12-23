const destinations = [
  {name:'Goa', about:'Beaches and forts', color:'#c2571f'},
  {name:'Munnar', about:'Tea hills and mist', color:'#2f6b3c'},
  {name:'Jaipur', about:'Palaces and bazaars', color:'#a6436a'},
  {name:'Manali', about:'Snow and mountain roads', color:'#35618e'},
  {name:'Andaman', about:'Islands and coral reefs', color:'#08767a'}
];
const packages = [
  {id:1,dest:'Goa',title:'Goa beach break',days:4,price:12500,includes:['Beach resort','Breakfast','North Goa tour']},
  {id:2,dest:'Munnar',title:'Munnar tea trail',days:3,price:8200,includes:['Hill cottage','All meals','Plantation walk']},
  {id:3,dest:'Jaipur',title:'Royal Jaipur',days:4,price:11000,includes:['Heritage hotel','Breakfast','Amber Fort guide']},
  {id:4,dest:'Manali',title:'Manali snow escape',days:6,price:18500,includes:['Hotel','Breakfast and dinner','Solang Valley trip']},
  {id:5,dest:'Andaman',title:'Andaman island hopper',days:5,price:27000,includes:['Sea-view hotel','Ferry tickets','Snorkelling']},
  {id:6,dest:'Goa',title:'South Goa slow week',days:7,price:21000,includes:['Homestay','Breakfast','Spice farm visit']}
];

const $ = id => document.getElementById(id);
const rupee = n => '₹' + n.toLocaleString('en-IN');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const now = new Date();
const today = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0,10);

let bookings = [];
try { bookings = JSON.parse(localStorage.getItem('wayfare')) || []; } catch (e) {}
const save = () => { try { localStorage.setItem('wayfare', JSON.stringify(bookings)); } catch (e) {} };

function toast(msg){
  $('toast').textContent = msg; $('toast').style.display = 'block';
  clearTimeout(toast.t); toast.t = setTimeout(() => $('toast').style.display = 'none', 2500);
}
function openModal(html){ $('modalBody').innerHTML = html; $('modal').showModal(); }

function renderPackages(list){
  $('resultNote').textContent = list.length ? `${list.length} trip(s) available` : 'No trips match. Try another destination or a higher price.';
  $('pkgList').innerHTML = list.map(p => `
    <article class="card">
      <h3>${p.title}</h3>
      <p>${p.dest}, ${p.days} days</p>
      <p class="price">${rupee(p.price)} <small>per person</small></p>
      <div class="row">
        <button data-act="book" data-id="${p.id}">Book</button>
        <button class="alt" data-act="info" data-id="${p.id}">View package</button>
      </div>
    </article>`).join('');
}

function renderBookings(){
  $('count').textContent = bookings.filter(b => b.status === 'Confirmed').length;
  $('bookList').innerHTML = bookings.length ? bookings.map(b => `
    <article class="ticket ${b.status === 'Cancelled' ? 'cancelled' : ''}">
      <div><h3>${esc(b.title)}</h3><p>${esc(b.name)}, ${b.pax} traveller(s)</p><p>Departs ${b.date}</p><p><b>${b.status}</b></p></div>
      <div class="stub"><b>${b.ref}</b><span>${rupee(b.total)}</span>
        <button class="alt" data-act="view" data-id="${b.ref}">View details</button>
        ${b.status === 'Confirmed' ? `<button class="alt" data-act="edit" data-id="${b.ref}">Change booking</button>
        <button class="danger" data-act="cancel" data-id="${b.ref}">Cancel booking</button>` : ''}
      </div>
    </article>`).join('') : '<p>No bookings yet. Choose a package above to book your first trip.</p>';
}

function bookingForm(p, b){
  openModal(`<h3>${b ? 'Change booking' : 'Book ' + p.title}</h3>
    <form id="bForm">
      <label>Full name<input name="name" required pattern=".*\\S.*" value="${b ? esc(b.name) : ''}"></label>
      <label>Email<input name="email" type="email" required value="${b ? esc(b.email) : ''}"></label>
      <label>Phone (10 digits)<input name="phone" required pattern="[0-9]{10}" value="${b ? b.phone : ''}"></label>
      <label>Travel date<input name="date" type="date" required min="${today}" value="${b ? b.date : $('sDate').value}"></label>
      <label>Travellers<input name="pax" type="number" min="1" max="10" required value="${b ? b.pax : $('sPax').value || 1}"></label>
      <p>Total: <b id="total"></b></p>
      <button>${b ? 'Save changes' : 'Confirm booking'}</button>
    </form>`);
  const f = $('bForm');
  const rate = b ? b.total / b.pax : p.price;
  const update = () => $('total').textContent = rupee(rate * (+f.pax.value || 0));
  f.pax.oninput = update; update();
  f.onsubmit = e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(f));
    data.pax = +data.pax; data.total = rate * data.pax;
    if (b) Object.assign(b, data);
    else bookings.unshift({...data, ref:'WF' + Date.now().toString().slice(-6), title:p.title, status:'Confirmed'});
    save(); renderBookings(); $('modal').close();
    toast(b ? 'Changes saved' : 'Booking confirmed');
    location.hash = 'bookings';
  };
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const {act, id} = el.dataset;
  const p = packages.find(x => x.id === +id);
  const b = bookings.find(x => x.ref === id);
  if (act === 'dest') { $('search').reset(); $('sDest').value = id; runSearch(); }
  if (act === 'book') bookingForm(p);
  if (act === 'info') openModal(`<h3>${p.title}</h3><p>${p.dest}, ${p.days} days</p><ul>${p.includes.map(i => `<li>${i}</li>`).join('')}</ul><p class="price">${rupee(p.price)} per person</p><button data-act="book" data-id="${p.id}">Book</button>`);
  if (act === 'view') openModal(`<h3>Booking ${b.ref}</h3><ul>
    <li>Package: ${esc(b.title)}</li><li>Name: ${esc(b.name)}</li><li>Email: ${esc(b.email)}</li><li>Phone: ${b.phone}</li>
    <li>Travel date: ${b.date}</li><li>Travellers: ${b.pax}</li><li>Total: ${rupee(b.total)}</li><li>Status: ${b.status}</li></ul>`);
  if (act === 'edit') bookingForm(null, b);
  if (act === 'cancel') openModal(`<h3>Cancel booking ${b.ref}?</h3><p>${esc(b.title)} on ${b.date}</p><br><button class="danger" data-act="confirm" data-id="${b.ref}">Yes, cancel booking</button>`);
  if (act === 'confirm') { b.status = 'Cancelled'; save(); renderBookings(); $('modal').close(); toast('Booking cancelled'); }
});
// A second showModal() on an open dialog is avoided by closing it first
document.addEventListener('click', e => { if (e.target.closest('#modal [data-act="book"]')) $('modal').close(); }, true);

function runSearch(){
  const dest = $('sDest').value, max = +$('sMax').value || Infinity;
  renderPackages(packages.filter(p => (!dest || p.dest === dest) && p.price <= max));
  $('packages').scrollIntoView();
}
$('search').onsubmit = e => { e.preventDefault(); runSearch(); };
$('closeBtn').onclick = () => $('modal').close();
$('sDate').min = today;

$('sDest').innerHTML += destinations.map(d => `<option>${d.name}</option>`).join('');
$('destList').innerHTML = destinations.map(d => `<button class="dest" style="background:${d.color}" data-act="dest" data-id="${d.name}"><h3>${d.name}</h3><span>${d.about}</span></button>`).join('');
renderPackages(packages);
renderBookings();

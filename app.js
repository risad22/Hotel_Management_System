const USE_LOCAL = true;

const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];
const byId = (id) => document.getElementById(id);
const fmtDate = (d) => new Date(d).toLocaleDateString();

function toast(el, msg, type='info'){
  if(!el) return;
  el.textContent = msg;
  el.className = type === 'error' ? 'error' : 'notice';
}
function nowYear(){ return new Date().getFullYear(); }


const USD_TO_BDT = 120;
const CURRENCY = 'BDT';
function fmtMoney(amountBDT) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: CURRENCY,
    maximumFractionDigits: 0
  }).format(amountBDT);
}

const store = {
  get(key, fallback){ try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, val){ localStorage.setItem(key, JSON.stringify(val)); },
  del(key){ localStorage.removeItem(key); }
};

(function seed(){
  if(!store.get('cfy_rooms')){
    const demo = [
      {id:1, name:'Ocean Deluxe', type:'deluxe', price:95, capacity:3, amenities:['wifi','ac','breakfast','tv'], img:'https://images.unsplash.com/photo-1501117716987-c8e1ecb2101f?q=80&w=1200&auto=format&fit=crop'},
      {id:2, name:'Skyline Suite', type:'suite', price:160, capacity:4, amenities:['wifi','ac','breakfast','tv'], img:'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=1200&auto=format&fit=crop'},
      {id:3, name:'Garden Deluxe', type:'deluxe', price:110, capacity:3, amenities:['wifi','breakfast','tv'], img:'https://images.unsplash.com/photo-1616594618953-1ff7c0dbd4a9?q=80&w=1200&auto=format&fit=crop'},
      {id:4, name:'Cozy Standard', type:'standard', price:55, capacity:2, amenities:['wifi'], img:'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=1200&auto=format&fit=crop'}
    ];
    store.set('cfy_rooms', demo);
  }
  if(!store.get('cfy_users')){
    store.set('cfy_users', [
      {id:1, name:'Admin', email:'admin@cfy.test', password:'admin123', role:'admin'},
    ]);
  }
  if(!store.get('cfy_bookings')) store.set('cfy_bookings', []);
})();

function currentUser(){ return store.get('cfy_current_user', null); }
function requireAuth(role=null){
  const user = currentUser();
  if(!user){ window.location.href = 'login.html'; }
  if(role && user.role !== role){ alert('You do not have access to this page.'); window.location.href = 'index.html'; }
  return user;
}
function login(email, password){
  const users = store.get('cfy_users', []);
  const user = users.find(u => u.email===email && u.password===password);
  if(user){ store.set('cfy_current_user', user); return {ok:true, user}; }
  return {ok:false, msg:'Invalid credentials'};
}
function register(data){
  const users = store.get('cfy_users', []);
  if(users.some(u => u.email===data.email)) return {ok:false, msg:'Email already registered'};
  const newUser = {id: users.length? Math.max(...users.map(u=>u.id))+1 : 1, ...data};
  users.push(newUser); store.set('cfy_users', users);
  return {ok:true, user:newUser};
}
function logout(){ store.del('cfy_current_user'); window.location.href='index.html'; }

function listRooms(){ return store.get('cfy_rooms', []); }
function addRoom(room){ const rooms=listRooms(); room.id=rooms.length?Math.max(...rooms.map(r=>r.id))+1:1; store.set('cfy_rooms', [...rooms, room]); }
function updateRoom(id, patch){ store.set('cfy_rooms', listRooms().map(r=>r.id===id?{...r,...patch}:r)); }
function removeRoom(id){ store.set('cfy_rooms', listRooms().filter(r=>r.id!==id)); }

function listBookings(){ return store.get('cfy_bookings', []); }
function listBookingsByUser(uid){ return listBookings().filter(b=>b.userId===uid); }
function addBooking(b){ const bs=listBookings(); const id=bs.length?Math.max(...bs.map(x=>x.id))+1:1; const booking={id,status:'confirmed',...b}; store.set('cfy_bookings',[...bs,booking]); return booking; }
function cancelBooking(id){ store.set('cfy_bookings', listBookings().map(b=>b.id===id?{...b,status:'cancelled'}:b)); }

document.addEventListener('DOMContentLoaded', ()=>{
  const path = location.pathname.split('/').pop();
  const y = document.getElementById('year'); if(y) y.textContent = new Date().getFullYear();

  if(path===''||path==='index.html'){
    const qb = document.getElementById('quick-booking');
    if(qb){
      qb.addEventListener('submit', (e)=>{
        e.preventDefault();
        const data = Object.fromEntries(new FormData(qb));
        const msg = document.getElementById('quick-msg');
        if(new Date(data.checkout) <= new Date(data.checkin)){
          toast(msg,'Check-out must be after check-in.','error'); return;
        }
        toast(msg,'Rooms available! Complete your booking →','info');
        setTimeout(()=>{ location.href='booking.html'; }, 700);
      });
    }
  }
  if(path==='rooms.html'){
    const grid = document.getElementById('rooms-grid'); const empty = document.getElementById('rooms-empty');
    function render(rooms){
      grid.innerHTML='';
      if(!rooms.length){ empty.style.display='block'; return; } else empty.style.display='none';
      rooms.forEach(r=>{
        const card = document.createElement('div');
        card.className='card room-card';
        const priceBDT = r.price * USD_TO_BDT;
        card.innerHTML=`
          <img src="${r.img}" alt="${r.name}">
          <h3>${r.name}</h3>
          <p class="badge">${r.type.toUpperCase()}</p>
          <p><strong>${fmtMoney(priceBDT)}</strong> / night · Sleeps ${r.capacity}</p>
          <div class="tags">${r.amenities.map(a=>`<span class="tag">${a}</span>`).join('')}</div>
          <a class="btn" href="booking.html">Book</a>
        `;
        grid.appendChild(card);
      });
    }
    let current=listRooms(); render(current);
    document.getElementById('apply-filters').addEventListener('click',()=>{
      const max=parseFloat(document.getElementById('filter-price').value||Infinity);
      const minG=parseInt(document.getElementById('filter-guests').value||0);
      const amen=document.getElementById('filter-amenity').value;
      current=listRooms().filter(r=>(r.price*USD_TO_BDT)<=max && r.capacity>=minG && (!amen||r.amenities.includes(amen)));
      render(current);
    });
    document.getElementById('reset-filters').addEventListener('click',()=>{
      document.getElementById('filter-price').value=''; document.getElementById('filter-guests').value=''; document.getElementById('filter-amenity').value='';
      render(listRooms());
    });
  }
  if(path==='booking.html'){
    const form = document.getElementById('booking-form');
    form.addEventListener('submit',(e)=>{
      e.preventDefault();
      const data=Object.fromEntries(new FormData(form)); const msg=document.getElementById('booking-msg');
      if(new Date(data.checkout) <= new Date(data.checkin)){ toast(msg,'Check-out must be after check-in.','error'); return; }
      const user=currentUser();
      const booking=addBooking({
        userId:user?user.id:null,
        name:data.name,email:data.email,phone:data.phone,
        guests:parseInt(data.guests),
        dates:{checkin:data.checkin,checkout:data.checkout},
        roomType:data.roomType,notes:data.notes||''
      });
      toast(msg,`Booking confirmed! ID ${booking.id}.`,'info'); form.reset();
    });
  }
  if(path==='login.html'){
    const loginForm = document.getElementById('login-form');
    loginForm.addEventListener('submit',(e)=>{
      e.preventDefault();
      const data=Object.fromEntries(new FormData(loginForm));
      const res=login(data.email,data.password);
      document.getElementById('login-msg').textContent = res.ok ? 'Success! Redirecting...' : res.msg;
      if(res.ok) setTimeout(()=>location.href='dashboard.html',700);
    });
  }
  if(path==='register.html'){
    const form = document.getElementById('register-form');
    form.addEventListener('submit',(e)=>{
      e.preventDefault();
      const data=Object.fromEntries(new FormData(form));
      const res=register({name:data.name,email:data.email,password:data.password,role:data.role});
      document.getElementById('register-msg').textContent = res.ok ? 'Account created! You can login now.' : res.msg;
    });
  }
  if(path==='dashboard.html'){
    const user=requireAuth();
    document.getElementById('dash-greeting').innerHTML = `Welcome back, <strong>${user.name}</strong> (<em>${user.role}</em>)`;
    const tb = document.querySelector('#user-bookings tbody'); const empty = document.getElementById('no-bookings');
    document.getElementById('btn-logout').addEventListener('click', logout);
    document.getElementById('btn-refresh-bookings').addEventListener('click', render);
    function render(){
      tb.innerHTML='';
      const rows=listBookingsByUser(user.id);
      if(!rows.length){ empty.style.display='block'; return; } else empty.style.display='none';
      rows.forEach(b=>{
        const tr=document.createElement('tr');
        tr.innerHTML=`
          <td>#${b.id}</td>
          <td>${fmtDate(b.dates.checkin)} → ${fmtDate(b.dates.checkout)}</td>
          <td>${b.guests}</td>
          <td>${b.roomType}</td>
          <td>${b.status}</td>
          <td>${b.status==='confirmed'?`<button class='btn warn' data-cancel='${b.id}'>Cancel</button>`:''}</td>
        `;
        tb.appendChild(tr);
      });
      document.querySelectorAll('button[data-cancel]').forEach(btn=>btn.addEventListener('click',()=>{ cancelBooking(parseInt(btn.dataset.cancel)); render(); }));
    }
    render();
  }
  if(path==='admin.html'){
    requireAuth('admin');
    const roomsTBody=document.querySelector('#admin-rooms tbody'); const bookingsTBody=document.querySelector('#admin-bookings tbody');
    document.getElementById('admin-refresh-rooms').addEventListener('click', renderRooms);
    document.getElementById('admin-add-room').addEventListener('click',()=>{
      const name=prompt('Room name?'); if(!name) return;
      const type=prompt('Type (standard/deluxe/suite)?','standard');
      const price=parseFloat(prompt('Price (USD)?','80')||'80'); // store as USD
      const capacity=parseInt(prompt('Capacity?','2')||'2');
      const amenities=prompt('Amenities comma separated (wifi,ac,breakfast,tv)','wifi,ac').split(',').map(s=>s.trim());
      const img=prompt('Image URL','https://images.unsplash.com/photo-1501117716987-c8e1ecb2101f?q=80&w=1200&auto=format&fit=crop');
      addRoom({name,type,price,capacity,amenities,img}); renderRooms();
    });
    function renderRooms(){
      roomsTBody.innerHTML='';
      listRooms().forEach(r=>{
        const tr=document.createElement('tr');
        const priceBDT = r.price * USD_TO_BDT;
        tr.innerHTML=`
          <td>${r.id}</td><td>${r.name}</td><td>${r.type}</td>
          <td>${fmtMoney(priceBDT)}</td><td>${r.capacity}</td>
          <td>${r.amenities.join(', ')}</td>
          <td>
            <button class="btn" data-edit="${r.id}">Edit</button>
            <button class="btn warn" data-del="${r.id}">Delete</button>
          </td>`;
        roomsTBody.appendChild(tr);
      });
      document.querySelectorAll('button[data-del]').forEach(b=>b.addEventListener('click',()=>{ removeRoom(parseInt(b.dataset.del)); renderRooms(); }));
      document.querySelectorAll('button[data-edit]').forEach(b=>b.addEventListener('click',()=>{
        const id=parseInt(b.dataset.edit);
        const room=listRooms().find(x=>x.id===id); if(!room) return;
        const name=prompt('Room name?',room.name)||room.name;
        const price=parseFloat(prompt('Price (USD)?',room.price)||room.price);
        updateRoom(id,{name,price}); renderRooms();
      }));
    }
    function renderBookings(){
      bookingsTBody.innerHTML='';
      listBookings().slice().reverse().forEach(b=>{
        const u=(store.get('cfy_users',[]).find(u=>u.id===b.userId)||{name:'Guest'}).name;
        const tr=document.createElement('tr');
        tr.innerHTML=`
          <td>#${b.id}</td><td>${u}</td>
          <td>${fmtDate(b.dates.checkin)} → ${fmtDate(b.dates.checkout)}</td>
          <td>${b.guests}</td><td>${b.roomType}</td><td>${b.status}</td>
          <td>${b.status==='confirmed'?`<button class='btn warn' data-cancel='${b.id}'>Cancel</button>`:''}</td>`;
        bookingsTBody.appendChild(tr);
      });
      document.querySelectorAll('button[data-cancel]').forEach(btn=>btn.addEventListener('click',()=>{ cancelBooking(parseInt(btn.dataset.cancel)); renderBookings(); }));
    }
    renderRooms(); renderBookings();
  }
});

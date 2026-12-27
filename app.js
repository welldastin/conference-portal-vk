const $=s=>document.querySelector(s), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function demo(path,method,data={}) {
 const read=k=>JSON.parse(localStorage.getItem('vk-'+k)||'[]'), save=(k,v)=>localStorage.setItem('vk-'+k,JSON.stringify(v));
 const users=read('users'), rows=read('rows'), user=JSON.parse(sessionStorage.getItem('vk-user')||'null');
 const login=u=>sessionStorage.setItem('vk-user',JSON.stringify({id:u.id,name:u.name,admin:u.admin}));
 const hash=async p=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p))),b=>b.toString(16).padStart(2,'0')).join('');
 if(path==='/session')return {user};
 if(path==='/register'){if(users.some(u=>u.login.toLowerCase()===data.login.toLowerCase()))throw Error('Логин занят');const u={id:crypto.randomUUID(),login:data.login,name:data.fullname,password:await hash(data.password)};users.push(u);save('users',users);login(u);return {};}
 if(path==='/login'){if(data.login==='Conf2027'&&data.password==='Demo77'){login({admin:true,name:'Администратор'});return {admin:true};}const u=users.find(u=>u.login===data.login);if(!u||u.password!==await hash(data.password))throw Error('Неверный логин или пароль');login(u);return {};}
 if(!user)throw Error('Войдите в аккаунт');
 if(path==='/bookings'&&method==='GET')return {rows:rows.filter(r=>r.user_id===user.id)};
 if(path==='/bookings'&&method==='POST'&&user.id){rows.push({id:crypto.randomUUID(),user_id:user.id,full_name:user.name,room:data.room,start_date:data.date,payment_method:data.payment,status:'Новая'});save('rows',rows);return {};}
 if(path==='/admin'&&user.admin){if(method==='GET')return {rows};const r=rows.find(r=>r.id===data.id);if(!r)throw Error('Заявка не найдена');r.status=data.status;save('rows',rows);return {};}
 if(path==='/review'){const r=rows.find(r=>r.id===data.id&&r.user_id===user.id&&r.status==='Завершено');if(!r)throw Error('Отзыв недоступен');r.review=data.body;save('rows',rows);return {};}
 throw Error('Нет доступа');
}
async function api(path,method='GET',data){if(location.hostname.endsWith('github.io')||location.protocol==='file:')return demo(path,method,data);const r=await fetch('/api'+path,{method,headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined});const x=await r.json();if(!r.ok)throw Error(x.error||'Ошибка');return x;}
function form(id,fn){const f=$(id);if(!f)return;f.addEventListener('submit',async e=>{e.preventDefault();const msg=$('#form-message');msg.textContent='';if(!f.reportValidity())return;try{await fn(Object.fromEntries(new FormData(f)));}catch(x){msg.textContent=x.message;}});}
form('#register-form',async d=>{await api('/register','POST',d);location.href='account.html';});
form('#login-form',async d=>{const x=await api('/login','POST',d);location.href=x.admin?'admin.html':'account.html';});
form('#book-form',async d=>{await api('/bookings','POST',d);location.href='account.html';});
async function start(){const list=$('#booking-list'),admin=$('#admin-list');if(!list&&!admin)return;try{const session=await api('/session');if(!session.user){location.href='login.html';return;}if(list){const x=await api('/bookings');const done=x.rows.filter(r=>r.status==='Завершено');list.innerHTML=x.rows.length?x.rows.map(r=>`<div class="record"><b>${esc(r.room)}</b> · ${esc(r.start_date)}<br><span>${esc(r.payment_method)} · ${esc(r.status)}</span></div>`).join(''):'Заявок пока нет';const select=$('#review-form select');select.innerHTML=done.map(r=>`<option value="${r.id}">${esc(r.room)} · ${esc(r.start_date)}</option>`).join('')||'<option>Нет завершённых заявок</option>';form('#review-form',async d=>{await api('/review','POST',d);$('#form-message').textContent='Отзыв сохранён';});}if(admin){if(!session.user.admin){location.href='login.html';return;}const x=await api('/admin');admin.innerHTML=x.rows.length?x.rows.map(r=>`<div class="record" data-testid="admin-row"><b>${esc(r.full_name)}</b> · ${esc(r.room)} · ${esc(r.start_date)}<label>Статус<select data-testid="admin-status" data-id="${r.id}">${['Новая','Мероприятие назначено','Завершено'].map(s=>`<option${s===r.status?' selected':''}>${s}</option>`).join('')}</select></label></div>`).join(''):'Заявок пока нет';admin.addEventListener('change',async e=>{if(!e.target.matches('[data-testid="admin-status"]'))return;await api('/admin','PATCH',{id:e.target.dataset.id,status:e.target.value});});}}catch(x){(list||admin).textContent=x.message;}}
start();

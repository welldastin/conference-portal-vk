const test=require('node:test');
const assert=require('node:assert/strict');
process.env.DB_PATH=':memory:';
const {server,db}=require('../server.cjs');
test('booking lifecycle',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=`http://127.0.0.1:${server.address().port}`;
 const call=async(path,method='GET',data,cookie='')=>{const r=await fetch(base+path,{method,headers:{...(data?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{})},body:data?JSON.stringify(data):undefined});return {status:r.status,cookie:r.headers.get('set-cookie')?.split(';')[0],data:await r.json()};};
 try{
  assert.equal((await call('/api/bookings')).status,401);
  const u=await call('/api/register','POST',{login:'slava24',password:'testpass123',fullname:'Кудряшов Вячеслав Сергеевич',phone:'8(900)123-45-67',email:'test@example.com'});assert.equal(u.status,201);
  const b=await call('/api/bookings','POST',{room:'Кинозал',date:'2099-12-20',payment:'СБП'},u.cookie);assert.equal(b.status,201);
  assert.equal((await call('/api/admin','GET',null,u.cookie)).status,403);
  const a=await call('/api/login','POST',{login:'Conf2027',password:'Demo77'});assert.equal(a.status,200);
  assert.equal((await call('/api/admin','PATCH',{id:b.data.id,status:'Завершено'},a.cookie)).status,200);
  assert.equal((await call('/api/review','POST',{id:b.data.id,body:'Всё хорошо'},u.cookie)).status,200);
 }finally{await new Promise(r=>server.close(r));db.close();}
});

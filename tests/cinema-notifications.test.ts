import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {NextRequest} from 'next/server';
import {POST} from '../src/app/api/cinema-notifications/route';
import {transaction} from '../src/lib/cinema/database';
import {flushCinemaNotifications} from '../src/lib/cinema/notifications';
import {relayHeaders} from '../src/lib/reservation-security';

test('cinema relay delivers a paid order once and retries a failed delivery', async t=>{
  delete process.env.DATABASE_URL;
  delete process.env.CINEMA_DATABASE_URL;
  delete process.env.VERCEL;
  Object.assign(process.env,{
    NODE_ENV:'test', CINEMA_DEMO:'false', CINEMA_SQLITE_PATH:'work/relay-'+randomUUID()+'.sqlite',
    TELEGRAM_BOT_TOKEN:'test-only', TELEGRAM_CHAT_ID:'test-chat', RESERVATION_RELAY_SECRET:'s'.repeat(32),
  });
  const url='https://pappare.vercel.app/api/cinema-notifications';
  const text='Киноужин · Оплата: оплачено';
  const body=JSON.stringify({kind:'cinema-notification',text});
  const headers=relayHeaders(body);
  const post=(body:string,headers:Record<string,string>)=>POST(new NextRequest(url,{method:'POST',body,headers}));
  assert.equal((await post(body,headers)).status,403);
  process.env.VERCEL='1';
  assert.equal((await post(body,{})).status,401);
  assert.equal((await post(body+' ',headers)).status,401);
  delete process.env.VERCEL;
  await transaction(async db=>{
    const [event]=await db.query('SELECT id FROM movie_events LIMIT 1');
    await db.query("INSERT INTO cinema_orders(id,event_id,customer_name,phone,telegram,total_amount,status,created_at,expires_at,request_key) VALUES('order',$1,'','','',2500,'paid',0,0,'key')",[event.id]);
    await db.query("INSERT INTO cinema_notifications(id,order_id,text) VALUES('order:pending','order','старое'),('order:paid','order',$1)",[text]);
  });
  Object.assign(process.env,{NODE_ENV:'production'});
  let calls=0;
  const original=globalThis.fetch;
  t.after(()=>{globalThis.fetch=original;});
  globalThis.fetch=async (input,init)=>{
    if(String(input)===url){
      process.env.VERCEL='1';
      try{return await POST(new NextRequest(url,{method:'POST',headers:init?.headers,body:String(init?.body)}));}
      finally{delete process.env.VERCEL;}
    }
    assert.equal(String(input),'https://api.telegram.org/bottest-only/sendMessage');
    assert.equal(JSON.parse(String(init?.body)).text,text);
    calls++;
    return Response.json({ok:calls>1});
  };
  await flushCinemaNotifications();
  assert.equal(calls,1);
  await Promise.all([flushCinemaNotifications(),flushCinemaNotifications()]);
  await flushCinemaNotifications();
  assert.equal(calls,2);
  const [paid]=await transaction(db=>db.query("SELECT delivered FROM cinema_notifications WHERE id='order:paid'"));
  assert.equal(paid.delivered,1);
});

import { randomUUID, timingSafeEqual } from 'node:crypto';
const slots={mon:['Bullocksteads',1,['Reception','Year 1']], 'thu-g':['Gibside Gardens',4,['Reception','Year 1','Year 2']], 'thu-k':['Killingworth Lakeside',4,['Reception','Year 1']],fri:['Gibside Gardens',5,['Year 1','Year 2','Year 3']],sat:['Match development (venue TBC)',6,['Nursery','Reception','Year 1','Year 2']]};
const statuses=['Pending','Confirmed','Waitlisted','Cancelled'];
const url=process.env.UPSTASH_REDIS_REST_URL;
const token=process.env.UPSTASH_REDIS_REST_TOKEN;
const adminKey=process.env.NCJ_ADMIN_KEY;
export const configured=Boolean(url&&token&&adminKey);
function auth(req){if(!configured)return false;let a=Buffer.from(String(req.headers['x-ncj-admin-key']||'')),b=Buffer.from(adminKey);return a.length===b.length&&timingSafeEqual(a,b)}
const key='ncj:preview:bookings:v7';
async function redis(...args){let r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(args)});let d=await r.json();if(!r.ok||d.error)throw Error('Storage unavailable');return d.result}
function body(req){return typeof req.body==='string'?JSON.parse(req.body):req.body||{}}
function respond(res,status,data){res.setHeader('Cache-Control','no-store');return res.status(status).json(data)}
export async function bookingHandler(req,res,id){
 if(req.method==='GET'&&!id&&req.query?.mode==='status')return respond(res,200,{mode:configured?'server':'browser'});
 if(!configured)return respond(res,503,{error:'Backend is not configured. Browser demo remains available.'});
 try{
  if(req.method==='POST'&&!id){
   let b=body(req),s=slots[b.session];if(!s||!s[2].includes(b.age)||typeof b.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(b.date)||new Date(b.date+'T12:00Z').getUTCDay()!==s[1]||b.date<new Date().toISOString().slice(0,10)||typeof b.parent!=='string'||!b.parent.trim()||b.parent.length>80||typeof b.email!=='string'||!b.email.toLowerCase().endsWith('@example.com')||b.consent!==true)return respond(res,400,{error:'Use fictional details, an @example.com email and a valid date.'});
   let id='NCJ-'+randomUUID().slice(0,8).toUpperCase(),record={id,session:b.session,venue:s[0],age:b.age,date:b.date,parent:b.parent.trim(),email:b.email,status:'Pending',created:new Date().toISOString()};await redis('HSET',key,id,JSON.stringify(record));return respond(res,201,{id});
  }
  if(!auth(req))return respond(res,401,{error:'Administrator access key required.'});
  if(req.method==='GET'&&!id){let entries=await redis('HVALS',key);return respond(res,200,(entries||[]).map(JSON.parse).sort((a,b)=>b.created.localeCompare(a.created)))}
  if(req.method==='PATCH'&&/^NCJ-[A-F0-9]{8}$/.test(id||'')){let b=body(req);if(!statuses.includes(b.status))return respond(res,400,{error:'Invalid status'});let raw=await redis('HGET',key,id);if(!raw)return respond(res,404,{error:'Not found'});let r=JSON.parse(raw);r.status=b.status;await redis('HSET',key,id,JSON.stringify(r));return respond(res,200,r)}
  return respond(res,405,{error:'Method not allowed'});
 }catch{return respond(res,500,{error:'Booking service unavailable.'})}
}

// GET  /api/events            -> published events (public) or all events with admin key
// PUT  /api/events            -> replace the events list (admin key)
// POST /api/events?register=ID -> public registration for an event
import { storeReady, isAdmin, redis, body, send, clean } from '../lib/hub.mjs';
const KEY='ncj:hub:events:v1', REG='ncj:hub:eventregs:v1';
export default async function handler(req,res){
  if(req.method==='GET'&&req.query?.mode==='status')return send(res,200,{mode:storeReady?'server':'browser'});
  if(!storeReady)return send(res,503,{error:'Events store not configured'});
  try{
    if(req.method==='GET'){
      const all=JSON.parse(await redis('GET',KEY)||'[]');
      if(isAdmin(req)){const regs=await redis('HGETALL',REG)||[];const map={};for(let i=0;i<regs.length;i+=2)map[regs[i]]=JSON.parse(regs[i+1]);return send(res,200,all.map(e=>({...e,regs:map[e.id]||[]})))}
      return send(res,200,all.filter(e=>e.status==='Published').map(({tasks,regs,notes,...pub})=>pub));
    }
    if(req.method==='PUT'){
      if(!isAdmin(req))return send(res,401,{error:'Administrator access key required.'});
      const list=body(req);if(!Array.isArray(list)||list.length>300)return send(res,400,{error:'Invalid events list'});
      const json=JSON.stringify(list.map(({regs,...e})=>e));if(json.length>4_000_000)return send(res,413,{error:'Too large. Use smaller images.'});
      await redis('SET',KEY,json);return send(res,200,{ok:true,count:list.length});
    }
    if(req.method==='POST'&&req.query?.register){
      const id=clean(req.query.register,40),b=body(req);const all=JSON.parse(await redis('GET',KEY)||'[]');const ev=all.find(e=>e.id===id&&e.status==='Published');
      if(!ev)return send(res,404,{error:'Event not found'});
      if(!/^\S+@\S+\.\S+$/.test(b.email||'')||!clean(b.name,80).trim())return send(res,400,{error:'Name and a valid email are required.'});
      const cur=JSON.parse(await redis('HGET',REG,id)||'[]');
      const total=cur.reduce((a,r)=>a+(+r.count||1),0);if(ev.capacity&&total+(+b.count||1)>+ev.capacity)return send(res,409,{error:'Sorry, this event is full.'});
      cur.push({name:clean(b.name,80),email:clean(b.email,120),child:clean(b.child,80),count:Math.max(1,Math.min(10,+b.count||1)),date:new Date().toISOString()});
      await redis('HSET',REG,id,JSON.stringify(cur));return send(res,201,{ok:true});
    }
    return send(res,405,{error:'Method not allowed'});
  }catch(e){return send(res,500,{error:'Events service unavailable.'})}
}

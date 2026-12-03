// POST /api/email  {messages:[{to,subject,html,text}]}  -> sends through Resend (admin key required)
// GET  /api/email?mode=status -> whether real sending is configured
import { isAdmin, body, send, adminKey } from '../lib/hub.mjs';
const apiKey=process.env.RESEND_API_KEY, from=process.env.EMAIL_FROM;
const ready=Boolean(apiKey&&from&&adminKey);
export default async function handler(req,res){
  if(req.method==='GET'&&req.query?.mode==='status')return send(res,200,{mode:ready?'server':'browser',from:ready?from:null});
  if(!ready)return send(res,503,{error:'Email sending is not configured.'});
  if(req.method!=='POST')return send(res,405,{error:'Method not allowed'});
  if(!isAdmin(req))return send(res,401,{error:'Administrator access key required.'});
  const b=body(req),msgs=Array.isArray(b.messages)?b.messages:[];
  if(!msgs.length||msgs.length>500)return send(res,400,{error:'Between 1 and 500 messages per send.'});
  for(const m of msgs)if(!/^\S+@\S+\.\S+$/.test(m.to||'')||!m.subject||!m.html)return send(res,400,{error:'Each message needs to, subject and html.'});
  let sent=0,failed=[];
  for(let i=0;i<msgs.length;i+=100){
    const batch=msgs.slice(i,i+100).map(m=>({from,to:[m.to],subject:String(m.subject).slice(0,200),html:m.html,text:m.text||undefined,reply_to:b.replyTo||undefined}));
    const r=await fetch('https://api.resend.com/emails/batch',{method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},body:JSON.stringify(batch)});
    if(r.ok)sent+=batch.length;else{const d=await r.json().catch(()=>({}));failed.push(d.message||('Status '+r.status))}
  }
  return send(res,failed.length&&!sent?502:200,{sent,failed});
}

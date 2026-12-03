// Shared helpers for the Club Hub serverless functions (Vercel)
import { timingSafeEqual } from 'node:crypto';
export const redisUrl=process.env.UPSTASH_REDIS_REST_URL;
export const redisToken=process.env.UPSTASH_REDIS_REST_TOKEN;
export const adminKey=process.env.NCJ_ADMIN_KEY;
export const storeReady=Boolean(redisUrl&&redisToken&&adminKey);
export function isAdmin(req){if(!adminKey)return false;const a=Buffer.from(String(req.headers['x-ncj-admin-key']||'')),b=Buffer.from(adminKey);return a.length===b.length&&timingSafeEqual(a,b)}
export async function redis(...args){const r=await fetch(redisUrl,{method:'POST',headers:{Authorization:'Bearer '+redisToken,'Content-Type':'application/json'},body:JSON.stringify(args)});const d=await r.json();if(!r.ok||d.error)throw Error('Storage unavailable');return d.result}
export function body(req){return typeof req.body==='string'?JSON.parse(req.body||'{}'):req.body||{}}
export function send(res,status,data){res.setHeader('Cache-Control','no-store');return res.status(status).json(data)}
export const clean=(s,n=500)=>String(s??'').slice(0,n);

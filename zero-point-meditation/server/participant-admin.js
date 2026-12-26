import { createClient } from '@supabase/supabase-js';
import { buildProgrammeReport, parseReportRange } from './programme-report.js';
import { attendanceAdmin } from './attendance-admin.js';
export default async function handler(req,res) {
 res.setHeader('Cache-Control','no-store');
 if (!['GET','POST'].includes(req.method)) { res.setHeader('Allow','GET, POST'); return res.status(405).json({error:'Method not allowed'}); }
 const authorization = req.headers?.authorization;
 const token = (typeof authorization === 'string' ? authorization : '').match(/^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/)?.[1];
 if (!token) return res.status(401).json({error:'Sign in required'});
 const url=process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
 const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if (!url || !key) return res.status(503).json({error:'Participant management unavailable'});
 try {
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data,error}=await db.auth.getUser(token);
 if(error || !data?.user) return res.status(401).json({error:'Invalid session'});
 const admin=await db.from('admin_users').select('user_id').eq('user_id',data.user.id).maybeSingle();
 if(admin.error || !admin.data) return res.status(403).json({error:'Administrator access required'});
 if(req.query?.section !== undefined && req.query.section !== 'attendance') return res.status(400).json({error:'Invalid section'});
 if(req.query?.section === 'attendance') return await attendanceAdmin(req,res,db,data.user.id);
 if(req.method==='GET' && req.query?.report !== undefined && req.query.report !== 'programme') return res.status(400).json({error:'Invalid report'});
 if(req.method==='GET' && req.query?.report==='programme'){
 let range;
 try { range = parseReportRange(req.query); }
 catch (error) { return res.status(400).json({error:error.message}); }
 // The production members table intentionally grants SELECT to authenticated
 // administrators through RLS, not to service_role. Never broaden table grants.
 const publicKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
 const membersDb = publicKey ? createClient(url, publicKey, {
   global: { headers: { Authorization: 'Bearer ' + token } },
   auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
 }) : null;
 const report = await buildProgrammeReport(db, range, membersDb);
 if (!report.metrics && !report.attendance && !report.membership) return res.status(503).json({error:'Analytics data is unavailable'});
 return res.status(200).json(report);
 }
 if(req.method==='POST'){
 let body = req.body;
 if (typeof body === 'string') { try { body = JSON.parse(body); } catch { return res.status(400).json({error:'Invalid update'}); } }
 if (!body || typeof body !== 'object' || Array.isArray(body)) return res.status(400).json({error:'Invalid update'});
 const {id,status}=body;
 if(typeof id!=='string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) || !['interest','confirmed','cancelled'].includes(status)) return res.status(400).json({error:'Invalid update'});
 const result=await db.from('participant_registrations').update({status}).eq('id',id).select('id').maybeSingle();
 if(result.error) throw result.error;
 if(!result.data) return res.status(404).json({error:'Record not found'});
 return res.status(200).json({ok:true});
 }
 const rawPage = req.query?.page ?? '0';
 if (typeof rawPage !== 'string' || !/^\d{1,5}$/.test(rawPage)) return res.status(400).json({error:'Invalid page'});
 const page=Number(rawPage);
 if(!Number.isSafeInteger(page)||page<0||page>10000) return res.status(400).json({error:'Invalid page'});
 const result=await db.from('participant_registrations').select('id,full_name,email,programme,status,created_at,reminder_consent',{count:'exact'}).order('created_at',{ascending:false}).order('id').range(page*50,page*50+49);
 if(result.error) throw result.error;
 return res.status(200).json({records:result.data,count:result.count});
 }catch{return res.status(503).json({error:'Participant management unavailable'});}
}



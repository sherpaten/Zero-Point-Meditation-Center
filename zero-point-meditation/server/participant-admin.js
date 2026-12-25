import { createClient } from '@supabase/supabase-js';
export default async function handler(req,res) {
 res.setHeader('Cache-Control','no-store');
 if (!['GET','POST'].includes(req.method)) return res.status(405).json({error:'Method not allowed'});
 const token = (req.headers.authorization || '').match(/^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/)?.[1];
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
 if(req.method==='GET' && req.query?.report==='programme'){
 const programmes=['member_meditation','public_meditation','live_teaching'];
 const count=async(table,filters)=>{let q=db.from(table).select('*',{count:'exact',head:true});for(const [k,v] of filters)q=q.eq(k,v);const r=await q;if(r.error||r.count===null)throw Error('Report unavailable');return r.count;};
 const metrics=await Promise.all(programmes.map(async programme=>{
 const [registrations,confirmed,consented]=await Promise.all([
 count('participant_registrations',[['programme',programme]]),
 count('participant_registrations',[['programme',programme],['status','confirmed']]),
 count('participant_registrations',[['programme',programme],['reminder_consent',true]])]);
 return {programme,registrations,confirmed,consented};
 }));
 return res.status(200).json({metrics,scope:'all_time',generatedAt:new Date().toISOString()});
 }
 if(req.method==='POST'){
 const {id,status}=req.body || {};
 if(typeof id!=='string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) || !['interest','confirmed','cancelled'].includes(status)) return res.status(400).json({error:'Invalid update'});
 const result=await db.from('participant_registrations').update({status}).eq('id',id).select('id').maybeSingle();
 if(result.error) throw result.error;
 if(!result.data) return res.status(404).json({error:'Record not found'});
 return res.status(200).json({ok:true});
 }
 const page=Number(req.query?.page || 0);
 if(!Number.isSafeInteger(page)||page<0||page>10000) return res.status(400).json({error:'Invalid page'});
 const result=await db.from('participant_registrations').select('id,full_name,email,programme,status,created_at,reminder_consent',{count:'exact'}).order('created_at',{ascending:false}).order('id').range(page*50,page*50+49);
 if(result.error) throw result.error;
 return res.status(200).json({records:result.data,count:result.count});
 }catch{return res.status(503).json({error:'Participant management unavailable'});}
}

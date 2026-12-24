import 'server-only';
import {currentUser} from './supabase/server';
import {adminClient} from './supabase/admin';
import {AppError,checkOrigin,readLimited} from './http.mjs';
export {AppError,checkOrigin,readLimited,errorResponse} from './http.mjs';
export async function requireUser(){const user=await currentUser();if(!user)throw new AppError('请先登录，再使用此功能。',401);if(!user.email_confirmed_at)throw new AppError('请先完成邮箱验证。',403);return user}
export async function readBody(req:Request){checkOrigin(req);await requireUser();const raw=await readLimited(req,60000);try{return JSON.parse(raw)}catch{throw new AppError('请求格式不正确。')}}
export async function reserveRequest(){const user=await requireUser();const db=adminClient();const {data,error}=await db.rpc('kotoba_reserve_ai',{p_user_id:user.id});if(error)throw new AppError('用量检查暂不可用，请稍后重试。',503);if(!data?.id)throw new AppError('请求未发出：已达额度、操作过于频繁，或上一条请求仍在处理中。每账号每日10次、全站50次、每分钟最多3次，请稍后重试。',429);const id=data.id as string;return async()=>{const {error}=await db.from('kotoba_ai_requests').update({finished:true}).eq('id',id).eq('user_id',user.id);if(error)throw new Error('用量记录未完成更新')}}

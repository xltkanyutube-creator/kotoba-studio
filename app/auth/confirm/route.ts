import {NextResponse} from 'next/server';
import {serverClient} from '../../../lib/supabase/server';
import {siteOrigin} from '../../../lib/http.mjs';
export async function GET(req:Request){const url=new URL(req.url);const token=url.searchParams.get('token_hash');const type=url.searchParams.get('type');if(token&&(type==='email'||type==='recovery')){const client=await serverClient();const {error}=await client.auth.verifyOtp({token_hash:token,type});if(!error)return NextResponse.redirect(new URL(type==='recovery'?'/auth/update-password':'/',siteOrigin()))}return NextResponse.redirect(new URL('/auth/error',siteOrigin()))}

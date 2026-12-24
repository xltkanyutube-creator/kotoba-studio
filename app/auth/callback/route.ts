import {NextResponse} from 'next/server';
import {serverClient} from '../../../lib/supabase/server';
import {siteOrigin} from '../../../lib/http.mjs';
export async function GET(req:Request){const url=new URL(req.url);const code=url.searchParams.get('code');if(code){const client=await serverClient();const {error}=await client.auth.exchangeCodeForSession(code);if(!error)return NextResponse.redirect(new URL(url.searchParams.get('next')==='reset'?'/auth/update-password':'/',siteOrigin()))}return NextResponse.redirect(new URL('/auth/error',siteOrigin()))}

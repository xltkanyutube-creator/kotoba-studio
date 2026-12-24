import {NextResponse} from 'next/server';
import {serverClient} from '../../../lib/supabase/server';
import {siteOrigin,checkOrigin,errorResponse} from '../../../lib/http.mjs';
export async function POST(req:Request){try{checkOrigin(req);const client=await serverClient();const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;if(req.headers.get('accept')?.includes('application/json'))return Response.json({ok:true},{headers:{'Cache-Control':'private, no-store'}});return NextResponse.redirect(new URL('/login',siteOrigin()),303)}catch(e){return errorResponse(e)}}

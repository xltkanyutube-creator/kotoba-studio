import 'server-only';
import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
import {publicConfig,isAuthConfigured} from './config';
export async function serverClient(){const {url,key}=publicConfig();const jar=await cookies();return createServerClient(url,key,{cookies:{getAll(){return jar.getAll()},setAll(values){try{values.forEach(({name,value,options})=>jar.set(name,value,options))}catch{/* Server Components rely on proxy.ts to refresh cookies. */}}}})}
export async function currentUser(){if(!isAuthConfigured())return null;const client=await serverClient();const {data,error}=await client.auth.getUser();return error?null:data.user}

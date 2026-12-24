import type {NextConfig} from 'next';
const publishable=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if(publishable&&!publishable.startsWith('YOUR-')&&!publishable.startsWith('sb_publishable_'))throw new Error('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY 必须使用 Supabase Publishable key，不能填 Secret 或 service_role 密钥。');
const config:NextConfig={outputFileTracingRoot:process.cwd(),poweredByHeader:false,async headers(){return [{source:'/:path*',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'no-referrer'},{key:'X-Frame-Options',value:'DENY'}]}]}};
export default config;

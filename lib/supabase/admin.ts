import 'server-only';
import {createClient} from '@supabase/supabase-js';
import {publicConfig} from './config';
export function adminClient(){const {url}=publicConfig();const key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!key||key.startsWith('YOUR-'))throw new Error('尚未配置服务端数据库连接。');return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}})}

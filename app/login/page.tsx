import {redirect} from 'next/navigation';
import {currentUser} from '../../lib/supabase/server';
import {isAuthConfigured} from '../../lib/supabase/config';
import {siteOrigin} from '../../lib/http.mjs';
import AuthForm from './AuthForm';
export const dynamic='force-dynamic';
export default async function Login(){const user=await currentUser();if(user?.email_confirmed_at)redirect('/');return <main className="auth-page"><a href="/">Kotoba Studio</a><h1>继续你的日语学习</h1><p>用邮箱创建自己的账号，无需 ChatGPT 账号。</p>{isAuthConfigured()?<AuthForm origin={siteOrigin()}/>:<p>网站正在准备上线，邮箱登录尚未开放。请稍后再试。</p>}<p className="hint"><a href="/privacy">数据与隐私说明</a></p></main>}

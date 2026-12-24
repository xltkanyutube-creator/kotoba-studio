import Studio from './Studio';
import {currentUser} from '../lib/supabase/server';
import {isAuthConfigured} from '../lib/supabase/config';
export const dynamic='force-dynamic';
export default async function Page(){
 const user=await currentUser();
 if(user?.email_confirmed_at)return <Studio key={user.id} userId={user.id} name={user.email||'学习者'}/>;
 return <main className="landing"><span className="eyebrow">KOTOBA STUDIO</span><h1>把学过的日语，<br/>变成会用的表达。</h1><p>记录知识点，练习翻译，向 AI 追问，再把理解保存下来。</p>{isAuthConfigured()?<a className="primary" href="/login">邮箱登录 / 注册</a>:<p className="setup-note">网站正在准备上线，邮箱注册尚未开放。</p>}<div className="landing-cards"><div><h2>围绕你的知识点练习</h2><p>词汇、语法与例句，串成自己的学习循环。</p></div><div><h2>不只看参考答案</h2><p>批改后继续追问，理解表达差异。</p></div><div><h2>你的账号，你的进度</h2><p>使用邮箱注册即可，不需要 ChatGPT 账号。学习记录按账号保存，也支持 JSON 备份。</p></div></div><p className="hint">测试开放：每账号每天10次AI请求，全站每天50次，每分钟最多3次，按UTC自然日重置。失败的模型请求也计次。AI反馈可能有误。</p><p className="hint">使用AI时，相关题目、答案、知识点和最近问答会发送给OpenAI。请勿输入敏感个人信息或公司机密。邮箱和学习记录由网站的登录及数据库服务保存。</p><a href="/privacy">数据与隐私说明</a></main>
}

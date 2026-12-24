'use client';
import {useEffect,useRef,useState} from 'react';
import {useRouter} from 'next/navigation';
import {browserClient} from '../../lib/supabase/browser';
import {passwordError,PASSWORD_HELP,isEmailCode} from '../../lib/auth-validation.mjs';
import {registerEmail,verifyRegistration,resendRegistration} from '../../lib/registration.mjs';

export default function AuthForm({origin}:{origin:string}){
 const [mode,setMode]=useState<'login'|'signup'|'forgot'>('login');
 const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');
 const [pendingEmail,setPendingEmail]=useState('');const [code,setCode]=useState('');const [cooldown,setCooldown]=useState(0);
 const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const lock=useRef(false);const router=useRouter();
 useEffect(()=>{if(cooldown<=0)return;const timer=setTimeout(()=>setCooldown(n=>Math.max(0,n-1)),1000);return()=>clearTimeout(timer)},[cooldown]);
 function enter(){router.replace('/');router.refresh()}
 function switchMode(next:typeof mode){setMode(next);setMessage('');setPassword('');setConfirm('');setPendingEmail('');setCode('')}
 async function submit(e:React.FormEvent){
  e.preventDefault();if(lock.current)return;
  if(mode==='signup'){const error=passwordError(password);if(error){setMessage(error);return}if(password!==confirm){setMessage('两次输入的密码不一致。');return}}
  lock.current=true;setBusy(true);setMessage('');
  try{
   const client=browserClient();
   if(mode==='login'){
    const {error}=await client.auth.signInWithPassword({email:email.trim(),password});
    if(error){setMessage('登录失败，请检查邮箱、密码，以及是否已完成邮箱验证。');return}enter();
   }else if(mode==='signup'){
    const {data,error}=await registerEmail(client,email,password,origin);
    if(error){setMessage('注册未完成。请检查密码是否符合要求，或稍后重试；若持续失败，请联系维护者检查邮件服务和发送限制。');return}
    setPassword('');setConfirm('');
    if(data.session){
     // Fail closed if the provider is accidentally configured to skip email confirmation.
     await client.auth.signOut({scope:'local'});
     setMessage('当前注册验证配置异常，请联系维护者开启邮箱确认。');return;
    }
    setPendingEmail(email.trim());setCode('');setCooldown(60);
    setMessage('请查看邮箱（包括垃圾邮件），将邮件中的验证码填写在下方。如果该邮箱已注册，请返回登录。');
   }else{
    const {error}=await client.auth.resetPasswordForEmail(email.trim(),{redirectTo:origin+'/auth/callback?next=reset'});
    setMessage(error?'邮件暂时无法发送，请稍后重试。':'如果该邮箱已注册，你会收到重置密码邮件，请检查收件箱和垃圾邮件。');
   }
  }catch{setMessage('暂时无法连接登录服务，请稍后重试。')}finally{lock.current=false;setBusy(false)}
 }
 async function verify(e:React.FormEvent){
  e.preventDefault();if(lock.current)return;const token=code.trim();if(!isEmailCode(token)){setMessage('请输入邮件中的完整数字验证码。');return}
  lock.current=true;setBusy(true);setMessage('');
  try{const verified=await verifyRegistration(browserClient(),pendingEmail,token);
   if(!verified){setMessage('验证码错误或已过期，请核对最新邮件，或重新发送。');return}
   setCode('');enter();
  }catch{setMessage('验证暂时失败，请稍后重试。')}finally{lock.current=false;setBusy(false)}
 }
 async function resend(){
  if(lock.current||cooldown>0)return;lock.current=true;setBusy(true);setMessage('');setCooldown(60);
  try{const {error}=await resendRegistration(browserClient(),pendingEmail);setMessage(error?'暂时无法重发，请稍后再试；也请检查垃圾邮件。':'如果该邮箱有待完成的注册，验证码已重新发送。请使用最新邮件中的验证码。')}
  catch{setMessage('邮件发送失败，请稍后重试。')}finally{lock.current=false;setBusy(false)}
 }
 return <><div className="auth-tabs"><button type="button" className={mode==='login'?'primary':'outline'} disabled={busy} onClick={()=>switchMode('login')}>登录</button><button type="button" className={mode==='signup'?'primary':'outline'} disabled={busy} onClick={()=>switchMode('signup')}>注册</button></div>
 {pendingEmail?<form onSubmit={verify} className="auth-form"><h2>验证你的邮箱</h2><p>注册邮箱：<strong>{pendingEmail}</strong></p><p className="hint">在当前页面输入验证码即可完成注册，无需点击邮件链接。之后使用邮箱和密码登录。</p><label htmlFor="email-code">邮箱验证码</label><input id="email-code" type="text" inputMode="numeric" autoComplete="one-time-code" minLength={6} maxLength={10} pattern="[0-9]+" required value={code} onChange={e=>setCode(e.target.value)} disabled={busy} placeholder="输入邮件中的数字验证码"/>{message&&<p role="status" className="auth-message">{message}</p>}<button className="primary" disabled={busy}>{busy?'正在验证…':'验证并进入工作台'}</button><button className="outline" type="button" disabled={busy||cooldown>0} onClick={resend}>{cooldown>0?`${cooldown}秒后可重新发送`:'重新发送验证码'}</button><button className="outline" type="button" disabled={busy} onClick={()=>{setPendingEmail('');setCode('');setMessage('请重新填写邮箱和密码。')}}>修改注册邮箱</button><p className="hint">若邮件仍只有链接，请联系维护者检查注册邮件模板。</p></form>
 :<form onSubmit={submit} className="auth-form"><h2>{mode==='login'?'欢迎回来':mode==='signup'?'创建账号':'找回密码'}</h2><label htmlFor="email">邮箱</label><input id="email" type="email" autoComplete="email" maxLength={254} required value={email} onChange={e=>setEmail(e.target.value)} disabled={busy}/>{mode!=='forgot'&&<><label htmlFor="password">密码{mode==='signup'?'（至少7位，含英文字母和数字）':''}</label><input id="password" type="password" minLength={mode==='signup'?7:1} maxLength={128} autoComplete={mode==='signup'?'new-password':'current-password'} required value={password} onChange={e=>setPassword(e.target.value)} disabled={busy}/></>}{mode==='signup'&&<><p className="hint">{PASSWORD_HELP}密码本身区分大小写。</p><label htmlFor="confirm">再次输入密码</label><input id="confirm" type="password" autoComplete="new-password" required value={confirm} onChange={e=>setConfirm(e.target.value)} disabled={busy}/></>}{message&&<p role="status" className="auth-message">{message}</p>}<button className="primary" disabled={busy}>{busy?'处理中…':mode==='login'?'登录工作台':mode==='signup'?'注册并发送验证码':'发送重置邮件'}</button>{mode==='login'&&<button type="button" className="outline" disabled={busy} onClick={()=>switchMode('forgot')}>忘记密码</button>}</form>}</>;
}

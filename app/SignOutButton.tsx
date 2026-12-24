'use client';
import {useRef,useState} from 'react';
export default function SignOutButton(){
 const [busy,setBusy]=useState(false);const [error,setError]=useState('');const lock=useRef(false);
 async function signOut(){
  if(lock.current)return;lock.current=true;setBusy(true);setError('');
  try{
   // CORS-mode fetch preserves the request Origin even with no-referrer policy.
   // A native form POST may send Origin:null and fail the server CSRF check.
   const response=await fetch('/auth/signout',{method:'POST',mode:'cors',credentials:'same-origin',headers:{Accept:'application/json'}});
   const data=await response.json().catch(()=>({})) as {error?:string};
   if(!response.ok)throw new Error(response.status===403?'退出未完成，请使用正确的站点地址打开工作台后重试。本机地址为 http://localhost:3001。':data.error||'退出失败，请稍后重试。');
   // Clear the old page and its in-memory learning state after cookies are removed.
   window.location.assign('/login');
  }catch(e){setError(e instanceof Error?e.message:'连接失败，请重试。');lock.current=false;setBusy(false)}
 }
 return <div><button type="button" className="outline small" disabled={busy} onClick={signOut}>{busy?'正在退出…':'退出登录'}</button>{error&&<p role="alert" className="ask-error">{error}</p>}</div>;
}

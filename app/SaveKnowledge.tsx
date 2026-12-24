'use client';
import {useState} from 'react';
import type {Discussion} from './AskAI';
export type KnowledgeSource={chinese:string;question:string;answer:string};
export default function SaveKnowledge({turn,chinese,onSave}:{turn:Discussion;chinese:string;onSave:(text:string,source:KnowledgeSource)=>void}){
 const [editing,setEditing]=useState(false);const [text,setText]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [saved,setSaved]=useState(false);
 async function prepare(){setEditing(true);setBusy(true);setError('');try{const response=await fetch('/api/knowledge',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({turn,chinese})});const data=await response.json() as {error?:string;answer:string;text:string};if(!response.ok)throw new Error(data.error||'整理失败');setText(data.text)}catch(e){setError((e instanceof Error?e.message:'整理失败')+'；也可以直接手动填写。')}finally{setBusy(false)}}
 return <div className="save-knowledge">{!editing?<button type="button" className="outline small" disabled={saved} onClick={prepare}>{saved?'已存为知识点':'存为知识点'}</button>:<><label>编辑知识点（最多 180 字）</label><p className="hint">整理会使用 API 额度，确认保存后才会加入知识库。</p>{busy?<p role="status">正在整理…</p>:<><textarea className="answer-textarea" maxLength={180} value={text} onChange={e=>setText(e.target.value)} placeholder="填写核心区别、适用场景和简短例句"/><p className="hint">{text.length}/180 字</p>{error&&<p role="alert">{error}</p>}<button type="button" className="primary small" disabled={!text.trim()} onClick={()=>{onSave(text.trim(),{chinese,question:turn.question,answer:turn.answer});setSaved(true);setEditing(false)}}>确认保存</button></>} <button type="button" className="outline small" disabled={busy} onClick={()=>setEditing(false)}>取消</button></>}</div>
}

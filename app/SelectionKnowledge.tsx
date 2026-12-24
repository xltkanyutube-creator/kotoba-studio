'use client';
import {useEffect,useRef,useState} from 'react';
export default function SelectionKnowledge({onSave}:{onSave:(text:string)=>void}){
 const [selection,setSelection]=useState<{text:string;x:number;y:number}|null>(null);
 const [notice,setNotice]=useState('');const toolbar=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  function inspect(){
   const selected=window.getSelection();
   if(!selected||selected.isCollapsed||!selected.rangeCount){setSelection(null);return}
   const range=selected.getRangeAt(0);const node=range.commonAncestorContainer;
   const element=node.nodeType===Node.ELEMENT_NODE?node as Element:node.parentElement;
   const card=element?.closest('.practice-card');
   if(!card||element?.closest('textarea,input,button,.selection-toolbar')){setSelection(null);return}
   const text=selected.toString().trim();if(!text||text.length>180){setSelection(null);return}
   const rect=range.getBoundingClientRect();if(!rect.width&&!rect.height){setSelection(null);return}
   setNotice('');setSelection({text,x:Math.max(8,Math.min(rect.left,window.innerWidth-170)),y:Math.max(8,Math.min(rect.bottom+8,window.innerHeight-65))});
  }
  function pointer(event:PointerEvent){if(toolbar.current?.contains(event.target as Node))return;inspect()}
  function clear(){setSelection(null)}
  function key(event:KeyboardEvent){if(event.key==='Escape')clear();else if(event.key==='Shift'||event.key.startsWith('Arrow'))inspect()}
  document.addEventListener('pointerup',pointer);document.addEventListener('keyup',key);document.addEventListener('selectionchange',inspect);window.addEventListener('scroll',clear,true);window.addEventListener('resize',clear);
  return()=>{document.removeEventListener('pointerup',pointer);document.removeEventListener('keyup',key);document.removeEventListener('selectionchange',inspect);window.removeEventListener('scroll',clear,true);window.removeEventListener('resize',clear)};
 },[]);
 return <>{selection&&<div ref={toolbar} className="selection-toolbar" style={{left:selection.x,top:selection.y}} onPointerDown={e=>e.preventDefault()}><button type="button" className="primary small" onClick={()=>{onSave(selection.text);setNotice('已加入“我的知识点”');setSelection(null);window.getSelection()?.removeAllRanges()}}>＋ 加到知识点</button></div>}<span className={notice?'selection-notice':''} role="status">{notice}</span></>;
}

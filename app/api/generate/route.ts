export const runtime='nodejs';
export const maxDuration=60;
import {readBody,errorResponse} from '../../../lib/access';
import {NextResponse} from 'next/server';
import {askAI} from '../../../lib/ai';
export async function POST(req:Request){
 try {
  const body = await readBody(req);
  const items = body?.items;
  if(!Array.isArray(items)||items.length<1||items.length>30||items.some((x:unknown)=>typeof x !=='string'||x.trim().length>180))return NextResponse.json({error:'请输入 1–30 条有效知识点（每条不超过 180 字）。'},{status:400});
  const level = typeof body.level==='string' ? body.level.slice(0,30):'N2';
  const data = await askAI(`你是日语商务表达练习出题专家。请根据用户提供的日语词汇、语法、固定搭配，生成恰好10道中译日题目。题目为自然的中文，每题1-2句，覆盖商务会议、邮件、同事沟通、求职面试、客户沟通等情境；难度为用户选择等级。每道题应有明确可用的日语知识点，尽量均匀覆盖知识点。以目标知识点的实际运用为出题中心，出题前自检：是否存在忠实中文、自然符合场景且使用该知识点的答案；不存在则重写题目。hint 应明确说话人与听话人的关系、动作给予者和受益者等必要语境，避免迫使学习者在目标语法与商务礼貌之间二选一。不要把所有知识点硬套进对客户或上司的敬语场景。例如「あげる」表示物品给予，「〜てあげる」表示为他人做事，两者不可混淆；练习「〜てあげる」宜设置合适的同辈关系、帮助意愿和受益语境，不要用单纯“我会把报告发给您”作为唯一线索。不要在题目中泄漏日语参考答案。仅返回JSON对象：{"questions":[{"id":"q1","chinese":"中文句子","focus":"所练习知识点","hint":"简短中文使用场景提示"},...] }。focus必须来自用户输入或合理对应。`,{items,level});
  const qs = data?.questions;
  if(!Array.isArray(qs)||qs.length!==10||qs.some((q:any)=>typeof q.chinese!=='string'||typeof q.focus!=='string'))throw new Error('AI 生成的题目格式不完整，请重新生成。');
  return NextResponse.json({questions:qs.map((q:any,i:number)=>({id:`q${i+1}`,chinese:q.chinese.slice(0,500),focus:q.focus.slice(0,150),hint:typeof q.hint==='string'?q.hint.slice(0,200):''}))});
 } catch(e){return errorResponse(e)}
}

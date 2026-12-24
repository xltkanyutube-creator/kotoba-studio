import 'server-only';
import {reserveRequest,AppError} from './access';
export async function askAI(system: string, user: unknown) {
  const key = process.env.OPENAI_API_KEY;
  if (!key || (key === 'sk-your-api-key-here'||key.startsWith('YOUR-'))) throw new AppError('AI 服务尚未启用，请稍后重试。',503);
  const finish=await reserveRequest();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 55000);
  try {
    const result = await fetch('https://api.openai.com/v1/chat/completions', {
      method:'POST',signal:controller.signal,
      headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},
      body: JSON.stringify({model: process.env.OPENAI_MODEL || 'gpt-4.1-mini', max_completion_tokens:2500,temperature:0.5,response_format:{type:'json_object'}, messages:[{role:'system',content:system},{role:'user',content:JSON.stringify(user)}]})
    });
    const data = await result.json() as {error?:{message?:string};choices?:{message?:{content?:string}}[]};
    if (!result.ok) throw new Error(data?.error?.message || `AI 服务错误：${result.status}`);
    const content = data?.choices?.[0]?.message?.content;
    if (!content) throw new Error('AI 没有返回内容，请重试。');
    return JSON.parse(content);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw new Error('AI 响应超时，请重试。');
    throw error;
  } finally {clearTimeout(timeout);await finish().catch(()=>{})}
}

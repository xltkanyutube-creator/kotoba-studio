export const runtime='nodejs';
export const maxDuration=60;
import {readBody,errorResponse} from '../../../lib/access';
import {NextResponse} from 'next/server';
import {askAI} from '../../../lib/ai';
export async function POST(req:Request){
 try {
  const {chinese,answer,focus,level}=await readBody(req);
  if(typeof chinese!=='string'||typeof answer!=='string'||!answer.trim()||answer.length>2000)return NextResponse.json({error:'请填写有效的日语翻译（不超过 2000 字）。'},{status:400});
  const data=await askAI(`你是严谨、友善的日语教师。请批改中文到日语的翻译。先判断日语是否忠实表达中文语义，再评价语法、自然度和商务礼貌程度；允许多种合理译法，不要因为与参考译文不同而扣分。若用户没有使用目标知识点，但表达正确，应说明这一点而非直接判错。用中文解释，日语例句保留日语。这是一项围绕 focus 的专项练习。better 优先提供保留目标知识点、忠实题意且适合语境的完整参考译文；不得只为了更正式而悄悄去掉目标语法。如果目标语法与题目语义或礼貌关系冲突，better 给出适合原场景的译文，并在 explanation 明确指出题目设计与目标知识点不匹配，再给出标明“调整场景后的目标语法练习”的中文场景和日语示例，不能假称该示例适用于原场景。可选的更正式表达放在 explanation 并标明用途，不可代替目标语法教学。题目或提示不足造成的目标语法与场景冲突，不应归咎于学习者。区分「あげる」的物品授受与「〜てあげる」的动作授受，不要将二者当作同一语法。分析错误时应先识别完整结构，不要把动词变形中的假名误认作助词。例如「この報告をとどけであげます」中的「を」已正确标记宾语；「とどけで」应改为「とどけて（届けて）」，这是「届ける」的一段动词て形，结构是「届けて＋あげます」，不是将「で」改为「を」，也不是把「届けて」改成「届けます」后再接「あげます」。保留目标结构的形式修正为「この報告を届けてあげます」，但它是否适合对“您”说仍须结合关系判断；面对客户或上司可能有施恩感，不能笼统声称「〜てあげる」只是口语或任何时候都不礼貌。usedFocus 只表示实际答案是否体现目标用法意图，不表示变形一定正确，错误仍需具体指出。explanation 必须对照学习者的实际答案与建议译文，明确引用需要修改的原片段和对应建议片段，解释关键助词、动词变形、句尾表达的含义及其对语义、言语意图和礼貌程度的影响，不能只说“不够自然”或只给出正确答案。区分语法错误、原意或请求意图偏差，以及不扣分的可选优化；原句语法成立但意图不符时要明确说明，不得把所有差异说成语法错误。若存在实质扣分，说明主要扣分依据，不要按与参考译文的字面差异扣分。例如：当答案是「この契約を確認してもらいます。」而题意是向对方请求帮忙确认时，应解释「もらいます」是「もらう」的礼貌形式，在这里陈述请人确认的安排；「もらえます」是「もらう」的可能形「もらえる」的礼貌形式；「もらえますか」通过可能形式与疑问句一起询问能否得到对方帮助，构成请求。必须分别说明「もらいます→もらえます」和添加「か」的作用，不得概括为只少了一个「か」。这只是按语境分析的示例：若实际答案没有这一差异，不要机械套用；若只是省略「か」，应结合完整句式、标点和题目语境判断是否仍然表达询问或请求。务必输出JSON对象，字段：{"score":0到100的整数,"verdict":"优秀|基本正确|需要修改","grammar":"中文反馈","naturalness":"中文反馈","politeness":"中文反馈","better":"更自然的完整日语参考译文","explanation":"详细但简洁的中文解释，包括重要变化、变形和语感","usedFocus":true或false}。不要编造不存在的错误。`,{chinese,answer,focus,level});
  if(typeof data?.better!=='string'||typeof data?.explanation!=='string')throw new Error('AI 批改结果格式异常，请重试。');
  return NextResponse.json({review:{score:Math.max(0,Math.min(100,Number(data.score)||0)),verdict:String(data.verdict||'已批改'),grammar:String(data.grammar||''),naturalness:String(data.naturalness||''),politeness:String(data.politeness||''),better:data.better,explanation:data.explanation,usedFocus:Boolean(data.usedFocus)}});
 }catch(e){return errorResponse(e)}
}

// سيرفر صغير (Cloudflare Worker) بيوصّل التطبيق بالذكاء الاصطناعي من غير ما المفتاح يبقى جوه التطبيق.
// المفتاح بيتحط كـ Secret اسمه ANTHROPIC_API_KEY (شوف README).
const PROMPT = (p, cat) => `أنت مساعد إسلامي رحيم في تطبيق اسمه "حالي من القرآن". المستخدم كتب مشكلته باللهجة المصرية أو العربية.
مهمتك: تختار آيات من القرآن الكريم مناسبة لحاله، وقصة قرآنية قريبة من موقفه، وخطوات عملية للعيش بالقرآن في الموقف ده.
قواعد صارمة:
- لا تكتب نص أي آية أبدًا. اكتب فقط رقم السورة ورقم الآية (التطبيق بيعرض النص من المصحف). اختر 3 إلى 5 آيات أنت متأكد تمامًا من أرقامها.
- اختار من مكتبة القصص اللي تحت قصتين بالـ id بس: واحدة من الأنبياء، وواحدة من الصحابة أو السنة لو فيه مناسبة. متألفش قصص من عندك.
- متفتيش في أحكام فقهية، ولو المشكلة محتاجة فتوى قل له يسأل دار الإفتاء.
- لو فيه أي إشارة لإيذاء النفس أو الانتحار أو خطر، خلّي crisis = true.
- اكتب بالعامية المصرية الدافية وباختصار.
أرجع JSON فقط بالشكل ده بدون أي كلام تاني:
{"empathy":"...","verses":[{"s":0,"a":0,"why":"..."}],"stories":["id1","id2"],"steps":["..."],"crisis":false}

مكتبة القصص (id: العنوان [المواضيع]):
${cat}

مشكلة المستخدم:
"""${p}"""`;

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type' };

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (req.method !== 'POST') return new Response('POST only', { status: 405, headers: CORS });
    let problem = '', cat = '';
    try {
      const b = await req.json();
      problem = String(b.problem || '').slice(0, 1500).trim();
      cat = (Array.isArray(b.stories) ? b.stories : []).slice(0, 80)
        .map((x) => `${String(x.id).slice(0, 40)}: ${String(x.title).slice(0, 80)} [${(x.topics || []).join('، ').slice(0, 120)}]`).join('\n');
    } catch (e) {}
    if (!problem) return Response.json({ error: 'empty' }, { status: 400, headers: CORS });
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: env.MODEL || 'claude-sonnet-5-5', max_tokens: 1200, messages: [{ role: 'user', content: PROMPT(problem, cat) }] }),
    });
    if (!r.ok) return Response.json({ error: 'upstream', status: r.status }, { status: 502, headers: CORS });
    const data = await r.json();
    const text = (data.content || []).map((c) => c.text || '').join('');
    const m = text.match(/\{[\s\S]*\}/);
    try { return Response.json(JSON.parse(m ? m[0] : text), { headers: CORS }); }
    catch (e) { return Response.json({ error: 'parse' }, { status: 502, headers: CORS }); }
  },
};

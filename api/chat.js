export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({error:"Method not allowed"});
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({error:"GEMINI_API_KEY is not configured"});
  try {
    const {message,history=[]}=req.body||{};
    if(typeof message!=="string"||!message.trim()||message.length>10000) return res.status(400).json({error:"Invalid message"});
    const contents=[];
    for(const m of Array.isArray(history)?history.slice(-10):[]) {
      if(m&&["user","assistant"].includes(m.role)&&typeof m.text==="string")
        contents.push({role:m.role==="assistant"?"model":"user",parts:[{text:m.text.slice(0,10000)}]});
    }
    if(!contents.length||contents.at(-1).role!=="user"||contents.at(-1).parts[0].text!==message)
      contents.push({role:"user",parts:[{text:message.trim()}]});
    const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",{
      method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},
      body:JSON.stringify({systemInstruction:{parts:[{text:"You are BAYMAX, a calm, helpful, age-appropriate personal assistant. Reply in the user's language, default Persian. Be accurate and honest."}]},contents,generationConfig:{temperature:.7,maxOutputTokens:1200}})
    });
    const data=await r.json();
    if(!r.ok)return res.status(502).json({error:data.error?.message||"AI provider error"});
    const reply=data.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("").trim();
    if(!reply)return res.status(502).json({error:"Empty AI response"});
    return res.status(200).json({reply});
  } catch(e) { return res.status(500).json({error:"Server error"}); }
}
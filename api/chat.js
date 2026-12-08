export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "اتصال هوش مصنوعی هنوز راه‌اندازی نشده. مدیر پروژه باید GEMINI_API_KEY را در تنظیمات امن Vercel اضافه کند."
    });
  }
  try {
    const { message, history = [] } = req.body || {};
    if (typeof message !== "string" || !message.trim() || message.length > 4000) {
      return res.status(400).json({ error: "پیام نامعتبر است." });
    }
    const contents = [];
    for (const item of Array.isArray(history) ? history.slice(-10) : []) {
      if (!item || !["user", "assistant"].includes(item.role) || typeof item.text !== "string") continue;
      const text = item.text.trim().slice(0, 2500);
      if (text) contents.push({ role: item.role === "assistant" ? "model" : "user", parts: [{ text }] });
    }
    if (contents.at(-1)?.role !== "user" || contents.at(-1)?.parts?.[0]?.text !== message.trim()) {
      contents.push({ role: "user", parts: [{ text: message.trim() }] });
    }
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: "You are BAYMAX, a calm, kind, age-appropriate personal wellbeing companion. Reply in natural Persian unless the user uses another language. Be concise and practical. You are not a doctor and cannot diagnose or replace a healthcare professional. For serious or urgent health concerns, encourage contacting a trusted adult and qualified medical services. Never request passwords, API keys, or sensitive personal data." }] },
        contents,
        generationConfig: { temperature: 0.6, maxOutputTokens: 600 }
      }),
      signal: AbortSignal.timeout(25000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 429) return res.status(429).json({ error: "سهمیهٔ سرویس هوش مصنوعی فعلاً در دسترس نیست." });
      console.error("Gemini provider error:", response.status, data.error?.status || "unknown");
      return res.status(502).json({ error: "سرویس هوش مصنوعی پاسخ نداد. تنظیمات کلید و سهمیه را بررسی کن." });
    }
    const reply = data.candidates?.[0]?.content?.parts?.map(p => typeof p.text === "string" ? p.text : "").join("").trim();
    if (!reply) return res.status(502).json({ error: "پاسخ معتبری دریافت نشد." });
    return res.status(200).json({ reply });
  } catch (error) {
    console.error("BAYMAX API error:", error?.name || "unknown");
    return res.status(error?.name === "TimeoutError" ? 504 : 500).json({
      error: error?.name === "TimeoutError" ? "پاسخ‌گویی طول کشید؛ دوباره تلاش کن." : "خطای موقت سرور؛ دوباره تلاش کن."
    });
  }
}
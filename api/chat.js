export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GISOO_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "اتصال گیسو هنوز در تنظیمات امن Vercel فعال نشده است."
    });
  }

  const baseUrl = (process.env.GISOO_BASE_URL || "https://gisoo.pro/api/v1").replace(/\/+$/, "");
  if (!["https://gisoo.pro/api/v1", "https://ir.gisoo.pro/api/v1"].includes(baseUrl)) {
    return res.status(500).json({ error: "نشانی سرویس گیسو معتبر نیست." });
  }

  try {
    const { message, history = [] } = req.body || {};
    if (typeof message !== "string" || !message.trim() || message.length > 4000) {
      return res.status(400).json({ error: "پیام نامعتبر است." });
    }

    const messages = [{
      role: "system",
      content: "You are BAYMAX, a calm, kind, age-appropriate personal wellbeing companion. Reply in natural Persian unless the user uses another language. Be concise, practical, warm and reassuring. You are not a doctor and cannot diagnose or replace a healthcare professional. For serious or urgent health concerns, encourage contacting a trusted adult and qualified medical services. Never request passwords, API keys, or sensitive personal data."
    }];

    for (const item of Array.isArray(history) ? history.slice(-10) : []) {
      if (!item || !["user", "assistant"].includes(item.role) || typeof item.text !== "string") continue;
      const text = item.text.trim().slice(0, 2500);
      if (text) messages.push({ role: item.role, content: text });
    }
    if (messages[messages.length - 1]?.role !== "user" ||
        messages[messages.length - 1]?.content !== message.trim()) {
      messages.push({ role: "user", content: message.trim() });
    }

    const response = await fetch(baseUrl + "/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.GISOO_MODEL || "gemini-3.8-flash",
        messages,
        temperature: 0.6,
        max_tokens: 600
      }),
      signal: AbortSignal.timeout(30000)
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 429) {
        return res.status(429).json({ error: "سهمیه یا اعتبار گیسو فعلاً کافی نیست." });
      }
      console.error("Gisoo chat provider error:", response.status, data.error?.code || "unknown");
      return res.status(502).json({ error: "گیسو پاسخ نداد؛ کلید، مدل مجاز و اعتبار را بررسی کن." });
    }

    const content = data.choices?.[0]?.message?.content;
    const reply = typeof content === "string"
      ? content.trim()
      : Array.isArray(content)
        ? content.map(part => typeof part?.text === "string" ? part.text : "").join("").trim()
        : "";

    if (!reply) return res.status(502).json({ error: "پاسخ معتبری از گیسو دریافت نشد." });
    return res.status(200).json({ reply });
  } catch (error) {
    console.error("BAYMAX chat API error:", error?.name || "unknown");
    return res.status(error?.name === "TimeoutError" ? 504 : 500).json({
      error: error?.name === "TimeoutError" ? "پاسخ‌گویی طول کشید؛ دوباره تلاش کن." : "خطای موقت سرور؛ دوباره تلاش کن."
    });
  }
}

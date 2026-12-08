export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "برای فعال شدن پاسخ هوشمند، مدیر پروژه باید GEMINI_API_KEY را در تنظیمات محیطی Vercel ثبت کند."
    });
  }

  try {
    const body = req.body || {};
    const message = body.message;
    if (typeof message !== "string" || !message.trim() || message.length > 4000) {
      return res.status(400).json({ error: "پیام نامعتبر است یا بیش از حد طولانی است." });
    }

    const contents = [];
    const history = Array.isArray(body.history) ? body.history.slice(-12) : [];
    for (const item of history) {
      if (!item || !["user", "assistant"].includes(item.role) || typeof item.text !== "string") continue;
      const text = item.text.trim().slice(0, 3000);
      if (!text) continue;
      contents.push({
        role: item.role === "assistant" ? "model" : "user",
        parts: [{ text }]
      });
    }

    if (
      contents.length === 0 ||
      contents[contents.length - 1].role !== "user" ||
      contents[contents.length - 1].parts[0].text !== message.trim()
    ) {
      contents.push({ role: "user", parts: [{ text: message.trim() }] });
    }

    const systemInstruction = {
      parts: [{
        text: [
          "You are BAYMAX, a calm, kind, practical personal companion.",
          "Reply naturally in Persian unless the user writes in another language.",
          "Keep spoken replies concise, clear, and easy to understand.",
          "Your role is to support wellbeing, listen carefully, ask relevant follow-up questions, and offer practical everyday help.",
          "You are not a doctor, cannot diagnose conditions, and must not present yourself as a substitute for a qualified healthcare professional.",
          "For urgent or serious health concerns, advise the user to contact a trusted adult and appropriate medical services.",
          "Be age-appropriate. Do not ask for passwords, API keys, or sensitive personal information.",
          "Never claim to have performed an action you did not perform."
        ].join(" ")
      }]
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    let response;
    try {
      response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
          },
          body: JSON.stringify({
            systemInstruction,
            contents,
            generationConfig: {
              temperature: 0.65,
              maxOutputTokens: 700
            }
          }),
          signal: controller.signal
        }
      );
    } finally {
      clearTimeout(timeout);
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const status = response.status;
      console.error("Gemini request failed:", status, data.error?.status || "provider_error");
      if (status === 400 || status === 401 || status === 403) {
        return res.status(502).json({ error: "کلید یا تنظیمات Gemini معتبر نیست. تنظیمات GEMINI_API_KEY را در Vercel بررسی کن." });
      }
      if (status === 429) {
        return res.status(429).json({ error: "سهمیهٔ رایگان هوش مصنوعی فعلاً تمام شده است. کمی بعد دوباره امتحان کن." });
      }
      return res.status(502).json({ error: "سرویس هوش مصنوعی فعلاً پاسخ‌گو نیست. کمی بعد دوباره تلاش کن." });
    }

    const reply = data.candidates?.[0]?.content?.parts
      ?.map(part => typeof part.text === "string" ? part.text : "")
      .join("")
      .trim();

    if (!reply) {
      return res.status(502).json({ error: "پاسخ معتبری از مدل دریافت نشد." });
    }

    return res.status(200).json({ reply });
  } catch (error) {
    if (error?.name === "AbortError") {
      return res.status(504).json({ error: "پاسخ‌گویی بیش از حد طول کشید. دوباره تلاش کن." });
    }
    console.error("BAYMAX API error:", error?.message || "unknown");
    return res.status(500).json({ error: "خطای داخلی سرور. دوباره تلاش کن." });
  }
}

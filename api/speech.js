export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GISOO_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "اتصال صوتی گیسو هنوز راه‌اندازی نشده است." });
  }

  const baseUrl = (process.env.GISOO_BASE_URL || "https://gisoo.pro/api/v1").replace(/\/+$/, "");
  if (!["https://gisoo.pro/api/v1", "https://ir.gisoo.pro/api/v1"].includes(baseUrl)) {
    return res.status(500).json({ error: "نشانی سرویس گیسو معتبر نیست." });
  }

  try {
    const { text } = req.body || {};
    if (typeof text !== "string" || !text.trim() || text.length > 3000) {
      return res.status(400).json({ error: "متن صوت نامعتبر است." });
    }

    const response = await fetch(baseUrl + "/audio/speech", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.GISOO_TTS_MODEL || "gemini-3.8-flash-tts",
        voice: process.env.GISOO_TTS_VOICE || "Algieba",
        input: text.trim(),
        instructions: "Speak in natural Persian with a soft, gentle, calm and reassuring male voice. Moderate pace, clear pronunciation, warm and caring, never theatrical.",
        response_format: "mp3"
      }),
      signal: AbortSignal.timeout(45000)
    });

    if (!response.ok) {
      const detail = await response.json().catch(() => ({}));
      console.error("Gisoo speech provider error:", response.status, detail.error?.code || "unknown");
      return res.status(response.status === 429 ? 429 : 502).json({
        error: response.status === 429 ? "سهمیه یا اعتبار ساخت صدا کافی نیست." : "ساخت صدای گیسو ناموفق بود."
      });
    }

    const audio = Buffer.from(await response.arrayBuffer());
    if (!audio.length) return res.status(502).json({ error: "فایل صوتی خالی دریافت شد." });
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", String(audio.length));
    return res.status(200).send(audio);
  } catch (error) {
    console.error("BAYMAX speech API error:", error?.name || "unknown");
    return res.status(error?.name === "TimeoutError" ? 504 : 500).json({
      error: error?.name === "TimeoutError" ? "ساخت صدا بیش از حد طول کشید." : "خطای موقت در ساخت صدا."
    });
  }
}

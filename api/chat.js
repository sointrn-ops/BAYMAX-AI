export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  return res.status(503).json({
    error: "اتصال هوش مصنوعی هنوز فعال نشده است. برای این نسخه باید یک راهکار محلی یا ارائه‌دهنده‌ای انتخاب شود که شرایط استفاده‌اش با سن کاربران این برنامه سازگار باشد."
  });
}

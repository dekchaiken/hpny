// Vercel Serverless Function: รับคำตอบจากหน้าเว็บ แล้วส่งต่อเข้า Discord
// ตั้งค่า Environment Variable ชื่อ DISCORD_WEBHOOK_URL ใน Vercel (ห้ามใส่ลิงก์ไว้ในโค้ด)

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false });
  }

  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook) return res.status(500).json({ ok: false, error: "DISCORD_WEBHOOK_URL is not set" });

  let body = req.body || {};
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }

  const answer = body.answer;
  if (answer !== "yes" && answer !== "no") return res.status(400).json({ ok: false });

  const test = body.test === true;
  const when = new Date().toLocaleString("th-TH", { timeZone: "Asia/Bangkok", dateStyle: "medium", timeStyle: "medium" });
  const yes = answer === "yes";

  const payload = {
    username: "HPNY 2027",
    embeds: [{
      title: `${test ? "[ทดสอบ] " : ""}${yes ? "อิ๊งตอบว่า: ตกลง" : "อิ๊งตอบว่า: ไม่ตกลง"}`,
      description: yes ? "เย้! คูปองลับได้รับคำตอบแล้ว" : "เค้าตอบกลับมาแล้ว",
      color: yes ? 0xff6f9f : 0x9b8aa8,
      fields: [{ name: "เวลา", value: when }],
      timestamp: new Date().toISOString(),
    }],
  };

  try {
    const r = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return res.status(r.ok ? 200 : 502).json({ ok: r.ok });
  } catch {
    return res.status(502).json({ ok: false });
  }
};

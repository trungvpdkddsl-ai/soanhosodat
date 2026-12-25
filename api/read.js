export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const { images = [], apiKey: bodyKey } = req.body || {};
    const apiKey = process.env.GEMINI_API_KEY || bodyKey;
    if (!apiKey) {
      return res.status(400).json({ error: "Missing GEMINI_API_KEY" });
    }
    if (!Array.isArray(images) || images.length === 0) {
      return res.status(400).json({ error: "No images provided" });
    }

    const parts = [
      {
        text: `Bạn là chuyên viên OCR hồ sơ đất đai Việt Nam. Đọc toàn bộ ảnh CCCD/Căn cước và Giấy chứng nhận QSDĐ (Sổ đỏ) được gửi lên, trả về DUY NHẤT một JSON hợp lệ theo cấu trúc:
{
  "people": [
    {"role":"A|B|other","sex":"Ông (Nam)|Bà (Nữ)","name":"","dob":"","id_type":"CCCD|Căn cước|CMTND","id_num":"","id_date":"","id_place":"","addr":""}
  ],
  "land": {
    "cert":"","book":"","plot":"","sheet":"","sheet_2cap":"","area":"","area_detail":"","type":"","issue_date":"","issuer":"","addr":"","price":""
  }
}`
      }
    ];

    for (const img of images.slice(0, 8)) {
      const mimeType = img.mimeType || "image/jpeg";
      const data = String(img.data || "").replace(/^data:[^;]+;base64,/, "");
      if (data) {
        parts.push({ inline_data: { mime_type: mimeType, data } });
      }
    }

    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { responseMimeType: "application/json" }
        })
      }
    );

    const data = await resp.json();
    if (!resp.ok) {
      return res.status(resp.status).json({ error: data?.error?.message || "Gemini OCR error" });
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    let parsed = {};
    try { parsed = JSON.parse(rawText); } catch { parsed = { rawText }; }
    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: err?.message || "Internal server error" });
  }
}

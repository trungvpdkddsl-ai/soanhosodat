const crypto = require('crypto');
const hash = s => crypto.createHash('sha256').update(String(s)).digest();

module.exports = async (req, res) => {
  const fail = (code, error) => res.status(code).json({ error });
  if (req.method !== 'POST') return fail(405, 'Chỉ nhận POST');

  const { GEMINI_API_KEY, APP_PASSWORD, GEMINI_MODEL } = process.env;
  if (!GEMINI_API_KEY || !APP_PASSWORD) {
    return fail(500, 'Chưa cấu hình GEMINI_API_KEY hoặc APP_PASSWORD trên Vercel');
  }

  const { password, prompt, images } = req.body || {};
  if (typeof password !== 'string' || !crypto.timingSafeEqual(hash(password), hash(APP_PASSWORD))) {
    return fail(401, 'Sai mật khẩu');
  }
  if (typeof prompt !== 'string' || !Array.isArray(images) || !images.length || images.length > 3) {
    return fail(400, 'Dữ liệu gửi lên không hợp lệ');
  }

  const model = GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;

  const parts = [
    ...images.map((item) => {
      if (typeof item === 'string') {
        const match = item.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
        return {
          inlineData: {
            mimeType: match ? match[1] : 'image/jpeg',
            data: match ? match[2] : item
          }
        };
      }
      return {
        inlineData: {
          mimeType: item.mimeType || item.media_type || 'image/jpeg',
          data: item.data || ''
        }
      };
    }),
    { text: prompt }
  ];

  try {
    const r = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          maxOutputTokens: 8192,
          temperature: 0.1,
          responseMimeType: 'application/json'
        }
      })
    });

    const d = await r.json();
    if (!r.ok) {
      return fail(502, d.error?.message || 'Lỗi từ Gemini API');
    }

    const candidates = d.candidates || [];
    const text = candidates
      .flatMap(c => (c.content && Array.isArray(c.content.parts)) ? c.content.parts : [])
      .map(p => p.text || '')
      .join('');

    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start === -1 || end === -1) {
      return fail(502, 'Gemini không trả về JSON hợp lệ');
    }

    const parsed = JSON.parse(text.slice(start, end + 1));
    return res.status(200).json(parsed);
  } catch (e) {
    return fail(502, 'Không đọc được kết quả, hãy thử lại với ảnh rõ hơn');
  }
};

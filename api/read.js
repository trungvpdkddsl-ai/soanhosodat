const crypto = require('crypto');

const hash = s => crypto.createHash('sha256').update(String(s)).digest();

function safePasswordMatch(input, expected) {
  const a = hash(input ?? '');
  const b = hash(expected ?? '');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function extractJsonObject(text) {
  const cleaned = String(text || '')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();

  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('NO_JSON_FOUND');
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

function normalizeImages(images) {
  return images.map(item => {
    if (typeof item === 'string') {
      const match = item.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/);
      if (match) {
        return { mimeType: match[1], data: match[2] };
      }
      return { mimeType: 'image/jpeg', data: item };
    }
    if (item && typeof item === 'object' && item.data) {
      return {
        mimeType: item.mimeType || item.media_type || 'image/jpeg',
        data: String(item.data).replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '')
      };
    }
    return null;
  }).filter(Boolean);
}

module.exports = async (req, res) => {
  const fail = (code, error) => res.status(code).json({ error });

  if (req.method !== 'POST') return fail(405, 'Chỉ nhận POST');

  const { GEMINI_API_KEY, APP_PASSWORD, GEMINI_MODEL } = process.env;
  if (!GEMINI_API_KEY || !APP_PASSWORD) {
    return fail(500, 'Chưa cấu hình GEMINI_API_KEY hoặc APP_PASSWORD trên Vercel');
  }

  const { password, prompt, images } = req.body || {};
  if (!safePasswordMatch(password, APP_PASSWORD)) {
    return fail(401, 'Sai mật khẩu');
  }

  if (typeof prompt !== 'string' || !prompt.trim() || !Array.isArray(images) || !images.length || images.length > 5) {
    return fail(400, 'Dữ liệu gửi lên không hợp lệ (tối đa 5 ảnh)');
  }

  const parts = normalizeImages(images).map(img => ({
    inline_data: {
      mime_type: img.mimeType,
      data: img.data
    }
  }));

  if (!parts.length) {
    return fail(400, 'Không có ảnh hợp lệ để xử lý');
  }

  parts.push({
    text: `${prompt}\n\nChỉ trả về đúng một đối tượng JSON hợp lệ, không thêm markdown hay giải thích ngoài JSON.`
  });

  const model = GEMINI_MODEL || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;

  try {
    const r = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 8192,
          responseMimeType: 'application/json'
        }
      })
    });

    const d = await r.json();
    if (!r.ok) {
      return fail(502, d.error?.message || 'Lỗi từ Gemini API');
    }

    const candidates = d.candidates || [];
    const text = (candidates[0]?.content?.parts || [])
      .map(p => p.text || '')
      .join('');

    const parsed = extractJsonObject(text);
    return res.status(200).json(parsed);
  } catch (e) {
    return fail(502, 'Không đọc được kết quả từ Gemini, hãy thử lại với ảnh rõ hơn');
  }
};

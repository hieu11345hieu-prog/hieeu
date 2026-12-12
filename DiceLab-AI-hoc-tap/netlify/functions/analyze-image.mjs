const json = (statusCode, payload) => ({
  statusCode,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  body: JSON.stringify(payload),
});

const getClient = async () => {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("MISSING_API_KEY");
  const { default: OpenAI } = await import("openai");
  return new OpenAI({ apiKey: key });
};
const MODEL = process.env.OPENAI_MODEL || "gpt-6.3-astra";

export const handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Phương thức không được hỗ trợ." });
  try {
    const body = JSON.parse(event.body || "{}");
    const image = body.image;
    if (typeof image !== "string" || image.length > 11_000_000) return json(400, { error: "Ảnh không hợp lệ hoặc vượt quá giới hạn 8 MB." });
    if (!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(image)) return json(400, { error: "Chỉ chấp nhận ảnh PNG, JPG hoặc WEBP." });
    const client = await getClient();
    const response = await client.responses.create({
      model: MODEL, store: false,
      instructions: 'Bạn là trợ lý học tập về xác suất và nhận diện hình ảnh. Chỉ nhận diện các viên xúc xắc nhìn thấy rõ trong ảnh đã gửi và thống kê dữ liệu quan sát. Không dự báo lần gieo tiếp theo, không đưa ra lời khuyên đặt cược hay chiến lược trò chơi. Nếu không chắc, ghi rõ độ tin cậy thấp và không đoán mặt bị che khuất. Trả lời bằng JSON hợp lệ, không markdown, theo đúng cấu trúc: {"dice":[1,2],"confidence":0.0,"notes":"..."}. dice chỉ chứa số nguyên từ 1 đến 6; confidence từ 0 đến 1.',
      input: [{ role: "user", content: [
        { type: "input_text", text: "Hãy nhận diện từng mặt xúc xắc nhìn thấy rõ trong ảnh. Nếu ảnh không có xúc xắc hoặc không thể đọc chắc chắn, trả về dice là mảng rỗng và giải thích trong notes." },
        { type: "input_image", image_url: image, detail: "high" }
      ] }]
    });
    let parsed;
    try { parsed = JSON.parse(response.output_text || "{}"); } catch { return json(502, { error: "AI trả về dữ liệu không đúng định dạng. Hãy thử ảnh rõ hơn." }); }
    const dice = Array.isArray(parsed.dice) ? parsed.dice.map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 6).slice(0, 30) : [];
    const confidence = Math.max(0, Math.min(1, Number(parsed.confidence) || 0));
    return json(200, { dice, confidence, notes: String(parsed.notes || "Hãy kiểm tra lại kết quả nhận diện với ảnh gốc.") });
  } catch (error) {
    console.error("Image function failed:", error?.message || error);
    if (error?.message === "MISSING_API_KEY") return json(503, { error: "Netlify chưa được cấu hình OPENAI_API_KEY trong Environment variables." });
    return json(500, { error: "Không thể phân tích ảnh lúc này. Hãy kiểm tra cấu hình Function trên Netlify." });
  }
};

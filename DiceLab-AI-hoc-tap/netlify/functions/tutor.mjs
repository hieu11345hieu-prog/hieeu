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
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type", "access-control-allow-methods": "POST,OPTIONS" }, body: "" };
  if (event.httpMethod !== "POST") return json(405, { error: "Phương thức không được hỗ trợ." });
  try {
    const body = JSON.parse(event.body || "{}");
    const incoming = body.messages;
    if (!Array.isArray(incoming) || incoming.length < 1 || incoming.length > 12) return json(400, { error: "Lịch sử câu hỏi không hợp lệ." });
    const messages = incoming.map(m => ({ role: m?.role === "assistant" ? "assistant" : "user", content: typeof m?.content === "string" ? m.content.slice(0, 3000) : "" })).filter(m => m.content);
    if (!messages.length || messages[messages.length - 1].role !== "user") return json(400, { error: "Hãy nhập câu hỏi trước." });
    const client = await getClient();
    const response = await client.responses.create({
      model: MODEL, store: false,
      instructions: `Bạn là gia sư toán học thân thiện, chuyên dạy xác suất phổ thông bằng tiếng Việt. Khi giải bài: nêu dữ kiện, xác định không gian mẫu, đếm trường hợp thuận lợi, lập công thức, tính kết quả và kiểm tra. Giải thích xác suất lý thuyết khác tần suất thực nghiệm; các lần gieo xúc xắc công bằng độc lập; kết quả đã xuất hiện không cho biết chắc kết quả ngẫu nhiên kế tiếp. Có thể tạo câu hỏi, đáp án, rubric chấm và hoạt động lớp học. Chỉ phân tích toán học/giáo dục và dữ liệu mô phỏng hoặc quan sát đã có; không dự báo lần gieo thật tiếp theo, không đưa tín hiệu hay lời khuyên cá cược. Nếu thiếu dữ kiện, hỏi lại ngắn gọn. Trình bày rõ ràng, phù hợp học sinh.`,
      input: messages.map(m => ({ role: m.role, content: [{ type: "input_text", text: m.content }] }))
    });
    const answer = String(response.output_text || "").trim();
    if (!answer) return json(502, { error: "AI chưa tạo được câu trả lời. Hãy thử lại." });
    return json(200, { answer });
  } catch (error) {
    console.error("Tutor function failed:", error?.message || error);
    if (error?.message === "MISSING_API_KEY") return json(503, { error: "Netlify chưa được cấu hình OPENAI_API_KEY trong Environment variables." });
    return json(500, { error: "Không thể trả lời lúc này. Hãy kiểm tra biến môi trường và nhật ký Function trên Netlify." });
  }
};

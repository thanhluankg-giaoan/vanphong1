import { GoogleGenAI } from "@google/genai";

const getApiKey = (): string => {
  return localStorage.getItem('gemini_api_key') || process.env.API_KEY || '';
};

/**
 * Analyzes the uploaded text to determine document type and structure.
 */
export const analyzeTemplateContent = async (content: string): Promise<string> => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("Vui lòng nhập API Key để sử dụng.");

    const ai = new GoogleGenAI({ apiKey });
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze the following document template text. strictly return ONLY the detected document type (e.g., "Báo cáo tài chính", "Biên bản cuộc họp", "Kế hoạch kinh doanh") in Vietnamese. Do not add any explanation.
      
      Template:
      ${content.substring(0, 2000)}... (truncated)
      `,
    });
    return response.text?.trim() || "Tài liệu chung";
  } catch (error) {
    console.error("Error analyzing template:", error);
    return "Không xác định";
  }
};

/**
 * Generates the full document content based on template and user inputs.
 */
export const generateDocumentContent = async (
  templateContent: string,
  topic: string,
  tone: string,
  notes: string,
  parentOrgName: string,
  orgName: string
): Promise<string> => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("Vui lòng nhập API Key để sử dụng.");

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
      Đóng vai: Bạn là Chuyên viên Văn thư lưu trữ cấp cao, am hiểu tường tận Nghị định 30/2020/NĐ-CP về công tác văn thư hành chính nhà nước.
      
      NHIỆM VỤ:
      Soạn thảo một văn bản hành chính hoàn chỉnh dựa trên thông tin được cung cấp, đảm bảo tuyệt đối về thể thức và kỹ thuật trình bày theo quy định hiện hành.

      THÔNG TIN ĐẦU VÀO:
      1. Nội dung mẫu (Template): """${templateContent}"""
      2. Chủ đề/Nội dung chính: ${topic}
      3. Giọng văn: ${tone}
      4. Cơ quan cấp trên: ${parentOrgName}
      5. Cơ quan ban hành: ${orgName}
      6. Ghi chú thêm: ${notes}

      YÊU CẦU KỸ THUẬT (BẮT BUỘC):
      1. ĐỊNH DẠNG ĐẦU RA: Trả về mã HTML thuần (nằm trong thẻ <div>, không bao gồm <html>, <head>, <body>). KHÔNG sử dụng Markdown.
      2. PHÔNG CHỮ & TRÌNH BÀY:
         - Font: Times New Roman.
         - Cỡ chữ: 13pt hoặc 14pt.
         - Dãn dòng: 1.5.
         - Canh lề: Justify (canh đều) cho nội dung văn bản.
      
      3. CẤU TRÚC HEADER (QUỐC HIỆU & TIÊU NGỮ) - Dùng bảng HTML ẩn viền (border="0"):
         - Tạo bảng 2 cột, width="100%".
         - Cột Trái (40-50%, vertical-align: top, text-align: center):
           + Dòng 1: ${parentOrgName.toUpperCase()} (In hoa, size 13pt, font-weight: normal)
           + Dòng 2: <b>${orgName.toUpperCase()}</b> (In hoa, đậm, size 13pt)
           + Dòng 3: (Dấu gạch ngang mảnh bên dưới tên cơ quan)
           + Dòng 4: Số: .../.... (In thường, size 13pt)
         - Cột Phải (50-60%, vertical-align: top, text-align: center):
           + Dòng 1: <b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b> (In hoa, đậm, size 12-13pt)
           + Dòng 2: <b>Độc lập - Tự do - Hạnh phúc</b> (In thường, đậm, size 13-14pt)
           + Dòng 3: (Dấu gạch ngang mảnh bên dưới tiêu ngữ)
           + Dòng 4: <i>Địa danh, ngày ... tháng ... năm ...</i> (In nghiêng, căn phải so với bảng nhưng thường căn giữa cột này)
      
      4. PHẦN NỘI DUNG CHÍNH:
         - Tên loại văn bản (In hoa, đậm, size 14-15pt, canh giữa).
         - Trích yếu nội dung (In thường hoặc hoa, đậm/nghiêng tùy loại, canh giữa).
         - Nội dung chi tiết: Chia các mục I, 1, a... rõ ràng.
      
      5. PHẦN CUỐI (CHỮ KÝ & NƠI NHẬN) - Dùng bảng HTML ẩn viền:
         - Tạo bảng 2 cột, width="100%", margin-top="20px".
         - Cột Trái (Nơi nhận): <b><i>Nơi nhận:</i></b><br>- Như trên;<br>- Lưu: VT... (Size 12pt)
         - Cột Phải (Chữ ký): Căn giữa.
           + <b>QUYỀN HẠN CHỨC VỤ</b> (In hoa, đậm)
           + <i>(Chữ ký, đóng dấu)</i>
           + <br><br><br>
           + <b>Họ và tên</b>

      HÃY VIẾT VĂN BẢN HOÀN CHỈNH NGAY BÂY GIỜ. CHỈ TRẢ VỀ CODE HTML.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', 
      contents: prompt,
    });

    let content = response.text || "Xin lỗi, không thể tạo văn bản lúc này.";
    // Cleanup formatting if model adds markdown code blocks
    content = content.replace(/```html/g, '').replace(/```/g, '').trim();
    
    return content;
  } catch (error) {
    console.error("Error generating document:", error);
    throw new Error("Lỗi khi gọi Gemini API. Vui lòng kiểm tra kết nối hoặc thử lại sau.");
  }
};
